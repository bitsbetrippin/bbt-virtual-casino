// CI only. The request handler is the bundled Worker, backed by disposable SQLite.
import {createServer} from 'node:https'
import {readFileSync,existsSync} from 'node:fs'
import {extname,resolve,sep} from 'node:path'
import {schema} from './schema.js'
import app from './dist/worker.js'
const {adapter} = schema()
const origin='https://localhost:8443'
const limiter={limit:async()=>({success:true})}
const env={
  AUTH_LIMIT:limiter,PLAY_LIMIT:limiter,CASINO_DB:adapter,CASINO_ORIGIN:origin,
  ALLOW_PUBLIC_PLAY:'true',RELEASE:'local',
  ASSETS:{async fetch(req){
    const path=new URL(req.url).pathname
    const file=resolve('public',path==='/'?'index.html':path.slice(1))
    if(!file.startsWith(resolve('public')+sep)||!existsSync(file)) return new Response(null,{status:404})
    const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.ttf':'font/ttf','.mp3':'audio/mpeg'}
    return new Response(readFileSync(file),{headers:{'Content-Type':mime[extname(file)]}})
  }}
}
createServer({cert:readFileSync(process.argv[2]),key:readFileSync(process.argv[3])},async (req,res)=>{
  if(req.headers.host!=='localhost:8443'){res.writeHead(403);res.end();return}
  const chunks=[]
  for await(const chunk of req) chunks.push(chunk)
  const request=new Request(origin+req.url,{method:req.method,headers:req.headers,
    body:chunks.length?Buffer.concat(chunks):undefined})
  const response=await app.fetch(request,env)
  const headers=Object.fromEntries(response.headers)
  headers['set-cookie']=response.headers.getSetCookie()
  res.writeHead(response.status,headers)
  res.end(Buffer.from(await response.arrayBuffer()))
}).listen(8443,'127.0.0.1',()=>console.log('Loopback ready'))
