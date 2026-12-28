'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const coach=require('./coach.js')
const routines=require('./catalog.js')
const {parse}=require('./storage.js')
const vm=require('node:vm')
const fs=require('node:fs')
const monday='2026-12-28'
function planner(){
  return {profile:{name:'Pip',age:22,height:170,weight:60,income:0,diet:'Vegetarian',
    goal:'Lean muscle',session:'short',stepsGoal:5000},runs:{},steps:{},checks:{},expenses:[]}
}
function history(state){
  const context=vm.createContext({routines,state,shortDate:{format:()=>monday},icon:()=>'',
    document:{addEventListener(){}},window:{addEventListener(){}}})
  vm.runInContext(fs.readFileSync('training.js','utf8'),context)
  return context.gymHistory()
}
test('a two-exercise session stays 2/2 after a goal change and backup restore',()=>{
  let state=planner()
  for(const id of [0,1])state=coach.logExercise(state,monday,5,id,true)
  state.profile.goal='Build muscle'
  state.profile.session='full'
  const restored=parse(JSON.stringify(state))
  assert.match(history(restored),/2 \/ 2/)
  assert.deepEqual(restored.workoutPlans[monday].ids,[0,1])
})
test('older workouts without a recorded target do not invent a denominator',()=>{
  const old={...planner(),workouts:{[monday]:[0,1]}}
  assert.match(history(parse(JSON.stringify(old))),/2 completed/)
  assert.doesNotMatch(history(old),/2 \/ 5/)
})
test('quick workouts rotate accessories by history without moving the completed exercise',()=>{
  const state={...planner(),workouts:{'2026-12-24':[0,1],'2026-12-25':[0,2]}}
  const {ids}=coach.workout(state,monday,5)
  assert.deepEqual(ids,[0,2])
  const logged=coach.logExercise(state,monday,5,2,true)
  assert.deepEqual(logged.workouts[monday],[2])
  assert.match(history(logged),/Incline dumbbell press/)
  assert.deepEqual(coach.workout(logged,monday,5,'full').ids,[0,1,2,3,4])
  assert.throws(()=>coach.logExercise(logged,monday,5,1,true))
})
test('the backup validator rejects mismatched IDs and duplicate or impossible plans',()=>{
  const data=coach.logExercise(planner(),monday,5,0,true)
  for(const ids of [[1,2],[0,0],[0,5],[],[0,'3']]){
    const changed={...data,workoutPlans:{[monday]:{mode:'short',ids}}}
    assert.throws(()=>parse(JSON.stringify(changed)))
  }
  const day='2026-12-27'
  assert.throws(()=>parse(JSON.stringify({...planner(),workouts:{[day]:[0]},
    workoutPlans:{[day]:{mode:'short',ids:[0,2]}}})))
})
test('Pip recognises a logged solve without inventing minutes or a Dev check-in',()=>{
  const now=new Date(2026,11,28,10)
  const state={...planner(),solves:{[monday]:['Two Sum']}}
  const next=coach.next(state,now)
  assert.equal(next.habit,'Dev')
  assert.equal(next.practiced,true)
  assert.equal(next.logged,0)
  assert.equal(coach.codingSummary(state,monday),'1 solved')
  assert.equal(coach.report(state,now).xp,0)
  state.checks[monday+'-Dev']=true
  assert.notEqual(coach.next(state,now).habit,'Dev')
})
test('manual workout switches retain already checked movements and never affect another date',()=>{
  const state={...planner(),workouts:{[monday]:[2,3,4]}}
  assert.deepEqual(coach.workout(state,monday,5,'short').ids,[2,3,4])
  assert.deepEqual(coach.workout(state,'2026-12-29',4,'short').ids,[0,1])
})
