import {hosted} from '../hosted.js'

const sessionName = '__Host-orbit-session'
const flowName = '__Host-orbit-challenge'
const sessionSeconds = 8 * 3600
const flowSeconds = 180
const encode = bytes => btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
const decode = s => Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')), c => c.charCodeAt(0))
const random = () => encode(crypto.getRandomValues(new Uint8Array(32)))
const digest = async s => encode(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))))
const reply = (status, data = {}) => Response.json(data,{status})

function cookie(req, name) {
  const values = (req.headers.get('Cookie') || '').split(';').map(v => v.trim()).filter(v => v.startsWith(name+'='))
  if (values.length !== 1) return null
  const value = values[0].slice(name.length+1)
  return /^[a-zA-Z0-9_-]{43}$/.test(value) ? value : null
}
function setCookie(res, name, value, age) {
  res.headers.append('Set-Cookie', name+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age)
  return res
}
async function readBody(req) {
  if (!req.body) return null
  const reader = req.body.getReader()
  let size = 0
  const decoder = new TextDecoder('utf-8',{fatal:true})
  let text = ''
  try {
    while (true) {
      const part = await reader.read()
      if (part.done) break
      size += part.value.byteLength
      if (size > 32768) { await reader.cancel(); return null }
      text += decoder.decode(part.value,{stream:true})
    }
    return JSON.parse(text + decoder.decode())
  } catch { return null }
}

async function authenticate(req, db, webauthn, input, origin, path) {
  const sql = (s,...args) => db.prepare(s).bind(...args)
  const rpID = new URL(origin).hostname
  const session = cookie(req,sessionName)
  if (path === '/api/auth/logout') {
    if (session) await sql('DELETE FROM public_sessions WHERE digest=?',await digest(session)).run()
    const flow = cookie(req,flowName)
    if (flow) await sql('DELETE FROM public_challenges WHERE digest=?',await digest(flow)).run()
    return setCookie(setCookie(reply(200,{signedOut:true}),sessionName,'',0),flowName,'',0)
  }
  if (path === '/api/auth/options') {
    if (!['create','login'].includes(input.action)) return reply(400)
    const secret = random()
    const create = input.action === 'create'
    const handle = create ? random() : null
    const options = create
      ? await webauthn.generateRegistrationOptions({
          rpName:'BBT Orbital Casino',rpID,userID:decode(handle),userName:'Orbital '+handle.slice(0,8),
          attestationType:'none',timeout:120000,supportedAlgorithmIDs:[-7,-257],
          authenticatorSelection:{residentKey:'required',userVerification:'required'}
        })
      : await webauthn.generateAuthenticationOptions({rpID,timeout:120000,userVerification:'required'})
    await db.batch([
      db.prepare('DELETE FROM public_challenges WHERE expires<=unixepoch()'),
      db.prepare('DELETE FROM public_sessions WHERE expires<=unixepoch()'),
      db.prepare('DELETE FROM public_credentials WHERE used_at IS NULL AND added_at<unixepoch()-86400'),
      sql('INSERT INTO public_challenges(digest,challenge,user_handle,expires) VALUES(?,?,?,unixepoch()+?)',
          await digest(secret),options.challenge,handle,flowSeconds)
    ])
    return setCookie(reply(200,options),flowName,secret,flowSeconds)
  }
  if (path !== '/api/auth/finish') return reply(404)
  const token = cookie(req,flowName)
  if (!token || !input.id || typeof input.id !== 'string' || input.id.length > 1500) return reply(401)
  // Single-use, bound to an HttpOnly browser secret. Consume even on failure.
  const flow = await sql(`DELETE FROM public_challenges WHERE digest=? AND expires>unixepoch()
    RETURNING challenge,user_handle`,await digest(token)).first()
  if (!flow) return reply(401)
  const expected = {
    response:input,expectedOrigin:origin,expectedRPID:rpID,
    expectedChallenge:flow.challenge,requireUserVerification:true
  }
  const done = res => setCookie(res,flowName,'',0)
  if (flow.user_handle) {
    const result = await webauthn.verifyRegistrationResponse({...expected,supportedAlgorithmIDs:[-7,-257]}).catch(() => null)
    const info = result?.registrationInfo
    if (!result?.verified || !info?.userVerified || info.credential.id !== input.id) return done(reply(401))
    const credential = info.credential
    const saved = await sql(`INSERT INTO public_credentials(credential_id,user_handle,public_key,sign_count)
      VALUES(?,?,?,?) ON CONFLICT DO NOTHING RETURNING 1 AS accepted`,
      credential.id,flow.user_handle,encode(credential.publicKey),credential.counter).first()
    // Attestation alone never creates a session, player or wallet.
    return done(saved ? reply(200,{needsAssertion:true}) : reply(409))
  }
  const row = await sql('SELECT * FROM public_credentials WHERE credential_id=?',input.id).first()
  if (!row || input.response?.userHandle !== row.user_handle) return done(reply(401))
  const verified = await webauthn.verifyAuthenticationResponse({
    ...expected,credential:{id:row.credential_id,publicKey:decode(row.public_key),counter:row.sign_count}
  }).catch(() => null)
  if (!verified?.verified || !verified.authenticationInfo?.userVerified) return done(reply(401))
  const claimed = await sql(`UPDATE public_credentials SET sign_count=?,used_at=unixepoch()
    WHERE credential_id=? AND sign_count=? RETURNING user_handle`,
    verified.authenticationInfo.newCounter,row.credential_id,row.sign_count).first()
  if (!claimed) return done(reply(409))
  const raw = random()
  const writes = [sql('INSERT INTO public_sessions VALUES(?,?,unixepoch()+?)',await digest(raw),claimed.user_handle,sessionSeconds)]
  if (session) writes.push(sql('DELETE FROM public_sessions WHERE digest=?',await digest(session)))
  await db.batch(writes)
  return setCookie(done(reply(200,{signedIn:true})),sessionName,raw,sessionSeconds)
}

const assets = new Set(['/','/index.html','/app.js','/stations.js','/floor.js','/player.js',
  '/practice-rules.js','/results.js','/style.css','/floor.webp','/cabinets.webp',
  '/classic-math.js','/classic-art.js','/classic-reels.js','/classic.js','/classic.css','/club-777.jpg',
  '/forge.js','/forge-art.js','/forge-rules.js','/forge.css','/forge-tiles.jpg','/forge-vale.jpg',
  '/blackjack.js','/blackjack.css','/chips.js',
  '/poker.js','/poker-art.js','/poker-rules.js','/poker.css',
  '/twin.js','/twin-rules.js','/twin.css',
  '/twin-barlow.ttf',
  '/twin-sea.jpg',
  '/twin-space.jpg',
  '/twin-craft.webp',
  '/twin-medal.webp',
  '/twin-atlas.jpg',
  '/twin-navybase.mp3',
  '/twin-navybonus.mp3',
  '/twin-navywin.mp3',
  '/twin-orbitbase.mp3',
  '/twin-orbitbonus.mp3',
  '/twin-orbitwin.mp3',
  '/twin-missile.mp3',
  '/twin-rail.mp3',
  '/twin-boom.mp3'])
async function route(req, env, webauthn) {
  const {origin,pathname,protocol} = new URL(req.url)
  if (protocol !== 'https:' || origin !== env.CASINO_ORIGIN) return reply(404)
  const enabled = env.ALLOW_PUBLIC_PLAY === 'true' && !!env.CASINO_DB && !!env.AUTH_LIMIT && !!env.PLAY_LIMIT
  if (pathname === '/api/health' && req.method === 'GET') {
    return reply(200,{version:'0.2.0-alpha.15',build:env.RELEASE,play:enabled,identity:'passkey'})
  }
  if (assets.has(pathname) && ['GET','HEAD'].includes(req.method)) {
    const asset = await env.ASSETS.fetch(new Request(req.url,{method:req.method}))
    return new Response(asset.body,asset)
  }
  if (!enabled || !['/api/auth/options','/api/auth/finish','/api/auth/logout','/api/auth/session',
    '/api/game','/api/game/profile'].includes(pathname)) return reply(404)
  if (req.headers.get('X-Casino') !== '1') return reply(403)
  const post = req.method === 'POST'
  if (!post && req.method !== 'GET') return reply(405)
  if (post && req.headers.get('Origin') !== origin) return reply(403)
  if (pathname.startsWith('/api/auth/') && pathname !== '/api/auth/session') {
    if (!post) return reply(405)
    if (pathname !== '/api/auth/logout') {
      const key = req.headers.get('CF-Connecting-IP') || 'unknown'
      if (!(await env.AUTH_LIMIT.limit({key})).success) return reply(429)
    }
    const input = await readBody(req)
    if (!input || typeof input !== 'object') return reply(400)
    return authenticate(req,env.CASINO_DB,webauthn,input,origin,pathname)
  }
  const token = cookie(req,sessionName)
  const principal = token && await env.CASINO_DB.prepare(
    'SELECT user_handle FROM public_sessions WHERE digest=? AND expires>unixepoch()'
  ).bind(await digest(token)).first()
  if (pathname === '/api/auth/session') return post ? reply(405) : reply(200,{authenticated:!!principal})
  if (!principal) return reply(401)
  if (post) {
    if (!(await env.PLAY_LIMIT.limit({key:principal.user_handle})).success) return reply(429)
    const body = await readBody(req)
    if (!body || typeof body !== 'object') return reply(400)
    req = new Request(req.url,{method:'POST',headers:req.headers,body:JSON.stringify(body)})
  }
  return hosted(req,env.CASINO_DB,{iss:origin,sub:principal.user_handle},true)
}

export function createService(webauthn) {
  return {async fetch(req,env) {
    let res
    try { res = await route(req,env,webauthn) }
    catch { res = reply(503,{error:'Service unavailable'}) }
    res.headers.set('Cache-Control','private, no-store')
    res.headers.set('X-Content-Type-Options','nosniff')
    res.headers.set('Referrer-Policy','no-referrer')
    res.headers.set('Strict-Transport-Security','max-age=31536000')
    res.headers.set('Cross-Origin-Opener-Policy','same-origin')
    res.headers.set('Content-Security-Policy',"default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
    res.headers.set('Permissions-Policy','publickey-credentials-create=(self), publickey-credentials-get=(self)')
    return res
  }}
}
