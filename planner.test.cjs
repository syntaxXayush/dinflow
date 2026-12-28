const {test} = require('node:test')
const assert = require('node:assert/strict')
const {budget,monthly,rank,greeting} = require('./planner.js')
const {parse} = require('./storage.js')

test('daily and monthly expenses use paise and do not accumulate floating point errors',()=>{
  const costs = [{cycle:'daily',amount:20,days:22},{cycle:'daily',amount:50,days:22}]
  assert.deepEqual(budget(25000,costs),{left:23460,spent:1540})
  assert.equal(monthly({cycle:'monthly',amount:250,days:22}),250)
  assert.deepEqual(budget(0.2,[{amount:0.1,days:3,cycle:'daily'}]),{left:-0.1,spent:0.3})
})
test('kitchen results respect diet and count distinct ingredients',()=>{
  const recipes=[{d:'Vegetarian',i:['rice']},{d:'Non-vegetarian',i:['eggs','rice']},{d:'Vegetarian',i:['rice','peas']}]
  const ranked=rank(recipes,'Vegetarian','rice, RICE, peas')
  assert.deepEqual(ranked.map(r=>r.score),[2,1])
  assert.equal(recipes[0].score,undefined)
})
test('greeting matches the local part of the day',()=>{
  assert.deepEqual([2,7,13,18].map(greeting),['Hello','Good morning','Good afternoon','Good evening'])
})
test('optional session details round-trip alongside existing backups',()=>{
  const day='2026-12-28'
  const data={
    profile:{name:'',age:23,weight:70,height:175,goal:'Lean muscle',diet:'Non-vegetarian',income:0,stepsGoal:5000},
    checks:{},runs:{},steps:{},expenses:[],
    practice:{[day]:{minutes:42,note:'Worked on arrays'}},workouts:{[day]:[0,2]}
  }
  assert.deepEqual(parse(JSON.stringify(data)),data)
  for(const patch of [
    {practice:{[day]:{minutes:1441,note:''}}},{practice:{[day]:null}},
    {workouts:{[day]:[5]}},{workouts:{[day]:'wrong type'}}
  ]) assert.throws(()=>parse(JSON.stringify({...data,...patch})))
})
