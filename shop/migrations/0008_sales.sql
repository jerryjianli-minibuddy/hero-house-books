-- sales by date and birthday codes (src/offers.js, src/first.js)
ALTER TABLE list ADD COLUMN months TEXT NOT NULL DEFAULT '';   -- months of the children's birthdays, like ",3,11,". No names, no days
CREATE TABLE birthdays (
  code TEXT PRIMARY KEY,           -- what the email says, like B7KQ2MNPA4
  list TEXT NOT NULL,              -- whose it is: list.code
  until TEXT NOT NULL,             -- last day of the birthday month
  made INTEGER NOT NULL,
  sent INTEGER                     -- when it was emailed
);
CREATE INDEX birthdays_list ON birthdays(list);
ALTER TABLE orders ADD COLUMN pct INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN offer TEXT;
