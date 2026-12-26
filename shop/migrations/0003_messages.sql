-- what customers write to us through contact.html. Kept here too, so a message isn't lost when an email fails.
CREATE TABLE messages (
  id TEXT PRIMARY KEY,
  created INTEGER NOT NULL,
  who TEXT NOT NULL,               -- hash of the visitor's address, only to stop floods; blanked after two days
  email TEXT NOT NULL, subject TEXT NOT NULL, body TEXT NOT NULL,
  order_no TEXT NOT NULL DEFAULT '',
  photo TEXT,                      -- its type, when there is one
  mailed INTEGER                   -- when it reached the shop's inbox
);
CREATE INDEX messages_created ON messages(created);
