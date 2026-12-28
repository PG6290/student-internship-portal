const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { requireCompany, requireAdmin } = require('../middleware/auth');

// GET /api/companies - list companies
router.get('/', async (req, res) => {
  try {
    const { search, industry, status } = req.query;
    const currentUser = req.session?.user;

    let query = `
      SELECT company_id, company_name, email, industry, verification_status,
             verification_status AS status
      FROM companies
      WHERE 1=1
    `;
    const params = [];

    if (!currentUser || currentUser.role !== 'admin') {
      query += " AND verification_status = 'Approved'";
    } else if (status) {
      query += ' AND verification_status = ?';
      params.push(status);
    }

    if (search) {
      query += ' AND (company_name LIKE ? OR industry LIKE ?)';
      params.push(`%${search.trim()}%`, `%${search.trim()}%`);
    }

    if (industry) {
      query += ' AND industry = ?';
      params.push(industry.trim());
    }

    query += ' ORDER BY company_id DESC';

    const [rows] = await pool.query(query, params);
    return res.json({ success: true, count: rows.length, companies: rows });
  } catch (err) {
    console.error('Get companies error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch companies.'
    });
  }
});

// GET /api/companies/me - current company profile
router.get('/me', requireCompany, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT company_id, company_name, email, industry, verification_status
       FROM companies
       WHERE company_id = ?`,
      [req.session.user.id]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: 'Company record not found.'
      });
    }

    return res.json({ success: true, company: rows[0] });
  } catch (err) {
    console.error('Get company /me error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch company profile.'
    });
  }
});

// PUT /api/companies/me - update company profile
router.put('/me', requireCompany, async (req, res) => {
  try {
    const companyId = req.session.user.id;
    const { company_name, industry } = req.body;

    if (!company_name?.trim() || !industry?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Company name and industry are required.'
      });
    }

    await pool.query(
      `UPDATE companies
       SET company_name = ?, industry = ?
       WHERE company_id = ?`,
      [company_name.trim(), industry.trim(), companyId]
    );

    req.session.user.name = company_name.trim();
    req.session.user.company_name = company_name.trim();
    req.session.user.industry = industry.trim();

    const [updated] = await pool.query(
      `SELECT company_id, company_name, email, industry, verification_status,
              verification_status AS status
       FROM companies WHERE company_id = ?`,
      [companyId]
    );

    return res.json({
      success: true,
      message: 'Company profile updated successfully.',
      company: updated[0]
    });
  } catch (err) {
    console.error('Update company /me error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to update company profile.'
    });
  }
});

// GET /api/companies/:id - company details
router.get('/:id', async (req, res) => {
  try {
    const companyId = Number(req.params.id);

    if (!Number.isInteger(companyId) || companyId < 1) {
      return res.status(400).json({
        success: false,
        message: 'Invalid company ID.'
      });
    }

    const [rows] = await pool.query(
      `SELECT company_id, company_name, email, industry, verification_status,
              verification_status AS status
       FROM companies WHERE company_id = ?`,
      [companyId]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: 'Company not found.'
      });
    }

    return res.json({ success: true, company: rows[0] });
  } catch (err) {
    console.error('Get company by ID error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch company details.'
    });
  }
});

// PATCH /api/companies/:id/status - admin approval
router.patch('/:id/status', requireAdmin, async (req, res) => {
  try {
    const companyId = Number(req.params.id);
    const { status } = req.body;

    if (!Number.isInteger(companyId) || companyId < 1) {
      return res.status(400).json({
        success: false,
        message: 'Invalid company ID.'
      });
    }

    if (!['Pending', 'Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be Pending, Approved, or Rejected.'
      });
    }

    const [result] = await pool.query(
      'UPDATE companies SET verification_status = ? WHERE company_id = ?',
      [status, companyId]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: 'Company not found.'
      });
    }

    return res.json({
      success: true,
      message: `Company status updated to '${status}'.`
    });
  } catch (err) {
    console.error('Update company status error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to update company status.'
    });
  }
});

module.exports = router;
