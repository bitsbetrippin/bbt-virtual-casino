import {strips} from './classic-math.js'
import {emblem} from './classic-art.js'

const tau=2*Math.PI, pitch=166, angle=tau/25, radius=pitch/angle, focal=450
// A common tile atlas for both render paths. No remote fonts or images.
function tiles(){
 const atlas=document.createElement('canvas')
 atlas.width=480;atlas.height=336*8
 const c=atlas.getContext('2d')
 for(let i=0;i<8;i++){
  c.fillStyle='#fff9e8';c.fillRect(0,i*336,480,336)
  c.drawImage(emblem(i,2),0,i*336)
  c.fillStyle='#b68554';c.fillRect(0,i*336,480,2)
 }
 return atlas
}
function cylinder(gl,reel,atlas) {
 const program=gl.createProgram()
 function attach(type,source){
  const stage=gl.createShader(type)
  gl.shaderSource(stage,source);gl.compileShader(stage)
  if(!gl.getShaderParameter(stage,gl.COMPILE_STATUS))throw Error('Reel shader unavailable')
  gl.attachShader(program,stage);gl.deleteShader(stage)
 }
 attach(gl.VERTEX_SHADER,`#version 300 es
  layout(location=0) in vec4 mesh;
  uniform float stop;
  out vec2 uv;
  void main(){
   float t=mesh.x-stop;
   float depth=${radius}*(1.-cos(t));
   float w=1.+depth/${focal}.0;
   gl_Position=vec4(mesh.y*1.115,-sin(t)*${radius}/206.,depth/800.,w);
   uv=mesh.zw;
  }`)
 attach(gl.FRAGMENT_SHADER,`#version 300 es
  precision highp float;
  in vec2 uv;
  uniform sampler2D art;
  uniform float blur;
  out vec4 pixel;
  void main(){
   vec2 b=vec2(0.,blur/8.);
   pixel=texture(art,uv)*.34+
    (texture(art,uv-b)+texture(art,uv+b))*.22+
    (texture(art,uv-2.*b)+texture(art,uv+2.*b))*.11;
  }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Reel program unavailable')
 gl.useProgram(program)
 // Per-face UVs allow the 25 sectors to share eight high-resolution icons.
 const data=[]
 for(const [n,id] of strips[reel].entries())for(let j=0;j<12;j++){
  for(const [x,d] of [[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]]){
   const u=(j+d)/12
   data.push((n+u-.5)*angle,x*2-1,x,(id+.003+.994*u)/8)
  }
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0)
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 gl.generateMipmap(gl.TEXTURE_2D)
 const pos=gl.getUniformLocation(program,'stop'),exposure=gl.getUniformLocation(program,'blur')
 // The top-left to bottom-left triangle order is clockwise on the front
 // half. Avoid shading the hidden backs of all three cylinders.
 gl.frontFace(gl.CW);gl.enable(gl.CULL_FACE)
 gl.enable(gl.DEPTH_TEST)
 return (value,speed)=>{
  gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT)
  gl.uniform1f(pos,value*angle);gl.uniform1f(exposure,speed*.035)
  gl.drawArrays(gl.TRIANGLES,0,data.length/4)
 }
}
// Project the very same physical cylinder in horizontal slices if WebGL2
// isn't available. Invert the camera projection just once per slice.
function projected(canvas,reel,atlas){
 const c=canvas.getContext('2d',{alpha:false})
 const strip=document.createElement('canvas')
 strip.width=240;strip.height=168*29
 const t=strip.getContext('2d')
 for(let j=0;j<29;j++)t.drawImage(atlas,0,336*strips[reel][(23+j)%25],480,336,0,j*168,240,168)
 // A short vertical shutter exposure at cruise speed. Bake this once
 // rather than filtering or compositing the entire screen on each frame.
 const blurred=document.createElement('canvas')
 blurred.width=strip.width;blurred.height=strip.height
 const b=blurred.getContext('2d')
 b.drawImage(strip,0,0)
 for(const [i,offset] of [-5,5,-10,10,-15,15].entries()){
  b.globalAlpha=1/(i+2)
  b.drawImage(strip,0,offset)
 }
 const rows=[]
 const {width:w,height:h}=canvas
 const sample=y=>{
  let lo=-.5,hi=.5
  for(let j=0;j<18;j++){
   const a=(lo+hi)/2
   if(radius*Math.sin(a)/(1+radius*(1-Math.cos(a))/focal)<412*y/h-206)lo=a
   else hi=a
  }
  return [168*lo/angle,240*(1+radius*(1-Math.cos(lo))/focal)/1.115]
 }
 const step=Math.max(2,Math.round(h/92))
 for(let y=0;y<h;y+=step){
  const [dy,width]=sample(y),[end]=sample(y+step)
  rows.push([y,dy,width,end-dy])
 }
 return (value,speed=0)=>{
  const texture=speed>.5?blurred:strip
  const center=168*(2.5+(value%25+25)%25)
  for(const [y,dy,width,range] of rows)c.drawImage(texture,120-width/2,center+dy,width,range,0,y,w,step)
 }
}
export function drums(els){
 const atlas=tiles()
 return els.map((holder,r)=>{
  const fresh=()=>{
   const el=document.createElement('canvas')
   const ratio=Math.min(1.5,Math.max(.65,holder.clientWidth*devicePixelRatio/254))
   el.width=Math.round(254*ratio);el.height=Math.round(412*ratio)
   holder.replaceChildren(el)
   return el
  }
  let draw,last=0
  function backup(){
   draw=projected(fresh(),r,atlas)
   holder.dataset.engine='projected'
   draw(last)
  }
  try{
   const el=fresh()
   const gl=el.getContext('webgl2',{alpha:false,antialias:false,failIfMajorPerformanceCaveat:true})
   if(!gl)throw Error('No GPU')
   draw=cylinder(gl,r,atlas)
   holder.dataset.engine='WebGL2'
   el.addEventListener('webglcontextlost',backup,{once:true})
  }catch{backup()}
  return (value,speed=0)=>{last=value;draw(value,speed)}
 })
}

// Accelerate to slightly over one revolution per second. Once the receipt
// arrives, solve a monotone cubic landing for each motor. A short damped
// recoil is limited to a fraction of one symbol, never an adjacent stop.
export function motion(old,stop,r,t,readyAt){
 const v=27, ramp=.19
 const time=Math.max(0,t-.058*r)
 const travel=u=>u<ramp?v*u*u/(2*ramp):v*(u-ramp/2)
 const brake=Math.max(.83+.35*r,readyAt+.19*r)
 if(stop==null||time<brake)return [old-travel(time),Math.min(1,time/ramp),false]
 const start=old-travel(brake)
 let distance=((start-stop)%25+25)%25
 if(distance<9)distance+=25
 const duration=.83
 const u=(time-brake)/duration
 if(u>=1.15)return [stop,0,true]
 if(u>=1)return [stop-.049*Math.sin((u-1)*Math.PI/.15),0,false]
 const delta=distance*u*u*(3-2*u)+v*duration*u*(1-u)**2
 const speed=(6*distance*u*(1-u)/(v*duration)+(1-u)*(1-3*u))
 return [start-delta,speed,false]
}
