const {test}=require('node:test')
const assert=require('node:assert/strict')
const {progress,menu,breakdown,remaining}=require('./journey.js')
const {monthly,budget}=require('./planner.js')
const {parse}=require('./storage.js')
const fs=require('node:fs')
const vm=require('node:vm')

test('outfits follow true check-ins and corrections without duplicate rewards',()=>{
  const day='2026-12-27'
  const checks={'2026-12-28-Dev':true,'2026-12-27-Food':false}
  for(const d of ['25','26','27']){
    for(const h of ['Gym','Move'])checks['2026-12-'+d+'-'+h]=true
  }
  assert.deepEqual(progress(checks,day),{total:6,earned:new Set(['Gym','Move']),level:2,night:false})
  checks[day+'-Dev']=true
  assert.equal(progress(checks,day).night,true)
  checks[day+'-Dev']=false
  assert.equal(progress(checks,day).night,false)
})

test('weekly recipes stay inside each dietary preference',()=>{
  const veg='Vegetarian',other='Non-vegetarian'
  const recipes=[other,other,other,veg,veg,veg].map((d,id)=>({d,id}))
  const menus={[veg]:[2,1,0,0,0,1,2]}
  assert.equal(menu(recipes,veg,menus,0).id,5)
  assert.equal(menu(recipes,other,menus,0).id,0)
  assert.equal(menu(recipes,veg,undefined,6).id,3)
})

test('categories sum to the same monthly total with legacy costs',()=>{
  const costs=[{amount:2.31,days:23,cycle:'daily',category:'Travel'},
    {amount:2.03,cycle:'monthly',category:'Travel'},{amount:56,cycle:'monthly'}]
  const result=breakdown(costs,monthly)
  assert.deepEqual(result.map(r=>[r.name,r.amount]),[['Other',56],['Travel',55.16]])
  assert.equal(result.reduce((s,row)=>s+row.amount,0),budget(500,costs).spent)
})

test('the timer survives long gaps and honours pauses and clock changes',()=>{
  const timer={end:60000,duration:30000,left:17500}
  assert.equal(remaining(timer,40000),20000)
  assert.equal(remaining(timer,1000),30000)
  assert.equal(remaining(timer,70000),0)
  assert.equal(remaining({...timer,end:0},70000),17500)
})

test('meal selections, outfits, themes, savings and categories are validated on restore',()=>{
  const profile={name:'Pip',age:23,weight:70,height:175,goal:'Lean muscle',diet:'Vegetarian',income:0,stepsGoal:5000,savings:100,night:true,ready:true,outfit:'Chef'}
  const data={profile,steps:{},runs:{},checks:{},menus:{Vegetarian:[2,1,0,2,1,0,1]},expenses:[]}
  assert.deepEqual(parse(JSON.stringify(data)),data)
  for(const patch of [{menus:null},{menus:{Vegetarian:[5,1,1,1,1,1,1]}},
    {profile:{...profile,night:3}},{profile:{...profile,outfit:'Invalid'}},{profile:{...profile,savings:-1}},
    {expenses:[{category:'Unknown',amount:2,cycle:'monthly',name:'Travel'}]}]){
    assert.throws(()=>parse(JSON.stringify({...data,...patch})))
  }
})

test('every movement renders finite SVG coordinates through its full range',()=>{
  const context=vm.createContext({document:{addEventListener(){}},window:{addEventListener(){}}})
  vm.runInContext(fs.readFileSync('training.js','utf8'),context)
  for(const [type,count] of Object.entries({Push:5,Pull:4,Legs:5,Recovery:2})){
    for(let i=0;i<count;i++){
      for(const t of [0,.25,.5,.75,1]){
        const svg=context.diagram(type,i,t)
        assert.match(svg,/polyline/)
        assert.doesNotMatch(svg,/NaN|undefined|Infinity/)
      }
    }
  }
})
