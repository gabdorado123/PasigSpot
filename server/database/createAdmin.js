import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { pool } from './db.js';

const [name, rawEmail, password] = process.argv.slice(2);

if (!name || !rawEmail || !password) {
  console.error(
    'Usage: npm run admin:create -- "Admin Name" admin@example.com "password"'
  );
  process.exitCode = 1;
} else if (password.length < 8) {
  console.error('Admin password must be at least 8 characters.');
  process.exitCode = 1;
} else {
  try {
    const email = rawEmail.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(password, 12);
    await pool.execute(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name.trim(), email, passwordHash, 'admin']
    );
    console.log(`Created administrator account for ${email}.`);
  } catch (error) {
    console.error(
      error.code === 'ER_DUP_ENTRY'
        ? 'An account with that email already exists.'
        : error.message
    );
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
