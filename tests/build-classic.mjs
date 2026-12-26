import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const read=name=>readFileSync('public/'+name,'utf8')
const picture=readFileSync('public/club-777.jpg').toString('base64')
const css=read('classic.css').replace('club-777.jpg','data:image/jpeg;base64,'+picture)
const code=['classic-math','classic-art','classic-reels','classic'].map(name=>read(name+'.js')
 .replace(/^import .+$/gm,'').replace(/^export /gm,'')).join('\n')
const demo=`
let credits=500000
function choose(){
 const b=new Uint32Array(1)
 do{crypto.getRandomValues(b)}while(b[0]>=2**32-2**32%25)
 return b[0]%25
}
const cabinet=makeClassic(async(lines,unit)=>{
 const spin=evaluate([choose(),choose(),choose()],lines,unit)
 if(spin.stake>credits)throw Error()
 credits+=spin.gross-spin.stake
 return {...spin,available:credits}
},()=>{credits=500000;cabinet.show({available:credits})},true)
cabinet.show({available:credits})
`
new Function(code+demo)
mkdirSync('dist',{recursive:true})
writeFileSync('dist/BBT-Classic-777.html',`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:">
<title>BBT Classic 777 · Offline Demo</title><style>body{margin:0;background:#14070d}${css}</style>
<body><script>${code}\n${demo}</script></body></html>`)
