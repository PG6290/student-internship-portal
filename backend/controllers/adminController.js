const { pool } = require('../config/db');

// 1. Admin Dashboard Statistics
async function getDashboardStats(req, res) {
  try {
    const [counts] = await pool.query(`
      SELECT 
        (SELECT COUNT(*) FROM students) AS total_students,
        (SELECT COUNT(*) FROM companies) AS total_companies,
        (SELECT COUNT(*) FROM companies WHERE verification_status = 'Pending') AS pending_verifications,
        (SELECT COUNT(*) FROM internships) AS total_internships,
        (SELECT COUNT(*) FROM internships WHERE status = 'Open') AS active_internships,
        (SELECT COUNT(*) FROM applications) AS total_applications,
        (SELECT COUNT(*) FROM applications WHERE application_status = 'Selected') AS total_placed
    `);

    // Applications by Status for Charts
    const [statusStats] = await pool.query(`
      SELECT application_status, COUNT(*) AS count 
      FROM applications 
      GROUP BY application_status
    `);

    // Internships by Domain for Charts
    const [domainStats] = await pool.query(`
      SELECT domain, COUNT(*) AS count, AVG(stipend) AS avg_stipend 
      FROM internships 
      GROUP BY domain
    `);

    // Recent 5 Applications
    const [recentApplications] = await pool.query(`
      SELECT a.application_id, a.application_status, a.applied_at,
             s.full_name AS student_name, s.department, s.cgpa,
             i.title AS internship_title, c.company_name
      FROM applications a
      JOIN students s ON a.student_id = s.student_id
      JOIN internships i ON a.internship_id = i.internship_id
      JOIN companies c ON i.company_id = c.company_id
      ORDER BY a.applied_at DESC
      LIMIT 5
    `);

    return res.status(200).json({
      success: true,
      stats: counts[0],
      charts: {
        application_statuses: statusStats,
        domains: domainStats
      },
      recent_applications: recentApplications
    });
  } catch (error) {
    console.error('getDashboardStats Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve admin dashboard stats.' });
  }
}

// 2. Student Accounts Management
async function getStudents(req, res) {
  try {
    const { search, department } = req.query;
    let query = `
      SELECT student_id, registration_number, full_name, email, phone, 
             department, degree, year_of_study, cgpa, skills, resume_url, created_at,
             (SELECT COUNT(*) FROM applications WHERE student_id = students.student_id) AS total_applications,
             (SELECT COUNT(*) FROM applications WHERE student_id = students.student_id AND application_status = 'Selected') AS offers_count
      FROM students
      WHERE 1=1
    `;
    const params = [];

    if (search && search.trim()) {
      query += ` AND (full_name LIKE ? OR registration_number LIKE ? OR email LIKE ?)`;
      const s = `%${search.trim()}%`;
      params.push(s, s, s);
    }

    if (department && department !== 'All') {
      query += ` AND department = ?`;
      params.push(department);
    }

    query += ` ORDER BY created_at DESC`;

    const [rows] = await pool.query(query, params);
    return res.status(200).json({ success: true, count: rows.length, students: rows });
  } catch (error) {
    console.error('getStudents Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve students.' });
  }
}

async function updateStudent(req, res) {
  try {
    const studentId = req.params.id;
    const { full_name, phone, department, degree, year_of_study, cgpa, skills } = req.body;

    await pool.query(
      `UPDATE students 
       SET full_name = COALESCE(?, full_name),
           phone = COALESCE(?, phone),
           department = COALESCE(?, department),
           degree = COALESCE(?, degree),
           year_of_study = COALESCE(?, year_of_study),
           cgpa = COALESCE(?, cgpa),
           skills = COALESCE(?, skills),
           updated_at = CURRENT_TIMESTAMP
       WHERE student_id = ?`,
      [full_name, phone, department, degree, year_of_study, cgpa, skills, studentId]
    );

    return res.status(200).json({ success: true, message: 'Student account updated.' });
  } catch (error) {
    console.error('updateStudent Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update student.' });
  }
}

async function deleteStudent(req, res) {
  try {
    const studentId = req.params.id;
    await pool.query('DELETE FROM students WHERE student_id = ?', [studentId]);
    return res.status(200).json({ success: true, message: 'Student account deleted.' });
  } catch (error) {
    console.error('deleteStudent Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete student.' });
  }
}

// 3. Company Accounts Management & Verification
async function getCompanies(req, res) {
  try {
    const { search, status } = req.query;
    let query = `
      SELECT c.*,
             COUNT(DISTINCT i.internship_id) AS total_internships,
             COUNT(a.application_id) AS total_applications_received
      FROM companies c
      LEFT JOIN internships i ON c.company_id = i.company_id
      LEFT JOIN applications a ON i.internship_id = a.internship_id
      WHERE 1=1
    `;
    const params = [];

    if (search && search.trim()) {
      query += ` AND (c.company_name LIKE ? OR c.email LIKE ? OR c.industry LIKE ?)`;
      const s = `%${search.trim()}%`;
      params.push(s, s, s);
    }

    if (status && status !== 'All') {
      query += ` AND c.verification_status = ?`;
      params.push(status);
    }

    query += ` GROUP BY c.company_id ORDER BY c.created_at DESC`;

    const [rows] = await pool.query(query, params);
    return res.status(200).json({ success: true, count: rows.length, companies: rows });
  } catch (error) {
    console.error('getCompanies Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve companies.' });
  }
}

async function updateCompany(req, res) {
  try {
    const companyId = req.params.id;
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

    return res.status(200).json({ success: true, message: 'Company account updated.' });
  } catch (error) {
    console.error('updateCompany Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update company.' });
  }
}

async function updateCompanyVerification(req, res) {
  try {
    const companyId = req.params.id;
    const { verification_status } = req.body;

    if (!['Approved', 'Rejected', 'Pending'].includes(verification_status)) {
      return res.status(400).json({ success: false, message: 'Invalid verification status.' });
    }

    await pool.query(
      `UPDATE companies 
       SET verification_status = ?, updated_at = CURRENT_TIMESTAMP 
       WHERE company_id = ?`,
      [verification_status, companyId]
    );

    // Notify company
    await pool.query(
      `INSERT INTO notifications (recipient_role, recipient_id, message)
       VALUES ('Company', ?, CONCAT('Your company registration status has been updated to: ', ?))`,
      [companyId, verification_status]
    );

    return res.status(200).json({
      success: true,
      message: `Company verification status set to '${verification_status}'.`
    });
  } catch (error) {
    console.error('updateCompanyVerification Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update verification status.' });
  }
}

async function deleteCompany(req, res) {
  try {
    const companyId = req.params.id;
    await pool.query('DELETE FROM companies WHERE company_id = ?', [companyId]);
    return res.status(200).json({ success: true, message: 'Company account deleted.' });
  } catch (error) {
    console.error('deleteCompany Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete company.' });
  }
}

// 4. Admin Internships Moderation
async function getAllInternships(req, res) {
  try {
    const [rows] = await pool.query(`
      SELECT i.*, c.company_name, c.email AS company_email, c.verification_status,
             COUNT(a.application_id) AS total_applicants
      FROM internships i
      JOIN companies c ON i.company_id = c.company_id
      LEFT JOIN applications a ON i.internship_id = a.internship_id
      GROUP BY i.internship_id
      ORDER BY i.created_at DESC
    `);
    return res.status(200).json({ success: true, internships: rows });
  } catch (error) {
    console.error('getAllInternships Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve internships.' });
  }
}

async function updateInternshipStatus(req, res) {
  try {
    const internshipId = req.params.id;
    const { status } = req.body;

    if (!['Pending', 'Approved', 'Open', 'Closed', 'Rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid internship status.' });
    }

    await pool.query(
      'UPDATE internships SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE internship_id = ?',
      [status, internshipId]
    );

    return res.status(200).json({ success: true, message: `Internship status changed to '${status}'.` });
  } catch (error) {
    console.error('updateInternshipStatus Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update internship status.' });
  }
}

async function deleteInternship(req, res) {
  try {
    const internshipId = req.params.id;
    await pool.query('DELETE FROM internships WHERE internship_id = ?', [internshipId]);
    return res.status(200).json({ success: true, message: 'Internship removed successfully.' });
  } catch (error) {
    console.error('deleteInternship Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to remove internship.' });
  }
}

// 5. Admin All Applications
async function getAllApplications(req, res) {
  try {
    const [rows] = await pool.query(`
      SELECT 
        a.application_id, a.student_id, a.internship_id, a.application_status, 
        a.resume_url, a.cover_letter, a.applied_at, a.updated_at,
        s.registration_number, s.full_name AS student_name, s.department, s.cgpa, s.email AS student_email,
        i.title AS internship_title, i.domain, i.stipend, i.work_mode,
        c.company_name
      FROM applications a
      JOIN students s ON a.student_id = s.student_id
      JOIN internships i ON a.internship_id = i.internship_id
      JOIN companies c ON i.company_id = c.company_id
      ORDER BY a.applied_at DESC
    `);
    return res.status(200).json({ success: true, applications: rows });
  } catch (error) {
    console.error('getAllApplications Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve applications.' });
  }
}

// 6. Reports Generation (Students placed, Domain analysis, Status breakdown)
async function getReports(req, res) {
  try {
    // 1. Placed Students (from Database View v_selected_students_report)
    const [selectedStudents] = await pool.query('SELECT * FROM v_selected_students_report ORDER BY selected_date DESC');

    // 2. Domain Statistics (from Database View v_domain_stats)
    const [domainReport] = await pool.query('SELECT * FROM v_domain_stats');

    // 3. Department Placement Breakdown
    const [deptReport] = await pool.query(`
      SELECT 
        s.department,
        COUNT(DISTINCT s.student_id) AS registered_students,
        COUNT(a.application_id) AS total_applications,
        SUM(CASE WHEN a.application_status = 'Selected' THEN 1 ELSE 0 END) AS selected_students,
        ROUND((SUM(CASE WHEN a.application_status = 'Selected' THEN 1 ELSE 0 END) / NULLIF(COUNT(DISTINCT s.student_id), 0)) * 100, 2) AS placement_rate
      FROM students s
      LEFT JOIN applications a ON s.student_id = a.student_id
      GROUP BY s.department
    `);

    // 4. Company Recruitment Activity
    const [companyReport] = await pool.query(`
      SELECT 
        c.company_id, c.company_name, c.industry, c.location, c.verification_status,
        COUNT(DISTINCT i.internship_id) AS openings_posted,
        COUNT(a.application_id) AS applicants_received,
        SUM(CASE WHEN a.application_status = 'Selected' THEN 1 ELSE 0 END) AS total_hired
      FROM companies c
      LEFT JOIN internships i ON c.company_id = i.company_id
      LEFT JOIN applications a ON i.internship_id = a.internship_id
      GROUP BY c.company_id
    `);

    return res.status(200).json({
      success: true,
      reports: {
        placed_students: selectedStudents,
        domain_statistics: domainReport,
        department_statistics: deptReport,
        company_recruitment: companyReport
      }
    });
  } catch (error) {
    console.error('getReports Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to generate reports.' });
  }
}

// 7. Announcements Management
async function getAnnouncements(req, res) {
  try {
    const [rows] = await pool.query(`
      SELECT a.*, adm.name AS author_name 
      FROM announcements a
      JOIN admins adm ON a.admin_id = adm.admin_id
      ORDER BY a.published_at DESC
    `);
    return res.status(200).json({ success: true, announcements: rows });
  } catch (error) {
    console.error('getAnnouncements Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve announcements.' });
  }
}

async function createAnnouncement(req, res) {
  try {
    const adminId = req.user.id;
    const { title, message, expiry_date } = req.body;

    if (!title || !message) {
      return res.status(400).json({ success: false, message: 'Title and message are required.' });
    }

    const [result] = await pool.query(
      'INSERT INTO announcements (admin_id, title, message, expiry_date) VALUES (?, ?, ?, ?)',
      [adminId, title.trim(), message.trim(), expiry_date || null]
    );

    return res.status(201).json({
      success: true,
      message: 'Announcement published successfully.',
      announcement_id: result.insertId
    });
  } catch (error) {
    console.error('createAnnouncement Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to publish announcement.' });
  }
}

async function deleteAnnouncement(req, res) {
  try {
    const announcementId = req.params.id;
    await pool.query('DELETE FROM announcements WHERE announcement_id = ?', [announcementId]);
    return res.status(200).json({ success: true, message: 'Announcement deleted.' });
  } catch (error) {
    console.error('deleteAnnouncement Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete announcement.' });
  }
}

module.exports = {
  getDashboardStats,
  getStudents,
  updateStudent,
  deleteStudent,
  getCompanies,
  updateCompany,
  updateCompanyVerification,
  deleteCompany,
  getAllInternships,
  updateInternshipStatus,
  deleteInternship,
  getAllApplications,
  getReports,
  getAnnouncements,
  createAnnouncement,
  deleteAnnouncement
};
