const { pool } = require('../config/db');

// Get notifications for current authenticated user
async function getMyNotifications(req, res) {
  try {
    const { id, role } = req.user;
    const roleCapitalized = role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();

    const [rows] = await pool.query(
      `SELECT notification_id, message, is_read, created_at
       FROM notifications
       WHERE recipient_role = ? AND recipient_id = ?
       ORDER BY created_at DESC
       LIMIT 30`,
      [roleCapitalized, id]
    );

    return res.status(200).json({ success: true, notifications: rows });
  } catch (error) {
    console.error('getMyNotifications Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve notifications.' });
  }
}

// Mark single notification as read
async function markAsRead(req, res) {
  try {
    const { id, role } = req.user;
    const notificationId = req.params.id;
    const roleCapitalized = role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();

    await pool.query(
      `UPDATE notifications 
       SET is_read = TRUE 
       WHERE notification_id = ? AND recipient_role = ? AND recipient_id = ?`,
      [notificationId, roleCapitalized, id]
    );

    return res.status(200).json({ success: true, message: 'Notification marked as read.' });
  } catch (error) {
    console.error('markAsRead Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update notification.' });
  }
}

// Mark all as read
async function markAllAsRead(req, res) {
  try {
    const { id, role } = req.user;
    const roleCapitalized = role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();

    await pool.query(
      `UPDATE notifications 
       SET is_read = TRUE 
       WHERE recipient_role = ? AND recipient_id = ?`,
      [roleCapitalized, id]
    );

    return res.status(200).json({ success: true, message: 'All notifications marked as read.' });
  } catch (error) {
    console.error('markAllAsRead Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to mark all as read.' });
  }
}

module.exports = {
  getMyNotifications,
  markAsRead,
  markAllAsRead
};
