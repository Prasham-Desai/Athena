-- Page visits, added up by hour. Only the page's name and the kind of device are kept.
CREATE TABLE IF NOT EXISTS page_visits (
  day TEXT NOT NULL,          -- YYYY-MM-DD in India
  hour INTEGER NOT NULL,      -- 0-23 in India
  page TEXT NOT NULL,
  device TEXT NOT NULL,
  visits INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, hour, page, device)
);
