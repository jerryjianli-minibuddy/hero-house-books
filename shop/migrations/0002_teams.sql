-- one book that many families fill in through one link. Secrets are not kept here: each is worked out from ORDER_KEY.
CREATE TABLE teams (
  id TEXT PRIMARY KEY,
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL,        -- 60 days after this, the team and its photos are deleted
  who TEXT NOT NULL,               -- hash of the visitor's address, only to stop floods; blanked after two days
  book TEXT NOT NULL,
  info TEXT NOT NULL,              -- Coach, Team, Sport, Color, Season as JSON
  due TEXT NOT NULL DEFAULT '',    -- the day the team parent asked for, shown to the families; nothing closes by itself
  locked INTEGER NOT NULL DEFAULT 0,
  v INTEGER NOT NULL DEFAULT 1     -- goes up when the team parent makes a new link, so the old one stops working
);
CREATE INDEX teams_updated ON teams(updated);
CREATE TABLE players (
  team_id TEXT NOT NULL, n INTEGER NOT NULL,
  name TEXT NOT NULL,
  listed INTEGER NOT NULL,         -- 1 = the team parent put the name there, so it stays when a family takes its page out
  salt TEXT,                       -- set when a page is filled in; the family's private key comes from it, and a new one ends the old key
  words TEXT NOT NULL DEFAULT '{}',
  look TEXT NOT NULL DEFAULT '',   -- cartoon head and skin
  photo INTEGER NOT NULL DEFAULT 0, size INTEGER NOT NULL DEFAULT 0, type TEXT,
  updated INTEGER NOT NULL,
  PRIMARY KEY (team_id, n)
);
