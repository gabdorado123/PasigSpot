import 'dotenv/config';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import express from 'express';
import session from 'express-session';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from './database/db.js';

const app = express();
const port = Number(process.env.API_PORT || 3001);
const sessionSecret = process.env.SESSION_SECRET;
const uploadsDirectory = fileURLToPath(new URL('./uploads/', import.meta.url));

if (!sessionSecret || sessionSecret.length < 32) {
  throw new Error('Set SESSION_SECRET to a random string of at least 32 characters.');
}

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(uploadsDirectory, { index: false }));
app.use(
  session({
    name: 'pasigspot.sid',
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);

function route(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

function fail(status, message) {
  const error = new Error(message);
  error.status = status;
  throw error;
}

function requireUser(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Sign in to continue.' });
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Sign in to continue.' });
  }
  if (req.session.user.role !== 'Admin') {
    return res.status(403).json({ error: 'Administrator access is required.' });
  }
  next();
}

function publicUser(user) {
  return {
    id: user.id,
    full_name: user.name,
    name: user.name,
    email: user.email,
    role: user.role === 'admin' ? 'Admin' : 'Visitor',
  };
}

function establishSession(req, user) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) return reject(error);
      req.session.user = publicUser(user);
      req.session.save((saveError) => {
        if (saveError) return reject(saveError);
        resolve(req.session.user);
      });
    });
  });
}

function getSpotInput(body) {
  const name = String(body.name || '').trim();
  const barangay = String(body.barangay || '').trim();
  const address = String(body.address || '').trim();
  const category = String(body.category || '').trim();
  const fee =
    body.entrance_fee === '' || body.entrance_fee == null
      ? null
      : Number(body.entrance_fee);
  const status = String(body.status || 'Open');
  const closedReason = String(body.closed_reason || '').trim();
  const contactPhone = String(body.contact_phone || '').trim();
  const contactEmail = String(body.contact_email || '').trim();
  let facebookUrl = String(body.facebook_url || '').trim();
  const imageUrl = String(body.image_url || '').trim();

  if (!name || !barangay || !category) {
    fail(400, 'Spot name, barangay, and category are required.');
  }
  if (fee !== null && (!Number.isFinite(fee) || fee < 0)) {
    fail(400, 'Entrance fee must be a non-negative number.');
  }
  if (!['Open', 'Closed', 'Unverified'].includes(status)) {
    fail(400, 'Choose a valid spot status.');
  }
  if (status === 'Closed' && !closedReason) {
    fail(400, 'Enter a reason when the spot is closed.');
  }
  if (
    closedReason.length > 500 ||
    address.length > 255 ||
    contactPhone.length > 40 ||
    contactEmail.length > 254 ||
    facebookUrl.length > 512 ||
    imageUrl.length > 512
  ) {
    fail(400, 'One or more spot fields are too long.');
  }
  if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
    fail(400, 'Enter a valid contact email address.');
  }
  if (facebookUrl) {
    if (!/^https?:\/\//i.test(facebookUrl)) {
      facebookUrl = `https://${facebookUrl}`;
    }
    let parsedFacebookUrl;
    try {
      parsedFacebookUrl = new URL(facebookUrl);
    } catch {
      fail(400, 'Enter a valid Facebook page URL.');
    }
    if (!['facebook.com', 'www.facebook.com', 'm.facebook.com', 'fb.com'].includes(parsedFacebookUrl.hostname)) {
      fail(400, 'Enter a Facebook page URL.');
    }
  }

  return {
    name,
    barangay,
    address: address || null,
    category,
    entrance_fee: fee,
    operating_hours: String(body.operating_hours || '').trim(),
    description: String(body.description || '').trim(),
    status,
    image_url: imageUrl || null,
    closed_reason: status === 'Closed' ? closedReason : null,
    contact_phone: contactPhone || null,
    facebook_url: facebookUrl || null,
    contact_email: contactEmail || null,
  };
}

const spotSelect = `
  SELECT s.id AS spot_id, s.name, s.barangay, s.address, s.category, s.entrance_fee,
         s.operating_hours, s.description, s.status, s.image_url,
         s.closed_reason, s.contact_phone, s.facebook_url, s.contact_email,
         COALESCE((
           SELECT ROUND(AVG(r.rating), 1)
           FROM reviews r
           WHERE r.spot_id = s.id AND r.is_hidden = 0
         ), 0) AS average_rating,
         (
           SELECT COUNT(*)
           FROM reviews r
           WHERE r.spot_id = s.id AND r.is_hidden = 0
         ) AS review_count
  FROM tourist_spots s
`;

const MAX_SPOT_GALLERY_IMAGES = 12;

function getSpotGalleryInput(value) {
  if (value === undefined) return undefined;
  if (!Array.isArray(value)) {
    fail(400, 'Spot gallery images must be a list.');
  }
  if (value.length > MAX_SPOT_GALLERY_IMAGES) {
    fail(400, `A spot gallery can contain at most ${MAX_SPOT_GALLERY_IMAGES} images.`);
  }

  const imageUrls = value.map((imageUrl) => {
    if (
      typeof imageUrl !== 'string' ||
      imageUrl.length > 512 ||
      !/^\/uploads\/[0-9a-f-]+\.(?:png|jpe?g|webp)$/i.test(imageUrl)
    ) {
      fail(400, 'Gallery images must be uploaded through PasigSpot.');
    }
    return imageUrl;
  });
  if (new Set(imageUrls).size !== imageUrls.length) {
    fail(400, 'A gallery image cannot be added more than once.');
  }
  return imageUrls;
}

async function getSpotGallery(spotIds, queryExecutor = pool) {
  if (!spotIds.length) return new Map();
  const placeholders = spotIds.map(() => '?').join(', ');
  const [images] = await queryExecutor.query(
    `SELECT id AS image_id, spot_id, image_url AS url, position
     FROM tourist_spot_images
     WHERE spot_id IN (${placeholders})
     ORDER BY spot_id, position, id`,
    spotIds
  );
  const galleryBySpot = new Map(spotIds.map((spotId) => [spotId, []]));
  for (const image of images) {
    galleryBySpot.get(image.spot_id)?.push(image);
  }
  return galleryBySpot;
}

async function attachSpotGallery(spots) {
  if (!spots.length) return spots;
  const galleryBySpot = await getSpotGallery(
    spots.map((spot) => spot.spot_id)
  );
  return spots.map((spot) => ({
    ...spot,
    gallery: galleryBySpot.get(spot.spot_id) || [],
  }));
}

async function replaceSpotGallery(connection, spotId, imageUrls) {
  await connection.execute(
    'DELETE FROM tourist_spot_images WHERE spot_id = ?',
    [spotId]
  );
  for (const [position, imageUrl] of imageUrls.entries()) {
    await connection.execute(
      'INSERT INTO tourist_spot_images (spot_id, image_url, position) VALUES (?, ?, ?)',
      [spotId, imageUrl, position]
    );
  }
}

app.get(
  '/api/health',
  route(async (_req, res) => {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  })
);

app.get('/api/auth/me', (req, res) => {
  res.json({ user: req.session.user || null });
});

app.post(
  '/api/auth/register',
  route(async (req, res) => {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fail(400, 'Enter a name and a valid email address.');
    }
    if (password.length < 8) {
      fail(400, 'Password must be at least 8 characters.');
    }

    const [existing] = await pool.execute(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [email]
    );
    if (existing.length) {
      fail(409, 'An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email, passwordHash, 'visitor']
    );
    const user = { id: result.insertId, name, email, role: 'visitor' };
    await establishSession(req, user);
    res.status(201).json({ user: publicUser(user) });
  })
);

app.post(
  '/api/auth/login',
  route(async (req, res) => {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const [users] = await pool.execute(
      'SELECT id, name, email, password_hash, role FROM users WHERE email = ? LIMIT 1',
      [email]
    );
    const user = users[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      fail(401, 'The email address or password is incorrect.');
    }

    await establishSession(req, user);
    res.json({ user: publicUser(user) });
  })
);

app.post(
  '/api/auth/logout',
  route(async (req, res) => {
    if (!req.session) return res.json({ success: true });
    await new Promise((resolve, reject) => {
      req.session.destroy((error) => (error ? reject(error) : resolve()));
    });
    res.clearCookie('pasigspot.sid');
    res.json({ success: true });
  })
);

app.post(
  '/api/admin/spot-images',
  requireAdmin,
  express.raw({
    type: ['image/jpeg', 'image/png', 'image/webp'],
    limit: '5mb',
  }),
  route(async (req, res) => {
    const image = req.body;
    const contentType = req.get('content-type');
    if (!Buffer.isBuffer(image) || image.length === 0) {
      fail(400, 'Choose an image to upload.');
    }

    const validPng =
      contentType === 'image/png' &&
      image.length >= 8 &&
      image.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
      );
    const validJpeg =
      contentType === 'image/jpeg' &&
      image.length >= 3 &&
      image[0] === 0xff &&
      image[1] === 0xd8 &&
      image[2] === 0xff;
    const validWebp =
      contentType === 'image/webp' &&
      image.length >= 12 &&
      image.toString('ascii', 0, 4) === 'RIFF' &&
      image.toString('ascii', 8, 12) === 'WEBP';
    if (!validPng && !validJpeg && !validWebp) {
      fail(400, 'Upload a valid PNG, JPEG, or WebP image.');
    }

    const extension =
      contentType === 'image/png'
        ? 'png'
        : contentType === 'image/webp'
          ? 'webp'
          : 'jpg';
    const filename = `${randomUUID()}.${extension}`;
    await mkdir(uploadsDirectory, { recursive: true });
    await writeFile(path.join(uploadsDirectory, filename), image, {
      flag: 'wx',
    });
    res.status(201).json({ imageUrl: `/uploads/${filename}` });
  })
);

app.get(
  '/api/spots',
  route(async (_req, res) => {
    const [spots] = await pool.query(`${spotSelect} ORDER BY s.name`);
    res.json({ spots: await attachSpotGallery(spots) });
  })
);

app.get(
  '/api/spots/:spotId',
  route(async (req, res) => {
    const [spots] = await pool.execute(
      `${spotSelect} WHERE s.id = ?`,
      [Number(req.params.spotId)]
    );
    if (!spots.length) fail(404, 'Tourist spot not found.');
    const [spot] = await attachSpotGallery(spots);
    res.json({ spot });
  })
);

app.get(
  '/api/spots/:spotId/reviews',
  route(async (req, res) => {
    const [reviews] = await pool.execute(
      `SELECT r.id, r.spot_id AS spotId, r.rating, r.comment, r.created_at AS createdAt,
              u.name AS author
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       WHERE r.spot_id = ? AND r.is_hidden = 0
       ORDER BY r.created_at DESC`,
      [Number(req.params.spotId)]
    );
    res.json({ reviews });
  })
);

app.post(
  '/api/spots/:spotId/reviews',
  requireUser,
  route(async (req, res) => {
    const spotId = Number(req.params.spotId);
    const rating = Number(req.body.rating);
    const comment = String(req.body.comment || '').trim();
    if (!Number.isInteger(rating) || rating < 1 || rating > 5 || !comment) {
      fail(400, 'Choose a rating and write a review.');
    }

    const [spots] = await pool.execute(
      'SELECT id FROM tourist_spots WHERE id = ? LIMIT 1',
      [spotId]
    );
    if (!spots.length) fail(404, 'Tourist spot not found.');

    const [result] = await pool.execute(
      'INSERT INTO reviews (user_id, spot_id, rating, comment) VALUES (?, ?, ?, ?)',
      [req.session.user.id, spotId, rating, comment]
    );
    res.status(201).json({
      review: {
        id: result.insertId,
        spotId,
        rating,
        comment,
        createdAt: new Date().toISOString(),
        author: req.session.user.full_name,
      },
    });
  })
);

app.get(
  '/api/bookmarks',
  requireUser,
  route(async (req, res) => {
    const [bookmarks] = await pool.execute(
      'SELECT spot_id AS spotId FROM bookmarks WHERE user_id = ? ORDER BY created_at DESC',
      [req.session.user.id]
    );
    res.json({ spotIds: bookmarks.map((bookmark) => bookmark.spotId) });
  })
);

app.put(
  '/api/bookmarks/:spotId',
  requireUser,
  route(async (req, res) => {
    const spotId = Number(req.params.spotId);
    const [result] = await pool.execute(
      'INSERT IGNORE INTO bookmarks (user_id, spot_id) VALUES (?, ?)',
      [req.session.user.id, spotId]
    );
    if (!result.affectedRows) {
      const [spots] = await pool.execute(
        'SELECT id FROM tourist_spots WHERE id = ? LIMIT 1',
        [spotId]
      );
      if (!spots.length) fail(404, 'Tourist spot not found.');
    }
    res.json({ saved: true });
  })
);

app.delete(
  '/api/bookmarks/:spotId',
  requireUser,
  route(async (req, res) => {
    await pool.execute(
      'DELETE FROM bookmarks WHERE user_id = ? AND spot_id = ?',
      [req.session.user.id, Number(req.params.spotId)]
    );
    res.json({ saved: false });
  })
);

app.post(
  '/api/reports',
  route(async (req, res) => {
    const spotId = Number(req.body.spotId);
    const type = req.body.type === 'review' ? 'review' : 'spot_info';
    const reviewId = type === 'review' ? Number(req.body.reviewId) : null;
    const category = String(req.body.category || '').trim();
    const suggestedCorrection = String(
      req.body.suggestedCorrection || ''
    ).trim();
    const details = String(req.body.details || '').trim();
    const reporterName = String(
      req.session.user?.full_name || req.body.reporterName || ''
    ).trim();

    if (!Number.isInteger(spotId) || spotId < 1 || !category) {
      fail(400, 'A tourist spot and report reason are required.');
    }
    if (type === 'spot_info' && !suggestedCorrection && !details) {
      fail(400, 'Add a correction or details about the outdated information.');
    }

    const [spots] = await pool.execute(
      'SELECT id, name FROM tourist_spots WHERE id = ? LIMIT 1',
      [spotId]
    );
    if (!spots.length) fail(404, 'Tourist spot not found.');

    if (type === 'review') {
      const [reviews] = await pool.execute(
        'SELECT id FROM reviews WHERE id = ? AND spot_id = ? LIMIT 1',
        [reviewId, spotId]
      );
      if (!reviews.length) fail(404, 'Review not found.');
    }

    const [result] = await pool.execute(
      `INSERT INTO reports
        (user_id, reporter_name, spot_id, spot_name, review_id, report_type,
         category, suggested_correction, details)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.session.user?.id || null,
        reporterName || 'Pasig Visitor',
        spotId,
        spots[0].name,
        reviewId,
        type,
        category,
        suggestedCorrection,
        details,
      ]
    );
    res.status(201).json({ id: result.insertId });
  })
);

app.post(
  '/api/admin/spots',
  requireAdmin,
  route(async (req, res) => {
    const spot = getSpotInput(req.body);
    const galleryUrls = getSpotGalleryInput(req.body.gallery_urls) || [];
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [result] = await connection.execute(
        `INSERT INTO tourist_spots
         (name, barangay, address, category, entrance_fee, operating_hours, description,
          status, image_url, closed_reason, contact_phone, facebook_url, contact_email)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          spot.name,
          spot.barangay,
          spot.address,
          spot.category,
          spot.entrance_fee,
          spot.operating_hours,
          spot.description,
          spot.status,
          spot.image_url,
          spot.closed_reason,
          spot.contact_phone,
          spot.facebook_url,
          spot.contact_email,
        ]
      );
      await replaceSpotGallery(connection, result.insertId, galleryUrls);
      await connection.commit();
      res.status(201).json({
        spot: {
          ...spot,
          spot_id: result.insertId,
          gallery: galleryUrls.map((url, position) => ({ url, position })),
        },
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  })
);

app.put(
  '/api/admin/spots/:spotId',
  requireAdmin,
  route(async (req, res) => {
    const spot = getSpotInput(req.body);
    const galleryUrls = getSpotGalleryInput(req.body.gallery_urls);
    const spotId = Number(req.params.spotId);
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [existingSpots] = await connection.execute(
        'SELECT id FROM tourist_spots WHERE id = ? FOR UPDATE',
        [spotId]
      );
      if (!existingSpots.length) fail(404, 'Tourist spot not found.');
      await connection.execute(
        `UPDATE tourist_spots
         SET name = ?, barangay = ?, address = ?, category = ?, entrance_fee = ?,
             operating_hours = ?, description = ?, status = ?, image_url = ?,
             closed_reason = ?, contact_phone = ?, facebook_url = ?, contact_email = ?
         WHERE id = ?`,
        [
          spot.name,
          spot.barangay,
          spot.address,
          spot.category,
          spot.entrance_fee,
          spot.operating_hours,
          spot.description,
          spot.status,
          spot.image_url,
          spot.closed_reason,
          spot.contact_phone,
          spot.facebook_url,
          spot.contact_email,
          spotId,
        ]
      );
      if (galleryUrls !== undefined) {
        await replaceSpotGallery(connection, spotId, galleryUrls);
      }
      const galleryBySpot = await getSpotGallery([spotId], connection);
      await connection.commit();
      res.json({
        spot: {
          ...spot,
          spot_id: spotId,
          gallery: galleryBySpot.get(spotId) || [],
        },
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  })
);

app.delete(
  '/api/admin/spots/:spotId',
  requireAdmin,
  route(async (req, res) => {
    const [result] = await pool.execute(
      'DELETE FROM tourist_spots WHERE id = ?',
      [Number(req.params.spotId)]
    );
    if (!result.affectedRows) fail(404, 'Tourist spot not found.');
    res.json({ success: true });
  })
);

app.get(
  '/api/admin/reviews',
  requireAdmin,
  route(async (_req, res) => {
    const [reviews] = await pool.query(
      `SELECT r.id, r.spot_id AS spotId, r.rating, r.comment, r.is_hidden AS isHidden,
              r.created_at AS createdAt, u.name AS author, s.name AS spotName
       FROM reviews r
       LEFT JOIN users u ON u.id = r.user_id
       LEFT JOIN tourist_spots s ON s.id = r.spot_id
       ORDER BY r.created_at DESC`
    );
    res.json({ reviews });
  })
);

app.delete(
  '/api/admin/reviews/:reviewId',
  requireAdmin,
  route(async (req, res) => {
    const [result] = await pool.execute(
      'UPDATE reviews SET is_hidden = 1 WHERE id = ?',
      [Number(req.params.reviewId)]
    );
    if (!result.affectedRows) fail(404, 'Review not found.');
    res.json({ success: true });
  })
);

app.get(
  '/api/admin/reports',
  requireAdmin,
  route(async (_req, res) => {
    const [reports] = await pool.query(
      `SELECT reports.id, reports.report_type AS type, reports.status,
              reports.spot_id AS spotId, reports.spot_name AS spotName,
              reports.review_id AS reviewId, reports.category,
              reports.suggested_correction AS suggestedCorrection,
              reports.details, reports.reporter_name AS reporterName,
              reports.created_at AS createdAt, r.comment AS reviewComment,
              r.rating AS reviewRating, reviewer.name AS reviewAuthor
       FROM reports
       LEFT JOIN reviews r ON r.id = reports.review_id
       LEFT JOIN users reviewer ON reviewer.id = r.user_id
       ORDER BY reports.created_at DESC`
    );
    res.json({ reports });
  })
);

app.patch(
  '/api/admin/reports/:reportId',
  requireAdmin,
  route(async (req, res) => {
    const status = req.body.status;
    if (!['Pending', 'Resolved', 'Dismissed'].includes(status)) {
      fail(400, 'Choose a valid report status.');
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [reports] = await connection.execute(
        'SELECT id, report_type, spot_id, review_id FROM reports WHERE id = ? FOR UPDATE',
        [Number(req.params.reportId)]
      );
      const report = reports[0];
      if (!report) fail(404, 'Report not found.');

      if (req.body.removeReview === true && report.review_id) {
        await connection.execute(
          'UPDATE reviews SET is_hidden = 1 WHERE id = ?',
          [report.review_id]
        );
      }

      if (req.body.spotUpdate && report.report_type !== 'spot_info') {
        fail(400, 'Only spot information reports can update tourist spots.');
      }

      if (req.body.spotUpdate) {
        if (
          typeof req.body.spotUpdate !== 'object' ||
          Array.isArray(req.body.spotUpdate)
        ) {
          fail(400, 'Spot updates must be an object.');
        }
        const spotUpdate = { ...req.body.spotUpdate };
        const galleryUrls = Object.hasOwn(spotUpdate, 'gallery_urls')
          ? getSpotGalleryInput(spotUpdate.gallery_urls)
          : undefined;
        delete spotUpdate.gallery_urls;
        const allowed = [
          'name',
          'barangay',
          'address',
          'category',
          'entrance_fee',
          'operating_hours',
          'description',
          'status',
          'image_url',
          'closed_reason',
          'contact_phone',
          'facebook_url',
          'contact_email',
        ];
        const entries = Object.entries(spotUpdate);
        if (entries.some(([field]) => !allowed.includes(field))) {
          fail(400, 'One or more spot update fields are not allowed.');
        }
        const updates = entries.map(([field, value]) => {
          if (field === 'entrance_fee') {
            const fee =
              value === '' || value == null ? null : Number(value);
            if (fee !== null && (!Number.isFinite(fee) || fee < 0)) {
              fail(400, 'Entrance fee must be a non-negative number.');
            }
            return [field, fee];
          }
          if (field === 'status') {
            if (!['Open', 'Closed', 'Unverified'].includes(value)) {
              fail(400, 'Choose a valid spot status.');
            }
            return [field, value];
          }
          if (
            ['address', 'image_url', 'closed_reason', 'contact_phone', 'facebook_url', 'contact_email'].includes(field) &&
            value == null
          ) {
            return [field, null];
          }
          if (typeof value !== 'string') {
            fail(400, `${field} must be text.`);
          }
          let text = value.trim();
          if (['name', 'barangay', 'category'].includes(field) && !text) {
            fail(400, `${field} cannot be empty.`);
          }
          const maxLengths = {
            name: 180,
            barangay: 120,
            address: 255,
            category: 100,
            operating_hours: 180,
            closed_reason: 500,
            contact_phone: 40,
            facebook_url: 512,
            contact_email: 254,
            image_url: 512,
          };
          if (maxLengths[field] && text.length > maxLengths[field]) {
            fail(400, `${field} is too long.`);
          }
          if (field === 'facebook_url' && text) {
            if (!/^https?:\/\//i.test(text)) text = `https://${text}`;
            let parsedFacebookUrl;
            try {
              parsedFacebookUrl = new URL(text);
            } catch {
              fail(400, 'Enter a valid Facebook page URL.');
            }
            if (
              !['facebook.com', 'www.facebook.com', 'm.facebook.com', 'fb.com'].includes(
                parsedFacebookUrl.hostname
              )
            ) {
              fail(400, 'Enter a Facebook page URL.');
            }
          }
          if (
            field === 'contact_email' &&
            text &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)
          ) {
            fail(400, 'Enter a valid contact email address.');
          }
          return [field, text];
        });
        const spotUpdates = Object.fromEntries(updates);
        if (
          spotUpdates.status === 'Closed' &&
          !String(spotUpdates.closed_reason || '').trim()
        ) {
          fail(400, 'Enter a reason when the spot is closed.');
        }
        if ((updates.length || galleryUrls !== undefined) && !report.spot_id) {
          fail(404, 'The tourist spot for this report no longer exists.');
        }
        if (updates.length) {
          const columns = updates.map(([field]) => `${field} = ?`).join(', ');
          await connection.execute(
            `UPDATE tourist_spots SET ${columns} WHERE id = ?`,
            [...updates.map(([, value]) => value), report.spot_id]
          );
        }
        if (galleryUrls !== undefined) {
          await replaceSpotGallery(connection, report.spot_id, galleryUrls);
        }
      }

      await connection.execute(
        'UPDATE reports SET status = ? WHERE id = ?',
        [status, report.id]
      );
      await connection.commit();
      res.json({ success: true });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  })
);

app.use((error, _req, res, _next) => {
  const status = Number(error.status) || 500;
  if (status >= 500) console.error(error);
  res.status(status).json({
    error: status >= 500 ? 'A server error occurred.' : error.message,
  });
});

app.listen(port, () => {
  console.log(`PasigSpot API listening on http://localhost:${port}`);
});
