-- Only the server may mark an account verified. No email or login data in profiles.
CREATE TABLE player_profiles (
  player_id TEXT PRIMARY KEY NOT NULL REFERENCES players(id),
  display_name TEXT NOT NULL DEFAULT 'Player'
    CHECK(length(trim(display_name)) BETWEEN 1 AND 32 AND instr(display_name, char(0))=0),
  reduced_motion INTEGER NOT NULL DEFAULT 0 CHECK(reduced_motion IN (0,1))
) STRICT;

CREATE TRIGGER immutable_player_id BEFORE UPDATE OF id ON players
WHEN NEW.id <> OLD.id
BEGIN
  SELECT RAISE(ABORT, 'immutable player id');
END;

-- A first profile and starting grant belong to the same statement.
-- The WHERE clause also preserves existing grants on upgrades and re-verification.
CREATE TRIGGER profile_grant AFTER INSERT ON player_profiles
BEGIN
  INSERT INTO grants(player_id, amount)
    SELECT NEW.player_id, 500000
    WHERE NOT EXISTS (SELECT 1 FROM grants WHERE player_id=NEW.player_id);
END;

CREATE TRIGGER profile_eligible BEFORE INSERT ON player_profiles
WHEN NOT EXISTS (SELECT 1 FROM players WHERE id=NEW.player_id AND verified=1)
BEGIN
  SELECT RAISE(ABORT, 'unverified player');
END;

CREATE TRIGGER immutable_profile_owner BEFORE UPDATE OF player_id ON player_profiles
WHEN OLD.player_id <> NEW.player_id
BEGIN
  SELECT RAISE(ABORT, 'immutable profile owner');
END;

CREATE TRIGGER activate_on_insert AFTER INSERT ON players
WHEN NEW.verified=1
BEGIN
  INSERT INTO player_profiles(player_id) VALUES(NEW.id);
END;

CREATE TRIGGER activate_on_verification AFTER UPDATE OF verified ON players
WHEN OLD.verified=0 AND NEW.verified=1
BEGIN
  INSERT INTO player_profiles(player_id)
    SELECT NEW.id WHERE NOT EXISTS (SELECT 1 FROM player_profiles WHERE player_id=NEW.id);
END;

INSERT INTO player_profiles(player_id) SELECT id FROM players WHERE verified=1;
