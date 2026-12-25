-- Initial grant, reservation and terminal receipt form the append-only journal.
CREATE TABLE reservations (
  round_id TEXT PRIMARY KEY NOT NULL,
  player_id TEXT NOT NULL REFERENCES grants(player_id),
  request_id TEXT NOT NULL,
  game TEXT NOT NULL,
  ruleset TEXT NOT NULL,
  stake INTEGER NOT NULL CHECK(stake BETWEEN 1 AND 50000000),
  created_at INTEGER NOT NULL DEFAULT(unixepoch()),
  UNIQUE(player_id, request_id)
) STRICT;

CREATE TABLE receipts (
  round_id TEXT PRIMARY KEY NOT NULL REFERENCES reservations(round_id),
  kind TEXT NOT NULL CHECK(kind IN ('settled','refund')),
  gross INTEGER NOT NULL CHECK(gross BETWEEN 0 AND 1000000000),
  created_at INTEGER NOT NULL DEFAULT(unixepoch())
) STRICT;

CREATE VIEW balances AS
SELECT g.player_id,
  g.amount + sum(coalesce(s.gross,0) - coalesce(r.stake,0)) AS available,
  sum(CASE WHEN s.round_id IS NULL THEN coalesce(r.stake,0) ELSE 0 END) AS reserved
FROM grants g LEFT JOIN reservations r ON r.player_id=g.player_id
LEFT JOIN receipts s ON s.round_id=r.round_id GROUP BY g.player_id;

CREATE TRIGGER reserve_once BEFORE INSERT ON reservations BEGIN
  SELECT CASE WHEN EXISTS(SELECT 1 FROM reservations WHERE round_id=NEW.round_id)
    OR EXISTS(SELECT 1 FROM reservations WHERE player_id=NEW.player_id AND request_id=NEW.request_id)
    THEN RAISE(ABORT,'reservation already exists') END;
  SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM balances WHERE player_id=NEW.player_id AND available>=NEW.stake)
    THEN RAISE(ABORT,'insufficient funds') END;
END;
CREATE TRIGGER close_once BEFORE INSERT ON receipts BEGIN
  SELECT CASE WHEN EXISTS(SELECT 1 FROM receipts WHERE round_id=NEW.round_id)
    THEN RAISE(ABORT,'already closed') END;
  SELECT CASE WHEN NEW.kind='refund' AND NEW.gross!=(SELECT stake FROM reservations WHERE round_id=NEW.round_id)
    THEN RAISE(ABORT,'incorrect refund') END;
END;
CREATE TRIGGER reservations_no_update BEFORE UPDATE ON reservations BEGIN SELECT RAISE(ABORT,'immutable'); END;
CREATE TRIGGER reservations_no_delete BEFORE DELETE ON reservations BEGIN SELECT RAISE(ABORT,'immutable'); END;
CREATE TRIGGER receipts_no_update BEFORE UPDATE ON receipts BEGIN SELECT RAISE(ABORT,'immutable'); END;
CREATE TRIGGER receipts_no_delete BEFORE DELETE ON receipts BEGIN SELECT RAISE(ABORT,'immutable'); END;
