import {bets,ranks,factors,score} from './twin-rules.js'
export async function mountTwin({id,data,pots,submit}){
 const css=document.createElement('link')
 css.rel='stylesheet'
 css.href='twin.css'
 const loaded=new Promise((resolve,reject)=>{css.onload=resolve;css.onerror=reject})
 document.head.append(css)
 await loaded
 document.querySelectorAll('link[rel=stylesheet]').forEach(link=>{if(link!==css)link.remove()})
 document.body.innerHTML=`

<nav><div class="logo">BBT <span>CASINO</span></div><div class="row tabs"><button id="war">Department of War Chest</button><button id="alien">Earth’s Last Stand</button></div><div class="row"><button id="audio" aria-pressed="false">Sound off</button><button id="help">How to play</button></div></nav>
<main>
<section id="victory" hidden aria-label="Bonus results">
<canvas id="victoryArt" width="900" height="1680" aria-hidden="true"></canvas>
<div id="victoryText">
<div id="victorySource"></div>
<div id="medal"></div>
<div id="winScale"><div id="winGrade"></div></div>
<div id="countPlate"><div id="countValue"></div><div id="countUnit">bbtUSD</div></div>
<div id="victoryMultiple" aria-live="polite"></div>
</div>
<button id="skipCount">Show total</button>
</section>
<section id="reinforce" hidden aria-live="polite">
<canvas id="celebrate" width="900" height="1650" aria-hidden="true"></canvas>
<div id="headline5"><span id="banner"></span><strong>+2</strong><b>FREE SPINS</b><span id="newCount"></span></div>
</section>
<section id="flight" aria-live="polite">
<div id="clouds"></div><canvas id="trail" width="500" height="960" aria-hidden="true"></canvas>
<div id="brief"><span id="mission"></span><strong id="headline"></strong></div>
<div id="guidance"></div>
</section><div id="flash"></div><div class="sky" id="sea"></div><div class="sky" id="earth"></div><canvas id="barrage" aria-hidden="true"></canvas><header><div class="kicker" id="tag"></div><h1 id="title"></h1></header>
<div class="deck"><section class="airspace">
<button id="free" class="ship"><span class="craft"></span><span class="badge">FREE SPINS<em id="freeInfo">6 SPINS</em></span></button>
<div id="tiers"></div>
<button id="climb" class="ship"><span class="craft"></span><span class="badge">JACKPOT<em id="rankInfo">3 SHIELDS</em></span></button>
</section><div class="board">
<div class="status"><span id="msg" aria-live="polite"></span><div class="row"><span id="charge">BONUS</span><div id="meter"></div></div></div>
<canvas width="1800" height="912" id="game" aria-label="Five reels and two descending prize tracks"></canvas>
</div></div>
<div class="controls"><div><small>BALANCE</small><output id="balance"></output></div><div><small>BET · bbtUSD</small><div class="row bet"><button id="minus" aria-label="Lower bet">−</button><select id="stake" aria-label="Bet"></select><button id="plus" aria-label="Raise bet">+</button></div></div><div><small id="winLabel">LAST WIN</small><output id="win">0.00</output></div><button id="spin">SPIN ⟳</button></div>
<footer><span>Fictional bbtUSD · No cash value or prizes</span><div class="row"><button id="floor">Floor</button><button id="speed">Cinematic</button></div></footer>
</main>
<dialog id="rules"><h2>MISSION BRIEF</h2><p>Spin five reels. The three horizontal rows and two V lines pay left to right. Match three, four or five of the same ordinary symbol for 1×, 3× or 8× the bet per line. Stars substitute. A line of only stars also pays.</p>
<p>Each spin drops a new prize down both sides. An outer weapon fires across its row, converts one inner symbol to a wild star and claims the opposite prize. A fresh token replaces it after impact. Credit tokens pay the marked multiple. A BOOST doubles all line wins, stacking up to 4×. A RANK pays the Min tier. A charged cell adds two bonus units.</p>
<p>Collect six crates or cores across spins at the same bet and theme. Tap the left aircraft for six free spins or the right for a jackpot climb. Free spins increase firepower. The climb starts with three shields. Two or more charge units in a free spin add two spins, up to twelve total. During the climb, the highlighted target is the next tier. Each hit locks in the brighter award. Each miss costs a shield. Higher targets and the final shield have longer charge sequences. Collect the highest tier reached.</p>
<p>Charge and side prizes are saved with your player by machine and bet. Free spins use a separate copy of your prize tracks. A spin that earns a bonus holds the stake until you pick. Reopen the casino to resume an unfinished choice. Your selection settles the full result before the animation plays. Each paid reel position has a 0.24% chance of a crate or core before weapon placement. Each side fires on 3.5% of paid spins and 59% of free spins. Each climb shot has a 29% hit chance. The bonus finale counts up the total earned in that feature. Celebrations build at 10×, 25×, 50×, 100×, 250× and 1,000× your bet. Select Show total to skip the count. Sound on enables the machine’s score and effects. Switch machines to change the music. Space spins when the spin button or page is focused.</p><button id="close">Return</button></dialog>

`
 document.getElementById('floor').onclick=()=>location.reload()
 const game=t=>t?'0-5':'0-4'
const $ = (id) => document.getElementById(id),
  ctx = $("game").getContext("2d");
ctx.scale(2, 2);
const atlas = new Image();
atlas.src = "twin-atlas.jpg";
const colors = [
  "#89e3ff",
  "#62fbb3",
  "#e5a5ff",
  "#ff86bb",
  "#ffe777",
  "#ff9947",
  "#ff5757",
];
const credits = (value) =>
  (value / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const roll = (n) => Math.floor(Math.random() * n);
const startingGrid = [0, 3, 1, 2, 0, 4, 1, 6, 3, 5, 2, 0, 3, 1, 2];
let theme = 0,
  balance = data.available,
  stake = 100,
  busy = true,

  fast = false,
  sound = false,
  oscillatorContext;
let state,
  total = 0,
  fx = null,
  mode = "",
  lastWin = 0;
const saves = new Map();
function beep(
  freq,
  duration = 0.12,
  volume = 0.035,
  finish = freq,
  type = "sine",
) {
  if (!sound) return;
  const a = oscillatorContext,
    t = a.currentTime,
    osc = a.createOscillator(),
    gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(finish, t + duration);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain);
  gain.connect(audioMix.effects);
  osc.start();
  osc.stop(t + duration);
}
const tracks = {"navybase": "twin-navybase.mp3", "navybonus": "twin-navybonus.mp3", "navywin": "twin-navywin.mp3", "orbitbase": "twin-orbitbase.mp3", "orbitbonus": "twin-orbitbonus.mp3", "orbitwin": "twin-orbitwin.mp3", "missile": "twin-missile.mp3", "rail": "twin-rail.mp3", "boom": "twin-boom.mp3"};
let winOffset=0, audioMix, activeScore, scorePhase="base", intensity=0;

function createMix(a) {
  const gain=(to,value)=>{
    const node=a.createGain();
    node.gain.value=value;
    node.connect(to);
    return node;
  };
  const limiter=a.createDynamicsCompressor();
  limiter.threshold.value=-10;
  limiter.knee.value=7;
  limiter.ratio.value=9;
  limiter.attack.value=.004;
  limiter.release.value=.21;
  limiter.connect(a.destination);
  const master=gain(limiter,0);
  const music=gain(master,.67);
  const effects=gain(master,.85);
  const duck=gain(music,1);
  const filter=a.createBiquadFilter();
  filter.type="lowpass";
  filter.Q.value=.2;
  filter.connect(duck);
  const noise=a.createBuffer(1,a.sampleRate,a.sampleRate);
  const data=noise.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  return {master,music,effects,duck,filter,noise,buffers:{}};
}
function fadeParam(param,value,duration=.08){
  const t=oscillatorContext.currentTime;
  param.cancelScheduledValues(t);
  param.setTargetAtTime(value,t,duration/3);
}
async function loadSounds(){
  const a=oscillatorContext;
  await Promise.all(Object.entries(tracks).map(async ([name,data])=>{
    const bytes=await (await fetch(data)).arrayBuffer();
    audioMix.buffers[name]=await a.decodeAudioData(bytes);
  }));
}
function setScore(phase,energy=0){
  scorePhase=phase;
  intensity=energy;
  if(!sound)return;
  const a=oscillatorContext, now=a.currentTime;
  const key=(theme?"orbit":"navy")+phase;
  const buffer=audioMix.buffers[key];
  if(!buffer)return;
  const openness=phase==="base"?10500:4100+energy*14500;
  fadeParam(audioMix.filter.frequency,openness,.65);
  const level=phase==="base"?.48:.5+.32*energy;
  if(activeScore?.key===key){
    fadeParam(activeScore.volume.gain,level,.5);
    return;
  }
  if(activeScore){
    const old=activeScore;
    fadeParam(old.volume.gain,0,.65);
    old.node.stop(now+1.4);
  }
  const node=a.createBufferSource(),volume=a.createGain();
  node.buffer=buffer;
  node.loop=phase!=="win";
  volume.gain.value=0;
  node.connect(volume).connect(audioMix.filter);
  node.start(now,phase==="win"?Math.max(0,winOffset):0);
  fadeParam(volume.gain,level,.44);
  activeScore={key,node,volume};
}
function playEffect(name,level,pan=0,rate=1,destination=pan){
  if(!sound||!audioMix.buffers[name])return;
  const a=oscillatorContext,t=a.currentTime;
  const source=a.createBufferSource(),volume=a.createGain(),stereo=a.createStereoPanner();
  source.buffer=audioMix.buffers[name];
  source.playbackRate.value=rate;
  volume.gain.value=level;
  stereo.pan.setValueAtTime(pan,t);
  stereo.pan.linearRampToValueAtTime(destination,t+(fast?.23:.92));
  source.connect(volume).connect(stereo).connect(audioMix.effects);
  source.start();
  const dip=audioMix.duck.gain;
  fadeParam(dip,.52,.06);
  dip.setTargetAtTime(1,t+.2,.18);
}
function fireSound(direction,shell=false){
  const pan=direction*.68;
  if(theme)playEffect("rail",.8,-pan,1,pan);
  else if(shell)playEffect("boom",.71,-pan,1.42,pan*.4);
  else {
    playEffect("missile",.88,-pan,1,pan);
    airRush(1.45,pan,.58,3200,310);
  }
}
function impactSound(position,hit=true){
  playEffect("boom",hit?.64:.38,position,theme?1.21:.92);
}
function weaponCharge(seconds){
  if(!sound)return;
  const a=oscillatorContext,now=a.currentTime;
  const duration=fast?seconds/4:seconds;
  for(const pitch of (theme?[155,161,317]:[68,94])){
    const node=a.createOscillator(),gain=a.createGain();
    node.type=theme?"sine":"triangle";
    node.frequency.setValueAtTime(pitch,now);
    node.frequency.exponentialRampToValueAtTime(pitch*(theme?5:1.8),now+duration);
    gain.gain.setValueAtTime(.0001,now);
    gain.gain.linearRampToValueAtTime(theme?.034:.058,now+duration*.91);
    gain.gain.linearRampToValueAtTime(0,now+duration);
    node.connect(gain).connect(audioMix.effects);
    node.start();node.stop(now+duration);
  }
}
$("audio").onclick=async()=>{
  const button=$("audio");
  button.disabled=true;
  try{
    oscillatorContext??=new AudioContext();
    await oscillatorContext.resume();
    if(!audioMix){
      button.textContent="Loading…";
      audioMix=createMix(oscillatorContext);
      await loadSounds();
    }
    sound=!sound;
    button.textContent=sound?"Sound on":"Sound off";
    button.setAttribute("aria-pressed",String(sound));
    fadeParam(audioMix.master.gain,sound?1:0,.06);
    if(sound)setScore(scorePhase,intensity);
    else if(activeScore){
      activeScore.node.stop(oscillatorContext.currentTime+.14);
      activeScore=null;
    }
  }catch(error){
    sound=false;
    audioMix=null;
    button.textContent="Retry sound";
    console.error("Audio could not start",error);
  }finally{button.disabled=false;}
};
document.addEventListener("visibilitychange",()=>{
  if(!oscillatorContext)return;
  if(document.hidden)oscillatorContext.suspend();
  else if(sound)oscillatorContext.resume();
});
function airRush(length,pan,volume,from,to){
  if(!sound)return;
  const a=oscillatorContext,t=a.currentTime;
  const duration=fast?length/4:length;
  const source=a.createBufferSource(),filter=a.createBiquadFilter();
  const gain=a.createGain(),stereo=a.createStereoPanner();
  source.buffer=audioMix.noise;
  source.loop=true;
  filter.type="bandpass";
  filter.Q.value=.72;
  filter.frequency.setValueAtTime(from,t);
  filter.frequency.exponentialRampToValueAtTime(to,t+duration);
  gain.gain.setValueAtTime(.0001,t);
  gain.gain.linearRampToValueAtTime(volume,t+duration*.13);
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
  stereo.pan.setValueAtTime(-pan,t);
  stereo.pan.linearRampToValueAtTime(pan,t+duration*.8);
  source.connect(filter).connect(gain).connect(stereo).connect(audioMix.effects);
  source.start(t);source.stop(t+duration);
}

function fresh() {
  return {
    grid: startingGrid.slice(),
    tracks: [
      [2, "BOOST", 1],
      [5, "CELL", 3],
    ],
    charge: 0,
  };
}
function message(text) {
  $("msg").textContent = text;
}
function display() {
  $("balance").textContent = credits(balance);
  $("win").textContent = credits(mode ? total : lastWin);
  $("winLabel").textContent = mode
      ? "BONUS WIN"
      : "LAST WIN";
  $("meter").innerHTML = Array.from(
    { length: 6 },
    (_, i) => '<i class="' + (i < state.charge ? "lit" : "") + '"></i>',
  ).join("");
  $("charge").textContent = mode || "BONUS";
  for (const name of [
    "war",
    "alien",
    "stake",
    "minus",
    "plus",
    "spin",

  ])
    $(name).disabled = busy;
  $("free").disabled=$("climb").disabled=true;
  $("spin").disabled=busy||balance<stake;
  $("minus").disabled = busy || stake === bets[0];
  $("plus").disabled = busy || stake === 500;
  $("spin").textContent = busy
    ? mode || "SPINNING"
    : balance < stake
      ? balance < 1
        ? "NO CREDIT"
        : "LOW BET"
      : "SPIN ⟳";
}
function select(t) {
  theme = t;
  setScore("base");
  stake = Number($("stake").value);
  const id = t + "-" + stake;
  if (!saves.has(id)) saves.set(id, {...fresh(),...pots[game(t)+":"+stake]});
  state = saves.get(id);
  document.body.classList.toggle("space", !!theme);
  $("war").setAttribute("aria-pressed", !t);
  $("alien").setAttribute("aria-pressed", !!t);
  $("title").innerHTML = t
    ? "Earth’s <b>Last Stand</b>"
    : "Department of <b>War Chest</b>";
  $("tag").textContent = t
    ? "✦   ORBITAL DEFENSE   ✦"
    : "★   NAVAL COMMAND   ★";
  $("tiers").innerHTML = ranks
    .map(
      (r, i) =>
        '<div class="tier" id="tier' +
        i +
        '">' +
        r +
        "<span>" +
        credits(stake * factors[i]) +
        "</span></div>",
    )
    .reverse()
    .join("");
  ranks.forEach((_, i) => { $("tier"+i).style.setProperty("--step", i); $("tier"+i).style.setProperty("--t",colors[i]) })
  lastWin = 0;
  message(t ? "Collect 6 cores to launch" : "Collect 6 crates to launch");
  display();
}
$("stake").innerHTML = bets
  .map((n) => '<option value="' + n + '">' + credits(n) + "</option>")
  .join("");
$("stake").value = 100;
$("stake").onchange = () => select(theme);
$("war").onclick = () => select(0);
$("alien").onclick = () => select(1);
for (const [name, dir] of [
  ["minus", -1],
  ["plus", 1],
])
  $(name).onclick = () => {
    $("stake").selectedIndex += dir;
    select(theme);
  };
$("help").onclick = () => $("rules").showModal();
$("close").onclick = () => $("rules").close();
$("speed").onclick = () => {
  fast = !fast;
  $("speed").textContent = fast ? "Quick" : "Cinematic";
};
const clamp = (x) => Math.min(1, Math.max(0, x)),
  ease = (x) => x * x * (3 - 2 * x);
function animate(ms, draw, finishEarly) {
  return new Promise((resolve) => {
    let start = performance.now(),
      progress = 0;
    function frame(now) {
      progress = clamp(
        progress + (Math.max(0, now - start) * (fast ? 4 : 1)) / ms,
      );
      start = now;
      if (finishEarly?.()) progress=1;
      draw(progress);
      if (progress < 1) requestAnimationFrame(frame);
      else resolve();
    }
    requestAnimationFrame(frame);
  });
}
function rect(x, y, w, h, r, fill, border) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}
function label(text, x, y, size, color = "white") {
  ctx.font = size + "px Flight, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}
function icon(id, x, y, size) {
  let n = id + 8 * theme,
    w = atlas.width / 4,
    h = atlas.height / 4;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.drawImage(
    atlas,
    (n % 4) * w,
    Math.floor(n / 4) * h,
    w,
    h,
    x - size / 2,
    y - size / 2,
    size,
    size,
  );
  ctx.restore();
}
const X = (c) => 194 + 128 * c,
  Y = (r) => 76 + 152 * r;
function token(v, x, y) {
  if (!v) return;
  const color =
    typeof v === "number"
      ? "#ffd36b"
      : v === "CELL"
        ? "#75edff"
        : v === "BOOST"
          ? "#d6a0ff"
          : "#ff806e";
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  rect(-53, -53, 106, 106, 25, "#081523", color);
  ctx.shadowBlur = 0;
  rect(-47, -47, 94, 94, 21, color + "20", color + "66");
  label(
    typeof v === "number"
      ? v + "×"
      : v === "CELL"
        ? "+2"
        : v === "BOOST"
          ? "2×"
          : "MIN",
    0,
    -9,
    43,
    color,
  );
  label(
    typeof v === "number" ? "CREDIT" : v === "RANK" ? "RANK" : v,
    0,
    24,
    19,
  );
  ctx.restore();
}
function line(points, color, width) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}
function burst(x, y, p, color) {
  ctx.save();
  ctx.globalAlpha = 1 - p;
  ctx.shadowColor = color;
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(x, y, 8 + 84 * p, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 6 * (1 - p);
  ctx.stroke();
  for (let i = 0; i < 32; i++) {
    const angle = i * 2.4,
      d = (45 + (i % 6) * 19) * Math.sqrt(p),
      a = Math.cos(angle),
      b = Math.sin(angle);
    line(
      [
        [x + a * d, y + b * d + p * p * 50],
        [x + a * d * 1.22, y + b * d * 1.22 + p * p * 50],
      ],
      i % 3 ? color : "white",
      3,
    );
  }
  ctx.restore();
}
function render(time) {
  ctx.clearRect(0, 0, 900, 456);
  if (fx?.type === "rank") {
    drawCommand(fx);
    requestAnimationFrame(render);
    return;
  }
  let glow = theme ? "#59eeff" : "#ffb544",
    pulse = (Math.sin(time / 550) + 1) / 2;
  const spin = fx?.type === "spin";
  for (let side = 0; side < 2; side++) {
    let x = side ? 836 : 64;
    rect(x - 61, 0, 122, 456, 12, theme ? "#20143b" : "#2a1d18", glow + "77");
    for (let r = spin ? -1 : 0; r < 3; r++) {
      let y = Y(r) + (spin ? 152 * ease(clamp(fx.p * 1.55)) : 0);
      token(r < 0 ? fx.drops[side] : state.tracks[side][r], x, y);
    }
  }
  for (let c = 0; c < 5; c++) {
    const moving = spin ? clamp(fx.p / (0.62 + 0.095 * c)) : 1;
    const offset =
      moving === 1 ? 0 : (8 + c) * 152 * (1 - Math.pow(1 - moving, 2.25));
    const shift = Math.floor(offset / 152);
    for (let r = -1; r < 3; r++) {
      const y = Y(r) + (offset % 152),
        x = X(c);
      const idx = r - shift + 8 + c;
      let symbol =
        moving === 1
          ? state.grid[r * 5 + c]
          : idx >= 0 && idx < 3
            ? fx.next[idx * 5 + c]
            : idx >= 8 + c
              ? state.grid[(idx - 8 - c) * 5 + c]
              : fx.strip[c][(idx + 30) % 30];
      if (y < -70 || symbol === undefined) continue;
      let active = fx?.wins?.includes(r * 5 + c);
      const grad = ctx.createLinearGradient(x, y - 74, x, y + 74);
      grad.addColorStop(0, active ? "#685324" : theme ? "#211e44" : "#182d40");
      grad.addColorStop(1, "#050c19");
      rect(x - 62, y - 74, 124, 148, 10, grad, active ? glow : "#51677b88");
      const pop=fx?.type==="shot" && fx.convertedAt!==null && r===fx.row && c===fx.wild
        ? Math.sin(Math.PI*clamp((fx.p-fx.convertedAt)/.28)):0;
      if(symbol===7) {
        rect(x-59,y-71,118,142,10,glow+"26",glow);
        icon(symbol,x,y-5,111+5*pulse+29*pop);
      }else if(symbol===4&&!theme){
        ctx.save();
        ctx.translate(x+6,y);
        ctx.scale(.83,.83);
        const airborne=fx?.type==="shot" && fx.side===0 && fx.row===r && fx.p>=.14;
        if(airborne){
          for(const dy of [-13,13]){
            rect(-57,dy-5,103,10,3,"#52647b","#97aaba");
            line([[-53,dy],[39,dy]],"#192538",3);
          }
          for(const dx of [-44,-16,12])rect(dx,-18,7,36,2,"#334255","#77899c");
          ctx.globalAlpha=ease(clamp((fx.p-.83)/.17));
        }
        if(ctx.globalAlpha>0)ordnance(false,time/1000);
        ctx.restore();
      }else icon(symbol,x,y,118);
      if ([4, 5, 6, 7].includes(symbol)) {
        rect(x - 43, y + 47, 86, 22, 6, "#020913dc");
        label(
          ["FIRE", "FIRE", theme ? "CORE" : "CRATE", "WILD"][symbol - 4],
          x,
          y + 58,
          19,
          glow,
        );
      }
    }
  }
  if (fx?.type === "shot") drawVolley(fx);
  if (fx?.type === "lines") {
    ctx.save();
    ctx.shadowColor = glow;
    ctx.shadowBlur = 18;
    ctx.globalAlpha = 0.55 + 0.45 * Math.sin(fx.p * Math.PI);
    for (let path of fx.paths)
      line(
        path.map((r, c) => [X(c), Y(r)]),
        glow,
        5,
      );
    ctx.restore();
  }
  if (fx?.type === "collect") {
    fx.sources.forEach((index, i) => {
      const progress = ease(clamp((fx.p - i * 0.055) * 1.45));
      const x = X(index % 5),
        y = Y(Math.floor(index / 5));
      const dx = x + ((cabinet.classList.contains("sortie")?855:805) - x) * progress,
        dy = y * (1 - progress) - 65 * Math.sin(progress * Math.PI);
      ctx.save();
      ctx.shadowBlur = 22;
      ctx.shadowColor = glow;
      ctx.globalAlpha = 1 - progress * 0.6;
      icon(6, dx, dy, 97 - progress * 55);
      ctx.restore();
    });
  }
  if (fx?.type === "award") {
    ctx.save();
    ctx.globalAlpha = Math.min(1, fx.p * 5, (1 - fx.p) * 5);
    rect(120, 117, 660, 222, 22, "#020b19ed", glow);
    label(fx.title, 450, 175, 46, glow);
    label(fx.value, 450, 260, 78);
    ctx.restore();
  }
  requestAnimationFrame(render);
}
async function award(title, value) {
  beep(440, 0.5, 0.05, 880);
  await animate(2100, (p) => {
    fx = { type: "award", title, value, p };
  });
  fx = null;
}
// Reels use transparent paths for moving ordnance. Only the exhaust emits light.
function bloom(x,y,r,color){
  if(r<=0)return;
  const halo=ctx.createRadialGradient(x,y,0,x,y,r);
  halo.addColorStop(0,"#fff");
  halo.addColorStop(.2,color);
  halo.addColorStop(1,color+"00");
  ctx.fillStyle=halo;
  ctx.fillRect(x-r,y-r,2*r,2*r);
}
function ordnance(shell,time){
  const metal=ctx.createLinearGradient(0,-13,0,13);
  const shades=shell?["#74401b","#fffccd","#edb95a","#64310f","#d99a46"]:
    ["#263750","#fff","#b9d4ea","#334965","#acbad3"];
  shades.forEach((v,i)=>metal.addColorStop(i/4,v));
  const tail=shell?-28:-56;
  const flame=44+9*Math.sin(time*65);
  const plume=ctx.createLinearGradient(tail-flame,0,tail,0);
  plume.addColorStop(0,"#ff561000");plume.addColorStop(.64,"#ff9a1b");plume.addColorStop(1,"#fffbe7");
  ctx.beginPath();ctx.moveTo(tail,-8);
  ctx.quadraticCurveTo(tail-24,-6,tail-flame,0);
  ctx.quadraticCurveTo(tail-24,6,tail,8);
  ctx.fillStyle=plume;ctx.fill();
  bloom(tail,0,22,"#ff8123");
  if(!shell){
    for(const sign of [-1,1]){
      ctx.save();ctx.scale(1,sign);
      ctx.beginPath();ctx.moveTo(-43,6);ctx.lineTo(-59,26);ctx.lineTo(-41,26);ctx.lineTo(-18,8);
      ctx.fillStyle="#e63728";ctx.fill();ctx.strokeStyle="#ffb48e";ctx.lineWidth=1.3;ctx.stroke();
      ctx.restore();
    }
  }
  ctx.beginPath();ctx.moveTo(tail,-11);ctx.lineTo(16,-11);
  ctx.quadraticCurveTo(37,-10,shell?39:57,0);ctx.quadraticCurveTo(37,10,16,11);
  ctx.lineTo(tail,11);ctx.closePath();ctx.fillStyle=metal;ctx.fill();
  ctx.strokeStyle="#241a20";ctx.lineWidth=1.4;ctx.stroke();
  ctx.save();ctx.clip();
  if(!shell){
    const paint=ctx.createLinearGradient(0,-12,0,12);
    paint.addColorStop(0,"#ffd5bf");paint.addColorStop(.4,"#fd3922");paint.addColorStop(1,"#720e20");
    ctx.fillStyle=paint;ctx.fillRect(23,-12,40,24);
  }
  for(const x of [tail+5,tail+10,13,18]){
    ctx.fillStyle="#192331";ctx.fillRect(x,-12,2.6,24);
  }
  ctx.fillStyle="#ffffff9e";ctx.fillRect(tail+3,-7,30-tail,2);
  ctx.restore();
}
function fireProgress(p){
  return ease(clamp((p-.14)/.50));
}
function drawVolley(shot){
  const {p,side,row,wild,value,convertedAt}=shot;
  const dir=side?-1:1, origin=X(side?4:0), end=side?64:836, y=Y(row);
  const travel=fireProgress(p), x=origin+(end-origin)*travel;
  const impact=clamp((p-.64)/.36);
  const color=theme?"#56eeff":"#ffac34";
  ctx.save();
  ctx.lineCap="round";
  if(p<.64){
    ctx.strokeStyle=color;ctx.lineWidth=3.5;
    ctx.beginPath();ctx.arc(end,y,58+5*Math.cos(p*28),0,Math.PI*2);ctx.stroke();
    bloom(origin+dir*46,y,40*Math.sin(Math.PI*clamp(p/.27)),color);
  }
  if(p>=.14 && (theme||!impact)){
    ctx.save();
    ctx.globalAlpha=1-clamp(impact*4);
    if(theme){
      const beam=[[origin,y],[x,y]];
      ctx.globalCompositeOperation="lighter";
      line(beam,"#164fff42",36);line(beam,"#22baff99",17);line(beam,"#ebffff",6);
      for(let i=0;i<4;i++){
        const u=travel-i*.135;
        if(u>0)bloom(origin+(end-origin)*u,y,i?13:33,color);
      }
      for(const sign of [-1,1]){
        const wave=Array.from({length:45},(_,i)=>[origin+(x-origin)*i/44,y+sign*Math.sin(i*.6-p*60)*12]);
        line(wave,"#78faffac",2);
      }
    }else{
      for(let i=1;i<28;i++){
        const t=travel-i*.011;
        if(t<=0)break;
        const dx=origin+(end-origin)*t;
        ctx.fillStyle='rgba(242,233,214,'+(.22*(1-i/28))+')';
        ctx.beginPath();ctx.arc(dx,y+Math.sin(i*.75+p*8)*i*.24,5+i*.4,0,Math.PI*2);ctx.fill();
      }
      ctx.translate(x,y-9*Math.sin(Math.PI*travel));ctx.scale(dir,1);
      ctx.rotate(-.045*Math.cos(travel*Math.PI));
      ordnance(!!side,p);
    }
    ctx.restore();
  }
  if(convertedAt!==null){
    const t=clamp((p-convertedAt)/.32),wx=X(wild);
    if(t<1){
      ctx.save();ctx.globalAlpha=1-t;
      bloom(wx,y,70*(1-t),color);
      ctx.translate(wx,y);ctx.rotate(t*Math.PI);
      for(let i=0;i<10;i++){
        ctx.rotate(Math.PI/5);
        line([[0,15+36*t],[0,32+53*t]],color,3);
      }
      ctx.restore();
    }
  }
  if(p>=.64){
    burst(end,y,impact,color);
    bloom(end,y,(1-impact)*82,color);
    const labelY=y+(row===0?92:-92);
    ctx.save();
    ctx.globalAlpha=Math.min(1,impact*7,(1-impact)*5);
    ctx.translate(end+(450-end)*ease(clamp(impact*2.5)),labelY+15*(1-impact));
    ctx.font="40px Flight";
    const width=ctx.measureText(value).width+46;
    rect(-width/2,-30,width,60,28,"#050f20f7",color);
    label(value,0,0,40,color);
    ctx.restore();
  }
  ctx.restore();
}
async function shootReels(side,row,wild,text,free,refill){
  const shot={type:"shot",side,row,wild,value:text,p:0,convertedAt:null};
  let launched=false,landed=false;
  weaponCharge((free?2.36:1.8)*.14);
  await animate(free?2360:1800,p=>{
    shot.p=p;
    fx=shot;
    if(!launched&&p>=.14){
      launched=true;
      fireSound(side?-1:1,side===1);
    }
    const distance=(side?4-wild:wild)/5;
    if(shot.convertedAt===null && fireProgress(p)>=distance){
      shot.convertedAt=p;
      state.grid[row*5+wild]=7;
      beep(460,.26,.047,910);
    }
    if(p>=.64&&!landed){
      landed=true;
      impactSound(side?-.76:.76);
      state.tracks[1-side][row]=null;
      message((side?"Left":"Right")+" prize · "+text);
    }
  });
  state.tracks[1-side][row]=refill;
}
function freeMeter(spin,allowed,units){
  $("meter").innerHTML=[0,1].map(i=>'<i class="'+(i<units?"lit":"")+'"></i>').join("");
  $("charge").textContent=allowed>=12?"MAX SPINS":"RETRIGGER";
  $("freeInfo").textContent=spin+" OF "+allowed;
}
async function reinforcements(spin,allowed){
  setScore("bonus",1);
  airRush(1.5,.2,.18,130,3500);
  const panel=$("reinforce");
  const layer=$("celebrate");
  const brush=layer.getContext("2d");
  const color=theme?"#69faff":"#ffb440";
  $("newCount").textContent=(allowed-spin)+" FREE SPINS LEFT";
  $("banner").textContent=theme?"ORBITAL BACKUP":"REINFORCEMENTS";
  panel.hidden=false;
  let announced=false;
  beep(130,1.1,.065,1040,"triangle");
  await animate(3550,p=>{
    const enter=ease(clamp(p/.24)),leave=ease(clamp((p-.77)/.23));
    const peak=clamp((p-.19)/.25);
    panel.style.opacity=enter*(1-leave);
    $("headline5").style.transform="translateY("+(20*(1-enter)-20*leave)+"cqw) scale("+
      (.62+.38*enter+.12*Math.sin(Math.PI*peak))+")";
    brush.clearRect(0,0,900,1650);
    brush.save();
    brush.translate(450,805);
    brush.rotate(p*1.1);
    for(let i=0;i<24;i++){
      brush.rotate(Math.PI/12);
      const beam=brush.createLinearGradient(0,0,0,830);
      beam.addColorStop(0,color+"a0");beam.addColorStop(1,color+"00");
      brush.fillStyle=beam;brush.beginPath();brush.moveTo(0,0);
      brush.lineTo(-50,830);brush.lineTo(50,830);brush.fill();
    }
    brush.restore();
    for(let j=0;j<5;j++){
      const t=clamp((p-.13-j*.115)/.36);
      if(!t||t===1)continue;
      const x=[450,195,695,250,680][j],y=[800,460,1110,1090,450][j];
      brush.globalAlpha=1-t;
      for(let i=0;i<85;i++){
        const angle=i*2.4,dist=Math.sqrt(t)*(90+i%19*14);
        const dx=Math.cos(angle),dy=Math.sin(angle);
        brush.strokeStyle=[color,"#fff7cf","#ffaf43","#ffffff"][i%4];
        brush.lineWidth=2+i%5;
        brush.beginPath();brush.moveTo(x+dx*dist,y+dy*dist+140*t*t);
        brush.lineTo(x+dx*(dist+24),y+dy*(dist+24)+140*t*t);brush.stroke();
      }
      brush.globalAlpha=1;
    }
    if(!announced&&p>=.24){
      announced=true;
      mode="FREE "+spin+"/"+allowed;
      display();freeMeter(spin,allowed,2);
      beep(180,.6,.1,40,"triangle");beep(600,.9,.065,1250);
    }
  });
  panel.hidden=true;
}


async function round(free,outcome) {
  const {next,drops,wilds,refills,pay}=outcome;
  const strip = Array.from({ length: 5 }, () =>
      Array.from({ length: 30 }, () => roll(4)),
    );
  let stopped = 0;
  airRush(2.45,.32,.085,420,1950);
  await animate(2550, (p) => {
    fx = { type: "spin", p, next, drops, strip };
    while (stopped < 5 && p >= 0.62 + 0.095 * stopped) {
      for (let r = 0; r < 3; r++)
        state.grid[r * 5 + stopped] = next[r * 5 + stopped];
      airRush(.13,0,.18,3500,550);
      beep(180 + stopped * 40, 0.13, 0.042, 65);
      stopped++;
    }
  });
  state.grid = next;
  state.tracks = state.tracks.map((track, i) => [
    drops[i],
    ...track.slice(0, 2),
  ]);
  fx = null;
  const sources = next.flatMap((symbol, i) => (symbol === 6 ? [i] : []));
  let bonus = sources.length,
    mult = 1;
  if (sources.length) {
    beep(310, 0.62, 0.04, 1000);
    await animate(920, (p) => (fx = { type: "collect", sources, p }));
  }
  if(free)freeMeter(free.spin,free.allowed,bonus);
  for (let side of [0, 1]) {
    const pos = next.indexOf(4 + side);
    if (pos < 0) continue;
    let row = Math.floor(pos / 5),
      wild = wilds[side],
      value = state.tracks[1 - side][row];
    let text =
      typeof value === "number"
        ? "+" + credits(value * stake)
        : value === "BOOST"
          ? "2× LINES"
          : value === "CELL"
            ? "+2 CHARGE"
            : "MIN +" + credits(5 * stake);
    if (value === "BOOST") mult *= 2;
    else if (value === "CELL") bonus += 2;

    message(
      theme ? "Railgun discharge" : side ? "Deck gun firing" : "Missile away",
    );
    await shootReels(side,row,wild,text,free,refills[side]);
    if(free)freeMeter(free.spin,free.allowed,bonus);
  }
  const result = score(state.grid);
  if (!free) state.charge += bonus;
  if (free) total += pay;
  else lastWin = pay;
  display();
  if(free)freeMeter(free.spin,free.allowed,bonus);
  message(
    pay
      ? "Won " +
          credits(pay) +
          " bbtUSD" +
          (mult > 1 ? " · " + mult + "× lines" : "")
      : bonus
        ? "Charge collected"
        : "Ready for launch",
  );
  if (pay) beep(460, 0.45, 0.045, 930);
  await animate(
    pay ? 1200 : 440,
    (p) => (fx = { type: "lines", ...result, p }),
  );
  fx = null;
  return { bonus, pay };
}
const cabinet = document.querySelector("main");
const flight = $("flight");
const aircraft = [$("free"), $("climb")];
const ground = [...cabinet.querySelectorAll("header,#tiers,.board,.controls,footer")];
const trail = $("trail").getContext("2d");
const sparks = Array.from({ length: 65 }, (_, i) => ({
  x: (i * 173.3) % 500,
  y: (i * 61.3) % 960,
  depth: .25 + (i % 9) / 12
}));

function paintSky(offset, speed) {
  trail.clearRect(0, 0, 500, 960);
  trail.fillStyle = theme ? "#9cf6ff" : "#ffe093";
  for (const dot of sparks) {
    trail.globalAlpha = dot.depth * .8;
    const y = (dot.y + offset * dot.depth) % 960;
    trail.fillRect(dot.x, y, dot.depth * 2.2, 2 + speed * dot.depth * 38);
  }
}

function camera(height, speed) {
  for (const layer of ground) {
    layer.style.transform = 'translateY(' + height * 107 + 'cqw)';
    layer.style.opacity = 1 - clamp(height * 1.6);
  }
  flight.style.opacity = clamp(height * 2);
  $("clouds").style.transform = 'translateY(' + height * 32 + '%) scale(' + (1.08 + height * .07) + ')';
  $("brief").style.opacity = $("guidance").style.opacity = clamp((height - .5) * 2);
  $("brief").style.transform = 'translateY(' + (height - 1) * 29 + 'cqw)';
  paintSky(height * 640, speed);
}

function positionShip(ship, x, y, scale, bank, alpha) {
  ship.style.transform = 'translate(' + x + 'cqw,' + y + 'cqw) rotate(' + bank + 'deg) scale(' + scale + ')';
  ship.style.opacity = alpha;
}

async function flyToChoice() {
  setScore("bonus",.14);
  airRush(2.6,.38,.17,390,2800);
  cabinet.classList.add("inFlight");
  $("clouds").style.backgroundImage = getComputedStyle($(theme ? "earth" : "sea")).backgroundImage;
  $("mission").textContent = theme ? "REACTOR ONLINE" : "WAR CHEST OPEN";
  $("headline").textContent = theme ? "CHOOSE YOUR RESCUE" : "CHOOSE YOUR FLIGHT";
  $("guidance").textContent = theme ? "Select a helicopter to launch" : "Select a balloon to launch";
  $("speed").disabled = true;
  $("freeInfo").textContent = "6 SPINS";
  $("rankInfo").textContent = "3 SHIELDS";
  beep(110, 1.8, .045, 660, "triangle");
  await animate(2750, p => {
    const rise = ease(clamp(p / .89));
    camera(rise, Math.sin(Math.PI * rise));
    aircraft.forEach((ship, i) => {
      const t = ease(clamp((p - .06 * i) / .94));
      const side = i ? -1 : 1;
      const arc = Math.sin(t * Math.PI);
      positionShip(ship, side * (13.6 * t - 3 * arc), 34 * t + 9 * arc,
        1 + .52 * t, side * arc * (theme ? 10 : 5), 1);
    });
  });
}

async function launchFeature(option) {
  setScore("bonus",.34);
  const chosen = $(option);
  $("headline").textContent = option === "free" ? "FREE SPINS" : "JACKPOT CLIMB";
  $("guidance").textContent = option === "free" ? "6 sorties · Reinforcements enabled" : "Min secured · 3 shields";
  beep(670, .75, .05, 1240);
  let returning = false;
  await animate(2950, p => {
    const approach = ease(clamp(p / .43));
    const descend = ease(clamp((p - .36) / .64));
    camera(1 - descend, Math.sin(Math.PI * descend));
    $("flash").style.opacity = .55 * Math.pow(Math.sin(Math.PI * clamp((p - .28) / .45)), 4);
    if (p > .43 && !returning) {
      returning = true;
      beep(620, 1.15, .04, 85, "triangle");
    }
    aircraft.forEach((ship,i) => {
      const side = i ? -1 : 1;
      if (ship === chosen) {
        const x = (13.6 + 22.5 * approach) * (1 - descend);
        const y = (34 + 3 * approach) * (1 - descend) - 4 * descend;
        positionShip(ship, side * x, y, 1 + (.52 + .58 * approach) * (1 - descend),
          side * (6 * Math.sin(Math.PI * approach) - 9 * Math.sin(Math.PI * descend)), 1);
      } else {
        const leave = ease(clamp(p / .36));
        const back = ease(clamp((p - .58) / .42));
        positionShip(ship, side * (13.6 - 43 * leave) * (1 - back),
          (34 - 28 * leave) * (1 - back), 1 + .52 * (1 - leave),
          -side * 12 * Math.sin(Math.PI * leave), 1 - leave + back);
      }
    });
  });
  chosen.classList.add("flying");
  for (const ship of aircraft) {
    ship.style.removeProperty("transform");
    ship.style.removeProperty("opacity");
  }
  for (const layer of ground) {
    layer.style.removeProperty("transform");
    layer.style.removeProperty("opacity");
  }
  cabinet.classList.remove("inFlight");
  $("speed").disabled = false;
  $("flash").style.opacity = 0;
}

const barrage = $("barrage");
const gun = barrage.getContext("2d");
function streak(points, color, width) {
  gun.beginPath();
  for (const [x,y] of points) gun.lineTo(x,y);
  gun.lineWidth=width;
  gun.strokeStyle=color;
  gun.stroke();
}
function light(x,y,r,color) {
  if(r<=0)return;
  const gradient=gun.createRadialGradient(x,y,0,x,y,r);
  gradient.addColorStop(0,"#ffffff");
  gradient.addColorStop(.16,color);
  gradient.addColorStop(1,color+"00");
  gun.fillStyle=gradient;
  gun.fillRect(x-r,y-r,r*2,r*2);
}
function mount(x,y,angle,charge,recoil,color) {
  gun.save();
  gun.translate(x,y);
  const steel=gun.createLinearGradient(-52,0,52,0);
  ["#18273a","#8095a8","#323f52","#101827","#50627a"].forEach((c,i)=>steel.addColorStop(i/4,c));
  function armor(x,y,w,h,r,fill){
    gun.beginPath();gun.roundRect(x,y,w,h,r);gun.fillStyle=fill;gun.fill();
    gun.strokeStyle="#98aabd";gun.lineWidth=1.5;gun.stroke();
  }
  armor(-82,20,164,48,10,steel);
  armor(-63,-26,126,75,18,"#172332");
  gun.rotate(angle);
  gun.translate(0,22*recoil);
  if(theme) {
    for(const side of [-1,1]){
      armor(side*31-15,-178,30,170,7,steel);
      streak([[side*16,-17],[side*16,-175]],"#184565",8);
      streak([[side*16,-17],[side*16,-17-158*charge]],color,6);
      for(let i=0;i<5;i++)armor(side*32-18,-46-i*25,36,10,3,i<5*charge?color:"#192942");
    }
    if(charge>0)light(0,-35-135*charge,charge*35,color);
  }else{
    armor(-46,-160,92,145,9,steel);
    armor(-51,-170,102,25,5,"#334050");
    armor(-47,-175,94,12,4,"#121926");
    for(let i=0;i<4;i++)armor(-49,-55-i*22,98,8,2,"#15202f");
    streak([[-28,-141],[-28,-56]],color,5);
    streak([[28,-141],[28,-56]],color,5);
  }
  armor(-49,-47,98,90,30,steel);
  armor(-31,-30,62,58,22,"#101b29");
  light(0,0,9+charge*21,color);
  gun.restore();
}
function reticle(x,y,progress,color){
  gun.save();
  gun.translate(x,y);
  gun.rotate(progress*Math.PI);
  const radius=72-35*progress;
  gun.strokeStyle=color;gun.lineWidth=4;
  for(let i=0;i<4;i++){
    gun.rotate(Math.PI/2);
    gun.beginPath();gun.arc(0,0,radius,.18,1.38);gun.stroke();
    streak([[0,radius-10],[0,radius+12]],color,3);
  }
  gun.restore();
}
function explosion(x,y,p,color) {
  gun.save();
  gun.globalAlpha=1-p;
  light(x,y,130*(1-p),color);
  for(let i=0;i<2;i++){
    gun.beginPath();gun.arc(x,y,12+(95+i*37)*Math.sqrt(p),0,Math.PI*2);
    gun.lineWidth=6*(1-p);gun.strokeStyle=color;gun.stroke();
  }
  for(let i=0;i<46;i++){
    const angle=i*2.4, r=(45+i%9*15)*Math.sqrt(p);
    const point=d=>[x+Math.cos(angle)*d,y+Math.sin(angle)*d+80*p*p];
    streak([point(r),point(r*1.2)],i%2?color:"#fff",3);
  }
  gun.restore();
}
// The shared atlas uses black for empty space. Remove the matte once for overlay flight.
let missileSprite;
function getMissile(){
  if(missileSprite)return missileSprite;
  const w=atlas.width/4,h=atlas.height/4;
  missileSprite=document.createElement("canvas");
  missileSprite.width=w;
  missileSprite.height=h;
  const sprite=missileSprite.getContext("2d");
  sprite.drawImage(atlas,0,h,w,h,0,0,w,h);
  const pixels=sprite.getImageData(0,0,w,h);
  const data=pixels.data;
  for(let i=0;i<data.length;i+=4){
    data[i+3]=255*clamp((Math.max(data[i],data[i+1],data[i+2])-14)/38);
  }
  sprite.putImageData(pixels,0,0);
  return missileSprite;
}
function projectile(start,end,travel,fade,color,side){
  gun.save();
  gun.globalAlpha=fade;
  if(theme){
    const point=t=>[start[0]+(end[0]-start[0])*t,start[1]+(end[1]-start[1])*t];
    const tip=point(travel);
    gun.globalCompositeOperation="lighter";
    streak([start,tip],"#158aff44",40);
    streak([start,tip],"#1be9ff99",19);
    streak([start,tip],"#efffff",7);
    for(let i=0;i<6;i++){
      const t=travel-i*.17;
      if(t>0)light(...point(t),i?22:52,color);
    }
  }else{
    const point=t=>[start[0]+(end[0]-start[0])*t-side*94*Math.sin(Math.PI*t),start[1]+(end[1]-start[1])*t];
    for(let i=30;i>=1;i--){
      const t=travel-i*.014;
      if(t<0)continue;
      const [x,y]=point(t);
      gun.fillStyle='rgba(220,228,235,'+(.29*(1-i/31))+')';
      gun.beginPath();gun.arc(x+Math.sin(i)*i*.3,y,7+i*.6,0,Math.PI*2);gun.fill();
      if(i<10)streak([point(t),point(t+.015)],i<5?"#ffefa7":"#ff7823",13-i);
    }
    const [x,y]=point(travel), [px,py]=point(travel-.01);
    gun.translate(x,y);gun.rotate(Math.atan2(y-py,x-px));
    light(-52,0,32,"#ff7733");
    gun.globalCompositeOperation="screen";
    gun.drawImage(getMissile(),-60,-60,120,120);
  }
  gun.restore();
}
function drawSalvo(shot) {
  const {p,level,hit,side}=shot;
  const charge=ease(clamp(p/.38));
  const flight=clamp((p-.38)/.32);
  const impact=clamp((p-.70)/.3);
  const color=theme?"#35eaff":"#ffa02c";
  const bounds=cabinet.getBoundingClientRect();
  const unit=900/cabinet.clientWidth;
  const target=$("tier"+(level+1)).getBoundingClientRect();
  const board=$("game").getBoundingClientRect();
  const y=(board.top-bounds.top-cabinet.clientTop+board.height*.69)*unit;
  const ty=(target.top-bounds.top-cabinet.clientTop+target.height*.5)*unit;
  const x=450-side*297;
  const tx=450-side*ease(clamp((p-.43)/.27))*(hit?0:335);
  const angle=Math.atan2(450-x,y-ty);
  const start=[x+175*Math.sin(angle),y-175*Math.cos(angle)];
  const scale=barrage.width/900;
  gun.setTransform(scale,0,0,scale,0,0);
  gun.clearRect(0,0,900,barrage.height/scale);
  gun.lineCap="round";
  const recoil=Math.sin(Math.PI*clamp((p-.38)/.12));
  for(const dir of [1,-1]){
    const firing=dir===side;
    mount(450-dir*297,y,dir*Math.abs(angle)*(.75+.25*charge),
      firing?charge*(1-clamp(flight*3)):0,firing?recoil:0,color);
  }
  if(p<.7)reticle(450,ty,charge,color);
  if(p<.38)light(...start,charge*37,color);
  if(p>=.38){
    light(...start,recoil*85,color);
    if(impact===0||theme)projectile(start,[tx,ty],flight**1.3,1-clamp(impact*1.7),color,side);
  }
  if(impact>0)explosion(tx,ty,impact,hit?colors[level+1]:"#ff6047");
}
function drawCommand(shot) {
  const {p,level,hit,shields}=shot;
  const secured=level+Number(p>=.7&&hit);
  const remaining=shields-Number(p>=.7&&!hit);
  const color=theme?"#53ecff":"#ffc357";
  const bg=ctx.createLinearGradient(0,0,0,456);
  bg.addColorStop(0,"#030914");bg.addColorStop(1,theme?"#10264c":"#242632");
  ctx.fillStyle=bg;ctx.fillRect(0,0,900,456);
  for(let i=0;i<20;i++)line([[450,0],[i*100-500,456]],"#ffffff0f",2);
  for(let i=1;i<9;i++)line([[0,i*i*7],[900,i*i*7]],"#ffffff10",2);
  label(ranks[secured]+" SECURED",450,62,43,colors[secured]);
  label(credits(factors[secured]*stake),450,146,75);
  for(let i=0;i<3;i++){
    const x=392+i*58;
    ctx.beginPath();ctx.moveTo(x-20,210);ctx.lineTo(x,203);ctx.lineTo(x+20,210);
    ctx.lineTo(x+17,236);ctx.lineTo(x,250);ctx.lineTo(x-17,236);ctx.closePath();
    ctx.fillStyle=i<remaining?color:"#364158";ctx.fill();
  }
  const status=p<.38?(theme?"CHARGING":"ARMING"):p<.7?(theme?"RAIL STRIKE":"IN FLIGHT"):hit?"DIRECT HIT":"SHIELD LOST";
  label(status,450,295,38,p>=.7&&!hit?"#ff8686":color);
  rect(316,330,268,13,6,"#07101c");
  rect(316,330,268*clamp(p/.38)*(1-clamp((p-.38)/.32)),13,6,color);
  label(p>=.7?(hit?ranks[secured]+" LOCKED":remaining?"RELOADING":"SHIELDS DOWN"):"TARGET  •  "+ranks[level+1],450,412,37);
}
async function jackpotClimb(hits) {
  let shields=3,level=0,side=1;
  cabinet.classList.add("salvo");
  $("tier0").classList.add("on");
  barrage.width=1350;
  barrage.height=Math.round(1350*cabinet.clientHeight/cabinet.clientWidth);
  while(shields>0 && level<6){
    const hit=hits[level+3-shields];
    const target=$("tier"+(level+1));
    const shot={type:"rank",level,shields,side,hit,p:0};
    target.classList.add("aim");
    message((shields===1?"Last shield · ":"Target · ")+ranks[level+1]);
    let fired=false,landed=false;
    setScore("bonus",Math.min(1,.35+.10*level+.09*(3-shields)));
    weaponCharge(.38*(3.2+level*.235+(shields===1?.4:0)));
    await animate(3200+level*235+(shields===1?400:0),p=>{
      shot.p=p;
      fx=shot;
      if(!fired&&p>=.38){
        fired=true;
        fireSound(side*.68);
      }
      if(!landed&&p>=.7){
        landed=true;
        impactSound(hit?0:-side*.66,hit);
        target.classList.remove("aim");
        if(hit){
          level++;
          target.classList.add("on");
          total=stake*factors[level];
          $("win").textContent=credits(total);
          message(ranks[level]+" secured");
          beep(440+70*level,.55,.055,960+90*level);
        }else{
          shields--;
          message(shields?"Shield lost":"Final shield lost");
          beep(260,.48,.055,55);
        }
        $("rankInfo").textContent=shields+(shields===1?" SHIELD":" SHIELDS");
      }
      drawSalvo(shot);
    });
    side=-side;
  }
  gun.clearRect(0,0,900,2400);
  return level;
}

// Each extra tier adds a beat to the count. All monetary arithmetic uses minor units.
const milestones = [0,10,25,50,100,250,1000];
const headlines = ["WIN","BIG WIN","MEGA WIN","EPIC WIN","ULTRA WIN","LEGENDARY","GRAND WIN"];
const victorySurface = $("victoryArt").getContext("2d");
const formatBonus = new Intl.NumberFormat("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});

function paintCelebration(seconds, tier, pulse, finish) {
  const g = victorySurface;
  const palette = theme ? ["#77f9ff","#2cafff","#cb90ff","#fffaff"] : ["#fff2a4","#ffb323","#ff6540","#fffbee"];
  g.clearRect(0,0,900,1680);
  g.save();
  g.translate(450,595);
  g.rotate(seconds*.13);
  const ray=g.createLinearGradient(0,0,0,1050);
  ray.addColorStop(0,palette[0]+"91");
  ray.addColorStop(.46,palette[1]+"2e");
  ray.addColorStop(1,palette[2]+"00");
  g.fillStyle=ray;
  g.globalAlpha=.37+tier*.07+pulse*.18;
  for(let i=0;i<30;i++){
    g.rotate(Math.PI/15);
    g.beginPath();g.moveTo(0,0);g.lineTo(-48,1050);g.lineTo(48,1050);g.fill();
  }
  g.restore();
  if(pulse>0){
    g.save();
    g.globalAlpha=pulse*.72;
    g.strokeStyle=palette[0];g.lineWidth=2+6*pulse;
    g.beginPath();g.arc(450,635,100+(1-pulse)*520,0,Math.PI*2);g.stroke();
    g.restore();
  }
  // Confetti and coin trajectories use fixed phase offsets, independent of game outcomes.
  for(let i=0;i<48+tier*27;i++){
    const depth=.38+(i*17%47)/72;
    const t=seconds*(.11+.13*depth)+i*.618;
    const y=(t%1)*1820-70;
    const x=(i*283)%920+Math.sin(3*t+i)*52;
    const size=depth*(7+tier);
    g.save();g.translate(x,y);
    g.globalAlpha=(x>128&&x<772&&y>600&&y<1290)?.22:.88;
    g.fillStyle=palette[i%4];
    if(tier>=2&&i%5===0){
      g.rotate(.37*Math.sin(i+seconds*3));
      g.scale(.14+.86*Math.abs(Math.cos(seconds*4+i)),1);
      g.beginPath();g.arc(0,0,size*1.88,0,Math.PI*2);g.fill();
      g.strokeStyle="#fffad5";g.lineWidth=2;g.stroke();
      g.beginPath();g.arc(0,0,size*1.32,0,Math.PI*2);g.strokeStyle="#512924";g.stroke();
      g.fillStyle="#182237";g.textAlign="center";g.textBaseline="middle";
      g.font=(size*2.3)+"px Flight";g.fillText("B",0,0);
    }else{
      g.rotate(i+seconds*(1.3+depth));
      g.fillRect(-size/2,-size,size*(.25+.75*Math.abs(Math.cos(seconds*4+i))),size*2);
    }
    g.restore();
  }
  if(tier>=1 || finish){
    const count=2+tier+(finish?3:0);
    for(let i=0;i<count;i++){
      const age=(seconds*.72+i*.382)%1;
      const cx=i%2?740-(i*41%115):130+(i*39%120);
      const cy=[225,1320,460,180,1440,475,760,1100][i%8];
      g.save();g.translate(cx,cy);
      g.globalAlpha=(1-age)**1.6;
      g.lineWidth=4;g.strokeStyle=palette[i%4];
      g.beginPath();
      for(let j=0;j<43;j++){
        const angle=j*2.4, r=Math.sqrt(age)*(120+((j*13)%100)+10*tier);
        const dx=Math.cos(angle),dy=Math.sin(angle);
        g.moveTo(dx*r,dy*r+age*age*130);
        g.lineTo(dx*(r+27),dy*(r+27)+age*age*130);
      }
      g.stroke();g.restore();
    }
  }
  if(tier>=3){
    g.save();g.globalCompositeOperation="lighter";
    for(const side of [-1,1]){
      g.save();g.translate(450+side*430,1670);
      g.rotate(-side*(.36+.27*Math.sin(seconds*1.7)));
      const sweep=g.createLinearGradient(-165,0,165,0);
      sweep.addColorStop(0,"#ffffff00");sweep.addColorStop(.5,palette[0]+"44");sweep.addColorStop(1,"#ffffff00");
      g.fillStyle=sweep;g.beginPath();g.moveTo(0,0);g.lineTo(-165,-1770);g.lineTo(165,-1770);g.fill();g.restore();
    }
    g.restore();
  }
}

async function countBonus(title, amount) {
  const panel=$("victory"), next=$("skipCount");
  const multiple=amount/stake;
  const grade=milestones.findLastIndex(limit=>multiple>=limit);
  const duration=amount===0?750:2400+grade*960;
  winOffset=Math.max(0,8.5-duration/1000);
  if(amount>0)setScore("win",.28);
  const stops=milestones.slice(0,grade+1).map(limit=>limit*stake);
  if(stops.at(-1)!==amount)stops.push(amount);
  let skip=false, previous=-1, lastTick=-1, changedAt=0;
  const oldFocus=document.activeElement;
  $("victorySource").textContent=title;
  $("countValue").style.fontSize=Math.min(20,137/credits(amount).length)+"cqw";
  $("victoryMultiple").textContent="";
  $("countValue").textContent="0.00";
  $("winGrade").textContent="";
  panel.style.opacity=0;
  panel.hidden=false;
  next.hidden=false;
  next.onclick=()=>{skip=true;};
  next.focus({preventScroll:true});
  const reduced=document.body.classList.contains("quiet")||matchMedia("(prefers-reduced-motion: reduce)").matches;
  function paint(amountShown,ms,done){
    const tier=milestones.findLastIndex(limit=>amountShown>=limit*stake);
    if(tier!==previous){
      previous=tier;changedAt=ms;
      if(amount>0)setScore("win",.28+.7*tier/6);
      $("winGrade").textContent=amount===0?"COMPLETE":headlines[tier];
      if(amount>0)beep(265+85*tier,.42,.044,540+115*tier,"triangle");
    }
    const tick=Math.floor(ms/88);
    if(!done && amountShown && tick!==lastTick){
      lastTick=tick;beep(415+50*tier+tick%4*18,.07,.017,530+70*tier);
    }
    $("countValue").textContent=formatBonus.format(amountShown/100);
    const pulse=reduced?0:1-ease(clamp((ms-changedAt)/520));
    $("winScale").style.transform="scale("+(1+.09*pulse)+")";
    $("medal").style.transform="scale("+(1+.07*pulse)+")";
    paintCelebration(reduced?0:ms/1000,tier,pulse,done);
  }
  await animate(duration,p=>{
    const phase=p*(stops.length-1);
    const segment=Math.max(0,Math.min(stops.length-2,Math.floor(phase)));
    const start=stops[segment],end=stops[segment+1]??start;
    const t=phase-segment;
    const progress=segment===stops.length-2?1-(1-t)**2:t;
    const shown=Math.min(amount,Math.floor(start+(end-start)*progress));
    panel.style.opacity=clamp(p*7);
    $("victoryText").style.transform=reduced?"none":"translateY("+((1-ease(clamp(p*5)))*12)+"cqw)";
    paint(shown,p*duration,false);
  },()=>skip||reduced);
  next.hidden=true;
  panel.style.opacity=1;
  $("victoryText").style.transform="none";
  $("victoryMultiple").textContent=multiple.toLocaleString("en-US",{maximumFractionDigits:2})+"× BET";
  changedAt=duration;
  if(amount>0){
    setScore("win",1);
    airRush(.9,0,.12,2600,240);
    beep(165,.65,.055,54,"triangle");
    beep(620+grade*80,.85,.055,1290+grade*100);
  }
  await animate(1850+grade*140,p=>{
    paint(amount,duration+p*(1850+grade*140),true);
    panel.style.opacity=1-ease(clamp((p-.79)/.21));
  });
  panel.hidden=true;
  setScore("base");
  next.onclick=null;
  if(oldFocus && oldFocus.isConnected)oldFocus.focus({preventScroll:true});
}

let chooseFeature = null;
for(const name of ["free", "climb"]){
  $(name).onclick = () => {
    if (chooseFeature) chooseFeature(name);

  };
}

async function bonus(opening) {
  const original = state;
  state=structuredClone(original);
  total=0;
  await flyToChoice();
  document.body.classList.add("choosing");
  message("BONUS · PICK AN AIRCRAFT");
  $("free").disabled=$("climb").disabled=false;
  const option=await new Promise(resolve=>{chooseFeature=resolve;});
  chooseFeature=null;
  document.body.classList.remove("choosing");
  $("free").disabled=$("climb").disabled=true;
  const result=await submit({id:opening.id,round:opening.round,step:1,action:option});
  $("freeInfo").textContent="6 SPINS";
  $("rankInfo").textContent="3 SHIELDS";
  await launchFeature(option);
  let title = "FREE SPINS TOTAL";
  if (option === "free") {
    cabinet.classList.add("sortie");
    let allowed = 6;
    for (let n = 1; n <= allowed; n++) {
      setScore("bonus",.35+.55*n/allowed);
      mode = "FREE " + n + "/" + allowed;
      display();
      freeMeter(n,allowed,0);
      message("Enhanced firepower");
      const { bonus } = await round({spin:n,allowed},result.series[n-1]);
      if (bonus >= 2 && allowed < 12) {
        allowed += 2;
        await reinforcements(n,allowed);
      }
    }
  } else {
    mode = "CLIMB";
    total=stake*factors[0];
    display();
    const level=await jackpotClimb(result.hits);
    title = ranks[level] + " JACKPOT";
    total = stake * factors[level];

  }
  cabinet.classList.remove("sortie");
  display();
  await countBonus(title,total);
  cabinet.classList.remove("salvo");
  for(const tier of document.querySelectorAll(".tier.on"))tier.classList.remove("on");

  message("Bonus · " + credits(total) + " bbtUSD");
  $(option).classList.remove("flying");
  $("freeInfo").textContent="6 SPINS";
  $("rankInfo").textContent="3 SHIELDS";
  state = original;
  mode = "";

  balance=result.available;
  lastWin=result.gross;
}
async function play(opening=null){
  if(busy||(!opening&&balance<stake))return;
  busy=true;
  lastWin=0;
  display();
  try{
    message('Checking wallet…');
    const receipt=opening||await submit({id:game(theme),step:0,action:'Spin',bet:stake});
    balance=receipt.available;
    if(receipt.spin){
      Object.assign(state,structuredClone(receipt.before));
      message('Prize drop');
      const {pay}=await round(false,receipt.spin);
      if(pay>=8*stake){
        winOffset=6.5;
        setScore("win",.72);
        await award("DIRECT HIT", credits(pay));
        if(!receipt.actions)setScore("base");
      }
    }else{
      lastWin=receipt.gross;
      message('Recovered · '+credits(lastWin)+' bbtUSD');
    }
    Object.assign(state,structuredClone(receipt.pot));
    if(receipt.actions)await bonus(receipt);
    busy=false;
    display();
  }catch{
    message("Interrupted · Reopen from Floor");
    $("floor").disabled=false;
    $("floor").onclick=()=>location.reload();
    document.body.classList.remove("choosing");
    cabinet.classList.remove("inFlight","sortie","salvo");
    camera(0,0);
    $("flight").hidden=true;
    $("victory").hidden=true;
    $("reinforce").hidden=true;
    $("spin").textContent="Reload";
    $("spin").disabled=false;
    $("spin").onclick=()=>location.reload();
  }
}
$("spin").onclick = () => play();
document.addEventListener("keydown", (e) => {
  if (
    e.code === "Space" &&
    !e.repeat &&
    e.target === document.body &&
    !document.querySelector("dialog[open]")
  ) {
    e.preventDefault();
    play();
  }
});

if(data.stake)$("stake").value=data.stake;
select(Number(id==='0-5'));
try{await atlas.decode()}catch{
  message("Artwork unavailable · Return to Floor");
  return;
}
busy=false;
display();
requestAnimationFrame(render);
if(data.round)await play(data);
}
