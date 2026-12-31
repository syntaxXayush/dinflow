'use strict'

const sprite = i=>`<span aria-hidden="true" class="badge object object-${i}"></span>`
const dayIndex = ()=>(new Date().getDay()+6)%7
const choices = (names,selected)=>names.map(name=>`<option ${selected===name?'selected':''}>${name}</option>`).join('')
const streakFor = habit=>activity.streak(state.checks,habit)
const stepPercent = steps=>Math.min(100,Math.round(steps*100/(state.profile.stepsGoal||1)))
function checkRow(k){
  return `<label class="check row"><input type="checkbox" data-habit="${k}" ${done(k)?'checked':''}><span>${taskNames[k]}</span></label>`
}

function overview(idx){
  const steps=state.steps[today()]||0
  const next=coach.next(state).habit
  const items=[
    [idx===6?'Recovery':routines.rotation[idx]+' day',idx===6?'Mobility & rest':sessionItems(idx).length+' exercises'],
    ['Walk or run',fmt(steps)+' / '+fmt(state.profile.stepsGoal)+' steps'],
    ['Meals',mealFor(idx).n],
    ['Code practice',coach.codingSummary(state,today())||'LeetCode or GitHub']
  ]
  const actions=['Workout','Log steps','Recipes','Log code']
  const cards=activity.habits.map((habit,i)=>{
    const streak=streakFor(habit)
    return `<article class="action card habit-${i+1} ${done(habit)?'finished':''}">
      <button class="openHabit" data-page="${habit}" aria-label="Open ${habit}">
        <span class="kicker">${icon(i+1)}${habit}${done(habit)?'<b>Done</b>':habit===next?'<b>Next</b>':''}</span>
        ${sprite(i+1)}
        <strong>${items[i][0]}</strong>
        <small>${items[i][1]}</small>
        <span class="subline">${streak?streak+' day'+(streak===1?'':'s')+' in a row':actions[i]} ${icon(7)}</span>
      </button>
      ${checkRow(habit)}
    </article>`
  }).join('')
  return `${lifeView.nav()}<div class="overview">
    <section>
      <div class="heading"><h2>Today’s plan</h2>
        <button class="quick" data-day="${today()}">${icon(13)} Quick log</button>
      </div>
      <div class="habits">${cards}</div>
      ${passport()}
    </section>
    <section class="card review">
      <div id="week">${weekView()}</div>
      <details id="charts" ${chartsOpen?'open':''}>
        <summary>14-week activity charts ${icon(7)}</summary>
        ${activity.habits.map((k,i)=>`<div class="habit-${i+1}"><button class="activityLink" data-page="${k}">${k} ${icon(7)}</button>${hist(k)}</div>`).join('')}
      </details>
    </section>
  </div>`
}
function weekView(){
  const {days,checks,steps,km} = activity.week(state,weekOffset)
  const names = activity.habits.map((name,i)=>`<span class="habit-${i+1}">${name}</span>`).join('')
  const columns = days.map(({date,key,completed},i)=>{
    const marks = activity.habits.map((name,j)=>completed.includes(name)
      ? `<span class="mark hit" style="background:${hues[j+1]}">✓</span>`
      : '<span class="mark"></span>').join('')
    const label = completed.length ? completed.join(', ')+' complete' : 'No check-ins'
    return `<button class="day" data-day="${key}"
      aria-label="Edit ${fullDate.format(date)}. ${label}" aria-haspopup="dialog"
      ${!weekOffset && i===6?'aria-current="date"':''}>
      <span class="dayLabel">${nameDays[(date.getDay()+6)%7].slice(0,2)}<b>${date.getDate()}</b></span>
      ${marks}</button>`
  }).join('')
  return `<div class="weekHeader">
    <div><h2>Weekly review</h2>
    <small aria-live="polite">${shortDate.format(days[0].date)} – ${shortDate.format(days[6].date)}</small></div>
    <button id="older" data-offset="1" aria-label="Previous week" ${weekOffset===activity.weeks-1?'disabled':''}>${icon(7)}</button>
    <button id="newer" data-offset="-1" aria-label="Next week" ${weekOffset===0?'disabled':''}>${icon(7)}</button>
  </div>
  <div class="weekGrid"><div class="habitNames">${names}</div>${columns}</div>
  <p class="caption weekNote">Tap a date to update your log.</p>
  <div class="totals">
    <small><b>${checks}/28</b>Check-ins</small>
    <small><b>${steps.toLocaleString('en-IN')}</b>Steps</small>
    <small><b>${km.toLocaleString('en-IN',{maximumFractionDigits:2})}</b>Run (km)</small>
  </div>`
}


function historyPanel(k){
  return `<section class="card habit-${pages.indexOf(k)}">
    <div class="heading"><h2>${k} streak</h2><span class="tag">${streakFor(k)} days</span></div>${hist(k)}
  </section>`
}
function rotation(list,idx){
  return list.map((item,i)=>`<div class="row schedule ${i===idx?'selected':''}"><b>${nameDays[i]}</b><span>${item}</span></div>`).join('')
}
function gymScreen(idx){
  const type=routines.rotation[idx]
  const items=sessionItems(idx)
  const checked=items.filter(({id})=>state.workouts?.[today()]?.includes(id)).map(item=>item.id)
  return `<div class="split"><section class="card">
    <div class="heading"><h2>${idx===6?'Recovery':type+' session'}</h2><span class="tag">${checked.length} / ${items.length}</span></div>
    ${trainingPreview(idx,items,checked)}
    ${idx===6?'':sessionControl(items)}
    ${restPanel()}
    <h3>Exercise list</h3>
    ${items.map(({title,id:i})=>{
      const [name,reps]=title.split(' · ')
      return `<div class="row lift"><label class="row liftItem"><input type="checkbox" data-exercise="${i}" ${checked.includes(i)?'checked':''}>
        <span>${name}<small>${reps||'At your own pace'}</small></span></label>
        <button class="tool" data-demo="${i}" aria-label="Watch ${name}">${icon(9)}</button></div>`
    }).join('')}
    ${checkRow('Gym')}
    <p class="caption">Warm up, use a comfortable load and stop if you feel pain.</p>
  </section>
  <aside>${historyPanel('Gym')}${gymHistory()}<section class="card"><h2>Training week</h2>${rotation(plan,idx)}</section></aside></div>`
}

function moveScreen(){
  const steps=state.steps[today()]||0
  return `<div class="split"><section class="card">
    <h2>Daily steps</h2>
    <div class="movementSummary focusPanel habit-2">
      <div class="ring" id="ring" style="--percentage:${stepPercent(steps)}%"><b id="moveProgress">${stepPercent(steps)}%</b></div>
      <div><b id="stepTotal" class="stat">${fmt(steps)}</b><small>of ${fmt(state.profile.stepsGoal)} steps</small>
      <button data-page="Profile" class="textButton">Change goal ${icon(7)}</button></div>
    </div>
    <div class="movement">
      <label class="field">Steps today<input id="steps" inputmode="numeric" min="0" type="number" max="10000000" value="${steps}" required></label>
      <label class="field">Run (km)<input id="runs" min="0" max="1000000" step="any" inputmode="decimal" type="number" value="${state.runs[today()]||0}" required></label>
    </div>
    <div class="walkLine"><button class="primary" id="walk">${icon(2)} Count a walk</button>
      <small id="distanceLeft">${stepGap(steps)}</small></div>
    ${checkRow('Move')}
    <button class="row setting" data-page="Health">Import from Apple Health ${icon(7)}</button>
  </section>
  <aside><section class="card" id="trend">${trend()}</section>
    ${historyPanel('Move')}
  </aside></div>`
}

function recipeResults(){
  const ranked=planner.rank(recipes,state.profile.diet,ingredients)
  const matched=ranked.filter(r=>r.score>0)
  return `<p class="caption" role="status">${!ingredients.trim()?'Separate ingredients with commas.':matched.length?matched.length+' matching recipe'+(matched.length===1?'':'s'):'No matches. Here are the other options.'}</p>
    ${(matched.length?matched:ranked).map((r,i)=>`<details class="recipe" ${i===0?'open':''}>
      <summary>${dish(r)}<span>${r.n}<small>${r.i.join(' · ')}</small></span><span class="tag">~${r.p} g</span></summary><p>${r.how}</p>
    </details>`).join('')}`
}
function foodScreen(idx){
  const diet=state.profile.diet
  return `<div class="split"><section class="card">
    ${featuredMeal(idx)}
    ${checkRow('Food')}
    <h2 class="nextHeading">Find a recipe</h2>
    <label class="field">Diet<select data-profile="diet">${choices(['Vegetarian','Non-vegetarian'],diet)}</select></label>
    <label class="field">Ingredients<input id="ingredients" type="search" placeholder="${diet==='Vegetarian'?'paneer, tomato':'eggs, onion'}" value="${safe(ingredients)}"></label>
    <div id="matches">${recipeResults()}</div>
    <p class="caption">Protein estimates vary with portion size.</p>
  </section>
  <aside><section class="card"><h2>My weekly menu</h2>
    ${menuEditor(idx)}
  </section>${historyPanel('Food')}</aside></div>`
}

function devScreen(){
  const entry=state.practice?.[today()]||{}
  const recent=Object.entries(state.practice||{}).filter(([,item])=>item.note||item.minutes).sort(([a],[b])=>b.localeCompare(a)).slice(0,7)
  return `<div class="split"><div><section class="card">
    <div class="heading"><h2>Practice log</h2><span class="tag">${streakFor('Dev')}-day streak</span></div>
    ${practiceStats()}
    <form id="practice">
      <label class="field">What did you work on?<textarea name="note" maxlength="240" rows="4" placeholder="Problem solved or feature built">${safe(entry.note||'')}</textarea></label>
      <label class="field">Minutes today<input name="minutes" type="number" inputmode="numeric" required min="0" max="1440" value="${entry.minutes||0}"></label>
      <button class="primary">Save practice</button>
    </form>
    <p class="caption">Mark Dev after coding, solving a problem or making a GitHub contribution.</p>
    ${checkRow('Dev')}
  </section>${calendar()}</div>
  <aside>${developerTools()}
    <section class="card"><h2>Recent practice</h2>
    ${recent.map(([date,item])=>`<div class="entry"><small>${shortDate.format(new Date(date+'T12:00:00'))} · ${item.minutes} min</small>${safe(item.note)}</div>`).join('')||'<p class="caption">Your seven most recent sessions will appear here.</p>'}
    </section>
  </aside></div>`
}

function moneyScreen(){
  const income=state.profile.income
  const {left,spent}=planner.budget(income,state.expenses)
  return `<div class="split">
    <div><section class="card">
      <div class="balance">
        <small>After expenses</small>
        <div class="stat ${left<0?'negative':''}">${money(left)}</div>
        <div class="costTrack"><span style="width:${income?Math.min(100,spent*100/income):0}%"></span></div>
        <div class="walkLine"><span>${income?fmt(spent*100/income)+'% of income spent':'Set income in Profile'}</span>
        <button id="jumpCost">${icon(13)} Add cost</button></div>
      </div>
      <div class="row">Take-home pay<button class="textButton" data-page="Profile">${money(income)} ${icon(7)}</button></div>
      <div class="row">Monthly costs<b>${money(spent)}</b></div>
      <details><summary>50/30/20 reference ${icon(7)}</summary>
        ${[['Needs',.5],['Wants',.3],['Save or repay debt',.2]].map(([label,share])=>`<div class="row">${label} · ${share*100}%<b>${money(income*share)}</b></div>`).join('')}
      </details>
    </section>
    ${budgetChart(spent,left)}
    <section class="card"><h2>Regular expenses</h2>
      ${state.expenses.map((e,i)=>`<div class="row cost">
        <div>${safe(e.name)}<small>${safe(e.category||"Other")} · ${e.cycle==='daily'?money(e.amount)+' × '+e.days+' days':'Monthly'}</small></div>
        <b>${money(planner.monthly(e))}</b>
        <button class="tool" data-remove="${i}" aria-label="Remove ${safe(e.name)}">${icon(14)}</button>
      </div>`).join('')||'<p class="caption">Add a recurring cost to see its monthly total.</p>'}
    </section></div>
    <section class="card"><h2>Add an expense</h2>
      <form id="expense">
        <label class="field">Description<input id="exname" required maxlength="80" placeholder="Metro"></label>
        <label class="field">Category<select id="category">${choices(journey.categories,'Other')}</select></label>
        <label class="field">Cost in ₹<input id="examount" required type="number" inputmode="decimal" min="0.01" step="0.01" max="1000000000"></label>
        <label class="field">Frequency<select id="excycle"><option value="daily">Per working day</option><option value="monthly">Monthly</option></select></label>
        <label class="field" id="daysField">Working days per month<input id="exdays" type="number" inputmode="numeric" min="1" max="31" value="22" required></label>
        <button class="primary" id="addCost">${icon(13)} Add expense</button>
      </form>
    </section></div>`
}

function profileScreen(){
  const field=(key,label,attrs)=>`<label class="field">${label}<input data-profile="${key}" ${attrs} value="${safe(state.profile[key])}"></label>`
  const number='type="number" min="0" max="100000000000" inputmode="decimal" step="any" required'
  return `<div class="split">
    <section class="card">
      <div class="identity"><span class="avatar">${safe(Array.from(state.profile.name.trim())[0]?.toUpperCase()||'P')}</span>
        <div><h2>About you</h2><small>${state.profile.goal} · Level ${growth().level}</small></div></div>
      ${field('name','Name','autocomplete="given-name" maxlength="45"')}
      <div class="movement">
        ${field('age','Age','type="number" inputmode="numeric" min="0" max="130" required')}
        ${field('stepsGoal','Daily step goal','type="number" inputmode="numeric" min="1" max="1000000" required')}
        ${field('weight','Weight (kg)',number)}
        ${field('height','Height (cm)',number)}
      </div>
      <label class="field">Fitness goal<select data-profile="goal">${choices(['Lean muscle','Build muscle','Improve endurance','Maintain fitness'],state.profile.goal)}</select></label>
      ${field('income','Monthly take-home pay (₹)',number)}
      <p class="caption">Changes save when you leave each field.</p>
    </section>
    <aside>
      <section class="card"><h2>Appearance</h2>
        <button class="row setting" data-panel="closet">Pip’s wardrobe <b>Level ${growth().level} ${icon(7)}</b></button>
        <button class="row setting" data-panel="setup">Set up my day ${icon(7)}</button>
        <button class="row setting" id="switchTheme">Theme <b>${document.documentElement.dataset.theme==='dark'?'Dark':'Light'} ${icon(7)}</b></button>
        <button class="row setting" id="switchMotion" ${reduced.matches?'disabled':''}>Animations <b>${reduced.matches?'Reduced by system':document.documentElement.classList.contains('still')?'Paused':'On'} ${icon(7)}</b></button>
      </section>
      <section class="card"><h2>Reminders & sync</h2>
        <button class="row setting" id="dailyReminder">Daily reminder ${icon(7)}</button>
        <div id="account"></div></section>
      <section class="card"><h2>Backups</h2>
        <p>These backups cover your planner. Export Life separately for your memories, routes and imported health data.</p>
        <button class="textButton" data-page="Moments">Open Moments for Life backups ${icon(7)}</button>
        <div class="buttons"><button class="primary" id="export">Export backup</button>
          <button class="secondary" id="import">Import backup</button></div>
        <input type="file" id="backupFile" accept=".json,application/json" hidden>
        <p class="caption">The file includes personal and financial details in plain text. Keep it private.</p>
      </section>
    </aside></div>`
}

const screens={Today:overview,Gym:gymScreen,Move:moveScreen,Food:foodScreen,Dev:devScreen,Money:moneyScreen,Profile:profileScreen,
  Moments:lifeView.render,Journey:lifeView.render,Health:lifeView.render,Wrapped:lifeView.render}
