'use strict'

const poseArt = i=>`<span class="pose pose${i}" aria-hidden="true"></span>`
const growth = ()=>journey.progress(state.checks,today())
const outfitIndex = (g=growth())=>{
  const i=journey.outfits.indexOf(state.profile.outfit)
  return g.earned.has(activity.habits[i-1]) ? i : 0
}

function scene(i,count,complete){
  const g=growth()
  const suit=i>0 && i<5 ? i : i===0 && !complete ? outfitIndex(g) : 0
  const current=suit?'pose'+suit:complete&&!i?'Done':tab
  if(pose!==current){
    el('pip').innerHTML=suit?poseArt(suit):robot(i>=7?['Today','Move','Gym','Done'][i-7]:current)
    pose=current
  }
  el('hero').classList.toggle('night',g.night && !!state.profile.night)
  el('heroActions').hidden=!!i
  el('start').hidden=!!(state.profile.ready || state.profile.name.trim() || g.total)
  el('guide').hidden=!el('start').hidden
  el('reaction').hidden=true
  el('level').innerHTML=`<span aria-hidden="true">✦</span> Pip · Lv ${g.level}`
  el('level').setAttribute('aria-label','Customize Pip, level '+g.level)
  el('meter').hidden=!!i
  el('meter').setAttribute('aria-valuenow',count)
  el('arc').style.strokeDashoffset=100-count*25
  el('fraction').textContent=count+'/4'
}

function showSheet(title,html){
  el('sheetTitle').textContent=title
  el('closeSheet').innerHTML=icon(14)
  el('inside').innerHTML=html
  el('sheetError').hidden=true
  const sheet=el('sheet')
  if(!sheet.open)sheet.showModal()
  sheet.scrollTop=0
  motion.play(sheet,[{opacity:.35,transform:'translateY(30px)'},{opacity:1,transform:'none'}],320)
}
function setup(){
  const p=state.profile
  showSheet('Meet Pip',`<div class="welcome"><img class="hoverbot" src="pip.webp" alt="Pip" height="118">
    <strong>Four little wins<br>every day.</strong></div>
    <form id="setup">
      <label class="field">Your first name (optional)<input name="name" autocomplete="given-name" maxlength="45" value="${safe(p.name)}"></label>
      <label class="field">Fitness goal<select name="goal">${choices(['Lean muscle','Build muscle','Improve endurance','Maintain fitness'],p.goal)}</select></label>
      <div class="movement">
        <label class="field">Daily steps<input name="stepsGoal" type="number" min="1" max="1000000" inputmode="numeric" required value="${p.stepsGoal}"></label>
        <label class="field">Save ₹ / month<input name="savings" type="number" min="0" step=".01" max="100000000000" inputmode="decimal" value="${p.savings||0}"></label>
      </div>
      <label class="field">Menu<select name="diet">${choices(['Vegetarian','Non-vegetarian'],p.diet)}</select></label>
      <button class="primary">Start my day ${icon(7)}</button>
    </form>`)
  motion.play(document.querySelector('.welcome strong'),[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],450,140)
  el('setup').onsubmit=e=>{
    e.preventDefault()
    const fields=Object.fromEntries(new FormData(e.target))
    savePreferences({...fields,name:fields.name.trim(),stepsGoal:+fields.stepsGoal,savings:+fields.savings,ready:true})
  }
}
function savePreferences(changes){
  if(commit({...state,profile:{...state.profile,...changes}})){
    el('sheet').close()
    motion.cheer()
  }else{
    el('sheetError').hidden=false
    el('sheetError').textContent=el('notice').textContent
  }
}
function closet(){
  const g=growth()
  const n=4-g.total%4
  showSheet('Pip’s wardrobe',`<small>Level ${g.level} · ${g.total} check-ins · ${n} to next level</small>
    <p class="caption">Check off a habit once to unlock its look for Today. Finish all four today to see the gold star.</p>
    <div class="outfits">${journey.outfits.map((name,i)=>{
      const habit=activity.habits[i-1], locked=i && !g.earned.has(habit)
      return `<button data-look="${i}" aria-pressed="${outfitIndex(g)===i}" ${locked?'disabled':''}>
        ${i?poseArt(i):'<img src="pip.webp" alt="" height="68">'}${name}<small>${locked?'Tick '+habit:outfitIndex(g)===i?'Wearing':'Wear'}</small></button>`
    }).join('')}</div>
    <button class="row setting" id="sky" aria-pressed="${!!state.profile.night && g.night}" ${g.night?'':'disabled'}>
      ${icon(10)} Night sky <b>${!g.night?g.total+'/7 check-ins':state.profile.night?'On':'Off'}</b></button>`)
}

let metric='steps'
function trend(){
  const steps=metric==='steps', unit=steps?'steps':'km'
  const week=activity.week(state,0)
  const max=Math.max(steps?state.profile.stepsGoal:1,...week.days.map(d=>d[metric]))
  return `<div class="heading"><h2>Last 7 days</h2>
    <div class="toggle">${['steps','km'].map(k=>`<button data-metric="${k}" aria-pressed="${metric===k}">${k==='steps'?'Steps':'Run'}</button>`).join('')}</div></div>
    <p><b>${fmt(week[metric])} ${unit}</b> · ${fmt(week[metric]/7)} per day</p>
    <div class="trend">${week.days.map(d=>`<button data-day="${d.key}" aria-label="Edit ${shortDate.format(d.date)}, ${fmt(d[metric])} ${unit}">
      <small>${fmt(d[metric])}</small><span><i style="height:${100*d[metric]/max}%"></i></span>
      ${nameDays[(d.date.getDay()+6)%7]}</button>`).join('')}</div>
    <small>Tap a bar to edit that day.</small>`
}
const dish = recipe=>{
  const n=recipes.findIndex(r=>r.n===recipe.n)
  return `<span aria-hidden="true" class="dish" style="background-position:${n%3*50}% ${n<3?0:100}%"></span>`
}
const mealFor = day=>journey.menu(recipes,state.profile.diet,state.menus,day)
function menuEditor(idx){
  const options=recipes.filter(r=>r.d===state.profile.diet)
  return `<p class="caption">Pick a recipe for each day. Your weekly menu repeats and saves separately for each diet.</p>
    ${nameDays.map((day,i)=>`<label class="row meal ${i===idx?'selected':''}">${day} ${dish(mealFor(i))}
      <select data-meal="${i}">${choices(options.map(r=>r.n),mealFor(i).n)}</select></label>`).join('')}`
}
function calendar(){
  let minutes=0,days=0
  const now=new Date()
  const tiles=Array.from({length:98},(_,i)=>{
    const date=activity.daysAgo(now,97-i),key=iso(date)
    const time=state.practice?.[key]?.minutes||0
    const solves=state.solves?.[key]?.length||0
    const checked=done('Dev',key)
    minutes+=time
    if(checked)days++
    const intensity=time>=60?4:time>=30?3:time?2:checked||solves?1:0
    const label=shortDate.format(date)+' · '+time+' min · '+solves+' solved · '+(checked?'Checked in':'No tick')
    return `<button class="c${intensity}" tabindex="${i===97?0:-1}" data-contribution="${key}" title="${label}" aria-label="${label}" aria-pressed="${i===97}"></button>`
  }).join('')
  return `<section class="card"><h2>Code calendar</h2>
    <p>${fmt(minutes)} min · ${days} check-ins in 14 weeks</p>
    <div class="contributions">${tiles}</div>
    <small class="legend"><i class="c1"></i>Tick or solve <i class="c2"></i>1–29 <i class="c3"></i>30–59 <i class="c4"></i>60+ min</small>
    <p id="session" role="status"></p></section>`
}
function session(key){
  const item=state.practice?.[key]
  el('session').textContent=fullDate.format(new Date(key+'T12:00:00'))+' · '+(item?.minutes||0)+' min'+
    (state.solves?.[key]?.length?' · '+state.solves[key].length+' solved':'')+
    (done('Dev',key)?' · Checked in':' · No tick')+(item?.note?' — '+item.note:'')
}
const segments=['#ad95e7','#719fec','#f2b758','#5acac1','#ef83a7','#fd946c']
function budgetChart(spent,left){
  const rows=journey.breakdown(state.expenses,planner.monthly)
  const savings=state.profile.savings||0
  let stop=0
  const slices=rows.map(({i,amount})=>{
    const start=stop
    stop+=amount/spent*100
    return segments[i]+' '+start+'% '+stop+'%'
  })
  return `<section class="card"><h2>Monthly plan</h2>
    ${rows.length?`<div class="breakdown"><div class="donut" style="background:conic-gradient(${slices.join(',')})"><b id="share">100%</b></div>
    <div>${rows.map(({i,name,amount})=>`<button class="row" data-share="${i}" aria-pressed="false">
      <i style="background:${segments[i]}"></i>${name}<b>${money(amount)}</b></button>`).join('')}</div></div>
    <small id="shareText" role="status">Select a category to see its share of costs.</small>`:'<p class="caption">Add a cost to see the category breakdown.</p>'}
    <label class="field">Monthly savings goal (₹)<input id="savings" type="number" min="0" max="100000000000" step=".01" inputmode="decimal" value="${savings}" required></label>
    <div id="projection">${projection(savings,left)}</div></section>`
}
function projection(goal,left){
  if(!goal)return '<small>Set a goal to compare it with money left after costs.</small>'
  const gap=Math.round((goal-left)*100)/100
  return `<progress aria-label="Projected savings" max="${goal}" value="${Math.max(0,left)}"></progress>
    <small>${gap>0?money(gap)+' short of your target':money(-gap)+' left after setting aside '+money(goal)} · projected</small>`
}

document.addEventListener('change',({target})=>{
  if(target.dataset.meal!==undefined){
    const diet=state.profile.diet
    const options=recipes.filter(r=>r.d===diet)
    const week=nameDays.map((_,i)=>options.indexOf(mealFor(i)))
    week[+target.dataset.meal]=target.selectedIndex
    if(commit({...state,menus:{...state.menus,[diet]:week}}))notify('Menu saved')
  }
  if(target.id==='savings'){
    if(!target.reportValidity()){
      target.value=state.profile.savings||0
      return
    }
    if(commit({...state,profile:{...state.profile,savings:+target.value}},false)){
      el('projection').innerHTML=projection(+target.value,planner.budget(state.profile.income,state.expenses).left)
    }
  }
})
document.addEventListener('click',event=>{
  const b=event.target.closest('button')
  if(!b)return
  const d=b.dataset
  if(b.id==='closeSheet')el('sheet').close()
  if(d.panel==='setup')setup()
  if(d.panel==='closet')closet()
  if(d.look!==undefined)savePreferences({outfit:journey.outfits[+d.look]})
  if(b.id==='sky')savePreferences({night:!state.profile.night})
  if(d.metric){
    metric=d.metric
    el('trend').innerHTML=trend()
    document.querySelector(`[data-metric="${metric}"]`).focus({preventScroll:true})
  }
  if(d.contribution){
    const current=document.querySelector('.contributions [aria-pressed=true]')
    current.tabIndex=-1
    current.setAttribute('aria-pressed','false')
    b.tabIndex=0
    b.setAttribute('aria-pressed','true')
    session(d.contribution)
  }
  if(d.share!==undefined){
    const on=b.getAttribute('aria-pressed')!=='true'
    document.querySelectorAll('[data-share]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b && on)))
    const {spent}=planner.budget(state.profile.income,state.expenses)
    const row=journey.breakdown(state.expenses,planner.monthly).find(r=>r.i===+d.share)
    const pct=on?Math.round(row.amount/spent*100):100
    el('share').textContent=pct+'%'
    el('shareText').textContent=on?row.name+' · '+pct+'% of monthly costs':'All categories · '+money(spent)
    motion.play(el('share'),[{transform:'scale(.8)'},{transform:'none'}],240)
  }
})

// Match the calendar's column-major order without adding 98 tab stops.
document.addEventListener('keydown',event=>{
  if(!event.target.dataset?.contribution)return
  const tiles=Array.from(document.querySelectorAll('[data-contribution]'))
  const index=tiles.indexOf(event.target)
  const step={ArrowUp:-1,ArrowDown:1,ArrowLeft:-7,ArrowRight:7,Home:-index,End:tiles.length-1-index}[event.key]
  if(step===undefined)return
  event.preventDefault()
  const next=tiles[index+step]
  next?.focus()
  next?.click()
})

// A downward drag starts only on a handle, leaving form scrolling intact.
let swipe
document.addEventListener('touchstart',e=>{
  const zone=e.target.closest('.grip,#week')
  swipe=zone && e.touches.length===1 ? {zone,x:e.touches[0].clientX,y:e.touches[0].clientY}:null
},{passive:true})
document.addEventListener('touchend',e=>{
  if(!swipe)return
  const {zone,x,y}=swipe
  swipe=null
  const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y
  if(zone.id==='week' && Math.abs(dx)>55 && Math.abs(dx)>2*Math.abs(dy))changeWeek(dx>0?1:-1)
  if(zone.classList.contains('grip') && dy>60 && dy>Math.abs(dx))zone.closest('dialog').close()
},{passive:true})
document.addEventListener('touchcancel',()=>swipe=null)
