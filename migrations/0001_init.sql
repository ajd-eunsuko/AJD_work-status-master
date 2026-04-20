CREATE TABLE IF NOT EXISTS analyses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  team TEXT NOT NULL,
  file_name TEXT NOT NULL,
  uploaded_at INTEGER NOT NULL DEFAULT (strftime('%s','now') * 1000),
  input_data TEXT NOT NULL,
  report TEXT NOT NULL,
  member_count INTEGER NOT NULL DEFAULT 0,
  total_hours REAL NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_analyses_team ON analyses(team);
CREATE INDEX IF NOT EXISTS idx_analyses_uploaded_at ON analyses(uploaded_at DESC);
