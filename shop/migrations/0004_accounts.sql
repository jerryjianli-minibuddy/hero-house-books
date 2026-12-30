-- signing in with Google. An account is only a way back to orders: who they are at Google, their email and first name. Nothing about children.
CREATE TABLE accounts (
  id TEXT PRIMARY KEY,
  sub TEXT NOT NULL UNIQUE,        -- Google's own number for the person; the email can change, this can't
  email TEXT NOT NULL, name TEXT NOT NULL,
  created INTEGER NOT NULL, seen INTEGER NOT NULL
);
CREATE TABLE logins (
  hash TEXT PRIMARY KEY,           -- of the secret in the cookie, never the secret itself
  account TEXT NOT NULL, until INTEGER NOT NULL
);
CREATE INDEX logins_account ON logins(account);
ALTER TABLE orders ADD COLUMN account TEXT;
CREATE INDEX orders_account ON orders(account);
CREATE INDEX orders_email ON orders(lower(email));
