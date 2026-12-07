-- Iron Temple Fitness — Initial Seed Data (MySQL 8)
-- Default PIN hashes use SHA-256("gym-v1:<PIN>"):
--   OWNER  PIN 1234 -> 6a7b25781813be6fbf054ede0f4cb671d4c0e5ac5acadb9367f53eb798a95995
--   TRAINER (9876543211) PIN 5678 -> 1040fcfe37f9908936894b7f06ea9e9798dd6e7c1e9f8dec1ea2b617c9542482
--   CLIENT  (9876543210) PIN 0000 -> 453cf79b661f96c316dabe2a010c7b6829837bb89290e66f51730d9b8fd281b4
--   ADMIN   PIN 0000 -> 453cf79b661f96c316dabe2a010c7b6829837bb89290e66f51730d9b8fd281b4

USE gym_manager;

INSERT IGNORE INTO gym_config (
  id, name, tagline, hero_title, hero_line, trial_text, address, timings_json,
  owner_name, owner_phone, upi_id, upi_name, referral_bonus_days,
  announcement_active, announcement_title, announcement_text, accent_color, features_json
) VALUES (
  1,
  'Iron Temple Fitness',
  'Modern equipment, certified trainers, and transparent membership tracking.',
  'Ready to get stronger?',
  'Start today.',
  '1-day free workout',
  'Main Market Road, Sector 14',
  '[{"days":"Mon–Sat","time":"5–11 AM, 4–10 PM"},{"days":"Sunday","time":"6–10 AM"}]',
  'Arjun Mehta - Founder & Owner',
  '9876543210',
  'gym@okaxis',
  'Iron Temple Fitness',
  7,
  TRUE,
  'New Morning & Evening Batches Open',
  'Book your complimentary 1-day trial session with our certified coaching team.',
  'red',
  '{"trial":true,"gallery":true,"stories":true,"whatsapp":true,"onlinePay":true,"referral":true}'
);

INSERT INTO users (role, name, phone, pin_hash)
SELECT 'OWNER', 'Arjun Mehta - Founder', '9876543210', '6a7b25781813be6fbf054ede0f4cb671d4c0e5ac5acadb9367f53eb798a95995'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE role = 'OWNER');

INSERT INTO users (role, name, phone, pin_hash)
SELECT 'ADMIN', 'System Admin', '9876543210', '453cf79b661f96c316dabe2a010c7b6829837bb89290e66f51730d9b8fd281b4'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE role = 'ADMIN');

INSERT INTO users (role, name, phone, whatsapp, specialty, experience_years, timing, availability, qualifications, pin_hash)
SELECT 'TRAINER', 'Rahul Verma - Head Coach', '9876543211', '9876543211', 'Strength & Conditioning', 6, '6–11 AM, 5–9 PM', 'available', 'ACE Certified Personal Trainer, Strength Coach', '1040fcfe37f9908936894b7f06ea9e9798dd6e7c1e9f8dec1ea2b617c9542482'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE role = 'TRAINER' AND phone = '9876543211');

INSERT INTO users (role, name, phone, ref_code, join_date, valid_till, pin_hash)
SELECT 'CLIENT', 'Karan Patel', '9876543210', 'KARA3210', DATE_FORMAT(CURDATE(), '%Y-%m-%d'), DATE_FORMAT(DATE_ADD(CURDATE(), INTERVAL 30 DAY), '%Y-%m-%d'), '453cf79b661f96c316dabe2a010c7b6829837bb89290e66f51730d9b8fd281b4'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE role = 'CLIENT' AND phone = '9876543210');

INSERT INTO membership_plans (name, months, price, perks, sort_order)
SELECT '1 Month', 1, 800, 'Gym floor, Cardio', 1 WHERE NOT EXISTS (SELECT 1 FROM membership_plans);
INSERT INTO membership_plans (name, months, price, perks, sort_order)
SELECT '3 Months', 3, 2100, 'Gym floor, Cardio, Diet plan', 2 WHERE (SELECT COUNT(*) FROM membership_plans) = 1;
INSERT INTO membership_plans (name, months, price, perks, sort_order)
SELECT '6 Months', 6, 4000, 'Full access, 1 PT session', 3 WHERE (SELECT COUNT(*) FROM membership_plans) = 2;
INSERT INTO membership_plans (name, months, price, perks, sort_order)
SELECT '12 Months', 12, 7500, 'Full access, 4 PT sessions, Locker', 4 WHERE (SELECT COUNT(*) FROM membership_plans) = 3;

INSERT INTO offers (title, detail, promo_code, valid_till, color)
SELECT 'New Member Welcome', 'Join a 3-month plan and get 1 complimentary personal training session.', 'START3', '', 'red'
WHERE NOT EXISTS (SELECT 1 FROM offers);
