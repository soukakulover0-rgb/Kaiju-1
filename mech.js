const V3=a=>new T.Vector3(a[0],a[1],a[2]),arr=v=>[v.x,v.y,v.z].map(q=>+q.toFixed(2)),okv=a=>Array.isArray(a)&&a.length===3&&a.every(q=>Number.isFinite(q)&&Math.abs(q)<200);
const mk=(geo,o)=>{const m=new T.Mesh(geo,new T.MeshBasicMaterial(o));m.visible=false;S.add(m);return m};
const shellG=new T.BoxGeometry(.45,.45,3),rkG=new T.BoxGeometry(.3,.3,1),sqG=new T.PlaneGeometry(1,1);
const shells=Array.from({length:40},()=>({m:mk(shellG,{color:0x9fe8ff}),on:false})),rk=Array.from({length:20},()=>({m:mk(rkG,{color:0xe8eef7}),on:false}));
const marks=[0,1].map(()=>{const m=mk(sqG,{color:0xff2a2a,transparent:true,depthTest:false,side:T.DoubleSide});m.rotation.x=-Math.PI/2;return{m,t:0}});
function mechReset(r){r.shot=r.gk=r.burst=r.rc=0;for(const q of[...shells,...rk])q.on=q.m.visible=false;for(const k of marks){k.t=0;k.m.visible=false}}
// ---- доставка с подтверждением: удары и разрушения досылаются, пока не дойдут ----
const relQ=new Map(),seen=new Set();
function rel(o){if(!net.room||!net.live)return false;if(o.n===undefined)o.n=net.round;o.id=++net.seq;relQ.set(o.id,{o,t:.25,k:40});net.room.send(o);return true}
function relStep(dt){for(const[id,q]of relQ){if(q.o.n!==net.round){relQ.delete(id);continue}q.t-=dt;if(q.t<=0){q.t=.25;if(net.room&&net.room.send(q.o)&&--q.k<=0)relQ.delete(id)}}}
// ---- общие враги в коопе: считает хозяин, гость показывает и присылает свой урон ----
const shared=()=>!!(!net.duel&&net.room&&net.live),guest=()=>shared()&&!net.host;
const mate={get pos(){return buddy.pos},s:1,pn:3,dead:false};
const targets=()=>[...robots,...(shared()&&net.host?[mate]:[])].filter(r=>!r.dead);
const halted=()=>over&&!(shared()&&!mate.dead&&tleft>0);
let worldT=0;
function sendWorld(dt){if(!shared()||!net.host||(worldT-=dt)>0)return;worldT=.1;const f=v=>+(v||0).toFixed(2);
 net.room.send({ev:'w',n:net.round,q:defs.map(d=>d.alive?[d.id,d.kind,f(d.x),f(d.y),f(d.z),f(d.hy),d.hp,f(d.tele),f(d.stun)]:0),
  h:H.on?[H.count,f(H.pos.x),f(H.pos.y),f(H.pos.z),f(H.yaw),H.hp,f(H.dead),f(H.wind),f(H.stun)]:0})}
function takeWorld(d){if(!Array.isArray(d.q))return;
 d.q.slice(0,defs.length).forEach((a,i)=>{const o=defs[i];if(o.grab)return;
  if(!Array.isArray(a)){if(o.alive)boom(o,null);return}
  const id=a[0],k=Math.floor(num(a[1],0,2));if(o.gone===id)return;
  if(!o.alive||o.id!==id||o.kind!==k){o.id=id;o.kind=k;o.alive=true;o.stun=0;o.ks.forEach((m,j)=>m.r.visible=j==k);o.g.visible=true;o.g.scale.set(1,1,1);o.hp=o.nh=num(a[6],0,9)}
  o.x=num(a[2],-60,60);o.y=num(a[3],-1,60);o.z=num(a[4],-60,60);o.g.position.set(o.x,o.y,o.z);o.ks[1].r.rotation.y=num(a[5],-9,9);
  o.hp=o.nh=Math.min(o.hp,num(a[6],0,9));o.tl.visible=false;o.stun=o.ns=Math.max(o.stun,num(a[8],0,9))});
 const h=d.h;
 if(!Array.isArray(h)){H.on=false;hero.g.visible=heroSh.visible=false;return}
 if(!H.on||H.count!==h[0]){H.on=true;H.count=num(h[0],0,2);hero.g.visible=false;hero=heroes[H.count>1?1:0];H.hp=H.nh=num(h[5],0,999);H.inv=0;H.open=0;H.dead=0;H.dg=null}
 hero.g.visible=heroSh.visible=true;H.tx=[num(h[1],-60,60),num(h[2],-1,60),num(h[3],-60,60)];H.yaw=num(h[4],-99,99);H.hp=H.nh=Math.min(H.hp,num(h[5],0,999));
 H.dead=Math.max(H.dead||0,num(h[6],0,9));H.wind=num(h[7],0,2);H.stun=num(h[8],0,9)}
// гость: всё, что он отнял у врагов своими атаками, уходит хозяину
function guestStep(dt){defs.forEach((d,i)=>{if(!d.id)return;
 if(!d.alive){if(d.nh>0){d.nh=0;d.gone=d.id;rel({ev:'dd',i,u:d.id,k:99,s:0})}return}
 if(d.hp<d.nh||d.stun>(d.ns||0)+.1){rel({ev:'dd',i,u:d.id,k:Math.max(0,d.nh-d.hp),s:d.stun});d.nh=d.hp;d.ns=d.stun}
 if(d.stun>0)d.stun-=dt;d.ns=d.stun})}
function guestHero(dt){if(!H.on)return;H.inv-=dt;H.open-=dt;H.dg=null;H.dcd=9;if(H.hp<H.nh){rel({ev:'hh',k:H.nh-H.hp});H.nh=H.hp}
 if(H.dead)H.dead+=dt;const g=hero.g,t=H.tx;if(!t)return;const m=Math.hypot(t[0]-H.pos.x,t[2]-H.pos.z);H.pos.x+=(t[0]-H.pos.x)*.3;H.pos.y=t[1];H.pos.z+=(t[2]-H.pos.z)*.3;
 H.phase=(H.phase||0)+Math.min(m,1)*dt*12;const a=m>.15?Math.sin(H.phase):0;for(let i=0;i<2;i++){const k=i?-1:1;hero.th[i].rotation.x=a*.8*k;hero.ar[i].rotation.x=-a*.7*k}
 if(H.wind>0)hero.ar[1].rotation.x=-2.8;g.position.copy(H.pos);g.rotation.order='YXZ';g.rotation.set(Math.min(1,H.dead/.8)*1.45,H.yaw,0);heroSh.position.set(H.pos.x,H.pos.y+.1,H.pos.z);heroSh.scale.set(5.3,5.3,1)}
function netWorld(d){const r=robots[0];
 if(d.ev==='w'){if(guest())takeWorld(d)}
 else if(d.ev==='shot'){if(guest()&&Array.isArray(d.a)&&d.a.every(Number.isFinite)){const[x,y,z,ax,ay,az,kind]=d.a;if(PY[kind]!==undefined)fire({x,y,z,ax,ay,az,kind})}}
 else if(d.ev==='strike'){if(!guest()||over||paused||!H.on)return;const dx=r.pos.x-H.pos.x,dz=r.pos.z-H.pos.z,st=H.stun||0;heroStrike(r,dx,dz,Math.hypot(dx,dz)||1,num(d.k,0,100));if(H.stun>st)rel({ev:'stun',s:H.stun,o:H.open})}
 else if(!shared()||!net.host)return;
 else if(d.ev==='dd'){const o=defs[d.i];if(!o||!o.alive||o.id!==d.u)return;o.stun=Math.max(o.stun,num(d.s,0,9));o.hp-=num(d.k,0,99);if(o.hp<=0)boom(o,null)}
 else if(d.ev==='hh'){if(!H.on||H.dead)return;H.hp-=num(d.k,0,300);flash(H.pos.x,H.pos.y+3.5,H.pos.z,1.3,0xffffff,.15);if(H.hp<=0){H.hp=0;H.dead=1e-3}}
 else if(d.ev==='stun'&&H.on){H.stun=num(d.s,0,9);H.open=num(d.o,0,9);H.wind=0}}
function mechSend(o){if(net.room&&net.live){o.n=net.round;net.room.send(o)}}
const muzzle=(r,d)=>new T.Vector3(r.pos.x-Math.cos(r.yaw)*1.9,r.pos.y+3.2,r.pos.z+Math.sin(r.yaw)*1.9).addScaledVector(d,3.5);
const packPos=r=>new T.Vector3(r.pos.x-Math.sin(r.yaw)*1.3,r.pos.y+6,r.pos.z-Math.cos(r.yaw)*1.3);
function shell(a,d,len,own){const q=shells.find(q=>!q.on);if(!q)return;Object.assign(q,{on:true,p:a,d,left:len,own});q.m.position.copy(a);q.m.lookAt(a.x+d.x,a.y+d.y,a.z+d.z);flash(a.x,a.y,a.z,1.4,0xffaa33,.15)}
function gunShot(r){const f=fwd(r),d=new T.Vector3(f.x,0,f.z),a=muzzle(r,d).addScaledVector(d,-2.5),len=MECH.gun.len;
 mechSend({ev:'gun',o:arr(a),e:arr(a.clone().addScaledVector(d,len))});shell(a,d,len,r);r.rc=.4;r.shot=.25;shake=Math.max(shake,.15);emit('shot',{p:r.idx})}
// пуля гаснет на первом препятствии; own пуст у пуль друга: это только картинка
function bulletHit(p,own,dir){const G=MECH.gun,near=(o,R,low,high)=>Math.hypot(o.x-p.x,o.z-p.z)<R&&p.y-o.y>low&&p.y-o.y<high;
 const tk=defs.find(d=>d.alive&&!d.grab&&near(d,DR[d.kind]+.5,-1,4.5)),hero=H.on&&!H.dead&&near(H.pos,1.8,-.5,7),foe=own&&pvp()&&near(buddy.pos,1.8,-.5,7);
 if(!(p.y<.5||tk||hero||foe||solidAt(p.x,p.y,p.z)))return false;
 flash(p.x,p.y,p.z,.8,0xffaa33,.15);if(!own)return true;
 smash(p,1.1,own,dir.x,dir.z,2);crush(p.x,p.z,1.1,own);
 if(tk){tk.hp-=G.dmg;if(tk.hp<=0)boom(tk,own)}
 else if(foe)rel({ev:'hit',d:G.dmg,g:1});
 else if(hero&&!H.dg){const inv=H.inv,hp=H.hp;H.inv=0;hitHero(H.pos.x,H.pos.y+3,H.pos.z,1,G.dmg/(HERO.per*(H.open>0?2:.5)),own);if(H.hp<hp)H.inv=inv}
 return true}
// залп: квадрат-телеграф, затем ракеты по дуге
function barrage(c,o,list,own){const C=MECH.salvo,k=marks[own?0:1];k.t=C.delay+C.fly+C.gap*list.length;k.m.position.set(c[0],.2,c[2]);k.m.scale.set(C.size,C.size,1);
 list.forEach((t,i)=>{const q=rk.find(q=>!q.on);if(q)Object.assign(q,{on:true,a:o.clone(),b:V3(t),own,go:false,t:-C.delay-i*C.gap})});emit('warn',{})}
function salvo(r){const C=MECH.salvo,f=fwd(r),near=d=>Math.hypot(d.x-r.pos.x,d.z-r.pos.z);
 const tk=defs.filter(d=>d.alive&&!d.grab&&near(d)<C.range).sort((a,b)=>near(a)-near(b))[0];
 const c=pvp()&&buddy.pos.distanceTo(r.pos)<C.range?[buddy.pos.x,0,buddy.pos.z]:H.on&&!H.dead&&H.pos.distanceTo(r.pos)<C.range?[H.pos.x,0,H.pos.z]:tk?[tk.x,0,tk.z]:[r.pos.x+f.x*16,0,r.pos.z+f.z*16];
 const t=Array.from({length:C.n},(_,i)=>{const x=c[0]+(i?(rnd()-.5)*C.size:0),z=c[2]+(i?(rnd()-.5)*C.size:0);return arr(new T.Vector3(x,Math.max(.6,floorAt(x,z,99)),z))});
 const o=packPos(r);barrage(c,o,t,r);r.ecd=C.cd;mechSend({ev:'salvo',c:arr(V3(c)),o:arr(o),t})}
// события друга: только картинка и звук, разрушения приходят через sendCity
function mechRemote(d){if(!okv(d.o))return;
 if(d.ev==='gun'&&okv(d.e)){const a=V3(d.o),v=V3(d.e).sub(a),l=Math.min(v.length(),MECH.gun.len);shell(a,v.normalize(),l,null);emit('shot',{remote:1})}
 else if(d.ev==='salvo'&&okv(d.c)&&Array.isArray(d.t)&&d.t.length<=MECH.salvo.n&&d.t.every(okv))barrage(d.c,V3(d.o),d.t,null)}
function mechSlam(r){const C=MECH.slam,x=r.pos.x,y=r.pos.y,z=r.pos.z;
 for(const d of defs)if(d.alive&&!d.grab&&Math.hypot(d.x-x,d.z-z)<C.r*1.6){d.stun=1.5;d.tele=0;d.tl.visible=false}
 tmp.set(x,y+.3,z);smash(tmp,C.r*.75,r,0,0,2);crush(x,z,C.r,r);hitDef(x,y+1,z,C.r,C.dmg,r);dust(x,y,z,40,true);flash(x,y+.5,z,3,0xffcc66,.3);r.wave=.5;shake+=1.1;kick(r,0,-28,0)}
function mechStep(r,I,dt){
 for(const q of shells){if(!q.on)continue;const dist=Math.min(q.left,MECH.gun.speed*dt),n=Math.max(1,Math.ceil(dist));
  for(let i=0;i<n;i++){const p=q.p.addScaledVector(q.d,dist/n);if(bulletHit(p,q.own,q.d)){q.left=0;break}}
  if(q.left>0)q.left-=dist;q.m.position.copy(q.p);q.on=q.m.visible=q.left>0}
 for(const k of marks){k.t-=dt;k.m.visible=k.t>0;k.m.material.opacity=Math.floor(k.t*10)%2?.4:.2}
 for(const q of rk){if(!q.on)continue;const C=MECH.salvo;q.t+=dt;const u=q.t/C.fly;q.m.visible=u>=0;if(u<0)continue;
  if(!q.go){q.go=true;if(q.own)q.a.copy(packPos(q.own));emit('salvo',{})}
  const at=v=>q.a.clone().lerp(q.b,v).setY(q.a.y+(q.b.y-q.a.y)*v+C.arc*2*v*(1-v));
  if(u<1){q.m.position.copy(at(u));q.m.lookAt(at(u+.02));if(rnd()<.3)flash(q.m.position.x,q.m.position.y,q.m.position.z,.35,0xff8a2a,.15);continue}
  q.on=q.m.visible=false;const p=q.b;flash(p.x,p.y,p.z,C.r,0xff7a22,.4);shake+=.15;
  if(q.own){smash(p,C.r,q.own,0,0,2);crush(p.x,p.z,C.r,q.own);hitDef(p.x,p.y,p.z,C.r,C.dmg,q.own)}emit('mboom',{})}
 if(chars[r.idx]!==4)return;r.shot-=dt;r.fcd-=dt;r.ecd-=dt;r.rc*=Math.exp(-10*dt);
 if(r.dash>0&&r.gr){const x=r.pos.x+(rnd()-.5)*2,z=r.pos.z+(rnd()-.5)*2;flash(x,r.pos.y+.2,z,.4,0xffd34a,.12);if(rnd()<.5)dust(x,r.pos.y,z,3)}
 if(r.stun>0||r.dead){r.fc=r.ft=r.pit=0;r.aim=false;return}
 if(I.f&&!(r.ecd>0))salvo(r);
 r.aim=false;r.fc=r.ft=r.pit=0;
 r.bt=Math.max(0,(r.bt||0)-dt);
 if(I.b&&!(r.fcd>0)&&r.bt<=0){gunShot(r);r.bt+=MECH.gun.gap;if(++r.burst>=MECH.gun.n){r.burst=0;r.fcd=MECH.gun.cd}}}
// правая рука с орудием: в стойке прижата, при стрельбе выходит на линию прицела
function gunPose(P,k,pit){P.ar[0].rotation.set((-pit-P.body.rotation.x-.2)*k-.1*(1-k),0,-.08*(1-k));P.el[0].rotation.x=-.2*(1-k);P.gun.rotation.x=.45*(1-k)+.2*k}
// силовой удар левой рукой: замах, выпад, возврат
function punchPose(P,u){if(u<0)return;const w=Math.min(1,u/.35),h=Math.max(0,Math.min(1,(u-.35)/.1)),back=1-Math.max(0,Math.min(1,(u-.56)/.22));
 P.ar[1].rotation.x=(1.7*w-3.4*h)*back;P.el[1].rotation.x=-1.2*w*(1-h);P.torso.rotation.y=(.7*w-1.3*h)*back;P.body.rotation.x=.25*h*back}
function mechPose(r,dt){if(chars[r.idx]!==4)return;punchPose(r.P,r.at);r.gk=(r.gk||0)+((r.aim||r.shot>0?1:0)-(r.gk||0))*Math.min(1,14*dt);gunPose(r.P,r.gk,r.pit)}
function mechView(r,cam){const show=r.aim&&!over&&!r.dead;armCam.visible=false;sight.visible=show;cross.style.display=show&&!paused?'block':'none';
 if(!show){cam.fov=55;return false}
 const a=aimDir(r),o=new T.Vector3(r.pos.x-Math.cos(r.yaw)*1.9,r.pos.y+3.2,r.pos.z+Math.sin(r.yaw)*1.9);
 sight.position.copy(o).addScaledVector(a,4+MECH.rail.len/2);sight.lookAt(o.x+a.x*80,o.y+a.y*80,o.z+a.z*80);sight.scale.set(1,1,MECH.rail.len);
 cam.fov=AIM.fov;cam.position.copy(o).addScaledVector(a,-7-r.rc);cam.position.y+=4;cam.lookAt(o.x+a.x*20,o.y+a.y*20,o.z+a.z*20);return true}
const beams=[0].map(()=>[[.35,0xffffff,1],[.85,0xd34cff,.55]].map(([w,c,o])=>{const m=new T.Mesh(new T.BoxGeometry(w,w,1),new T.MeshBasicMaterial({color:c,transparent:true,opacity:o}));m.visible=false;S.add(m);return m}));
const waves=[0].map(()=>{const m=new T.Mesh(new T.TorusGeometry(1,.09,6,32),new T.MeshBasicMaterial({color:0xe8d9b0,transparent:true}));m.rotation.x=Math.PI/2;m.visible=false;S.add(m);return m});
