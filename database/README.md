# InternHub - MySQL Database Backend Documentation

This directory contains the complete relational database architecture for the **Student Internship Portal Management System ("InternHub")** college DBMS project.

---

## 1. File Structure

| File | Purpose |
| :--- | :--- |
| **`internhub_full_setup.sql`** | **All-in-One Master Script** (Creates DB, tables, constraints, triggers, procedures, views, and inserts seed data). |
| **`schema.sql`** | Data Definition Language (DDL) for all 7 normalized relational tables, constraints, and indexes. |
| **`triggers_and_procs.sql`** | Stored procedures (`sp_ApplyForInternship`, `sp_UpdateApplicationStatus`), triggers, and audit logging. |
| **`views.sql`** | Relational reporting views for student tracking, recruiter screening, and placement cell analytics. |
| **`seed_data.sql`** | Realistic seed data matching the frontend demonstration entities. |
| **`dbms_viva_queries.sql`** | 10 complex relational SQL queries covering JOINs, subqueries, aggregations, and window functions for DBMS viva. |

---

## 2. Entity-Relationship (ER) Model & Cardinalities

```
[DEPARTMENTS] (1) <─────── (N) [STUDENTS] (1)
                                   │
                                   │ (1)
                                   ▼
                              [APPLICATIONS] (N) ───────> (1) [APPLICATION_HISTORY_LOG]
                                   ▲
                                   │ (N)
                                   │
[COMPANIES]   (1) <─────── (N) [INTERNSHIPS] (1)
```

### Relationship Summary:
1. **`departments` to `students`**: **1 : N** (One department enrolls many students; each student belongs to one department).
2. **`companies` to `internships`**: **1 : N** (One verified company posts multiple internship openings; each internship belongs to one company).
3. **`students` to `internships`**: **M : N** (Many students apply for many internships). This many-to-many relationship is resolved via the associative bridge table **`applications`**.
4. **`applications` to `application_history_log`**: **1 : N** (Every status update on an application creates an immutable audit trail entry via trigger).

---

## 3. Relational Schema Representation

*Primary Keys are denoted with `[PK]`, Foreign Keys with `[FK]`.*

1. **departments** (<u>dept_id</u> `[PK]`, dept_name, dept_code, created_at)
2. **admins** (<u>admin_id</u> `[PK]`, username, password_hash, full_name, email, role, created_at)
3. **students** (<u>student_id</u> `[PK]`, name, email, password_hash, phone, dept_id `[FK]`, year_of_study, cgpa, skills, resume_file, status, created_at, updated_at)
4. **companies** (<u>company_id</u> `[PK]`, name, email, password_hash, phone, location, industry, description, website, logo_letter, is_verified, created_at)
5. **internships** (<u>internship_id</u> `[PK]`, company_id `[FK]`, title, description, location, work_mode, duration, stipend, openings, deadline, required_skills, eligibility, benefits, status, created_at)
6. **applications** (<u>application_id</u> `[PK]`, internship_id `[FK]`, student_id `[FK]`, applied_date, status, cover_note, reviewed_at, feedback, created_at)
   - *Composite Unique Key: `UNIQUE(student_id, internship_id)`*
7. **application_history_log** (<u>log_id</u> `[PK]`, application_id `[FK]`, old_status, new_status, changed_at, remarks)

---

## 4. Data Dictionary

### Table: `students`
| Column | Type | Nullable | Key | Constraints / Default | Description |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `student_id` | `INT` | NO | PK | AUTO_INCREMENT | Unique identifier for student |
| `name` | `VARCHAR(100)` | NO | | | Full name of student |
| `email` | `VARCHAR(100)` | NO | UNI | Unique college email | Login email |
| `password_hash` | `VARCHAR(255)` | NO | | SHA-256 Hash | Secure password |
| `phone` | `VARCHAR(15)` | NO | | 10 digits | Student contact number |
| `dept_id` | `INT` | NO | FK | REFERENCES `departments(dept_id)` | Academic department |
| `year_of_study` | `ENUM` | NO | | '1st','2nd','3rd','4th Year' | Current year |
| `cgpa` | `DECIMAL(4,2)`| NO | | `CHECK (cgpa BETWEEN 0 AND 10)`| Academic CGPA |
| `skills` | `TEXT` | YES | | | Comma-separated technical skills |
| `resume_file` | `VARCHAR(255)` | YES | | 'default_resume.pdf' | File name of uploaded PDF |
| `status` | `ENUM` | NO | | 'Active', 'Placed', 'Inactive' | Placement status |

### Table: `internships`
| Column | Type | Nullable | Key | Constraints / Default | Description |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `internship_id`| `INT` | NO | PK | AUTO_INCREMENT | Unique internship ID |
| `company_id` | `INT` | NO | FK | REFERENCES `companies(company_id)` | Recruiting company |
| `title` | `VARCHAR(150)` | NO | | | Internship role title |
| `location` | `VARCHAR(100)` | NO | | | Work location / City |
| `work_mode` | `ENUM` | NO | | 'On-site', 'Hybrid', 'Remote' | Working arrangement |
| `duration` | `VARCHAR(50)` | NO | | e.g. '6 Months' | Duration of role |
| `stipend` | `DECIMAL(10,2)`| NO | | `CHECK (stipend >= 0)` | Monthly compensation (₹ INR) |
| `openings` | `INT` | NO | | `DEFAULT 1, CHECK (openings >= 0)`| Available positions |
| `deadline` | `DATE` | NO | | | Application deadline |
| `status` | `ENUM` | NO | | 'Active', 'Closed', 'Paused' | Current vacancy state |

### Table: `applications`
| Column | Type | Nullable | Key | Constraints / Default | Description |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `application_id`| `INT` | NO | PK | AUTO_INCREMENT | Unique application submission ID |
| `internship_id`| `INT` | NO | FK | REFERENCES `internships` | Targeted internship |
| `student_id` | `INT` | NO | FK | REFERENCES `students` | Applicant ID |
| `applied_date` | `DATE` | NO | | | Date of submission |
| `status` | `ENUM` | NO | | 'Pending','Shortlisted','Selected','Rejected' | Application progress |
| `reviewed_at` | `TIMESTAMP` | YES | | | Date/time recruiter evaluated |
| `feedback` | `TEXT` | YES | | | Feedback / Remarks from recruiter |

---

## 5. How to Import the Database

### Method 1: Using MySQL Command Line (CLI)
Open your terminal or command prompt:
```bash
mysql -u root -p < internhub_full_setup.sql
```
Or start the interactive prompt:
```sql
mysql -u root -p
mysql> SOURCE C:/Users/gudel/.gemini/antigravity/scratch/student-internship-portal/database/internhub_full_setup.sql;
```

### Method 2: Using MySQL Workbench
1. Open **MySQL Workbench** and connect to your local MySQL server instance.
2. Go to **File** -> **Open SQL Script...**
3. Select `internhub_full_setup.sql`.
4. Click the yellow **Lightning Bolt icon (Execute)**.
5. In the Schemas tab on the left, right-click and click **Refresh All**. You will see `internhub_db` with all tables, views, and procedures.

### Method 3: Using phpMyAdmin (XAMPP / WampServer)
1. Open your browser to `http://localhost/phpmyadmin`.
2. Click on the **Import** tab at the top.
3. Click **Choose File** and browse to `internhub_full_setup.sql`.
4. Scroll down and click **Import**.
