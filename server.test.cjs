const {test}=require('node:test')
const assert=require('node:assert/strict')
const http=require('node:http')
const {createHost}=require('./server.cjs')

test('host handles login, isolated versions, conflict detection and limited AI input',async t=>{
  const origin='http://127.0.0.1:5173'
  let owner=1,ai
  const mock=async (url,options)=>{
    const respond=data=>({ok:true,json:async()=>data})
    if(url==='https://github.com/login/oauth/access_token'){
      assert.ok(JSON.parse(options.body).code_verifier)
      return respond({access_token:'example'})
    }
    if(url==='https://api.github.com/user')return respond({id:owner,login:'user'+owner})
    if(url==='https://api.openai.com/v1/responses'){
      ai=JSON.parse(options.body)
      return respond({output:[{content:[{type:'output_text',text:'Pick one problem.'}]}]})
    }
    throw Error('Unexpected external request')
  }
  const fs=require('node:fs'),path=require('node:path')
  const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'dinflow-test-'))
  const config={ORIGIN:origin,GITHUB_CLIENT_ID:'client',GITHUB_CLIENT_SECRET:'secret',
    GITHUB_USER_IDS:'1,2',OPENAI_API_KEY:'example',DB_PATH:path.join(dir,'test.sqlite')}
  let server
  async function start(){
    server=createHost(config,mock)
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  }
  const stop=()=>new Promise(resolve=>server.close(resolve))
  t.after(async()=>{
    if(server?.listening)await stop()
    fs.unlinkSync(config.DB_PATH)
    fs.rmdirSync(dir)
  })
  await start()
  function request(path,cookie='',data,source=origin){
    return new Promise((resolve,reject)=>{
      const req=http.request({host:'127.0.0.1',port:server.address().port,path,method:data?'POST':'GET',
        headers:{host:new URL(origin).host,origin:source,cookie,'content-type':'application/json'}},res=>{
        let body=''
        res.on('data',part=>body+=part)
        res.on('end',()=>resolve({status:res.statusCode,link:res.headers.location,
          cookie:res.headers['set-cookie']?.[0]?.split(';')[0],body}))
      })
      req.on('error',reject)
      req.end(JSON.stringify(data))
    })
  }
  async function login(){
    const start=await request('/api/login')
    const params=new URL(start.link).searchParams
    assert.equal(params.get('code_challenge_method'),'S256')
    const finish='/api/callback?code=example&state='+params.get('state')
    const result=await request(finish,start.cookie)
    assert.equal(result.status,303)
    assert.equal((await request(finish,start.cookie)).status,403)
    return result.cookie
  }
  assert.match((await request('/')).body,/dinflow-server/)
  assert.match((await request('/sw.js')).body,/dinflow-v10/)
  assert.equal((await request('/server.cjs')).status,401)
  assert.equal((await request('/api/versions')).status,401)
  const first=await login()
  const snapshot={profile:{age:20,height:175,weight:70,name:'Pip',diet:'Vegetarian',income:100,goal:'Lean muscle',stepsGoal:5000},expenses:[],checks:{},steps:{},runs:{}}
  const upload={login:'user1',snapshot}
  assert.equal((await request('/api/upload',first,{...upload,expected:0},'https://other.test')).status,403)
  assert.equal((await request('/api/upload',first,{...upload,snapshot:{},expected:0})).status,400)
  for(let expected=0;expected<6;expected++)assert.equal((await request('/api/upload',first,{...upload,expected})).status,200)
  assert.equal((await request('/api/upload',first,{...upload,expected:5})).status,409)
  const versions=JSON.parse((await request('/api/versions',first)).body).versions
  assert.deepEqual(versions.map(x=>x.version),[6,5,4,3,2])
  assert.deepEqual(JSON.parse((await request('/api/restore',first,{login:'user1',version:3})).body).snapshot,snapshot)
  owner=2
  const second=await login()
  assert.equal((await request('/api/restore',second,{login:'user2',version:3})).status,404)
  assert.equal((await request('/api/suggest',first,{...upload,weekly:8,pending:['Dev']})).status,200)
  assert.deepEqual(JSON.parse(ai.input),{weekly:8,pending:['Dev']})
  assert.equal(ai.store,false)
  const ask={login:'user1',weekly:0,pending:['Food']}
  const burst=await Promise.all(Array.from({length:10},()=>request('/api/suggest',first,ask)))
  assert.equal(burst.filter(r=>r.status===200).length,9)
  assert.equal(burst.filter(r=>r.status===429).length,1)
  assert.equal((await request('/api/suggest',second,{...ask,login:'user2'})).status,200)
  assert.equal((await request('/api/erase',first,{login:'user1',expected:6})).status,200)
  assert.equal(JSON.parse((await request('/api/versions',first)).body).versions.length,0)
  await request('/api/logout',first,{})
  assert.equal((await request('/api/versions',first)).status,401)
  await stop()
  await start()
  owner=1
  const again=await login()
  assert.equal((await request('/api/suggest',again,ask)).status,429)
  // Simulate the next UTC day without relying on the machine's timezone.
  await stop()
  const db=new (require('node:sqlite').DatabaseSync)(config.DB_PATH)
  db.exec("UPDATE suggestion_usage SET day='2001-01-01'")
  db.close()
  await start()
  assert.equal((await request('/api/suggest',await login(),ask)).status,200)
})
