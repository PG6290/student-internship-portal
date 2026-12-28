const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { pool } = require('../db');

// Helper to check if email already exists across any user table
async function isEmailTaken(email) {
  const [s] = await pool.query('SELECT student_id FROM students WHERE email = ?', [email]);
  if (s.length > 0) return true;
  const [c] = await pool.query('SELECT company_id FROM companies WHERE email = ?', [email]);
  if (c.length > 0) return true;
  const [a] = await pool.query('SELECT admin_id FROM admins WHERE email = ?', [email]);
  if (a.length > 0) return true;
  return false;
}

// POST /api/auth/register/student
router.post('/register/student', async (req, res) => {
  try {
    const { name, email, password, department, graduation_year, phone } = req.body;

    if (!name || !email || !password || !department || !graduation_year) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, password, department, and graduation year are required.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    const emailClean = email.trim().toLowerCase();
    if (await isEmailTaken(emailClean)) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.'
      });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const gradYearNum = parseInt(graduation_year, 10);

   
const [result] = await pool.query(
  `INSERT INTO students (name, email, password_hash, department, graduation_year)
   VALUES (?, ?, ?, ?, ?)`,
  [name.trim(), emailClean, password_hash, department.trim(), gradYearNum]
);
;

    const userObj = {
      id: result.insertId,
      role: 'student',
      name: name.trim(),
      email: emailClean,
      department: department.trim(),
      graduation_year: gradYearNum,
      phone: phone ? phone.trim() : null
    };

    req.session.user = userObj;

    return res.status(201).json({
      success: true,
      message: 'Student registration successful.',
      user: userObj
    });
  } catch (err) {
    console.error('Register student error:', err);
    return res.status(500).json({ success: false, message: 'Failed to register student.' });
  }
});

// POST /api/auth/register/company
router.post('/register/company', async (req, res) => {
  try {
    const { company_name, email, password, industry, description } = req.body;

    if (!company_name || !email || !password || !industry) {
      return res.status(400).json({
        success: false,
        message: 'Company name, email, password, and industry are required.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    const emailClean = email.trim().toLowerCase();
    if (await isEmailTaken(emailClean)) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.'
      });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      `INSERT INTO companies (company_name, email, password_hash, industry)
       VALUES (?, ?, ?, ?)`,
      [company_name.trim(), emailClean, password_hash, industry.trim()]
    );

    const userObj = {
      id: result.insertId,
      role: 'company',
      name: company_name.trim(),
      company_name: company_name.trim(),
      email: emailClean,
      industry: industry.trim(),
    };

    req.session.user = userObj;

    return res.status(201).json({
      success: true,
      message: 'Company registration submitted. Account status is Pending admin verification.',
      user: userObj
    });
  } catch (err) {
    console.error('Register company error:', err);
    return res.status(500).json({ success: false, message: 'Failed to register company.' });
  }
});

// POST /api/auth/register/admin
router.post('/register/admin', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    const emailClean = email.trim().toLowerCase();
    if (await isEmailTaken(emailClean)) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.'
      });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      'INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)',
      [name.trim(), emailClean, password_hash]
    );

    const userObj = {
      id: result.insertId,
      role: 'admin',
      name: name.trim(),
      email: emailClean
    };

    req.session.user = userObj;

    return res.status(201).json({
      success: true,
      message: 'Administrator account registered successfully.',
      user: userObj
    });
  } catch (err) {
    console.error('Register admin error:', err);
    return res.status(500).json({ success: false, message: 'Failed to register admin account.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.'
      });
    }

    const emailClean = email.trim().toLowerCase();
    let userRow = null;
    let detectedRole = role;

    // If role specified, search that table
    if (role === 'student') {
      const [rows] = await pool.query('SELECT * FROM students WHERE email = ?', [emailClean]);
      if (rows.length > 0) userRow = rows[0];
    } else if (role === 'company') {
      const [rows] = await pool.query('SELECT * FROM companies WHERE email = ?', [emailClean]);
      if (rows.length > 0) userRow = rows[0];
    } else if (role === 'admin') {
      const [rows] = await pool.query('SELECT * FROM admins WHERE email = ?', [emailClean]);
      if (rows.length > 0) userRow = rows[0];
    } else {
      // Auto-detect role across tables
      const [admins] = await pool.query('SELECT * FROM admins WHERE email = ?', [emailClean]);
      if (admins.length > 0) {
        userRow = admins[0];
        detectedRole = 'admin';
      } else {
        const [comps] = await pool.query('SELECT * FROM companies WHERE email = ?', [emailClean]);
        if (comps.length > 0) {
          userRow = comps[0];
          detectedRole = 'company';
        } else {
          const [studs] = await pool.query('SELECT * FROM students WHERE email = ?', [emailClean]);
          if (studs.length > 0) {
            userRow = studs[0];
            detectedRole = 'student';
          }
        }
      }
    }

    if (!userRow) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const isMatch = await bcrypt.compare(password, userRow.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    let sessionUser = {};
    if (detectedRole === 'student') {
      sessionUser = {
        id: userRow.student_id,
        role: 'student',
        name: userRow.name,
        email: userRow.email,
        department: userRow.department,
        graduation_year: userRow.graduation_year,
        phone: userRow.phone
      };
    } else if (detectedRole === 'company') {
      sessionUser = {
        id: userRow.company_id,
        role: 'company',
        name: userRow.company_name,
        company_name: userRow.company_name,
        email: userRow.email,
        industry: userRow.industry,
        description: userRow.description,
        status: userRow.status
      };
    } else if (detectedRole === 'admin') {
      sessionUser = {
        id: userRow.admin_id,
        role: 'admin',
        name: userRow.name,
        email: userRow.email
      };
    }

    req.session.user = sessionUser;

    return res.json({
      success: true,
      message: 'Login successful.',
      user: sessionUser
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, message: 'Authentication failed.' });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  if (req.session) {
    req.session.destroy(err => {
      if (err) {
        console.error('Logout session destroy error:', err);
        return res.status(500).json({ success: false, message: 'Could not log out.' });
      }
      res.clearCookie('connect.sid');
      return res.json({ success: true, message: 'Logged out successfully.' });
    });
  } else {
    return res.json({ success: true, message: 'Logged out.' });
  }
});

// GET /api/auth/me
router.get('/me', async (req, res) => {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ success: false, user: null, message: 'Not logged in.' });
  }

  try {
    const { id, role } = req.session.user;
    if (role === 'student') {
      const [rows] = await pool.query('SELECT student_id AS id, name, email, department, graduation_year FROM students WHERE student_id = ?',[id]);
      if (rows.length === 0) return res.status(404).json({ success: false, user: null });
      const user = { ...rows[0], role: 'student' };
      req.session.user = user;
      return res.json({ success: true, user });
    } else if (role === 'company') {
      const [rows] = await pool.query(
        'SELECT company_id AS id, company_name, email, industry, verification_status FROM companies WHERE company_id = ?',
        [id]
      );
      if (rows.length === 0) return res.status(404).json({ success: false, user: null });
      const user = { ...rows[0], name: rows[0].company_name, role: 'company' };
      req.session.user = user;
      return res.json({
        success: true,
        user,
        verification_status: user.verification_status
      });
    } else if (role === 'admin') {
      const [rows] = await pool.query('SELECT admin_id as id, name, email, created_at FROM admins WHERE admin_id = ?', [id]);
      if (rows.length === 0) return res.status(404).json({ success: false, user: null });
      const user = { ...rows[0], role: 'admin' };
      req.session.user = user;
      return res.json({ success: true, user });
    }
  } catch (err) {
    console.error('Auth /me error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve profile.' });
  }
});

module.exports = router;
