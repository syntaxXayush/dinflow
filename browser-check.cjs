// Optional development check. The shipped app has no runtime packages.
const {chromium} = require('playwright')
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
  res.setHeader('Content-Type',type)
  fs.createReadStream(file).pipe(res)
})

async function exercise(browser,width,reducedMotion){
  const context = await browser.newContext({viewport:{width,height:850},reducedMotion})
  const page = await context.newPage()
  page.setDefaultTimeout(8000)
  const errors = []
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(`http://127.0.0.1:${server.address().port}/dinflow/`)
  await page.locator('.action').first().waitFor()
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null)
  await page.locator('#pip image').waitFor()
  await page.evaluate(()=>document.fonts.ready.then(()=>true))
  if(width!==320){
    await page.waitForFunction(()=>!document.getAnimations().some(a=>a.effect.getTiming().iterations!==Infinity))
    const snap=await page.screenshot({type:'jpeg',quality:86,fullPage:true})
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
  await context.setOffline(true)
  await page.reload()
  await page.locator('.totals').waitFor()
  assert.match(await page.locator('.totals').textContent(),/5\/28/)
  assert.match(await page.locator('.totals').textContent(),/7,250/)
  await page.evaluate(async()=>{
    const image = new Image()
    image.src = './pip.webp'
    await image.decode()
  })
  assert.deepEqual(errors,[])
  await context.close()
  console.log('Passed at',width,reducedMotion)
}

async function main(){
  const browser = await chromium.launch()
  try{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
    const runs = await Promise.allSettled([exercise(browser,1280,'no-preference'),
      exercise(browser,390,'no-preference'),exercise(browser,320,'reduce')])
    for(const run of runs) if(run.status==='rejected') throw run.reason
  }finally{
    server.close()
    await browser.close()
  }
}
main().catch(err=>{console.error(err);process.exitCode=1})
