const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

async function initDatabase() {
  console.log('=== Initializing MySQL Database: internship_portal ===');
  
  const host = process.env.DB_HOST || 'localhost';
  const port = parseInt(process.env.DB_PORT, 10) || 3307;
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || '';
  const database = process.env.DB_NAME || 'internship_portal';

  // 1. Connect without database
  console.log(`Connecting to MySQL server at ${host}:${port} as ${user}...`);
  const serverConn = await mysql.createConnection({ host, port, user, password });

  // 2. Create database if not exists
  await serverConn.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
  console.log(`✓ Database '${database}' checked/created.`);
  await serverConn.end();

  // 3. Connect to the target database
  const connection = await mysql.createConnection({ host, port, user, password, database, multipleStatements: true });
  console.log(`Connected to database '${database}'.`);

  // 4. Run schema.sql
  const schemaPath = path.join(__dirname, '..', '..', 'database', 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  await connection.query(schemaSql);
  console.log('✓ Schema applied successfully.');

  // 5. Seed Admin
  const [existingAdmins] = await connection.query('SELECT COUNT(*) as count FROM admins');
  if (existingAdmins[0].count === 0) {
    const adminHash = await bcrypt.hash('Admin@123', 10);
    await connection.query(
      'INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)',
      ['System Administrator', 'admin@portal.edu', adminHash]
    );
    console.log('✓ Default Admin created (admin@portal.edu / Admin@123).');
  }

  // 6. Seed Students
  const [existingStudents] = await connection.query('SELECT COUNT(*) as count FROM students');
  if (existingStudents[0].count === 0) {
    const studentHash = await bcrypt.hash('Student@123', 10);
    const studentsData = [
      ['Rahul Sharma', 'rahul.sharma@college.edu', studentHash, 'Computer Science & Engineering', 2026, '9876543210'],
      ['Priya Patel', 'priya.patel@college.edu', studentHash, 'Information Technology', 2025, '9876543211'],
      ['Aman Verma', 'aman.verma@college.edu', studentHash, 'Artificial Intelligence & Data Science', 2026, '9876543212'],
      ['Ananya Iyer', 'ananya.iyer@college.edu', studentHash, 'Electronics & Communication', 2025, '9876543213'],
      ['Karthik Reddy', 'karthik.reddy@college.edu', studentHash, 'Computer Science & Engineering', 2026, '9876543214']
    ];
    for (const s of studentsData) {
      await connection.query(
        'INSERT INTO students (name, email, password_hash, department, graduation_year, phone) VALUES (?, ?, ?, ?, ?, ?)',
        s
      );
    }
    console.log(`✓ Seeded ${studentsData.length} students (Password: Student@123).`);
  }

  // 7. Seed Companies
  const [existingCompanies] = await connection.query('SELECT COUNT(*) as count FROM companies');
  if (existingCompanies[0].count === 0) {
    const compHash = await bcrypt.hash('Company@123', 10);
    const companiesData = [
      ['TechNova Solutions', 'careers@technovasolutions.io', compHash, 'Software & IT', 'Enterprise cloud and microservices platforms with global operations.', 'Approved'],
      ['InnoSoft Labs', 'talent@innosoftlabs.dev', compHash, 'Product Engineering', 'High throughput digital products, scalable web apps, and modern infrastructure.', 'Approved'],
      ['DataEdge Analytics', 'hr@dataedge.ai', compHash, 'Data Science & AI', 'Next-gen enterprise analytics and large language model architectures.', 'Approved'],
      ['NextGen Robotics', 'hr@nextgenrobotics.org', compHash, 'Hardware & Robotics', 'Autonomous industrial automation and embedded robotics systems.', 'Pending']
    ];
    for (const c of companiesData) {
      await connection.query(
        'INSERT INTO companies (company_name, email, password_hash, industry, description, status) VALUES (?, ?, ?, ?, ?, ?)',
        c
      );
    }
    console.log(`✓ Seeded ${companiesData.length} companies (Password: Company@123).`);
  }

  // 8. Seed Internships
  const [existingInternships] = await connection.query('SELECT COUNT(*) as count FROM internships');
  if (existingInternships[0].count === 0) {
    // Get company IDs
    const [comps] = await connection.query('SELECT company_id, company_name FROM companies');
    const compMap = {};
    comps.forEach(c => { compMap[c.company_name] = c.company_id; });

    const today = new Date();
    const addDays = (d) => {
      const target = new Date(today);
      target.setDate(target.getDate() + d);
      return target.toISOString().slice(0, 10);
    };

    const internshipsData = [
      [
        compMap['TechNova Solutions'],
        'Full Stack Web Developer Intern',
        'Work directly on enterprise Node.js microservices, relational database schema optimization, and responsive frontend dashboards.',
        'Bangalore (Hybrid)',
        25000.00,
        'BE/B.Tech in CSE/IT, minimum CGPA 7.5, proficiency in JavaScript, SQL, and Git.',
        addDays(30),
        'Open'
      ],
      [
        compMap['TechNova Solutions'],
        'Cloud & DevOps Engineer Intern',
        'Implement CI/CD deployment pipelines, Docker containerization, and AWS cloud infrastructure monitoring.',
        'Remote',
        28000.00,
        'Knowledge of Linux, Docker, Bash scripting, and relational database management.',
        addDays(45),
        'Open'
      ],
      [
        compMap['InnoSoft Labs'],
        'Frontend UI/UX Engineer Intern',
        'Build clean, accessible, modern web interfaces with pure HTML5, CSS3, JavaScript, and component libraries.',
        'Hyderabad (On-site)',
        22000.00,
        'Strong knowledge of modern DOM APIs, semantic HTML, CSS flexbox/grid, and responsive layout design.',
        addDays(25),
        'Open'
      ],
      [
        compMap['InnoSoft Labs'],
        'Backend Database Engineer Intern',
        'Design normalized SQL schemas, optimize complex joins, write stored procedures, and handle REST API endpoints.',
        'Pune (Hybrid)',
        24000.00,
        'Experience with MySQL/PostgreSQL, database indexing, query execution plans, and Node.js.',
        addDays(35),
        'Open'
      ],
      [
        compMap['DataEdge Analytics'],
        'Data Analyst & ML Intern',
        'Extract, clean, and analyze enterprise datasets using SQL and Python. Build executive dashboards and statistical reports.',
        'Bangalore (On-site)',
        26000.00,
        'Proficiency in SQL aggregation queries, Python, data visualization, and statistical modeling.',
        addDays(40),
        'Open'
      ]
    ];

    for (const job of internshipsData) {
      if (job[0]) {
        await connection.query(
          'INSERT INTO internships (company_id, title, description, location, stipend, eligibility, deadline, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          job
        );
      }
    }
    console.log(`✓ Seeded ${internshipsData.length} internships.`);
  }

  // 9. Seed Applications
  const [existingApps] = await connection.query('SELECT COUNT(*) as count FROM applications');
  if (existingApps[0].count === 0) {
    const [students] = await connection.query('SELECT student_id, email FROM students');
    const [internships] = await connection.query('SELECT internship_id, title FROM internships');

    if (students.length >= 3 && internships.length >= 3) {
      const apps = [
        [
          students[0].student_id,
          internships[0].internship_id,
          'I have strong practical experience building Node.js applications, normalized MySQL database schemas, and responsive dashboards. Eager to contribute to TechNova Solutions.',
          'Accepted'
        ],
        [
          students[1].student_id,
          internships[2].internship_id,
          'Passionate about crafting intuitive, high-performance user interfaces and responsive web layouts. Looking forward to discussing this opportunity.',
          'Pending'
        ],
        [
          students[2].student_id,
          internships[1].internship_id,
          'Experienced in containerization, Linux administration, and backend API integration. Would love to contribute to TechNova cloud infrastructure.',
          'Pending'
        ],
        [
          students[3].student_id,
          internships[4].internship_id,
          'Skilled in relational database analysis, SQL queries, and predictive machine learning models.',
          'Rejected'
        ]
      ];

      for (const a of apps) {
        await connection.query(
          'INSERT INTO applications (student_id, internship_id, cover_letter, status) VALUES (?, ?, ?, ?)',
          a
        );
      }
      console.log(`✓ Seeded ${apps.length} sample applications.`);
    }
  }

  // Generate database/seed.sql file for evaluation convenience
  const [adminRows] = await connection.query('SELECT * FROM admins');
  const [studentRows] = await connection.query('SELECT * FROM students');
  const [companyRows] = await connection.query('SELECT * FROM companies');
  const [internshipRows] = await connection.query('SELECT * FROM internships');
  const [appRows] = await connection.query('SELECT * FROM applications');

  let seedSql = `-- ============================================================================
-- Seed Data for internship_portal
-- ============================================================================
USE internship_portal;

-- Admins
`;
  for (const a of adminRows) {
    seedSql += `INSERT INTO admins (admin_id, name, email, password_hash, created_at) VALUES (${a.admin_id}, ${mysql.escape(a.name)}, ${mysql.escape(a.email)}, ${mysql.escape(a.password_hash)}, ${mysql.escape(a.created_at)}) ON DUPLICATE KEY UPDATE name=VALUES(name);\n`;
  }

  seedSql += `\n-- Students\n`;
  for (const s of studentRows) {
    seedSql += `INSERT INTO students (student_id, name, email, password_hash, department, graduation_year, phone, created_at) VALUES (${s.student_id}, ${mysql.escape(s.name)}, ${mysql.escape(s.email)}, ${mysql.escape(s.password_hash)}, ${mysql.escape(s.department)}, ${s.graduation_year}, ${mysql.escape(s.phone)}, ${mysql.escape(s.created_at)}) ON DUPLICATE KEY UPDATE name=VALUES(name);\n`;
  }

  seedSql += `\n-- Companies\n`;
  for (const c of companyRows) {
    seedSql += `INSERT INTO companies (company_id, company_name, email, password_hash, industry, description, status, created_at) VALUES (${c.company_id}, ${mysql.escape(c.company_name)}, ${mysql.escape(c.email)}, ${mysql.escape(c.password_hash)}, ${mysql.escape(c.industry)}, ${mysql.escape(c.description)}, ${mysql.escape(c.status)}, ${mysql.escape(c.created_at)}) ON DUPLICATE KEY UPDATE company_name=VALUES(company_name);\n`;
  }

  seedSql += `\n-- Internships\n`;
  for (const j of internshipRows) {
    seedSql += `INSERT INTO internships (internship_id, company_id, title, description, location, stipend, eligibility, deadline, status, created_at) VALUES (${j.internship_id}, ${j.company_id}, ${mysql.escape(j.title)}, ${mysql.escape(j.description)}, ${mysql.escape(j.location)}, ${j.stipend}, ${mysql.escape(j.eligibility)}, ${mysql.escape(j.deadline)}, ${mysql.escape(j.status)}, ${mysql.escape(j.created_at)}) ON DUPLICATE KEY UPDATE title=VALUES(title);\n`;
  }

  seedSql += `\n-- Applications\n`;
  for (const ap of appRows) {
    seedSql += `INSERT INTO applications (application_id, student_id, internship_id, cover_letter, applied_at, status) VALUES (${ap.application_id}, ${ap.student_id}, ${ap.internship_id}, ${mysql.escape(ap.cover_letter)}, ${mysql.escape(ap.applied_at)}, ${mysql.escape(ap.status)}) ON DUPLICATE KEY UPDATE status=VALUES(status);\n`;
  }

  fs.writeFileSync(path.join(__dirname, '..', '..', 'database', 'seed.sql'), seedSql, 'utf8');
  console.log('✓ database/seed.sql written.');

  await connection.end();
  console.log('🎉 Database initialization complete!');
}

if (require.main === module) {
  initDatabase().catch(err => {
    console.error('Database initialization failed:', err);
    process.exit(1);
  });
}

module.exports = initDatabase;
