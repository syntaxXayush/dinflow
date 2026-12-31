'use strict'

const lifeView=(()=>{
  const names=['Moments','Journey','Health','Wrapped']
  const symbols=[
    'M5 4h12a2 2 0 0 1 2 2v14H6a2 2 0 0 1-2-2V5zM4 17h15M9 3v11m3-6h4m-4 3h2',
    'M19 10c0 4-7 11-7 11S5 14 5 10a7 7 0 1 1 14 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    'M20 13c4-7-4-13-8-7C7 0-1 7 4 14l8 7 5-4M2 12h6l2-3 3 7 2-4h7',
    'M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6ZM20 2v4m-2-2h4'
  ]
  const symbol=i=>`<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${symbols[i]}"/></svg>`
  function nav(){
    return `<div class="lifeNav" role="group" aria-label="Life tools">${names.map((name,i)=>
      `<button class="lifeLink" data-page="${name}" ${tab===name?'aria-current="page"':''}>${symbol(i)}${name}</button>`).join('')}</div>`
  }
  let chosen,loading,failed,slide=0,pending
  const date=()=>chosen||today()
  const label=key=>fullDate.format(new Date(key+'T12:00:00'))
  function pick(d){
    if(!life.validDate(d)||d>today())return
    chosen=d===today()?undefined:d
    pending=null
    slide=0
    draw()
  }
  function dateBar(){
    const monthly=tab==='Wrapped'
    const key=date(),day=new Date(key+'T12:00:00')
    const step=n=>iso(monthly?new Date(day.getFullYear(),day.getMonth()+n,1,12):activity.daysAgo(day,-n))
    const previous=step(-1),next=step(1)
    const title=monthly?day.toLocaleString('en-IN',{month:'long',year:'numeric'}):label(key)
    return `<div class="lifeDate">
      <button class="tool" aria-label="Previous ${monthly?'month':'day'}" data-pick="${previous}" ${previous<'1900-01-01'?'disabled':''}>${icon(7)}</button>
      <label>${icon(12)}${title}<input type="date" aria-label="Choose a date" id="lifeDate" value="${key}" min="1900-01-01" max="${today()}"></label>
      <button class="tool" aria-label="Next ${monthly?'month':'day'}" data-pick="${next}" ${next>today()?'disabled':''}>${icon(7)}</button></div>`
  }
  function tools(){
    return `<details class="card privateTools"><summary>Life backups & privacy ${icon(7)}</summary>
      <p>Moments, journeys and health imports live in this browser on this device. They stay outside planner backups and cloud sync. Clearing site data can erase them.</p>
      <p>Export periodically. This separate file contains private notes, photos, health totals and coordinates in plain text. Keep it somewhere safe.</p>
      <div class="buttons"><button class="secondary" id="lifeExport">Export Life</button>
      <button class="secondary" id="lifeImport">Restore Life</button>
      <input hidden type="file" accept=".json,application/json" id="lifeFile">
      <button class="textButton removeLife" id="eraseLife">Clear Life data</button></div></details>`
  }
  function render(){
    // An import opened from Today or Move should always start on the current day.
    if(!names.includes(activePage)){chosen=undefined;slide=0}
    if(failed)return nav()+'<p role="alert">Could not open storage. Reopen Dinflow in a regular browser window. Your records have not been overwritten.</p>'
    if(!lifeStore.days){
      loading??=lifeStore.load().catch(()=>{failed=true}).finally(()=>{if(names.includes(tab))draw()})
      return nav()+'<p role="status">Opening this device’s records…</p>'
    }
    const day=lifeStore.day(date())
    return nav()+dateBar()+'<p id="lifeError" hidden role="alert"></p>'+
      ({Moments:memories.view,Journey:lifeMap.view,Health:health,Wrapped:wrapped})[tab](day)+tools()
  }
  function mount(){
    if(tab!=='Journey')lifeMap.stop()
    if(!el('lifeDate'))return
    el('lifeDate').onchange=e=>{
      if(life.validDate(e.target.value)&&e.target.value<=today())pick(e.target.value)
    }
    if(tab==='Journey')lifeMap.mount(date())
    if(tab==='Moments')memories.mount(date())
    if(tab==='Health')mountHealth()
    if(tab==='Wrapped')animateStory()
    el('lifeFile').onchange=async e=>{
      const file=e.target.files[0]
      e.target.value=''
      if(!file)return
      try{
        const text=await file.text()
        const entries=life.readBackup(text)
        if(confirm('Replace all Life data on this device with '+entries.length+' days from the backup?')){
          lifeMap.stop()
          await lifeStore.restore(text)
          reset()
          draw()
          notify('Life restored')
        }
      }catch{error('Could not restore this file. Choose a valid Life backup.')}
    }
  }
  function error(message){
    const box=el('lifeError')
    if(!box)return notify(message)
    box.hidden=false
    box.textContent=message
    box.scrollIntoView({block:'nearest'})
  }
  function reset(){
    memories.clear()
    pending=null
    chosen=undefined
    slide=0
  }
  async function save(day,field,value,message,after){
    try{await lifeStore.change(day,field,value)}
    catch(e){error(e.message);return false}
    after?.()
    draw()
    notify(message)
    return true
  }
  const totals=record=>Object.entries(life.metrics).map(([k,[label]])=>record[k]===undefined?'':
    `<div><small>${label}</small><b>${fmt(record[k])}</b></div>`).join('')
  function health(day){
    const h=day.health
    return `<div class="split lifeSplit"><section class="card">
      <div class="heading"><h2>Health import</h2><span class="tag">On device</span></div>
      <p class="caption">Paste one day from Shortcuts or enter your Apple Health step total. Review it before saving.</p>
      <form id="healthForm"><div class="heading pasteRow"><label for="healthText">Steps or daily JSON</label><button type="button" class="textButton" id="pasteHealth">Paste from Shortcut</button></div><textarea id="healthText" maxlength="8192" required rows="3" placeholder='6500' spellcheck="false" autocapitalize="off"></textarea>
      <div class="buttons"><button class="primary">Preview import</button><button type="button" class="secondary" id="pickHealth">Open file</button></div>
      <input type="file" accept=".json,.txt,application/json,text/plain" hidden id="healthFile"></form>
      <div id="healthPreview" hidden></div>
      <details class="shortcutGuide"><summary>Set up an iPhone Shortcut ${icon(7)}</summary>
      <ol><li>Sync your watch in NoiseFit. In Shortcuts, create “Sync Dinflow”.</li>
      <li>Add <b>Find Health Samples</b>. Choose Steps, Start Date is today, Source is NoiseFit. Leave Limit off.</li>
      <li>Get the Value of each sample with <b>Get Details of Health Samples</b>. Use <b>Calculate Statistics</b> → Sum.</li>
      <li>Copy the result to the clipboard. Paste the digits here for today and compare with NoiseFit. If the list is empty or the total looks wrong, use your daily total from Health instead.</li></ol>
      <p>A watch-only sum can differ from Apple’s combined count. Never add both totals. Dinflow can’t read Health directly.</p>
      <p>For more fields, paste a single object with a local date. Use decimal hours for sleep and a daily average for heart rate.</p>
      <code>{"date":"${day.date}","steps":6500,"sleep":7.5,"bpm":73,"workouts":1,"kcal":280}</code></details></section>
      <aside><section class="card"><h2>Saved totals</h2>
      ${h?`<div class="healthStats">${totals(h)}</div>
        ${h.steps!==undefined?`<button class="textButton" id="applySteps">Copy steps to Move ${icon(7)}</button>
        <small>Move currently has ${fmt(state.steps[day.date]||0)}. Copied steps enter planner backups.</small>`:''}
        <button class="textButton removeLife" id="clearHealth">Delete daily import</button>`:
        '<p class="caption">No import for this date. Saving here keeps the original Move log separate.</p>'}</section>
      <section class="card"><h2>Recent imports</h2>${lifeStore.days.filter(d=>d.health).slice(0,7).map(d=>
        `<button class="row setting" data-pick="${d.date}">${d.date} <b>${d.health.steps===undefined?'View':fmt(d.health.steps)+' steps'} ${icon(7)}</b></button>`).join('')||'<p class="caption">Your latest seven imports will appear here.</p>'}</section></aside></div>`
  }
  function mountHealth(){
    const field=el('healthText')
    const hide=()=>{pending=null;el('healthPreview').hidden=true;el('lifeError').hidden=true}
    field.oninput=hide
    el('healthForm').onsubmit=e=>{
      e.preventDefault()
      hide()
      try{
        pending=life.health(field.value,date(),today())
        const existing=lifeStore.day(pending.date).health||{}
        const box=el('healthPreview')
        box.hidden=false
        box.innerHTML=`<h3>${label(pending.date)}</h3><div class="healthStats">${totals({...existing,...pending.values})}</div>
          <small>Preview after import. Matching fields will be replaced. Move stays unchanged.</small>
          <button id="saveHealth" class="primary">Save totals</button>`
        el('saveHealth').focus()
      }catch(e){error(e.message)}
    }
    const paste=el('pasteHealth')
    paste.hidden=!navigator.clipboard?.readText
    paste.onclick=async()=>{
      hide()
      paste.disabled=true
      try{
        const value=await navigator.clipboard.readText()
        if(!field.isConnected)return
        // Avoid echoing unrelated clipboard contents into the page.
        try{life.health(value,date(),today())}
        catch{return error('Copy a daily step number or one day of JSON first.')}
        field.value=value.trim()
        el('healthForm').requestSubmit()
      }catch{
        if(field.isConnected){
          error('Clipboard access unavailable. Touch and hold the field, then choose Paste.')
          field.focus()
        }
      }finally{paste.disabled=false}
    }
    el('pickHealth').onclick=()=>el('healthFile').click()
    el('healthFile').onchange=async e=>{
      const file=e.target.files[0]
      e.target.value=''
      if(!file)return
      hide()
      if(file.size>8192)return error('Use a small JSON or text file for one day.')
      try{
        const value=await file.text()
        if(!field.isConnected)return
        try{life.health(value,date(),today())}
        catch(e){error(e.message);return}
        field.value=value
        el('healthForm').requestSubmit()
      }catch{error('Could not open the totals file.')}
    }
  }

  function wrapped(day){
    const s=life.wrap(state,lifeStore.days,day.date.slice(0,7),today())
    const name=new Date(day.date+'T12:00:00').toLocaleDateString('en-IN',{month:'long'})
    const parts=[
      ['Your rhythm',s.days,'days with check-ins',s.checks+' little wins across four habits',1],
      ['On the move',s.steps,'steps logged',fmt(s.km)+' km of runs · '+s.Gym+' gym check-ins',2],
      ['In focus',s.minutes,'minutes of practice',s.solves+' problems solved · '+s.Dev+' Dev check-ins',4],
      ['Out & about',s.visits,'places and trips',fmt(s.metres/1000)+' km of recorded routes',2],
      ['Worth keeping',s.memories,'moments saved',s.memories?'Revisit the little details in Moments.':'A single line is enough to start.',3]
    ]
    const [title,total,unit,detail,suit]=parts[slide]
    return `<div class="split lifeSplit">
      <section class="card reel reel${slide}" aria-label="Monthly story">
      <div class="storySteps">${parts.map(([t],i)=>`<button aria-label="${t}" aria-pressed="${i===slide}" data-slide="${i}"></button>`).join('')}</div>
      <div id="story" aria-live="polite"><span>DINFLOW / ${name.toUpperCase()}</span>
      ${poseArt(suit)}<h2>${title}</h2><strong>${fmt(total)}</strong><b>${unit}</b><p>${detail}</p></div>
      <div class="heading"><button class="tool" data-slide="${slide-1}" aria-label="Previous story" ${!slide?'disabled':''}>${icon(7)}</button>
      <span>${slide+1} / ${parts.length}</span><button class="primary" data-slide="${(slide+1)%5}">${slide===4?'Replay':'Next'} ${icon(7)}</button></div></section>
      <aside><section class="card"><h2>${name} in numbers</h2>
      <div class="healthStats">${[['Gym days',s.Gym],['Move days',s.Move],['Food days',s.Food],['Dev days',s.Dev],['Steps',s.steps],['Memories',s.memories]].map(([k,n])=>`<div><small>${k}</small><b>${fmt(n)}</b></div>`).join('')}</div>
      <small>Each day uses imported steps if available, otherwise Move. Route distance excludes manual pins.</small></section>
      <section class="card pipNote"><img src="./pip.webp" alt=""><div><h3>Pip’s pick</h3><p>${s.days===0?'Start with one check-in on Today.':s.memories===0?'Keep one line about a day you want to remember.':s.visits===0?'Save a favourite place to remember this month by.':'Open your Memory Wall and revisit your favourite day.'}</p></div></section></aside>
      </div>`
  }
  function animateStory(){
    motion.play(el('story'),[{opacity:.3,transform:'translateY(12px)'},{opacity:1,transform:'none'}],370)
    motion.play(el('story').querySelector('.pose'),[{transform:'scale(.75) rotate(-7deg)'},{transform:'scale(1.05)'},{transform:'none'}],530)
  }
  document.addEventListener('click',async e=>{
    const b=e.target.closest('button')
    if(!b)return
    if(b.dataset.pick){pick(b.dataset.pick);return}
    if(b.dataset.slide!==undefined){
      slide=+b.dataset.slide
      draw()
      return
    }
    if(!lifeStore.days)return
    if(b.id==='lifeExport'){
      const url=URL.createObjectURL(new Blob([lifeStore.backup()],{type:'application/json'}))
      const link=document.createElement('a')
      link.href=url
      link.download='dinflow-life-'+today()+'.json'
      link.click()
      setTimeout(()=>URL.revokeObjectURL(url),30000)
    }
    if(b.id==='lifeImport')el('lifeFile').click()
    if(b.id==='eraseLife'&&confirm('Permanently delete all moments, routes and imported health totals? Planner entries stay.')){
      lifeMap.stop()
      try{await lifeStore.restore('{"format":"dinflow-life-1","days":[]}')
        reset();draw();notify('Life data cleared')
      }catch(e){error(e.message)}
    }
    if(b.id==='saveHealth'&&pending){
      const {date:key,values}=pending
      b.disabled=true
      if(!await save(key,'health',{...lifeStore.day(key).health,...values},'Health totals saved',()=>{
        chosen=key===today()?undefined:key
        pending=null
      }))b.disabled=false
    }
    if(b.id==='clearHealth'&&confirm('Delete this import? Any copy in Move will stay.'))await save(date(),'health',undefined,'Import removed')
    if(b.id==='applySteps'){
      const key=date(),steps=lifeStore.day(key).health.steps
      if(confirm('Replace Move steps for '+key+' with '+steps+'? This copies the total into planner backups.')&&
        commit({...state,steps:{...state.steps,[key]:steps}}))notify('Steps copied to Move')
    }
  })
  return {render,nav,mount,error,save,label,pick}
})()
