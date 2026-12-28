'use strict';
const KEY='dinflow-v1',nameDays=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],plan=['Push · Chest, shoulder, triceps','Pull · Back, biceps','Legs · Quads, glutes, calves','Push · Chest, shoulder, triceps','Pull · Back, biceps','Legs · Quads, glutes, calves','Recovery and mobility'],taskNames={Gym:'Gym completed',Move:'Steps / run goal completed',Food:'Healthy meals completed',Dev:'LeetCode or GitHub completed'},exercise={Push:['Bench press · 3 × 6–10','Overhead press · 3 × 8–12','Incline dumbbell press · 3 × 8–12','Lateral raise · 3 × 12–15','Triceps pushdown · 3 × 10–15'],Pull:['Lat pulldown · 3 × 8–12','Seated row · 3 × 8–12','Face pull · 3 × 12–15','Biceps curl · 3 × 10–15'],Legs:['Squat or leg press · 3 × 8–12','Romanian deadlift · 3 × 8–12','Lunge · 3 × 10 per side','Leg curl · 3 × 10–15','Calf raise · 3 × 12–20']};
const recipes=[{n:'Egg bhurji and roti',d:'Non-vegetarian',p:25,i:['eggs','onion','tomato'],how:'Sauté onion and tomato with spices. Add beaten eggs and stir over medium heat until fully cooked. Serve with roti.'},{n:'Chicken rice bowl',d:'Non-vegetarian',p:40,i:['chicken','rice','curd'],how:'Marinate chicken with curd, salt and spices. Cook chicken thoroughly to an internal temperature of 74°C. Serve with rice and vegetables.'},{n:'Fish curry',d:'Non-vegetarian',p:32,i:['fish','tomato','rice'],how:'Sauté onion, ginger, tomato and spices. Add water and fish, simmer until cooked through and serve with rice.'},{n:'Paneer bhurji',d:'Vegetarian',p:27,i:['paneer','tomato','onion'],how:'Sauté onion, tomato and spices. Crumble paneer in and cook for 4 to 5 minutes. Serve with roti.'},{n:'Soya chunk pulao',d:'Vegetarian',p:28,i:['soya','rice','peas'],how:'Boil and squeeze soya chunks. Cook with spices, vegetables and rice until tender.'},{n:'Moong dal chilla with curd',d:'Vegetarian',p:24,i:['moong','curd','onion'],how:'Soak moong dal, blend with ginger and spices, mix in onion and make thin pancakes on a hot pan. Serve with curd.'}];
const blank={profile:{name:'',age:23,weight:70,height:175,goal:'Lean muscle',diet:'Non-vegetarian',income:0,stepsGoal:5000},checks:{},steps:{},runs:{},expenses:[]};
let tab = 'Today'
let store, paused = false
const el = id => document.getElementById(id)
function notice(message=''){
  el('notice').hidden = !message
  el('notice').textContent = message
  el('mode').textContent = message ? 'Check storage' : 'On this device'
}
try {
  store = plannerData.open(localStorage,KEY,blank)
  if(store.damaged) notice('Saved data could not be read. Export the original file or import a backup in Profile.')
  paused = localStorage.getItem('dinflow-still')==='yes'
} catch {
  notice('Browser storage is unavailable. Changes cannot be saved.')
}
let state = store?.value ?? structuredClone(blank)
const {iso} = activity
function today(){return iso(new Date())}
function save(next,restore=false){
  if(!store) throw Error('Browser storage is unavailable.')
  store.commit(next,restore)
  state = store.value
  notice()
}
function saveError(error){
  return error.name==='Error' ? error.message : 'Could not save. Check your browser storage and try again.'
}
function commit(next,refresh=true,restore=false){
  try { save(next,restore) }
  catch(error){ notice(saveError(error)); draw(); return false }
  if(refresh) draw()
  return true
}
function safe(x){return String(x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
const fmt = n=>Number(n).toLocaleString('en-IN',{maximumFractionDigits:2})
const money = n=>(n<0?'−':'')+'₹'+fmt(Math.abs(n))
function done(k,d=today()){return !!state.checks[d+'-'+k]}
function hist(habit){
  const now = new Date()
  let out = '<div class="heat">'
  for(let i=activity.weeks*7-1; i>=0; i--){
    const key = iso(activity.daysAgo(now,i))
    out += `<span title="${key}" class="cell ${done(habit,key)?'on':''}"></span>`
  }
  const streak = activity.streak(state.checks,habit,now)
  return out+`</div><p class="caption">${streak}-day current streak · 14-week activity chart</p>`
}
const pages = ['Today','Gym','Move','Food','Dev','Money','Profile']
const hues = ['#ffacd9','#ff9a69','#7bdafa','#ffda7e','#c5a6ff','#74efbf','#ffadce']
const labels = ['','Training','Movement','Kitchen','Code practice','Monthly budget','Your profile']
const icons = [
 'M3 10 12 3l9 7v10h-6v-7H9v7H3Z',
 'M2 10v4m3-7v10m3-12v14m8-14v14m3-12v10m3-7v4M8 12h8',
 'M16 4a1.6 1.6 0 1 1-3.2 0 1.6 1.6 0 0 1 3.2 0M5 10l3-3 5 1 3 4h4M13 8l-3 6 5 3-1 5M9 16l-2 4H3',
 'M3 11h18q-1 9-9 9t-9-9m4-3q-3-3 0-5m5 5q-3-3 0-5m5 5q-3-3 0-5',
 'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
 'M21 9H5C1 9 2 5 5 5l13-2v5M3 7v11q0 2 2 2h16V9m0 4h-6v3h6',
 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21q0-8 8-8t8 8Z',
 'M9 6l6 6-6 6','M8 5v14m8-14v14','M6 4v16l13-8Z',
 'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',
 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 'M3 6h18v15H3zM7 3v6m10-6v6M3 11h18',
 'M12 5v14M5 12h14',
 'M6 6l12 12M18 6 6 18',
 'M6 18 18 6M6 6h12v12',
 'M5 5h14v14H5zM9 9h6v6H9z'
]
const icon = i => `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[i]}"/></svg>`
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const motion = createMotion(reduced,paused,document.documentElement,el('motion'))
let activePage, pose, previousCount, resetTip, lastDay=today()

let weekOffset=0, chartsOpen=false, ingredients='', toastTimer, undoAction
const shortDate = new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short'})
const fullDate = new Intl.DateTimeFormat('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})

function notify(text,undo){
  clearTimeout(toastTimer)
  el('toastText').textContent=text
  el('toast').hidden=false
  el('undo').hidden=!undo
  undoAction=undo
  toastTimer=setTimeout(()=>{el('toast').hidden=true;undoAction=null},undo?8000:2700)
}
el('undo').onclick=()=>{el('toast').hidden=true;undoAction?.();undoAction=null}
function go(name){
  if(!pages.includes(name)) return
  if(name==='Today') weekOffset=0
  if(name!==tab) history.pushState(null,'','#'+name.toLowerCase())
  tab=name
  draw()
  window.scrollTo(0,0)
}
function route(){
  tab=pages.find(p=>p.toLowerCase()===location.hash.slice(1))||'Today'
  for(const sheet of document.querySelectorAll('dialog[open]'))sheet.close()
  draw()
}
window.addEventListener('hashchange',route)
function setTheme(dark){
  document.documentElement.dataset.theme=dark?'dark':'light'
  document.querySelector('[name="theme-color"]').content=dark?'#161621':'#f8f8fc'
  el('theme').innerHTML=icon(dark?11:10)
  el('theme').setAttribute('aria-label',dark?'Use light theme':'Use dark theme')
}
let theme
try {theme=localStorage.getItem('dinflow-theme')} catch {}
setTheme(theme==='dark')
el('theme').onclick=()=>{
  setTheme(document.documentElement.dataset.theme!=='dark')
  try { localStorage.setItem('dinflow-theme',document.documentElement.dataset.theme) } catch {}
}

function changeWeek(delta){
  weekOffset=Math.max(0,Math.min(activity.weeks-1,weekOffset+delta))
  el('week').innerHTML=weekView()
  motion.play(el('week').querySelector('.weekGrid'),[{opacity:.5,transform:`translateX(${-delta*15}px)`},{opacity:1,transform:'none'}],240)
  const button=el(delta>0?'older':'newer')
  ;(button.disabled?el(delta>0?'newer':'older'):button).focus({preventScroll:true})
}
el('cancelDay').onclick=()=>el('editor').close()
function editEntry(key){
  const form = el('entry')
  const date = new Date(key+'T12:00:00')
  form.dataset.day = key
  el('editDate').textContent = fullDate.format(date)
  el('editError').hidden = true
  el('dayChecks').innerHTML = activity.habits.map((habit,i)=>{
    const label = habit==='Gym' && date.getDay()===0 ? 'Gym · Recovery' : habit
    return `<label class="row" style="--hue:${hues[i+1]}">
      <span>${icon(i+1)}${label}</span>
      <input type="checkbox" name="habit" value="${habit}" ${done(habit,key)?'checked':''}>
    </label>`
  }).join('')
  form.elements.steps.value = state.steps[key] ?? 0
  form.elements.km.value = state.runs[key] ?? 0
  el('editor').showModal()
  motion.play(el('editor'),[{opacity:.5,transform:'translateY(15px) scale(.97)'},{opacity:1,transform:'none'}],240)
}

el('entry').onsubmit = event => {
  event.preventDefault()
  const data = new FormData(event.target)
  const key = event.target.dataset.day
  try {
    const next = activity.editDay(state,key,data.getAll('habit'),Number(data.get('steps')),Number(data.get('km')))
    save(next)
  } catch(error) {
    el('editError').textContent = error instanceof RangeError ? error.message : saveError(error)
    el('editError').hidden = false
    return
  }
  el('editor').close()
  draw()
  notify("Day saved")
  document.querySelector(`[data-day="${key}"]`)?.focus({preventScroll:true})
}

function paint(h,count,idx){
  const i=pages.indexOf(tab), changed=activePage!==tab
  const complete=count===4
  if(changed && !undoAction){
    clearTimeout(toastTimer)
    el('toast').hidden=true
  }
  scene(i,count,complete)
  document.title=(i?labels[i]:'Today')+' · Dinflow'
  document.body.dataset.page=tab
  if(!activePage){
    const navButton=(name,j)=>`<button data-page="${name}" aria-label="${name}" class="link link${j}" title="${name}">${icon(j)}<span>${name}</span></button>`
    el('tabs').innerHTML=`<div class="dock">${pages.slice(0,5).map(navButton).join('')}</div>${navButton('Money',5)}${navButton('Profile',6)}`
  }
  if(changed){
    el('tabs').querySelectorAll('button').forEach(button=>{
      if(button.dataset.page===tab)button.setAttribute('aria-current','page')
      else button.removeAttribute('aria-current')
    })
  }
  const name=state.profile.name.trim().split(/\s+/)[0]
  const greeting=planner.greeting(new Date().getHours())+(name?', '+name:'')+'!'
  el('title').textContent=labels[i]||greeting
  el('date').innerHTML=icon(12)+new Date().toLocaleDateString('en-IN',{weekday:'long',month:'short',day:'numeric'})
  const hints=[complete?'All four done. Nice work!':!el('guide').hidden?'Up next · '+suggestion().habit:'Four goals for today',plan[idx],fmt(state.profile.stepsGoal)+' steps a day',state.profile.diet+' recipes','LeetCode, GitHub or your own project',money(state.profile.income)+' take-home pay','Goals, appearance and backups']
  clearTimeout(resetTip)
  el('hint').textContent=hints[i]
  el('pip').onclick=()=>{
    const tips=['Missed a day? Select it in Weekly review.','Tick for recovery on Sunday, too.','Change your goal in Profile.','Separate ingredients with commas.','Save a note for your next session.','Add your commute as a daily cost.','Export a backup before switching devices.']
    el('hint').textContent=complete&&!i?'Pip gives you a gold star!':tips[i]
    clearTimeout(resetTip)
    resetTip=setTimeout(()=>el('hint').textContent=hints[i],3500)
    motion.cheer(complete&&!i)
    reactPip(0)
  }
  const controls='input,button,select,summary,textarea'
  const focusId=document.activeElement?.id
  const focusIndex=Array.from(el('view').querySelectorAll(controls)).indexOf(document.activeElement)
  el('view').innerHTML=h
  if(tab==='Dev')session(today())
  if(tab==='Gym')tickTimer()
  if(tab==='Dev')refreshEvents()
  if(tab==='Profile')accountStatus()
  if(!changed && focusIndex>=0){
    const replacement=focusId && el(focusId) || el('view').querySelectorAll(controls)[focusIndex]
    replacement?.focus({preventScroll:true})
  }
  if(changed) motion.enter()
  if(count>previousCount && !changed){
    motion.cheer(complete)
    if(count-previousCount===1 || count===4)reactPip(count)
  }
  activePage=tab
  previousCount=count
}

function draw(){
  const idx=dayIndex()
  const count=activity.habits.filter(k=>done(k)).length
  paint(screens[tab](idx),count,idx)
}

function refreshDate(){
  if(document.hidden || lastDay===today())return
  lastDay=today()
  weekOffset=0
  previousCount=undefined
  draw()
}
document.addEventListener('visibilitychange',refreshDate)
window.addEventListener('pageshow',refreshDate)
setInterval(refreshDate,30000)

function updateSettings(){
  if(tab==='Profile')draw()
}
el('theme').addEventListener('click',updateSettings)
el('motion').addEventListener('click',updateSettings)
reduced.addEventListener('change',updateSettings)

document.addEventListener('click',event=>{
  const button=event.target.closest('button')
  if(!button)return
  const {page,day,offset,remove}=button.dataset
  if(page) go(page)
  else if(day) editEntry(day)
  else if(offset) changeWeek(Number(offset))
  else if(remove!==undefined) removeExpense(Number(remove))
  else if(button.id==='export') exportData()
  else if(button.id==='import') el('backupFile').click()
  else if(button.id==='switchTheme') el('theme').click()
  else if(button.id==='switchMotion') el('motion').click()
})
el('view').addEventListener('toggle',event=>{
  if(event.target.id==='charts')chartsOpen=event.target.open
},true)
el('view').addEventListener('input',({target})=>{
  if(target.id==='ingredients'){
    ingredients=target.value
    el('matches').innerHTML=recipeResults()
  }
  if(target.id==='exname')target.setCustomValidity('')
})

el('view').addEventListener('change',({target})=>{
  const {profile,habit,exercise:position}=target.dataset
  const key=today()
  if(target.id==='backupFile')return importData(target)
  if(target.id==='excycle'){
    el('daysField').hidden=target.value==='monthly'
    el('exdays').disabled=el('daysField').hidden
    return
  }
  if(profile || ['steps','runs'].includes(target.id)){
    if(!target.reportValidity()){
      target.value=target.defaultValue
      return
    }
    const value=target.type==='number'?Number(target.value):target.value
    if(profile){
      if(commit({...state,profile:{...state.profile,[profile]:value}},profile==='diet')){
        target.defaultValue=target.value
        if(profile!=='diet')notify('Profile saved')
      }
    }else{
      const id=target.id
      if(commit({...state,[id]:{...state[id],[key]:value}},false)){
        target.defaultValue=target.value
        if(id==='steps'){
          el('moveProgress').textContent=stepPercent(value)+'%'
          el('stepTotal').textContent=fmt(value)
          el('ring').style.setProperty('--percentage',stepPercent(value)+'%')
        }
        el('trend').innerHTML=trend()
        notify('Movement saved')
      }
    }
  }else if(habit){
    const before=growth()
    const checked=target.checked
    const draft = tab==='Dev' ? new FormData(el('practice')) : null
    if(commit({...state,checks:{...state.checks,[key+'-'+habit]:checked}}) && checked){
      if(!before.night && growth().night)notify('Night sky unlocked · Open Pip’s wardrobe')
      else if(!before.earned.has(habit))notify(journey.outfits[pages.indexOf(habit)]+' unlocked · Tap Pip’s level')
      const row=document.querySelector('.action.habit-'+pages.indexOf(habit))
      motion.play(row?.querySelector('.badge'),[{transform:'none'},{transform:'translateY(-5px) rotate(-6deg)'},{transform:'none'}],360)
    }
    if(draft){
      el('practice').elements.note.value=draft.get('note')
      el('practice').elements.minutes.value=draft.get('minutes')
    }
  }else if(position!==undefined){
    const indices=new Set(state.workouts?.[key]||[])
    if(target.checked)indices.add(Number(position))
    else indices.delete(Number(position))
    commit({...state,workouts:{...state.workouts,[key]:[...indices]}})
  }
})

el('view').addEventListener('submit',event=>{
  event.preventDefault()
  const form=event.target
  if(form.id==='practice'){
    const entry={note:form.elements.note.value.trim(),minutes:Number(form.elements.minutes.value)}
    if(commit({...state,practice:{...state.practice,[today()]:entry}}))notify('Practice saved')
  }
  if(form.id==='expense'){
    const expense={
      category:el('category').value,
      name:el('exname').value.trim(), amount:Number(el('examount').value),
      cycle:el('excycle').value, days:el('exdays').disabled?1:Number(el('exdays').value)
    }
    if(!expense.name){
      el('exname').setCustomValidity('Enter a description.')
      el('exname').reportValidity()
      return
    }
    if(commit({...state,expenses:[...state.expenses,expense]})){
      el('addCost').focus({preventScroll:true})
      notify('Expense added')
    }
  }
})
function removeExpense(i){
  const item=state.expenses[i]
  if(commit({...state,expenses:state.expenses.filter((_,index)=>index!==i)})){
    notify('Expense removed',()=>{
      const expenses=[...state.expenses]
      expenses.splice(i,0,item)
      if(commit({...state,expenses}))notify('Expense restored')
    })
  }
}
function exportData(){
  const text = store?.backup() ?? JSON.stringify(state,null,2)
  const url = URL.createObjectURL(new Blob([text],{type:'application/json'}))
  const link = document.createElement('a')
  link.href = url
  link.download = 'dinflow-'+today()+'.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url),2000)
}
async function importData(input){
  const file = input.files[0]
  if(!file) return
  input.value = ''
  let data
  try { data = plannerData.parse(await file.text()) }
  catch { alert('Could not read a valid Dinflow backup. Your current data is unchanged.'); return }
  if(confirm('Replace all local goals, history and expenses with this backup?') && commit(data,true,true)){
    undoAction=null
    ingredients=''
    notify('Backup restored')
  }
}

if('serviceWorker' in navigator && location.protocol.startsWith('http')){
  const workers=navigator.serviceWorker
  let refreshing=false
  workers.addEventListener('controllerchange',()=>{if(refreshing)location.reload()})
  workers.register('./sw.js').then(registration=>{
    function showUpdate(){
      if(!registration.waiting || !workers.controller)return
      el('update').hidden=false
      el('refresh').onclick=()=>{
        refreshing=true
        if(registration.waiting)registration.waiting.postMessage('activate')
        else location.reload()
      }
    }
    function watch(){
      const worker=registration.installing
      worker?.addEventListener('statechange',()=>{if(worker.state==='installed')showUpdate()})
    }
    showUpdate()
    watch()
    registration.addEventListener('updatefound',watch)
    workers.ready.then(()=>el('offline').textContent='Offline ready')
  }).catch(()=>el('offline').textContent='Reconnect to enable offline use')
}
route()
