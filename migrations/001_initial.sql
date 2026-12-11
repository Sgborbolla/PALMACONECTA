CREATE TABLE users (
  id VARCHAR(80) PRIMARY KEY,
  username VARCHAR(60) NOT NULL,
  username_norm VARCHAR(60) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL DEFAULT '',
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user','admin') NOT NULL DEFAULT 'user',
  status ENUM('active','suspended','pending') NOT NULL DEFAULT 'active',
  phone VARCHAR(40) NOT NULL DEFAULT '',
  failed_login_count INT NOT NULL DEFAULT 0,
  locked_until DATETIME NULL,
  last_login_at DATETIME NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_users_status(status), INDEX idx_users_role(role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE sessions (
  id VARCHAR(128) PRIMARY KEY,
  token_hash CHAR(64) NOT NULL UNIQUE,
  user_id VARCHAR(80) NOT NULL,
  csrf_token_hash CHAR(64) NOT NULL,
  created_at DATETIME NOT NULL,
  expires_at DATETIME NOT NULL,
  last_seen_at DATETIME NOT NULL,
  ip_hash CHAR(64) NOT NULL DEFAULT '',
  user_agent_hash CHAR(64) NOT NULL DEFAULT '',
  revoked_at DATETIME NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_sessions_user_expiry(user_id, expires_at), INDEX idx_sessions_expiry(expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE locations (
  id VARCHAR(60) PRIMARY KEY, name_es VARCHAR(120) NOT NULL, name_en VARCHAR(120) NOT NULL,
  status ENUM('active','inactive') NOT NULL DEFAULT 'active', created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE categories (
  id VARCHAR(60) PRIMARY KEY, name_es VARCHAR(120) NOT NULL, name_en VARCHAR(120) NOT NULL, icon VARCHAR(80) NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0, status ENUM('active','inactive') NOT NULL DEFAULT 'active', created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE subcategories (
  id VARCHAR(60) PRIMARY KEY, category_id VARCHAR(60) NOT NULL, name_es VARCHAR(120) NOT NULL, name_en VARCHAR(120) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0, status ENUM('active','inactive') NOT NULL DEFAULT 'active', created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT, INDEX idx_subcategories_category(category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE businesses (
  id VARCHAR(80) PRIMARY KEY, owner_user_id VARCHAR(80) NOT NULL, name VARCHAR(120) NOT NULL, description_es TEXT NOT NULL, description_en TEXT NOT NULL,
  logo VARCHAR(500) NOT NULL DEFAULT '', phone VARCHAR(40) NOT NULL DEFAULT '', whatsapp VARCHAR(40) NOT NULL DEFAULT '', location_id VARCHAR(60) NOT NULL,
  entity_type VARCHAR(60) NOT NULL DEFAULT '', verified TINYINT(1) NOT NULL DEFAULT 0, status ENUM('active','suspended','deleted') NOT NULL DEFAULT 'active',
  verified_by VARCHAR(80) NULL, verified_at DATETIME NULL, created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL,
  FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE RESTRICT, FOREIGN KEY (location_id) REFERENCES locations(id), FOREIGN KEY (verified_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_businesses_owner_status(owner_user_id,status), INDEX idx_businesses_location_status(location_id,status), INDEX idx_businesses_updated(updated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE business_categories (business_id VARCHAR(80) NOT NULL, category_id VARCHAR(60) NOT NULL, PRIMARY KEY(business_id,category_id), FOREIGN KEY(business_id) REFERENCES businesses(id) ON DELETE CASCADE, FOREIGN KEY(category_id) REFERENCES categories(id) ON DELETE RESTRICT) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE business_subcategories (business_id VARCHAR(80) NOT NULL, subcategory_id VARCHAR(60) NOT NULL, PRIMARY KEY(business_id,subcategory_id), FOREIGN KEY(business_id) REFERENCES businesses(id) ON DELETE CASCADE, FOREIGN KEY(subcategory_id) REFERENCES subcategories(id) ON DELETE RESTRICT) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE publications (
  id VARCHAR(80) PRIMARY KEY, business_id VARCHAR(80) NULL, owner_user_id VARCHAR(80) NOT NULL, title_es VARCHAR(120) NOT NULL, title_en VARCHAR(120) NOT NULL,
  description_es TEXT NOT NULL, description_en TEXT NOT NULL, price_amount DECIMAL(14,2) NULL, price_currency VARCHAR(10) NOT NULL DEFAULT 'CUP', price_label_es VARCHAR(80) NOT NULL DEFAULT '', price_label_en VARCHAR(80) NOT NULL DEFAULT '',
  location_id VARCHAR(60) NOT NULL, status ENUM('active','paused','sold','deleted','pending_review','rejected','suspended') NOT NULL DEFAULT 'active', moderation_status ENUM('not_reviewed','approved','rejected') NOT NULL DEFAULT 'not_reviewed',
  type VARCHAR(30) NOT NULL DEFAULT 'product', contact_phone VARCHAR(40) NOT NULL DEFAULT '', contact_whatsapp VARCHAR(40) NOT NULL DEFAULT '', moderation_reason VARCHAR(500) NOT NULL DEFAULT '', moderated_by VARCHAR(80) NULL, moderated_at DATETIME NULL, published_at DATETIME NULL, expires_at DATETIME NULL, created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL,
  FOREIGN KEY(business_id) REFERENCES businesses(id) ON DELETE SET NULL, FOREIGN KEY(owner_user_id) REFERENCES users(id) ON DELETE RESTRICT, FOREIGN KEY(location_id) REFERENCES locations(id), FOREIGN KEY(moderated_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_publications_status_updated(status,updated_at,id), INDEX idx_publications_location(location_id,status,updated_at), INDEX idx_publications_owner(owner_user_id,status,updated_at), INDEX idx_publications_business(business_id,status,updated_at), FULLTEXT KEY ft_publications_text(title_es,title_en,description_es,description_en)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE publication_categories (publication_id VARCHAR(80) NOT NULL, category_id VARCHAR(60) NOT NULL, PRIMARY KEY(publication_id,category_id), FOREIGN KEY(publication_id) REFERENCES publications(id) ON DELETE CASCADE, FOREIGN KEY(category_id) REFERENCES categories(id) ON DELETE RESTRICT) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE publication_subcategories (publication_id VARCHAR(80) NOT NULL, subcategory_id VARCHAR(60) NOT NULL, PRIMARY KEY(publication_id,subcategory_id), FOREIGN KEY(publication_id) REFERENCES publications(id) ON DELETE CASCADE, FOREIGN KEY(subcategory_id) REFERENCES subcategories(id) ON DELETE RESTRICT) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE publication_images (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, publication_id VARCHAR(80) NOT NULL, storage_key VARCHAR(255) NOT NULL, original_name VARCHAR(255) NOT NULL DEFAULT '', mime_type VARCHAR(80) NOT NULL, file_size INT UNSIGNED NOT NULL, width INT UNSIGNED NOT NULL, height INT UNSIGNED NOT NULL, sort_order INT NOT NULL DEFAULT 0, status ENUM('active','deleted') NOT NULL DEFAULT 'active', created_at DATETIME NOT NULL, FOREIGN KEY(publication_id) REFERENCES publications(id) ON DELETE CASCADE, INDEX idx_images_publication(publication_id,sort_order)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE conversations (id VARCHAR(180) PRIMARY KEY, publication_id VARCHAR(80) NULL, business_id VARCHAR(80) NULL, created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL, last_message_at DATETIME NULL, last_message_preview VARCHAR(140) NOT NULL DEFAULT '', status ENUM('active','closed') NOT NULL DEFAULT 'active', INDEX idx_conversations_updated(updated_at)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE conversation_participants (conversation_id VARCHAR(180) NOT NULL, user_id VARCHAR(80) NOT NULL, joined_at DATETIME NOT NULL, left_at DATETIME NULL, PRIMARY KEY(conversation_id,user_id), FOREIGN KEY(conversation_id) REFERENCES conversations(id) ON DELETE CASCADE, FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE messages (id VARCHAR(80) PRIMARY KEY, conversation_id VARCHAR(180) NOT NULL, from_user_id VARCHAR(80) NOT NULL, to_user_id VARCHAR(80) NOT NULL, body TEXT NOT NULL, created_at DATETIME NOT NULL, deleted_at DATETIME NULL, FOREIGN KEY(conversation_id) REFERENCES conversations(id) ON DELETE CASCADE, FOREIGN KEY(from_user_id) REFERENCES users(id), FOREIGN KEY(to_user_id) REFERENCES users(id), INDEX idx_messages_conversation(conversation_id,created_at,id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE message_reads (message_id VARCHAR(80) NOT NULL, user_id VARCHAR(80) NOT NULL, read_at DATETIME NOT NULL, PRIMARY KEY(message_id,user_id), FOREIGN KEY(message_id) REFERENCES messages(id) ON DELETE CASCADE, FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE reports (id VARCHAR(80) PRIMARY KEY, reporter_user_id VARCHAR(80) NOT NULL, target_type VARCHAR(40) NOT NULL, target_id VARCHAR(80) NOT NULL, reason VARCHAR(200) NOT NULL, details TEXT NOT NULL, status ENUM('open','reviewing','resolved','dismissed') NOT NULL DEFAULT 'open', created_at DATETIME NOT NULL, reviewed_by VARCHAR(80) NULL, reviewed_at DATETIME NULL, resolution_note VARCHAR(1000) NOT NULL DEFAULT '', FOREIGN KEY(reporter_user_id) REFERENCES users(id), FOREIGN KEY(reviewed_by) REFERENCES users(id) ON DELETE SET NULL, INDEX idx_reports_status_created(status,created_at)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE admin_actions (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, admin_user_id VARCHAR(80) NOT NULL, action_type VARCHAR(80) NOT NULL, target_type VARCHAR(40) NOT NULL, target_id VARCHAR(80) NOT NULL, reason VARCHAR(1000) NOT NULL DEFAULT '', metadata_json JSON NULL, ip_hash CHAR(64) NOT NULL DEFAULT '', created_at DATETIME NOT NULL, FOREIGN KEY(admin_user_id) REFERENCES users(id), INDEX idx_admin_actions_created(created_at), INDEX idx_admin_actions_target(target_type,target_id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
