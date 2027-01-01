-- the email list, and $10 off the first order for joining it (src/first.js)
CREATE TABLE list (
  code TEXT PRIMARY KEY,           -- worked out from the email address, so the same person always gets the same one. Never shown, the cart carries it
  email TEXT NOT NULL,
  at INTEGER NOT NULL,
  who TEXT NOT NULL,               -- hash of the visitor's address, only to stop floods; blanked after two days
  gone INTEGER                     -- when they unsubscribed; deleted 30 days later
);
CREATE INDEX list_at ON list(at);
ALTER TABLE orders ADD COLUMN code TEXT;
ALTER TABLE orders ADD COLUMN off INTEGER NOT NULL DEFAULT 0;
CREATE INDEX orders_code ON orders(code);
