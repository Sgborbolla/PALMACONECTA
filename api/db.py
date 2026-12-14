import sqlite3, os, json, time
from contextlib import contextmanager

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, 'data', 'palmaconecta.db')

SCHEMA = r"""
PRAGMA journal_mode=WAL;
PRAGMA foreign_keys=ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  username_norm TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  email TEXT DEFAULT '',
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  status TEXT NOT NULL DEFAULT 'active',
  phone TEXT DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  csrf_token TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS businesses (
  id TEXT PRIMARY KEY,
  owner_user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description_es TEXT DEFAULT '',
  description_en TEXT DEFAULT '',
  logo TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  whatsapp TEXT DEFAULT '',
  location_id TEXT DEFAULT 'palma-soriano',
  entity_type TEXT DEFAULT '',
  verified INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(owner_user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS business_categories (
  business_id TEXT NOT NULL,
  category_id TEXT NOT NULL,
  PRIMARY KEY(business_id, category_id),
  FOREIGN KEY(business_id) REFERENCES businesses(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS business_subcategories (
  business_id TEXT NOT NULL,
  subcategory_id TEXT NOT NULL,
  PRIMARY KEY(business_id, subcategory_id),
  FOREIGN KEY(business_id) REFERENCES businesses(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS publications (
  id TEXT PRIMARY KEY,
  business_id TEXT,
  owner_user_id TEXT NOT NULL,
  title_es TEXT NOT NULL,
  title_en TEXT DEFAULT '',
  description_es TEXT DEFAULT '',
  description_en TEXT DEFAULT '',
  price_amount REAL,
  price_currency TEXT DEFAULT 'CUP',
  price_label_es TEXT DEFAULT '',
  price_label_en TEXT DEFAULT '',
  location_id TEXT DEFAULT 'palma-soriano',
  status TEXT NOT NULL DEFAULT 'active',
  type TEXT DEFAULT 'product',
  contact_phone TEXT DEFAULT '',
  contact_whatsapp TEXT DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(owner_user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS publication_categories (
  publication_id TEXT NOT NULL,
  category_id TEXT NOT NULL,
  PRIMARY KEY(publication_id, category_id),
  FOREIGN KEY(publication_id) REFERENCES publications(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS publication_subcategories (
  publication_id TEXT NOT NULL,
  subcategory_id TEXT NOT NULL,
  PRIMARY KEY(publication_id, subcategory_id),
  FOREIGN KEY(publication_id) REFERENCES publications(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS publication_images (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  publication_id TEXT NOT NULL,
  url TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0,
  FOREIGN KEY(publication_id) REFERENCES publications(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS conversations (
  id TEXT PRIMARY KEY,
  publication_id TEXT DEFAULT '',
  business_id TEXT DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  last_message TEXT DEFAULT ''
);
CREATE TABLE IF NOT EXISTS conversation_participants (
  conversation_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  PRIMARY KEY(conversation_id, user_id),
  FOREIGN KEY(conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL,
  from_user_id TEXT NOT NULL,
  to_user_id TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY(conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS message_reads (
  message_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  PRIMARY KEY(message_id, user_id),
  FOREIGN KEY(message_id) REFERENCES messages(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  reporter_user_id TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  details TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_pub_status ON publications(status);
CREATE INDEX IF NOT EXISTS idx_pub_owner ON publications(owner_user_id);
CREATE INDEX IF NOT EXISTS idx_pub_updated ON publications(updated_at);
CREATE INDEX IF NOT EXISTS idx_msg_conv ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
"""

def connect():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH, timeout=30, isolation_level=None)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys=ON")
    conn.execute("PRAGMA busy_timeout=30000")
    return conn

@contextmanager
def get_db():
    conn = connect()
    try:
        yield conn
    finally:
        conn.close()

def init_db():
    with get_db() as db:
        db.executescript(SCHEMA)
        # harden admin roles for known founders if present
        db.execute("UPDATE users SET role='admin', updated_at=? WHERE lower(username) IN ('sgborbolla','freeman')", (now_iso(),))

def now_iso():
    return time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())

def row_to_dict(row):
    if row is None: return None
    return {k: row[k] for k in row.keys()}
