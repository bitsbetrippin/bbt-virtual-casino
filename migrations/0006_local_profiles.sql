-- Practice database only. No production identities or external email.
CREATE TABLE practice_keys (
 player_id TEXT PRIMARY KEY NOT NULL REFERENCES player_profiles(player_id),
 digest TEXT NOT NULL UNIQUE
) STRICT;
CREATE TABLE practice_sessions (
 digest TEXT PRIMARY KEY NOT NULL,
 player_id TEXT NOT NULL REFERENCES practice_keys(player_id),
 expires INTEGER NOT NULL
) STRICT;
