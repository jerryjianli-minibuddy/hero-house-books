-- what was sent to the printer (src/rpi.js): one row for each box and try
CREATE TABLE prints (
  id TEXT PRIMARY KEY,             -- the number the printer knows it by. It can be used once, so two taps can't print twice
  order_id TEXT NOT NULL, box INTEGER NOT NULL, attempt INTEGER NOT NULL,
  status TEXT NOT NULL,            -- SENDING, then the printer's own words
  cents INTEGER, tracking TEXT, problem TEXT,
  sent INTEGER NOT NULL, updated INTEGER NOT NULL
);
CREATE INDEX prints_order ON prints(order_id, box, attempt);
-- wrong passwords on the orders page, kept for a day
CREATE TABLE tries (who TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX tries_at ON tries(at);
