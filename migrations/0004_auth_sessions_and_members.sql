-- Authenticated web sessions (raw token lives only in an HttpOnly cookie).
CREATE TABLE IF NOT EXISTS auth_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token_hash TEXT NOT NULL UNIQUE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_auth_sessions_user_id ON auth_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_auth_sessions_expires_at ON auth_sessions(expires_at);

-- Users explicitly added to a research as collaborators. The owner remains researches.created_by.
CREATE TABLE IF NOT EXISTS research_members (
  research_id INTEGER NOT NULL REFERENCES researches(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  added_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (research_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_research_members_user_id ON research_members(user_id);

-- Existing unowned research is assigned to the earliest existing account, if one exists.
-- On a fresh database the first registered account adopts unowned research at registration.
UPDATE researches
SET created_by = (SELECT id FROM users ORDER BY id ASC LIMIT 1)
WHERE created_by IS NULL
  AND EXISTS (SELECT 1 FROM users);
