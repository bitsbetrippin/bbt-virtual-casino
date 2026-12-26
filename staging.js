import {hosted} from './hosted.js'
import {createRemoteJWKSet,jwtVerify} from 'jose'
import health from './worker.js'

let source
function keys(issuer){
 if(source?.issuer!==issuer) source={issuer,get:createRemoteJWKSet(new URL('/cdn-cgi/access/certs',issuer))}
 return source.get
}
const deny=status=>new Response(null,{status,headers:{'Cache-Control':'no-store'}})
export function preview(keySet=keys){
 return {async fetch(req,env){
  const {ACCESS_ISSUER:issuer,ACCESS_AUD:audience}=env
  if(!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer)||!audience?.trim()) return deny(503)
  const token=req.headers.get('Cf-Access-Jwt-Assertion')
  if(!token) return deny(401)
  let claims
  try{
   const {payload}=await jwtVerify(token,keySet(issuer),{
    issuer,audience,algorithms:['RS256'],requiredClaims:['exp','sub','iat']
   })
   if(typeof payload.sub!=='string'||!payload.sub.trim()||typeof payload.email!=='string'||!payload.email.trim()||payload.type!=='app') return deny(403)
   claims=payload
  }catch{return deny(403)}
  const url=new URL(req.url)
  if(env.ALLOW_STAGING_PLAY==='true'){
   if(!env.CASINO_DB||url.protocol!=='https:'||url.origin!==env.CASINO_ORIGIN) return deny(503)
   if(url.pathname==='/api/health'&&req.method==='GET'){
    const info=await health.fetch(req).json()
    return Response.json({...info,play:true,identity:'access'},{headers:{'Cache-Control':'no-store'}})
   }
   if(['/api/game','/api/game/profile'].includes(url.pathname)) return hosted(req,env.CASINO_DB,claims)
  }
  if(req.method!=='GET'&&req.method!=='HEAD') return deny(405)
  if(url.pathname.startsWith('/api/')) return health.fetch(req)
  const asset=await env.ASSETS.fetch(new Request(url,{method:req.method}))
  const response=new Response(asset.body,asset)
  response.headers.set('Cache-Control','private, no-store')
  response.headers.set('X-Content-Type-Options','nosniff')
  response.headers.set('Referrer-Policy','no-referrer')
  response.headers.set('Content-Security-Policy',"default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'")
  return response
 }}
}
export default preview()
