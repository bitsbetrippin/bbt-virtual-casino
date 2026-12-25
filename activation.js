// Server-only. Call after an identity provider verifies the pending registration.
// Both fields must come from that trusted record, never a browser request body.
export async function activatePlayer(db, { playerId, verifiedEmail }) {
  if (typeof playerId !== 'string' || !playerId.trim() ||
      typeof verifiedEmail !== 'string' || !verifiedEmail.trim()) {
    throw new TypeError('Missing verified identity')
  }
  const row = await db.prepare(
    'UPDATE players SET verified=1 WHERE id=? AND email=? AND verified=0 RETURNING id'
  ).bind(playerId, verifiedEmail).first()
  // False means no transition. Never treat this as a login or proof of ownership.
  return row?.id === playerId
}
