'use strict'

// Small, independent timelines. Only animations created here are cancelled.
function createMotion(reduced, initialPause, root, trigger){
  const running = new Set()
  const ease = 'cubic-bezier(.18,.8,.25,1)'
  let paused = initialPause
  const still = () => paused || reduced.matches || document.hidden
  function stop(){
    for(const item of running) item.cancel()
    running.clear()
  }
  function sync(){
    root.classList.toggle('still', still())
    trigger.hidden = reduced.matches
    trigger.setAttribute('aria-label', paused ? 'Play animations' : 'Pause animations')
    trigger.title = paused ? 'Play animations' : 'Pause animations'
    trigger.innerHTML = icon(paused ? 9 : 8)
    if(still()){
      stop()
      document.getElementById('pip').getAnimations?.({subtree:true}).forEach(animation=>animation.cancel())
    }
  }
  trigger.onclick = () => {
    paused = !paused
    try { localStorage.setItem('dinflow-still', paused ? 'yes' : 'no') } catch { /* Session only. */ }
    sync()
  }
  reduced.addEventListener('change',sync)
  document.addEventListener('visibilitychange',sync)
  sync()

  function play(node,frames,ms,delay=0,easing=ease){
    if(still() || !node?.animate) return
    const effect = node.animate(frames,{duration:ms, delay, easing, fill:'backwards'})
    running.add(effect)
    effect.onfinish = effect.oncancel = () => running.delete(effect)
    return effect
  }

  // Sample a damped spring once, then let the browser interpolate transforms.
  const spring = Array.from({length:31},(_,i)=>{
    const t = i/30
    const rest = i===30 ? 0 : Math.exp(-6*t)*(Math.cos(11*t)+6/11*Math.sin(11*t))
    return {transform:`translateY(${rest*14}px) rotate(${-rest*6}deg) scale(${1-.13*rest})`}
  })
  let pill,observedDock
  function highlightNav(animate=false){
    const dock=document.querySelector('#tabs .dock')
    if(!dock)return
    if(!pill){
      pill=document.createElement('span')
      pill.className='navPill'
      pill.setAttribute('aria-hidden','true')
      dock.prepend(pill)
      observedDock=new ResizeObserver(()=>highlightNav())
      observedDock.observe(dock)
      dock.querySelectorAll('button').forEach(b=>observedDock.observe(b))
    }
    const current=dock.querySelector('[aria-current]')
    const old=pill.hidden?null:pill.getBoundingClientRect()
    pill.hidden=!current
    if(!current)return
    const x=current.offsetLeft,y=current.offsetTop
    const width=current.offsetWidth,height=current.offsetHeight
    const previous=pill.offsetLeft
    Object.assign(pill.style,{left:x+'px',top:y+'px',width:width+'px',height:height+'px'})
    if(!animate || !old?.width || !width || previous===x)return
    play(pill,[
      {transform:`translateX(${previous-x}px) scaleX(${old.width/width})`},
      {transform:'translateX(0) scaleX(1)'}
    ],370,0,'cubic-bezier(.21,.88,.28,1.08)')
  }
  function enter(){
    stop()
    highlightNav(true)
    if(still())return
    play(document.getElementById('pip'),spring,620,0,'linear')
    play(document.querySelector('#tabs [aria-current] svg'),spring,410,0,'linear')
    play(document.getElementById('title'),[{opacity:.25,transform:'translateY(6px)'},{opacity:1,transform:'none'}],270)
    document.querySelectorAll('#view .card').forEach((node,i)=>{
      play(node,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],360,i*46)
    })
    document.querySelectorAll('.action .badge').forEach((node,i)=>play(node,spring,480,55+i*42,'linear'))
  }
  function cheer(complete=false){
    const actor = document.getElementById('pip')
    if(still() || !actor.animate) return
    play(actor,[{transform:'none'},{transform:'translateY(3px)',offset:.16},
      {transform:'translateY(-10px) rotate(5deg)',offset:.5},{transform:'none'}],520,0,'ease-in-out')
    const orbit = document.getElementById('orbit')
    const count = complete ? 18 : 9
    const radius = orbit.clientWidth*.46
    for(let j=0; j<count; j++){
      const angle = Math.PI*2*j/count
      const bit = document.createElement('i')
      bit.className = 'burst'
      bit.setAttribute('aria-hidden','true')
      bit.style.background = complete ? ['#fff','#ffdd39','#ff66ac'][j%3] : ['#fff','#8445e8','#ff51a3'][j%3]
      orbit.appendChild(bit)
      const at = d=>`translate(${Math.cos(angle)*d}px,${Math.sin(angle)*d}px) rotate(${d*4}deg)`
      const animation = play(bit,[{transform:at(radius*.45),opacity:0},{opacity:1,offset:.23},
        {transform:at(radius*(1+j%3*.15)),opacity:0}],640+j%3*64)
      if(animation) animation.finished.then(()=>bit.remove(),()=>bit.remove())
      else bit.remove()
    }
  }
  const pip=document.getElementById('pip')
  function neutral(){
    pip.style.removeProperty('--tilt')
    pip.style.removeProperty('--lean')
  }
  pip.addEventListener('pointermove',event=>{
    if(still() || event.pointerType!=='mouse')return
    const bounds=pip.getBoundingClientRect()
    const x=(event.clientX-bounds.left)/bounds.width-.5
    const y=(event.clientY-bounds.top)/bounds.height-.5
    // CSS interpolates from the current pose without restarting the idle loop.
    pip.style.setProperty('--tilt',(x*10)+'deg')
    pip.style.setProperty('--lean',`${x*8}px ${y*5}px`)
  })
  pip.addEventListener('pointerleave',neutral)
  pip.addEventListener('pointercancel',neutral)
  document.addEventListener('visibilitychange',neutral)
  reduced.addEventListener('change',neutral)
  trigger.addEventListener('click',neutral)
  return {enter,cheer,play}
}
