CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  status TEXT NOT NULL,            -- draft, paid, proof, change, approved, printing, shipped, refunded
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL,
  who TEXT NOT NULL,               -- hash of the visitor's address, only to stop floods; blanked after payment
  items TEXT NOT NULL,             -- what to print, as JSON
  subtotal INTEGER NOT NULL,       -- cents, worked out here, never taken from the browser
  shipping INTEGER NOT NULL,
  paid INTEGER,                    -- what was really charged, after codes and tax
  tax INTEGER,
  email TEXT, name TEXT, phone TEXT, address TEXT,
  session TEXT, payment TEXT,
  proof_n INTEGER NOT NULL DEFAULT 0,
  proof_rev INTEGER NOT NULL DEFAULT 0,
  note TEXT,                       -- the customer's last change request
  tracking TEXT,
  approved INTEGER, shipped INTEGER,
  cleaned INTEGER                  -- when the photos were deleted
);
CREATE INDEX orders_status ON orders(status, created);
CREATE TABLE files (
  order_id TEXT NOT NULL, k TEXT NOT NULL, size INTEGER NOT NULL, type TEXT, done INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (order_id, k)
);
CREATE TABLE log (order_id TEXT NOT NULL, at INTEGER NOT NULL, what TEXT NOT NULL);
CREATE INDEX log_order ON log(order_id, at);
