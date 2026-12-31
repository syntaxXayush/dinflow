'use strict'

// Web Mercator projection in CSS pixels. Draw the route locally first.
// Street tiles load only when requested, with normal browser caching.
const lifeMap=(()=>{
  let tracking=null,selected=-1,currentDate,streets=false
  const now=()=>new Date().toTimeString().slice(0,5)
  const km=points=>fmt(life.distance(points)/1000)+' km'
  function project([lat,lon]){
    const y=Math.max(-85.0511,Math.min(85.0511,lat))*Math.PI/180
    return [(lon+180)/360,(1-Math.asinh(Math.tan(y))/Math.PI)/2]
  }
  function plot(visits){
    const box=el('routeMap')
    if(!box)return
    const points=visits.flatMap(v=>v.points)
    if(!points.length){
      el('fitMap').disabled=true
      box.style.touchAction='pan-y'
      box.innerHTML='<div class="noRoute"><span>⌖</span><b>No pins for this day</b><small>Add a place or start a walk.</small></div>'
      return
    }
    el('fitMap').disabled=false
    box.style.touchAction='none'
    let x0=1,x1=0,y0=1,y1=0
    const segments=visits.map(v=>v.points.map(p=>{
      const [x,y]=project(p)
      x0=Math.min(x0,x);x1=Math.max(x1,x)
      y0=Math.min(y0,y);y1=Math.max(y1,y)
      return [x,y]
    }))
    let cx=(x0+x1)/2,cy=(y0+y1)/2
    const w=box.clientWidth,h=box.clientHeight
    let zoom=Math.min(16,Math.max(1,Math.floor(Math.log2(Math.min((w-84)/(x1-x0),(h-88)/(y1-y0))/256))))
    if(segments[selected]?.length){
      ;[cx,cy]=segments[selected].at(-1)
      zoom=Math.max(zoom,15)
    }
    function paint(){
      const n=2**zoom,size=256*n,left=cx*size-w/2,top=cy*size-h/2
      let tiles=''
      if(streets){
        for(let i=Math.floor(left/256);i*256<left+w;i++){
          for(let j=Math.floor(top/256);j*256<top+h;j++){
            if(j<0||j>=n)continue
            tiles+=`<img alt="" width="256" height="256" referrerpolicy="origin" style="left:${i*256-left}px;top:${j*256-top}px" src="https://tile.openstreetmap.org/${zoom}/${(i%n+n)%n}/${j}.png">`
          }
        }
      }
      const line=segments.map(segment=>segment.length>1?
        `<polyline points="${segment.map(([x,y])=>(x*size-left).toFixed(1)+','+(y*size-top).toFixed(1)).join(' ')}"/>`:'').join('')
      const pins=segments.map((s,i)=>{
        if(!s.length)return ''
        const [x,y]=s.at(-1)
        return `<button class="mapPin" style="left:${x*size-left}px;top:${y*size-top}px" data-pin="${i}" aria-label="View ${safe(visits[i].name)}">${i+1}</button>`
      }).join('')
      box.innerHTML=tiles+`<svg class="paths" width="100%" height="100%" aria-hidden="true">${line}</svg>${pins}
        <div class="mapZoom"><button aria-label="Zoom in" data-zoom="1">+</button><button aria-label="Zoom out" data-zoom="-1">−</button></div>
        ${streets?'<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>':'<small>Route only · North up</small>'}`
      box.querySelectorAll('img').forEach(img=>img.onerror=()=>{
        img.hidden=true
        if(box.contains(img))el('mapNote').textContent='Street tiles unavailable. Your route still works offline.'
      })
    }
    let drag
    box.onpointerdown=e=>{
      if(e.target.closest('button,a'))return
      box.setPointerCapture(e.pointerId)
      drag=[e.clientX,e.clientY]
    }
    box.onpointerup=e=>{
      if(!drag)return
      cx=Math.min(1,Math.max(0,cx+(drag[0]-e.clientX)/(256*2**zoom)))
      cy=Math.min(1,Math.max(0,cy+(drag[1]-e.clientY)/(256*2**zoom)))
      drag=null
      paint()
    }
    box.onpointercancel=()=>{drag=null}
    box.onclick=e=>{
      const b=e.target.closest('button')
      if(!b)return
      if(b.dataset.zoom){zoom=Math.max(1,Math.min(18,zoom+Number(b.dataset.zoom)));paint()}
      if(b.dataset.pin!==undefined)el('visit'+b.dataset.pin)?.focus()
    }
    paint()
    const replay=el('replayRoute')
    replay.hidden=!segments.some(s=>s.length>1)
    replay.onclick=()=>{
      const lines=[...box.querySelectorAll('polyline')]
      const len=lines.reduce((total,l)=>total+l.getTotalLength(),0)
      if(!len)return
      let delay=0
      for(const l of lines){
        const distance=l.getTotalLength(),duration=2400*distance/len
        l.getAnimations().forEach(a=>a.cancel())
        motion.play(l,[{strokeDasharray:distance+' '+distance,strokeDashoffset:distance},
          {strokeDasharray:distance+' '+distance,strokeDashoffset:0}],duration,delay,'linear')
        delay+=duration
      }
    }
  }
  function view(day){
    const visits=day.visits||[]
    const recent=lifeStore.days.filter(d=>d.visits?.length).slice(0,30)
    return `<div class="split lifeSplit"><section class="card">
      <div class="heading"><h2>My map</h2><span class="tag">${visits.length} ${visits.length===1?'stop':'stops'}</span></div>
      <div id="routeMap" role="group" aria-label="Route map. Drag to pan or choose a stop below."></div>

      <div class="heading"><button class="textButton" id="tiles" ${!visits.some(v=>v.points.length)?'disabled':''}>${streets?'Hide streets':'Show streets'}</button>
      <button class="textButton" id="replayRoute" hidden>Replay</button><button class="textButton" id="fitMap">Fit day</button></div>
      <div class="buttons"><button class="primary" id="addVisit">${icon(13)} Add place</button>
      ${day.date===today()?`<button id="trackTrip" class="secondary">${icon(2)} Track walk</button>`:''}</div>
      <small id="mapNote">Showing streets requests visible tiles from OpenStreetMap.</small>
      <p id="trackNote" class="caption" role="status">Keep Dinflow visible to record a walk. Switching pages or locking stops GPS.</p>
      </section><aside><section class="card"><h2>Timeline</h2>
      ${visits.map((v,i)=>`<div class="visit"><button id="visit${i}" data-locate="${i}"><span>${i+1}</span>
        <div><b>${safe(v.name)}</b><small>${v.from}${v.to?' – '+v.to:''} · ${v.points.length>1?km(v.points):v.points.length?'Map pin':'Manual'}</small></div></button>
        <button aria-label="Delete ${safe(v.name)}" data-forget="${i}" class="tool">${icon(14)}</button></div>`).join('')||
        '<p class="caption">Add a place with arrival and departure times. A GPS pin is optional.</p>'}
      </section><section class="card"><h2>Past journeys</h2><p class="caption">Latest 30 days with visits. Choose any earlier date above.</p>
      ${recent.map(d=>`<button class="row setting" data-pick="${d.date}">${d.date}<b>${d.visits.length} stops ${icon(7)}</b></button>`).join('')}</section></aside></div>`
  }
  function insert(key,v){
    return [...lifeStore.day(key).visits||[],v].sort((a,b)=>a.from.localeCompare(b.from))
  }
  const point=p=>[p.coords.latitude,p.coords.longitude].map(n=>+n.toFixed(5))
  const problem=e=>e.code===1?'Location permission denied. You can still add a place manually.':'GPS unavailable. Try again outside or add a place manually.'
  const options={enableHighAccuracy:true,maximumAge:0,timeout:20000}
  function addVisit(key){
    showSheet('Add a place',`<small>${lifeView.label(key)}</small>
      <form id="placeForm"><label class="field">Place name<input required name="place" maxlength="72" placeholder="Bookshop, gym, park…"></label>
      <div class="movement"><label class="field">Arrival<input required name="arrival" type="time" value="${now()}"></label>
      <label class="field">Left at (optional)<input type="time" name="left"></label></div>
      <button type="button" class="textButton" id="pinHere">Use current position</button>
      <small role="status" id="pinNote">No location attached.</small>
      <div class="buttons"><button class="primary" id="confirmVisit">Save place</button></div></form>`)
    let points=[]
    const form=el('placeForm'),pin=el('pinHere'),note=el('pinNote'),submit=el('confirmVisit')
    pin.onclick=()=>{
      if(points.length){
        points=[];note.textContent='Pin removed.';pin.textContent='Use current position';return
      }
      if(!navigator.geolocation){note.textContent='Location unavailable.';return}
      pin.disabled=submit.disabled=true
      note.textContent='Finding your position…'
      navigator.geolocation.getCurrentPosition(p=>{
        points=[point(p)]
        note.textContent='Position attached · ±'+Math.round(p.coords.accuracy)+' m'
        pin.textContent='Remove pin'
        pin.disabled=submit.disabled=false
      },e=>{note.textContent=problem(e);pin.disabled=submit.disabled=false},options)
    }
    form.onsubmit=async e=>{
      e.preventDefault()
      const {place,arrival,left}=form.elements
      const v={name:place.value.trim(),from:arrival.value,to:left.value,points}
      if(!v.name||v.to&&v.to<v.from){note.textContent='Check the name and times. Split overnight visits into two days.';return}
      submit.disabled=true
      try{
        await lifeStore.change(key,'visits',insert(key,v))
        if(form.isConnected)el('sheet').close()
        selected=-1
        draw()
        notify('Place saved')
      }catch(e){note.textContent=e.message;submit.disabled=false}
    }
  }
  function stop(message='Walk ended. Saved points are in your timeline.'){
    if(!tracking)return
    navigator.geolocation.clearWatch(tracking.id)
    tracking=null
    if(el('trackTrip')){
      el('trackTrip').textContent='Track walk'
      el('trackNote').textContent=message
      el('addVisit').disabled=false
    }
  }
  function start(key){
    const note=el('trackNote')
    if(!navigator.geolocation){note.textContent='Location unavailable.';return}
    const visit={name:'Walk',from:now(),to:now(),points:[]}
    const job={busy:false}
    tracking=job
    selected=-1
    let index=-1
    el('trackTrip').textContent='Stop walk'
    el('addVisit').disabled=true
    note.textContent='Waiting for GPS · Your route saves as you walk.'
    job.id=navigator.geolocation.watchPosition(async position=>{
      if(job!==tracking||job.busy)return
      if(document.hidden||today()!==key){stop();return}
      if(position.coords.accuracy>70){note.textContent='Waiting for a more accurate GPS fix…';return}
      const p=point(position),last=visit.points.at(-1)
      if(last&&life.metres(last,p)<Math.max(8,position.coords.accuracy/2))return
      visit.points.push(p)
      visit.to=now()
      const all=index===-1?insert(key,visit):[...lifeStore.day(key).visits]
      if(index===-1)index=all.indexOf(visit)
      all[index]=visit
      job.busy=true
      try{
        await lifeStore.change(key,'visits',all)
        if(job!==tracking){if(tab==='Journey')draw();return}
        note.textContent='Recording · '+km(visit.points)+' · '+visit.points.length+' GPS points saved'
        plot(all)
        if(visit.points.length>=1500){stop();draw();notify('Route saved. Start another walk to continue.')}
      }catch(e){stop(e.message)}
      finally{job.busy=false}
    },e=>{if(job===tracking){stop();draw();el('trackNote').textContent=problem(e)}},options)
  }
  function mount(key){
    stop()
    if(currentDate!==key){streets=false;selected=-1;currentDate=key}
    const visits=lifeStore.day(key).visits||[]
    const refresh=()=>plot(lifeStore.day(key).visits||[])
    plot(visits)
    el('fitMap').onclick=()=>{selected=-1;refresh()}
    el('tiles').onclick=e=>{
      if(!streets&&!confirm('Load street tiles from OpenStreetMap? The tile service will see your IP address and approximate map area.'))return
      streets=!streets
      e.currentTarget.textContent=streets?'Hide streets':'Show streets'
      refresh()
    }
    el('addVisit').onclick=()=>addVisit(key)
    if(el('trackTrip'))el('trackTrip').onclick=()=>{
      if(!tracking)return start(key)
      stop();draw();notify('Walk stopped')
    }
    document.querySelectorAll('[data-locate]').forEach(b=>b.onclick=()=>{
      const i=+b.dataset.locate
      if(!visits[i].points.length)return notify('No pin saved for this place.')
      selected=i;refresh();el('routeMap').scrollIntoView({block:'center'})
    })
    document.querySelectorAll('[data-forget]').forEach(b=>b.onclick=()=>{
      if(tracking)return notify('Stop your walk before deleting places.')
      if(confirm('Remove this visit and any GPS points?')){
        selected=-1
        lifeView.save(key,'visits',visits.filter((_,i)=>i!==+b.dataset.forget),'Visit removed')
      }
    })
  }
  function leave(){
    stop()
    streets=false
    selected=-1
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&tracking){stop();draw();el('trackNote').textContent='GPS stopped when Dinflow was hidden. Start a new walk to continue.'}
  })
  window.addEventListener('pagehide',leave)
  return {view,mount,stop:leave}
})()
