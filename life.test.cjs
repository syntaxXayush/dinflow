const {test}=require('node:test')
const assert=require('node:assert/strict')
const life=require('./life.js')

const date='2026-12-29'
const moment={text:'Rain & roses',mood:'Happy',photo:''}
const route={name:'Walk',from:'08:00',to:'08:30',points:[[12.97,77.59],[12.98,77.59]]}
const day={date,moment,visits:[route],health:{steps:6500,sleep:7.5}}
const archive=days=>JSON.stringify({format:'dinflow-life-1',days})
const parse=raw=>life.health(raw,date,date)

test('one daily total or a structured Shortcut file, retaining explicit zeroes',()=>{
  assert.deepEqual(parse(' 00127\n'),{date,values:{steps:127}})
  const data={date:'2026-12-28',steps:0,kcal:64.2,bpm:71,sleep:7.5,workouts:1}
  assert.deepEqual(parse(JSON.stringify(data)),{date:data.date,values:{steps:0,kcal:64.2,bpm:71,sleep:7.5,workouts:1}})
})
test('malformed, ambiguous or out of range imports fail before saving',()=>{
  for(const input of ['','6,000','-1','[200,300]','1.5','null','{}','{"steps":null}','{"bpm":0}',
    '{"steps":10000001}','{"workouts":-1}','{"sleep":25}','{"steps":"77"}','{"steps":24,"extra":"x"}',
    '{"steps":44,"date":"2026-02-29"}','{"date":"2026-12-31","steps":73}','0'.repeat(8193)])
    assert.throws(()=>parse(input),input)
})
test('Life backups round-trip independently of planner data',()=>{
  assert.deepEqual(life.readBackup(archive([day])),[day])
  assert.deepEqual(life.readBackup(archive([])),[])
  assert.throws(()=>life.readBackup(archive([day,day])))
  assert.throws(()=>life.readBackup('{"checks":{},"steps":{}}'))
})
test('reject invalid coordinates, time ranges, media and unexpected fields',()=>{
  for(const patch of [
    {date:'2026-13-01'},{visits:[{...route,points:[[100,0]]}]},{visits:[{...route,to:'07:30'}]},
    {visits:[{...route,from:'24:00'}]},{moment:{...moment,text:' '}},{moment:{...moment,mood:'<svg>'}},
    {moment:{...moment,photo:'https://external.invalid/a.jpg'}},{health:{steps:-8}},{profile:{}}
  ])assert.throws(()=>life.readBackup(archive([{...day,...patch}])))
})
test('distance uses successive fixes within each walk, including across the date line',()=>{
  assert.equal(life.distance([]),0)
  assert.equal(life.distance([[0,0]]),0)
  assert.equal(Math.round(life.distance(route.points)),1112)
  assert.equal(Math.round(life.metres([0,179.99],[0,-179.99])),2224)
})
test('Wrapped counts distinct active days, honours month boundaries and replaces overlapping steps',()=>{
  const state={checks:{[date+'-Gym']:true,[date+'-Dev']:true,[date+'-Move']:false,
    '2026-11-30-Move':true,'2026-12-30-Move':true},
    steps:{[date]:9100,'2026-12-01':200,'2026-11-30':1000},runs:{[date]:2.3},
    practice:{[date]:{minutes:15}},solves:{[date]:['a','b']}}
  const result=life.wrap(state,[day,{date:'2026-11-30',moment}],date.slice(0,7),date)
  assert.deepEqual(result,{days:1,checks:2,Gym:1,Move:0,Food:0,Dev:1,steps:6700,
    memories:1,visits:1,minutes:15,solves:2,km:2.3,metres:life.distance(route.points)})
  assert.equal(state.steps[date],9100)
  assert.equal(life.wrap(state,[{date,health:{steps:0}}],'2026-12',date).steps,200)
})
