const { pool } = require('../config/db');

// 1. Get Company Profile
async function getProfile(req, res) {
  try {
    const companyId = req.user.id;
    const [rows] = await pool.query(
      `SELECT company_id, company_name, email, phone, website, industry, 
              description, location, verification_status, created_at, updated_at
       FROM companies 
       WHERE company_id = ?`,
      [companyId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Company record not found.' });
    }

    return res.status(200).json({
      success: true,
      profile: rows[0]
    });
  } catch (error) {
    console.error('Company getProfile Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve company profile.' });
  }
}

// 2. Update Company Profile
async function updateProfile(req, res) {
  try {
    const companyId = req.user.id;
    const { company_name, phone, website, industry, description, location } = req.body;

    await pool.query(
      `UPDATE companies 
       SET company_name = COALESCE(?, company_name),
           phone = COALESCE(?, phone),
           website = COALESCE(?, website),
           industry = COALESCE(?, industry),
           description = COALESCE(?, description),
           location = COALESCE(?, location),
           updated_at = CURRENT_TIMESTAMP
       WHERE company_id = ?`,
      [company_name, phone, website, industry, description, location, companyId]
    );

    return res.status(200).json({
      success: true,
      message: 'Company profile updated successfully.'
    });
  } catch (error) {
    console.error('Company updateProfile Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update company profile.' });
  }
}

// 3. Get Internships Created by Current Company
async function getCompanyInternships(req, res) {
  try {
    const companyId = req.user.id;
    const [rows] = await pool.query(
      `SELECT i.*, 
              COUNT(a.application_id) AS total_applications,
              SUM(CASE WHEN a.application_status = 'Selected' THEN 1 ELSE 0 END) AS selected_count,
              SUM(CASE WHEN a.application_status = 'Shortlisted' THEN 1 ELSE 0 END) AS shortlisted_count
       FROM internships i
       LEFT JOIN applications a ON i.internship_id = a.internship_id
       WHERE i.company_id = ?
       GROUP BY i.internship_id
       ORDER BY i.created_at DESC`,
      [companyId]
    );

    return res.status(200).json({
      success: true,
      internships: rows
    });
  } catch (error) {
    console.error('getCompanyInternships Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve company internships.' });
  }
}

// 4. Create New Internship Posting (Enforce Approved status check)
async function createInternship(req, res) {
  try {
    const companyId = req.user.id;

    // Check verification status
    const [cRows] = await pool.query(
      'SELECT verification_status FROM companies WHERE company_id = ?',
      [companyId]
    );

    if (cRows.length === 0 || cRows[0].verification_status !== 'Approved') {
      return res.status(403).json({
        success: false,
        message: 'Your company verification is still Pending or Rejected. Only approved companies can publish internships.'
      });
    }

    const {
      title,
      description,
      domain,
      required_skills,
      openings = 1,
      eligibility_criteria,
      minimum_cgpa = 0.0,
      stipend = 0.0,
      work_mode = 'Remote',
      location,
      duration_months = 3,
      start_date,
      application_deadline
    } = req.body;

    if (!title || !description || !domain || !required_skills || !location || !start_date || !application_deadline) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required internship posting fields.'
      });
    }

    const [result] = await pool.query(
      `INSERT INTO internships (
        company_id, title, description, domain, required_skills, openings,
        eligibility_criteria, minimum_cgpa, stipend, work_mode, location,
        duration_months, start_date, application_deadline, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Open')`,
      [
        companyId,
        title.trim(),
        description.trim(),
        domain.trim(),
        required_skills.trim(),
        parseInt(openings, 10) || 1,
        eligibility_criteria || '',
        parseFloat(minimum_cgpa) || 0.0,
        parseFloat(stipend) || 0.0,
        work_mode,
        location.trim(),
        parseInt(duration_months, 10) || 3,
        start_date,
        application_deadline
      ]
    );

    const newId = result.insertId;

    // Sync skills junction
    if (required_skills) {
      const skillsArr = required_skills.split(',').map(s => s.trim()).filter(Boolean);
      for (const sk of skillsArr) {
        try {
          const [sRow] = await pool.query('SELECT skill_id FROM skills WHERE LOWER(skill_name) = LOWER(?)', [sk]);
          let sId;
          if (sRow.length > 0) {
            sId = sRow[0].skill_id;
          } else {
            const [ins] = await pool.query('INSERT INTO skills (skill_name) VALUES (?)', [sk]);
            sId = ins.insertId;
          }
          await pool.query('INSERT IGNORE INTO internship_skills (internship_id, skill_id) VALUES (?, ?)', [newId, sId]);
        } catch (e) {}
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Internship posting published successfully!',
      internship_id: newId
    });
  } catch (error) {
    console.error('createInternship Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create internship posting.' });
  }
}

// 5. Update Internship Posting
async function updateInternship(req, res) {
  try {
    const companyId = req.user.id;
    const internshipId = req.params.id;

    // Verify ownership
    const [check] = await pool.query(
      'SELECT internship_id FROM internships WHERE internship_id = ? AND company_id = ?',
      [internshipId, companyId]
    );

    if (check.length === 0) {
      return res.status(403).json({ success: false, message: 'Internship not found or unauthorized.' });
    }

    const {
      title,
      description,
      domain,
      required_skills,
      openings,
      eligibility_criteria,
      minimum_cgpa,
      stipend,
      work_mode,
      location,
      duration_months,
      start_date,
      application_deadline,
      status
    } = req.body;

    await pool.query(
      `UPDATE internships 
       SET title = COALESCE(?, title),
           description = COALESCE(?, description),
           domain = COALESCE(?, domain),
           required_skills = COALESCE(?, required_skills),
           openings = COALESCE(?, openings),
           eligibility_criteria = COALESCE(?, eligibility_criteria),
           minimum_cgpa = COALESCE(?, minimum_cgpa),
           stipend = COALESCE(?, stipend),
           work_mode = COALESCE(?, work_mode),
           location = COALESCE(?, location),
           duration_months = COALESCE(?, duration_months),
           start_date = COALESCE(?, start_date),
           application_deadline = COALESCE(?, application_deadline),
           status = COALESCE(?, status),
           updated_at = CURRENT_TIMESTAMP
       WHERE internship_id = ? AND company_id = ?`,
      [
        title, description, domain, required_skills, openings,
        eligibility_criteria, minimum_cgpa, stipend, work_mode, location,
        duration_months, start_date, application_deadline, status,
        internshipId, companyId
      ]
    );

    return res.status(200).json({ success: true, message: 'Internship updated successfully.' });
  } catch (error) {
    console.error('updateInternship Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update internship.' });
  }
}

// 6. Close Internship Posting
async function closeInternship(req, res) {
  try {
    const companyId = req.user.id;
    const internshipId = req.params.id;

    const [result] = await pool.query(
      `UPDATE internships 
       SET status = 'Closed', updated_at = CURRENT_TIMESTAMP 
       WHERE internship_id = ? AND company_id = ?`,
      [internshipId, companyId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Internship not found or unauthorized.' });
    }

    return res.status(200).json({ success: true, message: 'Internship status updated to Closed.' });
  } catch (error) {
    console.error('closeInternship Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to close internship.' });
  }
}

// 7. Delete Internship Posting
async function deleteInternship(req, res) {
  try {
    const companyId = req.user.id;
    const internshipId = req.params.id;

    const [result] = await pool.query(
      'DELETE FROM internships WHERE internship_id = ? AND company_id = ?',
      [internshipId, companyId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Internship not found or unauthorized.' });
    }

    return res.status(200).json({ success: true, message: 'Internship posting deleted successfully.' });
  } catch (error) {
    console.error('deleteInternship Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete internship.' });
  }
}

// 8. View Applicants for an Internship (Multi-table join, strict company isolation)
async function getInternshipApplicants(req, res) {
  try {
    const companyId = req.user.id;
    const internshipId = req.params.id;

    // Verify company ownership of this internship
    const [iRows] = await pool.query(
      'SELECT internship_id, title FROM internships WHERE internship_id = ? AND company_id = ?',
      [internshipId, companyId]
    );

    if (iRows.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: You do not have permission to view applicants for this internship.'
      });
    }

    const [applicants] = await pool.query(
      `SELECT a.application_id, a.application_status, a.resume_url, a.cover_letter, 
              a.applied_at, a.updated_at,
              s.student_id, s.registration_number, s.full_name, s.email, 
              s.phone, s.department, s.degree, s.year_of_study, s.cgpa, 
              s.skills, s.github_url, s.linkedin_url
       FROM applications a
       JOIN students s ON a.student_id = s.student_id
       WHERE a.internship_id = ?
       ORDER BY s.cgpa DESC, a.applied_at ASC`,
      [internshipId]
    );

    return res.status(200).json({
      success: true,
      internship: iRows[0],
      applicants
    });
  } catch (error) {
    console.error('getInternshipApplicants Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve applicants.' });
  }
}

// 9. Update Application Status (Shortlist, Select, Reject) - Using Stored Procedure
async function updateApplicationStatus(req, res) {
  try {
    const companyId = req.user.id;
    const applicationId = req.params.id;
    const { status, comments = '' } = req.body;

    const validStatuses = ['Applied', 'Under Review', 'Shortlisted', 'Selected', 'Rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    // Security check: verify this application is for an internship belonging to THIS company
    const [authCheck] = await pool.query(
      `SELECT a.application_id, a.application_status, a.student_id, i.title, i.company_id
       FROM applications a
       JOIN internships i ON a.internship_id = i.internship_id
       WHERE a.application_id = ? AND i.company_id = ?`,
      [applicationId, companyId]
    );

    if (authCheck.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: You can only update applications submitted to your own company postings.'
      });
    }

    // Call stored procedure sp_update_application_status
    await pool.query(
      'CALL sp_update_application_status(?, ?, ?, ?)',
      [applicationId, status, 'Company', comments || `Company updated candidate status to ${status}`]
    );

    return res.status(200).json({
      success: true,
      message: `Applicant status updated to '${status}' successfully.`
    });
  } catch (error) {
    console.error('updateApplicationStatus Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update applicant status.' });
  }
}

// 10. Get Company Dashboard Metrics
async function getCompanyStats(req, res) {
  try {
    const companyId = req.user.id;
    const [cRow] = await pool.query(
      'SELECT company_name, verification_status FROM companies WHERE company_id = ?',
      [companyId]
    );

    const [stats] = await pool.query(
      `SELECT 
        COUNT(DISTINCT i.internship_id) AS total_internships,
        SUM(CASE WHEN i.status = 'Open' THEN 1 ELSE 0 END) AS active_internships,
        COUNT(a.application_id) AS total_applications_received,
        SUM(CASE WHEN a.application_status = 'Shortlisted' THEN 1 ELSE 0 END) AS shortlisted_count,
        SUM(CASE WHEN a.application_status = 'Selected' THEN 1 ELSE 0 END) AS selected_count
       FROM internships i
       LEFT JOIN applications a ON i.internship_id = a.internship_id
       WHERE i.company_id = ?`,
      [companyId]
    );

    return res.status(200).json({
      success: true,
      company: cRow[0],
      stats: {
        total_internships: stats[0].total_internships || 0,
        active_internships: stats[0].active_internships || 0,
        total_applications_received: stats[0].total_applications_received || 0,
        shortlisted_count: stats[0].shortlisted_count || 0,
        selected_count: stats[0].selected_count || 0
      }
    });
  } catch (error) {
    console.error('getCompanyStats Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to calculate company statistics.' });
  }
}

module.exports = {
  getProfile,
  updateProfile,
  getCompanyInternships,
  createInternship,
  updateInternship,
  closeInternship,
  deleteInternship,
  getInternshipApplicants,
  updateApplicationStatus,
  getCompanyStats
};
