# Entity-Relationship (ER) Diagram & Relational Schema Documentation

## Database Name: `student_internship_portal`

The **Student Internship Portal Management System** database is designed in accordance with **Third Normal Form (3NF)** rules to eliminate redundancy, avoid update anomalies, and enforce strict referential integrity across the academic placement workflow.

---

## 1. Visual Entity-Relationship Diagram (Mermaid)

```mermaid
erDiagram
    ADMINS ||--o{ ANNOUNCEMENTS : publishes
    COMPANIES ||--o{ INTERNSHIPS : posts
    STUDENTS ||--o{ APPLICATIONS : submits
    INTERNSHIPS ||--o{ APPLICATIONS : receives
    APPLICATIONS ||--o{ APPLICATION_STATUS_HISTORY : tracks
    STUDENTS ||--o{ STUDENT_SKILLS : possesses
    SKILLS ||--o{ STUDENT_SKILLS : classified_under
    INTERNSHIPS ||--o{ INTERNSHIP_SKILLS : requires
    SKILLS ||--o{ INTERNSHIP_SKILLS : categorized_as

    ADMINS {
        int admin_id PK
        string name
        string email UK
        string password_hash
        timestamp created_at
    }

    STUDENTS {
        int student_id PK
        string registration_number UK
        string full_name
        string email UK
        string phone
        string password_hash
        string department
        string degree
        enum year_of_study
        decimal cgpa
        text skills
        string resume_url
        string github_url
        string linkedin_url
        timestamp created_at
        timestamp updated_at
    }

    COMPANIES {
        int company_id PK
        string company_name
        string email UK
        string phone
        string password_hash
        string website
        string industry
        text description
        string location
        enum verification_status
        timestamp created_at
        timestamp updated_at
    }

    INTERNSHIPS {
        int internship_id PK
        int company_id FK
        string title
        text description
        string domain
        text required_skills
        int openings
        text eligibility_criteria
        decimal minimum_cgpa
        decimal stipend
        enum work_mode
        string location
        int duration_months
        date start_date
        date application_deadline
        enum status
        timestamp created_at
        timestamp updated_at
    }

    APPLICATIONS {
        int application_id PK
        int student_id FK
        int internship_id FK
        string resume_url
        text cover_letter
        enum application_status
        timestamp applied_at
        timestamp updated_at
    }

    SKILLS {
        int skill_id PK
        string skill_name UK
    }

    STUDENT_SKILLS {
        int student_id PK, FK
        int skill_id PK, FK
    }

    INTERNSHIP_SKILLS {
        int internship_id PK, FK
        int skill_id PK, FK
    }

    APPLICATION_STATUS_HISTORY {
        int history_id PK
        int application_id FK
        string previous_status
        string new_status
        enum changed_by_role
        string comments
        timestamp changed_at
    }

    ANNOUNCEMENTS {
        int announcement_id PK
        int admin_id FK
        string title
        text message
        timestamp published_at
        date expiry_date
    }

    NOTIFICATIONS {
        int notification_id PK
        enum recipient_role
        int recipient_id
        text message
        boolean is_read
        timestamp created_at
    }
```

---

## 2. Cardinality & Relationship Breakdown

1. **Company to Internships (1 : M)**
   - One company can publish **multiple internship listings** (`1:N`).
   - Each internship listing belongs strictly to **one company**.
   - Enforced by `FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE`.

2. **Internships to Applications (1 : M)**
   - One internship listing can receive **zero or many applications** (`1:N`).
   - Each application is targeted toward exactly **one internship**.
   - Enforced by `FOREIGN KEY (internship_id) REFERENCES internships(internship_id) ON DELETE CASCADE`.

3. **Students to Applications (1 : M)**
   - One student can submit **multiple applications** to different internships (`1:N`).
   - Each application belongs strictly to **one student**.
   - **Crucial Constraint:** `UNIQUE KEY (student_id, internship_id)` guarantees a student cannot apply for the same opportunity more than once.

4. **Students to Skills (M : N via Junction Table `student_skills`)**
   - A student can have multiple skills, and a skill can be shared by multiple students.
   - Normalized into 3NF via the `student_skills` bridge entity with a composite primary key `(student_id, skill_id)`.

5. **Internships to Skills (M : N via Junction Table `internship_skills`)**
   - An internship specifies multiple required skills, and a skill can be required across multiple internships.
   - Normalized into 3NF via the `internship_skills` bridge entity with composite primary key `(internship_id, skill_id)`.

6. **Applications to Audit History (1 : M)**
   - One application has **multiple historical status transitions** (`Applied` -> `Under Review` -> `Shortlisted` -> `Selected`).
   - Captured in `application_status_history` via database trigger `trg_after_application_status_update`.

7. **Admin to Announcements (1 : M)**
   - One admin can broadcast **multiple announcements** to all students and companies.
   - Enforced by `FOREIGN KEY (admin_id) REFERENCES admins(admin_id) ON DELETE CASCADE`.

---

## 3. Database Normalization Analysis

### First Normal Form (1NF)
- All columns contain atomic, indivisible values.
- Each table has a designated primary key.
- Multi-valued attributes (skills) are broken out into separate normalized tables (`skills`, `student_skills`, `internship_skills`).

### Second Normal Form (2NF)
- The schema satisfies 1NF.
- There are no partial functional dependencies: all non-key attributes are fully functionally dependent on the entire primary key. In composite primary key tables (`student_skills` and `internship_skills`), there are no partial dependencies.

### Third Normal Form (3NF)
- The schema satisfies 2NF.
- There are no transitive dependencies: non-prime attributes do not depend on other non-prime attributes ($X \to Y$ only where $X$ is a superkey). Company attributes (e.g., industry, company location) reside in `companies` rather than redundantly duplicating in `internships`.

---

## 4. Key Constraints & Data Integrity

- **Primary Keys:** Auto-incrementing integer identifiers for quick B-Tree indexing.
- **Unique Keys:** `students.registration_number`, `students.email`, `companies.email`, `admins.email`, `skills.skill_name`, and `(student_id, internship_id)`.
- **Domain Check Constraints:**
  - `students.cgpa`: Enforced `CHECK (cgpa >= 0.00 AND cgpa <= 10.00)`.
  - `internships.openings`: Enforced `CHECK (openings > 0)`.
  - `internships.minimum_cgpa`: Enforced `CHECK (minimum_cgpa >= 0.00 AND minimum_cgpa <= 10.00)`.
  - `internships.stipend`: Enforced `CHECK (stipend >= 0.00)`.
- **Referential Integrity Actions:**
  - Cascading deletes and updates where appropriate (`ON DELETE CASCADE ON UPDATE CASCADE`).
