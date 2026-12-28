'use strict'
// Optional single-process host. GitHub Pages remains a standalone installation.
const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const {randomBytes,createHash}=require('node:crypto')
const {DatabaseSync}=require('node:sqlite')
const {parse}=require('./storage.js')
const {habits}=require('./activity.js')

const token=()=>randomBytes(32).toString('base64url')
const types={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',png:'image/png',
  ttf:'font/ttf',svg:'image/svg+xml',webmanifest:'application/manifest+json'}
function fail(status){throw Object.assign(Error('Request failed'),{status})}
async function json(req){
  if(req.headers['content-type']!=='application/json')fail(415)
  const chunks=[]
  let length=0
  for await(const chunk of req){
    length+=chunk.length
    if(length>2*1024*1024)fail(413)
    chunks.push(chunk)
  }
  try{return JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{fail(400)}
}

function createHost(config,request=fetch){
  const {ORIGIN:origin,GITHUB_CLIENT_ID:client,GITHUB_CLIENT_SECRET:secret,DB_PATH:dbPath,OPENAI_API_KEY:key}=config
  const allowed=new Set((config.GITHUB_USER_IDS||'').split(',').map(x=>x.trim()).filter(Boolean))
  if(!client||!secret||!dbPath||!origin||!allowed.size)throw Error('Missing Dinflow server configuration')
  const url=new URL(origin)
  if(url.origin!==origin || (url.protocol!=='https:' && !['http://localhost','http://127.0.0.1'].includes(url.protocol+'//'+url.hostname)))throw Error('Set an HTTPS origin or a loopback development URL')
  if(dbPath!==':memory:' && (!path.isAbsolute(dbPath)||!path.relative(__dirname,dbPath).startsWith('..'+path.sep)))throw Error('Use an absolute database path outside the repository')
  const secure=url.protocol==='https:'
  const cookieName=secure?'__Host-dinflow':'dinflow-local'
  const db=new DatabaseSync(dbPath)
  db.exec('CREATE TABLE IF NOT EXISTS snapshots(version INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT NOT NULL, saved INTEGER NOT NULL, data TEXT NOT NULL); CREATE INDEX IF NOT EXISTS user_versions ON snapshots(owner,version)')
  const versions=db.prepare('SELECT version,saved FROM snapshots WHERE owner=? ORDER BY version DESC LIMIT 5')
  const sessions=new Map()
  // Reserve a request atomically before calling the provider. One row per account.
  db.exec(`CREATE TABLE IF NOT EXISTS suggestion_usage(
    owner TEXT PRIMARY KEY, day TEXT NOT NULL, used INTEGER NOT NULL
  )`)
  const reserveSuggestion=db.prepare(`
    INSERT INTO suggestion_usage(owner,day,used) VALUES (?,date('now'),1)
    ON CONFLICT(owner) DO UPDATE SET
      used=CASE WHEN day=excluded.day THEN used+1 ELSE 1 END,
      day=excluded.day
    WHERE day<>excluded.day OR used<10
  `)
  const files=new Set([...fs.readFileSync(path.join(__dirname,'sw.js'),'utf8').matchAll(/'\.\/([\w-]+\.\w+)'/g)].map(m=>'/'+m[1]))
  files.add('/sw.js')
  const redirectURI=origin+'/api/callback'
  const post=(body,headers={})=>({method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json',...headers},body:JSON.stringify(body)})
  async function upstream(address,opts){
    const result=await request(address,{...opts,signal:AbortSignal.timeout(12000),redirect:'error'})
    if(!result.ok)fail(502)
    return result.json()
  }
  async function handle(req,res){
    res.setHeader('Cache-Control','no-store')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('X-Frame-Options','DENY')
    res.setHeader('Referrer-Policy','no-referrer')
    if(req.headers.host!==url.host)fail(400)
    const {pathname,searchParams}=new URL(req.url,origin)
    if(req.method==='GET' && (pathname==='/'||files.has(pathname))){
      const file=pathname==='/'?'/index.html':pathname
      const type=types[file.split('.').pop()]
      if(!type)fail(404)
      const content=fs.readFileSync(path.join(__dirname,file))
      res.setHeader('Content-Type',type)
      return res.end(file==='/index.html'?content.toString().replace('<head>','<head><meta name="dinflow-server" content="enabled">'):content)
    }
    const send=data=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data))}
    const redirect=location=>{res.writeHead(303,{Location:location});res.end()}
    const sid=(req.headers.cookie||'').split(/; */).find(c=>c.startsWith(cookieName+'='))?.split('=')[1]
    const now=Date.now()
    for(const [id,s] of sessions)if(s.until<=now)sessions.delete(id)
    function issue(data,seconds){
      const id=token()
      sessions.delete(sid)
      if(seconds)sessions.set(id,{...data,until:now+seconds*1000})
      res.setHeader('Set-Cookie',cookieName+'='+id+'; HttpOnly; Path=/; SameSite=Lax; Max-Age='+seconds+(secure?'; Secure':''))
    }
    const session=sessions.get(sid)
    if(req.method==='GET' && pathname==='/api/login'){
      if(sessions.size>=2000)fail(429)
      const state=token(),verifier=token()
      const challenge=createHash('sha256').update(verifier).digest('base64url')
      issue({state,verifier},600)
      return redirect('https://github.com/login/oauth/authorize?'+new URLSearchParams({
        client_id:client,redirect_uri:redirectURI,state,scope:'',code_challenge:challenge,code_challenge_method:'S256'
      }))
    }
    if(req.method==='GET' && pathname==='/api/callback'){
      const code=searchParams.get('code')
      if(!session?.state || searchParams.get('state')!==session.state || !code)fail(403)
      sessions.delete(sid)
      const auth=await upstream('https://github.com/login/oauth/access_token',post({
        client_id:client,client_secret:secret,redirect_uri:redirectURI,code,code_verifier:session.verifier
      }))
      if(!auth.access_token)fail(403)
      const user=await upstream('https://api.github.com/user',{headers:{Authorization:'Bearer '+auth.access_token,'User-Agent':'Dinflow'}})
      const owner=String(user.id)
      if(!allowed.has(owner)||typeof user.login!=='string')fail(403)
      issue({owner,login:user.login},86400)
      return redirect('/#profile')
    }
    if(pathname==='/api/account' && req.method==='GET')return send({login:session?.login||null,ai:!!key})
    if(!session?.owner)fail(401)
    const {owner,login}=session
    if(pathname==='/api/versions' && req.method==='GET')return send({login,versions:versions.all(owner)})
    if(req.method!=='POST'||req.headers.origin!==origin)fail(403)
    const body=await json(req)
    if(pathname==='/api/logout'){issue({},0);return send({ok:true})}
    if(body?.login!==login)fail(409)
    if(pathname==='/api/suggest'){
      if(!key)fail(503)
      const {pending,weekly}=body
      if(!Number.isInteger(weekly)||weekly<0||weekly>28||!Array.isArray(pending)||pending.length>4||!pending.every(h=>habits.includes(h)))fail(400)
      if(!reserveSuggestion.run(owner).changes)fail(429)
      const reply=await upstream('https://api.openai.com/v1/responses',post({
        model:config.OPENAI_MODEL||'gpt-4.1-mini',store:false,max_output_tokens:120,
        instructions:'You are Pip, a friendly planner. Suggest one practical organization step for an unfinished habit, or celebrate if all are done. Under 40 words. No health, diet, exercise or financial advice. Plain text.',
        input:JSON.stringify({pending,weekly})
      },{Authorization:'Bearer '+key}))
      const text=reply.output?.flatMap(o=>o.content||[]).find(x=>x.type==='output_text')?.text
      if(!text)fail(502)
      return send({text})
    }
    if(pathname==='/api/restore'){
      if(!Number.isSafeInteger(body.version))fail(400)
      const saved=db.prepare('SELECT data FROM snapshots WHERE owner=? AND version=?').get(owner,body.version)
      if(!saved)fail(404)
      return send({snapshot:parse(saved.data)})
    }
    if(!['/api/erase','/api/upload'].includes(pathname))fail(404)
    let snapshot
    if(pathname==='/api/upload'){
      try{snapshot=JSON.stringify(body.snapshot);parse(snapshot)}catch{fail(400)}
    }
    db.exec('BEGIN IMMEDIATE')
    try{
      const head=versions.get(owner)?.version||0
      if(body.expected!==head)fail(409)
      if(snapshot){
        db.prepare('INSERT INTO snapshots(owner,saved,data) VALUES (?,?,?)').run(owner,Date.now(),snapshot)
        db.prepare('DELETE FROM snapshots WHERE owner=? AND version NOT IN (SELECT version FROM snapshots WHERE owner=? ORDER BY version DESC LIMIT 5)').run(owner,owner)
      }else db.prepare('DELETE FROM snapshots WHERE owner=?').run(owner)
      db.exec('COMMIT')
    }catch(error){db.exec('ROLLBACK');throw error}
    send({ok:true})
  }
  const server=http.createServer((req,res)=>handle(req,res).catch(error=>{
    if(!res.headersSent)res.writeHead(error.status||500,{'Content-Type':'application/json'})
    res.end('{"error":"Request unavailable"}')
  }))
  server.on('close',()=>db.close())
  return server
}
module.exports={createHost}
if(require.main===module){
  process.umask(0o077)
  createHost(process.env).listen(Number(process.env.PORT||5173),'127.0.0.1')
}
