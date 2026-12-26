export async function mountProfile(api,headers,hosted){
 const endpoint=api+'/profile'
 const response=await fetch(endpoint,{headers})
 if(!response.ok) throw Error('Player profiles unavailable')
 const user=await response.json()
 const guest=hosted?user.registered===false:user.id==='demo'
 document.body.classList.toggle('quiet',!!user.reduced)
 const trigger=document.createElement('button')
 trigger.id='player'
 trigger.textContent=guest?(hosted?'Join Casino':'Join / Sign in'):user.name
 document.querySelector('header').append(trigger)
 const dialog=document.createElement('dialog')
 dialog.setAttribute('aria-labelledby','profile-title')
 dialog.className='profile'
 dialog.innerHTML=`<form method="dialog"><button>Close</button></form>
 <h2 id="profile-title">${hosted?'BBT player':'Local player'}</h2>
 <p>${hosted?'Private staging · Access sign-in':'Practice on this computer'} · Fictional credits only</p>
 <label>Display name<input id="alias" maxlength="24" autocomplete="off"></label>
 <label><input type="checkbox" id="reduce"> Reduce motion</label>
 <button data-op="${guest?'register':'save'}">${guest?'Create player':'Save profile'}</button>
 ${hosted?'<a href="/cdn-cgi/access/logout">Sign out of Access</a>':guest?'<hr><label>Private player key<input type="password" id="secret" autocomplete="off"></label><button data-op="login">Sign in</button>':'<button data-op="logout">Sign out</button>'}
 <p role="status"></p>`
 document.body.append(dialog)
 const field=s=>dialog.querySelector(s)
 field('#alias').value=guest?'':user.name
 field('#reduce').checked=!!user.reduced
 trigger.onclick=()=>dialog.showModal()
 dialog.onclose=()=>{if(field('#secret')) field('#secret').value=''}
 for(const button of dialog.querySelectorAll('[data-op]')) button.onclick=async()=>{
  const op=button.dataset.op
  const status=field('p[role]')
  const buttons=dialog.querySelectorAll('button')
  buttons.forEach(b=>b.disabled=true)
  try{
   const res=await fetch(endpoint,{method:'POST',headers,body:JSON.stringify({
    owner:user.id,op,name:field('#alias').value,reduced:field('#reduce').checked,key:field('#secret')?.value.trim()
   })})
   if(!res.ok){
    status.textContent=res.status===409?'Session changed. Reload this page.':op==='login'?'Key not recognized.':'Use 2–24 letters, numbers, spaces, hyphens or underscores. Start with a letter or number. Guest is reserved.'
    return
   }
   const {key}=await res.json()
   if(!key) return location.reload()
   dialog.innerHTML='<h2 id="profile-title">Save your private key</h2><p>This key signs you in on this practice database. Save it privately now. It cannot be shown again.</p><input aria-label="New player key" readonly><button>Continue to floor</button>'
   field('input').value=key
   field('input').select()
   dialog.onclose=()=>location.reload()
   field('button').onclick=()=>dialog.close()
  }catch{status.textContent='Connection lost. Reload to check your profile.'}
  finally{buttons.forEach(b=>b.disabled=false)}
 }
 return user.id
}
