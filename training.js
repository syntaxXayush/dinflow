'use strict'

function liftsFor(day){
  return exercise[plan[day].split(' · ')[0]]||['Gentle walking','Stretching and recovery']
}
function gymHistory(){
  const days=Object.entries(state.workouts||{}).filter(([,items])=>items.length)
    .sort(([a],[b])=>b.localeCompare(a)).slice(0,7)
  return `<section class="card"><h2>Recent workouts</h2>${days.map(([key,items])=>{
    const date=new Date(key+'T12:00:00')
    const lifts=liftsFor((date.getDay()+6)%7)
    const names=lifts.filter((_,i)=>items.includes(i)).map(lift=>lift.split(' · ')[0])
    const target=state.workoutPlans?.[key]?.ids.length
    const result=target?names.length+' / '+target:names.length+' completed'
    return `<details class="pastWorkout"><summary>${shortDate.format(date)} · ${result} ${icon(7)}</summary>${names.join(', ')}</details>`
  }).join('')||'<p class="caption">Check off an exercise to start your history.</p>'}</section>`
}

// Store a deadline so mobile background throttling cannot stretch the interval.
let timer={duration:60000,left:60000,end:0}, ticker
try{
  const saved=JSON.parse(sessionStorage.getItem('dinflow-rest'))
  if([30000,60000,90000,120000].includes(saved?.duration) && Number.isFinite(saved.end) &&
    Number.isFinite(saved.left) && saved.left>=0 && saved.left<=saved.duration)timer=saved
}catch{}
function restPanel(){
  return `<div class="rest">
    <div><small>Rest timer</small><b id="clock" role="timer"></b></div>
    <select aria-label="Rest length" id="duration">${[30,60,90,120].map(s=>`<option value="${s}" ${timer.duration===s*1000?'selected':''}>${s}s</option>`).join('')}</select>
    <button id="runTimer" class="primary"></button><button id="resetTimer" aria-label="Reset timer">↺</button>
  </div>`
}
function persistTimer(){
  try{sessionStorage.setItem('dinflow-rest',JSON.stringify(timer))}catch{}
}
function tickTimer(){
  clearTimeout(ticker)
  const left=journey.remaining(timer,Date.now())
  if(timer.end && !left){
    timer.left=timer.end=0
    persistTimer()
    notify('Rest complete')
  }
  if(timer.end)ticker=setTimeout(tickTimer,left%1000 || 1000)
  if(!el('clock'))return
  const s=Math.ceil(left/1000)
  el('clock').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
  el('runTimer').textContent=timer.end?'Pause':left && left<timer.duration?'Resume':'Start'
}
function resetTimer(){
  const duration=+el('duration').value*1000
  timer={duration,left:duration,end:0}
  persistTimer()
  tickTimer()
}
document.addEventListener('visibilitychange',tickTimer)
window.addEventListener('pageshow',tickTimer)
document.addEventListener('change',e=>{if(e.target.id==='duration')resetTimer()})
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.id==='resetTimer')resetTimer()
  if(b.id==='runTimer'){
    const now=Date.now()
    timer.left=journey.remaining(timer,now)
    timer.end=timer.end?0:now+(timer.left||timer.duration)
    persistTimer()
    tickTimer()
  }
  if(b.dataset.demo!==undefined)openDemo(+b.dataset.demo)
})

// Joint locations in drawing units. Each row pairs the two ends of one rep.
// The points run from head to shoulder, elbow, wrist, hip, knee and ankle.
const frames={
  Push:[
    [[35,94,56,94,74,111,71,82,112,94,148,94,150,140],[35,94,56,94,57,66,58,38,112,94,148,94,150,140]],
    [[100,40,100,58,126,65,128,38,100,98,105,119,105,140],[100,40,100,58,104,32,106,6,100,98,105,119,105,140]],
    [[54,57,67,73,91,90,95,62,106,108,144,103,147,140],[54,57,67,73,72,45,77,17,106,108,144,103,147,140]],
    [[100,29,100,48,119,69,123,95,100,89,112,115,114,140],[100,29,100,48,138,49,164,52,100,89,112,115,114,140]],
    [[105,29,100,48,103,74,128,64,95,89,99,115,99,140],[105,29,100,48,103,74,110,100,95,89,99,115,99,140]]
  ],
  Pull:[
    [[100,40,100,58,124,32,135,8,100,99,113,119,114,140],[100,40,100,58,129,76,136,50,100,99,113,119,114,140]],
    [[65,44,65,64,91,65,119,65,65,105,106,106,144,128],[65,44,65,64,49,85,77,81,65,105,106,106,144,128]],
    [[98,29,98,48,125,46,151,43,98,89,103,115,104,140],[98,29,98,48,76,56,103,39,98,89,103,115,104,140]],
    [[98,29,98,48,101,74,107,100,98,89,103,115,104,140],[98,29,98,48,101,74,121,54,98,89,103,115,104,140]]
  ],
  Legs:[
    [[101,20,101,39,122,56,148,56,100,76,102,108,100,140],[103,54,93,70,119,74,145,74,72,101,105,107,100,140]],
    [[101,20,101,39,105,65,110,91,100,76,102,108,100,140],[131,70,112,72,111,98,110,124,74,81,99,108,100,140]],
    [[93,25,93,44,95,68,99,94,93,83,118,105,132,140],[93,50,93,69,95,93,99,119,93,108,130,108,132,140]],
    [[42,74,62,79,69,103,43,111,101,86,133,91,165,96],[42,74,62,79,69,103,43,111,101,86,133,91,125,60]],
    [[100,28,100,47,102,73,105,99,100,86,100,113,100,140],[100,17,100,36,102,62,105,88,100,75,100,102,100,129]]
  ],
  Recovery:[
    [[100,26,100,45,120,62,144,52,100,83,83,110,70,140],[100,26,100,45,80,62,104,72,100,83,120,110,130,140]],
    [[100,26,100,45,125,60,129,86,100,86,103,113,103,140],[78,33,85,50,104,31,81,16,100,86,103,113,103,140]]
  ]
}
function diagram(type,i,t){
  const [a,b]=frames[type][i]
  const points=a.map((v,j)=>v+(b[j]-v)*t)
  // Interpolate rotations for single-joint movements instead of shortening
  // the limb halfway through a curl or raise.
  function rotateJoint(j){
    const angle=p=>Math.atan2(p[j+1]-p[j-1],p[j]-p[j-2])
    const size=p=>Math.hypot(p[j+1]-p[j-1],p[j]-p[j-2])
    const delta=angle(b)-angle(a)
    const theta=angle(a)+Math.atan2(Math.sin(delta),Math.cos(delta))*t
    const length=size(a)+(size(b)-size(a))*t
    points[j]=points[j-2]+length*Math.cos(theta)
    points[j+1]=points[j-1]+length*Math.sin(theta)
  }
  if(type==='Push' && i===3)rotateJoint(4)
  if(type==='Push' && i>=3 || type==='Pull' && i===3)rotateJoint(6)
  if(type==='Legs' && i===3)rotateJoint(12)
  const [head,shoulder,elbow,wrist,hip,knee,ankle]=Array.from({length:7},(_,n)=>points.slice(2*n,2*n+2))
  const line=(color,width,...ps)=>`<polyline points="${ps.join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
  const front=(type==='Push' && [1,3].includes(i)) || type==='Pull' && i===0
  const mirror=p=>[200-p[0],p[1]]
  let parts=line('#d3caed',3,[22,146],[178,146])
  const circle=(point,r,color)=>`<circle cx="${point[0]}" cy="${point[1]}" r="${r}" fill="${color}"/>`
  const cable=type==='Pull' && i!==3 || type==='Push' && i===4
  const load=type==='Push' && i<4 || type==='Pull' && i===3 || type==='Legs' && i===1
  if(cable)parts+=line('#9285b3',1.8,wrist,type==='Push'?[132,3]:i===0?[135,1]:[186,i===1?74:41])
  if(type==='Pull' && [0,1].includes(i))parts+=line('#9482b0',7,[hip[0]-18,hip[1]+9],[hip[0]+10,hip[1]+9])
  if(type==='Push' && [0,2].includes(i) || type==='Legs' && i===3)
    parts+=line('#807597',7,[shoulder[0]-6,shoulder[1]+10],[hip[0],hip[1]+10],[hip[0]+28,hip[1]+10])
  if(type==='Legs' && i===2)parts+=line('#9886db',10,hip,[69+24*t,107+27*t],[50,140])
  if(type==='Recovery' && !i)parts+=line('#9886db',10,hip,mirror(knee),mirror(ankle))
  if(front)parts+=line('#9886db',10,hip,mirror(knee),mirror(ankle))+line('#d8619d',9,shoulder,mirror(elbow),mirror(wrist))
  const toe=type==='Legs' && i===3?[ankle[0]+10,ankle[1]+2]:[ankle[0]+10,140]
  parts+=line('#7051bf',11,hip,knee,ankle,toe)+line('#3f3068',16,shoulder,hip)
  parts+=line('#3f3068',21,head,[head[0]+.1,head[1]])+line('#ee72b3',9,shoulder,elbow,wrist)
  if(type==='Pull' && !i)parts+=line('#453478',5,wrist,mirror(wrist))
  parts+=circle(shoulder,5,'#ff9ece')+circle(elbow,3,'#ffbade')+circle(knee,3.6,'#b59bec')
  if(load){
    const weight=p=>circle(p,7,'#483476')+circle(p,4.7,'#8263c9')+circle(p,1.9,'#fff')
    parts+=weight(wrist)+(front?weight(mirror(wrist)):'')
  }
  return parts
}
function openDemo(i){
  const day=dayIndex(), type=day===6?'Recovery':plan[day].split(' · ')[0]
  const [name,reps]=liftsFor(day)[i].split(' · ')
  showSheet(name==='Squat or leg press'?'Squat':name,`<svg id="figure" role="img" aria-label="${name} motion diagram" viewBox="0 0 200 158"></svg>
    <input type="range" aria-label="Movement position" id="scrub" min="0" max="100" value="0">
    <div class="row"><b>${reps||'Recovery'}</b><button class="primary" id="playRep">Play</button></div>
    <div class="row"><span>Playback speed</span><div class="toggle" id="speeds">
      <button data-speed="0.5" aria-pressed="false">0.5×</button><button data-speed="1" aria-pressed="true">1×</button></div></div>
    <p class="caption">Drag to explore the movement. Simplified illustration only. Ask a coach for form guidance.</p>`)
  const slider=el('scrub'), button=el('playRep')
  let frame,speed=1,phase=0
  el('speeds').onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    speed=+b.dataset.speed
    el('speeds').querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)))
  }
  function render(){el('figure').innerHTML=diagram(type,i,+slider.value/100)}
  function stop(){
    cancelAnimationFrame(frame)
    frame=null
    button.textContent='Play'
  }
  slider.oninput=()=>{stop();phase=Math.acos(1-slider.value/50);render()}
  button.onclick=()=>{
    if(frame)return stop()
    let previous=performance.now()
    function step(now){
      if(!el('sheet').open || document.hidden || reduced.matches || document.documentElement.classList.contains('still'))return stop()
      phase+=Math.max(0,now-previous)*speed/500
      previous=now
      slider.value=Math.round(50-50*Math.cos(phase))
      render()
      frame=requestAnimationFrame(step)
    }
    button.textContent='Pause'
    frame=requestAnimationFrame(step)
  }
  el('sheet').addEventListener('close',stop,{once:true})
  button.hidden=reduced.matches || document.documentElement.classList.contains('still')
  el('speeds').parentElement.hidden=button.hidden
  render()
  if(!button.hidden)button.click()
}
