'use strict'

function sessionItems(idx){
  const lifts=liftsFor(idx)
  return coach.workout(state,today(),lifts.length).ids.map(id=>({id,title:lifts[id]}))
}
function suggestion(){
  const {habit,steps,practiced}=coach.next(state)
  const idx=dayIndex()
  const remaining=sessionItems(idx).filter(({id})=>!state.workouts?.[today()]?.includes(id))
  const next={
    Gym:remaining.length?'Next up, '+remaining[0].title.split(' · ')[0].toLowerCase()+'.':'Your session is logged. Tick Gym when ready.',
    Move:steps?fmt(steps)+' steps to your goal.':'Step target reached. Ready to tick Move?',
    Food:mealFor(idx).n+' is on your menu.',
    Dev:practiced?coach.codingSummary(state,today())+'. Tick Dev when ready.':'Pick a problem or work on your project.'
  }
  return {habit,text:next[habit]||'All four done. Enjoy the rest of your day!'}
}
function award(i,earned){
  const [title,,path]=coach.badges[i]
  return `<span class="award award${i} ${earned?'won':''}" title="${title}">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg></span>`
}
function chip(r){
  const {challenge:q,score}=r
  return `<div class="questMeter"><span style="width:${Math.min(100,score/q.target*100)}%"></span></div>
    <small>${score} / ${q.target} ${q.unit} · ${score>=q.target?'Complete!':'Ends '+shortDate.format(r.end)}</small>`
}
function passport(){
  const r=coach.report(state)
  return `<button class="passport" data-passport aria-haspopup="dialog">
    <span class="stamp">${award(4,r.earned[4])}</span>
    <span class="passText"><small>Weekly challenge</small><strong>${r.challenge.title}</strong>${chip(r)}</span>
    <span class="xp">${icon(7)}${fmt(r.xp)} XP</span></button>`
}
function achievements(){
  const r=coach.report(state)
  showSheet('Your collection',`<div class="ribbon"><div><small>Pip · Level ${r.level}</small>
    <strong>${fmt(r.xp)} XP</strong><small>${r.level*40-r.xp} XP to level up</small></div>
    ${poseArt((r.level-1)%4+1)}</div>
    <p class="caption">Each check-in earns 10 XP. Correcting your log updates your level and badges.</p>
    <label class="field">Challenge for this week<select id="questChoice">${choices(coach.quests.map(q=>q.title),r.challenge.title)}</select></label>
    <p>${r.challenge.hint}</p>${chip(r)}
    <p class="caption">Resets on Monday. Switching goals keeps your check-ins.</p>
    <h3>Badges · ${r.earned.filter(Boolean).length} of 5</h3>
    ${coach.badges.map(([title,hint],i)=>`<div class="row medal">${award(i,r.earned[i])}
      <div><b>${title}</b><small>${hint}</small></div><small>${r.earned[i]?'Earned':'Locked'}</small></div>`).join('')}`)
  el('questChoice').onchange=e=>{
    if(commit({...state,profile:{...state.profile,quest:e.target.selectedIndex}})){
      achievements()
      el('questChoice').focus()
    }else el('sheet').close()
  }
  document.querySelectorAll('.medal .won').forEach((a,i)=>motion.play(a,
    [{transform:'scale(.6) rotate(-25deg)'},{transform:'scale(1.12)'},{transform:'none'}],380,45*i))
}
function guide(){
  const {habit,text}=suggestion()
  const r=coach.report(state)
  const i=pages.indexOf(habit)
  showSheet('Pip’s daily guide',`<div class="ribbon"><div><small>${habit?'Up next · '+habit:'Day complete'}</small>
    <b>${text}</b></div>${i>0?poseArt(i):'<img height="88" alt="" src="./pip.webp">'}</div>
    ${habit?`<button class="primary" id="nextHabit">Open ${habit} ${icon(7)}</button>`:''}
    <p>${r.weekly?`${r.weekly} check-in${r.weekly===1?'':'s'} this week. Your longest run is ${r.best} day${r.best===1?'':'s'}.`:'Choose a habit and tick it when you’re done. Your first check-in earns 10 XP and a new look for Pip.'}</p>
    ${passport()}
    <button class="row setting" id="looks">Pip’s wardrobe ${icon(7)}</button>
    <button class="row setting" id="remind">Daily reminder ${icon(7)}</button>
    ${aiOption()}`)
  prepareAI()
  if(habit)el('nextHabit').onclick=()=>{el('sheet').close();go(habit)}
  el('looks').onclick=closet
  el('remind').onclick=reminderSheet
}
let reactionTimeout
function reactPip(count){
  clearTimeout(reactionTimeout)
  const bubble=el('reaction')
  const actor=el('pip').querySelector('.hoverbot')
  if(actor){
    const face=document.createElementNS('http://www.w3.org/2000/svg','path')
    face.setAttribute('d',count===0?'M106 110h10m18 3q5-10 10 0':count===4?'M106 110l5 5 5-5a3 3 0 0 0-5-3 3 3 0 0 0-5 3M134 110l5 5 5-5a3 3 0 0 0-5-3 3 3 0 0 0-5 3':'M106 112q5-10 10 0m18 0q5-10 10 0')
    face.setAttribute('class','eyes')
    actor.querySelector('.eyes')?.remove()
    actor.appendChild(face)
    setTimeout(()=>face.remove(),2100)
  }
  bubble.hidden=false
  bubble.textContent=['♥','+10 XP','Halfway!','One left!','★ Perfect!'][count]
  motion.play(bubble,[{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'scale(1.07)'},{transform:'none'}],350)
  reactionTimeout=setTimeout(()=>bubble.hidden=true,2100)
}
function sessionControl(items){
  return `<div class="sessionControl">
    <label class="field">Session length<select id="length">
      ${[['auto','My goal · '+state.profile.goal],['short','Quick · 2 exercises'],['full','Full rotation']].map(([id,text])=>
        `<option value="${id}" ${id===(state.profile.session||'auto')?'selected':''}>${text}</option>`).join('')}
    </select></label>
    <small>${items.length} exercises today · ${liftsFor(dayIndex()).length} in the full rotation</small></div>`
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.id==='guide')guide()
  if(b.hasAttribute('data-passport'))achievements()
  if(b.id==='dailyReminder')reminderSheet()
})
document.addEventListener('change',e=>{
  if(e.target.id==='length'){
    const mode=e.target.value,key=today()
    const next={...state,profile:{...state.profile,session:mode}}
    if(state.workouts?.[key]?.length){
      const plan=coach.workout(state,key,liftsFor(dayIndex()).length,mode)
      next.workoutPlans={...state.workoutPlans,[key]:plan}
      if(mode==='short' && plan.ids.length>2)notify('Keeping all completed exercises in this session.')
    }else if(state.workoutPlans?.[key]){
      next.workoutPlans={...state.workoutPlans}
      delete next.workoutPlans[key]
    }
    commit(next)
  }
})
