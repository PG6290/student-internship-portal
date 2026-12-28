-- ============================================================================
-- STUDENT INTERNSHIP PORTAL MANAGEMENT SYSTEM ("InternHub")
-- Realistic Seed Dataset (MySQL 8.0+)
-- Matches the frontend client entities and IDs perfectly
-- ============================================================================

USE internhub_db;

-- ----------------------------------------------------------------------------
-- 1. Insert Academic Departments
-- ----------------------------------------------------------------------------
INSERT INTO departments (dept_id, dept_name, dept_code) VALUES
(1, 'Computer Science & Engineering', 'CSE'),
(2, 'Information Technology', 'IT'),
(3, 'Artificial Intelligence & Data Science', 'AI&DS'),
(4, 'Electronics & Communication Engineering', 'ECE'),
(5, 'Electrical & Electronics Engineering', 'EEE'),
(6, 'Mechanical Engineering', 'ME');

-- ----------------------------------------------------------------------------
-- 2. Insert Administrative User (Placement Cell)
-- ----------------------------------------------------------------------------
INSERT INTO admins (admin_id, username, password_hash, full_name, email, role) VALUES
(1, 'admin', SHA2('admin123', 256), 'Dr. S. K. Narayanan', 'admin@internhub.edu', 'Director of Placements');

-- ----------------------------------------------------------------------------
-- 3. Insert Corporate Partners (Companies)
-- ----------------------------------------------------------------------------
INSERT INTO companies (company_id, name, email, password_hash, phone, location, industry, description, website, logo_letter, is_verified) VALUES
(1, 'TechNova Solutions', 'careers@technovasolutions.io', SHA2('company123', 256), '9123456780', 'Hyderabad, India', 'Software & IT', 'TechNova Solutions is a tier-1 enterprise technology company building cloud platforms, microservices architecture, and distributed database systems.', 'https://technova.example.com', 'T', TRUE),
(2, 'InnoSoft Labs', 'talent@innosoftlabs.dev', SHA2('company123', 256), '9234567891', 'Bengaluru, India', 'Product Engineering', 'InnoSoft Labs crafts high-throughput digital products, scalable web apps, and modern developer infrastructure for global enterprises.', 'https://innosoft.example.com', 'I', TRUE),
(3, 'DataEdge Analytics', 'recruitment@dataedge.ai', SHA2('company123', 256), '9345678902', 'Pune, India', 'Data Science & AI', 'DataEdge provides predictive analytics, business intelligence, and real-time big data pipelines to accelerate digital transformation.', 'https://dataedge.example.com', 'D', TRUE),
(4, 'CloudSphere', 'hr@cloudsphere.net', SHA2('company123', 256), '9456789013', 'Remote', 'Cloud & DevOps', 'CloudSphere specializes in automated Kubernetes orchestrations, multi-cloud governance, and zero-downtime CI/CD delivery.', 'https://cloudsphere.example.com', 'C', TRUE),
(5, 'NextGen Technologies', 'contact@nextgentech.in', SHA2('company123', 256), '9567890124', 'Chennai, India', 'Web & Mobile', 'NextGen Technologies is a pioneer in interactive user experiences, modern progressive web apps, and hybrid mobile interfaces.', 'https://nextgen.example.com', 'N', TRUE),
(6, 'CyberGuard Systems', 'jobs@cyberguardsys.com', SHA2('company123', 256), '9678901235', 'Mumbai, India', 'Cybersecurity', 'CyberGuard Systems safeguards mission-critical banking architectures and critical enterprise networks with automated threat detection.', 'https://cyberguard.example.com', 'G', TRUE);

-- ----------------------------------------------------------------------------
-- 4. Insert Students
-- ----------------------------------------------------------------------------
INSERT INTO students (student_id, name, email, password_hash, phone, dept_id, year_of_study, cgpa, skills, resume_file, status) VALUES
(1, 'Rahul Sharma', 'rahul.sharma@college.edu', SHA2('student123', 256), '9876543210', 1, '3rd Year', 8.85, 'Java, Python, SQL, JavaScript, Spring Boot', 'Rahul_Sharma_Resume.pdf', 'Active'),
(2, 'Priya Patel', 'priya.patel@college.edu', SHA2('student123', 256), '9876543211', 2, '4th Year', 9.12, 'React, TypeScript, Node.js, MongoDB, UI/UX', 'Priya_Patel_Resume.pdf', 'Placed'),
(3, 'Aman Verma', 'aman.verma@college.edu', SHA2('student123', 256), '9876543212', 3, '3rd Year', 8.45, 'Python, Pandas, Scikit-Learn, SQL, TensorFlow', 'Aman_Verma_Resume.pdf', 'Active'),
(4, 'Ananya Iyer', 'ananya.iyer@college.edu', SHA2('student123', 256), '9876543213', 4, '3rd Year', 8.20, 'Embedded C, Python, IoT, Linux, SQL', 'Ananya_Iyer_Resume.pdf', 'Active'),
(5, 'Karthik Reddy', 'karthik.reddy@college.edu', SHA2('student123', 256), '9876543214', 1, '4th Year', 7.90, 'Docker, Kubernetes, Linux, AWS, Go', 'Karthik_Reddy_Resume.pdf', 'Active');

-- ----------------------------------------------------------------------------
-- 5. Insert Internship Postings
-- ----------------------------------------------------------------------------
INSERT INTO internships (internship_id, company_id, title, location, work_mode, duration, stipend, openings, deadline, required_skills, description, eligibility, benefits, status) VALUES
(1, 1, 'Software Development Intern', 'Hyderabad', 'On-site', '6 Months', 25000.00, 3, '2026-11-15', 'Java, SQL, Spring Boot, Git', 
 'Join our core backend engineering team to design, build, and optimize high-concurrency microservices and database query engines.',
 'B.Tech/BE in CSE, IT or allied branches with CGPA 7.5 and above.',
 'Pre-Placement Offer (PPO) opportunity, Free corporate shuttle & meals, Mentorship from Senior Staff Engineers', 'Active'),

(2, 3, 'Data Analyst Intern', 'Pune', 'Hybrid', '3 Months', 20000.00, 3, '2026-10-30', 'Python, SQL, Tableaue, Pandas',
 'Help transform unstructured operational data into interactive dashboards, cohort analytics, and strategic business forecasts.',
 'Students with strong mathematical foundations and working SQL proficiency.',
 'Direct interaction with VP of Analytics, Flexible hybrid schedule, Certificate of Merit', 'Active'),

(3, 5, 'Frontend Developer Intern', 'Chennai', 'On-site', '4 Months', 22000.00, 4, '2026-11-05', 'HTML5, CSS3, JavaScript, Responsive Design',
 'Craft pixel-perfect, accessible, and fast web user interfaces for consumer-facing SaaS portals.',
 'Demonstrated portfolio of web projects and strong knowledge of modern CSS.',
 'Latest developer hardware provided, Stipend plus performance bonus, Career grooming sessions', 'Active'),

(4, 2, 'Backend Developer Intern', 'Bengaluru', 'On-site', '6 Months', 28000.00, 2, '2026-11-20', 'Node.js, Express, PostgreSQL, REST APIs',
 'Build robust server-side APIs, database transactions, and real-time WebSocket communication pipelines.',
 'Final or pre-final year students with backend server experience.',
 'Industry leading stipend, PPO conversion tracks, Conference passes', 'Active'),

(5, 5, 'UI/UX Design Intern', 'Remote', 'Remote', '3 Months', 18000.00, 2, '2026-10-25', 'Figma, Wireframing, Prototyping, Design Systems',
 'Conduct user interviews, design wireframes, and create high-fidelity design systems for enterprise software.',
 'Strong design portfolio with case studies.',
 'Fully remote flexibility, Paid Figma & Adobe creative suite licenses', 'Active'),

(6, 3, 'Machine Learning Intern', 'Bengaluru', 'Hybrid', '6 Months', 30000.00, 3, '2026-11-10', 'Python, TensorFlow, PyTorch, NLP, Scikit-Learn',
 'Develop, evaluate, and deploy NLP models and LLM agent pipelines for automated document parsing.',
 'CSE/IT/AI students with coursework in machine learning and linear algebra.',
 'Access to GPU compute clusters, Co-authorship on research patents', 'Active'),

(7, 6, 'Cybersecurity Intern', 'Mumbai', 'On-site', '4 Months', 24000.00, 2, '2026-10-28', 'Network Security, Linux, Penetration Testing, Wireshark',
 'Assist security engineers in conducting vulnerability assessments, network packet audits, and code audits.',
 'Demonstrated knowledge of TCP/IP, Linux fundamentals, and security protocols.',
 'Sponsorship for certified security credentials, Stipend & travel allowance', 'Active'),

(8, 4, 'Cloud Engineering Intern', 'Remote', 'Remote', '5 Months', 26000.00, 3, '2026-11-12', 'Linux, AWS, Terraform, Docker, Bash',
 'Automate cloud infrastructure deployments using Terraform and configure resilient server clusters.',
 'Familiarity with cloud concepts and Linux command line utilities.',
 'AWS certification vouchers, Flexible work hours, Equipment grant', 'Active');

-- ----------------------------------------------------------------------------
-- 6. Insert Applications
-- ----------------------------------------------------------------------------
INSERT INTO applications (application_id, internship_id, student_id, applied_date, status, cover_note, reviewed_at, feedback) VALUES
(101, 1, 1, '2026-09-02', 'Shortlisted', 'Strong background in Java and DBMS projects. Excited about cloud scaling.', '2026-09-05 10:30:00', 'Resume verified. Technical interview scheduled for Friday.'),
(102, 2, 1, '2026-09-05', 'Pending', 'Passionate about data analytics and visualization.', NULL, NULL),
(103, 3, 1, '2026-08-28', 'Selected', 'Completed frontend internship test with 95% test coverage score.', '2026-09-01 14:00:00', 'Congratulations! Formal Offer letter dispatched via email.'),
(104, 4, 1, '2026-08-15', 'Rejected', 'Applying for backend role.', '2026-08-20 16:45:00', 'Required Node.js production experience not met for this cycle.'),
(105, 1, 2, '2026-09-04', 'Selected', 'Experienced in full stack TypeScript architectures.', '2026-09-08 11:15:00', 'Outstanding interview performance. Selected for core backend engineering.'),
(106, 1, 3, '2026-09-06', 'Pending', 'AI & Data Science background with strong SQL skills.', NULL, NULL),
(107, 1, 5, '2026-09-07', 'Pending', 'DevOps and cloud enthusiast applying for software intern.', NULL, NULL);

-- ----------------------------------------------------------------------------
-- 7. Insert Audit Trail Records in application_history_log
-- ----------------------------------------------------------------------------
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
