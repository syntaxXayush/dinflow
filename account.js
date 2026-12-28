'use strict'

// Hosted builds explicitly opt in. Pages never probes for a server.
const hosted=!!document.querySelector('meta[name="dinflow-server"]')
async function api(path,body){
  const response=await fetch('/api/'+path,{
    method:body?'POST':'GET',cache:'no-store',credentials:'same-origin',
    ...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{}),
    signal:AbortSignal.timeout(18000)
  })
  if(response.status===409)throw Error('Account or backups changed. Reopen Sync & backups and check the current versions.')
  if(response.status===413)throw Error('Backup exceeds the 2 MiB upload limit. Export a local copy in Profile.')
  if(response.status===429)throw Error('Daily AI limit reached. Try after midnight UTC.')
  if(response.status===401)throw Error('Sign in again to continue.')
  if(!response.ok)throw Error('Service unavailable. Please try later.')
  return response.json()
}
async function accountStatus(){
  const node=el('account')
  if(!node)return
  if(!hosted){
    node.innerHTML='<small>This installation saves locally. Use Backups to move data between devices.</small>'
    return
  }
  node.textContent='Checking account…'
  try{
    const info=await api('account')
    node.innerHTML=info.login?`<p>Signed in as <b>${safe(info.login)}</b></p>
      <button id="sync" class="textButton">Sync & backups ${icon(7)}</button>
      <button id="logout" class="textButton">Sign out</button>`:
      '<a href="/api/login" class="textButton">Sign in with GitHub</a><small>Optional. Your planner stays local until you upload a copy.</small>'
  }catch{
    node.innerHTML='<small>Offline or server unavailable. Your local planner still works.</small><button id="retryAccount" class="textButton">Retry</button>'
  }
}
async function syncSheet(){
  showSheet('Sync & backups','<p>Loading versions…</p>')
  const host=el('inside')
  try{
    const {versions,login}=await api('versions')
    if(!el('sheet').open || el('sheetTitle').textContent!=='Sync & backups')return
    host.innerHTML=`<p>Signed in as <b>${safe(login)}</b>. Sync manually between devices. Upload shares your entire planner, including financial data and notes, with this server. It retains the last five versions.</p>
      <button class="primary" id="upload" ${store?.damaged?'disabled':''}>Upload this device</button>
      <button class="textButton" id="refreshVersions">Refresh versions</button>
      ${versions.map(v=>`<button class="row setting" data-version="${v.version}">v${v.version} · ${new Date(v.saved).toLocaleString()} ${icon(7)}</button>`).join('')||'<small>No uploads yet.</small>'}
      <small>Select a version to replace local data. Export a local copy first if needed.</small>
      ${versions.length?'<button class="textButton" id="deleteCloud">Delete server backups</button>':''}`
    const expected=versions[0]?.version||0
    host.querySelector('#refreshVersions').onclick=syncSheet
    async function action(button,path,params){
      button.disabled=true
      try{
        const data=await api(path,{expected,login,...params})
        if(!button.isConnected || !el('sheet').open)return
        if(path==='restore'){
          const parsed=plannerData.parse(JSON.stringify(data.snapshot))
          if(!confirm('Replace this device’s planner with version '+params.version+'?'))return
          if(commit(parsed,true,true)){
            undoAction=null
            ingredients=''
            el('sheet').close()
            notify('Version restored')
          }else throw Error(el('notice').textContent)
        }else await syncSheet()
      }catch(e){if(button.isConnected)syncError(e)}
      finally{button.disabled=false}
    }
    el('upload').onclick=e=>{
      if(confirm('Upload the complete planner to '+login+'?'))action(e.currentTarget,'upload',{snapshot:state})
    }
    if(el('deleteCloud'))el('deleteCloud').onclick=e=>{
      if(confirm('Delete all server backups for '+login+'?'))action(e.currentTarget,'erase',{})
    }
    host.querySelectorAll('[data-version]').forEach(btn=>{
      btn.onclick=()=>action(btn,'restore',{version:+btn.dataset.version})
    })
  }catch(e){syncError(e)}
}
function syncError(e){
  el('sheetError').hidden=false
  el('sheetError').textContent=e.message
}
function aiOption(){
  if(!hosted)return ''
  return `<div id="aiPanel"><small>Optional AI suggestions require a connected account in Profile.</small></div>`
}
async function prepareAI(){
  const panel=el('aiPanel')
  if(!panel)return
  try{
    const info=await api('account')
    if(!info.ai || !info.login){panel.textContent=info.login?'AI is disabled on this server.':'Sign in through Profile for optional AI suggestions.';return}
    panel.innerHTML='<button class="textButton" id="askAI">Ask Pip for an AI suggestion</button><small>Shares only your unfinished habit names and weekly check-in count with OpenAI through this server.</small><p role="status"></p>'
    const btn=panel.querySelector('button'),text=panel.querySelector('p')
    btn.onclick=async()=>{
      btn.disabled=true
      text.textContent='Thinking…'
      try{
        const result=await api('suggest',{login:info.login,pending:coach.next(state).pending,weekly:coach.report(state).weekly})
        text.textContent=result.text
      }catch(e){
        const message=e.name==='Error'?e.message:'AI is unavailable.'
        text.textContent=message+' Your daily guide still works offline.'
      }
      finally{btn.disabled=false}
    }
  }catch{panel.textContent='AI suggestions are offline.'}
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.id==='sync')syncSheet()
  if(b.id==='retryAccount')accountStatus()
  if(b.id==='logout'){
    try{
      await api('logout',{})
      accountStatus()
      notify('Signed out. Local records remain on this device.')
    }catch{notify('Sign out failed. Reconnect and try again.')}
  }
})
