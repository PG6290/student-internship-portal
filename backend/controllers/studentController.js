const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

// 1. Get Student Profile
async function getProfile(req, res) {
  try {
    const studentId = req.user.id;
    const [rows] = await pool.query(
      `SELECT student_id, registration_number, full_name, email, phone, 
              department, degree, year_of_study, cgpa, skills, resume_url, 
              github_url, linkedin_url, created_at, updated_at 
       FROM students 
       WHERE student_id = ?`,
      [studentId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    // Also fetch normalized skills
    const [skillRows] = await pool.query(
      `SELECT s.skill_id, s.skill_name 
       FROM student_skills ss
       JOIN skills s ON ss.skill_id = s.skill_id
       WHERE ss.student_id = ?`,
      [studentId]
    );

    return res.status(200).json({
      success: true,
      profile: {
        ...rows[0],
        normalized_skills: skillRows
      }
    });
  } catch (error) {
    console.error('getProfile Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve profile.' });
  }
}

// 2. Update Student Profile
async function updateProfile(req, res) {
  try {
    const studentId = req.user.id;
    const {
      full_name,
      phone,
      department,
      degree,
      year_of_study,
      cgpa,
      skills,
      github_url,
      linkedin_url
    } = req.body;

    const resume_url = req.file ? `/uploads/resumes/${req.file.filename}` : req.body.resume_url;

    const numericCgpa = cgpa !== undefined ? parseFloat(cgpa) : undefined;
    if (numericCgpa !== undefined && (isNaN(numericCgpa) || numericCgpa < 0 || numericCgpa > 10)) {
      return res.status(400).json({ success: false, message: 'CGPA must be between 0.00 and 10.00' });
    }

    const [current] = await pool.query('SELECT * FROM students WHERE student_id = ?', [studentId]);
    if (current.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    const cur = current[0];

    await pool.query(
      `UPDATE students 
       SET full_name = ?, phone = ?, department = ?, degree = ?, year_of_study = ?, 
           cgpa = ?, skills = ?, resume_url = COALESCE(?, resume_url), 
           github_url = ?, linkedin_url = ?, updated_at = CURRENT_TIMESTAMP
       WHERE student_id = ?`,
      [
        full_name || cur.full_name,
        phone || cur.phone,
        department || cur.department,
        degree || cur.degree,
        year_of_study || cur.year_of_study,
        numericCgpa !== undefined ? numericCgpa : cur.cgpa,
        skills !== undefined ? skills : cur.skills,
        resume_url || cur.resume_url,
        github_url !== undefined ? github_url : cur.github_url,
        linkedin_url !== undefined ? linkedin_url : cur.linkedin_url,
        studentId
      ]
    );

    // Sync normalized skills if provided
    if (skills !== undefined) {
      await pool.query('DELETE FROM student_skills WHERE student_id = ?', [studentId]);
      const skillList = (skills || '').split(',').map(s => s.trim()).filter(Boolean);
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
        } catch (e) {}
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.'
    });
  } catch (error) {
    console.error('updateProfile Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update profile.' });
  }
}

// 3. Change Password
async function changePassword(req, res) {
  try {
    const studentId = req.user.id;
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password) {
      return res.status(400).json({ success: false, message: 'Both current and new password are required.' });
    }

    const [rows] = await pool.query('SELECT password_hash FROM students WHERE student_id = ?', [studentId]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Student record not found.' });
    }

    const isMatch = await bcrypt.compare(current_password, rows[0].password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Incorrect current password.' });
    }

    const newHash = await bcrypt.hash(new_password, 10);
    await pool.query('UPDATE students SET password_hash = ? WHERE student_id = ?', [newHash, studentId]);

    return res.status(200).json({ success: true, message: 'Password updated successfully.' });
  } catch (error) {
    console.error('changePassword Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to change password.' });
  }
}

// 4. Get Student's Applications
async function getMyApplications(req, res) {
  try {
    const studentId = req.user.id;
    const [rows] = await pool.query(
      `SELECT a.application_id, a.internship_id, a.application_status, 
              a.resume_url, a.cover_letter, a.applied_at, a.updated_at,
              i.title AS internship_title, i.domain, i.stipend, i.work_mode, 
              i.location AS internship_location, i.duration_months,
              c.company_id, c.company_name, c.website AS company_website
       FROM applications a
       JOIN internships i ON a.internship_id = i.internship_id
       JOIN companies c ON i.company_id = c.company_id
       WHERE a.student_id = ?
       ORDER BY a.applied_at DESC`,
      [studentId]
    );

    return res.status(200).json({
      success: true,
      applications: rows
    });
  } catch (error) {
    console.error('getMyApplications Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve applications.' });
  }
}

// 5. Apply for an Internship (DBMS Transaction + Duplicate Check)
async function applyForInternship(req, res) {
  const connection = await pool.getConnection();
  try {
    const studentId = req.user.id;
    const { internship_id, cover_letter } = req.body;
    const resume_url = req.file ? `/uploads/resumes/${req.file.filename}` : req.body.resume_url;

    if (!internship_id) {
      connection.release();
      return res.status(400).json({ success: false, message: 'Internship ID is required.' });
    }

    await connection.beginTransaction();

    // Check internship status and eligibility
    const [internshipRows] = await connection.query(
      `SELECT i.*, c.verification_status 
       FROM internships i
       JOIN companies c ON i.company_id = c.company_id
       WHERE i.internship_id = ?`,
      [internship_id]
    );

    if (internshipRows.length === 0) {
      await connection.rollback();
      connection.release();
      return res.status(404).json({ success: false, message: 'Internship opportunity not found.' });
    }

    const internship = internshipRows[0];
    if (internship.status !== 'Open' && internship.status !== 'Approved') {
      await connection.rollback();
      connection.release();
      return res.status(400).json({ success: false, message: 'This internship is no longer accepting applications.' });
    }

    // Check student record and resume
    const [studentRows] = await connection.query(
      'SELECT student_id, cgpa, resume_url FROM students WHERE student_id = ?',
      [studentId]
    );
    const student = studentRows[0];

    // Check CGPA eligibility
    if (parseFloat(student.cgpa) < parseFloat(internship.minimum_cgpa)) {
      await connection.rollback();
      connection.release();
      return res.status(400).json({
        success: false,
        message: `Ineligible: Your CGPA (${student.cgpa}) is lower than the minimum required (${internship.minimum_cgpa}).`
      });
    }

    const finalResumeUrl = resume_url || student.resume_url;
    if (!finalResumeUrl) {
      await connection.rollback();
      connection.release();
      return res.status(400).json({
        success: false,
        message: 'A resume is required. Please upload a resume file or add a resume URL.'
      });
    }

    // Check if duplicate application exists
    const [existing] = await connection.query(
      'SELECT application_id FROM applications WHERE student_id = ? AND internship_id = ?',
      [studentId, internship_id]
    );

    if (existing.length > 0) {
      await connection.rollback();
      connection.release();
      return res.status(409).json({
        success: false,
        message: 'You have already applied for this internship. Duplicate applications are prohibited.'
      });
    }

    // Insert Application
    const [appResult] = await connection.query(
      `INSERT INTO applications (student_id, internship_id, resume_url, cover_letter, application_status)
       VALUES (?, ?, ?, ?, 'Applied')`,
      [studentId, internship_id, finalResumeUrl, cover_letter || '']
    );

    // Initial audit log entry
    await connection.query(
      `INSERT INTO application_status_history (application_id, previous_status, new_status, changed_by_role, comments)
       VALUES (?, NULL, 'Applied', 'Student', 'Student submitted initial application.')`,
      [appResult.insertId]
    );

    // Notify company
    await connection.query(
      `INSERT INTO notifications (recipient_role, recipient_id, message)
       VALUES ('Company', ?, CONCAT('New application received for: ', ?))`,
      [internship.company_id, internship.title]
    );

    await connection.commit();
    connection.release();

    return res.status(201).json({
      success: true,
      message: 'Application submitted successfully!',
      application_id: appResult.insertId
    });
  } catch (error) {
    await connection.rollback();
    connection.release();
    console.error('applyForInternship Error:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'Duplicate application detected: you have already applied to this internship.'
      });
    }
    return res.status(500).json({ success: false, message: 'Database transaction error during application submission.' });
  }
}

// 6. Withdraw Application
async function withdrawApplication(req, res) {
  try {
    const studentId = req.user.id;
    const applicationId = req.params.id;

    const [rows] = await pool.query(
      'SELECT * FROM applications WHERE application_id = ? AND student_id = ?',
      [applicationId, studentId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Application not found or unauthorized.' });
    }

    const app = rows[0];

    if (app.application_status === 'Selected') {
      return res.status(400).json({ success: false, message: 'Cannot withdraw an application once selected.' });
    }

    if (app.application_status === 'Rejected') {
      return res.status(400).json({ success: false, message: 'Application has already been rejected.' });
    }

    if (app.application_status === 'Withdrawn') {
      return res.status(400).json({ success: false, message: 'Application is already withdrawn.' });
    }

    await pool.query(
      `UPDATE applications 
       SET application_status = 'Withdrawn', updated_at = CURRENT_TIMESTAMP 
       WHERE application_id = ?`,
      [applicationId]
    );

    return res.status(200).json({
      success: true,
      message: 'Application successfully withdrawn.'
    });
  } catch (error) {
    console.error('withdrawApplication Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to withdraw application.' });
  }
}

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  getMyApplications,
  applyForInternship,
  withdrawApplication
};
