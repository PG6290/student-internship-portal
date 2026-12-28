import React, { useState } from 'react';
import { Database, Table, Layers, Cpu, Copy, Check, ShieldCheck, GitBranch, ArrowRight } from 'lucide-react';

export default function AboutDbmsPage() {
  const [copiedQueryIndex, setCopiedQueryIndex] = useState(null);

  const vivaQueries = [
    {
      title: "Query 1: Multi-Table INNER JOIN (4 Entities)",
      concept: "INNER JOIN & Projection",
      sql: `SELECT s.registration_number, s.full_name AS student_name, s.department, s.cgpa,
       i.title AS internship_role, c.company_name, i.stipend, a.application_status
FROM applications a
INNER JOIN students s ON a.student_id = s.student_id
INNER JOIN internships i ON a.internship_id = i.internship_id
INNER JOIN companies c ON i.company_id = c.company_id
ORDER BY a.applied_at DESC;`,
      explanation: "Connects Students, Applications, Internships, and Companies across foreign key relationships to generate an integrated placement report."
    },
    {
      title: "Query 2: LEFT OUTER JOIN (Find Zero-Applicant Roles)",
      concept: "LEFT JOIN & NULL Checking",
      sql: `SELECT i.internship_id, i.title, i.domain, c.company_name, i.stipend
FROM internships i
INNER JOIN companies c ON i.company_id = c.company_id
LEFT JOIN applications a ON i.internship_id = a.internship_id
WHERE a.application_id IS NULL;`,
      explanation: "Uses LEFT JOIN where foreign key is NULL to detect internships that have received zero student applications."
    },
    {
      title: "Query 3: Aggregate Functions & Calculations",
      concept: "COUNT, SUM, AVG, MIN, MAX",
      sql: `SELECT COUNT(internship_id) AS total_internships,
       SUM(openings) AS total_available_seats,
       ROUND(AVG(stipend), 2) AS average_monthly_stipend,
       MIN(stipend) AS minimum_stipend,
       MAX(stipend) AS maximum_stipend
FROM internships
WHERE status = 'Open';`,
      explanation: "Aggregates numerical statistics across the active internship catalog for KPI dashboards."
    },
    {
      title: "Query 4: GROUP BY and HAVING Clause",
      concept: "Grouping with Aggregate Filter",
      sql: `SELECT domain, COUNT(internship_id) AS opportunity_count,
       ROUND(AVG(stipend), 2) AS avg_stipend
FROM internships
WHERE status = 'Open'
GROUP BY domain
HAVING AVG(stipend) >= 20000.00
ORDER BY avg_stipend DESC;`,
      explanation: "Demonstrates difference between WHERE (row-level filter) and HAVING (aggregate filter) to list high-paying domains."
    },
    {
      title: "Query 5: Nested Subquery in WHERE Clause",
      concept: "Scalar Subquery",
      sql: `SELECT student_id, registration_number, full_name, department, cgpa
FROM students
WHERE cgpa > (
    SELECT AVG(cgpa) FROM students
)
ORDER BY cgpa DESC;`,
      explanation: "Dynamically calculates the university-wide average CGPA inside a subquery and filters all students above average."
    },
    {
      title: "Query 6: Correlated Subquery",
      concept: "Correlated Subquery",
      sql: `SELECT i1.internship_id, i1.title, i1.domain, i1.stipend
FROM internships i1
WHERE i1.stipend = (
    SELECT MAX(i2.stipend)
    FROM internships i2
    WHERE i2.domain = i1.domain
)
ORDER BY i1.domain;`,
      explanation: "Evaluates once per outer query row to locate the top-paying listing individually within each respective domain."
    },
    {
      title: "Query 7: Window Function (DENSE_RANK)",
      concept: "Advanced Analytical Windowing",
      sql: `WITH DeptRanks AS (
  SELECT student_id, full_name, department, cgpa,
         DENSE_RANK() OVER (PARTITION BY department ORDER BY cgpa DESC) AS rank_in_dept
  FROM students
)
SELECT * FROM DeptRanks WHERE rank_in_dept <= 3;`,
      explanation: "Utilizes CTE and PARTITION BY to determine the top 3 ranked students inside each academic department."
    },
    {
      title: "Query 8: ACID Transaction with Commit/Rollback",
      concept: "Transaction Management",
      sql: `START TRANSACTION;
-- Insert application
INSERT INTO applications (student_id, internship_id, cover_letter, application_status)
VALUES (1, 3, 'Backend engineering aspirant.', 'Applied');
-- Auto-commit or rollback on error
COMMIT;`,
      explanation: "Guarantees all-or-nothing execution with concurrency isolation and rollback upon duplicate key constraint conflict."
    },
    {
      title: "Query 9: Stored Procedure Call",
      concept: "Stored Procedures (sp_update_application_status)",
      sql: `CALL sp_update_application_status(1, 'Shortlisted', 'Company', 'Candidate cleared coding interview.');`,
      explanation: "Executes a compiled database routine encapsulating state transition logic and internal error checking."
    },
    {
      title: "Query 10: Trigger Audit Verification",
      concept: "Database Trigger (trg_after_application_status_update)",
      sql: `SELECT * FROM application_status_history
WHERE application_id = 1
ORDER BY changed_at DESC;`,
      explanation: "Demonstrates that after-update triggers transparently log audit trails and create notification events without app-layer polling."
    }
  ];

  const copyQuery = (sql, index) => {
    navigator.clipboard.writeText(sql);
    setCopiedQueryIndex(index);
    setTimeout(() => setCopiedQueryIndex(null), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      
      {/* Title */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Database Architecture & Demonstration Queries
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Relational schema in 3NF, referential integrity constraints, views, triggers, and practical queries.
        </p>
      </div>

      {/* Relational Database Overview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
            <Layers className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">Schema Normalization (3NF)</h3>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            Decomposed into normalized entity tables (<code className="text-blue-600">students</code>, <code className="text-blue-600">companies</code>, <code className="text-blue-600">internships</code>, <code className="text-blue-600">applications</code>). Multi-valued attributes such as skills are normalized into junction tables (<code className="text-blue-600">student_skills</code>, <code className="text-blue-600">internship_skills</code>).
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">Referential Integrity & Constraints</h3>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            Foreign keys enforce referential integrity with <code className="text-purple-600">ON DELETE CASCADE</code>. Domain rules are enforced at the database level with <code className="text-purple-600">CHECK (cgpa BETWEEN 0 AND 10)</code> and <code className="text-purple-600">UNIQUE (student_id, internship_id)</code>.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
            <Cpu className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">Triggers, Views & Procedures</h3>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            Database triggers automatically log status changes into <code className="text-emerald-600">application_status_history</code> and dispatch student notifications. Relational views optimize reporting queries for placement officers.
          </p>
        </div>

      </div>

      {/* Relational Tables Reference */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm mb-12">
        <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center space-x-2">
          <Table className="w-5 h-5 text-blue-600" />
          <span>Core Relational Entities in `student_internship_portal`</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <span className="font-bold text-blue-700 block mb-1 text-sm">admins</span>
            <p className="text-slate-500 mb-2">College placement cell officers</p>
            <ul className="space-y-0.5 text-slate-700 font-mono text-[11px]">
              <li>• admin_id (PK, Auto)</li>
              <li>• name, email (UK)</li>
              <li>• password_hash</li>
            </ul>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <span className="font-bold text-blue-700 block mb-1 text-sm">students</span>
            <p className="text-slate-500 mb-2">Registered student candidates</p>
            <ul className="space-y-0.5 text-slate-700 font-mono text-[11px]">
              <li>• student_id (PK, Auto)</li>
              <li>• registration_no (UK)</li>
              <li>• email (UK), phone</li>
              <li>• cgpa (CHECK 0-10)</li>
            </ul>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <span className="font-bold text-emerald-700 block mb-1 text-sm">companies</span>
            <p className="text-slate-500 mb-2">Recruiting corporate partners</p>
            <ul className="space-y-0.5 text-slate-700 font-mono text-[11px]">
              <li>• company_id (PK, Auto)</li>
              <li>• company_name, email (UK)</li>
              <li>• verification_status</li>
              <li>• industry, location</li>
            </ul>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <span className="font-bold text-purple-700 block mb-1 text-sm">internships</span>
            <p className="text-slate-500 mb-2">Published internship postings</p>
            <ul className="space-y-0.5 text-slate-700 font-mono text-[11px]">
              <li>• internship_id (PK, Auto)</li>
              <li>• company_id (FK)</li>
              <li>• domain, stipend, mode</li>
              <li>• minimum_cgpa, deadline</li>
            </ul>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <span className="font-bold text-amber-700 block mb-1 text-sm">applications</span>
            <p className="text-slate-500 mb-2">Student job submissions</p>
            <ul className="space-y-0.5 text-slate-700 font-mono text-[11px]">
              <li>• application_id (PK)</li>
              <li>• student_id (FK), internship_id (FK)</li>
              <li>• UK(student_id, internship_id)</li>
              <li>• application_status</li>
            </ul>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <span className="font-bold text-indigo-700 block mb-1 text-sm">skills & junction tables</span>
            <p className="text-slate-500 mb-2">Normalized 3NF Multi-values</p>
            <ul className="space-y-0.5 text-slate-700 font-mono text-[11px]">
              <li>• skills (skill_id, name)</li>
              <li>• student_skills (Composite PK)</li>
              <li>• internship_skills (Composite PK)</li>
            </ul>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <span className="font-bold text-rose-700 block mb-1 text-sm">application_status_history</span>
            <p className="text-slate-500 mb-2">Trigger-generated audit log</p>
            <ul className="space-y-0.5 text-slate-700 font-mono text-[11px]">
              <li>• history_id (PK)</li>
              <li>• application_id (FK)</li>
              <li>• previous_status, new_status</li>
              <li>• changed_by_role, timestamp</li>
            </ul>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <span className="font-bold text-cyan-700 block mb-1 text-sm">announcements & notifs</span>
            <p className="text-slate-500 mb-2">Real-time alerts & broadcasts</p>
            <ul className="space-y-0.5 text-slate-700 font-mono text-[11px]">
              <li>• announcements (admin_id FK)</li>
              <li>• notifications (role, user_id)</li>
              <li>• is_read flag, timestamps</li>
            </ul>
          </div>

        </div>
      </div>

      {/* 10 Viva Demonstrations Queries */}
      <div>
        <div className="flex justify-between items-end mb-6">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Academic Demonstration</span>
            <h2 className="text-2xl font-bold text-slate-900 mt-1">Interactive Viva Demonstration Queries</h2>
          </div>
          <span className="text-xs text-slate-500">From `database/queries.sql`</span>
        </div>

        <div className="space-y-4">
          {vivaQueries.map((q, idx) => (
            <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-2">
                <div>
                  <h3 className="font-bold text-base text-slate-900">{q.title}</h3>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 inline-block mt-1">
                    {q.concept}
                  </span>
                </div>
                <button
                  onClick={() => copyQuery(q.sql, idx)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center space-x-1.5 transition-colors"
                >
                  {copiedQueryIndex === idx ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-400" />
                      <span>Copy SQL</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-xs text-slate-600 mb-3 leading-relaxed">{q.explanation}</p>

              <pre className="p-4 bg-slate-900 text-slate-100 rounded-xl text-xs font-mono overflow-x-auto leading-relaxed">
                <code>{q.sql}</code>
              </pre>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
