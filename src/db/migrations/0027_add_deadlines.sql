-- Deadlines: a group of topics to finish before a set day and time.
CREATE TABLE IF NOT EXISTS deadlines (
  id TEXT PRIMARY KEY,
  academic_year_id TEXT NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT '',
  due_date TEXT NOT NULL,     -- YYYY-MM-DD in India
  due_time TEXT NOT NULL,     -- HH:MM in India, 24 hours
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_deadlines_year ON deadlines(academic_year_id, due_date);

-- What each deadline covers. Progress is the topic's own, so it is not repeated here.
CREATE TABLE IF NOT EXISTS deadline_topics (
  deadline_id TEXT NOT NULL REFERENCES deadlines(id) ON DELETE CASCADE,
  topic_id TEXT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  subtopic_ids TEXT,          -- JSON list when only some subtopics are due, NULL for the whole topic
  PRIMARY KEY (deadline_id, topic_id)
);
CREATE INDEX IF NOT EXISTS idx_deadline_topics_topic ON deadline_topics(topic_id);

-- The last tick or untick of each topic from a deadline, so undoing it puts the topic back as it was.
CREATE TABLE IF NOT EXISTS deadline_ticks (
  topic_id TEXT PRIMARY KEY REFERENCES topics(id) ON DELETE CASCADE,
  deadline_id TEXT NOT NULL,
  node TEXT NOT NULL,         -- the checkbox used: subject:<id>, chapter:<id>, topic:<id> or subtopic:<id>
  ticked INTEGER NOT NULL,
  progress_before TEXT NOT NULL,
  progress_after TEXT NOT NULL,
  ticked_at TEXT NOT NULL
);
