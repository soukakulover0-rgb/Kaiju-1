// ---- камеры ----
const CFG={sx:1,sy:1,inv:false};
try{const s=JSON.parse(localStorage.getItem('kc_cam'))||{};for(const k of['sx','sy'])if(s[k]>=.2&&s[k]<=3)CFG[k]=+s[k];CFG.inv=!!s.inv}catch(e){}
const camBase=()=>camMode?{e:.791,d:22.76}:{e:.346,d:20.19};
function turnCam(dx,dy){const e=camBase().e;camYaw-=dx*.006*CFG.sx;camPitch=Math.max(.08-e,Math.min(1.35-e,camPitch+dy*.004*CFG.sy*(CFG.inv?-1:1)))}
const cams=[0].map(()=>{const c=new T.PerspectiveCamera(55,1,.5,300);c.userData.b=new T.Vector3();c.userData.l=new T.Vector3();c.userData.k=new T.Vector3();c.userData.kv=new T.Vector3();return c});
function camUpd(c,r,dt,snap){const tg=r.pos,{b,l,k,kv}=c.userData;
 if(snap){b.copy(tg);l.copy(r.pos);k.set(0,0,0);kv.set(0,0,0)}else{b.lerp(tg,1-Math.exp(-2.8*dt));l.lerp(r.pos,1-Math.exp(-7*dt))}
 kv.addScaledVector(k,-220*dt).multiplyScalar(Math.max(0,1-24*dt));k.addScaledVector(kv,dt);
 const q={...camBase()},big=chars[0]===4?M05.size:1,el=Math.max(.08,Math.min(1.35,q.e+camPitch)),sn=Math.sin(camYaw),cs=Math.cos(camYaw),h=(q.d*=1+(big-1)*.7)*Math.cos(el),jit=()=>(rnd()-.5)*shake;
 c.position.set(b.x+(h-3)*sn+k.x+jit(),b.y+2.5*big+q.d*Math.sin(el)+k.y+jit(),b.z+(h-3)*cs+k.z+jit());c.lookAt(l.x-3*sn+k.x,l.y+2.5*big+k.y,l.z-3*cs+k.z)}
// ---- старт / ввод / UI ----
function reset(){if(net.pick!==null){chars[0]=net.pick;net.pick=null}net.sent=null;net.cd=-1;vox.instanceMatrix.array.set(m0);vox.instanceColor.array.set(c0);vox.instanceMatrix.needsUpdate=vox.instanceColor.needsUpdate=true;hp.set(hp0);decoReset();sp.forEach(s=>{s.alive=s.ne;s.dirty=0});dl.fill(0);bl.fill(0);initPeople();
 robots.forEach((r,i)=>{r.models.forEach(m=>{m.g.visible=false;m.g.rotation.set(0,0,0);m.body.rotation.set(0,0,0);m.body.position.y=0;m.head.rotation.set(0,0,0);m.torso.rotation.set(0,0,0)});undent(r.models[0]);r.tcd=r.hh=0;r.sy=0;r.cmb=r.que=r.hold=0;r.idle=9;r.fs=null;r.fc=r.fcd=r.ft=r.pit=0;r.aim=false;r.models[0].fist.visible=false;r.models[0].el[1].visible=true;r.dnt=0;r.P=r.models[chars[i]];r.sz=0;r.score=0;r.max=chars[i]===4?MECH.hp:ROBOT_HP;r.shot=r.gk=0;r.rt=-1;r.lunge=r.rcv=r.busy=r.ccd=r.roll=0;mechReset(r);r.hp=r.max;grow(r,0);r.beam=r.tick=r.lock=r.wave=r.bcd=0;r.en=1;waves[i].visible=orbs[i].visible=false;beams[i].forEach(m=>m.visible=false);$('b'+i).style.display='';$('b'+i).textContent=chars[i]===4?'Пули':chars[i]===3?'Плевок':chars[i]===2?'Метеор':chars[i]?'Луч':'Кулак';$('f'+i).style.display=chars[i]!==1?'':'none';$('f'+i).textContent=chars[i]===4?'Залп':chars[i]===3?'Язык':chars[i]===2?'Пламя':'Поле';frogReset(r);r.ecd=r.eon=0;fields[i].forEach(m=>m.visible=false);$('h'+i).textContent=chars[i]===1?'Хвост':chars[i]===3?'Укус':'Удар';r.pos.set(-9,0,57);r.yaw=Math.PI;r.vy=r.vx=r.vz=r.jc=r.sq=r.sqv=r.inv=r.land=0;r.gr=false;r.sm=null;r.hs=r.hsn=r.brk=r.rec=r.cnt=r.dead=0;r.P.g.rotation.x=0;r.P.head.rotation.set(0,0,0);r.P.torso.rotation.set(0,0,0);r.stp=0;r.P.g.visible=true;r.P.g.scale.set(1,1,1);r.score=0;r.hp=r.max;r.stun=0;r.at=-1;r.dash=0;r.dcd=0;r.kx=r.kz=0;r.ai=0;r.leap=r.lcd=r.spent=r.fire=0;fireP.forEach(q=>q.t=0);r.pw=r.pcd=r.ctr=r.pg=r.ph0=0;pslow=0;r.pn=PAR.max;r.pm=PAR.every;r.dg=r.dgc=r.oh=0;skills(false);$('mn').style.display='';const m5=chars[i]===4;$('pb0').textContent=m5?'Пушка':'Парри';for(const id of['mn','dg','ds'])$(id).style.display=m5?'none':'';$('jp').style.display=chars[i]===3?'none':'';if(m5)$('h'+i).textContent='Клинок'});
 initDef();resetHero();camYaw=camPitch=0;bossReset();tleft=300;shake=0;over=false;$('msg').style.display='none';cams.forEach((c,i)=>camUpd(c,robots[i],0,true));emit('reset',{})}
// тестовая бомба: от центра сносит полгорода (сверху вниз, ровно до 50%) и зовёт защитника
function bomb(){const near=sp.slice().sort((a,b)=>Math.hypot(a.cx,a.cz)-Math.hypot(b.cx,b.cz));
 for(const q of near){for(let i=q.base+q.n-1;i>=q.base&&ruined()<.5;i--)if(hp[i]>0){const l=Math.hypot(px[i],pz[i])||1;kill(i,null,px[i]/l,pz[i]/l)}}
 flash(0,6,0,22,0xffaa33,.9);shake=1.4;emit('death',{});if(!H.on&&H.count<HERO.at.length)spawnHero(robots)}
// «Умения»: открывает дальние приёмы, после применения меню закрывается само
function skills(v){$('sk').style.display=v?'flex':'none';$('mn').style.borderColor=v?'#ffd34a':'#fff'}
$('mn').addEventListener('pointerdown',e=>{e.preventDefault();skills($('sk').style.display!=='flex')});
for(const id of['b0','f0'])$(id).addEventListener('pointerup',()=>setTimeout(()=>skills(false),150));
const sndIcon=()=>$('bs').textContent=SFX.on?'🔊':'🔇';sndIcon();$('bs').onclick=e=>{SFX.toggle();sndIcon();e.currentTarget.blur()};
// весь экран: браузер разрешает его только по нажатию
const root=document.documentElement,goFull=root.requestFullscreen||root.webkitRequestFullscreen;
const isFull=()=>document.fullscreenElement||document.webkitFullscreenElement;
function full(){if(!goFull||isFull())return;try{const p=goFull.call(root,{navigationUI:'hide'});if(p)p.catch(()=>{})}catch(e){}}
if(!goFull)$('bfs').style.display='none';
$('bfs').onclick=e=>{if(isFull())(document.exitFullscreen||document.webkitExitFullscreen).call(document);else full();e.currentTarget.blur()};
$('bc').onclick=()=>{camMode^=1;camPitch=0};$('br').onclick=restart;$('msg').onclick=e=>{if(performance.now()-endAt<=1000)return;
 // смена персонажа применится в следующем раунде
 if(e.target.id==='mch'){net.pick=((net.pick??chars[0])+1)%6;e.target.textContent='Персонаж: '+nm[net.pick];return}
 net.arm=performance.now();restart()};
const nm=['Робот','Таргон','Буян','Глобстэр','mech 05','Молот'];
let scr='',setFrom='menu';
const slider=(k,t)=>'<label>'+t+': <b>'+CFG[k].toFixed(1)+'</b><br><input type="range" data-s="'+k+'" min="0.2" max="3" step="0.1" value="'+CFG[k]+'" style="width:230px"></label>';
function show(v){if(v==='set')setFrom=scr;scr=v||'';paused=!!v&&!((v==='pause'||v==='set')&&pvp());robots.forEach(r=>{r.fc=r.ft=r.pit=0;r.aim=false});if(v){stickEnd(0)}const o=$('ovl');o.style.display=v?'flex':'none';if(!v)return;shake=0;inp.forEach(I=>{for(const k in I)I[k]=0});
 const b=(a,t,x)=>'<button class="tb" data-a="'+a+'"'+(x||'')+'>'+t+'</button>';
 if(v==='menu'||v==='mp')netLeave();
 o.innerHTML=v==='set'?'<h2>Камера</h2>'+slider('sx','По горизонтали')+slider('sy','По вертикали')+'<label><input type="checkbox" data-s="inv"'+(CFG.inv?' checked':'')+'> Инверсия по вертикали</label><small>Телефон: вести пальцем по правой половине.<br>Мышь: зажать правую кнопку.</small>'+b(setFrom,'Назад'):v.startsWith('mp')?mpScreen(v,b):v=='pause'?(pvp()?'<h2>Меню</h2><small>Бой продолжается!</small>':'<h2>Пауза</h2>')+b('resume','Продолжить')+b('set','Настройки')+b('menu','В меню'):
  v=='menu'?'<h2>Kaiju Crush</h2>'+b('play','Играть')+b('mp','Мультиплеер')+b('chars','Персонаж')+b('up','Улучшения')+b('set','Настройки'):
  v=='up'?'<h2>Улучшения</h2>'+b('bomb','💣 Бомба (тест): 50% города')+b('menu','Назад'):
  '<h2>Персонаж</h2>'+picker(chars[0])+b('menu','Назад')}
$('ovl').onclick=e=>{const a=e.target.dataset.a;if(!a)return;
 if((a==='play'||a==='n_ready'||a==='resume')&&matchMedia('(pointer:coarse)').matches)full();
 if(a.startsWith('n_'))return mpClick(a);
 if(a=='resume')show();else if(a=='play'){reset();show()}
 else if(a=='bomb'){if(over)reset();bomb();show()}
 else if(a=='c-'||a=='c+'){chars[0]=(chars[0]+(a=='c+'?1:5))%6;reset();show(scr)}else show(a)};
$('ovl').oninput=e=>{const k=e.target.dataset.s;if(!k)return;if(k==='inv')CFG.inv=e.target.checked;else{CFG[k]=+e.target.value;e.target.parentNode.querySelector('b').textContent=CFG[k].toFixed(1)}
 try{localStorage.setItem('kc_cam',JSON.stringify(CFG))}catch(x){}};
$('bp').onclick=()=>{if(!paused)show('pause')};
document.querySelectorAll('.g button[data-k]').forEach(b=>{const p=+b.dataset.p,k=b.dataset.k,set=v=>e=>{e.preventDefault();inp[p][k]=v};
 b.addEventListener('pointerdown',set(1));['pointerup','pointercancel','pointerout'].forEach(n=>b.addEventListener(n,set(0)))});
// плавающий джойстик: появляется под пальцем в левой половине экрана
const sticks=[null];
let look=null;
function stickMove(p,e){const s=sticks[p];let dx=(e.clientX-s.x)/65,dy=(e.clientY-s.y)/65;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}
 $('d'+p).firstElementChild.style.transform='translate('+dx*37+'px,'+dy*37+'px)';const m=l<.15?0:1;inp[p].ax=dx*m;inp[p].ay=dy*m}
function stickEnd(p){look=null;sticks[p]=null;$('d'+p).style.display='none';inp[p].ax=inp[p].ay=0}
R.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||paused)return;if(e.clientX>=innerWidth/2)return;const half=0;if(sticks[half])return;e.preventDefault();
 sticks[half]={id:e.pointerId,x:e.clientX,y:e.clientY};R.domElement.setPointerCapture(e.pointerId);const st=$('d'+half).style;st.display='block';st.left=(e.clientX-65)+'px';st.top=(e.clientY-65)+'px';st.right=st.bottom='auto';stickMove(half,e)});
R.domElement.addEventListener('pointermove',e=>{sticks.forEach((s,p)=>{if(s&&s.id===e.pointerId)stickMove(p,e)})});
['pointerup','pointercancel','lostpointercapture'].forEach(n=>R.domElement.addEventListener(n,e=>{sticks.forEach((s,p)=>{if(s&&s.id===e.pointerId){const keep=look;stickEnd(p);look=keep}})}));
// поворот камеры: палец в правой половине или мышь с зажатой правой кнопкой
const cv=R.domElement;
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||paused||look||e.clientX<innerWidth/2)return;e.preventDefault();look={id:e.pointerId,x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){if(e.button===0)inp[0].h=e.buttons&1;if(e.buttons&2&&!paused)turnCam(e.movementX,e.movementY)}
 else if(look&&look.id===e.pointerId){turnCam(e.clientX-look.x,e.clientY-look.y);look.x=e.clientX;look.y=e.clientY}});
['pointerup','pointercancel','lostpointercapture'].forEach(n=>cv.addEventListener(n,e=>{if(look&&look.id===e.pointerId)look=null}));
const KM={KeyA:[0,'l'],KeyD:[0,'r'],KeyW:[0,'u'],KeyS:[0,'d'],Space:[0,'j'],KeyX:[0,'o'],ShiftLeft:[0,'s'],KeyQ:[0,'b'],Slash:[0,'b'],KeyE:[0,'h'],KeyV:[0,'p'],KeyF:[0,'f'],Comma:[0,'f'],ArrowLeft:[0,'l'],ArrowRight:[0,'r'],ArrowUp:[0,'u'],ArrowDown:[0,'d'],ShiftRight:[0,'s'],Enter:[0,'h'],Period:[0,'o']};
function key(e,v){if(e.code==='Escape'||e.code==='KeyP'){if(v&&!e.repeat){if(!scr)show('pause');else if(scr==='pause')show()}return}if((paused||scr)&&v)return;const m=KM[e.code];if(m){e.preventDefault();inp[m[0]][m[1]]=v}
 if(v&&!e.repeat&&e.code==='KeyM'){SFX.toggle();sndIcon()}
 if(v&&!e.repeat&&e.code==='KeyC')camMode^=1;if(v&&!e.repeat&&e.code==='KeyR')restart()}
addEventListener('keydown',e=>key(e,1));addEventListener('keyup',e=>key(e,0));
R.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)inp[0].h=1});addEventListener('pointerup',e=>{if(e.pointerType==='mouse')inp[0].h=0});
function away(){inp.forEach(I=>{for(const k in I)I[k]=0});stickEnd(0);if(!paused&&!over)show('pause')}
addEventListener('blur',away);document.addEventListener('visibilitychange',()=>{if(document.hidden)away()});
function resize(){R.setSize(innerWidth,innerHeight)}addEventListener('resize',resize);resize();
// ---- цикл ----
let last=performance.now();
function loop(now){requestAnimationFrame(loop);let dt=Math.min(.05,(now-last)/1000);last=now;netStep(dt);if(!paused){ghostStep(dt);if(H.slow>0)dt*=.35;else if(pslow>0&&!paused){pslow-=dt;dt*=.3}T0+=dt}
 const a=robots[0];if(over&&(scr==='pause'||scr==='set')&&pvp())show();
 // отсчёт: управление и таймер стоят
 if(!paused&&net.cd>-.7){net.cd-=dt;if(net.cd>0)for(const k in inp[0])inp[0][k]=0}
 $('cnt').style.display=pvp()&&!over&&net.cd>-.7?'block':'none';$('cnt').textContent=net.cd>0?Math.ceil(net.cd):'БОЙ!';
 if(!paused){if(!over){parryStep(a,inp[0],dt);dodgeStep(a,inp[0],dt);stepRobot(a,inp[0],dt);
  if(!over&&!(net.cd>0)){tleft-=dt;if(tleft<=0){over=true;halt();emit('timeup',{});showEnd()}}}
 else for(const r of robots)if(!r.dead)settle(r,dt);
 tsup-=dt;if(tsup<=0){tsup=.12;support()}updDebris(dt);updPeople(dt);updDef(dt);updHero(dt);updBoss(dt);shake*=Math.exp(-8*dt);
 robots.forEach(r=>{if(r.dead){dieAnim(r,dt);return}if(r.hs>0&&!r.hsn)return;r.hsn=0;anim(r,T0,dt);r.P.g.position.y+=r.sy;fistPose(r);frogPose(r);soft(r,dt,T0);mechPose(r,dt);sharkPose(r,dt)});
 shake=Math.min(1.4,shake);
 fieldStep(a,inp[0],dt);fistStep(a,dt);frogStep(a,inp[0],dt);clubStep(a);beamStep(a,dt);flameStep(a,inp[0],dt);mechStep(a,inp[0],dt);sharkStep(a,inp[0],dt);}
 SFX.tick(a,paused||over,chars[0]);
 updShadows();const w=innerWidth,h=innerHeight;R.setScissorTest(true);
 if(!aimView(a,cams[0]))camUpd(cams[0],a,paused?0:dt);cams[0].aspect=w/h;cams[0].updateProjectionMatrix();R.setViewport(0,0,w,h);R.setScissor(0,0,w,h);R.render(S,cams[0])
 $('s0').textContent=a.score+' · HP '+a.hp+(chars[0]===2?' · ярость '+Math.round(a.sz*100)+'%':chars[0]===4?'':chars[0]===3?(a.mouth?(a.mouth.chew>0?' · жуёт '+a.mouth.chew.toFixed(1)+' с':' · кусок во рту'):' · пасть пуста')+' · язык '+(a.tcool>0?'через '+Math.ceil(a.tcool)+' с':'готов'):chars[0]===5?' · таран'+(a.rcv?' · отмена рывком':''):chars[0]?(a.beam>0&&a.beam<CH?' · заряд '+Math.round(a.beam/CH*100)+'%':a.bcd>0?' · луч через '+Math.ceil(a.bcd)+' с':' · луч '+Math.round(a.en*100)+'%'):'');if(chars[0]===2)$('s0').textContent+=' · метеор '+(a.lcd>0?'через '+Math.ceil(a.lcd)+' с':'готов');for(const q of robots)if(chars[q.idx]===0)$('s'+q.idx).textContent+=' · кулак '+(q.fs?'в полёте':q.fcd>0?'через '+Math.ceil(q.fcd)+' с':q.fc>0?Math.round(q.fc*100)+'%':'готов')+' · поле '+(q.ecd>0?'через '+Math.ceil(q.ecd)+' с':'готово');if(chars[0]===3){const m=a.mouth;$('h0').textContent=m&&m.chew<=0?'Глотать':'Укус';$('b0').style.opacity=m&&m.chew<=0?1:.4;$('f0').style.opacity=a.tcool>0?.4:1}else $('b0').style.opacity=$('f0').style.opacity=1;if(chars[0]===2)$('f0').style.opacity=rageLeft(a)>FIRE.min?1:.4;$('h0').style.opacity=(chars[0]===1||chars[0]===3||chars[0]===4)&&a.tcd>0?.4:1;$('mn').style.display=chars[0]===5||chars[0]===4?'none':'';for(const id of['ds','dg'])$(id).style.display=chars[0]===4?'none':'';if(chars[0]===4)skills(false);if(chars[0]!==3)$('h0').textContent=chars[0]===5?'Таран':chars[0]===4?'Клинок':'Удар';const par=chars[0]===4||!pvp()&&H.on&&!H.dead?'':'none';if($('pb0').style.display!==par){$('pb0').style.display=par;inp[0].p=0}const pt=chars[0]===4?'Пушка':'Парри '+a.pn;if($('pb0').textContent!==pt)$('pb0').textContent=pt;$('pb0').style.opacity=chars[0]!==4&&(a.pcd>0||!a.pn)?.4:1;$('dg').style.opacity=a.dgc>0?.4:1;$('h0').style.borderColor=a.ctr>0?'#ffd34a':'#fff';$('tm').textContent=Math.max(0,Math.ceil(tleft))+(pvp()?' · ⚔'+myScore():H.on&&!H.dead?' · 🛡'+H.hp:'');
 const foe=$('foe');foe.style.display=pvp()?'block':'none';if(pvp()){foe.firstChild.textContent=nm[net.oc]+' · '+net.ohp;foe.querySelector('b').style.width=Math.max(0,Math.min(1,net.ofr))*100+'%'}}
reset();show('menu');
// пришли по ссылке-приглашению: сразу к выбору персонажа
{const c=new URLSearchParams(location.search).get('room');if(/^\d{4}$/.test(c||'')){net.host=false;net.duel=false;net.code=c;show('mp_pick');history.replaceState(null,'',location.pathname)}}
requestAnimationFrame(loop);
