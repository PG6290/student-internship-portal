const { pool } = require('../config/db');

// Get active public announcements for students and companies
async function getActiveAnnouncements(req, res) {
  try {
    const [rows] = await pool.query(`
      SELECT announcement_id, title, message, published_at, expiry_date
      FROM announcements
      WHERE expiry_date IS NULL OR expiry_date >= CURDATE()
      ORDER BY published_at DESC
    `);
    return res.status(200).json({ success: true, announcements: rows });
  } catch (error) {
    console.error('getActiveAnnouncements Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve announcements.' });
  }
}

module.exports = {
  getActiveAnnouncements
};
