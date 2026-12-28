const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { isAuthenticated, requireStudent, requireCompany, requireAdmin } = require('../middleware/auth');

// GET /api/company/applications - company sees applications to its internships
router.get('/company/applications', requireCompany, async (req, res) => {
  try {
    const companyId = req.session.user.id;
    const { status, internship_id } = req.query;

    let query = `SELECT a.application_id, a.student_id, a.internship_id, a.applied_at, a.status,
             s.name as student_name, s.email as student_email, s.department as student_department,
             s.graduation_year as student_graduation_year,
             i.title as internship_title, i.location as internship_location, i.stipend as internship_stipend
      FROM applications a
      JOIN students s ON a.student_id = s.student_id
      JOIN internships i ON a.internship_id = i.internship_id
      WHERE i.company_id = ?
    `;
    const params = [companyId];

    if (status) {
      query += ' AND a.status = ?';
      params.push(status);
    }

    if (internship_id) {
      query += ' AND a.internship_id = ?';
      params.push(parseInt(internship_id, 10));
    }

    query += ' ORDER BY a.applied_at DESC';

    const [rows] = await pool.query(query, params);
    return res.json({ success: true, count: rows.length, applications: rows });
  } catch (err) {
    console.error('Get company applications error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch company applicants.' });
  }
});

// GET /api/applications/me - student sees only their own applications
router.get('/me', requireStudent, async (req, res) => {
  try {
    const studentId = req.session.user.id;

    const [rows] = await pool.query(
      `SELECT a.application_id, a.internship_id, a.applied_at, a.status,
              i.title as internship_title, i.location as internship_location, i.stipend as internship_stipend,
              i.deadline as internship_deadline,
              c.company_name, c.email as company_email, c.industry as company_industry
       FROM applications a
       JOIN internships i ON a.internship_id = i.internship_id
       JOIN companies c ON i.company_id = c.company_id
       WHERE a.student_id = ?
       ORDER BY a.applied_at DESC`,
      [studentId]
    );

    return res.json({ success: true, count: rows.length, applications: rows });
  } catch (err) {
    console.error('Get student applications /me error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch your applications.' });
  }
});

// GET /api/applications - admin sees all applications
router.get('/', requireAdmin, async (req, res) => {
  try {
    const { status, search } = req.query;

    let query = `SELECT a.application_id, a.student_id, a.internship_id, a.applied_at, a.status,
             s.name as student_name, s.email as student_email, s.department as student_department, s.graduation_year as student_graduation_year,
             i.title as internship_title, i.stipend as internship_stipend,
             c.company_id, c.company_name
      FROM applications a
      JOIN students s ON a.student_id = s.student_id
      JOIN internships i ON a.internship_id = i.internship_id
      JOIN companies c ON i.company_id = c.company_id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      query += ' AND a.status = ?';
      params.push(status);
    }

    if (search) {
      query += ' AND (s.name LIKE ? OR c.company_name LIKE ? OR i.title LIKE ?)';
      params.push(`%${search.trim()}%`, `%${search.trim()}%`, `%${search.trim()}%`);
    }

    query += ' ORDER BY a.applied_at DESC';

    const [rows] = await pool.query(query, params);
    return res.json({ success: true, count: rows.length, applications: rows });
  } catch (err) {
    console.error('Admin get applications error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch applications.' });
  }
});

// POST /api/applications - student applies for internship
router.post('/', requireStudent, async (req, res) => {
  try {
    const studentId = req.session.user.id;
    const { internship_id, cover_letter } = req.body;

    if (!internship_id) {
      return res.status(400).json({
        success: false,
        message: 'Internship ID is required.'
      });
    }

    const internshipIdNum = parseInt(internship_id, 10);

    // Check internship status and deadline
    
const [internshipRows] = await pool.query(
  `SELECT i.*
   FROM internships i
   WHERE i.internship_id = ?`,
  [internshipIdNum]
);


    if (internshipRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Internship listing not found.' });
    }

    const internship = internshipRows[0];
    if (internship.deadline && new Date(internship.deadline) < new Date(new Date().toDateString())) {
      return res.status(400).json({
        success: false,
        message: 'The deadline for this internship has passed.'
      });
    }

    // Check if duplicate application already exists
    const [existing] = await pool.query(
      'SELECT application_id FROM applications WHERE student_id = ? AND internship_id = ?',
      [studentId, internshipIdNum]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'You have already applied for this internship. Duplicate applications are not allowed.'
      });
    }

    const [result] = await pool.query(
      `INSERT INTO applications (student_id, internship_id, status)
       VALUES (?, ?, 'Pending')`,
      [studentId, internshipIdNum]
    );

    return res.status(201).json({
      success: true,
      message: 'Application submitted successfully!',
      application_id: result.insertId
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'You have already applied for this internship.'
      });
    }
    console.error('Submit application error:', err);
    return res.status(500).json({ success: false, message: 'Failed to submit application.' });
  }
});

// GET /api/applications/:id - get single application details
router.get('/:id', isAuthenticated, async (req, res) => {
  try {
    const applicationId = parseInt(req.params.id, 10);
    const currentUser = req.session.user;

    const [rows] = await pool.query(
      `SELECT a.*,
              s.name as student_name, s.email as student_email, s.department as student_department, s.graduation_year as student_graduation_year,
              i.title as internship_title, i.description as internship_description, i.location as internship_location, i.stipend as internship_stipend, i.deadline as internship_deadline,
              c.company_id, c.company_name, c.email as company_email, c.industry as company_industry
       FROM applications a
       JOIN students s ON a.student_id = s.student_id
       JOIN internships i ON a.internship_id = i.internship_id
       JOIN companies c ON i.company_id = c.company_id
       WHERE a.application_id = ?`,
      [applicationId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    const app = rows[0];

    // Authorization check
    if (
      currentUser.role !== 'admin' &&
      !(currentUser.role === 'student' && currentUser.id === app.student_id) &&
      !(currentUser.role === 'company' && currentUser.id === app.company_id)
    ) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You are not authorized to view this application.'
      });
    }

    return res.json({ success: true, application: app });
  } catch (err) {
    console.error('Get application by ID error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch application details.' });
  }
});

// PATCH /api/applications/:id/status - authorized company or admin updates status
router.patch('/:id/status', isAuthenticated, async (req, res) => {
  try {
    const applicationId = parseInt(req.params.id, 10);
    const currentUser = req.session.user;
    const { status } = req.body;

    const validStatuses = ['Pending', 'Accepted', 'Rejected'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}.`
      });
    }

    // Verify ownership
    const [rows] = await pool.query(
      `SELECT a.application_id, i.company_id
       FROM applications a
       JOIN internships i ON a.internship_id = i.internship_id
       WHERE a.application_id = ?`,
      [applicationId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    if (currentUser.role !== 'admin' && !(currentUser.role === 'company' && currentUser.id === rows[0].company_id)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You are not authorized to update this application status.'
      });
    }

    await pool.query(
      'UPDATE applications SET status = ? WHERE application_id = ?',
      [status, applicationId]
    );

    return res.json({
      success: true,
      message: `Application status updated to '${status}'.`
    });
  } catch (err) {
    console.error('Update application status error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update application status.' });
  }
});

module.exports = router;
