const {test}=require('node:test')
const assert=require('node:assert/strict')
const coach=require('./coach.js')
const {parse}=require('./storage.js')
const now=new Date(2026,11,29,10)
const blank={checks:{},steps:{},runs:{},expenses:[],profile:{age:20,height:180,weight:80,name:'Test',
  diet:'Vegetarian',income:0,goal:'Improve endurance',stepsGoal:5000}}

test('weekly challenges reset Monday but the longest run spans the boundary',()=>{
  const data=structuredClone(blank)
  for(const day of [27,28,29]){
    for(const habit of ['Gym','Dev','Food','Move'])data.checks['2026-12-'+day+'-'+habit]=true
  }
  data.checks['2026-12-30-Move']=true
  const report=coach.report(data,now)
  assert.deepEqual([report.weekly,report.active,report.best,report.xp],[8,2,3,120])
  assert.deepEqual(report.earned,[true,true,true,true,false])
  data.profile.quest=1
  assert.ok(coach.report(data,now).earned[4])
  data.checks['2026-12-29-Gym']=false
  assert.equal(coach.report(data,now).xp,110)
})
test('recommendations react to the goal, logged practice and finished habits',()=>{
  const data=structuredClone(blank)
  assert.equal(coach.next(data,now).habit,'Move')
  data.practice={'2026-12-29':{minutes:27}}
  assert.equal(coach.next(data,now).habit,'Dev')
  for(const h of ['Dev','Move','Gym','Food'])data.checks['2026-12-29-'+h]=true
  assert.equal(coach.next(data,now).habit,undefined)
  assert.equal(coach.session('Build muscle','short',[1,2,3,4]).length,2)
  assert.equal(coach.session('Maintain fitness','auto',[1,2,3,4]).length,3)
})
test('a sustained acceleration and noisy samples do not repeatedly count',()=>{
  const measure=coach.counter()
  assert.deepEqual([9.8,9.9,13,13,9,13,9,13].map((a,i)=>measure(a,i*75)),[0,0,1,1,1,1,1,2])
})
test('public events filter by author, local day and solution repository',()=>{
  const item={actor:{login:'Pip'},repo:{name:'Pip/solutions'},created_at:now.toISOString(),type:'PushEvent'}
  const rows=[item,{...item,type:'PullRequestEvent'},{...item,actor:{login:'Other'}},{...item,type:'WatchEvent'},{...item,created_at:'bad'}]
  assert.deepEqual(coach.events(rows,'pip','Solutions',now),[{key:'2026-12-29',count:2,linked:1}])
})
test('new backup fields are checked and old planners remain valid',()=>{
  assert.deepEqual(parse(JSON.stringify(blank)),blank)
  for(const extra of [{solves:{'2026-12-29':[null]}},{profile:{...blank.profile,session:'custom'}},{profile:{...blank.profile,quest:-1}}]){
    assert.throws(()=>parse(JSON.stringify({...blank,...extra})))
  }
})
