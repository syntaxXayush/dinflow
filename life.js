'use strict'

// Pure calendar, import and route logic shared with the test suite.
const life=((calendar)=>{
  const moods=['Happy','Calm','Grateful','Tired','Low']
  const metrics={
    steps:['Steps',10000000,true],kcal:['Active kcal',100000,false],
    bpm:['Heart rate (bpm)',350,false],sleep:['Sleep (hours)',24,false],
    workouts:['Workouts',1000,true]
  }
  const between=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max
  const shape=(obj,keys)=>obj && typeof obj==='object' && !Array.isArray(obj) &&
    Object.keys(obj).every(k=>keys.includes(k))
  const validDate=d=>typeof d==='string' && /^(19|20)\d\d-\d\d-\d\d$/.test(d) &&
    calendar.iso(new Date(d+'T12:00:00'))===d
  const time=t=>typeof t==='string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t)
  const check=(ok,msg)=>{if(!ok)throw Error(msg)}

  // Accept daily totals only. A repeated import replaces the same fields.
  function health(raw,day,limit){
    const str=raw.trim()
    check(str && str.length<=8192,'Paste a step total or one day of JSON.')
    let obj
    if(/^\d+$/.test(str))obj={steps:Number(str)}
    else try{obj=JSON.parse(str)}catch{throw Error('Use digits without separators or a JSON object.')}
    check(shape(obj,['date',...Object.keys(metrics)]),'Only date, steps, kcal, bpm, sleep and workouts are supported.')
    const date=obj.date===undefined?day:obj.date
    check(validDate(date)&&date<=limit,'Choose a valid date up to today.')
    const values={}
    for(const [key,[label,max,whole]] of Object.entries(metrics)){
      if(!Object.hasOwn(obj,key))continue
      const n=obj[key]
      check(between(n,key==='bpm'?1:0,max)&&(!whole||Number.isInteger(n)),'Check '+label+'. Use a number up to '+max+'.')
      values[key]=n
    }
    check(Object.keys(values).length,'Include at least one daily total.')
    return {date,values}
  }
  function visit(v){
    return shape(v,['name','from','to','points']) && typeof v.name==='string' &&
      v.name.trim() && v.name.length<=72 && time(v.from) && (v.to===''||time(v.to)&&v.to>=v.from) &&
      Array.isArray(v.points) && v.points.length<=1500 &&
      v.points.every(p=>Array.isArray(p)&&p.length===2&&between(p[0],-90,90)&&between(p[1],-180,180))
  }
  function validate(d){
    check(shape(d,['date','moment','visits','health'])&&validDate(d.date),'Invalid day')
    if(d.moment!==undefined){
      const m=d.moment
      check(shape(m,['text','mood','photo']) && typeof m.text==='string' && m.text.trim() &&
        m.text.length<=500 && moods.includes(m.mood) && typeof m.photo==='string' &&
        (!m.photo || m.photo.length<=260000 && /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(m.photo)),'Invalid memory')
    }
    if(d.visits!==undefined)check(Array.isArray(d.visits)&&d.visits.length<=100&&d.visits.every(visit),'Invalid place or visit time')
    if(d.health!==undefined){
      check(shape(d.health,Object.keys(metrics)),'Invalid health record')
      health(JSON.stringify(d.health),d.date,d.date)
    }
    return d
  }
  function readBackup(text){
    const b=JSON.parse(text)
    check(b?.format==='dinflow-life-1' && Array.isArray(b.days) &&
      new Set(b.days.map(d=>d.date)).size===b.days.length,'Invalid Life backup')
    return b.days.map(validate)
  }
  function metres(a,b){
    const rad=Math.PI/180, sin=n=>Math.sin(n*rad/2)**2
    const h=sin(b[0]-a[0])+Math.cos(a[0]*rad)*Math.cos(b[0]*rad)*sin(b[1]-a[1])
    return 12742000*Math.asin(Math.sqrt(Math.min(1,h)))
  }
  function distance(points){
    return points.reduce((sum,p,i)=>i?sum+metres(points[i-1],p):0,0)
  }
  function wrap(state,days,month,end){
    const inMonth=k=>k.startsWith(month+'-')&&k<=end
    const counts={steps:0,km:0,solves:0,minutes:0,visits:0,metres:0,days:0,checks:0,memories:0}
    for(const h of calendar.habits)counts[h]=0
    const logged=new Set()
    for(const [id,v] of Object.entries(state.checks)){
      const key=id.slice(0,10)
      if(!v||!inMonth(key))continue
      counts[id.slice(11)]++
      counts.checks++
      logged.add(key)
    }
    counts.days=logged.size
    const sum=(log,value=x=>x)=>Object.entries(log||{}).reduce((n,[k,v])=>n+(inMonth(k)?value(v):0),0)
    counts.minutes=sum(state.practice,v=>v.minutes)
    counts.solves=sum(state.solves,v=>v.length)
    counts.km=sum(state.runs)
    const steps={...state.steps}
    for(const d of days.filter(d=>inMonth(d.date))){
      if(d.moment)counts.memories++
      if(d.health?.steps!==undefined)steps[d.date]=d.health.steps
      for(const v of d.visits||[]){
        counts.visits++
        counts.metres+=distance(v.points)
      }
    }
    counts.steps=sum(steps)
    return counts
  }
  return {validate,validDate,readBackup,moods,metrics,health,metres,distance,wrap}
})(typeof module==='undefined'?activity:require('./activity.js'))
if(typeof module!=='undefined')module.exports=life
