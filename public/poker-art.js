// All artwork is drawn in a 160 by 222 vector card space.
const suits={
 '♠':'M0 -50 C-12 -31 -45 -18 -45 7 A23 23 0 0 0 -4 22 Q-6 37 -20 46 H20 Q6 37 4 22 A23 23 0 0 0 45 7 C45 -18 12 -31 0 -50',
 '♥':'M0 45 C-12 28 -47 8 -47 -17 C-47 -45 -14 -56 0 -28 C14 -56 47 -45 47 -17 C47 8 12 28 0 45',
 '♦':'M0 -50 Q17 -21 41 0 Q17 21 0 50 Q-17 21 -41 0 Q-17 -21 0 -50',
 '♣':'M-6 18 A22 22 0 1 1 -14 -17 A23 23 0 1 1 14 -17 A22 22 0 1 1 6 18 L4 18 Q6 37 20 46 H-20 Q-6 37 -4 18'
}
const pip=(s,x,y,size,fill='currentColor',rev=false)=>'<path fill="'+fill+'" transform="translate('+x+' '+y+') scale('+size/100+' '+(rev?-size:size)/100+')" d="'+suits[s]+'"/>'
const svg=body=>'<svg viewBox="0 0 160 222" aria-hidden="true" width="100%" height="100%">'+body+'</svg>'
const flip=body=>body+'<g transform="rotate(180 80 111)">'+body+'</g>'
const medallion=Array.from({length:36},(_,i)=>'<ellipse rx="20" ry="57" transform="rotate('+i*5+')" />').join('')
export const reverse=svg(`
 <rect x="5" y="5" width="150" height="212" rx="7" fill="#071642" stroke="#fff3c3" stroke-width="3"/>
 <rect x="10" y="10" width="140" height="202" rx="4" fill="#123987" stroke="#efb94a"/>
 <g fill="none" stroke="#90c6ff" opacity=".65" stroke-width=".48">${Array.from({length:18},(_,i)=>'<path d="M10 '+(12+i*10)+'L150 '+(40+i*10)+'M150 '+(12+i*10)+'L10 '+(40+i*10)+'"/>').join('')}</g>
 ${flip(`<path d="M12 64V12H148V64L125 44H35Z" fill="#081d57" stroke="#f9c962"/>
 <path d="M17 47V17H143V47L115 23L80 38L45 23Z" fill="#2356bb" stroke="#f9c962"/>
 ${pip('♠',27,29,15,'#ffe398')}${pip('♠',133,29,15,'#ffe398')}
 <path d="M35 44L80 14L125 44L80 78Z" fill="#082364" stroke="#ebbc56" stroke-width="2"/>
 <path d="M45 44L80 20L115 44L80 68Z" fill="none" stroke="#ebbc56"/>`)}
 <g transform="translate(80 111)" fill="none" stroke="#ffdd85" stroke-width=".6">${medallion}
 <circle r="44" fill="#082567" stroke-width="2"/><circle r="40"/><circle r="35" fill="#061638" stroke-dasharray="2 2"/>
 ${pip('♠',0,-3,56,'#ffd36b')}${pip('♠',0,-3,49,'#cd8525')}
 <text text-anchor="middle" y="7" font-family="Georgia,serif" font-size="17" font-weight="bold" fill="#fffac3" stroke="#481400" stroke-width=".45">BBT</text></g>`)
function court(rank,s){
 const gold='#ffc952',ink='#101e43',accent=rank==='Q'?'#b11f47':'#1a4eab'
 return '<rect x="31" y="16" width="98" height="190" fill="#fcdfa9" stroke="#191631" stroke-width="2"/>'+flip(`
 <g stroke="${ink}" stroke-width="1.6" stroke-linejoin="round">
 <path fill="${accent}" d="M32 111V88L60 73H104L128 90V112Z"/>
 <path fill="#ac193d" d="M32 95L58 79L104 112H74Z"/>
 <path fill="${gold}" d="M32 98L50 87L84 112H72L50 96L32 106ZM84 111L112 81L118 85L97 111Z"/>
 <path fill="${ink}" d="M51 84Q35 68 57 38L105 35Q130 92 101 87L90 77L58 91Z"/>
 <path fill="#fff1cb" d="M58 42L93 38L101 55L96 68L84 81L66 73L60 57Z"/>
 <path fill="none" d="M60 52Q68 47 76 52M83 51Q91 47 96 51M68 53L71 54M87 53L90 54M80 51L76 62L82 62M73 67Q80 70 87 66"/>
 ${rank==='K'?'<path fill="#172650" d="M59 55L68 66Q80 59 91 66L99 57L95 80L81 93L63 78Z"/><path stroke="#ffc952" d="M74 70H86M73 75L81 86L88 75" fill="none"/>':rank==='Q'?'<path fill="#d1203c" d="M72 66Q82 64 88 66Q79 74 72 66"/><circle cx="56" cy="63" r="5" fill="white"/>':'<path fill="#bb3524" d="M56 47L76 40L58 68L49 71Z"/>'}
 <path fill="${gold}" d="M51 48L44 21L64 34L78 18L95 34L116 20L107 47Z"/>
 <path fill="#b31e38" d="M52 44L53 39H108L107 44ZM72 33L78 25L85 33L78 39Z"/>
 <path fill="${gold}" d="M40 106L36 64L41 58L46 65L45 106Z"/>
 </g>${pip(s,115,65,19)}${pip(s,57,102,15,'#fff5bf')}`)
}
export function face(card,wild){
 const [r,s]=card,n=r==='T'?10:+r
 const corner=flip('<text x="19" y="34" fill="currentColor" text-anchor="middle" font-weight="bold" font-family="Georgia,serif" font-size="'+(n===10?29:36)+'">'+(n||r)+'</text>'+pip(s,19,51,24))
 let body=''
 if(r==='A')body='<g transform="translate(80 111)" fill="none" stroke="#c48722" stroke-width=".55" opacity=".7">'+medallion+'</g>'+pip(s,80,111,100,'#d49d34')+pip(s,80,111,91)+pip(s,80,111,25,'#ffde8b')
 else if(!n)body=court(r,s)
 else{
  const center=ys=>ys.map(y=>pip(s,80,y,36,'currentColor',y>111)).join('')
  if(n<=3)body=center(n===2?[54,168]:[42,111,180])
  else{
   const rows=n>=9?[40,87,135,182]:n>=6?[44,111,178]:[49,173]
   body=rows.map(y=>[52,108].map(x=>pip(s,x,y,35,'currentColor',y>111)).join('')).join('')
   body+=center(({5:[111],7:[77],8:[77,145],9:[111],10:[63,159]})[n]||[])
  }
 }
 return svg(corner+body+(wild&&r==='2'?'<rect x="13" y="91" width="134" height="40" rx="7" fill="#122a6d" stroke="#faaf1a" stroke-width="3"/><text x="80" y="121" font-size="29" font-weight="900" fill="#ffdc54" text-anchor="middle">WILD</text>':''))
}
