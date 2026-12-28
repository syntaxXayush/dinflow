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
  function enter(){
    if(still()) return
    stop()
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
  return {enter,cheer,play}
}
