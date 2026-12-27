'use strict';
var KEY='dinflow-v1',nameDays=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],plan=['Push · Chest, shoulder, triceps','Pull · Back, biceps','Legs · Quads, glutes, calves','Push · Chest, shoulder, triceps','Pull · Back, biceps','Legs · Quads, glutes, calves','Recovery and mobility'],taskNames={Gym:'Gym completed',Move:'Steps / run goal completed',Food:'Healthy meals completed',Dev:'LeetCode or GitHub completed'},exercise={Push:['Bench press · 3 × 6–10','Overhead press · 3 × 8–12','Incline dumbbell press · 3 × 8–12','Lateral raise · 3 × 12–15','Triceps pushdown · 3 × 10–15'],Pull:['Lat pulldown · 3 × 8–12','Seated row · 3 × 8–12','Face pull · 3 × 12–15','Biceps curl · 3 × 10–15'],Legs:['Squat or leg press · 3 × 8–12','Romanian deadlift · 3 × 8–12','Lunge · 3 × 10 per side','Leg curl · 3 × 10–15','Calf raise · 3 × 12–20']};
var recipes=[{n:'Egg bhurji and roti',d:'Non-vegetarian',p:25,i:['eggs','onion','tomato'],how:'Sauté onion and tomato with spices. Add beaten eggs and stir over medium heat until fully cooked. Serve with roti.'},{n:'Chicken rice bowl',d:'Non-vegetarian',p:40,i:['chicken','rice','curd'],how:'Marinate chicken with curd, salt and spices. Cook chicken thoroughly to an internal temperature of 74°C. Serve with rice and vegetables.'},{n:'Fish curry',d:'Non-vegetarian',p:32,i:['fish','tomato','rice'],how:'Sauté onion, ginger, tomato and spices. Add water and fish, simmer until cooked through and serve with rice.'},{n:'Paneer bhurji',d:'Vegetarian',p:27,i:['paneer','tomato','onion'],how:'Sauté onion, tomato and spices. Crumble paneer in and cook for 4 to 5 minutes. Serve with roti.'},{n:'Soya chunk pulao',d:'Vegetarian',p:28,i:['soya','rice','peas'],how:'Boil and squeeze soya chunks. Cook with spices, vegetables and rice until tender.'},{n:'Moong dal chilla with curd',d:'Vegetarian',p:24,i:['moong','curd','onion'],how:'Soak moong dal, blend with ginger and spices, mix in onion and make thin pancakes on a hot pan. Serve with curd.'}];
var blank={profile:{name:'',age:23,weight:70,height:175,goal:'Lean muscle',diet:'Non-vegetarian',income:0,stepsGoal:5000},checks:{},steps:{},runs:{},expenses:[]};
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
function money(x){return '₹'+Math.round(x).toLocaleString('en-IN')}
function done(k,d){return !!state.checks[(d||today())+'-'+k]}
function toggle(k,v){
  if(commit({...state,checks:{...state.checks,[today()+'-'+k]:v}}) && v){
    const row = el('view').querySelectorAll('.action')[pages.indexOf(k)-1]
    motion.play(row?.querySelector('.badge'),[{transform:'scale(.9)'},{transform:'scale(1.1) rotate(-5deg)'},{transform:'none'}],330)
  }
}
function checkRow(k){return '<label class="row"><span>'+safe(taskNames[k])+'</span><input type="checkbox" '+(done(k)?'checked':'')+' onchange="toggle(\''+k+'\',this.checked)"></label>'}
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
function field(key,label,type){
  const min = key==='stepsGoal' ? 1 : 0
  const attrs = type==='number' ? `min="${min}" step="${['age','stepsGoal'].includes(key)?1:'any'}" required` : 'autocomplete="given-name"'
  return `<label class="field">${label}<input type="${type}" ${attrs} value="${safe(state.profile[key])}"
    onchange="if(this.reportValidity()){setProfile('${key}',this.value,'${type}');this.defaultValue=this.value}else this.value=this.defaultValue"></label>`
}
function setProfile(k,v,type){
  const value = type==='number' ? Number(v) : v
  commit({...state,profile:{...state.profile,[k]:value}},tab!=='Profile')
}
function update(k,v){
  const value = Number(v)
  if(Number.isFinite(value) && value>=0 && (k!=='steps' || Number.isSafeInteger(value))){
    if(commit({...state,[k]:{...state[k],[today()]:value}},false) && k==='steps'){
      el('moveProgress').textContent = stepPercent(value)+'% of step goal'
    }
  }else draw()
}
function stepPercent(steps){ return Math.min(100,Math.round(steps*100/(state.profile.stepsGoal||1))) }
function expenseTotal(){return state.expenses.reduce(function(sum,e){return sum+Number(e.amount)*(e.cycle==='daily'?Number(e.days):1)},0)}
const pages = ['Today','Gym','Move','Food','Dev','Money','Profile']
const hues = ['#ffacd9','#ff9a69','#7bdafa','#ffda7e','#c5a6ff','#74efbf','#ffadce']
const labels = ['','Training','Walk or run','Meals','Code practice','Monthly budget','Your profile']
const icons = [
 'M3 10 12 3l9 7v10h-6v-7H9v7H3Z',
 'M2 10v4m3-7v10m3-12v14m8-14v14m3-12v10m3-7v4M8 12h8',
 'M16 4a1.6 1.6 0 1 1-3.2 0 1.6 1.6 0 0 1 3.2 0M5 10l3-3 5 1 3 4h4M13 8l-3 6 5 3-1 5M9 16l-2 4H3',
 'M3 11h18q-1 9-9 9t-9-9m4-3q-3-3 0-5m5 5q-3-3 0-5m5 5q-3-3 0-5',
 'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
 'M21 9H5C1 9 2 5 5 5l13-2v5M3 7v11q0 2 2 2h16V9m0 4h-6v3h6',
 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21q0-8 8-8t8 8Z',
 'M9 6l6 6-6 6','M8 5v14m8-14v14','M6 4v16l13-8Z'
]
const icon = i => `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[i]}"/></svg>`
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const motion = createMotion(reduced,paused,document.documentElement,el('motion'))
let activePage, pose, previousCount, resetTip, lastDay=today()
function go(name){
  if(name==='Today') weekOffset=0
  tab=name
  draw()
  window.scrollTo(0,0)
}
function overview(idx){
 const summary=[null,plan[idx],Number(state.steps[today()]||0).toLocaleString()+' of '+Number(state.profile.stepsGoal).toLocaleString()+' steps',state.profile.diet+' menu','LeetCode or GitHub']
 const rows=[1,2,3,4].map(i=>`<div class="action" style="--tint:${hues[i]}">
  <button onclick="go('${pages[i]}')"><span class="badge">${icon(i)}</span>
  <span><strong>${i===1&&idx===6?'Recovery':labels[i]}</strong><small>${safe(summary[i])}</small></span></button>
  ${checkRow(pages[i])}</div>`).join('')
 return `<div class="overview"><section class="card"><h2>Today's plan</h2>${rows}</section>
 <section class="card review">
   <div id="week">${weekView()}</div>
   <details ${chartsOpen?'open':''} ontoggle="chartsOpen=this.open">
     <summary>14-week activity charts</summary>
     ${activity.habits.map((k,i)=>`<div style="--hue:${hues[i+1]}">
       <button class="activityLink" onclick="go('${k}')">${k} ${icon(7)}</button>${hist(k)}
     </div>`).join('')}
   </details>
 </section></div>`
}

let weekOffset = 0, chartsOpen = false
const shortDate = new Intl.DateTimeFormat('en-IN',{day:'numeric', month:'short'})
const fullDate = new Intl.DateTimeFormat('en-IN',{weekday:'long', day:'numeric', month:'long', year:'numeric'})

function weekView(){
  const {days,checks,steps,km} = activity.week(state,weekOffset)
  const names = activity.habits.map((name,i)=>`<span style="color:${hues[i+1]}">${name}</span>`).join('')
  const columns = days.map(({date,key,completed},i)=>{
    const marks = activity.habits.map((name,j)=>completed.includes(name)
      ? `<span class="mark hit" style="background:${hues[j+1]}">✓</span>`
      : '<span class="mark"></span>').join('')
    const label = completed.length ? completed.join(', ')+' complete' : 'No check-ins'
    return `<button class="day" data-day="${key}" onclick="editEntry(this.dataset.day)"
      aria-label="Edit ${fullDate.format(date)}. ${label}" aria-haspopup="dialog"
      ${!weekOffset && i===6?'aria-current="date"':''}>
      <span class="dayLabel">${nameDays[(date.getDay()+6)%7].slice(0,2)}<b>${date.getDate()}</b></span>
      ${marks}</button>`
  }).join('')
  return `<div class="weekHeader">
    <div><h2>Weekly review</h2>
    <small aria-live="polite">${shortDate.format(days[0].date)} – ${shortDate.format(days[6].date)}</small></div>
    <button id="older" onclick="changeWeek(1)" aria-label="Previous week" ${weekOffset===activity.weeks-1?'disabled':''}>${icon(7)}</button>
    <button id="newer" onclick="changeWeek(-1)" aria-label="Next week" ${weekOffset===0?'disabled':''}>${icon(7)}</button>
  </div>
  <div class="weekGrid"><div class="habitNames">${names}</div>${columns}</div>
  <p class="caption">Select a day to edit its entries.</p>
  <div class="totals">
    <small><b>${checks}/28</b>Check-ins</small>
    <small><b>${steps.toLocaleString('en-IN')}</b>Steps</small>
    <small><b>${km.toLocaleString('en-IN',{maximumFractionDigits:2})}</b>Run (km)</small>
  </div>`
}

function changeWeek(delta){
  weekOffset = Math.max(0,Math.min(activity.weeks-1,weekOffset+delta))
  el('week').innerHTML = weekView()
  motion.play(el('week').querySelector('.weekGrid'),[{opacity:.4,transform:`translateX(${-delta*14}px)`},{opacity:1,transform:'none'}],240)
  const button = el(delta>0?'older':'newer')
  const target = button.disabled ? el(delta>0?'newer':'older') : button
  target.focus({preventScroll:true})
}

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
  document.querySelector(`[data-day="${key}"]`)?.focus({preventScroll:true})
}
function paint(h,count,idx){
 const i=pages.indexOf(tab), changed=activePage!==tab
 const complete=count===4
 const current=complete && !i?'Done':tab
 document.documentElement.style.setProperty('--hue',hues[i])
 if(!activePage){
   el('tabs').innerHTML = pages.map(name=>`<button onclick="go('${name}')">${icon(pages.indexOf(name))}${name}</button>`).join('')
 }
 if(changed){
   el('tabs').style.setProperty('--page',i)
   el('tabs').querySelectorAll('button').forEach((button,j)=>{
     if(i===j) button.setAttribute('aria-current','page')
     else button.removeAttribute('aria-current')
   })
 }
 if(current!==pose){
   el('pip').innerHTML=robot(current)
   pose=current
 }
 const greeting=state.profile.name?'Hey, '+state.profile.name+'!':'Hello there!'
 el('title').textContent=labels[i]||greeting
 const hints=[complete?'All four done. Nice work!':count+' of 4 daily goals complete',plan[idx],Number(state.profile.stepsGoal).toLocaleString()+' steps a day',state.profile.diet+' recipes','LeetCode or GitHub counts.',money(Number(state.profile.income)||0)+' take-home pay','Goals, preferences and backups']
 clearTimeout(resetTip)
 el('hint').textContent=hints[i]
 el('meter').hidden=!!i
 el('meter').setAttribute('aria-valuenow',count)
 el('meter').firstElementChild.style.transform='scaleX('+count/4+')'
 el('pip').onclick=()=>{
   const tips=['Missed a day? Select it in Weekly review.','Tick for recovery on Sunday, too.','Change your step goal in Profile.','Try two ingredients separated by a comma.','Two activities still count as one day.','Add your commute as a daily cost.','Back up your streaks before switching devices.']
   el('hint').textContent=complete&&!i?'Pip gives you a gold star!':tips[i]
   clearTimeout(resetTip)
   resetTip=setTimeout(()=>el('hint').textContent=hints[i],3500)
   motion.cheer(complete&&!i)
 }
 const focused=document.activeElement
 const controls='input,button,select'
 const focusIndex=Array.from(el('view').querySelectorAll(controls)).indexOf(focused)
 el('view').innerHTML=h
 if(!changed&&focusIndex>=0)el('view').querySelectorAll(controls)[focusIndex]?.focus({preventScroll:true})
 if(changed) motion.enter()
 if(count>previousCount) motion.cheer(complete)
 activePage=tab
 previousCount=count
}
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&lastDay!==today()){lastDay=today();draw()}
})
function draw(){var p=state.profile,idx=(new Date().getDay()+6)%7,doneCount=Object.keys(taskNames).filter(function(k){return done(k)}).length,h='';
el('date').textContent=new Date().toLocaleDateString('en-IN',{weekday:'short',month:'short',day:'numeric'})
if(tab==='Today')h=overview(idx)
if(tab==='Gym'){var type=idx===6?'Recovery':['Push','Pull','Legs'][idx%3];h='<div class="grid"><div class="card"><h2>'+plan[idx]+'</h2><p class="muted">Warm up and use loads appropriate for your ability. Stop if you feel pain.</p>'+(exercise[type]||['Gentle walking, stretching and recovery']).map(function(x){return '<div class="row">'+x+'</div>'}).join('')+checkRow('Gym')+'</div><div class="card"><h2>Weekly training</h2>'+plan.map(function(x,i){return '<div class="row"><b>'+nameDays[i]+'</b><span>'+x+'</span></div>'}).join('')+'</div><div class="card"><h2>Workout streak</h2>'+hist('Gym')+'</div></div>'}
if(tab==='Move'){var steps=Number(state.steps[today()]||0);h='<div class="grid"><div class="card"><h2>Walk or run</h2><label class="field">Steps today<input inputmode="numeric" min="0" type="number" value="'+steps+'" onchange="update(\'steps\',this.value)"></label><label class="field">Run distance in km<input min="0" step="any" inputmode="decimal" type="number" value="'+Number(state.runs[today()]||0)+'" onchange="update(\'runs\',this.value)"></label><p id="moveProgress">'+stepPercent(steps)+'% of step goal</p>'+checkRow('Move')+'</div><div class="card"><h2>Movement streak</h2>'+hist('Move')+'<p class="caption">Manual entry; Apple Health is not connected.</p></div></div>'}
if(tab==='Food'){var filtered=recipes.filter(function(x){return x.d===p.diet});h='<div class="card"><h2>Indian high-protein meals</h2><label class="field">Diet<select onchange="setProfile(\'diet\',this.value,\'text\')">'+['Vegetarian','Non-vegetarian'].map(function(v){return '<option '+(p.diet===v?'selected':'')+'>'+v+'</option>'}).join('')+'</select></label><label class="field">What’s in your kitchen?<input id="ingredients" placeholder="eggs, rice, onion" oninput="matchRecipes(this.value)"></label><p class="caption" id="matches">Type ingredients for local meal suggestions.</p><div class="grid">'+filtered.map(function(x){return '<div class="recipe"><h3>'+x.n+'</h3><span class="tag">~'+x.p+'g protein*</span><p class="caption">'+x.i.join(' · ')+'</p><p>'+x.how+'</p></div>'}).join('')+'</div><p class="caption">*Rough protein examples; actual amounts depend on portions.</p>'+checkRow('Food')+hist('Food')+'</div><div class="card"><h2>7-day meal rotation</h2>'+['Eggs or paneer with roti','Dal, rice and curd','Chicken or soya pulao','Moong chilla and curd','Fish or rajma with rice','Chicken or paneer bowl','Seasonal vegetables and leftovers'].map(function(x,i){if(p.diet==='Vegetarian')x=x.replace('Eggs or ','').replace('Chicken or ','').replace('Fish or ','');return '<div class="row"><b>'+nameDays[i]+'</b><span>'+x+'</span></div>'}).join('')+'</div>'}
if(tab==='Dev')h='<div class="grid"><div class="card"><h2>Build something daily.</h2><p class="muted">Complete one LeetCode problem, make meaningful GitHub progress or practice coding.</p>'+checkRow('Dev')+'<p class="caption">Manual tracking; not linked to GitHub or LeetCode APIs.</p></div><div class="card"><h2>Contribution heatmap</h2>'+hist('Dev')+'</div></div>';
if(tab==='Money'){var income=Number(p.income)||0,spend=expenseTotal();h='<div class="grid"><div class="card"><h2>Monthly budget</h2><div class="stat">'+money(income)+'</div>'+[['Needs · 50%',income*.5],['Wants · 30%',income*.3],['Save / repay debt · 20%',income*.2],['Recorded expenses',spend],['After expenses',income-spend]].map(function(a){return '<div class="row"><span>'+a[0]+'</span><b>'+money(a[1])+'</b></div>'}).join('')+'<p class="caption">50/30/20 is a budgeting guideline, not investment advice.</p></div><div class="card"><h2>Add an expense</h2><form onsubmit="addExpense(event)"><label class="field">Description<input id="exname" required pattern=".*\\S.*" placeholder="Metro"></label><label class="field">Cost in ₹<input id="examount" required type="number" min="0" step=".01"></label><label class="field">Frequency<select id="excycle"><option value="daily">Per working day</option><option value="monthly">Monthly</option></select></label><label class="field">Working days per month<input id="exdays" type="number" min="1" max="31" value="22"></label><button class="primary">Add expense</button></form></div><div class="card"><h2>Regular expenses</h2>'+(state.expenses.map(function(e,i){return '<div class="row"><span>'+safe(e.name)+' · '+safe(e.cycle)+'</span><span>'+money(Number(e.amount)*(e.cycle==='daily'?Number(e.days):1))+' <button aria-label="Remove expense" onclick="removeExpense('+i+')">×</button></span></div>'}).join('')||'<p class="muted">Add your first expense.</p>')+'</div></div>'}
if(tab==='Profile')h='<div class="card" style="max-width:620px"><h2>Your profile</h2><p class="muted">Personalized goals and backups. Saved on this device when storage is available.</p>'+[['name','Name','text'],['age','Age','number'],['weight','Weight in kg','number'],['height','Height in cm','number'],['income','Monthly take-home income in ₹','number'],['stepsGoal','Step goal','number']].map(function(f){return field(f[0],f[1],f[2])}).join('')+'<label class="field">Fitness goal<select onchange="setProfile(\'goal\',this.value,\'text\')">'+['Lean muscle','Build muscle','Improve endurance','Maintain fitness'].map(function(x){return '<option '+(p.goal===x?'selected':'')+'>'+x+'</option>'}).join('')+'</select></label><button class="primary" onclick="exportData()">Export backup</button> <button class="tab" onclick="document.getElementById(\'backupFile\').click()">Import backup</button><input type="file" id="backupFile" accept=".json,application/json" hidden onchange="importData(this)"><p class="caption">Browser storage may be cleared; export backups regularly.</p></div>';paint(h,doneCount,idx)}
function matchRecipes(v){var items=v.toLowerCase().split(',').map(function(x){return x.trim()}).filter(Boolean),result=recipes.filter(function(r){return r.d===state.profile.diet}).map(function(r){return {n:r.n,score:r.i.filter(function(i){return items.some(function(t){return t.includes(i)||i.includes(t)})}).length}}).filter(function(r){return r.score>0}).sort(function(a,b){return b.score-a.score});document.getElementById('matches').textContent=result.length?'Try '+result.map(function(r){return r.n+' ('+r.score+' matched)'}).join(' · '):'No matches yet — add ingredients or browse recipes below.'}
function addExpense(e){
  e.preventDefault()
  const expense = {
    name:el('exname').value.trim(),
    amount:Number(el('examount').value),
    cycle:el('excycle').value,
    days:Number(el('exdays').value)||22
  }
  if(!expense.name){el('exname').focus();return}
  commit({...state,expenses:[...state.expenses,expense]})
}
function removeExpense(i){
  commit({...state,expenses:state.expenses.filter((_,index)=>index!==i)})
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
  if(confirm('Replace all local goals, history and expenses with this backup?')) commit(data,true,true)
}
if('serviceWorker' in navigator && location.protocol.startsWith('http')){
  navigator.serviceWorker.register('./sw.js').catch(()=>{
    el('offline').textContent='Offline setup failed. Reopen online to retry.'
  })
}
draw()
