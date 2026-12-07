-- Iron Temple Fitness — MySQL 8 Relational Schema
-- Run: mysql -u root -p < database/schema.sql

CREATE DATABASE IF NOT EXISTS gym_manager
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE gym_manager;

CREATE TABLE IF NOT EXISTS gym_config (
  id BIGINT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  tagline VARCHAR(180) NOT NULL,
  hero_title VARCHAR(100) NOT NULL,
  hero_line VARCHAR(100) NOT NULL,
  trial_text VARCHAR(120) NOT NULL,
  about_text TEXT,
  since_year INT,
  address VARCHAR(255),
  landmark VARCHAR(120),
  map_link VARCHAR(350),
  timings_json TEXT,
  owner_name VARCHAR(80),
  owner_phone VARCHAR(20),
  owner_whatsapp VARCHAR(20),
  owner_email VARCHAR(100),
  owner_bio TEXT,
  owner_photo LONGTEXT,
  story_title VARCHAR(120),
  story_text TEXT,
  upi_id VARCHAR(80),
  upi_name VARCHAR(80),
  referral_bonus_days INT NOT NULL DEFAULT 7,
  referral_text VARCHAR(180),
  announcement_active BOOLEAN NOT NULL DEFAULT TRUE,
  announcement_title VARCHAR(120),
  announcement_text VARCHAR(255),
  emergency_closed BOOLEAN NOT NULL DEFAULT FALSE,
  emergency_date VARCHAR(20),
  emergency_reopen VARCHAR(20),
  emergency_message VARCHAR(255),
  maintenance_on BOOLEAN NOT NULL DEFAULT FALSE,
  maintenance_message VARCHAR(255),
  accent_color VARCHAR(20) NOT NULL DEFAULT 'red',
  features_json TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  role ENUM('ADMIN','OWNER','TRAINER','CLIENT') NOT NULL,
  name VARCHAR(80) NOT NULL,
  phone VARCHAR(20),
  whatsapp VARCHAR(20),
  email VARCHAR(100),
  pin_hash VARCHAR(64) NOT NULL,
  specialty VARCHAR(120),
  experience_years INT,
  timing VARCHAR(80),
  availability VARCHAR(20) DEFAULT 'available',
  avail_note VARCHAR(120),
  qualifications VARCHAR(300),
  bio VARCHAR(300),
  photo LONGTEXT,
  ref_code VARCHAR(24),
  referred_by_id BIGINT NULL,
  join_date VARCHAR(20),
  valid_till VARCHAR(20),
  last_paid VARCHAR(20),
  last_amount INT,
  last_mode VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_users_role_phone (role, phone),
  CONSTRAINT fk_users_referrer FOREIGN KEY (referred_by_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS membership_plans (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  months INT NOT NULL,
  price INT NOT NULL,
  perks VARCHAR(255),
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS offers (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  detail VARCHAR(255) NOT NULL,
  promo_code VARCHAR(30),
  valid_till VARCHAR(20),
  color VARCHAR(20) NOT NULL DEFAULT 'red',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS holidays (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  holiday_date VARCHAR(20) NOT NULL,
  title VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS batches (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  batch_time VARCHAR(60) NOT NULL,
  days VARCHAR(60),
  trainer_id BIGINT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_batches_trainer FOREIGN KEY (trainer_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS batch_members (
  batch_id BIGINT NOT NULL,
  member_id BIGINT NOT NULL,
  PRIMARY KEY (batch_id, member_id),
  CONSTRAINT fk_bm_batch FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE CASCADE,
  CONSTRAINT fk_bm_member FOREIGN KEY (member_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS payments (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  member_id BIGINT NULL,
  member_name VARCHAR(80) NOT NULL,
  customer_phone VARCHAR(20),
  plan_name VARCHAR(60),
  amount INT NOT NULL,
  months INT NOT NULL,
  pay_date VARCHAR(20) NOT NULL,
  mode VARCHAR(20) NOT NULL,
  gateway VARCHAR(20) NOT NULL DEFAULT 'CASH',
  order_id VARCHAR(80),
  gateway_payment_id VARCHAR(80),
  utr VARCHAR(40),
  status ENUM('PAID','PENDING','FAILED','REJECTED') NOT NULL DEFAULT 'PAID',
  valid_till VARCHAR(20),
  receipt_no VARCHAR(40),
  approved_by VARCHAR(80),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_payments_member (member_id),
  INDEX idx_payments_order (order_id),
  INDEX idx_payments_status (status),
  CONSTRAINT fk_payments_member FOREIGN KEY (member_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS member_messages (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  member_id BIGINT NOT NULL,
  member_name VARCHAR(80) NOT NULL,
  member_phone VARCHAR(20),
  trainer_id BIGINT NULL,
  topic VARCHAR(80),
  message_text VARCHAR(600) NOT NULL,
  reply_text VARCHAR(600),
  replied_by VARCHAR(80),
  status ENUM('OPEN','DONE') NOT NULL DEFAULT 'OPEN',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_msg_member FOREIGN KEY (member_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS leads (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  lead_type ENUM('TRIAL','CONTACT') NOT NULL,
  name VARCHAR(80) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  preferred_date VARCHAR(20),
  slot VARCHAR(30),
  goal VARCHAR(60),
  interested_plan VARCHAR(60),
  referral_code VARCHAR(30),
  message_text VARCHAR(600),
  status ENUM('NEW','DONE') NOT NULL DEFAULT 'NEW',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS gallery_items (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  photo LONGTEXT NOT NULL,
  caption VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS transformation_stories (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  member_name VARCHAR(80) NOT NULL,
  result_text VARCHAR(60),
  months INT,
  before_photo LONGTEXT,
  after_photo LONGTEXT,
  story_text VARCHAR(600),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
