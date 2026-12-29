CREATE TABLE IF NOT EXISTS posts(
 id TEXT PRIMARY KEY, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL,
 category TEXT NOT NULL, summary TEXT NOT NULL, image TEXT NOT NULL DEFAULT '',
 body TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('draft','published')),
 created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, published_at INTEGER
);
CREATE INDEX IF NOT EXISTS posts_public ON posts(status,published_at DESC);
CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY, expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS login_attempts(ip_hash TEXT PRIMARY KEY, window_start INTEGER NOT NULL, attempts INTEGER NOT NULL);
