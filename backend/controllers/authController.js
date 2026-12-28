const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

// Helper to sign JWT
function generateToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET || 'super_secret_internship_jwt_key_2026_dbms_capstone', {
    expiresIn: '7d'
  });
}

// 1. Student Registration
async function registerStudent(req, res) {
  try {
    const {
      registration_number,
      full_name,
      email,
      phone,
      password,
      department,
      degree = 'B.Tech',
      year_of_study = '3rd Year',
      cgpa,
      skills = '',
      github_url = '',
      linkedin_url = ''
    } = req.body;

    if (!registration_number || !full_name || !email || !phone || !password || !department || cgpa === undefined) {
      return res.status(400).json({
        success: false,
        message: 'All required student registration fields must be provided.'
      });
    }

    const numericCgpa = parseFloat(cgpa);
    if (isNaN(numericCgpa) || numericCgpa < 0 || numericCgpa > 10) {
      return res.status(400).json({
        success: false,
        message: 'CGPA must be a valid number between 0.00 and 10.00.'
      });
    }

    // Check duplicate student email or registration number
    const [existing] = await pool.query(
      'SELECT student_id, email, registration_number FROM students WHERE email = ? OR registration_number = ?',
      [email.trim().toLowerCase(), registration_number.trim().toUpperCase()]
    );

    if (existing.length > 0) {
      const match = existing[0];
      const conflictField = match.email === email.trim().toLowerCase() ? 'Email address' : 'Registration number';
      return res.status(409).json({
        success: false,
        message: `${conflictField} is already registered.`
      });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const resume_url = req.file ? `/uploads/resumes/${req.file.filename}` : null;

    const [result] = await pool.query(
      `INSERT INTO students (
        registration_number, full_name, email, phone, password_hash, 
        department, degree, year_of_study, cgpa, skills, resume_url, github_url, linkedin_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        registration_number.trim().toUpperCase(),
        full_name.trim(),
        email.trim().toLowerCase(),
        phone.trim(),
        password_hash,
        department.trim(),
        degree.trim(),
        year_of_study,
        numericCgpa,
        skills.trim(),
        resume_url,
        github_url.trim(),
        linkedin_url.trim()
      ]
    );

    const studentId = result.insertId;

    // Optional: link normalized skills
    if (skills && skills.trim().length > 0) {
      const skillList = skills.split(',').map(s => s.trim()).filter(Boolean);
      for (const skillName of skillList) {
        try {
          const [sRow] = await pool.query('SELECT skill_id FROM skills WHERE LOWER(skill_name) = LOWER(?)', [skillName]);
          let sId;
          if (sRow.length > 0) {
            sId = sRow[0].skill_id;
          } else {
            const [ins] = await pool.query('INSERT INTO skills (skill_name) VALUES (?)', [skillName]);
            sId = ins.insertId;
          }
          await pool.query('INSERT IGNORE INTO student_skills (student_id, skill_id) VALUES (?, ?)', [studentId, sId]);
        } catch (e) {
          // ignore skill mapping non-critical error
        }
      }
    }

    const token = generateToken({
      id: studentId,
      role: 'student',
      email: email.trim().toLowerCase(),
      name: full_name.trim()
    });

    return res.status(201).json({
      success: true,
      message: 'Student account registered successfully.',
      token,
      user: {
        id: studentId,
        role: 'student',
        registration_number: registration_number.trim().toUpperCase(),
        full_name: full_name.trim(),
        email: email.trim().toLowerCase(),
        department: department.trim(),
        cgpa: numericCgpa,
        degree,
        year_of_study,
        skills,
        resume_url
      }
    });
  } catch (error) {
    console.error('Registration Error:', error);
    return res.status(500).json({
      success: false,
      message: error.sqlMessage || 'An unexpected error occurred during student registration.'
    });
  }
}

// 2. Company Registration
async function registerCompany(req, res) {
  try {
    const {
      company_name,
      email,
      phone,
      password,
      website = '',
      industry,
      description = '',
      location
    } = req.body;

    if (!company_name || !email || !phone || !password || !industry || !location) {
      return res.status(400).json({
        success: false,
        message: 'All required company registration fields must be provided.'
      });
    }

    const [existing] = await pool.query('SELECT company_id FROM companies WHERE email = ?', [email.trim().toLowerCase()]);
    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Company official email is already registered.'
      });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      `INSERT INTO companies (
        company_name, email, phone, password_hash, website, industry, description, location, verification_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`,
      [
        company_name.trim(),
        email.trim().toLowerCase(),
        phone.trim(),
        password_hash,
        website.trim(),
        industry.trim(),
        description.trim(),
        location.trim()
      ]
    );

    const companyId = result.insertId;

    const token = generateToken({
      id: companyId,
      role: 'company',
      email: email.trim().toLowerCase(),
      name: company_name.trim()
    });

    return res.status(201).json({
      success: true,
      message: 'Company registration submitted! Your account is pending admin verification before you can publish internships.',
      token,
      user: {
        id: companyId,
        role: 'company',
        company_name: company_name.trim(),
        email: email.trim().toLowerCase(),
        industry: industry.trim(),
        location: location.trim(),
        verification_status: 'Pending'
      }
    });
  } catch (error) {
    console.error('Company Registration Error:', error);
    return res.status(500).json({
      success: false,
      message: error.sqlMessage || 'An error occurred during company registration.'
    });
  }
}

// 3. Universal Login
async function login(req, res) {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email address and password.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    // If specific role requested, query that table; otherwise check Admin -> Student -> Company
    let userRecord = null;
    let resolvedRole = null;

    if (role === 'admin' || !role) {
      const [rows] = await pool.query('SELECT * FROM admins WHERE email = ?', [cleanEmail]);
      if (rows.length > 0) {
        userRecord = rows[0];
        resolvedRole = 'admin';
      }
    }

    if (!userRecord && (role === 'student' || !role)) {
      const [rows] = await pool.query('SELECT * FROM students WHERE email = ?', [cleanEmail]);
      if (rows.length > 0) {
        userRecord = rows[0];
        resolvedRole = 'student';
      }
    }

    if (!userRecord && (role === 'company' || !role)) {
      const [rows] = await pool.query('SELECT * FROM companies WHERE email = ?', [cleanEmail]);
      if (rows.length > 0) {
        userRecord = rows[0];
        resolvedRole = 'company';
      }
    }

    if (!userRecord) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email address or password.'
      });
    }

    const isMatch = await bcrypt.compare(password, userRecord.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email address or password.'
      });
    }

    // Build payload
    const userId = userRecord.admin_id || userRecord.student_id || userRecord.company_id;
    const userName = userRecord.name || userRecord.full_name || userRecord.company_name;

    const token = generateToken({
      id: userId,
      role: resolvedRole,
      email: userRecord.email,
      name: userName
    });

    // Remove password_hash from response
    delete userRecord.password_hash;

    return res.status(200).json({
      success: true,
      message: `Welcome back, ${userName}!`,
      token,
      user: {
        id: userId,
        role: resolvedRole,
        ...userRecord
      }
    });
  } catch (error) {
    console.error('Login Error:', error);
    return res.status(500).json({
      success: false,
      message: 'An error occurred during authentication.'
    });
  }
}

// 4. Get Current User (GET /api/auth/me)
async function getMe(req, res) {
  try {
    const { id, role } = req.user;
    let query = '';

    if (role === 'admin') {
      query = 'SELECT admin_id AS id, name, email, created_at FROM admins WHERE admin_id = ?';
    } else if (role === 'student') {
      query = 'SELECT student_id AS id, registration_number, full_name, email, phone, department, degree, year_of_study, cgpa, skills, resume_url, github_url, linkedin_url, created_at FROM students WHERE student_id = ?';
    } else if (role === 'company') {
      query = 'SELECT company_id AS id, company_name, email, phone, website, industry, description, location, verification_status, created_at FROM companies WHERE company_id = ?';
    } else {
      return res.status(400).json({ success: false, message: 'Invalid role.' });
    }

    const [rows] = await pool.query(query, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User profile not found.' });
    }

    return res.status(200).json({
      success: true,
      user: {
        role,
        ...rows[0]
      }
    });
  } catch (error) {
    console.error('GetMe Error:', error);
    return res.status(500).json({ success: false, message: 'Error retrieving user session.' });
  }
}

module.exports = {
  registerStudent,
  registerCompany,
  login,
  getMe
};
