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
  if(engine==='chromium' && width!==320){
    await page.waitForFunction(()=>!document.getAnimations().some(a=>a.effect.getTiming().iterations!==Infinity))
    const snap=await page.screenshot({type:'jpeg',quality:80,fullPage:width>600})
    console.log('::group::Review '+width)
    for(const chunk of snap.toString('base64').match(/.{1,4096}/g)) console.log('preview-'+width+' '+chunk)
    console.log('::endgroup::')
  }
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
  for(let i=0;i<4;i++) await page.locator('.action input').nth(i).click()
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
  await page.locator('[data-exercise]').first().click()
  await open('Move')
  await page.locator('#steps').fill('2500')
  await page.locator('#steps').blur()
  assert.equal(await page.locator('#moveProgress').textContent(),'50%')
  await open('Food')
  await page.locator('[data-profile="diet"]').selectOption('Vegetarian')
  await page.locator('#ingredients').fill('paneer')
  assert.equal(await page.locator('.recipe').count(),1)
  await open('Dev')
  await page.locator('textarea').fill('Refactor <code> & test')
  await page.locator('[name="minutes"]').fill('25')
  await page.locator('#practice button').click()
  await open('Money')
  await page.locator('#exname').fill('Metro')
  await page.locator('#examount').fill('20.25')
  await page.locator('#expense button').click()
  assert.match(await page.locator('.cost').textContent(),/445\.5/)
  await page.locator('[data-remove]').click()
  assert.equal(await page.locator('.cost').count(),0)
  await page.locator('#undo').click()
  assert.equal(await page.locator('.cost').count(),1)
  await open('Profile')
  await page.locator('[data-profile="name"]').fill('Test user')
  await page.locator('[data-profile="name"]').blur()
  await open('Today')
  assert.match(await page.locator('#title').textContent(),/Test!/)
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
    const image = new Image()
    image.src = './pip.webp'
    await image.decode()
  })
  await open('Gym')
  assert.ok(await page.locator('[data-exercise]').first().isChecked())
  await open('Dev')
  assert.equal(await page.locator('textarea').inputValue(),'Refactor <code> & test')
  assert.match(await page.locator('.entry').textContent(),/25 min/)
  await open('Money')
  assert.equal(await page.locator('.cost').count(),1)
  assert.deepEqual(errors,[])
  await context.close()
  console.log('Passed at',width,reducedMotion,engine)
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
    await exercise(safari,390,'no-preference')
  }finally{
    if(server.listening)server.close()
    await safari?.close()
    await browser.close()
  }
}
main().catch(err=>{console.error(err);process.exitCode=1})
