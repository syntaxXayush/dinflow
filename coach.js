'use strict'

const coach=((activity,journey,routines)=>{
  const quests=[
    {title:'Find your rhythm',target:3,unit:'active days',hint:'Check in on three different days.'},
    {title:'Round trip',target:4,unit:'habits',hint:'Try each of the four habits at least once.'},
    {title:'Twelve little wins',target:12,unit:'check-ins',hint:'Collect twelve check-ins in a week.'}
  ]
  const badges=[
    ['First light','Make your first check-in.','M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z'],
    ['Full bloom','Complete all four goals in one day.','M12 12C-1 11 3-4 12 8 21-4 25 11 12 12 25 13 21 28 12 16 3 28-1 13 12 12Z'],
    ['On a roll','Log any habit three days in a row.','M14 2L4 14h6l-1 8 11-13h-7z'],
    ['Orbit','Reach 100 XP.','M2 12a10 10 0 1 1 20 0 10 10 0 1 1-20 0M2 15L22 9'],
    ['Trailblazer','Finish this week’s challenge.','M5 22V3h14l-3 5 3 5H5']
  ]
  function report(state,now=new Date()){
    const key=activity.iso(now)
    const day=(now.getDay()+6)%7
    const start=activity.iso(activity.daysAgo(now,day))
    const end=activity.daysAgo(now,day-6)
    const counts=new Map(), types=new Set()
    let weekly=0,active=0,run=0,best=0,last
    for(const [id,value] of Object.entries(state.checks)){
      const date=id.slice(0,10)
      if(!value || date>key)continue
      counts.set(date,(counts.get(date)||0)+1)
      if(date>=start){weekly++;types.add(id.slice(11))}
    }
    for(const date of [...counts.keys()].sort()){
      if(date>=start)active++
      run=activity.iso(activity.daysAgo(new Date(date+'T12:00:00'),1))===last?run+1:1
      best=Math.max(run,best)
      last=date
    }
    const which=state.profile.quest||0
    const challenge=quests[which]
    const score=[active,types.size,weekly][which]
    const {total,level}=journey.progress(state.checks,key)
    const earned=[total>0,[...counts.values()].includes(4),best>=3,total>=10,score>=challenge.target]
    return {xp:total*10,level,which,challenge,score,earned,best,start,end,weekly,active}
  }

  function next(state,now=new Date()){
    const key=activity.iso(now)
    const pending=activity.habits.filter(h=>!state.checks[key+'-'+h])
    const steps=Math.max(0,state.profile.stepsGoal-(state.steps[key]||0))
    const logged=state.practice?.[key]?.minutes||0
    const solves=state.solves?.[key]?.length||0
    const practiced=!!(solves || logged || state.practice?.[key]?.note?.trim())
    const focus=state.profile.goal==='Improve endurance'?'Move':'Gym'
    const priority=[steps===0 && 'Move',practiced && 'Dev',state.workouts?.[key]?.length && 'Gym',
      [8,12,13,19,20].includes(now.getHours()) && 'Food',focus,...pending]
    return {habit:priority.find(h=>pending.includes(h)),pending,steps,logged,solves,practiced}
  }

  // Use stable exercise IDs even when the visible list is reordered.
  function session(goal,length,items){
    const n=length==='short'?2:length==='full'?items.length:
      ({'Build muscle':5,'Lean muscle':4,'Maintain fitness':3,'Improve endurance':2})[goal]
    return items.slice(0,n)
  }

  function workout(state,key,size,mode=state.profile.session||'auto'){
    const current=state.workoutPlans?.[key]
    if(current && current.mode===mode)return current
    const {group}=routines
    const ids=Array.from({length:size},(_,i)=>i)
    const completed=ids.filter(i=>state.workouts?.[key]?.includes(i))
    const target=session(state.profile.goal,mode,ids).length
    const recent=Object.keys(state.workouts||{})
      .filter(d=>d<key && group(d)===group(key) && state.workouts[d].length)
      .sort().reverse().slice(0,3)
    const rank=i=>recent.reduce((score,d,j)=>score+(state.workouts[d].includes(i)?4>>j:0),0)
    // Keep at least one main movement. Rotate less recent accessories in.
    const ordered=ids.slice(1).sort((a,b)=>rank(a)-rank(b)||a-b)
    const selection=[...new Set([...completed,0,...ordered])]
    const count=Math.max(target,completed.length)
    return {mode,ids:selection.slice(0,count).sort((a,b)=>a-b)}
  }

  function logExercise(state,key,size,id,checked){
    const plan=workout(state,key,size)
    if(!plan.ids.includes(id))throw RangeError('Exercise outside this session')
    const done=new Set((state.workouts?.[key]||[]).filter(i=>plan.ids.includes(i)))
    if(checked)done.add(id)
    else done.delete(id)
    return {...state,workouts:{...state.workouts,[key]:[...done]},
      workoutPlans:{...state.workoutPlans,[key]:plan}}
  }

  function codingSummary(state,key){
    const entry=state.practice?.[key]
    const solves=state.solves?.[key]?.length||0
    return [solves && solves+' solved',entry?.minutes && entry.minutes+' min'].filter(Boolean).join(' · ') ||
      (entry?.note?.trim()?'Note saved':'')
  }

  // A peak is counted only after a low sample and a minimum separation.
  function counter(){
    let baseline,armed=false,last=-Infinity,total=0
    return (value,ms)=>{
      if(!Number.isFinite(value) || !Number.isFinite(ms))return total
      baseline??=value
      const delta=value-baseline
      baseline+=delta*.1
      if(delta<.25)armed=true
      if(delta>1.4 && armed && ms-last>=300){
        total++
        last=ms
        armed=false
      }
      return total
    }
  }

  function events(rows,user,repo,now=new Date()){
    const first=activity.iso(activity.daysAgo(now,97)),last=activity.iso(now)
    const days=new Map()
    for(const row of rows){
      if(!['PushEvent','PullRequestEvent','PullRequestReviewEvent'].includes(row.type))continue
      if(row.actor?.login?.toLowerCase()!==user.toLowerCase())continue
      const date=new Date(row.created_at)
      const key=activity.iso(date)
      if(!Number.isFinite(+date)||key<first||key>last)continue
      const d=days.get(key)||{key,count:0,linked:0}
      d.count++
      if(repo && row.type==='PushEvent' && row.repo?.name?.toLowerCase()===(user+'/'+repo).toLowerCase())d.linked++
      days.set(key,d)
    }
    return [...days.values()].sort((a,b)=>b.key.localeCompare(a.key))
  }
  return {report,next,session,workout,logExercise,codingSummary,counter,quests,badges,events}
})(typeof module==='undefined'?activity:require('./activity.js'),typeof module==='undefined'?journey:require('./journey.js'),
  typeof module==='undefined'?routines:require('./catalog.js'))
if(typeof module!=='undefined')module.exports=coach
