# Student Internship Portal Management System
### College Relational Database Management System (DBMS) Project

A complete, fully functional, database-driven **Student Internship Portal Management System** designed and built for college DBMS academic evaluation. The system enforces relational integrity across three distinct roles: **Student, Company, and Administrator**, powered by a normalized MySQL relational backend and a responsive Vanilla JavaScript single-page client.

---

## 1. Technology Stack

- **Frontend:** Semantic HTML5, Pure CSS3, Vanilla JavaScript (Zero external UI frameworks, zero React/Next.js)
- **Backend:** Node.js & Express.js REST API
- **Database Engine:** MySQL / MariaDB (Database: `internship_portal`)
- **Database Driver:** `mysql2/promise` with Connection Pooling
- **Authentication:** `bcryptjs` password hashing + `express-session` with MySQL-backed session storage (`express-mysql-session`)
- **Environment Management:** `dotenv`
- **Testing:** Automated End-to-End API Test Suite (`tests/api.test.js`)

---

## 2. Relational Database Architecture

The relational database `internship_portal` is normalized to Third Normal Form (3NF) and enforces referential integrity, foreign key cascading, unique constraints, and search indexing.

### Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    ADMINS ||--o{ ANNOUNCEMENTS : publishes
    STUDENTS ||--o{ APPLICATIONS : submits
    COMPANIES ||--o{ INTERNSHIPS : posts
    INTERNSHIPS ||--o{ APPLICATIONS : receives

    ADMINS {
        int admin_id PK
        string name
        string email UK
        string password_hash
        timestamp created_at
    }

    STUDENTS {
        int student_id PK
        string name
        string email UK
        string password_hash
        string department
        int graduation_year
        string phone
        timestamp created_at
    }

    COMPANIES {
        int company_id PK
        string company_name
        string email UK
        string password_hash
        string industry
        text description
        enum status "Pending, Approved, Rejected"
        timestamp created_at
    }

    INTERNSHIPS {
        int internship_id PK
        int company_id FK
        string title
        text description
        string location
        decimal stipend
        text eligibility
        date deadline
        enum status "Open, Closed, Pending, Rejected"
        timestamp created_at
        timestamp updated_at
    }

    APPLICATIONS {
        int application_id PK
        int student_id FK
        int internship_id FK
        text cover_letter
        timestamp applied_at
        enum status "Pending, Accepted, Rejected"
    }

    SESSIONS {
        string session_id PK
        int expires
        text data
    }
```

### Relational Constraints
- **Duplicate Prevention:** `CONSTRAINT uq_student_internship UNIQUE (student_id, internship_id)` prevents any student from submitting multiple applications to the same internship listing.
- **Referential Integrity:** `ON DELETE CASCADE` and `ON UPDATE CASCADE` on all foreign key constraints.
- **Indexes:** Strategic indexes on `(email)`, `(status)`, `(deadline)`, `(location)`, and `(company_id)` for high-efficiency querying and filtering.

---

## 3. System Modules & Features

### A. Student Module
1. **Registration & Secure Login:** Academic profile creation with department, graduation year, phone, and password hashing.
2. **Personalized Dashboard:** Live counters for Available Opportunities, Submitted Applications, Pending Reviews, and Accepted Offers.
3. **Internship Exploration:** Filter listings by keyword, domain, location, minimum stipend, and deadline.
4. **One-Click Application:** Apply with an optional custom cover letter.
5. **Duplicate Prevention:** Backend blocks duplicate submissions (HTTP 409 Conflict).
6. **Application History & Decision Tracking:** Monitor review status (`Pending`, `Accepted`, `Rejected`).
7. **Profile Management:** Update personal contact details and academic branch.

### B. Company Module
1. **Registration & Moderation Gate:** New companies register with industry details and remain in `Pending` verification status until approved by the administrator.
2. **Company Dashboard:** Operational counters for Total Listings, Active Openings, Applications Received, and Hired Interns.
3. **Internship Management:** Create, edit, close, or delete listings (ownership enforced — companies cannot modify other companies' records).
4. **Applicant Review:** View candidate profiles, academic branches, graduation years, and cover letters.
5. **Hiring Decisions:** Change applicant decision status to `Accepted`, `Rejected`, or `Pending` with instant database update.
6. **Company Profile Maintenance:** Update description, industry, and contact details.

### C. Administrator (Placement Cell) Module
1. **Executive Dashboard:** Live aggregate statistics on Students, Companies, Open Internships, and Applications.
2. **Company Moderation:** Review pending company registrations and Approve or Reject accounts.
3. **Student Directory:** View all registered students with filtering and account deletion.
4. **Listing Moderation:** View all internship postings across all companies with delete capability.
5. **Application Oversight:** Monitor every candidate submission across all companies.

---

## 4. Default Demonstration Accounts

| Role | Email | Password | Access Level |
|---|---|---|---|
| **Admin** | `admin@portal.edu` | `Admin@123` | Placement cell dashboard, moderation, statistics |
| **Student** | `rahul.sharma@college.edu` | `Student@123` | CSE student, explore internships, submit applications |
| **Student 2** | `priya.patel@college.edu` | `Student@123` | IT student, view application status |
| **Company (Approved)** | `careers@technovasolutions.io` | `Company@123` | Active tech partner, post listings, review candidates |
| **Company (Pending)** | `hr@nextgenrobotics.org` | `Company@123` | Demonstrates pending verification gate |

---

## 5. API Endpoint Summary

### Authentication (`/api/auth`)
- `POST /api/auth/register/student` - Register student
- `POST /api/auth/register/company` - Register company (status: Pending)
- `POST /api/auth/login` - Authenticate with bcrypt & establish session
- `POST /api/auth/logout` - Destroy session and clear cookie
- `GET /api/auth/me` - Get current session user

### Students (`/api/students`)
- `GET /api/students/me` - Current student profile
- `PUT /api/students/me` - Update current student profile
- `GET /api/students` - Admin only: list & search students
- `GET /api/students/:id` - View student profile (authorized access)
- `DELETE /api/students/:id` - Admin only: delete student account

### Companies (`/api/companies`)
- `GET /api/companies` - List approved companies (or all if admin)
- `GET /api/companies/me` - Current company profile
- `PUT /api/companies/me` - Update current company profile
- `GET /api/companies/:id` - View single company details
- `PATCH /api/companies/:id/status` - Admin only: Approve / Reject company

### Internships (`/api/internships` & `/api/company/internships`)
- `GET /api/internships` - Browse & filter listings (search, location, minStipend, deadline)
- `GET /api/internships/:id` - Get internship details
- `POST /api/internships` - Approved company posts new listing
- `PUT /api/internships/:id` - Owning company updates listing
- `DELETE /api/internships/:id` - Owning company or admin deletes listing
- `GET /api/company/internships` - Company views its own listings

### Applications (`/api/applications` & `/api/company/applications`)
- `POST /api/applications` - Student submits application (with duplicate check)
- `GET /api/applications/me` - Student views their applications
- `GET /api/company/applications` - Company views candidates for its listings
- `GET /api/applications` - Admin views all applications
- `PATCH /api/applications/:id/status` - Company or admin updates status (`Pending`, `Accepted`, `Rejected`)
- `GET /api/applications/:id` - View application details

### Admin Console (`/api/admin`)
- `GET /api/admin/stats` - Total counts of students, companies, listings, and applications
- `GET /api/admin/internships` - All listings with company metadata
- `GET /api/admin/applications` - All applications across the portal

### System Health
- `GET /api/health` - Live database connection check

---

## 6. Installation & Execution Guide

### Prerequisites
- Node.js (v18 or higher recommended)
- MySQL Server or MariaDB running on port 3307

### Directory Setup
Open the project folder in your terminal. All commands must be run from the project root directory.

### 1. Environment Configuration (`.env`)
Create or verify `.env` in the project root:
```env
DB_HOST=localhost
DB_PORT=3307
DB_USER=root
DB_PASSWORD=
DB_NAME=internship_portal
PORT=5000
SESSION_SECRET=replace_with_a_long_random_secret
NODE_ENV=development
```

### 2. Initialize Database & Seed Records
Execute the automated database initializer. It creates the database `internship_portal`, executes `database/schema.sql`, and populates sample records with bcrypt-hashed passwords:
```powershell
npm run db:init
```

### 3. Create or Reset Administrator Account
To create a custom administrator account or reset the password:
```powershell
npm run admin:create "System Administrator" "admin@portal.edu" "Admin@123"
```

### 4. Run Automated API Test Suite
Run the comprehensive end-to-end automated test suite:
```powershell
npm test
```

### 5. Start the Application Server
Start the Express application:
```powershell
npm start
```
Or in auto-reloading development mode:
```powershell
npm run dev
```

### 6. Access the Application
Open your web browser and navigate to:
```
http://localhost:5000
```

---

## 7. Common Troubleshooting & Fixes

1. **Database Connection Error (`ECONNREFUSED 127.0.0.1:3307`):**
   - Ensure the MySQL or MariaDB service is running. If using the included portable MariaDB runner, execute `.\start-database.bat` or `.\start-database.ps1`.
2. **Duplicate Application Error (HTTP 409):**
   - A student cannot apply to the same internship more than once. The system enforces the database constraint `uq_student_internship`.
3. **Company Cannot Post Internships:**
   - Newly registered companies have status `Pending`. Log in as Admin (`admin@portal.edu`), go to the Companies tab, and click **Approve**.
4. **Port 5000 Already In Use:**
   - Update `PORT=5001` in `.env` and restart the server.
