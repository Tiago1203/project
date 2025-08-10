export const CREATE_TABLES_SQL = `
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS clubs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  founded_year INTEGER,
  board TEXT,
  badge_uri TEXT,
  created_at INTEGER,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS players (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  club_id INTEGER NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  birth_date TEXT,
  national_id TEXT,
  address TEXT,
  photo_uri TEXT,
  id_front_uri TEXT,
  id_back_uri TEXT,
  created_at INTEGER,
  FOREIGN KEY (club_id) REFERENCES clubs(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS seasons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  start_date TEXT,
  end_date TEXT,
  is_active INTEGER DEFAULT 1
);
CREATE TABLE IF NOT EXISTS matches (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  season_id INTEGER NOT NULL,
  category_id INTEGER NOT NULL,
  round INTEGER NOT NULL,
  date TEXT,
  time_slot TEXT,
  home_club_id INTEGER,
  away_club_id INTEGER,
  referee_name TEXT,
  status TEXT DEFAULT 'scheduled',
  vocal_report TEXT,
  referee_report TEXT,
  created_at INTEGER,
  FOREIGN KEY (season_id) REFERENCES seasons(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
  FOREIGN KEY (home_club_id) REFERENCES clubs(id) ON DELETE SET NULL,
  FOREIGN KEY (away_club_id) REFERENCES clubs(id) ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS match_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  match_id INTEGER NOT NULL,
  club_id INTEGER,
  player_id INTEGER,
  minute INTEGER,
  type TEXT CHECK(type IN ('goal','assist','yellow','red','sub_in','sub_out')),
  note TEXT,
  created_at INTEGER,
  FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE,
  FOREIGN KEY (club_id) REFERENCES clubs(id) ON DELETE SET NULL,
  FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS standings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  season_id INTEGER NOT NULL,
  category_id INTEGER NOT NULL,
  club_id INTEGER NOT NULL,
  played INTEGER DEFAULT 0,
  won INTEGER DEFAULT 0,
  drawn INTEGER DEFAULT 0,
  lost INTEGER DEFAULT 0,
  goals_for INTEGER DEFAULT 0,
  goals_against INTEGER DEFAULT 0,
  points INTEGER DEFAULT 0,
  UNIQUE(season_id, category_id, club_id),
  FOREIGN KEY (season_id) REFERENCES seasons(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
  FOREIGN KEY (club_id) REFERENCES clubs(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS roles (
  id INTEGER PRIMARY KEY,
  name TEXT UNIQUE NOT NULL
);
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  role_id INTEGER NOT NULL,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  display_name TEXT,
  created_at INTEGER,
  FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
);
`;

export const SEED_SQL = `
INSERT OR IGNORE INTO categories (id, name) VALUES
  (1,'Máxima'),(2,'Primera'),(3,'Femenino'),(4,'Sub-13');
INSERT OR IGNORE INTO roles (id, name) VALUES
  (1,'public'),(2,'admin'),(3,'vocal');
-- credenciales demo: admin / 5deFebrero!, vocal / 5deFebrero!
INSERT OR IGNORE INTO users (role_id, username, password_hash, display_name, created_at)
  VALUES
  (2,'admin', 'demo-hash-admin', 'Directivo', strftime('%s','now')),
  (3,'vocal', 'demo-hash-vocal', 'Vocal', strftime('%s','now'));
INSERT OR IGNORE INTO seasons (id, name, start_date, end_date, is_active)
  VALUES (1, 'Temporada Actual', date('now'), NULL, 1);
`;