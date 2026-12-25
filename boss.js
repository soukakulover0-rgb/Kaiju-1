// ---- Мех-ящер: босс коопа. Ходит и считает фазу хозяин, удары считает тот, кто бьёт ----
const BOSS={at:.75,speed:3.2,u:1.5,dmg:60,step:1,cap:4,legLeft:.45,headLeft:.25,time:180,reward:3000,
 crawl:.45,fireCd:7,charge:1.3,fire:2.2,fireW:4,fireDmg:40};
const boss=(()=>{const V=[],add=(part,x,y,z,c)=>V.push({part,x,y,z,c,dead:false});
 const A=0xd5d8de,D=0x55595f,E=0xff2a2a;
 const fill=(part,x0,x1,y0,y1,z0,z1,col)=>{for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)add(part,x,y,z,col?col(x,y,z):(y%3===2?D:A))};
 for(const [p,s] of[[0,-1],[1,1]]){fill(p,s*4-2,s*4+2,0,0,-1,3,(x,y,z)=>z===3&&x%2===0?D:A);fill(p,s*4-1,s*4+1,1,7,-1,1,(x,y,z)=>y===4?(z===1&&x===s*4?E:D):A)}
 fill(2,-4,4,8,14,-3,2,(x,y,z)=>x===0&&z===2&&y%2?E:(Math.abs(x)===4||z===2||y===14?A:D));
 for(let z=-3;z<=2;z++)fill(2,0,0,15,16+(z&1),z,z,()=>A);
 for(const s of[-1,1]){fill(4,s*6,s*6,6,12,0,1);fill(2,s*5,s*5,12,13,0,1,()=>D);for(const d of[-1,0,1])add(4,s*6+d,5,2,D);add(2,s*5,15,-1,E)}
 for(let i=0;i<10;i++){const w=i<4?1:0,y=Math.max(1,9-i);fill(2,-w,w,y,y+1,-4-i,-4-i,x=>i%2&&!x?E:A)}
 fill(3,-2,2,11,14,3,7,(x,y,z)=>z===7&&y===13&&Math.abs(x)===1?E:z===7&&y===11&&x%2?D:A);
 for(const x of[-2,0,2])add(3,x,15,3,D);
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
  const gone=v.dead||(b.ph>0&&v.part<2)||(b.ph===2&&b.drop>=11&&v.part===3);d.scale.setScalar(gone?0:u);d.updateMatrix();b.m.setMatrixAt(i,d.matrix)});
 b.m.instanceMatrix.needsUpdate=true}
