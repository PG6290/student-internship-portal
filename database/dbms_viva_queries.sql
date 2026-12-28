-- ============================================================================
-- STUDENT INTERNSHIP PORTAL MANAGEMENT SYSTEM ("InternHub")
-- Essential DBMS Viva & Evaluation Queries (MySQL 8.0+)
-- Covers: Joins, Aggregations, Group By, Having, Subqueries, Window Functions, Triggers
-- ============================================================================

USE internhub_db;

-- ============================================================================
-- QUERY 1: Multi-Table JOIN with Aggregation
-- Retrieve all active internships with company details and total applicant count.
-- Concepts: INNER JOIN, LEFT JOIN, GROUP BY, COALESCE
-- ============================================================================
SELECT 
    i.internship_id,
    i.title AS internship_title,
    c.name AS company_name,
    c.location AS headquarters,
    i.work_mode,
    i.stipend,
    i.deadline,
    COUNT(a.application_id) AS total_applicants
FROM internships i
INNER JOIN companies c ON i.company_id = c.company_id
LEFT JOIN applications a ON i.internship_id = a.internship_id
WHERE i.status = 'Active'
GROUP BY i.internship_id, i.title, c.name, c.location, i.work_mode, i.stipend, i.deadline
ORDER BY total_applicants DESC;

-- ============================================================================
-- QUERY 2: Filtering with Relational IN Clause
-- Find all students with CGPA >= 8.5 who have received 'Shortlisted' or 'Selected' status.
-- Concepts: INNER JOIN, WHERE, IN, ORDER BY
-- ============================================================================
SELECT 
    s.student_id,
    s.name AS student_name,
    d.dept_name AS department,
    s.cgpa,
    i.title AS applied_role,
    c.name AS company_name,
    a.status AS current_status,
    a.applied_date
FROM students s
INNER JOIN departments d ON s.dept_id = d.dept_id
INNER JOIN applications a ON s.student_id = a.student_id
INNER JOIN internships i ON a.internship_id = i.internship_id
INNER JOIN companies c ON i.company_id = c.company_id
WHERE s.cgpa >= 8.50 
  AND a.status IN ('Shortlisted', 'Selected')
ORDER BY s.cgpa DESC, a.status ASC;

-- ============================================================================
-- QUERY 3: Conditional Aggregation & Placement Rate Analysis
-- Calculate department-wise performance, total applications, and placement percentage.
-- Concepts: LEFT JOIN, GROUP BY, CASE Expressions, NULLIF, ROUND
-- ============================================================================
SELECT 
    d.dept_code,
    d.dept_name,
    COUNT(DISTINCT s.student_id) AS total_enrolled,
    COUNT(a.application_id) AS total_applications_placed,
    COUNT(CASE WHEN a.status = 'Selected' THEN 1 END) AS selected_offers,
    COUNT(CASE WHEN a.status = 'Shortlisted' THEN 1 END) AS pending_interviews,
    ROUND(
        COUNT(DISTINCT CASE WHEN a.status = 'Selected' THEN s.student_id END) * 100.0 / 
        NULLIF(COUNT(DISTINCT s.student_id), 0), 2
    ) AS placement_rate_percentage
FROM departments d
LEFT JOIN students s ON d.dept_id = s.dept_id
LEFT JOIN applications a ON s.student_id = a.student_id
GROUP BY d.dept_code, d.dept_name
ORDER BY placement_rate_percentage DESC;

-- ============================================================================
-- QUERY 4: Non-Correlated Subquery in WHERE Clause
-- Find all internships offering a monthly stipend strictly above the overall portal average.
-- Concepts: Subquery, AVG, Comparison Operator
-- ============================================================================
SELECT 
    i.internship_id,
    i.title,
    c.name AS company_name,
    i.stipend,
    (SELECT ROUND(AVG(stipend), 2) FROM internships) AS overall_avg_stipend,
    ROUND(i.stipend - (SELECT AVG(stipend) FROM internships), 2) AS premium_above_average
FROM internships i
INNER JOIN companies c ON i.company_id = c.company_id
WHERE i.stipend > (SELECT AVG(stipend) FROM internships)
ORDER BY i.stipend DESC;

-- ============================================================================
-- QUERY 5: Window Function (Analytical Ranking)
-- Rank students by CGPA within each department without collapsing rows.
-- Concepts: DENSE_RANK() OVER (PARTITION BY ... ORDER BY ...)
-- ============================================================================
SELECT 
    s.student_id,
    s.name AS student_name,
    d.dept_name,
    s.cgpa,
    DENSE_RANK() OVER (
        PARTITION BY s.dept_id 
        ORDER BY s.cgpa DESC
    ) AS department_rank
FROM students s
INNER JOIN departments d ON s.dept_id = d.dept_id
ORDER BY d.dept_name, department_rank ASC;

-- ============================================================================
-- QUERY 6: GROUP BY with HAVING Clause
-- Find companies that have posted multiple internships and calculate total monthly stipend volume.
-- Concepts: GROUP BY, HAVING, SUM, COUNT
-- ============================================================================
SELECT 
    c.company_id,
    c.name AS company_name,
    c.industry,
    COUNT(i.internship_id) AS total_openings_posted,
    SUM(i.stipend) AS total_monthly_stipend_commitment,
    ROUND(AVG(i.stipend), 2) AS average_stipend
FROM companies c
INNER JOIN internships i ON c.company_id = i.company_id
GROUP BY c.company_id, c.name, c.industry
HAVING COUNT(i.internship_id) >= 2
ORDER BY total_openings_posted DESC;

-- ============================================================================
-- QUERY 7: Outer Join / Set Difference
-- Identify registered students who have NOT submitted any internship applications yet.
-- Concepts: LEFT JOIN, IS NULL (Anti-Join)
-- ============================================================================
SELECT 
    s.student_id,
    s.name AS student_name,
    s.email,
    d.dept_name,
    s.cgpa,
    s.year_of_study
FROM students s
INNER JOIN departments d ON s.dept_id = d.dept_id
LEFT JOIN applications a ON s.student_id = a.student_id
WHERE a.application_id IS NULL;

-- ============================================================================
-- QUERY 8: Correlated Subquery
-- Find the highest-paying internship within each industry domain.
-- Concepts: Correlated Subquery (subquery referencing outer table i1.industry)
-- ============================================================================
SELECT 
    c.industry,
    i1.title AS highest_paying_role,
    c.name AS company_name,
    i1.stipend
FROM internships i1
INNER JOIN companies c ON i1.company_id = c.company_id
WHERE i1.stipend = (
    SELECT MAX(i2.stipend)
    FROM internships i2
    INNER JOIN companies c2 ON i2.company_id = c2.company_id
    WHERE c2.industry = c.industry
)
ORDER BY i1.stipend DESC;

-- ============================================================================
-- QUERY 9: Complete Audit History & Log Reconstruction
-- Trace all historical state transitions and reviewer remarks for student applications.
-- Concepts: INNER JOIN with audit table, ORDER BY timestamp
-- ============================================================================
SELECT 
    h.log_id,
    a.application_id,
    s.name AS candidate_name,
    i.title AS internship_title,
    c.name AS company_name,
    COALESCE(h.old_status, 'None') AS previous_status,
    h.new_status AS updated_status,
    h.changed_at,
    h.remarks
FROM application_history_log h
INNER JOIN applications a ON h.application_id = a.application_id
INNER JOIN students s ON a.student_id = s.student_id
INNER JOIN internships i ON a.internship_id = i.internship_id
INNER JOIN companies c ON i.company_id = c.company_id
ORDER BY h.changed_at DESC;

-- ============================================================================
-- QUERY 10: Complex Pattern Matching & Multi-Criteria Filtering
-- Find all CSE or IT students with 'SQL' skill applying to 'Software & IT' companies.
-- Concepts: Multiple Joins, LIKE with wildcards, Boolean logic
-- ============================================================================
SELECT 
    s.name AS student_name,
    d.dept_code,
    s.skills,
    i.title AS internship_title,
    c.name AS company_name,
    c.industry,
    a.status
FROM students s
INNER JOIN departments d ON s.dept_id = d.dept_id
INNER JOIN applications a ON s.student_id = a.student_id
INNER JOIN internships i ON a.internship_id = i.internship_id
INNER JOIN companies c ON i.company_id = c.company_id
WHERE d.dept_code IN ('CSE', 'IT')
  AND s.skills LIKE '%SQL%'
  AND c.industry = 'Software & IT'
ORDER BY s.name ASC;
