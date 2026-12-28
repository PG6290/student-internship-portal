const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { requireAdmin } = require('../middleware/auth');

// Protect all admin endpoints
router.use(requireAdmin);

// GET /api/admin/stats - overall system analytics
router.get('/stats', async (req, res) => {
  try {
    const [[studentsCount]] = await pool.query('SELECT COUNT(*) AS total FROM students');
    const [[companiesCount]] = await pool.query('SELECT COUNT(*) AS total FROM companies');
    const [[internshipsCount]] = await pool.query('SELECT COUNT(*) AS total FROM internships');
    const [[applicationsCount]] = await pool.query('SELECT COUNT(*) AS total, SUM(CASE WHEN status = "Pending" THEN 1 ELSE 0 END) AS pending, SUM(CASE WHEN status = "Accepted" THEN 1 ELSE 0 END) AS accepted, SUM(CASE WHEN status = "Rejected" THEN 1 ELSE 0 END) AS rejected FROM applications');

    return res.json({
      success: true,
      stats: {
        total_students: studentsCount.total || 0,
        total_companies: companiesCount.total || 0,
        pending_companies: 0,
        approved_companies: companiesCount.total || 0,
        total_internships: internshipsCount.total || 0,
        open_internships: internshipsCount.total || 0,
        total_applications: applicationsCount.total || 0,
        pending_applications: applicationsCount.pending || 0,
        accepted_applications: applicationsCount.accepted || 0,
        rejected_applications: applicationsCount.rejected || 0
      }
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve administrative statistics.' });
  }
});

// GET /api/admin/internships - all internships
router.get('/internships', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT i.*, c.company_name, c.email AS company_email,
             c.industry AS company_industry,
             (SELECT COUNT(*)
              FROM applications a
              WHERE a.internship_id = i.internship_id) AS applicant_count
      FROM internships i
      JOIN companies c ON i.company_id = c.company_id
      ORDER BY i.internship_id DESC
    `);
    return res.json({ success: true, count: rows.length, internships: rows });
  } catch (err) {
    console.error('Admin internships error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve all internships.' });
  }
});

// GET /api/admin/applications - all applications
router.get('/applications', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT a.application_id, a.student_id, a.internship_id,
             a.applied_at, a.status,
             s.name AS student_name,
             s.email AS student_email,
             s.department AS student_department,
             s.graduation_year AS student_graduation_year,
             i.title AS internship_title,
             i.stipend AS internship_stipend,
             i.location AS internship_location,
             c.company_id, c.company_name
      FROM applications a
      JOIN students s ON a.student_id = s.student_id
      JOIN internships i ON a.internship_id = i.internship_id
      JOIN companies c ON i.company_id = c.company_id
      ORDER BY a.applied_at DESC
    `);
    return res.json({ success: true, count: rows.length, applications: rows });
  } catch (err) {
    console.error('Admin applications error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve all applications.' });
  }
});

 // GET /api/admin/companies - list all registered companies
router.get('/companies', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT company_id, company_name, email, industry
      FROM companies
      ORDER BY company_id DESC
    `);

    const companies = rows.map((company) => ({
      ...company,
      status: 'Pending',
      verification_status: 'Pending',
      created_at: null
    }));

    return res.json({
      success: true,
      count: companies.length,
      companies
    });
  } catch (err) {
    console.error('Admin companies error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve companies.'
    });
  }
});

// Approve or reject a company
router.patch('/companies/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const companyId = Number(req.params.id);

    if (!Number.isInteger(companyId) || companyId < 1) {
      return res.status(400).json({
        success: false,
        message: 'Invalid company ID.'
      });
    }

    if (!['Pending', 'Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid company status.'
      });
    }

    const [result] = await pool.query(
      'UPDATE companies SET verification_status = ? WHERE company_id = ?',
      [status, companyId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Company not found.'
      });
    }

    return res.json({
      success: true,
      message: `Company status updated to ${status}.`
    });
  } catch (err) {
    console.error('Company approval error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to update company status.'
    });
  }
});

module.exports = router;
