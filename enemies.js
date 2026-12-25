// ---- люди (бегают по дорогам, убегают от роботов, давятся) ----
const NP=40,pe=[],pb=new T.InstancedMesh(new T.BoxGeometry(.32,.5,.22),new T.MeshLambertMaterial(),NP),ph=new T.InstancedMesh(new T.BoxGeometry(.24,.24,.24),new T.MeshLambertMaterial(),NP);
pb.frustumCulled=ph.frustumCulled=false;S.add(pb,ph);
const ROADS=[-54,-36,-18,0,18,36,54],SH=[0xe74c3c,0x2ecc71,0xf1c40f,0x9b59b6,0xecf0f1,0xe67e22];
function spawnP(p){const h=rnd()<.5,a=ROADS[rnd()*7|0]+(rnd()-.5)*3;p.h=h;p.x=h?(rnd()-.5)*110:a;p.z=h?a:(rnd()-.5)*110;p.d=rnd()<.5?1:-1;p.sp=2.5+rnd()*1.5;p.q=0;p.ph=rnd()*6;p.c=SH[rnd()*6|0]}
function initPeople(){for(let k=0;k<NP;k++){const p=pe[k]=pe[k]||{};spawnP(p);pb.setColorAt(k,tc.set(p.c));ph.setColorAt(k,tc.set(0xf0c8a0))}pb.instanceColor.needsUpdate=ph.instanceColor.needsUpdate=true}
function squash(p,k,own){p.q=3.5;if(own)own.score+=2;pb.setColorAt(k,tc.set(0x8a1c1c));pb.instanceColor.needsUpdate=true;shake+=.05;emit('squash',{p:own&&own.idx})}
function crush(cx,cz,rad,own){for(let k=0;k<NP;k++){const p=pe[k];if(p.q<=0&&Math.hypot(p.x-cx,p.z-cz)<rad)squash(p,k,own)}}
function updPeople(dt){for(let k=0;k<NP;k++){const p=pe[k];
 if(p.q>0){p.q-=dt;if(p.q<=0){spawnP(p);pb.setColorAt(k,tc.set(p.c));pb.instanceColor.needsUpdate=true}}
 else{let fl=0,bd=14;for(const r of robots){const dx=p.x-r.pos.x,dz=p.z-r.pos.z,d=Math.hypot(dx,dz);if(d<bd){bd=d;fl=p.h?(Math.sign(dx)||1):(Math.sign(dz)||1)}}
  if(fl)p.d=fl;else if(rnd()<.004)p.d=-p.d;
  const v=(fl?7:p.sp)*dt*p.d;if(p.h)p.x+=v;else p.z+=v;p.ph+=dt*(fl?18:10);
  if(Math.abs(p.x)>56||Math.abs(p.z)>56){p.d=-p.d;p.x=Math.max(-56,Math.min(56,p.x));p.z=Math.max(-56,Math.min(56,p.z))}
  if(!over)for(const r of robots){if(r.pos.y<1.5&&Math.hypot(p.x-r.pos.x,p.z-r.pos.z)<(r.dash>0?2.4:1.3)*r.s){squash(p,k,r);break}}}
 const sq=p.q>0;dummy.rotation.set(0,0,0);
 dummy.position.set(p.x,sq?.03:.25+Math.abs(Math.sin(p.ph))*.12,p.z);dummy.scale.set(sq?1.6:1,sq?.1:1,sq?1.6:1);dummy.updateMatrix();pb.setMatrixAt(k,dummy.matrix);
 dummy.position.y=.62+(sq?0:Math.abs(Math.sin(p.ph))*.12);dummy.scale.setScalar(sq?0:1);dummy.updateMatrix();ph.setMatrixAt(k,dummy.matrix)}
 pb.instanceMatrix.needsUpdate=ph.instanceMatrix.needsUpdate=true}
initPeople();
// ---- оборона: турели, танки, блокпосты; пули и вспышки — фиксированные пулы ----
const NDEF=14,MAXD=10,NB=30,NF=14,defs=[],GD=new T.BoxGeometry(1,1,1),Z1=new T.Vector3(0,0,1),tmpV=new T.Vector3(),DR=[1.2,2,1.8],MZ=[1.7,3.1,1.5],PY=[.85,1.4,1.45];let lastOwn=null,dsp=3,bn=0,fn=0;
const bm=new T.InstancedMesh(new T.BoxGeometry(.4,.4,.9),new T.MeshBasicMaterial({color:0xffc83a}),NB);bm.frustumCulled=false;S.add(bm);
const bsk=[],bp=new Float32Array(NB*3),bv=new Float32Array(NB*3),bl=new Float32Array(NB);
const fxm=[];for(let i=0;i<NF;i++){const m=new T.Mesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:0xffaa33,transparent:true,opacity:0}));m.visible=false;S.add(m);fxm.push({m,t:0,d:.4,z:1})}
function flash(x,y,z,size,c,dur){const f=fxm[fn++%NF];f.m.position.set(x,y,z);f.m.material.color.set(c);f.t=f.d=dur||.35;f.z=size;f.m.visible=true}
function dbr(x,y,z,c,n){for(let q=0;q<n;q++){const k=dn++%M,j=k*3;dp[j]=x;dp[j+1]=y;dp[j+2]=z;dv[j]=(rnd()-.5)*12;dv[j+1]=3+rnd()*8;dv[j+2]=(rnd()-.5)*12;dr[j]=dr[j+1]=dr[j+2]=rnd()*3;dw[j]=(rnd()-.5)*14;dw[j+1]=(rnd()-.5)*14;dw[j+2]=(rnd()-.5)*14;dl[k]=2.5+rnd()*1.5;ds[k]=.3+rnd()*.35;D.setColorAt(k,tc.set(c))}D.instanceColor.needsUpdate=true}
const GC=new T.CylinderGeometry(.5,.5,1,10);
function bx(p,w,h,d,c,x,y,z){const m=new T.Mesh(GD,mat(c));m.scale.set(w,h,d);m.position.set(x,y,z);p.add(m);return m}
function cy(p,d,len,c,x,y,z,ax){const m=new T.Mesh(GC,mat(c));m.scale.set(d,len,d);m.position.set(x,y,z);if(ax=='x')m.rotation.z=Math.PI/2;if(ax=='z')m.rotation.x=Math.PI/2;p.add(m);return m}
function kindRoot(k){const r=new T.Group(),pv=new T.Group(),K=0x22262b,ST=0x6b737c,SD=0x4a5058;pv.rotation.order='YXZ';r.add(pv);
 const lamp=(p,c,x,y,z)=>{bx(p,.14,.12,.08,c,x,y,z).material=glow(c)};
 const bag=(x,y,z,a)=>{bx(r,.52,.22,.3,y>.2?0xb7a374:0x99875c,x,y,z).rotation.y=a};
 if(k==0){cy(r,1.5,.18,SD,0,.09,0);cy(r,.8,.5,K,0,.4,0);cy(r,1,.1,ST,0,.62,0);
  for(let i=0;i<10;i++){const a=i*.628;bag(Math.sin(a)*.95,.13,Math.cos(a)*.95,a);if(i%3)bag(Math.sin(a+.3)*.95,.35,Math.cos(a+.3)*.95,a+.3)}
  pv.position.y=.85;bx(pv,.8,.52,.9,ST,0,0,0);bx(pv,.6,.14,.6,SD,0,.32,-.08);
  for(const q of[-1,1]){bx(pv,.1,.66,.8,SD,q*.5,0,.05);cy(pv,.14,1.2,K,q*.17,0,1.05,'z');cy(pv,.2,.14,SD,q*.17,0,1.63,'z');cy(pv,.22,.4,K,q*.17,0,.6,'z')}
  bx(pv,.3,.34,.45,0x5b6b3d,.72,-.05,-.15);bx(pv,.2,.2,.24,K,-.25,.46,.1);lamp(pv,0xff3b30,-.25,.47,.24)}
 else if(k==1){const G=0x5b6b3d,G2=0x6b7d46,TR=0x2b2f2a;bx(r,2,.55,3.3,G,0,.75,0);bx(r,1.9,.3,.9,G2,0,.82,1.62).rotation.x=.5;bx(r,1.7,.12,1,TR,0,1.07,-1.05);
  for(const q of[-1,1]){bx(r,.5,.14,3.3,TR,q*1.25,.09,0);bx(r,.5,.14,3.3,TR,q*1.25,.72,0);bx(r,.64,.09,3.7,G2,q*1.27,.86,0);
   for(const z of[-1.36,-.68,0,.68,1.36]){cy(r,.58,.4,0x3d433c,q*1.25,.4,z,'x');cy(r,.22,.48,G2,q*1.25,.4,z,'x')}
   for(const z of[-1.75,1.75])cy(r,.62,.5,TR,q*1.25,.4,z,'x');
   for(const z of[-.9,0,.9])bx(r,.08,.34,.8,G,q*1.56,.7,z);
   lamp(r,0xfff1a8,q*.75,.95,1.9);cy(r,.2,.5,K,q*.55,.9,-1.8,'z');bx(r,.5,.26,.4,0x7a6a45,q*1.25,1.04,-1.3)}
  pv.position.y=1.4;cy(pv,1.7,.16,TR,0,-.2,0);bx(pv,1.45,.55,1.5,G2,0,.13,-.05);bx(pv,1.2,.14,1.2,G,0,.46,-.12);
  for(const q of[-1,1]){bx(pv,.3,.45,1,G,q*.75,.1,.15).rotation.y=-q*.22;bx(pv,.02,.24,.24,0xe8eef7,q*.93,.14,.1)}
  bx(pv,.62,.46,.4,TR,0,.1,.85);cy(pv,.28,1.9,K,0,.1,1.9,'z');cy(pv,.4,.34,TR,0,.1,2.05,'z');bx(pv,.42,.34,.3,K,0,.1,2.95);
  cy(pv,.6,.16,G2,-.32,.6,-.35);cy(pv,.36,.08,K,-.32,.72,-.35);bx(pv,.22,.18,.2,K,.38,.62,.15);bx(pv,1.3,.34,.34,TR,0,.15,-.98);
  bx(pv,.04,1.4,.04,K,.55,1.2,-.7);lamp(pv,0xff3b30,.55,1.92,-.7)}
 else{const C=0xa7a9ac,C2=0x8d9094;
  for(const x of[-1.14,0,1.14]){bx(r,1.1,.3,.95,C2,x,.15,0);bx(r,1.06,.7,.55,C,x,.65,0);bx(r,.9,.06,.4,C2,x,1.03,0)}
  for(let i=-5;i<=5;i++)bx(r,.3,.18,.04,i%2?0xf1c40f:K,i*.3,.72,.29);
  bx(r,.9,.6,.9,C,1.55,.3,1);bx(r,.94,.14,.94,0xf1c40f,1.55,.45,1);
  for(const x of[-1.5,-.95]){bag(x,.12,.72,0);bag(x,.12,1.05,0)}bag(-1.22,.34,.88,0);
  bx(r,.6,.45,.55,0x7a6a45,-1.3,.23,-.85);bx(r,.45,.35,.4,0x5b6b3d,-1.25,.63,-.85);
  for(const q of[-.14,.14])bx(r,.2,.6,.24,0x333b47,q,.3,-.85);bx(r,.52,.7,.34,0x5b6b3d,0,.95,-.85);bx(r,.32,.3,.3,0xf0c8a0,0,1.45,-.85);bx(r,.42,.16,.42,0x3d4a2a,0,1.66,-.85);
  cy(r,.22,.75,K,0,1.15,0);pv.position.set(0,1.45,0);bx(pv,.6,.4,.8,ST,0,0,0);bx(pv,1.1,.6,.08,SD,0,.08,.42);cy(pv,.16,1.1,K,0,0,.95,'z');cy(pv,.24,.16,SD,0,0,1.42,'z');bx(pv,.26,.26,.36,0x5b6b3d,.45,-.08,-.1)}
 bake(r);return{r,pv}}
function mkDef(){const g=new T.Group(),ks=[0,1,2].map(k=>{const o=kindRoot(k);o.r.visible=false;g.add(o.r);return o}),tl=new T.Mesh(GD,new T.MeshBasicMaterial({color:0xff2a2a,transparent:true,opacity:.75}));tl.visible=false;g.visible=false;S.add(g,tl);
 return{g,ks,tl,alive:false,kind:0,hp:0,x:0,y:0,z:0,vy:0,cd:0,tele:0,ax:0,ay:0,az:1,rs:0}}
for(let i=0;i<NDEF;i++)defs.push(mkDef());
function spot(kind){for(let t=0;t<12;t++){let x,y,z;
 if(kind==0&&rnd()<.6){const s=sp[rnd()*sp.length|0];if(!s.alive)continue;x=s.x0+1+rnd()*(s.nx-2);z=s.z0+1+rnd()*(s.nz-2);y=floorAt(x,z,99);if(y<2)continue}
 else{x=ROADS[rnd()*7|0]+(rnd()-.5)*2;z=ROADS[rnd()*7|0]+(rnd()-.5)*2;y=0}
 if(robots.some(r=>Math.hypot(r.pos.x-x,r.pos.z-z)<14))continue;if(defs.some(d=>d.alive&&Math.hypot(d.x-x,d.z-z)<5))continue;return[x,y,z]}return null}
function addDef(){const d=defs.find(q=>!q.alive&&q.rs<=0);if(!d)return;d.id=(d.id||0)+1;d.gone=0;const kind=rnd()<.5?0:(rnd()<.6?1:2),p=spot(kind);if(!p)return;
 d.kind=kind;d.stun=0;d.grab=false;d.hy=0;d.wx=d.wz=null;d.av=0;d.wt=0;d.ks[1].r.rotation.y=0;d.ks.forEach((o,i)=>o.r.visible=i==kind);d.x=p[0];d.y=p[1];d.z=p[2];d.vy=0;d.hp=kind==1?6:3;d.alive=true;d.cd=2+rnd()*3;d.tele=0;d.g.visible=true;d.g.scale.set(1,1,1);d.g.position.set(d.x,d.y,d.z)}
function boom(d,own){if(!d.alive)return;d.alive=false;d.g.visible=false;d.tl.visible=false;d.tele=0;d.rs=6;const y=d.y+.8;flash(d.x,y,d.z,2.6+d.kind,0xff7a22,.5);flash(d.x,y+.4,d.z,1.6,0xffee99,.25);dbr(d.x,y,d.z,0x4a5058,10);shake+=.5;if(own&&!over)own.score+=d.kind==1?40:25;emit('defdown',{p:own&&own.idx,k:d.kind})}
// ---- дуэль: попадание считает атакующий, урон применяет тот, в кого попали ----
let shellHit=0;const pvp=()=>!!(net.duel&&net.room&&net.live);
function netStrike(x,y,z,rad,dmg,own){const b=buddy.pos;
 if(!pvp()||own!==robots[0]||over||performance.now()-net.hitT<350||Math.hypot(b.x-x,b.z-z)>rad+1.4||Math.abs(b.y+3-y)>rad+2.5)return 0;
 net.hitT=performance.now();rel({ev:'hit',d:dmg,p:shellHit});flash(b.x,b.y+3.5,b.z,1.3,0xffffff,.15);return 1}
function netHit(d){if(d.q){sharkGripped();return}const r=robots[0],b=buddy.pos;
 if(d.z){if(!pvp()||over||paused||r.dash>0||r.dg>0)return;r.stun=FIELD.stun;say('ОГЛУШЕНИЕ!');for(let i=0;i<8;i++)zap(r.pos.x+(rnd()-.5)*3,r.pos.y+1+rnd()*4,r.pos.z+(rnd()-.5)*3);return}
 if(d.g){if(!pvp()||over||paused||r.dash>0||r.dg>0)return;if(lineDodge(r))return;const q=num(d.d,0,5);r.hp=Math.max(0,r.hp-q);if(r.fire)r.spent+=q/RG.dmg;flash(r.pos.x,r.pos.y+3,r.pos.z,.8,0xff5533,.15);if(r.hp<=0)die(r);return}if(net.cd>0)return;if(!pvp()||over||paused||r.inv>0||r.dash>0||r.dg>0||r.pg>0)return;if(d.p&&lineDodge(r))return;
 hurt(r,r.pos.x-b.x,r.pos.z-b.z,3.8,Math.round(num(d.d,0,10)*8));r.inv=Math.min(r.inv,.35)}
function hitDef(x,y,z,rad,dmg,own,sw){let n=hitHero(x,y,z,rad,dmg,own,sw)+netStrike(x,y,z,rad,dmg,own);for(const d of defs){if(!d.alive||d.grab)continue;if(Math.hypot(d.x-x,d.y+.8-y,d.z-z)<rad+DR[d.kind]){n++;d.hp-=dmg;if(d.hp<=0)boom(d,own);else flash(d.x,d.y+1,d.z,1,0xffffff,.12)}}return n}
function aim(d,tx,ty,tz,py){let dx=tx-d.x,dy=ty-py,dz=tz-d.z;const l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;d.ax=dx;d.ay=dy;d.az=dz;
 d.ks[d.kind].pv.rotation.set(-Math.asin(dy),Math.atan2(dx,dz)-(d.hy||0),0);const L=Math.min(l+8,55),m=MZ[d.kind]+L/2;d.tl.position.set(d.x+dx*m,py+dy*m,d.z+dz*m);d.tl.scale.set(.1,.1,L);d.tl.quaternion.setFromUnitVectors(Z1,tmpV.set(dx,dy,dz))}
function fire(d){emit('shot',{});if(shared()&&net.host)mechSend({ev:'shot',a:[d.x,d.y,d.z,d.ax,d.ay,d.az,d.kind]});const k=bn++%NB,j=k*3,py=d.y+PY[d.kind],m=MZ[d.kind]+.3;bp[j]=d.x+d.ax*m;bp[j+1]=py+d.ay*m;bp[j+2]=d.z+d.az*m;bv[j]=d.ax*24;bv[j+1]=d.ay*24;bv[j+2]=d.az*24;bl[k]=3.5;bsk[k]=0;flash(bp[j],bp[j+1],bp[j+2],.9,0xffee88,.15)}
function hurt(r,vx,vz,h,dmg=8){if(over||r.pg>0||r.dg>0)return;{const l=Math.hypot(vx,vz)||1,s=Math.sin(r.yaw),c=Math.cos(r.yaw);dent(r,-(vx*c-vz*s)/l,-(vx*s+vz*c)/l,h)}r.hp-=dmg;if(r.fire)r.spent+=dmg/RG.dmg;r.inv=.7;const l=Math.hypot(vx,vz)||1;kick(r,vx/l*18,3,vz/l*18);r.kx+=vx/l*7;r.kz+=vz/l*7;shake+=.25;flash(r.pos.x,r.pos.y+3,r.pos.z,1.4,0xff5533,.25);emit('hurt',{p:r.idx});if(r.hp<=0)die(r)}
function initDef(){defs.forEach(d=>{d.alive=d.grab=false;d.g.scale.set(1,1,1);d.g.visible=false;d.tl.visible=false;d.rs=0;d.tele=0});bl.fill(0);fxm.forEach(f=>{f.t=0;f.m.visible=false});dsp=2;for(let i=0;i<8;i++)addDef()}
// ---- танки: свободно ездят по городу, объезжают дома и друг друга, встают, когда цель близко и видна ----

function sees(d,r){const y=d.y+PY[1],ty=r.pos.y+2.6*(r.s||1);for(let u=.12;u<.92;u+=1/24)if(solidAt(d.x+(r.pos.x-d.x)*u,y+(ty-y)*u,d.z+(r.pos.z-d.z)*u))return false;return true}
// свободно ли место под корпус танка
function room(x,z){if(Math.abs(x)>56||Math.abs(z)>56)return false;for(let i=0;i<=12;i++){const a=i*Math.PI/6,q=i<12?TANK.rad:0,px_=x+Math.cos(a)*q,pz_=z+Math.sin(a)*q;if(solidAt(px_,.6,pz_)||solidAt(px_,1.6,pz_))return false}return true}
// точка, куда ехать: случайное место вокруг цели, чтобы танки не сбивались в кучу
function waypoint(d,r){for(let t=0;t<10;t++){const a=rnd()*6.283,q=7+rnd()*10,x=r.pos.x+Math.cos(a)*q,z=r.pos.z+Math.sin(a)*q;if(room(x,z)){d.wx=x;d.wz=z;break}d.wx=r.pos.x;d.wz=r.pos.z}d.wt=4+rnd()*4;d.side=rnd()<.5?1:-1}
const TURNS=[0,.4,.8,1.2,1.6,2.1,2.6];
function drive(d,r,dt){d.wt-=dt;if(d.wx==null||d.wt<=0||Math.hypot(d.wx-d.x,d.wz-d.z)<1.5)waypoint(d,r);
 const want=Math.atan2(d.wx-d.x,d.wz-d.z),st=TANK.speed*dt,stuck=!room(d.x,d.z);
 const free=(x,z)=>(stuck||room(x,z))&&!defs.some(q=>q!==d&&q.alive&&q.kind==1&&Math.hypot(q.x-x,q.z-z)<3.8&&Math.hypot(q.x-x,q.z-z)<Math.hypot(q.x-d.x,q.z-d.z));
 // пока обходим препятствие, держимся курса, чтобы не дёргаться туда-сюда
 if(d.av>0){d.av-=dt;if(free(d.x+Math.sin(d.head)*1.2,d.z+Math.cos(d.head)*1.2)){move(d,d.head,st,dt);return}d.av=0}
 for(const t of TURNS)for(const sd of t?[d.side,-d.side]:[1]){const a=want+t*sd;if(!free(d.x+Math.sin(a)*1.2,d.z+Math.cos(a)*1.2))continue;
  if(t){d.side=sd;d.head=a;d.av=.5}move(d,a,st,dt);return}
 d.wt=0}
function move(d,a,st,dt){d.hy=la(d.hy,a,Math.min(1,TANK.turn*3*dt));d.x+=Math.sin(a)*st;d.z+=Math.cos(a)*st;d.g.position.set(d.x,d.y,d.z);d.ks[1].r.rotation.y=d.hy}
// пока защитник на поле, артиллерия отступает на второй план: не больше GUNS.max стволов для подкреплений, перезарядка медленнее в 2 раза
const GUNS={max:4,rate:.5};
function updDef(dt){const duel=H.on&&!H.dead,rl=duel?GUNS.rate:1;
 for(const r of robots)if(r.inv>0){r.inv-=dt;r.P.g.visible=Math.floor(T0*24)%2==0;if(r.inv<=0)r.P.g.visible=true}
 for(const f of fxm)if(f.t>0){f.t-=dt;const u=Math.max(0,f.t/f.d);f.m.scale.setScalar(f.z*(1.6-u*.9));f.m.material.opacity=u;if(f.t<=0)f.m.visible=false}
 if(guest())guestStep(dt);dsp-=dt;if(dsp<=0&&!guest()){dsp=4+rnd()*3;if(defs.filter(d=>d.alive).length<(duel?GUNS.max:MAXD))addDef()}
 const act=robots;
 if(pvp())for(const d of defs)if(d.alive){d.alive=false;d.g.visible=d.tl.visible=false}
 const tgts=targets();
 for(const d of guest()?[]:defs){if(!d.alive){d.rs-=dt;continue}
  if(d.grab)continue;
  const fl=floorAt(d.x,d.z,d.y+.6);if(d.y>fl+.02){d.vy-=30*dt;const ny=d.y+d.vy*dt;if(ny<=fl){if(d.y-fl>3||d.vy<-14)boom(d,lastOwn);else d.y=fl;d.vy=0}else d.y=ny;d.g.position.y=d.y}else d.vy=0;
  if(!d.alive)continue;
  for(const r of act)if(Math.abs(r.pos.y-d.y)<1.3&&Math.hypot(r.pos.x-d.x,r.pos.z-d.z)<1.4+(d.kind==1?.8:0)){boom(d,r);break}
  if(!d.alive)continue;
  for(let k=0;k<M;k++){if(dl[k]<=0)continue;const j=k*3;if(dv[j]*dv[j]+dv[j+1]*dv[j+1]+dv[j+2]*dv[j+2]<36)continue;const dx=dp[j]-d.x,dy=dp[j+1]-(d.y+.8),dz=dp[j+2]-d.z,rr=1.2+DR[d.kind];if(dx*dx+dy*dy+dz*dz<rr*rr){dl[k]=Math.min(dl[k],.3);d.hp-=1;if(d.hp<=0){boom(d,lastOwn);break}}}
  if(!d.alive)continue;
  if(d.stun>0){d.stun-=dt;d.tele=0;d.tl.visible=false;if(rnd()<.12)zap(d.x,d.y+1,d.z);continue}
  if(halted()||!tgts.length){d.tele=0;d.tl.visible=false;continue}
  const py=d.y+PY[d.kind];
  if(d.kind==1&&d.tele<=0){let tg=null,bd=1e9;for(const r of tgts){const q=Math.hypot(r.pos.x-d.x,r.pos.z-d.z);if(q<bd){bd=q;tg=r}}
   if(bd>TANK.range||!sees(d,tg)){d.cd=Math.max(.3,d.cd-dt*rl);drive(d,tg,dt);aim(d,tg.pos.x,tg.pos.y+2.6*(tg.s||1),tg.pos.z,d.y+PY[1]);continue}}
  if(d.tele>0){d.tele-=dt;d.tl.material.opacity=Math.floor(d.tele*20)%2?.95:.45;if(d.tele<=0){fire(d);d.tl.visible=false;d.cd=2.4+rnd()*2}}
  else{d.cd-=dt*rl;let tg=null,bd=48;for(const r of tgts){const q=Math.hypot(r.pos.x-d.x,r.pos.z-d.z);if(q<bd&&q>3){bd=q;tg=r}}
   if(tg){aim(d,tg.pos.x,tg.pos.y+2.6*tg.s,tg.pos.z,py);if(d.cd<=0){d.tele=.8;d.tl.visible=true}}}}
 for(let k=0;k<NB;k++){const j=k*3;let s=0;
  if(bl[k]>0){bl[k]-=dt;bp[j]+=bv[j]*dt;bp[j+1]+=bv[j+1]*dt;bp[j+2]+=bv[j+2]*dt;
   if(bp[j+1]<.1||solidAt(bp[j],bp[j+1],bp[j+2])||(shared()&&Math.hypot(buddy.pos.x-bp[j],buddy.pos.z-bp[j+2])<1.3&&Math.abs(bp[j+1]-buddy.pos.y-2.5)<2.8)){bl[k]=0;flash(bp[j],bp[j+1],bp[j+2],.7,0xffaa33,.2)}
   else for(const r of act){if(r.inv>0||r.dash>0||r.dg>0)continue;const dx=bp[j]-r.pos.x,dz=bp[j+2]-r.pos.z,dy=bp[j+1]-r.pos.y;if(!bsk[k]&&dx*dx+dz*dz<1.5*r.s*r.s&&dy>-.2&&dy<5.3*r.s){if(lineDodge(r)){bsk[k]=1;break}bl[k]=0;hurt(r,bv[j],bv[j+2],dy);break}}
   s=bl[k]>0?1:0}
  dummy.position.set(bp[j],bp[j+1],bp[j+2]);dummy.rotation.set(0,Math.atan2(bv[j],bv[j+2]),0);dummy.scale.setScalar(s);dummy.updateMatrix();bm.setMatrixAt(k,dummy.matrix)}
 bm.instanceMatrix.needsUpdate=true}
// ---- Защитник людей: выходит, когда разрушено полгорода ----

// первый бело-зелёный, второй чёрно-золотой и крупнее
const heroes=[mkRobot(0xf2f4f7,0x2f9e57,false),mkRobot(0x1d212b,0xffc21a,false)];heroes.forEach((h,i)=>{bake(h.g);h.g.scale.setScalar(i?1.3:1.15);h.g.visible=false});let hero=heroes[0];
// ---- второй защитник и его «сандевистан» ----

const nodes=o=>{const a=[];o.traverse(q=>a.push(q));return a};
const ghosts=[0x00ffd5,0x39ff88,0xd6ff2e,0xff3df0,0x3da9ff,0x00ffd5,0x39ff88,0xff3df0].map(c=>{const g=heroes[1].g.clone(),m=new T.MeshBasicMaterial({color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending});g.traverse(q=>{if(q.isMesh)q.material=m});g.visible=false;S.add(g);return{g,m,t:0}});
const tint=document.createElement('div');tint.style.cssText='position:fixed;inset:0;pointer-events:none;background:radial-gradient(circle,rgba(0,255,180,.08) 30%,rgba(0,255,140,.55));display:none';document.body.append(tint);
let gn=0;
// копия позы защитника в эту секунду
function ghost(){const q=ghosts[gn++%ghosts.length],a=nodes(hero.g),b=nodes(q.g);a.forEach((s,i)=>{const d=b[i];if(!d)return;d.position.copy(s.position);d.rotation.copy(s.rotation);d.scale.copy(s.scale)});q.g.visible=true;q.t=.5}
function ghostStep(dt){for(const q of ghosts){if(q.t<=0)continue;q.t-=dt;q.m.opacity=Math.max(0,q.t/.5)*.6;if(q.t<=0)q.g.visible=false}
 H.slow-=dt;tint.style.display=H.slow>0?'block':'none';tint.style.opacity=Math.min(1,H.slow*4)}
// уход в сторону от атакующего
function dodge(own){const a=Math.atan2(H.pos.x-own.pos.x,H.pos.z-own.pos.z),side=rnd()<.5?1:-1,cl=v=>Math.max(-54,Math.min(54,v));
 for(const off of[1.57*side,-1.57*side,0]){const x=cl(H.pos.x+Math.sin(a+off)*HERO2.dash),z=cl(H.pos.z+Math.cos(a+off)*HERO2.dash);
  if(blocked(x,z,H.pos.y))continue;H.dg={x0:H.pos.x,z0:H.pos.z,x,z,t:0,next:0};H.slow=HERO2.slow;H.inv=.7;H.dcd=HERO2.dodgeCd;H.wind=0;flash(H.pos.x,H.pos.y+3,H.pos.z,2,0x00ffd5,.2);emit('dodge',{});return true}
 return false}
const heroSh=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:shTex,transparent:true,depthWrite:false}));heroSh.rotation.x=-Math.PI/2;heroSh.visible=false;S.add(heroSh);
const note=document.createElement('div');note.style.cssText='position:fixed;left:0;right:0;top:28%;text-align:center;font-size:24px;text-shadow:0 2px 6px #000;pointer-events:none;display:none';document.body.append(note);
const H={on:false,count:0,pos:new T.Vector3(),vy:0,yaw:0,hp:0,inv:0,cd:0,wind:0,phase:0,dead:0,msg:0};
function resetHero(){H.on=false;H.count=0;H.dg=null;H.slow=0;heroes.forEach(h=>h.g.visible=false);ghosts.forEach(q=>{q.t=0;q.g.visible=false});tint.style.display='none';hero=heroes[0];H.dead=H.msg=0;hero.g.visible=heroSh.visible=false;hero.g.rotation.set(0,0,0);note.style.display='none'}
const ruined=()=>{let a=0,n=0;for(const s of sp){a+=s.alive;n+=s.ne}return 1-a/n};
function spawnHero(act){hero.g.visible=false;hero=heroes[H.count?1:0];hero.g.rotation.set(0,0,0);const far=p=>Math.min(...act.map(r=>Math.hypot(r.pos.x-p[0],r.pos.z-p[1])));const p=[[0,54],[0,-54],[54,0],[-54,0]].sort((a,b)=>far(b)-far(a))[0];
 Object.assign(H,{on:true,n:0,red:false,open:0,bt:1.5,bu:0,count:H.count+1,dg:null,dcd:0,vy:0,hp:H.count?HERO2.hp:HERO.hp,stun:0,inv:0,cd:1,wind:0,dead:0,msg:3});H.pos.set(p[0],25,p[1]);hero.g.visible=heroSh.visible=true;note.textContent=H.count>1?'Второй защитник: J-2000-B1200!':'Защитник людей вышел на поле!';note.style.display='block';emit('hero',{})}
function hitHero(x,y,z,rad,dmg,own,sw){if(sw&&own.hh)return 0;if(!H.on||H.dead||H.inv>0||over||Math.hypot(H.pos.x-x,H.pos.z-z)>rad+1.4||Math.abs(H.pos.y+3-y)>rad+2.5)return 0;
 if(H.count>1&&H.stun<=0&&H.dcd<=0&&rnd()<HERO2.dodge&&dodge(own)){if(sw)own.hh=1;return 0}
 H.hp-=Math.round((sw?TAIL.dmg:dmg*HERO.per)*(H.open>0?2:.5));if(sw)own.hh=1;H.inv=.35;flash(H.pos.x,H.pos.y+3.5,H.pos.z,1.3,0xffffff,.15);dbr(H.pos.x,H.pos.y+3,H.pos.z,0x2f9e57,4);shake+=.2;
 if(H.hp<=0){H.hp=0;H.dead=1e-3;emit('herodown',{});if(own){own.score+=HERO.reward;own.hp=Math.min(own.max,own.hp+HERO.heal)}flash(H.pos.x,H.pos.y+3,H.pos.z,3.5,0xff7a22,.6);note.textContent=H.count>1?'J-2000-B1200 повержен!':'Защитник повержен!';note.style.display='block';H.msg=2.5}return 1}
function updHero(dt){const C=H.count>1?Object.assign({},HERO,HERO2):HERO;H.dcd-=dt;if(H.msg>0){H.msg-=dt;if(H.msg<=0)note.style.display='none'}
 // дуэль: защитник, вышедший пока друга не было, уходит, когда тот вернулся
 if(pvp()){if(H.on){resetHero()}return}
 if(guest()){guestHero(dt);return}
 const act=robots;
 if(!pvp()&&!H.on&&H.count<HERO.at.length&&!over&&ruined()>=HERO.at[H.count])spawnHero(act);if(!H.on)return;
 const P=hero,g=P.g;H.inv-=dt;H.open-=dt;H.cd-=dt;H.vy-=34*dt;const fl=floorAt(H.pos.x,H.pos.z,H.pos.y);H.pos.y+=H.vy*dt;
 if(H.pos.y<=fl){if(H.vy<-20){shake+=.8;dust(H.pos.x,fl,H.pos.z,20,true)}H.pos.y=fl;H.vy=0}
 let walk=0,arm=0;
 if(H.dead){H.dead+=dt;if(H.dead>3){H.on=false;g.visible=heroSh.visible=false;return}}
 else if(H.dg){const d=H.dg;d.t+=dt/(H.slow>0?.35:1);d.next-=dt;const k=Math.min(1,d.t/HERO2.time);H.pos.x=d.x0+(d.x-d.x0)*k;H.pos.z=d.z0+(d.z-d.z0)*k;H.vy=0;g.position.copy(H.pos);if(d.next<=0){d.next=.015;ghost()}if(k>=1)H.dg=null}
 else if(H.stun>0){H.stun-=dt;H.wind=0;H.yaw+=(rnd()-.5)*.25;if(rnd()<.3)zap(H.pos.x,H.pos.y+2,H.pos.z)}
 else if(!halted()&&targets().length){const tgts=targets();let tg=tgts[0];for(const r of tgts)if(r.pos.distanceTo(H.pos)<tg.pos.distanceTo(H.pos))tg=r;
  const dx=tg.pos.x-H.pos.x,dz=tg.pos.z-H.pos.z,d=Math.hypot(dx,dz)||1;if(H.wind<=0)H.yaw=la(H.yaw,Math.atan2(dx,dz),Math.min(1,6*dt));
  if(H.wind>0){H.wind-=dt;arm=-2.8;if(!H.warned&&H.wind<=PAR.warn){H.warned=1;flash(H.pos.x,H.pos.y+6.5,H.pos.z,H.red?2.8:2,H.red?0xff1a1a:0xffe11a,.3);emit('warn',{})}if(H.wind<=0){H.cd=C.cd;shake+=.3;if(tg===mate)rel({ev:'strike',k:C.dmg});else heroStrike(tg,dx,dz,d,C.dmg)}}
  else if(d<HERO.reach&&Math.abs(tg.pos.y-H.pos.y)<4){if(H.cd<=0){H.wind=HERO.wind;H.warned=0;H.n++;H.red=H.n%3==0||tg.pn<=0}}
  else{H.bt-=dt;H.bu-=dt;if(d>7&&H.bt<=0){H.bt=2.5;H.bu=.45;H.vy=Math.max(H.vy,10);dust(H.pos.x,H.pos.y,H.pos.z,14,true);emit('dash',{})}
   const v=C.speed*(H.bu>0?2.8:1)*dt,nx=H.pos.x+dx/d*v,nz=H.pos.z+dz/d*v;
   if(blocked(nx,nz,H.pos.y)&&!blocked(H.pos.x,H.pos.z,H.pos.y))H.vy=Math.max(H.vy,9);else{H.pos.x=nx;H.pos.z=nz;walk=1}}
  if(d<2.2&&d>.01&&Math.abs(tg.pos.y-H.pos.y)<4){H.pos.x-=dx/d*(2.2-d);H.pos.z-=dz/d*(2.2-d)}}
 H.phase+=walk*C.speed*dt;const a=walk*Math.sin(H.phase);
 for(let i=0;i<2;i++){const s=i?-1:1;P.th[i].rotation.x=a*.8*s;P.sh[i].rotation.x=Math.max(0,a*s)*.9;P.ar[i].rotation.x=-a*.7*s;P.el[i].rotation.x=-.3}
 if(arm)P.ar[1].rotation.x=arm;else if(H.cd>C.cd-.2&&!H.dead)P.ar[1].rotation.x=-1.5;
 g.position.copy(H.pos);g.rotation.order='YXZ';g.rotation.set(Math.min(1,H.dead/.8)*1.45,H.yaw,0);
 heroSh.position.set(H.pos.x,Math.max(.15,floorAt(H.pos.x,H.pos.z,H.pos.y))+.03,H.pos.z);heroSh.scale.set(5.3,5.3,1)}
