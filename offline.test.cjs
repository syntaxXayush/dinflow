const {test} = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

test('the offline cache includes the application, Pip and every launcher icon',async()=>{
  const events = {}, files = new Set(), deleted = []
  const cache = {
    addAll: paths=>paths.forEach(file=>files.add(file.replace(/^\.\//,''))),
    match: request=>files.has(request.url.split('/').pop()) ? 'cached' : undefined
  }
  vm.runInNewContext(fs.readFileSync('sw.js','utf8'),{
    URL, self:{addEventListener:(type,fn)=>events[type]=fn,clients:{claim(){}},registration:{scope:'https://example.org/dinflow/'}},
    caches:{open:async()=>cache,delete:async name=>deleted.push(name)},
    fetch:()=>{throw Error('Unexpected network request')}
  })
  for(const event of ['install','activate']){
    let done
    events[event]({waitUntil:p=>done=p})
    await done
  }
  assert.ok(deleted.includes('dinflow-v3-weekly'))
  assert.ok(deleted.includes('dinflow-v4-pink-pip'))
  assert.ok(deleted.includes('dinflow-v5-pip-motion'))
  assert.ok(deleted.includes('dinflow-v6-studio'))
  assert.ok(deleted.includes('dinflow-v7-journey'))
  assert.ok(deleted.includes('dinflow-v8-coach'))
  assert.ok(deleted.includes('dinflow-v9-polish'))
  events.fetch({request:{url:'https://example.org/api/account',method:'GET'},respondWith:()=>assert.fail('Never cache API responses')})
  for(const path of files) assert.ok(fs.existsSync(path||'.'),path)
  const html = fs.readFileSync('index.html','utf8')
  const assets = Array.from(html.matchAll(/(?:src|href)="(?:\.\/)?([^"]+)"/g),m=>m[1])
  const manifest = JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'))
  for(const path of [...assets,...manifest.icons.map(i=>i.src),'pip.webp','sky.webp','objects.webp','poses.webp','dishes.webp','jakarta.ttf','index.html']){
    let result
    events.fetch({request:{url:'https://example.org/dinflow/'+path,method:'GET'},respondWith:p=>result=p})
    assert.equal(await result,'cached',path)
  }
  events.fetch({request:{url:'https://example.org/other/app.js',method:'GET'},respondWith:()=>assert.fail('Out of scope')})
})

test('artwork is local, accessible to reduced-motion users and includes every badge',()=>{
  const {robot,pipBadges} = require('./pip.js')
  assert.equal(Object.keys(pipBadges).length,8)
  for(const kind of Object.keys(pipBadges)){
    assert.match(robot(kind),/pip\.webp/)
    assert.ok(robot(kind).includes(pipBadges[kind][1]))
  }
  for(const file of fs.readdirSync('art').filter(f=>f.endsWith('.svg'))){
    const svg = fs.readFileSync('art/'+file,'utf8')
    assert.match(svg,/prefers-reduced-motion:no-preference/)
    assert.match(svg,/xlink:href="data:image\/png;base64,/)
  }
})
