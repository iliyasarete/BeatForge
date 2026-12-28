const $=s=>document.querySelector(s);
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}

/* ---------- AUDIO ENGINE ---------- */
let actx=null,master,analyser,recDest,noiseBuf;
function audio(){
 if(actx)return actx;
 actx=new (window.AudioContext||window.webkitAudioContext)();
 master=actx.createGain();master.gain.value=+$("#vol").value/100;
 analyser=actx.createAnalyser();analyser.fftSize=256;
 recDest=actx.createMediaStreamDestination();
 master.connect(analyser);analyser.connect(actx.destination);analyser.connect(recDest);
 noiseBuf=actx.createBuffer(1,actx.sampleRate*0.5,actx.sampleRate);
 const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 drawViz();
 return actx;
}
$("#vol").addEventListener("input",e=>{if(master)master.gain.value=+e.target.value/100});

/* drum synthesis — zero samples */
function noiseSrc(){const s=actx.createBufferSource();s.buffer=noiseBuf;return s}
function kick(t){
 const o=actx.createOscillator(),g=actx.createGain();
 o.frequency.setValueAtTime(160,t);o.frequency.exponentialRampToValueAtTime(42,t+0.12);
 g.gain.setValueAtTime(1,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.28);
 o.connect(g);g.connect(master);o.start(t);o.stop(t+0.3);
}
function snare(t){
 const n=noiseSrc(),f=actx.createBiquadFilter(),g=actx.createGain();
 f.type="bandpass";f.frequency.value=1800;f.Q.value=0.8;
 g.gain.setValueAtTime(0.7,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.18);
 n.connect(f);f.connect(g);g.connect(master);n.start(t);n.stop(t+0.2);
 const o=actx.createOscillator(),g2=actx.createGain();o.frequency.value=190;
 g2.gain.setValueAtTime(0.3,t);g2.gain.exponentialRampToValueAtTime(0.001,t+0.08);
 o.connect(g2);g2.connect(master);o.start(t);o.stop(t+0.1);
}
function hihat(t,open){
 const n=noiseSrc(),f=actx.createBiquadFilter(),g=actx.createGain();
 f.type="highpass";f.frequency.value=7500;
 const dur=open?0.3:0.05;
 g.gain.setValueAtTime(0.35,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);
 n.connect(f);f.connect(g);g.connect(master);n.start(t);n.stop(t+dur+0.02);
}
function clap(t){
 for(let i=0;i<3;i++){const tt=t+i*0.012;const n=noiseSrc(),f=actx.createBiquadFilter(),g=actx.createGain();
 f.type="bandpass";f.frequency.value=1200;f.Q.value=1.5;
 g.gain.setValueAtTime(i===2?0.5:0.3,tt);g.gain.exponentialRampToValueAtTime(0.001,tt+(i===2?0.2:0.03));
 n.connect(f);f.connect(g);g.connect(master);n.start(tt);n.stop(tt+0.25)}
}
const TRACKS=[
 {name:"🥁 Kick",play:t=>kick(t)},
 {name:"🪘 Snare",play:t=>snare(t)},
 {name:"🎩 Hi-Hat",play:t=>hihat(t,false)},
 {name:"👏 Clap",play:t=>clap(t)},
];
const PRESETS={
 house:{kick:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0],snare:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0],hat:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,1],clap:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]},
 trap:{kick:[1,0,0,0,0,0,0,1,0,1,0,0,0,0,1,0],snare:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0],hat:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],clap:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1]},
 chill:{kick:[1,0,0,0,0,0,0,0,1,0,0,1,0,0,0,0],snare:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0],hat:[0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1],clap:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]},
 rock:{kick:[1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1],snare:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,1,0],hat:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],clap:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]},
};
let pattern=JSON.parse(JSON.stringify(PRESETS.house));
function keyFor(i){return ["kick","snare","hat","clap"][i]}

/* ---------- SEQUENCER UI ---------- */
const seqEl=$("#sequencer");let padEls=[];
TRACKS.forEach((tr,ti)=>{
 const row=document.createElement("div");row.className="seq-row";
 const name=document.createElement("button");name.className="track-name";name.textContent=tr.name;
 name.title="Preview sound";name.onclick=()=>{audio();actx.resume();tr.play(actx.currentTime)};
 row.append(name);padEls[ti]=[];
 for(let s=0;s<16;s++){
  const p=document.createElement("button");p.className="pad"+((s%4===0)?" beat":"");
  p.onclick=()=>{pattern[keyFor(ti)][s]^=1;p.classList.toggle("on",!!pattern[keyFor(ti)][s]);if(pattern[keyFor(ti)][s]){audio();actx.resume();tr.play(actx.currentTime)}};
  padEls[ti].push(p);row.append(p);
 }
 seqEl.append(row);
});
function renderPattern(){TRACKS.forEach((_,ti)=>{for(let s=0;s<16;s++)padEls[ti][s].classList.toggle("on",!!pattern[keyFor(ti)][s])})}
renderPattern();
document.querySelectorAll("[data-preset]").forEach(b=>b.onclick=()=>{pattern=JSON.parse(JSON.stringify(PRESETS[b.dataset.preset]));renderPattern();$("#bpm").value=b.dataset.preset==="trap"?140:b.dataset.preset==="chill"?92:124;$("#bpmTxt").textContent=$("#bpm").value;toast("🎛️ Preset loaded: "+b.textContent)});
$("#clearBtn").onclick=()=>{pattern={kick:Array(16).fill(0),snare:Array(16).fill(0),hat:Array(16).fill(0),clap:Array(16).fill(0)};renderPattern()};
$("#randomBtn").onclick=()=>{pattern={kick:Array.from({length:16},(_,i)=>i%4===0?1:(Math.random()<.2?1:0)),snare:Array.from({length:16},(_,i)=>i===4||i===12?1:0),hat:Array.from({length:16},()=>Math.random()<.6?1:0),clap:Array.from({length:16},()=>Math.random()<.12?1:0)};renderPattern();toast("🎲 Random beat generated")};

/* ---------- TRANSPORT / SCHEDULER ---------- */
let playing=false,curStep=0,nextTime=0,timerID=null;
function scheduler(){
 while(nextTime<actx.currentTime+0.12){
  scheduleStep(curStep,nextTime);
  const spb=60/(+$("#bpm").value)/4;
  nextTime+=spb;curStep=(curStep+1)%16;
 }
}
function scheduleStep(step,t){
 TRACKS.forEach((tr,ti)=>{if(pattern[keyFor(ti)][step])tr.play(t)});
 const stepsFromNow=Math.round((t-actx.currentTime)/(60/(+$("#bpm").value)/4));
 setTimeout(()=>highlightStep(step),Math.max(0,(t-actx.currentTime)*1000));
}
function highlightStep(step){
 TRACKS.forEach((_,ti)=>padEls[ti].forEach((p,s)=>p.classList.toggle("now",s===step)));
}
$("#bpm").addEventListener("input",e=>$("#bpmTxt").textContent=e.target.value);
function togglePlay(){
 audio();actx.resume();
 playing=!playing;const btn=$("#playBtn");
 if(playing){curStep=0;nextTime=actx.currentTime+0.06;timerID=setInterval(scheduler,25);btn.textContent="⏸ STOP";btn.classList.add("playing")}
 else{clearInterval(timerID);btn.textContent="▶ PLAY";btn.classList.remove("playing");highlightStep(-1)}
}
$("#playBtn").onclick=togglePlay;
document.addEventListener("keydown",e=>{
 if(e.code==="Space"&&!/INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement.tagName||"")){e.preventDefault();togglePlay()}
});

/* ---------- PIANO ---------- */
const NOTES=[];const base=261.63;const semis=[0,2,4,5,7,9,11];
const names=["C","D","E","F","G","A","B"];
const pianoEl=$("#piano");const keyMap={a:0,w:1,s:2,e:3,d:4,f:5,t:6,g:7,y:8,h:9,u:10,j:11,k:12,o:13,l:14,p:15,";":16};
let whiteIdx=0;const keyEls={};
function playNote(midiSemi,when=0){
 audio();const t=actx.currentTime+when;
 const o=actx.createOscillator(),g=actx.createGain();
 o.type=$("#wave").value;o.frequency.value=base*Math.pow(2,midiSemi/12);
 g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.35,t+0.02);
 g.gain.exponentialRampToValueAtTime(0.001,t+0.9);
 o.connect(g);g.connect(master);o.start(t);o.stop(t+1);
}
for(let oct=0;oct<2;oct++){
 semis.forEach((semi,wi)=>{
  const semiTotal=oct*12+semi;
  const d=document.createElement("div");d.className="key-w";d.innerHTML=`<span>${names[wi]}${oct+1}</span>`;
  d.onpointerdown=()=>{playNote(semiTotal);flash(d)};
  pianoEl.append(d);keyEls[semiTotal]=d;whiteIdx++;
  if([0,1,3,4,5].includes(wi)){
   const b=document.createElement("div");b.className="key-b";b.style.left=(whiteIdx/14*100)+"%";
   b.onpointerdown=e=>{e.stopPropagation();playNote(semiTotal+1);flash(b)};
   pianoEl.append(b);keyEls[semiTotal+1]=b;
  }
 });
}
function flash(el){el.classList.add("hit");setTimeout(()=>el.classList.remove("hit"),180)}
document.addEventListener("keydown",e=>{
 if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName||""))return;
 const k=e.key.toLowerCase();if(k in keyMap){playNote(keyMap[k]);if(keyEls[keyMap[k]])flash(keyEls[keyMap[k]])}
});

/* ---------- VISUALIZER ---------- */
const viz=$("#viz"),vctx=viz.getContext("2d");
function drawViz(){
 requestAnimationFrame(drawViz);
 const W=viz.width,H=viz.height;vctx.fillStyle="#00000088";vctx.fillRect(0,0,W,H);
 if(!analyser){vctx.fillStyle="#c026d355";vctx.font="700 16px sans-serif";vctx.textAlign="center";vctx.fillText("▶ Press play or tap a pad to start the audio engine",W/2,H/2);return}
 const data=new Uint8Array(analyser.frequencyBinCount);analyser.getByteFrequencyData(data);
 const bars=56,bw=W/bars;
 for(let i=0;i<bars;i++){
  const v=data[Math.floor(i/bars*data.length*0.7)]/255;const h=v*(H-16);
  const g=vctx.createLinearGradient(0,H-h,0,H);g.addColorStop(0,"#22d3ee");g.addColorStop(0.6,"#c026d3");g.addColorStop(1,"#f59e0b");
  vctx.fillStyle=g;vctx.beginPath();vctx.roundRect(i*bw+2,H-h-4,bw-4,h,5);vctx.fill();
 }
}
drawViz();

/* ---------- RECORDER ---------- */
let recorder=null,chunks=[],recStart=0,recTick=null;
$("#recBtn").onclick=function(){
 audio();actx.resume();
 if(recorder&&recorder.state==="recording"){recorder.stop();return}
 chunks=[];recorder=new MediaRecorder(recDest.stream);
 recorder.ondataavailable=e=>chunks.push(e.data);
 recorder.onstop=()=>{
  clearInterval(recTick);this.classList.remove("on");this.textContent="⏺ Start recording";$("#recTime").textContent="";
  const blob=new Blob(chunks,{type:recorder.mimeType||"audio/webm"});
  const link=$("#recLink");link.href=URL.createObjectURL(blob);link.download="beatforge-jam.webm";link.classList.remove("hidden");
  toast("⏺ Recording ready — download it!");
 };
 recorder.start();this.classList.add("on");this.textContent="⏹ Stop & save";
 recStart=Date.now();recTick=setInterval(()=>{const s=Math.floor((Date.now()-recStart)/1000);$("#recTime").textContent=`● REC ${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`},250);
 if(!playing)togglePlay();
};
