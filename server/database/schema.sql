CREATE DATABASE IF NOT EXISTS pasigspot
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE pasigspot;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(254) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('visitor', 'admin') NOT NULL DEFAULT 'visitor',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
);

CREATE TABLE IF NOT EXISTS tourist_spots (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(180) NOT NULL,
  barangay VARCHAR(120) NOT NULL,
  address VARCHAR(255) NULL,
  category VARCHAR(100) NOT NULL,
  entrance_fee DECIMAL(10, 2) NULL DEFAULT NULL,
  operating_hours VARCHAR(180) NOT NULL DEFAULT '',
  description TEXT NOT NULL,
  status ENUM('Open', 'Closed', 'Unverified') NOT NULL DEFAULT 'Open',
  image_url VARCHAR(512) NULL,
  closed_reason VARCHAR(500) NULL,
  contact_phone VARCHAR(40) NULL,
  facebook_url VARCHAR(512) NULL,
  contact_email VARCHAR(254) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_spots_category (category),
  KEY idx_spots_barangay (barangay),
  KEY idx_spots_name (name)
);

CREATE TABLE IF NOT EXISTS tourist_spot_images (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  spot_id INT UNSIGNED NOT NULL,
  image_url VARCHAR(512) NOT NULL,
  position SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_spot_gallery_position (spot_id, position),
  CONSTRAINT fk_spot_images_spot
    FOREIGN KEY (spot_id) REFERENCES tourist_spots (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS bookmarks (
  user_id INT UNSIGNED NOT NULL,
  spot_id INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, spot_id),
  CONSTRAINT fk_bookmarks_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_bookmarks_spot
    FOREIGN KEY (spot_id) REFERENCES tourist_spots (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS reviews (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NULL,
  spot_id INT UNSIGNED NOT NULL,
  rating TINYINT UNSIGNED NOT NULL,
  comment TEXT NOT NULL,
  is_hidden TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_reviews_spot_visible (spot_id, is_hidden),
  CONSTRAINT fk_reviews_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL,
  CONSTRAINT fk_reviews_spot
    FOREIGN KEY (spot_id) REFERENCES tourist_spots (id) ON DELETE CASCADE,
  CONSTRAINT chk_reviews_rating CHECK (rating BETWEEN 1 AND 5)
);

CREATE TABLE IF NOT EXISTS reports (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NULL,
  reporter_name VARCHAR(150) NOT NULL DEFAULT 'Pasig Visitor',
  spot_id INT UNSIGNED NULL,
  spot_name VARCHAR(180) NOT NULL,
  review_id INT UNSIGNED NULL,
  report_type ENUM('spot_info', 'review') NOT NULL DEFAULT 'spot_info',
  category VARCHAR(120) NOT NULL,
  suggested_correction TEXT NOT NULL,
  details TEXT NOT NULL,
  status ENUM('Pending', 'Resolved', 'Dismissed') NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_reports_status_created (status, created_at),
  CONSTRAINT fk_reports_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL,
  CONSTRAINT fk_reports_spot
    FOREIGN KEY (spot_id) REFERENCES tourist_spots (id) ON DELETE SET NULL,
  CONSTRAINT fk_reports_review
    FOREIGN KEY (review_id) REFERENCES reviews (id) ON DELETE SET NULL
);
