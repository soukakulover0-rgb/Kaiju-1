// ---- Мех-ящер: босс коопа. Ходит и считает фазу хозяин, удары считает тот, кто бьёт ----
const BOSS={at:.75,speed:3.2,u:1.5,dmg:60,step:1,cap:4,legLeft:.65,headLeft:.35,time:180,reward:3000,
 crawl:.45,fireCd:7,charge:1.3,fire:2.2,fireW:4,fireDmg:40};
const boss=(()=>{const V=[];
 const A=0xd9dce3,A2=0xc3c8d2,M=0x9198a4,D=0x33373f,E=0xff2a2a;
 // кусок: часть, центр x,y,z, размер w,h,d, цвет
 const add=(part,x,y,z,w,h,d,c)=>V.push({part,x,y:y-.5,z,w,h,d,c,dead:false});
 // блок брони, порезанный на куски не крупнее s: так он рушится по частям
 const fill=(part,x,y,z,w,h,d,c,s=1.1)=>{const nx=Math.ceil(w/s),ny=Math.ceil(h/s),nz=Math.ceil(d/s);
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)for(let k=0;k<nz;k++)add(part,x-w/2+(i+.5)*w/nx,y-h/2+(j+.5)*h/ny,z-d/2+(k+.5)*d/nz,w/nx*.95,h/ny*.95,d/nz*.95,c===A&&(i+j+k)%2?A2:c)};
 for(const[p,q]of[[0,-1],[1,1]]){const X=q*4.6;
  fill(p,X,.6,1.2,3.2,1.2,3,A);for(const t of[-1.1,0,1.1]){add(p,X+t,.5,3.2,.8,.8,1.2,M);add(p,X+t,.25,4.1,.4,.5,.8,D)}add(p,X,.6,-.8,.7,.7,1.4,M);
  fill(p,X,2,.2,1.6,1.8,1.6,D);add(p,X+q*1,2,.2,.4,1,1,E);fill(p,X,3.8,-.7,2.2,2.4,2,A);add(p,X,4,.45,.5,1.6,.3,E);
  fill(p,X,5.3,.6,1.8,1.2,1.8,D);add(p,X,5.3,1.7,1.4,1,.5,M);
  fill(p,q*4.2,7.3,.2,3.4,3.2,3.4,A);add(p,q*4.2,9.1,.4,2.4,.5,2.4,M);add(p,q*4.5,7.6,2,1.1,.5,.3,E);add(p,q*6.1,7.2,0,.5,1.8,2,M)}
 // таз, поясница, грудь и пластины-шевроны на брюхе
 fill(2,0,8.3,-.3,4.4,1.8,3,D,1.5);fill(2,0,10,-.2,3.6,1.8,2.6,M,1.5);fill(2,0,12.4,-.4,7,3.2,4,A,1.8);
 for(let i=0;i<6;i++){const y=7+i*.75,w=1.6+i*.3;add(2,0,y,1.7,w,.55,.6,i%2?A:M);add(2,0,y-.35,1.6,w*.6,.2,.6,D)}
 for(const q of[-1,1]){fill(2,q*3.8,14.2,-.3,2.6,2,3.2,A);add(2,q*4,15.5,-.4,1.8,.9,2,M);for(const x of[-.5,0,.5])add(2,q*4+x,15.5,.65,.3,.3,.2,D);
  add(2,q*5.2,14.2,-.2,.3,1.4,1.4,E);add(2,q*2,12.6,1.8,.7,.7,2,M);add(2,q*2,12.6,2.9,.9,.9,.4,D);add(2,q*1.3,11.2,1.7,1,.5,.3,E)}
 // высокий загривок с гребнем-лезвием и боковыми шипами
 fill(2,0,15,-1,3.6,2,3.4,A);fill(2,0,16.6,-.7,2.6,1.4,2.8,M);
 for(const[z,y,h]of[[2,17,1.6],[1,18,2.6],[0,19,4.4],[-1,18.4,3],[-2,17,2],[-2.9,15.4,1.6]])add(2,0,y,z,.35,h,.9,A2);
 for(const q of[-1,1])for(const[x,y,z,h]of[[1.5,17.6,.6,1.8],[2,16.8,-1,2.2],[2.2,15.4,-2.2,1.8]]){add(2,q*x,y,z,.45,h,.7,A);add(2,q*x,y-h*.1,z+.37,.2,h*.6,.1,E)}
 // хвост дугой уходит назад, вбок и вверх
 const P=[[0,7.5,-2],[.5,4.5,-4.5],[3,2.6,-6],[6.5,2.8,-6],[9.3,5,-5],[10.6,8.5,-4],[10.8,12,-3],[12,14.5,-2]];
 for(let i=0,n=0;i<P.length-1;i++)for(let t=0;t<1;t+=.34,n++){const[x,y,z]=P[i].map((v,k)=>v+(P[i+1][k]-v)*t),w=2.4-n*.085;
  add(2,x,y,z,w,w*.85,w,n%2?A:M);if(n%3===0)add(2,x,y,z+w*.5,w*.6,.25,.15,E);if(n%2)add(2,x,y+w*.6,z,.25,w*.6,.5,A2)}
 add(2,13.2,15.3,-1.7,2.8,.5,.8,A);add(2,14.9,15.6,-1.6,1.2,.25,.5,D);
 // руки с локтевыми лезвиями и когтями
 for(const q of[-1,1]){fill(4,q*5.7,12.3,.2,1.5,2.4,1.5,A);add(4,q*6.6,12.4,.2,.3,.9,.6,E);fill(4,q*6.4,10.2,.5,1.1,1.8,1.1,D);
  add(4,q*6.6,9.2,.6,1.7,1.2,1.7,M);add(4,q*7.5,9.2,.6,.2,.7,.7,E);fill(4,q*7,7.2,1.4,1.8,2.8,1.8,A);
  for(const[y,z]of[[8.8,0],[7.6,.2],[6.4,.6]])add(4,q*8.2,y,z,.3,1.8,.6,D);fill(4,q*7.1,5,2,1.9,1.4,1.6,M);
  for(const t of[-.65,0,.65]){add(4,q*7.1+t,3.8,2.4,.4,1.2,.5,A2);add(4,q*7.1+t,2.9,2.8,.25,.8,.3,D)}}
 // голова ящера: шея, череп, вытянутая морда, челюсть с зубами
 fill(3,0,12.8,2.4,2,2,2,D);fill(3,0,13,4.3,3,2.2,2.4,A);fill(3,0,12.6,6.3,2.2,1.3,2,A);fill(3,0,12.4,7.8,1.5,1,1.2,A2);
 fill(3,0,10.4,5.6,2,.8,3.6,M);add(3,0,11.3,4.4,1.8,1,.8,D);add(3,0,13.35,7.3,.3,.3,2,M);
 for(const q of[-1,1]){add(3,q*1.2,13.4,5.45,.7,.35,.3,E);add(3,q*1.2,13.8,5.35,1,.3,.6,D);add(3,q*1.7,13,3.8,.5,1.2,1.8,M);
  add(3,q*1.5,14.5,3.3,.4,1.6,.6,A2);add(3,q*.6,13.1,8.3,.25,.25,.3,D);for(const z of[5,5.9,6.8,7.6]){add(3,q*.85,11.75,z,.22,.6,.25,0xffffff);add(3,q*.75,11.05,z-.45,.2,.5,.2,0xffffff)}}
 for(const[z,h]of[[3.6,2],[4.6,1.4],[5.5,.8]])add(3,0,14.1+h/2,z,.3,h,.7,A2);
 const m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial(),V.length),col=new T.Color();
 V.forEach((v,i)=>m.setColorAt(i,col.setHex(v.c)));m.frustumCulled=false;m.visible=false;S.add(m);
 return{V,m,on:false,x:0,z:0,yaw:0,ph:0,t:0,drop:0,chk:0,send:0,cd:0,foot:0,msg:0,got:null}})();
const bossDummy=new T.Object3D();
// луч: внешнее пламя и яркая сердцевина
const bossBeam=[[0xff5a14,.55,1],[0xffe066,.85,.45]].map(([c,o,k])=>{const m=new T.Mesh(new T.CylinderGeometry(1,1,1,10,1,true),new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false}));m.visible=false;m.k=k;m.frustumCulled=false;S.add(m);return m});
const bossA=new T.Vector3(),bossB=new T.Vector3(),bossUp=new T.Vector3(0,1,0);
function bossFire(dt){const b=boss,C=BOSS,firing=b.f>C.fireCd+C.charge,aim=b.f>C.fireCd&&b.ph<2;
 bossBeam.forEach(m=>m.visible=aim&&(firing||m.k===1));if(!aim)return;
 const[mx,mz]=bossWorld(0,8),my=(11.5-b.drop)*C.u+1;bossA.set(mx,my,mz);bossB.set(b.ax,1.5,b.az);
 const d=bossB.clone().sub(bossA),len=d.length(),w=firing?C.fireW*(.9+rnd()*.2):.25;d.normalize();
 for(const m of bossBeam){m.position.copy(bossA).addScaledVector(d,len/2);m.quaternion.setFromUnitVectors(bossUp,d);m.scale.set(w*m.k,len,w*m.k)}
 if(!firing)return;shake=Math.min(1.4,shake+dt*2);
 const me=robots[0],vx=b.ax-mx,vz=b.az-mz,t=Math.max(0,Math.min(1,((me.pos.x-mx)*vx+(me.pos.z-mz)*vz)/(vx*vx+vz*vz||1))),ox=me.pos.x-mx-vx*t,oz=me.pos.z-mz-vz*t;
 if(Math.hypot(ox,oz)<C.fireW+1&&my+(1.5-my)*t<me.pos.y+9)hurt(me,ox||vx,oz||vz,1,C.fireDmg);
 b.burn-=dt;if(net.host&&b.burn<=0){b.burn=.25;for(let k=.3;k<=1;k+=.1){tmp.copy(bossA).lerp(bossB,k);smash(tmp,C.fireW,null,0,0,2);crush(tmp.x,tmp.z,C.fireW,null)}}}
const coop=()=>net.live&&!net.duel;
const bossSay=s=>{note.textContent=s;note.style.display='block';boss.msg=3};
function bossReset(){const b=boss;b.on=false;b.m.visible=false;b.ph=b.drop=b.t=b.cd=b.f=b.burn=0;b.ax=b.az=0;bossBeam.forEach(m=>m.visible=false);b.got=null;b.V.forEach(v=>v.dead=false)}
function bossSpawn(x,z,yaw){const b=boss;b.on=true;b.x=x;b.z=z;b.yaw=yaw;b.m.visible=true;tleft=Math.max(tleft,BOSS.time);shake=1.4;bossSay('Мех-ящер! Ломайте ноги!')}
function bossWorld(x,z){const s=Math.sin(boss.yaw),c=Math.cos(boss.yaw),u=BOSS.u;return[boss.x+(x*c+z*s)*u,boss.z+(z*c-x*s)*u]}
function bossHit(p,Rd,own){const b=boss;if(!b.on||b.ph>1||own!==robots[0]||b.cd>0)return;const u=BOSS.u,hit=[];
 for(let i=0;i<b.V.length&&hit.length<BOSS.cap;i++){const v=b.V[i];if(v.dead||(b.ph?v.part!==3:v.part>1))continue;
  const[x,z]=bossWorld(v.x,v.z),y=(v.y+.5-b.drop)*u;if(Math.hypot(x-p.x,y-p.y,z-p.z)<Rd+u*.7){v.dead=true;hit.push(i)}}
 if(hit.length){b.cd=.15;shake=Math.min(1.4,shake+.15);flash(p.x,p.y,p.z,2,0xffaa33,.2);if(!net.host)rel({ev:'bh',v:hit,n:net.round})}}
function bossNet(d){const b=boss;if(d.ev==='bh'){for(const i of d.v)if(b.V[i])b.V[i].dead=true;return}
 if(net.host)return;if(!b.on)bossSpawn(d.x,d.z,d.yaw);b.got=d;b.f=d.f;b.ax=d.ax;b.az=d.az;for(const i of d.v)b.V[i].dead=true;
 if(d.ph!==b.ph){b.ph=d.ph;bossPhase()}}
function bossPhase(){if(boss.ph===1){bossSay('Он ползёт! Бейте по голове!');shake=1.4}
 if(boss.ph===2){bossSay('Мех-ящер повержен!');robots[0].score+=BOSS.reward;shake=1.4}}
const bossLeft=p=>{let n=0,a=0;for(const v of boss.V)if(v.part===p){n++;if(!v.dead)a++}return a/n};
function updBoss(dt){const b=boss;if(b.msg>0){b.msg-=dt;if(b.msg<=0)note.style.display='none'}
 if(!coop()||(over&&!net.host))return;b.cd-=dt;const me=robots[0];
 if(!b.on){if(!net.host)return;b.chk-=dt;if(b.chk>0)return;b.chk=1;let dead=0;for(let i=0;i<N;i++)if(hp[i]<=0)dead++;
  if(over||dead/N<BOSS.at)return;bossSpawn(me.pos.x,me.pos.z-55,0)}
 const u=BOSS.u;
 if(net.host){
  if(b.ph===0&&bossLeft(0)<BOSS.legLeft&&bossLeft(1)<BOSS.legLeft){b.ph=1;bossPhase()}
  else if(b.ph===1&&bossLeft(3)<BOSS.headLeft){b.ph=2;bossPhase()}
  if(b.ph<2){let q=me.pos;
   const o=buddy.pos;if(o&&Math.hypot(o.x-b.x,o.z-b.z)<Math.hypot(me.pos.x-b.x,me.pos.z-b.z))q=o;
   const want=Math.atan2(q.x-b.x,q.z-b.z),da=Math.atan2(Math.sin(want-b.yaw),Math.cos(want-b.yaw));const busy=b.f>BOSS.fireCd;if(!busy)b.yaw+=Math.max(-.5*dt,Math.min(.5*dt,da));
   b.f+=dt;if(b.f>BOSS.fireCd+BOSS.charge+BOSS.fire)b.f=0;
   // цель луча фиксируется в начале заряда, от неё можно убежать
   if(!busy&&b.f>BOSS.fireCd){const[mx,mz]=bossWorld(0,8),l=Math.hypot(q.x-mx,q.z-mz)||1;b.ax=q.x+(q.x-mx)/l*10;b.az=q.z+(q.z-mz)/l*10}
   const v=BOSS.speed*(b.ph?BOSS.crawl:1);if(!busy&&Math.hypot(q.x-b.x,q.z-b.z)>(b.ph?14:5)){b.x+=Math.sin(b.yaw)*v*dt;b.z+=Math.cos(b.yaw)*v*dt}}
  b.send-=dt;if(b.send<=0&&net.room){b.send=.1;const v=[];b.V.forEach((q,i)=>{if(q.dead)v.push(i)});net.room.send({ev:'boss',x:b.x,z:b.z,yaw:b.yaw,ph:b.ph,f:b.f,ax:b.ax,az:b.az,v,n:net.round})}}
 else if(b.got){const k=Math.min(1,dt*10),g=b.got;b.x+=(g.x-b.x)*k;b.z+=(g.z-b.z)*k;b.yaw=g.yaw}
 // шаг: нога рушит дома и давит того, кто под ней
 bossFire(dt);
 if(b.ph===1)b.drop=Math.min(11,b.drop+dt*14);
 if(b.ph<2&&b.f<=BOSS.fireCd){const was=b.t;b.t+=dt/BOSS.step;if(Math.floor(b.t)>Math.floor(was)){const s=Math.floor(b.t)%2?-1:1,[x,z]=bossWorld(s*(b.ph?6:4),b.ph?8:1);
   if(net.host)for(const y of b.ph?[1,4]:[1,4,8]){tmp.set(x,y,z);smash(tmp,5,null,0,0,2)}
   if(net.host)crush(x,z,5,null);shake=Math.min(1.4,shake+.5);
   if(Math.hypot(me.pos.x-x,me.pos.z-z)<5&&me.pos.y<5)hurt(me,me.pos.x-x,me.pos.z-z,1,BOSS.dmg)}}
 b.V.forEach((v,i)=>{const d=bossDummy,[x,z]=bossWorld(v.x,v.z);
  const odd=Math.floor(b.t)%2,wave=Math.sin((b.t%1)*Math.PI)*2;
  let px_=x,pz_=z,y=v.y+(b.ph===0&&v.part===odd?wave:0)-(v.part>1?b.drop:0);
  if(b.ph&&v.part===4){const own=(v.x>0?1:0)===odd;[px_,pz_]=bossWorld(v.x,13-v.y+(own?wave:-wave*.5));y=v.z+(own?wave:0)}
  else if(b.ph&&v.z<=-4)y=Math.max(0,y);
  d.position.set(px_,(y+.5)*u,pz_);d.rotation.y=b.yaw;
  const gone=v.dead||(b.ph>0&&v.part<2)||(b.ph===2&&b.drop>=11&&v.part===3);const k=gone?0:u,flat=b.ph&&v.part===4;d.scale.set(v.w*k,(flat?v.d:v.h)*k,(flat?v.h:v.d)*k);d.updateMatrix();b.m.setMatrixAt(i,d.matrix)});
 b.m.instanceMatrix.needsUpdate=true}
