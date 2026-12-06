import 'dotenv/config';
import { PASIG_SPOTS } from '../../src/data/pasigSpots.js';
import { pool } from './db.js';

try {
  for (const spot of PASIG_SPOTS) {
    await pool.execute(
      `INSERT IGNORE INTO tourist_spots
       (id, name, barangay, address, category, entrance_fee, operating_hours, description, status, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        spot.spot_id,
        spot.name,
        spot.barangay,
        spot.address || null,
        spot.category,
        Number(spot.entrance_fee) || 0,
        spot.operating_hours || '',
        spot.description || '',
        spot.status === 'Closed' ? 'Closed' : 'Open',
        spot.image_url || null,
      ]
    );
  }

  console.log(`Seeded ${PASIG_SPOTS.length} Pasig tourist spots.`);
} finally {
  await pool.end();
}
