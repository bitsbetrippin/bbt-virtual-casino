-- Public identities only. Store credential public keys and opaque token digests.
-- A newly created passkey is inactive until the first verified assertion.
CREATE TABLE public_credentials (
  credential_id TEXT PRIMARY KEY NOT NULL,
  user_handle TEXT NOT NULL UNIQUE,
  public_key TEXT NOT NULL,
  sign_count INTEGER NOT NULL CHECK(sign_count >= 0),
  added_at INTEGER NOT NULL DEFAULT (unixepoch()),
  used_at INTEGER
) STRICT;
CREATE INDEX pending_credentials ON public_credentials(added_at) WHERE used_at IS NULL;
CREATE TABLE public_challenges (
  digest TEXT PRIMARY KEY NOT NULL,
  challenge TEXT NOT NULL UNIQUE,
  user_handle TEXT,
  expires INTEGER NOT NULL
) STRICT;
CREATE INDEX challenge_expiry ON public_challenges(expires);
CREATE TABLE public_sessions (
  digest TEXT PRIMARY KEY NOT NULL,
  user_handle TEXT NOT NULL REFERENCES public_credentials(user_handle),
  expires INTEGER NOT NULL
) STRICT;
CREATE INDEX session_expiry ON public_sessions(expires);
-- Request IDs already have a unique index in the shared round journal.
CREATE TABLE public_requests (
  request_id TEXT PRIMARY KEY NOT NULL REFERENCES practice_actions(request_id),
  intent TEXT NOT NULL
) STRICT;
