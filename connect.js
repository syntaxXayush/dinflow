'use strict'

// Device preferences stay out of shared planner backups.
function preference(key,value){
  try{
    if(value===undefined)return localStorage.getItem('dinflow-'+key)
    if(!value)localStorage.removeItem('dinflow-'+key)
    else localStorage.setItem('dinflow-'+key,value)
    return true
  }catch{return null}
}
function walkSheet(){
  showSheet('Count a walk',`<div class="ribbon"><div><small>Estimated steps</small><strong id="walkCount">0</strong></div>${poseArt(2)}</div>
    <p id="walkStatus" role="status">Keep this screen open and carry your phone. Motion stays on this device. Shaking the phone can affect the estimate.</p>
    <div class="buttons"><button class="primary" id="startWalk">Start</button>
      <button class="secondary" id="saveWalk" disabled>Add to steps</button></div>
    <small>Closing this sheet discards this walk. Add only steps you haven’t logged.</small>`)
  const {DeviceMotionEvent:sensor}=window
  const start=el('startWalk'), add=el('saveWalk'), status=el('walkStatus')
  const measure=coach.counter(), day=today()
  let count=0,running=false,timeout,received=false
  function sample({accelerationIncludingGravity:a}){
    if(!running || !a || ![a.x,a.y,a.z].every(Number.isFinite))return
    received=true
    count=measure(Math.hypot(a.x,a.y,a.z),performance.now())
    el('walkCount').textContent=fmt(count)
  }
  function pause(){
    running=false
    clearTimeout(timeout)
    window.removeEventListener('devicemotion',sample)
    start.textContent='Resume'
    status.textContent='Paused. Adjust the total in Move if needed.'
    add.disabled=!count
  }
  function visibility(){if(document.hidden && running)pause()}
  document.addEventListener('visibilitychange',visibility)
  el('sheet').addEventListener('close',()=>{
    pause()
    document.removeEventListener('visibilitychange',visibility)
  },{once:true})
  start.onclick=async()=>{
    if(running)return pause()
    start.disabled=true
    try{
      if(!sensor || (sensor.requestPermission && await sensor.requestPermission()!=='granted'))throw Error()
      if(!el('sheet').open || !start.isConnected || document.hidden)return
      received=false
      running=true
      start.textContent='Pause'
      status.textContent='Counting while the screen is open. Pause to save.'
      add.disabled=true
      window.addEventListener('devicemotion',sample)
      timeout=setTimeout(()=>{
        if(!received){pause();status.textContent='No motion data. Check device permissions or enter steps manually.'}
      },4500)
    }catch{status.textContent='Motion unavailable. Allow access on a supported phone or enter steps manually.'}
    finally{start.disabled=false}
  }
  add.onclick=()=>{
    const total=(state.steps[day]||0)+count
    if(total>10000000){status.textContent='Step limit reached.';return}
    if(commit({...state,steps:{...state.steps,[day]:total}})){
      el('sheet').close()
      notify(fmt(count)+' steps added')
    }else status.textContent=el('notice').textContent
  }
}

function calendarReminder(time){
  const now=new Date()
  const [h,m]=time.split(':').map(Number)
  const when=new Date(now.getFullYear(),now.getMonth(),now.getDate(),h,m)
  if(when<=now)when.setDate(when.getDate()+1)
  const stamp=now.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Dinflow//Daily//EN','BEGIN:VEVENT',
    'UID:daily-'+stamp+'@dinflow','DTSTAMP:'+stamp,
    'DTSTART:'+iso(when).replaceAll('-','')+'T'+time.replace(':','')+'00','DURATION:PT5M',
    'RRULE:FREQ=DAILY','SUMMARY:Check in with Pip','URL:'+location.origin+location.pathname,
    'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0M','DESCRIPTION:Open Dinflow',
    'END:VALARM','END:VEVENT','END:VCALENDAR','']
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'}))
  a.download='dinflow-daily.ics'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function reminderSheet(){
  const time=preference('reminder')
  showSheet('Daily reminder',`<label class="field">Local time<input type="time" id="reminderTime" required value="${safe(time||'19:00')}"></label>
    <p class="caption">Get one reminder while Dinflow is open if you have unfinished habits. Browser alerts need permission.</p>
    <div class="buttons"><button class="primary" id="enableReminder">Enable reminder</button>
    <button class="secondary" id="disableReminder" ${time?'':'disabled'}>Turn off</button></div>
    <p id="reminderStatus" role="status"></p>
    <h3>When Dinflow is closed</h3>
    <p class="caption">Import a daily event into your calendar. Manage or remove it there. Import once to avoid duplicates.</p>
    <button class="textButton" id="calendarFile">Download calendar event ${icon(15)}</button>`)
  const field=el('reminderTime'), result=el('reminderStatus')
  const disable=el('disableReminder')
  result.textContent=time?'Enabled for '+time:'Off'
  el('enableReminder').onclick=async()=>{
    if(!field.reportValidity())return
    if(!preference('reminder',field.value)){result.textContent='Could not save reminder.';return}
    disable.disabled=false
    result.textContent='In-app reminder enabled for '+field.value
    try{
      if('Notification' in window && 'serviceWorker' in navigator && await Notification.requestPermission()==='granted' && !disable.disabled){
        result.textContent='Browser reminder enabled for '+field.value
      }
    }catch{/* The in-app alert still works. */}
  }
  disable.onclick=()=>{
    if(preference('reminder','')){result.textContent='Off';disable.disabled=true}
  }
  el('calendarFile').onclick=()=>{if(field.reportValidity())calendarReminder(field.value)}
}
async function checkReminder(){
  const time=preference('reminder'), now=new Date()
  if(!time || now.toTimeString().slice(0,5)<time || preference('reminded')===today() ||
    !coach.next(state).habit || !preference('reminded',today()))return
  if('Notification' in window && Notification.permission==='granted'){
    try{
      const sw=await navigator.serviceWorker.getRegistration()
      if(sw)return await sw.showNotification('Dinflow',{body:'Pip has your daily plan ready.',icon:'./icon-192.png',tag:'dinflow-daily'})
    }catch{/* Fall back to an in-app alert. */}
  }
  if(!document.hidden && !undoAction)notify('Pip has your daily plan ready.')
  else preference('reminded','')
}
setInterval(checkReminder,30000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkReminder()})

let latestEvents,loadingEvents
function developerTools(){
  const solved=state.solves?.[today()]||[]
  return `<section class="card"><h2>LeetCode</h2>
    <form id="solveForm"><label class="field">Solved today<input name="problem" maxlength="100" required placeholder="1. Two Sum"></label>
      <button class="secondary">Log solve ${icon(13)}</button></form>
    ${solved.map((name,i)=>`<div class="row">${safe(name)}<button data-unsolve="${i}" class="tool" aria-label="Remove solve">${icon(14)}</button></div>`).join('')}
    <p class="caption">Your Dev tick is separate. Log exact problems here, even when your code lives in GitHub.</p>
    <details><summary>Earlier solves ${icon(7)}</summary>
      ${Object.entries(state.solves||{}).filter(([k,v])=>k!==today()&&v.length).sort().reverse().slice(0,10).map(([k,v])=>`<p>${k} · ${safe(v.join(', '))}</p>`).join('')||'<small>No earlier solves.</small>'}
    </details></section>
    <section class="card"><div class="heading"><h2>GitHub activity</h2><button class="textButton" id="linkGit">Settings</button></div>
    <div id="eventList" aria-live="polite"></div></section>`
}
function githubSheet(){
  showSheet('Public GitHub activity',`<p>Show public pushes, pull requests and reviews on Dev. Dinflow requests up to 100 recent events from GitHub on this device. Events may be delayed.</p>
    <form id="githubForm">
      <label class="field">GitHub username<input required maxlength="39" name="user" value="${safe(preference('github')||'')}" placeholder="octocat"></label>
      <label class="field">LeetCode repository (optional)<input name="repo" maxlength="100" placeholder="my-solutions" value="${safe(preference('solutions')||'')}"></label>
      <small>Already saving solutions on GitHub? Tag pushes to that repository here. A push can contain multiple or zero solves.</small>
      <button class="primary">Show public activity</button></form>
    <button class="textButton" id="unlinkGit">Disconnect</button>`)
  el('githubForm').onsubmit=e=>{
    e.preventDefault()
    const data=new FormData(e.target),user=data.get('user').trim(),repo=data.get('repo').trim()
    if(!/^[\w-]{1,39}$/.test(user)||!/^[\w.-]{0,100}$/.test(repo)){
      el('sheetError').hidden=false
      el('sheetError').textContent='Use just the username and repository name.'
      return
    }
    if(!preference('github',user) || !preference('solutions',repo)){
      el('sheetError').hidden=false
      el('sheetError').textContent='Could not save settings on this device.'
      return
    }
    el('sheet').close()
    refreshEvents(true)
  }
  el('unlinkGit').onclick=()=>{
    preference('github','')
    preference('solutions','')
    latestEvents=loadingEvents=null
    el('sheet').close()
    refreshEvents()
  }
}
async function refreshEvents(force=false){
  const list=el('eventList')
  if(!list)return
  const user=preference('github'),repo=preference('solutions')
  if(!user){
    list.innerHTML='<p class="caption">See recent public activity alongside your practice log.</p><button class="textButton" id="connectGit">Connect GitHub</button>'
    return
  }
  list.textContent='Checking public activity…'
  try{
    if(force || latestEvents?.user!==user || Date.now()-latestEvents.time>900000){
      if(loadingEvents?.user!==user || force){
        loadingEvents={user,promise:fetch('https://api.github.com/users/'+encodeURIComponent(user)+'/events/public?per_page=100',
          {credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)}).then(async r=>{
            if(!r.ok)throw Error()
            return r.json()
          })}
      }
      const pending=loadingEvents
      const rows=await pending.promise
      if(preference('github')!==user || pending!==loadingEvents)return
      latestEvents={user,time:Date.now(),rows}
      loadingEvents=null
    }
    const days=coach.events(latestEvents.rows,user,repo)
    list.innerHTML=`<p class="caption">${safe(user)} · Recent public events may be delayed. Tap a day to review its Dev check-in.</p>
      ${days.slice(0,7).map(d=>`<button class="row setting" data-day="${d.key}">
        ${shortDate.format(new Date(d.key+'T12:00:00'))}<span>${d.count} event${d.count===1?'':'s'}${d.linked?' · '+d.linked+' solution push'+(d.linked===1?'':'es'):''}</span>${icon(7)}</button>`).join('')||'<small>No matching activity in the latest events.</small>'}
      <button class="textButton" id="refreshGit">Refresh</button>`
  }catch{
    if(user!==preference('github'))return
    loadingEvents=null
    list.innerHTML='<p class="caption">Couldn’t load events. Check your username or try later.</p><button class="textButton" id="refreshGit">Retry</button>'
  }
}
function saveSolves(items){
  const draft=new FormData(el('practice'))
  commit({...state,solves:{...state.solves,[today()]:items}})
  for(const [key,value] of draft)el('practice').elements[key].value=value
}
document.addEventListener('submit',e=>{
  if(e.target.id!=='solveForm')return
  e.preventDefault()
  const name=e.target.elements.problem.value.trim()
  const items=state.solves?.[today()]||[]
  if(!name || items.includes(name)||items.length>=100)return notify('Enter a new problem. Limit 100 per day.')
  saveSolves([...items,name])
})
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.id==='walk')walkSheet()
  if(['linkGit','connectGit'].includes(b.id))githubSheet()
  if(b.id==='refreshGit')refreshEvents(true)
  if(b.dataset.unsolve!==undefined)saveSolves(state.solves[today()].filter((_,i)=>i!==+b.dataset.unsolve))
})
