const T=THREE,$=id=>document.getElementById(id),rnd=Math.random;
addEventListener('error',e=>{let el=$('err');if(!el){el=document.createElement('div');el.id='err';el.style.cssText='position:fixed;left:8px;right:8px;top:40%;z-index:99;background:#900;color:#fff;font:13px monospace;padding:8px;pointer-events:none;overflow-wrap:anywhere';document.body.appendChild(el)}el.textContent='Ошибка v'+VER+': '+e.message+' @'+(e.filename||'').split('/').pop().split('?')[0]+':'+e.lineno+':'+e.colno});
// ---- событийная шина (задел под сетевую синхронизацию) ----
window.GameBus={q:[],on:null};
function emit(type,d){const e=Object.assign({type,t:performance.now()},d);GameBus.q.push(e);if(GameBus.q.length>200)GameBus.q.shift();SFX.play(type,e);if(GameBus.on)GameBus.on(e)}
// ---- звук: всё синтезируется в WebAudio, без файлов ----
const SFX=(()=>{let ac=null,out,nb,on=true,paused=false,hum={},last={};
 try{on=localStorage.getItem('kc_snd')!=='0'}catch(e){}
 function init(){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();
  const comp=ac.createDynamicsCompressor();comp.connect(ac.destination);out=ac.createGain();out.gain.value=on?.6:0;out.connect(comp);
  nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  // непрерывные: заряд и луч, заряд кулака, полёт кулака
  for(const[k,type,f]of[['beam','sawtooth',80],['charge','triangle',120],['jet','sawtooth',55]]){const o=ac.createOscillator(),g=ac.createGain(),l=ac.createBiquadFilter();o.type=type;o.frequency.value=f;l.type='lowpass';l.frequency.value=1400;g.gain.value=0;o.connect(l).connect(g).connect(out);o.start();hum[k]={o,g}}}
 function unlock(){if(!ac)init();if(ac&&ac.state!=='running')ac.resume()}
 for(const n of['pointerdown','touchend','keydown','click'])addEventListener(n,unlock,true);
 document.addEventListener('visibilitychange',()=>{if(ac){if(document.hidden)ac.suspend();else ac.resume()}});
 function env(node,v,dur,delay){const g=ac.createGain(),t=ac.currentTime+delay;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);node.connect(g).connect(out);return t}
 // тон со скольжением частоты
 function tone(type,f0,f1,dur,v,delay=0){const o=ac.createOscillator();o.type=type;const t=env(o,v,dur,delay);o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);o.start(t);o.stop(t+dur+.02)}
 // шум через фильтр
 function noise(type,f0,f1,dur,v,delay=0){const n=ac.createBufferSource(),f=ac.createBiquadFilter();n.buffer=nb;n.loop=true;f.type=type;n.connect(f);const t=env(f,v,dur,delay);f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);n.start(t,Math.random()*.9);n.stop(t+dur+.02)}
 const S={
  rail:()=>{tone('sawtooth',2400,60,.35,.35);noise('highpass',5000,800,.25,.5);tone('sine',120,30,.5,.8)},
  salvo:()=>{for(let i=0;i<6;i++)noise('bandpass',500,2600,.3,.3,i*.09)},
  mboom:()=>{noise('lowpass',2000,100,.35,.6);tone('sine',100,30,.3,.5)},
  fire:()=>noise('lowpass',2200,350,.32,.4),
  step:()=>{tone('sine',90,40,.12,.25);noise('lowpass',500,100,.08,.12)},
  jump:()=>{tone('square',140,420,.18,.12);noise('bandpass',600,1800,.2,.15)},
  land:()=>{tone('sine',110,28,.45,.9);noise('lowpass',900,80,.4,.5)},
  dash:()=>noise('bandpass',400,3200,.35,.5),
  punch:()=>{noise('bandpass',1200,300,.14,.3);tone('sine',160,55,.18,.45)},
  smash:e=>{const v=Math.min(1,.25+(e.n||1)/40);noise('lowpass',2400,150,.3,.55*v);tone('triangle',95,35,.25,.4*v)},
  squash:()=>{tone('sine',500,90,.1,.2);noise('lowpass',1500,200,.09,.25)},
  shot:()=>{noise('highpass',1800,600,.09,.18);tone('square',520,120,.1,.08)},
  hurt:()=>{tone('square',220,70,.2,.3);noise('bandpass',2500,800,.12,.3)},
  defdown:()=>{noise('lowpass',3000,90,.7,.8);tone('sine',130,30,.55,.6)},
  fist:()=>{noise('bandpass',300,2600,.5,.55);tone('sawtooth',90,260,.4,.2)},
  field:()=>{tone('sawtooth',1400,90,.8,.22);for(let i=0;i<8;i++)noise('highpass',3000,6000,.05,.35,i*.09)},
  dodge:()=>{tone('sine',1800,200,.5,.3);tone('sine',1200,130,.6,.2,.05)},
  hero:()=>[262,330,392,523].forEach((f,i)=>tone('square',f,f,i<3?.16:.6,.16,i*.14)),
  herodown:()=>{[523,392,330,196].forEach((f,i)=>tone('square',f,f*.97,.22,.16,i*.16));noise('lowpass',2500,80,1,.7)},
  death:()=>{tone('sawtooth',300,30,1.8,.35);for(let i=0;i<5;i++)noise('lowpass',2200,100,.35,.6,i*.24);tone('sine',90,25,.9,.9,2)},
  bite:()=>{noise('lowpass',1800,200,.22,.6);tone('square',140,45,.2,.3)},
  chew:()=>{noise('bandpass',900,300,.12,.35);tone('sine',120,70,.1,.2)},
  hop:()=>tone('sine',130,260,.14,.18),
  tongue:()=>{tone('sine',250,1100,.14,.3);noise('highpass',1500,3000,.1,.2)},
  gulp:()=>{tone('sine',420,70,.22,.55);tone('sine',90,200,.18,.35,.2)},
  spit:()=>{noise('bandpass',2600,500,.3,.6);tone('sawtooth',320,80,.25,.25)},
  spithit:()=>{noise('lowpass',2600,100,.5,.75);tone('sine',120,35,.4,.5)},
  warn:()=>tone('square',1100,1900,.12,.18),
  parry:()=>{tone('square',1900,900,.2,.25);noise('highpass',5000,2000,.25,.5);tone('sine',130,35,.4,.8)},
  timeup:()=>[660,660,440].forEach((f,i)=>tone('square',f,f,i<2?.18:.7,.18,i*.25))};
 // не чаще, чем раз в N секунд: иначе залпы и обломки сливаются в кашу
 const GAP={smash:.09,step:.12,squash:.08,shot:.07,defdown:.08,punch:.05};
 function set(k,v,f){const h=hum[k],t=ac.currentTime;h.g.gain.setTargetAtTime(v,t,.04);if(f)h.o.frequency.setTargetAtTime(f,t,.04)}
 return{
  play(type,e){if(!on||!ac||ac.state!=='running'||!S[type])return;const t=ac.currentTime;if(t-(last[type]||-9)<(GAP[type]||0))return;last[type]=t;S[type](e)},
  // вызывается каждый кадр
  tick(r,quiet,ch){if(!ac)return;const q=quiet||!on,b=!q&&ch===1&&r.beam>0,u=b?Math.min(1,r.beam/CH):0;
   set('beam',b?(r.beam>CH?.22:.04+u*.1):0,b?(r.beam>CH?70+Math.random()*25:80+u*520):0);
   const c=!q&&ch===0&&r.fc>0;set('charge',c?.05+r.fc*.1:0,c?120+r.fc*500:0);
   const j=!q&&ch===0&&!!r.fs;set('jet',j?.12:0,j?(r.fs.back?48:62)+Math.random()*10:0)},
  toggle(){on=!on;try{localStorage.setItem('kc_snd',on?'1':'0')}catch(e){}if(ac)out.gain.value=on?.6:0;return on},
  get on(){return on}}})();
