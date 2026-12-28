const {test} = require('node:test')
const assert = require('node:assert/strict')
const {parse,open} = require('./storage.js')
const example = {
  profile:{name:'',age:23,weight:70,height:175,goal:'Lean muscle',diet:'Non-vegetarian',income:0,stepsGoal:5000},
  checks:{'2026-04-23-Gym':true},steps:{'2026-04-23':5420},runs:{},
  expenses:[{name:'Metro',amount:20,cycle:'daily',days:22}]
}

function memory(raw=null){
  return {getItem:()=>raw, setItem:(_,value)=>{raw=value}}
}

test('local backups round-trip without a migration',()=>{
  const storage = memory(JSON.stringify(example))
  const planner = open(storage,'key',{})
  assert.deepEqual(parse(planner.backup()),example)
  planner.commit({...example,expenses:[]})
  assert.deepEqual(open(storage,'key',{}).value.expenses,[])
})

test('reject malformed nested fields before offering to replace user data',()=>{
  for(const patch of [
    {profile:{}},{steps:{'2026-02-31':1}},{runs:{'2026-02-28':-1}},
    {checks:{'2026-01-02-Dev':'yes'}},{expenses:[null]},
    {expenses:[{...example.expenses[0],days:32}]}
  ]) assert.throws(()=>parse(JSON.stringify({...example,...patch})))
})

test('unreadable data is exportable until a deliberate restore',()=>{
  const storage = memory('{oops')
  const planner = open(storage,'key',example)
  assert.ok(planner.damaged)
  assert.throws(()=>planner.commit(example))
  assert.equal(planner.backup(),'{oops')
  planner.commit(example,true)
  assert.deepEqual(parse(planner.backup()),example)
})

test('quota errors leave the last good snapshot intact',()=>{
  const storage = memory(JSON.stringify(example))
  const planner = open(storage,'key',{})
  storage.setItem = ()=>{throw Error('Quota')}
  assert.throws(()=>planner.commit({...example,steps:{}}),/Quota/)
  assert.deepEqual(planner.value,example)
})

test('stale tabs cannot replace a newer snapshot',()=>{
  const storage = memory()
  const first = open(storage,'key',example)
  const second = open(storage,'key',example)
  first.commit(example)
  assert.throws(()=>second.commit({...example,expenses:[]}),/Another tab/)
  assert.deepEqual(parse(storage.getItem()),example)
})

test('a bad update cannot replace the last readable planner',()=>{
  const storage=memory(JSON.stringify(example))
  const planner=open(storage,'key',{})
  assert.throws(()=>planner.commit({...example,runs:{'2026-05-04':NaN}}),/Invalid activity/)
  assert.deepEqual(parse(storage.getItem()),example)
  assert.deepEqual(planner.value,example)
})
