CREATE TABLE practice_spins (
 round_id TEXT PRIMARY KEY NOT NULL REFERENCES receipts(round_id),
 outcome INTEGER NOT NULL CHECK(outcome BETWEEN 0 AND 124)
) STRICT;
