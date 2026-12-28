'use strict'

const plannerData = ((activity,journey,routines) => {
  const record = x => !!x && typeof x === 'object' && !Array.isArray(x)
  const numeric = x => Number.isFinite(x) && x >= 0
  const validDay = key => /^\d{4}-\d\d-\d\d$/.test(key) &&
    activity.iso(new Date(key+'T12:00:00')) === key
  const validLog = (log, check) => record(log) &&
    Object.entries(log).every(([key,value])=>validDay(key) && check(value))

  function parse(raw){
    const data = JSON.parse(raw)
    const p = data?.profile
    if(!record(p) || typeof p.name!=='string' ||
      !['age','weight','height','income','stepsGoal'].every(key=>numeric(p[key])) ||
      !['Vegetarian','Non-vegetarian'].includes(p.diet) ||
      !['Lean muscle','Build muscle','Improve endurance','Maintain fitness'].includes(p.goal))
      throw Error('Invalid profile')
    const validChecks = record(data.checks) && Object.entries(data.checks).every(([key,v])=>
      typeof v==='boolean' && key[10]==='-' && validDay(key.slice(0,10)) && activity.habits.includes(key.slice(11)))
    if(!validChecks || !validLog(data.steps,numeric) || !validLog(data.runs,numeric))
      throw Error('Invalid activity history')
    if(!Array.isArray(data.expenses) || !data.expenses.every(e=>
      record(e) && typeof e.name==='string' && numeric(e.amount) &&
      (e.category===undefined || journey.categories.includes(e.category)) &&
      ['daily','monthly'].includes(e.cycle) && (e.cycle==='monthly' || (Number.isInteger(e.days) && e.days>=1 && e.days<=31))))
      throw Error('Invalid expenses')
    if(data.workouts!==undefined && !validLog(data.workouts,items=>
      Array.isArray(items) && items.every(i=>Number.isInteger(i) && i>=0 && i<5)))
      throw Error('Invalid workout history')
    if(data.workoutPlans!==undefined){
      if(!validLog(data.workoutPlans,item=>record(item) && ['full','short','auto'].includes(item.mode) &&
        Array.isArray(item.ids) && item.ids.length>0 && item.ids.length<=5 &&
        new Set(item.ids).size===item.ids.length))throw Error('Invalid session plan')
      for(const [key,{ids}] of Object.entries(data.workoutPlans)){
        const size=routines.size(key)
        if(!ids.every(i=>Number.isInteger(i) && i>=0 && i<size) ||
          !data.workouts?.[key]?.every(i=>ids.includes(i)))throw Error('Workout and plan do not match')
      }
    }
    if(data.practice!==undefined && !validLog(data.practice,entry=>
      record(entry) && typeof entry.note==='string' && entry.note.length<=240 &&
      Number.isInteger(entry.minutes) && entry.minutes>=0 && entry.minutes<=1440))
      throw Error('Invalid coding history')
    if((p.quest!==undefined && ![0,1,2].includes(p.quest)) ||
      (p.session!==undefined && !['auto','short','full'].includes(p.session)) ||
      (data.solves!==undefined && !validLog(data.solves,items=>Array.isArray(items) &&
        items.length<=100 && items.every(s=>typeof s==='string' && s.length<=100))) ||
      (p.savings!==undefined && !numeric(p.savings)) ||
      (p.outfit!==undefined && !journey.outfits.includes(p.outfit)) ||
      (p.night!==undefined && typeof p.night!=='boolean') ||
      (p.ready!==undefined && typeof p.ready!=='boolean') ||
      (data.menus!==undefined && !journey.validMenus(data.menus)))
      throw Error('Invalid preferences or meal plan')
    return data
  }

  // A failed write must not leave the UI ahead of the saved data.
  function open(storage, key, blank){
    let raw = storage.getItem(key)
    let current = structuredClone(blank)
    let damaged = false
    if(raw!==null){
      try { current = parse(raw) } catch { damaged = true }
    }
    function commit(next,restore=false){
      if(damaged && !restore) throw Error('Export the unreadable data or import a valid backup in Profile.')
      if(storage.getItem(key)!==raw) throw Error('Another tab changed your planner. Reload before saving.')
      const text = JSON.stringify(next)
      // Only replace a working snapshot if it can be loaded on the next start.
      const validated = parse(text)
      storage.setItem(key,text)
      damaged = false
      current = validated
      raw = text
    }
    return {get value(){return current},get damaged(){return damaged},backup:()=>damaged?raw:JSON.stringify(current,null,2),commit}
  }
  return {parse,open}
})(typeof module === 'undefined' ? activity : require('./activity.js'),
  typeof module === 'undefined' ? journey : require('./journey.js'),
  typeof module === 'undefined' ? routines : require('./catalog.js'))
if(typeof module!=='undefined') module.exports = plannerData
