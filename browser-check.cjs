// Optional development check. The shipped app has no runtime packages.
const {chromium,webkit} = require('playwright')
const http = require('node:http')
const fs = require('node:fs')
const assert = require('node:assert/strict')

const types = {
  ttf:'font/ttf',html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',
  webp:'image/webp',png:'image/png',webmanifest:'application/manifest+json'
}
const server = http.createServer((req,res)=>{
  const file = req.url==='/dinflow/' ? 'index.html' : /^\/dinflow\/([\w-]+\.\w+)$/.exec(req.url)?.[1]
  const type = file && types[file.split('.').pop()]
  if(!type || !fs.existsSync(file)){
    res.writeHead(404)
    return res.end()
  }
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Type',type)
  fs.createReadStream(file).pipe(res)
})

async function exercise(browser,width,reducedMotion){
  const engine = browser.browserType().name()
  const context = await browser.newContext({
    viewport:{width,height:850},reducedMotion,timezoneId:'Asia/Kolkata',
    isMobile:width<600,hasTouch:width<600
  })
  const page = await context.newPage()
  page.setDefaultTimeout(8000)
  const errors = []
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(`http://127.0.0.1:${server.address().port}/dinflow/`)
  await page.locator('.action').first().waitFor()
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await page.locator('#pip image').waitFor()
  await page.evaluate(async()=>{
    await document.fonts.ready
    for(const file of ['sky.webp','objects.webp']){
      const image=new Image()
      image.src='./'+file
      await image.decode()
    }
  })
  const pause = page.locator('#motion')
  if(reducedMotion==='reduce'){
    assert.ok(await pause.isHidden())
    assert.equal(await page.evaluate(()=>document.getAnimations().length),0)
  }else{
    assert.ok(await page.evaluate(()=>document.getAnimations().length>0))
    await pause.click()
    assert.equal(await pause.getAttribute('aria-label'),'Play animations')
    await page.waitForFunction(()=>document.getAnimations().length===0).catch(async error=>{
      console.error('Still animating',await page.evaluate(()=>document.getAnimations().map(a=>[a.animationName,a.playState,a.effect.target.tagName])))
      throw error
    })
    await page.reload()
    await page.getByRole('button',{name:'Play animations'}).waitFor()
    assert.equal(await page.evaluate(()=>document.getAnimations().length),0)
    await pause.click()
  }
  await page.locator('#theme').click()
  await page.reload()
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark')
  await page.locator('#theme').click()
  await page.locator('#pip').click()
  assert.match(await page.locator('#hint').textContent(),/Weekly review/)
  for(const name of ['Gym','Move','Food','Dev','Money','Profile','Today']){
    await page.getByRole('navigation').getByRole('button',{name,exact:true}).click()
    assert.equal(await page.locator('nav [aria-current]').textContent(),name)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow at '+width)
  }
  await page.locator('#start').click()
  await page.locator('#setup input[name="name"]').fill('Asha')
  await page.locator('#setup button').click()
  assert.match(await page.locator('#title').textContent(),/Asha!/)
  await page.locator('#guide').click()
  await page.locator('#inside [data-passport]').click()
  await page.locator('#questChoice').selectOption({index:1})
  assert.equal(await page.locator('.medal').count(),5)
  await page.locator('#closeSheet').click()
  await page.locator('#level').click()
  assert.ok(await page.locator('[data-look="1"]').isDisabled())
  await page.locator('#closeSheet').click()
  await page.locator('.action input').first().click()
  await page.locator('#level').click()
  await page.locator('[data-look="1"]').click()
  await page.locator('#pip .pose1').waitFor()
  for(let i=1;i<4;i++) await page.locator('.action input').nth(i).click()
  assert.match(await page.locator('#hint').textContent(),/All four done/)
  await page.locator('.day').nth(5).click()
  await page.locator('#editor input[value="Dev"]').check()
  await page.getByRole('button',{name:'Cancel'}).click()
  assert.match(await page.locator('.totals').textContent(),/4\/28/)
  await page.locator('.day').nth(5).click()
  await page.locator('#editor input[value="Dev"]').check()
  await page.locator('#editor input[name="steps"]').fill('7250')
  await page.getByRole('button',{name:'Save day'}).click()
  await page.locator('#editor').waitFor({state:'hidden'})
  await page.reload()
  const open = name=>page.getByRole('navigation').getByRole('button',{name,exact:true}).click()
  await open('Gym')
  if(await page.locator('#length').count()){
    await page.locator('#length').selectOption('short')
    assert.equal(await page.locator('[data-demo]').count(),2)
  }
  assert.equal(await page.locator('[data-preview]').getAttribute('data-preview'),
    await page.locator('[data-demo]').first().getAttribute('data-demo'))
  await page.locator('[data-preview]').click()
  assert.equal(await page.locator('#playRep').isHidden(),reducedMotion==='reduce')
  if(reducedMotion!=='reduce'){
    await page.locator('[data-speed="0.5"]').click()
    assert.equal(await page.locator('[data-speed="0.5"]').getAttribute('aria-pressed'),'true')
  }
  await page.locator('#scrub').press('End')
  assert.equal(await page.locator('#scrub').inputValue(),'100')
  await page.locator('#closeSheet').click()
  await page.locator('#duration').selectOption('90')
  await page.locator('#runTimer').click()
  assert.equal(await page.locator('#runTimer').textContent(),'Pause')
  await page.locator('[data-exercise]').first().click()
  assert.equal(await page.locator('#runTimer').textContent(),'Pause')
  await page.locator('[data-exercise]').nth(1).click()
  assert.equal(await page.locator('[data-exercise]:checked').count(),2)
  assert.match(await page.locator('.pastWorkout summary').first().textContent(),/2 \/ 2/)
  await page.locator('#resetTimer').click()
  assert.equal(await page.locator('#clock').textContent(),'1:30')
  await open('Move')
  await page.locator('#walk').click()
  if(engine==='chromium'){
    await page.evaluate(()=>{
      Object.defineProperty(window,'DeviceMotionEvent',{configurable:true,value:{requestPermission:async()=>'granted'}})
    })
    await page.locator('#startWalk').click()
    await page.evaluate(()=>{
      for(const z of [9.8,9.8,12.8,12.8]){
        const event=new Event('devicemotion')
        Object.defineProperty(event,'accelerationIncludingGravity',{value:{x:0,y:0,z}})
        window.dispatchEvent(event)
      }
    })
    await page.locator('#startWalk').click()
    await page.locator('#saveWalk').click()
    assert.equal(await page.locator('#steps').inputValue(),'1')
  }else await page.locator('#closeSheet').click()
  await page.locator('#steps').fill('2500')
  await page.locator('#steps').blur()
  assert.equal(await page.locator('#moveProgress').textContent(),'50%')
  await page.locator('[data-metric="km"]').click()
  assert.equal(await page.locator('.trend button').count(),7)
  await open('Food')
  await page.locator('[data-profile="diet"]').selectOption('Vegetarian')
  const dishName=page.locator('.focusPanel .leadCopy strong')
  const beforeSwap=await dishName.textContent()
  await page.locator('#swapMeal').click()
  assert.notEqual(await dishName.textContent(),beforeSwap)
  assert.equal(await page.locator('.meal.selected select').inputValue(),await dishName.textContent())
  await page.locator('#cook').click()
  await page.locator('#inside .cookPhoto').waitFor()
  await page.locator('#closeSheet').click()
  await page.locator('#ingredients').fill('paneer')
  assert.equal(await page.locator('.recipe').count(),1)
  await page.locator('[data-meal="0"]').selectOption({index:2})
  await open('Dev')
  if(engine==='chromium' && width===390){
    await page.evaluate(()=>{
      const original=window.fetch
      window.fetch=(url,options)=>String(url).startsWith('https://api.github.com/')?
        Promise.resolve(Response.json([{type:'PushEvent',actor:{login:'tester'},repo:{name:'tester/solutions'},created_at:new Date().toISOString()}])):original(url,options)
    })
    await page.locator('#connectGit').click()
    await page.locator('#githubForm [name="user"]').fill('tester')
    await page.locator('#githubForm [name="repo"]').fill('solutions')
    await page.locator('#githubForm button').click()
    await page.locator('#eventList [data-day]').waitFor()
    assert.match(await page.locator('#eventList').textContent(),/1 solution push/)
    await page.locator('#linkGit').click()
    await page.locator('#unlinkGit').click()
  }
  await page.locator('textarea').fill('Refactor <code> & test')
  await page.locator('[name="minutes"]').fill('25')
  await page.locator('#solveForm input').fill('Discard this')
  await page.locator('#solveForm + .draftStatus button').click()
  assert.equal(await page.locator('#solveForm input').inputValue(),'')
  await page.locator('#solveForm input').fill('Two Sum')
  await open('Today')
  await open('Dev')
  assert.equal(await page.locator('#solveForm input').inputValue(),'Two Sum')
  await page.locator('#solveForm button').click()
  assert.equal(await page.locator('#solveForm input').inputValue(),'')
  assert.equal(await page.locator('textarea').inputValue(),'Refactor <code> & test')
  await page.locator('#practice button').click()
  assert.equal(await page.locator('.contributions button').count(),98)
  assert.match(await page.locator('#session').textContent(),/25 min · 1 solved · Checked in/)
  await page.locator('[data-contribution]').last().press('ArrowUp')
  assert.equal(await page.locator('[data-contribution]').nth(96).getAttribute('aria-pressed'),'true')
  await page.locator('[data-contribution]').nth(96).press('End')
  assert.match(await page.locator('#session').textContent(),/25 min/)
  await open('Money')
  await page.locator('#savings').fill('500')
  await page.locator('#savings').blur()
  await page.locator('#jumpCost').click()
  assert.equal(await page.evaluate(()=>document.activeElement.id),'exname')
  await page.locator('#category').selectOption('Travel')
  await page.locator('#exname').fill('Metro')
  await page.locator('#examount').fill('20.25')
  await page.locator('#excycle').selectOption('monthly')
  await page.reload()
  await open('Money')
  assert.equal(await page.locator('#exname').inputValue(),'Metro')
  assert.equal(await page.locator('#category').inputValue(),'Travel')
  assert.equal(await page.locator('#examount').inputValue(),'20.25')
  assert.ok(await page.locator('#exdays').isDisabled())
  await page.locator('#excycle').selectOption('daily')
  assert.ok(await page.locator('#exdays').isEnabled())
  await page.locator('#expense button').click()
  assert.equal(await page.locator('#exname').inputValue(),'')
  assert.match(await page.locator('.cost').textContent(),/445\.5/)
  await page.locator('[data-share]').click()
  assert.match(await page.locator('#shareText').textContent(),/Travel/)
  assert.match(await page.locator('#projection').textContent(),/945\.5/)
  await page.locator('[data-remove]').click()
  assert.equal(await page.locator('.cost').count(),0)
  await page.locator('#undo').click()
  assert.equal(await page.locator('.cost').count(),1)
  await open('Profile')
  await page.locator('#dailyReminder').click()
  await page.locator('#reminderTime').waitFor()
  await page.locator('#closeSheet').click()
  await page.locator('[data-profile="name"]').fill('Test user')
  await page.locator('[data-profile="name"]').blur()
  await open('Today')
  assert.match(await page.locator('#title').textContent(),/Test!/)
  async function lifePage(name){
    await page.locator('.lifeNav [data-page="'+name+'"]').click()
    await page.locator('#lifeDate').waitFor()
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow at '+width)
  }
  await lifePage('Moments')
  await page.locator('#photoFile').setInputFiles('icon-192.png')
  await page.locator('#memoryPreview').waitFor()
  await page.locator('[name="thought"]').fill('An evening walk by the lake.')
  await page.locator('[name="mood"][value="Happy"]').check()
  await page.locator('#keepMoment').click()
  await page.locator('.memory').waitFor()
  assert.match(await page.locator('.memory').textContent(),/Happy/)
  await page.locator('[aria-label="Previous day"]').click()
  assert.equal(await page.locator('[name="thought"]').inputValue(),'')
  await page.locator('.memory').click()
  assert.equal(await page.locator('[name="thought"]').inputValue(),'An evening walk by the lake.')
  await lifePage('Journey')
  await page.locator('#addVisit').click()
  await page.locator('[name="place"]').fill('Lakeside park')
  await page.locator('[name="arrival"]').fill('08:00')
  await page.locator('[name="left"]').fill('08:45')
  await page.locator('#confirmVisit').click()
  await page.locator('.visit').waitFor()
  assert.match(await page.locator('.visit').first().textContent(),/08:00/)
  if(engine==='chromium'){
    await page.evaluate(()=>{
      const fake={watchPosition:fn=>{
        window.nextFix=fn
        return 9
      },getCurrentPosition:(_,deny)=>deny({code:1}),clearWatch:id=>{window.cleared=id}}
      Object.defineProperty(navigator,'geolocation',{configurable:true,value:fake})
    })
    await page.locator('#addVisit').click()
    await page.locator('#pinHere').click()
    assert.match(await page.locator('#pinNote').textContent(),/permission denied/)
    await page.locator('#closeSheet').click()
    await page.locator('#trackTrip').click()
    for(const [i,lat] of [12.975,12.976,12.978].entries()){
      await page.evaluate(latitude=>window.nextFix({coords:{latitude,longitude:77.59+latitude/2,accuracy:10}}),lat)
      await page.waitForFunction(n=>document.querySelector('#trackNote').textContent.includes(n+' GPS'),i+1)
    }
    await page.locator('#trackTrip').click()
    assert.equal(await page.evaluate(()=>window.cleared),9)
    assert.equal(await page.locator('.mapPin').count(),1)
    assert.equal(await page.locator('#routeMap img').count(),0)
    await page.locator('[data-zoom="1"]').click()
    if(reducedMotion==='reduce')assert.ok(await page.locator('#replayRoute').isHidden())
    else await page.locator('#replayRoute').click()
    // Keep tests offline from third parties, even when exercising the opt-in map.
    await page.route('https://tile.openstreetmap.org/**',route=>route.fulfill({path:'icon-192.png',contentType:'image/png'}))
    page.once('dialog',d=>d.accept())
    await page.locator('#tiles').click()
    await page.locator('#routeMap img').first().waitFor()
    assert.match(await page.locator('#routeMap a').textContent(),/OpenStreetMap/)
    await page.locator('#tiles').click()
    assert.equal(await page.locator('#routeMap img').count(),0)
  }
  await lifePage('Health')
  if(engine==='chromium'){
    await page.evaluate(()=>{
      Object.defineProperty(navigator,'clipboard',{configurable:true,value:{readText:async()=>'5100'}})
    })
    await lifePage('Moments')
    await lifePage('Health')
    await page.locator('#pasteHealth').click()
    await page.locator('#saveHealth').waitFor()
    assert.match(await page.locator('#healthPreview').textContent(),/5,100/)
    assert.equal(await page.locator('#applySteps').count(),0)
  }
  await page.locator('#healthText').fill('{"steps":-1}')
  await page.locator('#healthForm .primary').click()
  await page.locator('#lifeError').waitFor()
  await page.locator('#healthText').fill('{"steps":6200,"sleep":7.5,"bpm":68,"workouts":1}')
  await page.locator('#healthForm .primary').click()
  await page.locator('#saveHealth').click()
  await page.locator('#applySteps').waitFor()
  await lifePage('Wrapped')
  await page.locator('#story').waitFor()
  await page.locator('.reel .primary').click()
  const dayOfMonth=Number((await page.locator('#lifeDate').inputValue()).slice(-2))
  assert.match(await page.locator('#story').textContent(),dayOfMonth===1?/6,200/:/13,450/)
  await page.locator('[aria-label="Worth keeping"]').click()
  assert.equal(await page.locator('#story strong').textContent(),'1')
  const main=await page.evaluate(()=>localStorage.getItem('dinflow-v1'))
  assert.doesNotMatch(main,/evening walk|Lakeside|6200|latitude|sleep/)
  await open('Today')
  if(engine==='webkit'){
    // The WebKit driver can reject navigation before dispatching a fetch
    // event in emulated offline mode. Remove the origin server instead.
    await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
    server.close()
    server.closeAllConnections()
    assert.equal(server.listening,false)
  }else await context.setOffline(true)
  await page.reload()
  await page.locator('.totals').waitFor()
  assert.match(await page.locator('.totals').textContent(),/5\/28/)
  assert.match(await page.locator('.totals').textContent(),/9,750/)
  await page.evaluate(async()=>{
    for(const file of ['pip.webp','poses.webp','dishes.webp']){
      const image = new Image()
      image.src = './'+file
      await image.decode()
    }
  })
  await lifePage('Moments')
  await page.locator('.memory').waitFor()
  assert.equal(await page.locator('.memory').count(),1)
  assert.ok(await page.locator('.memory img').evaluate(img=>img.src.startsWith('data:image/jpeg;base64,')))
  await page.locator('.privateTools summary').click()
  const backup=await page.evaluate(()=>lifeStore.backup())
  assert.match(backup,/Lakeside park/)
  page.once('dialog',d=>d.accept())
  await page.locator('#eraseLife').click()
  await page.locator('.emptyWall').waitFor()
  await page.locator('.privateTools summary').click()
  page.once('dialog',d=>d.accept())
  await page.locator('#lifeFile').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(backup)})
  await page.locator('.memory').waitFor()
  await lifePage('Health')
  page.once('dialog',d=>d.accept())
  await page.locator('#applySteps').click()
  await open('Move')
  assert.equal(await page.locator('#steps').inputValue(),'6200')
  await open('Gym')
  assert.ok(await page.locator('[data-exercise]').first().isChecked())
  await open('Food')
  assert.match(await page.locator('[data-meal="0"]').inputValue(),/Moong/)
  await open('Dev')
  assert.equal(await page.locator('[data-unsolve]').count(),1)
  assert.equal(await page.locator('textarea').inputValue(),'Refactor <code> & test')
  assert.match(await page.locator('.entry').textContent(),/25 min/)
  await open('Money')
  assert.equal(await page.locator('.cost').count(),1)
  assert.deepEqual(errors,[])
  await context.close()
  console.log('Passed at',width,reducedMotion,engine)
}

async function hostedChecks(browser,port){
  const {createHost}=require('./server.cjs')
  const origin='http://127.0.0.1:'+port
  const config={ORIGIN:origin,GITHUB_CLIENT_ID:'client',GITHUB_CLIENT_SECRET:'secret',GITHUB_USER_IDS:'1',
    DB_PATH:':memory:',OPENAI_API_KEY:'mock'}
  const host=createHost(config,async url=>{
    const fixtures={
      'https://github.com/login/oauth/access_token':{access_token:'mock'},
      'https://api.github.com/user':{id:1,login:'tester'},
      'https://api.openai.com/v1/responses':{output:[{content:[{type:'output_text',text:'Choose one small task.'}]}]}
    }
    return {ok:!!fixtures[url],json:async()=>fixtures[url]}
  })
  await new Promise(resolve=>host.listen(port,'127.0.0.1',resolve))
  const context=await browser.newContext({viewport:{width:390,height:850},reducedMotion:'reduce'})
  try{
    const page=await context.newPage()
    page.setDefaultTimeout(9000)
    page.on('dialog',d=>d.accept())
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto(origin+'/#profile')
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
    await page.locator('#account a').waitFor()
    // Use the browser cookie jar and a mock provider. No GitHub login leaves loopback.
    const entry=await context.request.get(origin+'/api/login',{maxRedirects:0})
    const state=new URL(entry.headers().location).searchParams.get('state')
    await page.goto(origin+'/api/callback?state='+state+'&code=example')
    await page.locator('#sync').waitFor()
    const name=page.locator('[data-profile="name"]')
    await name.fill('One')
    await name.blur()
    await page.locator('#sync').click()
    await page.locator('#upload').click()
    await page.locator('[data-version]').waitFor()
    await page.locator('#closeSheet').click()
    await name.fill('Two')
    await name.blur()
    await page.locator('#sync').click()
    await page.locator('[data-version]').click()
    await page.locator('#sheet').waitFor({state:'hidden'})
    assert.equal(await name.inputValue(),'One')
    await page.locator('#brand').click()
    await page.locator('#guide').click()
    await page.locator('#askAI').click()
    await page.getByText('Choose one small task.').waitFor()
    await page.locator('#closeSheet').click()
    await page.locator('nav [data-page="Profile"]').click()
    await page.locator('#logout').click()
    await page.locator('#account a').waitFor()
    assert.deepEqual(errors,[])
    console.log('Passed hosted sign-in, version restore, AI and logout with mock providers')
  }finally{
    await context.close()
    host.close()
    host.closeAllConnections()
  }
}

async function main(){
  const browser = await chromium.launch()
  let safari
  try{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
    safari = await webkit.launch()
    const runs = await Promise.allSettled([
      exercise(browser,1280,'no-preference'),exercise(browser,390,'no-preference'),
      exercise(browser,320,'reduce')
    ])
    const failures=runs.filter(run=>run.status==='rejected')
    if(failures.length) throw new AggregateError(failures.map(run=>run.reason),'Browser checks failed')
    const port=server.address().port
    await exercise(safari,390,'no-preference')
    await hostedChecks(browser,port)
  }finally{
    if(server.listening)server.close()
    await safari?.close()
    await browser.close()
  }
}
main().catch(err=>{console.error(err);process.exitCode=1})
