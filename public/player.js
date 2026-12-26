const headers = {'X-Casino':'1','Content-Type':'application/json'}

async function send(path, body) {
  const response = await fetch(path, {method:'POST',headers,body:JSON.stringify(body)})
  if (!response.ok) {
    const error = new Error('Request was not accepted')
    error.status = response.status
    throw error
  }
  return response.json()
}

async function ceremony(create) {
  if (!window.PublicKeyCredential?.parseCreationOptionsFromJSON ||
      !PublicKeyCredential.parseRequestOptionsFromJSON || !PublicKeyCredential.prototype.toJSON) {
    throw new Error('Use an updated browser with passkey support.', {cause:'unsupported'})
  }
  const options = await send('/api/auth/options',{action:create?'create':'login'})
  const credential = create
    ? await navigator.credentials.create({publicKey:PublicKeyCredential.parseCreationOptionsFromJSON(options)})
    : await navigator.credentials.get({publicKey:PublicKeyCredential.parseRequestOptionsFromJSON(options)})
  if (!credential) throw new Error('No credential')
  return send('/api/auth/finish',credential.toJSON())
}

export async function mountProfile(api) {
  const session = await fetch('/api/auth/session',{headers})
  if (!session.ok) throw Error('Sign-in unavailable')
  const {authenticated} = await session.json()
  const profile = authenticated ? await fetch(api+'/profile',{headers}) : null
  if (profile && !profile.ok) throw Error('Profile unavailable')
  const user = profile ? await profile.json() : null
  const registered = user && user.registered !== false
  const channel = 'BroadcastChannel' in window ? new BroadcastChannel('orbital-session') : null
  if (channel) channel.onmessage = () => location.reload()
  const refresh = () => { channel?.postMessage('refresh'); location.reload() }
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload() })
  document.body.classList.toggle('quiet',!!user?.reduced)
  const trigger = document.createElement('button')
  trigger.id = 'player'
  trigger.textContent = registered ? user.name : authenticated ? 'Create profile' : 'Join / Sign in'
  document.querySelector('header').append(trigger)
  const dialog = document.createElement('dialog')
  dialog.className = 'profile member'
  dialog.setAttribute('aria-labelledby','profile-title')
  dialog.innerHTML = `<form method="dialog"><button>Close</button></form>
    <small>BBT / ORBITAL</small>
    <h2 id="profile-title">${registered?'Player profile':authenticated?'Choose your name':'Join the floor'}</h2>
    ${authenticated ? `
    <p>${registered?'Your games and wallet travel with your passkey.':'Start with 5,000 fictional bbtUSD. Your display name is public-facing and does not identify your sign-in.'}</p>
    <label>Display name<input id="alias" maxlength="24" autocomplete="off"></label>
    <label><input type="checkbox" id="reduce"> Reduce motion</label>
    <button class="primary" data-op="save">${registered?'Save profile':'Create player'}</button>
    <button data-op="logout">Sign out</button>` : `
    <p>Play 21 games with 5,000 fictional bbtUSD. No purchases, prizes or cash value.</p>
    <button class="primary" data-op="login">Sign in with passkey</button>
    <button data-op="create">Create a passkey</button>
    <p>New here? Save a passkey, then sign in to create your player. Keep it in a synced password manager. A new passkey starts a separate wallet. There is no email reset.</p>`}
    <p role="status"></p>`
  document.body.append(dialog)
  const field = s => dialog.querySelector(s)
  if (authenticated) {
    field('#alias').value = user.name || ''
    field('#reduce').checked = !!user.reduced
  }
  trigger.onclick = () => dialog.showModal()
  if (authenticated && !registered) dialog.showModal()
  const status = field('[role=status]')
  for (const button of dialog.querySelectorAll('[data-op]')) button.onclick = async () => {
    const op = button.dataset.op
    const buttons = dialog.querySelectorAll('button')
    buttons.forEach(b => b.disabled = true)
    status.textContent = 'Working…'
    try {
      if (op === 'create' || op === 'login') {
        const result = await ceremony(op === 'create')
        if (result.needsAssertion) {
          button.hidden = true
          field('[data-op=login]').focus()
          status.textContent = 'Passkey saved. Select Sign in with passkey to verify it.'
          return
        }
        if (!result.signedIn) throw Error('Sign-in incomplete')
      } else if (op === 'logout') {
        await send('/api/auth/logout',{})
        try { sessionStorage.removeItem('bbt.floor.holds.'+user.id) } catch {}
      } else {
        await send(api+'/profile',{owner:user.id,op:registered?'save':'register',
          name:field('#alias').value.trim(),reduced:field('#reduce').checked})
      }
      refresh()
    } catch (err) {
      status.textContent = err.cause === 'unsupported' ? err.message
        : err.status === 429 ? 'Too many requests. Wait a minute and try again.'
        : op === 'save' && err.status === 400 ? 'Use 2–24 letters, numbers, spaces, hyphens or underscores. Start with a letter or number. Guest is reserved.'
        : op === 'logout' ? 'Sign-out was not confirmed. Please try again.'
        : op === 'save' ? 'Reload the page to check your profile.'
        : 'Passkey verification did not finish. Try again with the passkey for this casino.'
    } finally { buttons.forEach(b => b.disabled = false) }
  }
  return registered ? user.id : null
}
