const { pool } = require('../config/db');

// 1. Browse Internships with multi-faceted search & filters
async function getInternships(req, res) {
  try {
    const {
      search,
      domain,
      work_mode,
      location,
      skills,
      paid_type, // 'paid', 'unpaid', 'all'
      min_stipend,
      max_cgpa, // student cgpa filter: show internships where student is eligible
      company_id,
      sort = 'newest'
    } = req.query;

    let query = `
      SELECT 
        i.internship_id,
        i.title,
        i.description,
        i.domain,
        i.required_skills,
        i.openings,
        i.eligibility_criteria,
        i.minimum_cgpa,
        i.stipend,
        i.work_mode,
        i.location,
        i.duration_months,
        i.start_date,
        i.application_deadline,
        i.status,
        i.created_at,
        c.company_id,
        c.company_name,
        c.website AS company_website,
        c.industry AS company_industry,
        c.verification_status,
        COUNT(a.application_id) AS total_applicants
      FROM internships i
      JOIN companies c ON i.company_id = c.company_id
      LEFT JOIN applications a ON i.internship_id = a.internship_id
      WHERE i.status IN ('Open', 'Approved') 
        AND c.verification_status = 'Approved'
    `;

    const params = [];

    // Search query on title, company name, domain, skills, description
    if (search && search.trim()) {
      query += ` AND (
        i.title LIKE ? OR 
        c.company_name LIKE ? OR 
        i.domain LIKE ? OR 
        i.required_skills LIKE ? OR
        i.description LIKE ?
      )`;
      const s = `%${search.trim()}%`;
      params.push(s, s, s, s, s);
    }

    // Domain filter
    if (domain && domain !== 'All') {
      query += ` AND i.domain = ?`;
      params.push(domain);
    }

    // Work Mode filter
    if (work_mode && work_mode !== 'All') {
      query += ` AND i.work_mode = ?`;
      params.push(work_mode);
    }

    // Location filter
    if (location && location.trim()) {
      query += ` AND i.location LIKE ?`;
      params.push(`%${location.trim()}%`);
    }

    // Required Skills filter
    if (skills && skills.trim()) {
      query += ` AND i.required_skills LIKE ?`;
      params.push(`%${skills.trim()}%`);
    }

    // Paid / Unpaid filter
    if (paid_type === 'paid') {
      query += ` AND i.stipend > 0`;
    } else if (paid_type === 'unpaid') {
      query += ` AND i.stipend = 0`;
    }

    // Minimum Stipend
    if (min_stipend && parseFloat(min_stipend) > 0) {
      query += ` AND i.stipend >= ?`;
      params.push(parseFloat(min_stipend));
    }

    // Filter by student CGPA eligibility
    if (max_cgpa && !isNaN(parseFloat(max_cgpa))) {
      query += ` AND i.minimum_cgpa <= ?`;
      params.push(parseFloat(max_cgpa));
    }

    // Specific Company
    if (company_id) {
      query += ` AND i.company_id = ?`;
      params.push(company_id);
    }

    query += ` GROUP BY i.internship_id, c.company_id`;

    // Sorting
    if (sort === 'stipend_high') {
      query += ` ORDER BY i.stipend DESC`;
    } else if (sort === 'deadline') {
      query += ` ORDER BY i.application_deadline ASC`;
    } else {
      query += ` ORDER BY i.created_at DESC`;
    }

    const [rows] = await pool.query(query, params);

    return res.status(200).json({
      success: true,
      count: rows.length,
      internships: rows
    });
  } catch (error) {
    console.error('getInternships Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve internship listings.' });
  }
}

// 2. Get Single Internship by ID
async function getInternshipById(req, res) {
  try {
    const internshipId = req.params.id;
    const [rows] = await pool.query(
      `SELECT 
        i.*,
        c.company_id,
        c.company_name,
        c.email AS company_email,
        c.phone AS company_phone,
        c.website AS company_website,
        c.industry AS company_industry,
        c.description AS company_description,
        c.location AS company_location,
        c.verification_status,
        COUNT(a.application_id) AS total_applicants
       FROM internships i
       JOIN companies c ON i.company_id = c.company_id
       LEFT JOIN applications a ON i.internship_id = a.internship_id
       WHERE i.internship_id = ?
       GROUP BY i.internship_id, c.company_id`,
      [internshipId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Internship not found.' });
    }

    return res.status(200).json({
      success: true,
      internship: rows[0]
    });
  } catch (error) {
    console.error('getInternshipById Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve internship details.' });
  }
}

module.exports = {
  getInternships,
  getInternshipById
};
