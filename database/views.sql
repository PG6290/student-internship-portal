-- ============================================================================
-- STUDENT INTERNSHIP PORTAL MANAGEMENT SYSTEM ("InternHub")
-- Relational Reporting Views (MySQL 8.0+)
-- Provides pre-aggregated and denormalized views for Student, Recruiter, and Admin Portals
-- ============================================================================

USE internhub_db;

-- ============================================================================
-- 1. VIEW: vw_student_applications
-- Detailed application history view for students tracking their progress.
-- ============================================================================
DROP VIEW IF EXISTS vw_student_applications;
CREATE VIEW vw_student_applications AS
SELECT 
    a.application_id,
    a.student_id,
    s.name AS student_name,
    s.email AS student_email,
    d.dept_name AS department_name,
    s.cgpa,
    a.internship_id,
    i.title AS internship_title,
    i.work_mode,
    i.location AS internship_location,
    i.duration,
    i.stipend,
    c.company_id,
    c.name AS company_name,
    c.email AS company_email,
    a.applied_date,
    a.status AS application_status,
    a.reviewed_at,
    a.feedback
FROM applications a
INNER JOIN students s ON a.student_id = s.student_id
INNER JOIN departments d ON s.dept_id = d.dept_id
INNER JOIN internships i ON a.internship_id = i.internship_id
INNER JOIN companies c ON i.company_id = c.company_id;

-- ============================================================================
-- 2. VIEW: vw_recruiter_applicant_board
-- Candidate evaluation view for corporate recruiters to review applicants.
-- ============================================================================
DROP VIEW IF EXISTS vw_recruiter_applicant_board;
CREATE VIEW vw_recruiter_applicant_board AS
SELECT 
    a.application_id,
    c.company_id,
    c.name AS company_name,
    i.internship_id,
    i.title AS internship_title,
    s.student_id,
    s.name AS student_name,
    s.email AS student_email,
    s.phone AS student_phone,
    d.dept_name AS department,
    s.year_of_study,
    s.cgpa,
    s.skills AS student_skills,
    s.resume_file,
    a.cover_note,
    a.applied_date,
    a.status AS application_status,
    a.reviewed_at,
    a.feedback
FROM applications a
INNER JOIN internships i ON a.internship_id = i.internship_id
INNER JOIN companies c ON i.company_id = c.company_id
INNER JOIN students s ON a.student_id = s.student_id
INNER JOIN departments d ON s.dept_id = d.dept_id;

-- ============================================================================
-- 3. VIEW: vw_placement_cell_metrics
-- Department-wise placement and internship performance for administrative reporting.
-- ============================================================================
DROP VIEW IF EXISTS vw_placement_cell_metrics;
CREATE VIEW vw_placement_cell_metrics AS
SELECT 
    d.dept_id,
    d.dept_name,
    d.dept_code,
    COUNT(DISTINCT s.student_id) AS total_enrolled_students,
    COUNT(DISTINCT a.application_id) AS total_applications_submitted,
    COUNT(DISTINCT CASE WHEN a.status = 'Shortlisted' THEN a.application_id END) AS shortlisted_count,
    COUNT(DISTINCT CASE WHEN a.status = 'Selected' THEN a.student_id END) AS selected_students_count,
    ROUND(
        COUNT(DISTINCT CASE WHEN a.status = 'Selected' THEN a.student_id END) * 100.0 / 
        NULLIF(COUNT(DISTINCT s.student_id), 0), 2
    ) AS selection_rate_percentage
FROM departments d
LEFT JOIN students s ON d.dept_id = s.dept_id
LEFT JOIN applications a ON s.student_id = a.student_id
GROUP BY d.dept_id, d.dept_name, d.dept_code;

-- ============================================================================
-- 4. VIEW: vw_active_internships
-- Public and student discovery view listing active roles with days remaining.
-- ============================================================================
DROP VIEW IF EXISTS vw_active_internships;
CREATE VIEW vw_active_internships AS
SELECT 
    i.internship_id,
    i.title,
    i.location,
    i.work_mode,
    i.duration,
    i.stipend,
    i.openings,
    i.deadline,
    DATEDIFF(i.deadline, CURDATE()) AS days_remaining,
    i.required_skills,
    i.eligibility,
    i.benefits,
    c.company_id,
    c.name AS company_name,
    c.industry,
    c.location AS company_headquarters,
    c.website,
    (SELECT COUNT(*) FROM applications a WHERE a.internship_id = i.internship_id) AS applicant_count
FROM internships i
INNER JOIN companies c ON i.company_id = c.company_id
WHERE i.status = 'Active' AND i.deadline >= CURDATE();

-- ============================================================================
-- 5. VIEW: vw_company_summary
-- Summarizes recruiter engagement, total vacancies posted, and hiring throughput.
-- ============================================================================
DROP VIEW IF EXISTS vw_company_summary;
CREATE VIEW vw_company_summary AS
SELECT 
    c.company_id,
    c.name AS company_name,
    c.email,
    c.industry,
    c.location,
    COUNT(DISTINCT i.internship_id) AS total_internships_posted,
    COUNT(DISTINCT a.application_id) AS total_applications_received,
    COUNT(DISTINCT CASE WHEN a.status = 'Selected' THEN a.student_id END) AS total_hires_made
FROM companies c
LEFT JOIN internships i ON c.company_id = i.company_id
LEFT JOIN applications a ON i.internship_id = a.internship_id
GROUP BY c.company_id, c.name, c.email, c.industry, c.location;
