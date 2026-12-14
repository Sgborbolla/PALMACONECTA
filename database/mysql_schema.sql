-- PalmaConecta MySQL schema (10xhosting/phpMyAdmin)
-- Import this in phpMyAdmin. Adjust DB name/collation as needed.

SET NAMES utf8mb4;
SET time_zone = '+00:00';

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(64) PRIMARY KEY,
  username VARCHAR(80) NOT NULL,
  username_norm VARCHAR(80) NOT NULL,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL DEFAULT '',
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'user',
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  phone VARCHAR(40) NOT NULL DEFAULT '',
  created_at VARCHAR(32) NOT NULL,
  updated_at VARCHAR(32) NOT NULL,
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_username_norm (username_norm)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sessions (
  token VARCHAR(128) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  csrf_token VARCHAR(128) NOT NULL,
  created_at VARCHAR(32) NOT NULL,
  expires_at VARCHAR(32) NOT NULL,
  KEY idx_sessions_user (user_id),
  KEY idx_sessions_expires (expires_at),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS businesses (
  id VARCHAR(64) PRIMARY KEY,
  owner_user_id VARCHAR(64) NOT NULL,
  name VARCHAR(120) NOT NULL,
  description_es TEXT,
  description_en TEXT,
  logo VARCHAR(500) NOT NULL DEFAULT '',
  phone VARCHAR(40) NOT NULL DEFAULT '',
  whatsapp VARCHAR(40) NOT NULL DEFAULT '',
  location_id VARCHAR(60) NOT NULL DEFAULT 'palma-soriano',
  entity_type VARCHAR(60) NOT NULL DEFAULT '',
  verified TINYINT(1) NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at VARCHAR(32) NOT NULL,
  updated_at VARCHAR(32) NOT NULL,
  KEY idx_business_owner (owner_user_id),
  CONSTRAINT fk_business_owner FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS business_categories (
  business_id VARCHAR(64) NOT NULL,
  category_id VARCHAR(60) NOT NULL,
  PRIMARY KEY (business_id, category_id),
  CONSTRAINT fk_bc_business FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS business_subcategories (
  business_id VARCHAR(64) NOT NULL,
  subcategory_id VARCHAR(60) NOT NULL,
  PRIMARY KEY (business_id, subcategory_id),
  CONSTRAINT fk_bs_business FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS publications (
  id VARCHAR(64) PRIMARY KEY,
  business_id VARCHAR(64) NULL,
  owner_user_id VARCHAR(64) NOT NULL,
  title_es VARCHAR(160) NOT NULL,
  title_en VARCHAR(160) NOT NULL DEFAULT '',
  description_es TEXT,
  description_en TEXT,
  price_amount DECIMAL(12,2) NULL,
  price_currency VARCHAR(10) NOT NULL DEFAULT 'CUP',
  price_label_es VARCHAR(60) NOT NULL DEFAULT '',
  price_label_en VARCHAR(60) NOT NULL DEFAULT '',
  location_id VARCHAR(60) NOT NULL DEFAULT 'palma-soriano',
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  type VARCHAR(30) NOT NULL DEFAULT 'product',
  contact_phone VARCHAR(40) NOT NULL DEFAULT '',
  contact_whatsapp VARCHAR(40) NOT NULL DEFAULT '',
  created_at VARCHAR(32) NOT NULL,
  updated_at VARCHAR(32) NOT NULL,
  KEY idx_pub_status (status),
  KEY idx_pub_owner (owner_user_id),
  KEY idx_pub_updated (updated_at),
  CONSTRAINT fk_pub_owner FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS publication_categories (
  publication_id VARCHAR(64) NOT NULL,
  category_id VARCHAR(60) NOT NULL,
  PRIMARY KEY (publication_id, category_id),
  CONSTRAINT fk_pc_pub FOREIGN KEY (publication_id) REFERENCES publications(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS publication_subcategories (
  publication_id VARCHAR(64) NOT NULL,
  subcategory_id VARCHAR(60) NOT NULL,
  PRIMARY KEY (publication_id, subcategory_id),
  CONSTRAINT fk_ps_pub FOREIGN KEY (publication_id) REFERENCES publications(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS publication_images (
  id INT AUTO_INCREMENT PRIMARY KEY,
  publication_id VARCHAR(64) NOT NULL,
  url VARCHAR(500) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  KEY idx_pimg_pub (publication_id),
  CONSTRAINT fk_pimg_pub FOREIGN KEY (publication_id) REFERENCES publications(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS conversations (
  id VARCHAR(160) PRIMARY KEY,
  publication_id VARCHAR(64) NOT NULL DEFAULT '',
  business_id VARCHAR(64) NOT NULL DEFAULT '',
  created_at VARCHAR(32) NOT NULL,
  updated_at VARCHAR(32) NOT NULL,
  last_message VARCHAR(200) NOT NULL DEFAULT '',
  KEY idx_conv_updated (updated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS conversation_participants (
  conversation_id VARCHAR(160) NOT NULL,
  user_id VARCHAR(64) NOT NULL,
  PRIMARY KEY (conversation_id, user_id),
  CONSTRAINT fk_cp_conv FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS messages (
  id VARCHAR(64) PRIMARY KEY,
  conversation_id VARCHAR(160) NOT NULL,
  from_user_id VARCHAR(64) NOT NULL,
  to_user_id VARCHAR(64) NOT NULL,
  body TEXT NOT NULL,
  created_at VARCHAR(32) NOT NULL,
  KEY idx_msg_conv (conversation_id),
  CONSTRAINT fk_msg_conv FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS message_reads (
  message_id VARCHAR(64) NOT NULL,
  user_id VARCHAR(64) NOT NULL,
  PRIMARY KEY (message_id, user_id),
  CONSTRAINT fk_mr_msg FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS reports (
  id VARCHAR(64) PRIMARY KEY,
  reporter_user_id VARCHAR(64) NOT NULL,
  target_type VARCHAR(40) NOT NULL,
  target_id VARCHAR(80) NOT NULL,
  reason VARCHAR(200) NOT NULL,
  details TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'open',
  created_at VARCHAR(32) NOT NULL,
  KEY idx_reports_status (status),
  KEY idx_reports_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
