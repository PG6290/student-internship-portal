-- ============================================================================
-- STUDENT INTERNSHIP PORTAL MANAGEMENT SYSTEM ("InternHub")
-- Advanced DBMS Objects: Triggers, Stored Procedures & Functions (MySQL 8.0+)
-- ============================================================================

USE internhub_db;

DELIMITER $$

-- ============================================================================
-- 1. TRIGGER: trg_after_application_status_update
-- Automatically audits and records all status transitions in application_history_log.
-- Fires AFTER an UPDATE on the applications table.
-- ============================================================================
DROP TRIGGER IF EXISTS trg_after_application_status_update$$
CREATE TRIGGER trg_after_application_status_update
AFTER UPDATE ON applications
FOR EACH ROW
BEGIN
    IF OLD.status <> NEW.status THEN
        INSERT INTO application_history_log (
            application_id,
            old_status,
            new_status,
            changed_at,
            remarks
        ) VALUES (
            NEW.application_id,
            OLD.status,
            NEW.status,
            CURRENT_TIMESTAMP,
            CONCAT('Status updated from ', OLD.status, ' to ', NEW.status, 
                   IF(NEW.feedback IS NOT NULL, CONCAT(' | Feedback: ', NEW.feedback), ''))
        );
    END IF;
END$$

-- ============================================================================
-- 2. TRIGGER: trg_decrement_openings_on_selection
-- Automatically decrements available openings when an applicant is Selected.
-- If openings reach 0, automatically sets the internship status to 'Closed'.
-- ============================================================================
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

-- ============================================================================
-- 3. STORED PROCEDURE: sp_ApplyForInternship
-- Validates business constraints before creating a new internship application.
-- Handles:
--   a) Student existence & active status check
--   b) Internship active status & deadline check
--   c) Prevention of duplicate application
-- ============================================================================
DROP PROCEDURE IF EXISTS sp_ApplyForInternship$$
CREATE PROCEDURE sp_ApplyForInternship(
    IN p_student_id INT,
    IN p_internship_id INT,
    IN p_cover_note TEXT
)
proc_label: BEGIN
    DECLARE v_student_status VARCHAR(50);
    DECLARE v_internship_status VARCHAR(50);
    DECLARE v_deadline DATE;
    DECLARE v_existing_count INT DEFAULT 0;

    -- 1. Validate student
    SELECT status INTO v_student_status 
    FROM students 
    WHERE student_id = p_student_id;

    IF v_student_status IS NULL THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Error: Student does not exist.';
    ELSEIF v_student_status = 'Inactive' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Error: Inactive students cannot apply for internships.';
    END IF;

    -- 2. Validate internship
    SELECT status, deadline INTO v_internship_status, v_deadline
    FROM internships
    WHERE internship_id = p_internship_id;

    IF v_internship_status IS NULL THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Error: Internship does not exist.';
    ELSEIF v_internship_status <> 'Active' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Error: Internship is closed or inactive.';
    ELSEIF v_deadline < CURDATE() THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Error: Application deadline has expired.';
    END IF;

    -- 3. Check for existing duplicate application
    SELECT COUNT(*) INTO v_existing_count
    FROM applications
    WHERE student_id = p_student_id AND internship_id = p_internship_id;

    IF v_existing_count > 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Error: Student has already applied for this internship.';
    END IF;

    -- 4. Insert application
    INSERT INTO applications (
        internship_id,
        student_id,
        applied_date,
        status,
        cover_note
    ) VALUES (
        p_internship_id,
        p_student_id,
        CURDATE(),
        'Pending',
        p_cover_note
    );

    -- 5. Record initial application log
    INSERT INTO application_history_log (
        application_id,
        old_status,
        new_status,
        changed_at,
        remarks
    ) VALUES (
        LAST_INSERT_ID(),
        NULL,
        'Pending',
        CURRENT_TIMESTAMP,
        'Initial application submitted by student'
    );

    SELECT 'SUCCESS' AS result, 'Application submitted successfully.' AS message, LAST_INSERT_ID() AS application_id;
END$$

-- ============================================================================
-- 4. STORED PROCEDURE: sp_UpdateApplicationStatus
-- Recruiter procedure to Shortlist, Select, or Reject candidate applications.
-- ============================================================================
DROP PROCEDURE IF EXISTS sp_UpdateApplicationStatus$$
CREATE PROCEDURE sp_UpdateApplicationStatus(
    IN p_application_id INT,
    IN p_new_status VARCHAR(50),
    IN p_feedback TEXT
)
BEGIN
    -- Check valid status argument
    IF p_new_status NOT IN ('Pending', 'Shortlisted', 'Selected', 'Rejected') THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Invalid application status. Allowed: Pending, Shortlisted, Selected, Rejected.';
    END IF;

    -- Update status and timestamp
    UPDATE applications
    SET status = p_new_status,
        feedback = p_feedback,
        reviewed_at = CURRENT_TIMESTAMP
    WHERE application_id = p_application_id;

    IF ROW_COUNT() = 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Error: Application ID not found.';
    END IF;

    SELECT 'SUCCESS' AS result, CONCAT('Application status updated to ', p_new_status) AS message;
END$$

-- ============================================================================
-- 5. STORED PROCEDURE: sp_GetPlacementSummary
-- Aggregate analytical procedure for the College Training & Placement Cell.
-- ============================================================================
DROP PROCEDURE IF EXISTS sp_GetPlacementSummary$$
CREATE PROCEDURE sp_GetPlacementSummary()
BEGIN
    SELECT 
        (SELECT COUNT(*) FROM students) AS total_students,
        (SELECT COUNT(*) FROM companies WHERE is_verified = TRUE) AS total_verified_companies,
        (SELECT COUNT(*) FROM internships WHERE status = 'Active') AS active_internships,
        (SELECT COUNT(*) FROM applications) AS total_applications,
        (SELECT COUNT(*) FROM applications WHERE status = 'Pending') AS pending_applications,
        (SELECT COUNT(*) FROM applications WHERE status = 'Shortlisted') AS shortlisted_candidates,
        (SELECT COUNT(DISTINCT student_id) FROM applications WHERE status = 'Selected') AS total_placed_students,
        ROUND(
            (SELECT COUNT(DISTINCT student_id) FROM applications WHERE status = 'Selected') * 100.0 / 
            NULLIF((SELECT COUNT(*) FROM students), 0), 2
        ) AS placement_percentage,
        ROUND(AVG(stipend), 2) AS average_monthly_stipend
    FROM internships;
END$$

-- ============================================================================
-- 6. STORED FUNCTION: fn_GetStudentApplicationCount
-- Returns the total number of applications submitted by a given student.
-- ============================================================================
DROP FUNCTION IF EXISTS fn_GetStudentApplicationCount$$
CREATE FUNCTION fn_GetStudentApplicationCount(p_student_id INT) 
RETURNS INT
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_count INT;
    SELECT COUNT(*) INTO v_count 
    FROM applications 
    WHERE student_id = p_student_id;
    RETURN v_count;
END$$

DELIMITER ;
