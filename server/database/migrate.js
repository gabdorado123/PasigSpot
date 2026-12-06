import 'dotenv/config';
import { pool } from './db.js';

const columns = [
  ['address', 'VARCHAR(255) NULL'],
  ['closed_reason', 'VARCHAR(500) NULL'],
  ['contact_phone', 'VARCHAR(40) NULL'],
  ['facebook_url', 'VARCHAR(512) NULL'],
  ['contact_email', 'VARCHAR(254) NULL'],
];

try {
  for (const [name, definition] of columns) {
    const [existing] = await pool.execute(
      `SELECT COLUMN_NAME
       FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = 'tourist_spots'
         AND COLUMN_NAME = ?`,
      [name]
    );
    if (!existing.length) {
      await pool.query(
        `ALTER TABLE tourist_spots ADD COLUMN ${name} ${definition}`
      );
    }
  }

  await pool.execute(
    `UPDATE tourist_spots
     SET address = ?
     WHERE (address IS NULL OR address = '')
       AND name IN (?, ?)`,
    [
      'Francisco Legaspi Street, Barangay Maybunga, Pasig City',
      'Rainforest Adventure Experience (RAVE)',
      'Maybunga Rainforest Park (RAVE)',
    ]
  );
  await pool.execute(
    `UPDATE tourist_spots
     SET address = ?
     WHERE (address IS NULL OR address = '')
       AND name = 'Pasig City Museum'`,
    ['P. Burgos Street corner Plaza Rizal, Barangay San Jose, Pasig City']
  );

  const [feeColumns] = await pool.query(
    `SELECT IS_NULLABLE
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'tourist_spots'
       AND COLUMN_NAME = 'entrance_fee'`
  );
  if (feeColumns[0]?.IS_NULLABLE === 'NO') {
    await pool.query(
      'ALTER TABLE tourist_spots MODIFY entrance_fee DECIMAL(10, 2) NULL DEFAULT NULL'
    );
  }

  const [statusColumns] = await pool.query(
    `SELECT COLUMN_TYPE
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'tourist_spots'
       AND COLUMN_NAME = 'status'`
  );
  if (statusColumns[0]?.COLUMN_TYPE.includes("'Unverified'") !== true) {
    await pool.query(
      "ALTER TABLE tourist_spots MODIFY status ENUM('Open', 'Closed', 'Unverified') NOT NULL DEFAULT 'Open'"
    );
  }

  await pool.query(
    `CREATE TABLE IF NOT EXISTS tourist_spot_images (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      spot_id INT UNSIGNED NOT NULL,
      image_url VARCHAR(512) NOT NULL,
      position SMALLINT UNSIGNED NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uq_spot_gallery_position (spot_id, position),
      CONSTRAINT fk_spot_images_spot
        FOREIGN KEY (spot_id) REFERENCES tourist_spots (id) ON DELETE CASCADE
    )`
  );

  console.log('Database migration completed.');
} finally {
  await pool.end();
}
