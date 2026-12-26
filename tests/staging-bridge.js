// JSON lines transport for the browser test only. No network listener.
import {createInterface} from 'node:readline'
import {setup} from './staging-fixture.js'
const {request,db}=await setup()
for await(const line of createInterface({input:process.stdin})){
 const {who,path,body,headers}=JSON.parse(line)
 const res=await request(who,path,body,headers)
 console.log(JSON.stringify({status:res.status,body:await res.text()}))
}
db.close()
