CREATE TABLE practice_actions (
 request_id TEXT PRIMARY KEY NOT NULL,
 round_id TEXT NOT NULL REFERENCES reservations(round_id),
 step INTEGER NOT NULL,
 response TEXT NOT NULL,
 UNIQUE(round_id,step)
) STRICT;
CREATE TABLE practice_active (
 player_id TEXT PRIMARY KEY NOT NULL REFERENCES players(id),
 round_id TEXT NOT NULL UNIQUE REFERENCES reservations(round_id),
 state TEXT NOT NULL,
 response TEXT NOT NULL
) STRICT;
