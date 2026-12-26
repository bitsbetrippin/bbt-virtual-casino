// Shared chip palette and denomination renderer. Values are whole fictional credits.
const colors=[
 [1,'#fffdf4','#2a6196','#c7ccd1'],[5,'#d91832','#fff4db','#8a0918'],
 [25,'#078652','#f6f8d8','#013e30'],[100,'#181d29','#faf6e2','#070813'],
 [500,'#8639bd','#eedcff','#461461'],[1000,'#ff72a4','#fff5e9','#a12060','#7f1758'],
 [5000,'#11398a','#ecf4ff','#001a49','#42abe6'],[10000,'#10151f','#ffd36d','#040913','#99590f']
]
function chip(v){
 const [,c,edge,d,stripe]=colors.find(a=>a[0]===v),label=v>=1000?v/1000+'K':v
 const marks=Array.from({length:8},(_,i)=>'<g transform="rotate('+45*i+')"><path d="M-11 -49H11L8 -31H-8Z" fill="'+edge+'"/>'+(stripe?'<path d="M-4 -49H4L3 -31H-3Z" fill="'+stripe+'"/>':'')+'<path d="M14 -39L18 -42L19 -36L15 -34Z" fill="'+edge+'"/></g>').join('')
 return '<svg class="token" viewBox="-51 -51 102 102" aria-hidden="true"><circle r="50" fill="'+d+'"/><circle r="48" fill="'+c+'" stroke="#ffffff85"/>'+marks+'<circle r="45" fill="none" stroke="#0002"/><circle r="34" fill="'+c+'" stroke="'+d+'" stroke-width="2"/><circle r="31" fill="#fff5da" stroke="'+edge+'"/><circle r="28" fill="none" stroke="'+d+'" stroke-width="1.4" stroke-dasharray="2 1"/><g text-anchor="middle" fill="'+d+'"><text y="-13" font-size="9" font-family="Georgia,serif" font-weight="bold" letter-spacing="1">BBT</text><text y="10" font-size="'+(v<10?31:v<100?27:24)+'" font-family="Arial,sans-serif" font-weight="900" fill="'+(v===1?'#172537':d)+'">'+label+'</text><path d="M-15 16H-4L0 13L4 16H15L4 18L0 21L-4 18Z" fill="'+(v===1?'#244667':c)+'"/></g></svg>'
}
function breakdown(n){
 const out=[]
 for(const [v] of [...colors].reverse()){
  const k=Math.floor(n/v)
  if(k)out.push([v,k])
  n-=k*v
 }
 return out
}
function stack(n){
 return breakdown(n).slice(0,3).map(([v,k],i)=>'<span class="pile" data-css="--p:'+i+'">'+Array.from({length:Math.min(6,k)},(_,j)=>'<i data-css="--j:'+j+'">'+chip(v)+'</i>').join('')+'</span>').join('')
}

export {colors,chip,stack,breakdown}
