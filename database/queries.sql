-- ============================================================================
-- STUDENT INTERNSHIP PORTAL MANAGEMENT SYSTEM
-- DBMS VIVA & DEMONSTRATION QUERIES (MySQL / MariaDB)
-- Contains 16 Comprehensive Queries demonstrating fundamental and advanced DBMS concepts
-- ============================================================================

USE student_internship_portal;

-- ============================================================================
-- QUERY 1: DDL & Constraints Demonstration
-- Demonstrates PRIMARY KEY, FOREIGN KEY, CHECK, and UNIQUE constraints
-- ============================================================================
-- Shows table structure and all enforced integrity constraints
DESCRIBE students;
DESCRIBE applications;

-- Check active constraints on applications table
SELECT 
    CONSTRAINT_NAME, 
    CONSTRAINT_TYPE 
FROM information_schema.TABLE_CONSTRAINTS 
WHERE TABLE_SCHEMA = 'student_internship_portal' 
  AND TABLE_NAME = 'applications';


-- ============================================================================
-- QUERY 2: Multi-Table INNER JOIN (4-Table Join)
-- Concept: INNER JOIN combining 4 entities
-- Purpose: Complete placement report connecting Students, Applications, Internships, and Companies
-- ============================================================================
SELECT 
    s.registration_number,
    s.full_name AS student_name,
    s.department,
    s.cgpa,
    i.title AS internship_role,
    i.domain,
    c.company_name,
    i.stipend,
    a.application_status,
    DATE_FORMAT(a.applied_at, '%Y-%m-%d') AS applied_date
FROM applications a
INNER JOIN students s ON a.student_id = s.student_id
INNER JOIN internships i ON a.internship_id = i.internship_id
INNER JOIN companies c ON i.company_id = c.company_id
ORDER BY a.applied_at DESC;


-- ============================================================================
-- QUERY 3: LEFT OUTER JOIN
-- Concept: LEFT JOIN to find records with non-matching pairs
-- Purpose: Identify published internships that currently have ZERO student applications
-- ============================================================================
SELECT 
    i.internship_id,
    i.title,
    i.domain,
    c.company_name,
    i.location,
    i.stipend
FROM internships i
INNER JOIN companies c ON i.company_id = c.company_id
LEFT JOIN applications a ON i.internship_id = a.internship_id
WHERE a.application_id IS NULL;


-- ============================================================================
-- QUERY 4: Aggregate Functions (COUNT, AVG, MIN, MAX, SUM)
-- Concept: SQL Aggregation
-- Purpose: Summary metrics of all active internships
-- ============================================================================
SELECT 
    COUNT(internship_id) AS total_internships,
    SUM(openings) AS total_available_seats,
    ROUND(AVG(stipend), 2) AS average_monthly_stipend,
    MIN(stipend) AS minimum_stipend,
    MAX(stipend) AS maximum_stipend,
    ROUND(AVG(minimum_cgpa), 2) AS average_eligibility_cgpa
FROM internships
WHERE status IN ('Approved', 'Open');


-- ============================================================================
-- QUERY 5: GROUP BY and HAVING Clause
-- Concept: Grouping with condition on aggregate results (HAVING vs WHERE)
-- Purpose: Find technical domains that offer an average stipend greater than ₹20,000
-- ============================================================================
SELECT 
    domain,
    COUNT(internship_id) AS opportunity_count,
    SUM(openings) AS total_vacancies,
    ROUND(AVG(stipend), 2) AS avg_stipend
FROM internships
WHERE status = 'Open'
GROUP BY domain
HAVING AVG(stipend) >= 20000.00
ORDER BY avg_stipend DESC;


-- ============================================================================
-- QUERY 6: Subquery in WHERE Clause (Nested Subquery)
-- Concept: Subquery returning scalar value to outer query
-- Purpose: List all students whose CGPA is strictly higher than the platform average CGPA
-- ============================================================================
SELECT 
    student_id,
    registration_number,
    full_name,
    department,
    cgpa
FROM students
WHERE cgpa > (
    SELECT AVG(cgpa) 
    FROM students
)
ORDER BY cgpa DESC;


-- ============================================================================
-- QUERY 7: Correlated Subquery
-- Concept: Subquery dependent on outer query's row value
-- Purpose: For each domain, find the internship listing offering the maximum stipend
-- ============================================================================
SELECT 
    i1.internship_id,
    i1.title,
    i1.domain,
    c.company_name,
    i1.stipend
FROM internships i1
INNER JOIN companies c ON i1.company_id = c.company_id
WHERE i1.stipend = (
    SELECT MAX(i2.stipend)
    FROM internships i2
    WHERE i2.domain = i1.domain
)
ORDER BY i1.domain;


-- ============================================================================
-- QUERY 8: Common Table Expression (CTE) and Window Function (DENSE_RANK)
-- Concept: Advanced SQL - WITH clause and Window ranking
-- Purpose: Rank students by CGPA within their respective departments
-- ============================================================================
WITH DepartmentRankings AS (
    SELECT 
        student_id,
        full_name,
        department,
        cgpa,
        DENSE_RANK() OVER (PARTITION BY department ORDER BY cgpa DESC) AS dept_rank
    FROM students
)
SELECT 
    student_id,
    full_name,
    department,
    cgpa,
    dept_rank
FROM DepartmentRankings
WHERE dept_rank <= 3
ORDER BY department, dept_rank;


-- ============================================================================
-- QUERY 9: Set Operation (UNION)
-- Concept: Set union eliminating duplicate records
-- Purpose: Unified directory of all platform participants (Students and Companies)
-- ============================================================================
SELECT 
    full_name AS contact_name,
    email,
    phone,
    'Student' AS account_type,
    department AS affiliation
FROM students
UNION ALL
SELECT 
    company_name AS contact_name,
    email,
    phone,
    'Company' AS account_type,
    industry AS affiliation
FROM companies
ORDER BY account_type, contact_name;


-- ============================================================================
-- QUERY 10: Querying Database Views
-- Concept: Encapsulated relational view for reporting
-- Purpose: Retrieve high-level summary of placements from v_selected_students_report
-- ============================================================================
SELECT 
    department,
    COUNT(student_id) AS total_placed_students,
    GROUP_CONCAT(DISTINCT company_name SEPARATOR ', ') AS hiring_companies
FROM v_selected_students_report
GROUP BY department;


-- ============================================================================
-- QUERY 11: Stored Procedure Invocation
-- Concept: Executing compiled stored routines with parameters
-- Purpose: Update application status via stored procedure
-- ============================================================================
CALL sp_update_application_status(1, 'Shortlisted', 'Company', 'Candidate cleared initial resume screening.');


-- ============================================================================
-- QUERY 12: Trigger Verification & Audit Log Query
-- Concept: Checking automated trigger execution
-- Purpose: Verify that trg_after_application_status_update recorded the change into application_status_history
-- ============================================================================
SELECT 
    h.history_id,
    h.application_id,
    h.previous_status,
    h.new_status,
    h.changed_by_role,
    h.comments,
    h.changed_at
FROM application_status_history h
ORDER BY h.changed_at DESC
LIMIT 10;


-- ============================================================================
-- QUERY 13: Transaction with START TRANSACTION, COMMIT & ROLLBACK
-- Concept: ACID Transaction Management
-- Purpose: Apply for an internship atomically
-- ============================================================================
START TRANSACTION;

-- Step 1: Check eligibility
SELECT student_id, cgpa FROM students WHERE student_id = 1;

-- Step 2: Insert application (Will fail and ROLLBACK if duplicate due to UNIQUE constraint)
INSERT INTO applications (student_id, internship_id, cover_letter, application_status)
VALUES (1, 3, 'Excited to contribute my backend skills.', 'Applied');

-- Step 3: Commit if successful
COMMIT;


-- ============================================================================
-- QUERY 14: Relational Division Simulation
-- Concept: Students who possess ALL skills required by a specific internship
-- Purpose: Match qualified candidates using normalized student_skills and internship_skills
-- ============================================================================
SELECT s.student_id, s.full_name, s.department
FROM students s
WHERE NOT EXISTS (
    -- Skills required by internship #1
    SELECT isk.skill_id
    FROM internship_skills isk
    WHERE isk.internship_id = 1
      AND isk.skill_id NOT IN (
          -- Skills possessed by student s
          SELECT ssk.skill_id
          FROM student_skills ssk
          WHERE ssk.student_id = s.student_id
      )
);


-- ============================================================================
-- QUERY 15: Department-wise Application Conversion Rate
-- Concept: Complex reporting query combining CASE statements and AGGREGATION
-- Purpose: College Placement Cell analytics report
-- ============================================================================
SELECT 
    s.department,
    COUNT(DISTINCT s.student_id) AS total_registered,
    COUNT(a.application_id) AS total_applications_submitted,
    SUM(CASE WHEN a.application_status = 'Selected' THEN 1 ELSE 0 END) AS selected_count,
    ROUND(
        (SUM(CASE WHEN a.application_status = 'Selected' THEN 1 ELSE 0 END) / 
        NULLIF(COUNT(DISTINCT s.student_id), 0)) * 100, 
        2
    ) AS placement_percentage
FROM students s
LEFT JOIN applications a ON s.student_id = a.student_id
GROUP BY s.department
ORDER BY selected_count DESC;


-- ============================================================================
-- QUERY 16: Query Execution Plan (EXPLAIN)
-- Concept: Query Optimization and Index Performance Analysis
-- Purpose: Verify that queries on domain, work_mode, and application_status utilize indexes
-- ============================================================================
EXPLAIN SELECT * FROM internships WHERE domain = 'Full Stack Development' AND work_mode = 'Remote';
EXPLAIN SELECT * FROM applications WHERE application_status = 'Shortlisted';
