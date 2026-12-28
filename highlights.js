'use strict'

function trainingPreview(idx,items,checked){
  const next=items.find(item=>!checked.includes(item.id))
  const type=idx===6?'Recovery':plan[idx].split(' · ')[0]
  const [name,reps]=next?next.title.split(' · '):['Session complete']
  const art=next?`<svg class="previewFigure" viewBox="0 0 200 158" aria-hidden="true">${diagram(type,next.id,.7)}</svg>`:poseArt(1)
  const body=`<span class="leadCopy"><small>${next?'Next exercise':'All checked'}</small>
    <strong>${name}</strong><span>${next?(reps||'At your pace')+' · Watch demo':done('Gym')?'Gym logged':'Tick Gym to finish'}</span>
    <span class="segments">${items.map(({id})=>`<i class="${checked.includes(id)?'filled':''}"></i>`).join('')}</span></span>${art}`
  return next?`<button class="focusPanel habit-1" data-preview="${next.id}">${body}</button>`:
    `<div class="focusPanel habit-1">${body}</div>`
}

function stepGap(steps){
  const left=state.profile.stepsGoal-steps
  return left>0?fmt(left)+' steps to go':left===0?'Goal reached!':fmt(-left)+' above goal'
}

function featuredMeal(idx){
  const recipe=mealFor(idx)
  return `<div class="focusPanel habit-3">
    <div class="leadCopy"><small>On today’s menu</small><strong>${recipe.n}</strong>
      <span>~${recipe.p} g protein</span>
      <div class="dishActions"><button id="cook">Recipe ${icon(7)}</button><button id="swapMeal">Swap</button></div>
    </div>${dish(recipe)}</div>`
}

function practiceStats(){
  const key=today(), entry=state.practice?.[key], solved=state.solves?.[key]?.length||0
  const week=activity.week(state,0)
  const total=week.days.reduce((n,d)=>n+(state.practice?.[d.key]?.minutes||0),0)
  return `<div class="practiceStats focusPanel habit-4">
    <div><small>Today</small><strong>${entry?.minutes||0} <em>min</em></strong></div>
    <div><small>Solved</small><strong>${solved}</strong></div>
    <div><small>Last 7 days</small><strong>${fmt(total)} <em>min</em></strong></div>
  </div>`
}

document.addEventListener('click',event=>{
  const b=event.target.closest('button')
  if(!b)return
  if(b.dataset.preview!==undefined)openDemo(Number(b.dataset.preview))
  if(b.id==='cook'){
    const recipe=mealFor(dayIndex())
    showSheet(recipe.n,`<div class="cookPhoto">${dish(recipe)}</div><h3>${recipe.i.join(' · ')}</h3>
      <p>${recipe.how}</p><p class="caption">About ${recipe.p} g of protein, depending on serving size.</p>`)
  }
  if(b.id==='swapMeal'){
    const picker=document.querySelector(`[data-meal="${dayIndex()}"]`)
    picker.selectedIndex=(picker.selectedIndex+1)%picker.options.length
    picker.dispatchEvent(new Event('change',{bubbles:true}))
    motion.play(document.querySelector('.focusPanel .dish'),[{transform:'rotate(-14deg) scale(.85)'},{transform:'none'}],400)
  }
  if(b.id==='jumpCost'){
    el('exname').focus({preventScroll:true})
    el('expense').scrollIntoView({block:'center'})
  }
})
