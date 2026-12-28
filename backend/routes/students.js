const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { isAuthenticated, requireStudent, requireAdmin } = require('../middleware/auth');

// GET /api/students/me - current student profile
router.get('/me', requireStudent, async (req, res) => {
  try {
    const studentId = req.session.user.id;
    const [rows] = await pool.query(
      'SELECT student_id, name, email, department, graduation_year, phone, created_at FROM students WHERE student_id = ?',
      [studentId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    return res.json({ success: true, student: rows[0] });
  } catch (err) {
    console.error('Get student /me error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch student profile.' });
  }
});

// PUT /api/students/me - update student profile
router.put('/me', requireStudent, async (req, res) => {
  try {
    const studentId = req.session.user.id;
    const { name, department, graduation_year, phone } = req.body;

    if (!name || !department || !graduation_year) {
      return res.status(400).json({
        success: false,
        message: 'Name, department, and graduation year are required.'
      });
    }

    const gradYearNum = parseInt(graduation_year, 10);

    await pool.query(
      `UPDATE students
       SET name = ?, department = ?, graduation_year = ?, phone = ?
       WHERE student_id = ?`,
      [name.trim(), department.trim(), gradYearNum, phone ? phone.trim() : null, studentId]
    );

    // Update session object
    req.session.user.name = name.trim();
    req.session.user.department = department.trim();
    req.session.user.graduation_year = gradYearNum;
    req.session.user.phone = phone ? phone.trim() : null;

    const [updated] = await pool.query(
      'SELECT student_id, name, email, department, graduation_year, phone, created_at FROM students WHERE student_id = ?',
      [studentId]
    );

    return res.json({
      success: true,
      message: 'Profile updated successfully.',
      student: updated[0]
    });
  } catch (err) {
    console.error('Update student /me error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update student profile.' });
  }
});

// GET /api/students - admin only (with search & filtering)
router.get('/', requireAdmin, async (req, res) => {
  try {
    const { search, department } = req.query;
    let query = 'SELECT student_id, name, email, department, graduation_year FROM students WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND (name LIKE ? OR email LIKE ?)';
      params.push(`%${search.trim()}%`, `%${search.trim()}%`);
    }

    if (department) {
      query += ' AND department = ?';
      params.push(department.trim());
    }

    query += ' ORDER BY student_id DESC';

    const [rows] = await pool.query(query, params);
    return res.json({ success: true, count: rows.length, students: rows });
  } catch (err) {
    console.error('Get students admin error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch students.' });
  }
});

// GET /api/students/:id - authorized access (admin, student themselves, or company with an application)
router.get('/:id', isAuthenticated, async (req, res) => {
  try {
    const studentId = parseInt(req.params.id, 10);
    const currentUser = req.session.user;

    // Check authorization
    let isAuthorized = false;
    if (currentUser.role === 'admin') isAuthorized = true;
    else if (currentUser.role === 'student' && currentUser.id === studentId) isAuthorized = true;
    else if (currentUser.role === 'company') {
      // Check if student applied to any internship of this company
      const [apps] = await pool.query(
        `SELECT a.application_id
         FROM applications a
         JOIN internships i ON a.internship_id = i.internship_id
         WHERE a.student_id = ? AND i.company_id = ?`,
        [studentId, currentUser.id]
      );
      if (apps.length > 0) isAuthorized = true;
    }

    if (!isAuthorized) {
      return res.status(403).json({ success: false, message: 'Unauthorized to view this student profile.' });
    }

    const [rows] = await pool.query(
      'SELECT student_id, name, email, department, graduation_year, phone, created_at FROM students WHERE student_id = ?',
      [studentId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    return res.json({ success: true, student: rows[0] });
  } catch (err) {
    console.error('Get student by ID error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch student details.' });
  }
});

// DELETE /api/students/:id - admin only
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const studentId = parseInt(req.params.id, 10);
    const [result] = await pool.query('DELETE FROM students WHERE student_id = ?', [studentId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Student record not found.' });
    }

    return res.json({ success: true, message: 'Student account deleted successfully.' });
  } catch (err) {
    console.error('Delete student error:', err);
    return res.status(500).json({ success: false, message: 'Failed to delete student account.' });
  }
});

module.exports = router;