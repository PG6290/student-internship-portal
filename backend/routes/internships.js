const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { isAuthenticated, requireCompany, requireAdmin } = require('../middleware/auth');

// GET /api/company/internships - list internships for the authenticated company
// Defined here so it can be mounted or routed cleanly
router.get('/company/internships', requireCompany, async (req, res) => {
  try {
    const companyId = req.session.user.id;
    const [rows] = await pool.query(
      `SELECT i.*, 
              (SELECT COUNT(*) FROM applications a WHERE a.internship_id = i.internship_id) AS applicant_count
       FROM internships i
       WHERE i.company_id = ?
       ORDER BY i.internship_id DESC`,
      [companyId]
    );

    return res.json({ success: true, count: rows.length, internships: rows });
  } catch (err) {
    console.error('Get company internships error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch your internships.' });
  }
});

// GET /api/internships - browse & search internships with company information
router.get('/', async (req, res) => {
  try {
    const { search, location, minStipend, deadline, status } = req.query;
    const currentUser = req.session ? req.session.user : null;

    let query = `
      SELECT i.*, c.company_name, c.email as company_email, c.industry as company_industry,
             (SELECT COUNT(*) FROM applications a WHERE a.internship_id = i.internship_id) AS applicant_count
      FROM internships i
      JOIN companies c ON i.company_id = c.company_id
      WHERE 1=1
    `;
    const params = [];

    // The current database schema has no status columns.

    if (search) {
      query += ' AND (i.title LIKE ? OR c.company_name LIKE ? OR i.description LIKE ?)';
      params.push(`%${search.trim()}%`, `%${search.trim()}%`, `%${search.trim()}%`);
    }

    if (location) {
      query += ' AND i.location LIKE ?';
      params.push(`%${location.trim()}%`);
    }

    if (minStipend) {
      const minVal = parseFloat(minStipend);
      if (!isNaN(minVal)) {
        query += ' AND i.stipend >= ?';
        params.push(minVal);
      }
    }

    if (deadline) {
      query += ' AND i.deadline >= ?';
      params.push(deadline);
    }

    query += ' ORDER BY i.internship_id DESC';

    const [rows] = await pool.query(query, params);
    return res.json({ success: true, count: rows.length, internships: rows });
  } catch (err) {
    console.error('Get internships error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch internships.' });
  }
});

// GET /api/internships/:id - get single internship
router.get('/:id', async (req, res) => {
  try {
    const internshipId = parseInt(req.params.id, 10);
    const [rows] = await pool.query(
      `SELECT i.*, c.company_name, c.email as company_email, c.industry as company_industry, c.description as company_description,
              (SELECT COUNT(*) FROM applications a WHERE a.internship_id = i.internship_id) AS applicant_count
       FROM internships i
       JOIN companies c ON i.company_id = c.company_id
       WHERE i.internship_id = ?`,
      [internshipId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Internship listing not found.' });
    }

    return res.json({ success: true, internship: rows[0] });
  } catch (err) {
    console.error('Get internship by ID error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch internship details.' });
  }
});

// POST /api/internships - company only creates internship
router.post('/', requireCompany, async (req, res) => {
  try {
    const companyId = req.session.user.id;
    const { title, description, location, stipend, eligibility, deadline } = req.body;

    // Check company approval status from DB
    const [compRows] = await pool.query(
      'SELECT verification_status FROM companies WHERE company_id = ?',
      [companyId]
    );

    if (
      compRows.length === 0 ||
      compRows[0].verification_status !== 'Approved'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Only approved companies may publish internships.'
      });
    }

    if (!title || !description || !location || !deadline) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, location, and deadline are required.'
      });
    }

    const stipendVal = stipend ? parseFloat(stipend) : 0.00;

    const [result] = await pool.query(
      `INSERT INTO internships (company_id, title, description, location, stipend, eligibility, deadline, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'Open')`,
      [
        companyId,
        title.trim(),
        description.trim(),
        location.trim(),
        stipendVal,
        eligibility ? eligibility.trim() : null,
        deadline
      ]
    );

    const [newListing] = await pool.query(
      'SELECT * FROM internships WHERE internship_id = ?',
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      message: 'Internship posted successfully.',
      internship: newListing[0]
    });
  } catch (err) {
    console.error('Create internship error:', err);
    return res.status(500).json({ success: false, message: 'Failed to create internship listing.' });
  }
});

// PUT /api/internships/:id - owning company only updates internship
router.put('/:id', requireCompany, async (req, res) => {
  try {
    const internshipId = parseInt(req.params.id, 10);
    const companyId = req.session.user.id;
    const { title, description, location, stipend, eligibility, deadline, status } = req.body;

    // Verify ownership
    const [existing] = await pool.query(
      'SELECT * FROM internships WHERE internship_id = ?',
      [internshipId]
    );

    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Internship listing not found.' });
    }

    if (existing[0].company_id !== companyId) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only modify internship listings created by your company.'
      });
    }

    if (!title || !description || !location || !deadline) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, location, and deadline are required.'
      });
    }

    const stipendVal = stipend !== undefined ? parseFloat(stipend) : existing[0].stipend;
    const statusVal = status || existing[0].status;

    await pool.query(
      `UPDATE internships
       SET title = ?, description = ?, location = ?, stipend = ?, eligibility = ?, deadline = ?, status = ?
       WHERE internship_id = ? AND company_id = ?`,
      [
        title.trim(),
        description.trim(),
        location.trim(),
        stipendVal,
        eligibility ? eligibility.trim() : null,
        deadline,
        statusVal,
        internshipId,
        companyId
      ]
    );

    const [updated] = await pool.query(
      'SELECT * FROM internships WHERE internship_id = ?',
      [internshipId]
    );

    return res.json({
      success: true,
      message: 'Internship listing updated successfully.',
      internship: updated[0]
    });
  } catch (err) {
    console.error('Update internship error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update internship.' });
  }
});

// DELETE /api/internships/:id - owning company or authorized admin
router.delete('/:id', isAuthenticated, async (req, res) => {
  try {
    const internshipId = parseInt(req.params.id, 10);
    const currentUser = req.session.user;

    const [existing] = await pool.query('SELECT * FROM internships WHERE internship_id = ?', [internshipId]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Internship not found.' });
    }

    if (currentUser.role !== 'admin' && existing[0].company_id !== currentUser.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You are not authorized to delete this internship.'
      });
    }

    await pool.query('DELETE FROM internships WHERE internship_id = ?', [internshipId]);
    return res.json({ success: true, message: 'Internship listing deleted successfully.' });
  } catch (err) {
    console.error('Delete internship error:', err);
    return res.status(500).json({ success: false, message: 'Failed to delete internship.' });
  }
});

// PATCH /api/internships/:id/status - admin only
router.patch('/:id/status', requireAdmin, async (req, res) => {
  try {
    const internshipId = parseInt(req.params.id, 10);
    const { status } = req.body;

    const validStatuses = ['Open', 'Closed', 'Pending', 'Rejected'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}.`
      });
    }

    const [result] = await pool.query(
      'UPDATE internships SET status = ? WHERE internship_id = ?',
      [status, internshipId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Internship not found.' });
    }

    return res.json({
      success: true,
      message: `Internship status updated to '${status}'.`
    });
  } catch (err) {
    console.error('Update internship status error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update internship status.' });
  }
});

module.exports = router;
