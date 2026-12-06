-- Migration number: 0025 	 2026-12-07T00:00:00.000Z

-- Task descriptions were collected by the add/edit task forms but never stored,
-- so they vanished as soon as the task list reloaded.
ALTER TABLE tasks ADD COLUMN description TEXT;
