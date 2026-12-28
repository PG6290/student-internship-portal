-- ============================================================================
-- STUDENT INTERNSHIP PORTAL MANAGEMENT SYSTEM ("InternHub")
-- ALL-IN-ONE MASTER DATABASE SETUP SCRIPT (MySQL 8.0+)
-- Runs: Schema DDL -> Triggers & Stored Procedures -> Views -> Seed Data
-- ============================================================================

-- 1. Create Database
CREATE DATABASE IF NOT EXISTS internhub_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE internhub_db;

-- 2. Drop existing tables
DROP TABLE IF EXISTS application_history_log;
DROP TABLE IF EXISTS applications;
DROP TABLE IF EXISTS internships;
DROP TABLE IF EXISTS companies;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS admins;
DROP TABLE IF EXISTS departments;

-- 3. Create Tables
CREATE TABLE departments (
    dept_id INT AUTO_INCREMENT PRIMARY KEY,
    dept_name VARCHAR(100) NOT NULL UNIQUE,
    dept_code VARCHAR(10) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE admins (
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    role VARCHAR(50) DEFAULT 'Placement Officer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE students (
    student_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    dept_id INT NOT NULL,
    year_of_study ENUM('1st Year', '2nd Year', '3rd Year', '4th Year') NOT NULL,
    cgpa DECIMAL(4, 2) NOT NULL,
    skills TEXT,
    resume_file VARCHAR(255) DEFAULT 'default_resume.pdf',
    status ENUM('Active', 'Placed', 'Inactive') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_student_dept 
        FOREIGN KEY (dept_id) 
        REFERENCES departments(dept_id) 
        ON DELETE RESTRICT 
        ON UPDATE CASCADE,
        
    CONSTRAINT chk_student_cgpa 
        CHECK (cgpa >= 0.00 AND cgpa <= 10.00)
) ENGINE=InnoDB;

CREATE INDEX idx_student_dept ON students(dept_id);
CREATE INDEX idx_student_cgpa ON students(cgpa);
CREATE INDEX idx_student_status ON students(status);

CREATE TABLE companies (
    company_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    location VARCHAR(100) NOT NULL,
    industry VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    website VARCHAR(255),
    logo_letter CHAR(1) DEFAULT 'C',
    is_verified BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE INDEX idx_company_industry ON companies(industry);
CREATE INDEX idx_company_location ON companies(location);

CREATE TABLE internships (
    internship_id INT AUTO_INCREMENT PRIMARY KEY,
    company_id INT NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    location VARCHAR(100) NOT NULL,
    work_mode ENUM('On-site', 'Hybrid', 'Remote') DEFAULT 'On-site',
    duration VARCHAR(50) NOT NULL,
    stipend DECIMAL(10, 2) NOT NULL,
    openings INT DEFAULT 1,
    deadline DATE NOT NULL,
    required_skills TEXT NOT NULL,
    eligibility TEXT,
    benefits TEXT,
    status ENUM('Active', 'Closed', 'Paused') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_internship_company 
        FOREIGN KEY (company_id) 
        REFERENCES companies(company_id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
        
    CONSTRAINT chk_internship_stipend 
        CHECK (stipend >= 0),
    CONSTRAINT chk_internship_openings 
        CHECK (openings >= 0)
) ENGINE=InnoDB;

CREATE INDEX idx_internship_company ON internships(company_id);
CREATE INDEX idx_internship_status ON internships(status);
CREATE INDEX idx_internship_deadline ON internships(deadline);

CREATE TABLE applications (
    application_id INT AUTO_INCREMENT PRIMARY KEY,
    internship_id INT NOT NULL,
    student_id INT NOT NULL,
    applied_date DATE NOT NULL,
    status ENUM('Pending', 'Shortlisted', 'Selected', 'Rejected') DEFAULT 'Pending',
    cover_note TEXT,
    reviewed_at TIMESTAMP NULL DEFAULT NULL,
    feedback TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_app_internship 
        FOREIGN KEY (internship_id) 
        REFERENCES internships(internship_id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
        
    CONSTRAINT fk_app_student 
        FOREIGN KEY (student_id) 
        REFERENCES students(student_id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
        
    CONSTRAINT uk_student_internship 
        UNIQUE (student_id, internship_id)
) ENGINE=InnoDB;

CREATE INDEX idx_app_status ON applications(status);
CREATE INDEX idx_app_applied_date ON applications(applied_date);

CREATE TABLE application_history_log (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    application_id INT NOT NULL,
    old_status VARCHAR(50),
    new_status VARCHAR(50) NOT NULL,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    remarks TEXT,
    
    CONSTRAINT fk_log_application 
        FOREIGN KEY (application_id) 
        REFERENCES applications(application_id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 4. Triggers, Stored Procedures & Functions
DELIMITER $$

DROP TRIGGER IF EXISTS trg_after_application_status_update$$
CREATE TRIGGER trg_after_application_status_update
AFTER UPDATE ON applications
FOR EACH ROW
BEGIN
    IF OLD.status <> NEW.status THEN
        INSERT INTO application_history_log (
            application_id, old_status, new_status, changed_at, remarks
        ) VALUES (
            NEW.application_id, OLD.status, NEW.status, CURRENT_TIMESTAMP,
            CONCAT('Status updated from ', OLD.status, ' to ', NEW.status, 
                   IF(NEW.feedback IS NOT NULL, CONCAT(' | Feedback: ', NEW.feedback), ''))
        );
    END IF;
END$$

DROP TRIGGER IF EXISTS trg_decrement_openings_on_selection$$
CREATE TRIGGER trg_decrement_openings_on_selection
AFTER UPDATE ON applications
FOR EACH ROW
BEGIN
    IF NEW.status = 'Selected' AND (OLD.status <> 'Selected' OR OLD.status IS NULL) THEN
        UPDATE internships
        SET openings = GREATEST(openings - 1, 0),
            status = IF(openings - 1 <= 0, 'Closed', status)
        WHERE internship_id = NEW.internship_id;
    END IF;
END$$

DROP PROCEDURE IF EXISTS sp_ApplyForInternship$$
CREATE PROCEDURE sp_ApplyForInternship(
    IN p_student_id INT,
    IN p_internship_id INT,
    IN p_cover_note TEXT
)
BEGIN
    DECLARE v_existing INT DEFAULT 0;

    SELECT COUNT(*) INTO v_existing
    FROM applications
    WHERE student_id = p_student_id AND internship_id = p_internship_id;

    IF v_existing > 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error: Already applied to this internship.';
    ELSE
        INSERT INTO applications (internship_id, student_id, applied_date, status, cover_note)
        VALUES (p_internship_id, p_student_id, CURDATE(), 'Pending', p_cover_note);

        INSERT INTO application_history_log (application_id, old_status, new_status, changed_at, remarks)
        VALUES (LAST_INSERT_ID(), NULL, 'Pending', CURRENT_TIMESTAMP, 'Initial application submitted');
    END IF;
END$$

DROP PROCEDURE IF EXISTS sp_UpdateApplicationStatus$$
CREATE PROCEDURE sp_UpdateApplicationStatus(
    IN p_application_id INT,
    IN p_new_status VARCHAR(50),
    IN p_feedback TEXT
)
BEGIN
    UPDATE applications
    SET status = p_new_status,
        feedback = p_feedback,
        reviewed_at = CURRENT_TIMESTAMP
    WHERE application_id = p_application_id;
END$$

DROP FUNCTION IF EXISTS fn_GetStudentApplicationCount$$
CREATE FUNCTION fn_GetStudentApplicationCount(p_student_id INT) 
RETURNS INT
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_count INT;
    SELECT COUNT(*) INTO v_count FROM applications WHERE student_id = p_student_id;
    RETURN v_count;
END$$

DELIMITER ;

-- 5. Views
DROP VIEW IF EXISTS vw_student_applications;
CREATE VIEW vw_student_applications AS
SELECT 
    a.application_id, a.student_id, s.name AS student_name, s.email AS student_email,
    d.dept_name AS department_name, s.cgpa, a.internship_id, i.title AS internship_title,
    i.work_mode, i.location AS internship_location, i.duration, i.stipend,
    c.company_id, c.name AS company_name, c.email AS company_email,
    a.applied_date, a.status AS application_status, a.reviewed_at, a.feedback
FROM applications a
INNER JOIN students s ON a.student_id = s.student_id
INNER JOIN departments d ON s.dept_id = d.dept_id
INNER JOIN internships i ON a.internship_id = i.internship_id
INNER JOIN companies c ON i.company_id = c.company_id;

DROP VIEW IF EXISTS vw_recruiter_applicant_board;
CREATE VIEW vw_recruiter_applicant_board AS
SELECT 
    a.application_id, c.company_id, c.name AS company_name, i.internship_id, i.title AS internship_title,
    s.student_id, s.name AS student_name, s.email AS student_email, s.phone AS student_phone,
    d.dept_name AS department, s.year_of_study, s.cgpa, s.skills AS student_skills, s.resume_file,
    a.cover_note, a.applied_date, a.status AS application_status, a.reviewed_at, a.feedback
FROM applications a
INNER JOIN internships i ON a.internship_id = i.internship_id
INNER JOIN companies c ON i.company_id = c.company_id
INNER JOIN students s ON a.student_id = s.student_id
INNER JOIN departments d ON s.dept_id = d.dept_id;

DROP VIEW IF EXISTS vw_placement_cell_metrics;
CREATE VIEW vw_placement_cell_metrics AS
SELECT 
    d.dept_id, d.dept_name, d.dept_code,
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

DROP VIEW IF EXISTS vw_active_internships;
CREATE VIEW vw_active_internships AS
SELECT 
    i.internship_id, i.title, i.location, i.work_mode, i.duration, i.stipend, i.openings,
    i.deadline, DATEDIFF(i.deadline, CURDATE()) AS days_remaining,
    i.required_skills, i.eligibility, i.benefits,
    c.company_id, c.name AS company_name, c.industry, c.location AS company_headquarters, c.website,
    (SELECT COUNT(*) FROM applications a WHERE a.internship_id = i.internship_id) AS applicant_count
FROM internships i
INNER JOIN companies c ON i.company_id = c.company_id
WHERE i.status = 'Active' AND i.deadline >= CURDATE();

-- 6. Insert Seed Data
INSERT INTO departments (dept_id, dept_name, dept_code) VALUES
(1, 'Computer Science & Engineering', 'CSE'),
(2, 'Information Technology', 'IT'),
(3, 'Artificial Intelligence & Data Science', 'AI&DS'),
(4, 'Electronics & Communication Engineering', 'ECE'),
(5, 'Electrical & Electronics Engineering', 'EEE'),
(6, 'Mechanical Engineering', 'ME');

INSERT INTO admins (admin_id, username, password_hash, full_name, email, role) VALUES
(1, 'admin', SHA2('admin123', 256), 'Dr. S. K. Narayanan', 'admin@internhub.edu', 'Director of Placements');

INSERT INTO companies (company_id, name, email, password_hash, phone, location, industry, description, website, logo_letter, is_verified) VALUES
(1, 'TechNova Solutions', 'careers@technovasolutions.io', SHA2('company123', 256), '9123456780', 'Hyderabad, India', 'Software & IT', 'TechNova Solutions is a tier-1 enterprise technology company building cloud platforms and microservices.', 'https://technova.example.com', 'T', TRUE),
(2, 'InnoSoft Labs', 'talent@innosoftlabs.dev', SHA2('company123', 256), '9234567891', 'Bengaluru, India', 'Product Engineering', 'InnoSoft Labs crafts high-throughput digital products and developer infrastructure.', 'https://innosoft.example.com', 'I', TRUE),
(3, 'DataEdge Analytics', 'recruitment@dataedge.ai', SHA2('company123', 256), '9345678902', 'Pune, India', 'Data Science & AI', 'DataEdge provides predictive analytics, business intelligence, and real-time data pipelines.', 'https://dataedge.example.com', 'D', TRUE),
(4, 'CloudSphere', 'hr@cloudsphere.net', SHA2('company123', 256), '9456789013', 'Remote', 'Cloud & DevOps', 'CloudSphere specializes in automated Kubernetes orchestrations and multi-cloud governance.', 'https://cloudsphere.example.com', 'C', TRUE),
(5, 'NextGen Technologies', 'contact@nextgentech.in', SHA2('company123', 256), '9567890124', 'Chennai, India', 'Web & Mobile', 'NextGen Technologies crafts modern user experiences and hybrid mobile interfaces.', 'https://nextgen.example.com', 'N', TRUE),
(6, 'CyberGuard Systems', 'jobs@cyberguardsys.com', SHA2('company123', 256), '9678901235', 'Mumbai, India', 'Cybersecurity', 'CyberGuard Systems safeguards mission-critical banking architectures and enterprise networks.', 'https://cyberguard.example.com', 'G', TRUE);

INSERT INTO students (student_id, name, email, password_hash, phone, dept_id, year_of_study, cgpa, skills, resume_file, status) VALUES
(1, 'Rahul Sharma', 'rahul.sharma@college.edu', SHA2('student123', 256), '9876543210', 1, '3rd Year', 8.85, 'Java, Python, SQL, JavaScript, Spring Boot', 'Rahul_Sharma_Resume.pdf', 'Active'),
(2, 'Priya Patel', 'priya.patel@college.edu', SHA2('student123', 256), '9876543211', 2, '4th Year', 9.12, 'React, TypeScript, Node.js, MongoDB, UI/UX', 'Priya_Patel_Resume.pdf', 'Placed'),
(3, 'Aman Verma', 'aman.verma@college.edu', SHA2('student123', 256), '9876543212', 3, '3rd Year', 8.45, 'Python, Pandas, Scikit-Learn, SQL, TensorFlow', 'Aman_Verma_Resume.pdf', 'Active'),
(4, 'Ananya Iyer', 'ananya.iyer@college.edu', SHA2('student123', 256), '9876543213', 4, '3rd Year', 8.20, 'Embedded C, Python, IoT, Linux, SQL', 'Ananya_Iyer_Resume.pdf', 'Active'),
(5, 'Karthik Reddy', 'karthik.reddy@college.edu', SHA2('student123', 256), '9876543214', 1, '4th Year', 7.90, 'Docker, Kubernetes, Linux, AWS, Go', 'Karthik_Reddy_Resume.pdf', 'Active');

INSERT INTO internships (internship_id, company_id, title, location, work_mode, duration, stipend, openings, deadline, required_skills, description, eligibility, benefits, status) VALUES
(1, 1, 'Software Development Intern', 'Hyderabad', 'On-site', '6 Months', 25000.00, 3, '2026-11-15', 'Java, SQL, Spring Boot, Git', 'Design and build high-concurrency microservices and database engines.', 'B.Tech/BE in CSE, IT or allied with CGPA 7.5+', 'PPO Opportunity, Mentorship', 'Active'),
(2, 3, 'Data Analyst Intern', 'Pune', 'Hybrid', '3 Months', 20000.00, 3, '2026-10-30', 'Python, SQL, Tableau, Pandas', 'Build operational dashboards and business metrics.', 'Math foundation and SQL proficiency.', 'Flexible hybrid schedule', 'Active'),
(3, 5, 'Frontend Developer Intern', 'Chennai', 'On-site', '4 Months', 22000.00, 4, '2026-11-05', 'HTML5, CSS3, JavaScript, Responsive Design', 'Craft pixel-perfect web interfaces for SaaS portals.', 'Web projects and modern CSS.', 'Equipment provided, PPO tracks', 'Active'),
(4, 2, 'Backend Developer Intern', 'Bengaluru', 'On-site', '6 Months', 28000.00, 2, '2026-11-20', 'Node.js, Express, PostgreSQL, REST APIs', 'Build server-side APIs and transaction pipelines.', 'Backend server experience.', 'Top stipend, PPO', 'Active'),
(5, 5, 'UI/UX Design Intern', 'Remote', 'Remote', '3 Months', 18000.00, 2, '2026-10-25', 'Figma, Wireframing, Prototyping', 'User research and high-fidelity design systems.', 'Design portfolio with case studies.', 'Flexible hours', 'Active'),
(6, 3, 'Machine Learning Intern', 'Bengaluru', 'Hybrid', '6 Months', 30000.00, 3, '2026-11-10', 'Python, TensorFlow, PyTorch, NLP', 'Develop and evaluate NLP models and LLM agent pipelines.', 'ML coursework and linear algebra.', 'Access to GPU clusters', 'Active'),
(7, 6, 'Cybersecurity Intern', 'Mumbai', 'On-site', '4 Months', 24000.00, 2, '2026-10-28', 'Network Security, Linux, Penetration Testing', 'Conduct vulnerability assessments and code audits.', 'Knowledge of TCP/IP and Linux.', 'Sponsorship for certificates', 'Active'),
(8, 4, 'Cloud Engineering Intern', 'Remote', 'Remote', '5 Months', 26000.00, 3, '2026-11-12', 'Linux, AWS, Terraform, Docker', 'Automate cloud infrastructure deployments using Terraform.', 'Cloud and Linux command line.', 'AWS certification vouchers', 'Active');

INSERT INTO applications (application_id, internship_id, student_id, applied_date, status, cover_note, reviewed_at, feedback) VALUES
(101, 1, 1, '2026-09-02', 'Shortlisted', 'Strong background in Java and DBMS projects.', '2026-09-05 10:30:00', 'Resume verified. Technical interview scheduled.'),
(102, 2, 1, '2026-09-05', 'Pending', 'Passionate about data analytics.', NULL, NULL),
(103, 3, 1, '2026-08-28', 'Selected', 'Completed frontend test with 95% score.', '2026-09-01 14:00:00', 'Formal offer letter dispatched.'),
(104, 4, 1, '2026-08-15', 'Rejected', 'Applying for backend role.', '2026-08-20 16:45:00', 'Required Node.js production experience not met.'),
(105, 1, 2, '2026-09-04', 'Selected', 'Full stack TypeScript background.', '2026-09-08 11:15:00', 'Outstanding interview. Selected for core backend.'),
(106, 1, 3, '2026-09-06', 'Pending', 'AI background with strong SQL skills.', NULL, NULL),
(107, 1, 5, '2026-09-07', 'Pending', 'Cloud enthusiast applying for software role.', NULL, NULL);

INSERT INTO application_history_log (log_id, application_id, old_status, new_status, changed_at, remarks) VALUES
(1, 101, NULL, 'Pending', '2026-09-02 09:15:00', 'Application submitted by Rahul Sharma'),
(2, 101, 'Pending', 'Shortlisted', '2026-09-05 10:30:00', 'Shortlisted for interview by TechNova recruiter'),
(3, 103, NULL, 'Pending', '2026-08-28 11:00:00', 'Application submitted by Rahul Sharma'),
(4, 103, 'Pending', 'Shortlisted', '2026-08-30 15:20:00', 'Shortlisted after coding round'),
(5, 103, 'Shortlisted', 'Selected', '2026-09-01 14:00:00', 'Offer extended by NextGen Technologies'),
(6, 104, NULL, 'Pending', '2026-08-15 14:10:00', 'Application submitted by Rahul Sharma'),
(7, 104, 'Pending', 'Rejected', '2026-08-20 16:45:00', 'Application rejected by InnoSoft recruiter'),
(8, 105, NULL, 'Pending', '2026-09-04 10:00:00', 'Application submitted by Priya Patel'),
(9, 105, 'Pending', 'Selected', '2026-09-08 11:15:00', 'Direct selection by TechNova recruiter');
