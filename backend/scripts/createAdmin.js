const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

async function createAdmin() {
  const name = process.argv[2] || 'System Administrator';
  const email = process.argv[3] || 'admin@portal.edu';
  const password = process.argv[4] || 'Admin@123';

  console.log(`Creating Admin: Name="${name}", Email="${email}"`);

  const host = process.env.DB_HOST || 'localhost';
  const port = parseInt(process.env.DB_PORT, 10) || 3307;
  const user = process.env.DB_USER || 'root';
  const dbPassword = process.env.DB_PASSWORD || '';
  const database = process.env.DB_NAME || 'internship_portal';

  try {
    const connection = await mysql.createConnection({ host, port, user, password: dbPassword, database });
    const hash = await bcrypt.hash(password, 10);

    const [existing] = await connection.query('SELECT admin_id FROM admins WHERE email = ?', [email]);
    if (existing.length > 0) {
      await connection.query('UPDATE admins SET name = ?, password_hash = ? WHERE email = ?', [name, hash, email]);
      console.log(`✓ Admin account '${email}' updated successfully.`);
    } else {
      await connection.query('INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)', [name, email, hash]);
      console.log(`✓ Admin account '${email}' created successfully.`);
    }

    await connection.end();
  } catch (err) {
    console.error('Error creating admin account:', err.message);
    process.exit(1);
  }
}

if (require.main === module) {
  createAdmin();
}

module.exports = createAdmin;
