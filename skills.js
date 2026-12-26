// ---- ракетный кулак Робота ----

robots.forEach(r=>{const m=r.models[0];m.fist=m.el[1].clone();m.fist.visible=false;S.add(m.fist)});
const AIM={fov:80,up:2.2,back:1,side:.6,hold:.25,turn:1.6,tilt:1.1,min:-.5,max:.75};
const aimDir=r=>{const c=Math.cos(r.pit);return new T.Vector3(Math.sin(r.yaw)*c,Math.sin(r.pit),Math.cos(r.yaw)*c)};
// плечо правой руки в мире
const shoulder=r=>new T.Vector3(r.pos.x+Math.cos(r.yaw)*1.35,r.pos.y+4.05,r.pos.z-Math.sin(r.yaw)*1.35);
// камера на предплечье и красная линия прицела
const armCam=new T.Group();box(.45,.4,.75,DK,0,0,0,armCam);box(.3,.28,.2,MD,0,0,0,armCam).position.y=-.45;lit(.18,.08,.18,0x6ff3ff,0,-.58,0,armCam);armCam.visible=false;
const sight=new T.Mesh(new T.BoxGeometry(.07,.07,1),new T.MeshBasicMaterial({color:0xff3b30,transparent:true,opacity:.7}));sight.visible=false;S.add(sight);
const cross=document.createElement('div');cross.style.cssText='position:fixed;left:50%;top:50%;width:44px;height:44px;margin:-22px;border:2px solid #ff3b30;border-radius:50%;background:radial-gradient(circle,#ff3b30 3px,transparent 4px);pointer-events:none;display:none';document.body.append(cross);
function aimView(r,cam){if(chars[r.idx]===3)return frogView(r,cam);const show=r.aim&&!over&&!r.dead,m=r.models[0];
 armCam.visible=sight.visible=show;cross.style.display=show&&!paused?'block':'none';
 if(!show){if(r.hid){r.hid=false;r.P.g.visible=true;if(!r.fs)m.fist.visible=false}cam.fov=55;return false}
 const a=aimDir(r),s=shoulder(r),len=FIST.range+FIST.extra*r.fc,F=m.fist;
 // тело прячем, в кадре остаётся только вытянутое предплечье с камерой
 r.hid=true;r.P.g.visible=false;F.add(armCam);F.visible=true;F.scale.setScalar(1.1);F.rotation.order='YXZ';F.rotation.set(-Math.PI/2-r.pit,r.yaw,0);F.position.copy(s).addScaledVector(a,1.6);
 armCam.position.set(0,-.5,Math.min(.65,.25+(r.ft-AIM.hold)*2));
 sight.position.copy(s).addScaledVector(a,3.6+len/2);sight.lookAt(s.x+a.x*60,s.y+a.y*60,s.z+a.z*60);sight.scale.set(1,1,len);
 const e=s.clone().addScaledVector(a,-AIM.back);e.y+=AIM.up;e.x+=Math.cos(r.yaw)*AIM.side;e.z-=Math.sin(r.yaw)*AIM.side;
 cam.fov=AIM.fov;cam.position.copy(e);cam.lookAt(s.x+a.x*14,s.y+a.y*14,s.z+a.z*14);return true}
function fistInput(r,I,dt){if(r.fs){r.aim=false;return}r.fcd-=dt;
 if(I.b&&!(r.fcd>0)&&r.stun<=0){r.fc=Math.min(1,(r.fc||.001)+dt/FIST.charge);r.ft+=dt;r.aim=r.ft>AIM.hold;
  if(r.aim){const ax=Math.max(-1,Math.min(1,I.r-I.l+(I.ax||0))),ay=Math.max(-1,Math.min(1,I.d-I.u+(I.ay||0)));r.yaw-=ax*AIM.turn*dt;r.pit=Math.max(AIM.min,Math.min(AIM.max,r.pit-ay*AIM.tilt*dt))}return}
 if(r.fc>0&&r.stun<=0){const k=r.fc,d=aimDir(r),s=shoulder(r),f=fwd(r),p=r.aim?s.addScaledVector(d,2):new T.Vector3(r.pos.x+f.x,r.pos.y+3,r.pos.z+f.z);
  r.fs={p,dx:d.x,dy:d.y,dz:d.z,k,left:FIST.range+FIST.extra*k,back:false,tank:null,hero:0};shake+=.3+k*.4;emit('fist',{p:r.idx})}
 r.fc=r.ft=r.pit=0;r.aim=false}
function fistCancel(r){const s=r.fs,m=r.models[0];r.fs=null;r.fc=r.ft=r.pit=0;r.aim=false;if(s&&s.tank&&s.tank.alive)boom(s.tank,r);m.fist.visible=false;m.el[1].visible=true}
// урон по пути кулака, в обе стороны; защитнику и сопернику не больше одного раза за полёт
function fistHit(r,s,R,dx,dz){const p=s.p;
   smash(p,R,r,dx,dz,2);crush(p.x,p.z,R,r);
   if(s.hero)H.inv=Math.max(H.inv,.1);const hp=H.hp;hitDef(p.x,p.y,p.z,R,4+4*s.k,r);if(H.on&&H.hp<hp)s.hero=1;
}
function fistStep(r,dt){const s=r.fs;if(!s)return;if(over||r.dead){fistCancel(r);return}
 const m=r.models[0],p=s.p,R=FIST.r+.8*s.k;
 if(!s.back){const dist=Math.min(s.left,FIST.speed*dt),n=Math.max(1,Math.ceil(dist));
  for(let i=0;i<n&&!s.back;i++){p.x+=s.dx*dist/n;p.y+=s.dy*dist/n;p.z+=s.dz*dist/n;if(p.y<.6){p.y=.6;s.back=true}
   const tk=defs.find(d=>d.alive&&d.kind==1&&Math.hypot(d.x-p.x,d.z-p.z)<R+1.5&&Math.abs(d.y+1.4-p.y)<4);
   if(tk){s.tank=tk;tk.grab=true;tk.tele=0;tk.tl.visible=false;s.back=true;flash(p.x,p.y,p.z,1.8,0xffee99,.2);break}
   fistHit(r,s,R,s.dx,s.dz)}
  s.left-=dist;if(s.left<=0)s.back=true}
 else{const dx=r.pos.x-p.x,dy=r.pos.y+3-p.y,dz=r.pos.z-p.z,l=Math.hypot(dx,dy,dz),st=FIST.back*dt;
  if(l<=Math.max(st,2)){fistCancel(r);r.fcd=FIST.cd;shake+=.3;return}
  const n=Math.max(1,Math.ceil(st));for(let i=0;i<n;i++){p.x+=dx/l*st/n;p.y+=dy/l*st/n;p.z+=dz/l*st/n;fistHit(r,s,R,dx/l,dz/l)}}
 const tk=s.tank;if(tk&&tk.alive){tk.x=p.x;tk.z=p.z;tk.y=Math.max(0,p.y-1.4);tk.g.position.set(tk.x,tk.y,tk.z)}
 const F=m.fist;F.visible=true;m.el[1].visible=false;F.rotation.order='YXZ';F.rotation.set(-Math.PI/2-Math.asin(s.dy),Math.atan2(s.dx,s.dz),0);F.scale.setScalar(1.3+.4*s.k);F.position.set(p.x-s.dx*1.4,p.y,p.z-s.dz*1.4);
 flash(p.x-s.dx*1.8,p.y,p.z-s.dz*1.8,.5,0xff8a2a,.12)}
function fistPose(r){if(chars[r.idx]!==0)return;const P=r.P;if(r.fs)P.ar[1].rotation.x=-1.5-Math.asin(r.fs.dy);else if(r.aim){P.ar[1].rotation.set(-Math.PI/2-r.pit,0,0);P.el[1].rotation.x=0}else if(r.fc>0)P.ar[1].rotation.x=.4+r.fc*.8}
// ---- электрическое поле Робота ----

const fields=[0].map(()=>[false,true].map(wire=>{const m=new T.Mesh(new T.SphereGeometry(1,16,10),new T.MeshBasicMaterial({color:wire?0xbfe9ff:0x2a8cff,wireframe:wire,transparent:true,depthWrite:false,side:T.DoubleSide}));m.visible=false;S.add(m);return m}));
function zap(x,y,z){flash(x+(rnd()-.5)*2,y+rnd()*1.5,z+(rnd()-.5)*2,.45,0x7fd4ff,.12)}
function fieldStep(r,I,dt){r.ecd-=dt;r.eon-=dt;
 if(I&&I.f&&!over&&!r.dead&&r.stun<=0&&!(r.ecd>0)&&chars[r.idx]===0){r.ecd=FIELD.cd;r.eon=FIELD.show;shake+=.4;emit('field',{p:r.idx});
  for(const d of defs)if(d.alive&&Math.hypot(d.x-r.pos.x,d.y-r.pos.y,d.z-r.pos.z)<FIELD.r+1){d.stun=FIELD.stun;d.tele=0;d.tl.visible=false}
  if(H.on&&!H.dead&&H.pos.distanceTo(r.pos)<FIELD.r+1){H.stun=FIELD.stun;H.wind=0}
  if(pvp()&&buddy.pos.distanceTo(r.pos)<FIELD.r+1)rel({ev:'hit',z:1})}
 const on=r.eon>0&&!over&&!r.dead,u=1-r.eon/FIELD.show;
 fields[r.idx].forEach((m,i)=>{m.visible=on;if(!on)return;m.position.set(r.pos.x,r.pos.y+3,r.pos.z);m.scale.setScalar(FIELD.r*Math.min(1,.2+u*4)*(1+(i?rnd()*.04:0)));m.material.opacity=(i?.55:.28)*(1-u*u);m.rotation.y+=dt*(i?5:-2)});
 if(on&&rnd()<.6)zap(r.pos.x+(rnd()-.5)*8,r.pos.y+2,r.pos.z+(rnd()-.5)*8)}
// ---- Глобстэр: шестипалый лягушачий монстр ----

const tongue=new T.Mesh(new T.BoxGeometry(.4,.25,1),new T.MeshLambertMaterial({color:0xe0506e})),tip=new T.Mesh(new T.BoxGeometry(.9,.6,.9),tongue.material);tongue.visible=tip.visible=false;S.add(tongue,tip);
const CN=14,chunk=new T.InstancedMesh(new T.BoxGeometry(.8,.8,.8),new T.MeshLambertMaterial(),CN);chunk.frustumCulled=false;chunk.visible=false;S.add(chunk);
const mouthAt=r=>new T.Vector3(r.pos.x+Math.sin(r.yaw)*2.3*FROG.s,r.pos.y+3.2*FROG.s,r.pos.z+Math.cos(r.yaw)*2.3*FROG.s);
function frogReset(r){r.mouth=r.tg=r.sp=null;r.tcool=r.hop=r.chewT=0;tongue.visible=tip.visible=chunk.visible=false}
// укус: вокселы не разлетаются, а уходят в пасть
function frogBite(r){const f=fwd(r),c=new T.Vector3(r.pos.x+f.x*2.6*r.s,r.pos.y+2.1*r.s,r.pos.z+f.z*2.6*r.s),R2=FROG.biteR**2,a=vox.instanceColor.array,cols=[];let n=0;
 for(const s of sp){if(!s.alive)continue;for(let i=s.base,e=s.base+s.n;i<e;i++){if(hp[i]<=0)continue;const dx=px[i]-c.x,dy=py[i]-c.y,dz=pz[i]-c.z;if(dx*dx+dy*dy+dz*dz>R2)continue;
   hp[i]=0;decoHit(i,1);s.alive--;s.dirty=1;n++;r.score++;if(cols.length<CN)cols.push(new T.Color(a[i*3],a[i*3+1],a[i*3+2]));dummy.position.set(px[i],py[i],pz[i]);dummy.rotation.set(0,0,0);dummy.scale.set(0,0,0);dummy.updateMatrix();vox.setMatrixAt(i,dummy.matrix)}}
 vox.instanceMatrix.needsUpdate=true;crush(c.x,c.z,FROG.biteR,r);hitDef(c.x,c.y,c.z,FROG.biteR,FROG.biteDmg/HERO.per,r);emit('bite',{p:r.idx});shake+=.3;
 if(n){const k=Math.min(1,n/FROG.full);r.mouth={n,k,cols,chew:FROG.chew[0]+(FROG.chew[1]-FROG.chew[0])*k};dbr(c.x,c.y,c.z,0x8b9099,4)}}
function drawChunk(m,x,y,z,spin){chunk.visible=true;const sc=.6+.6*m.k;for(let i=0;i<CN;i++){const c=m.cols[i%m.cols.length],u=i*2.4;chunk.setColorAt(i,c);
  dummy.position.set(x+Math.cos(u+spin)*(i%3)*.45*sc,y+((i%5)-2)*.22*sc,z+Math.sin(u+spin)*(i%3)*.45*sc);dummy.rotation.set(spin+i,spin,i);dummy.scale.setScalar(sc*(i<m.n?1:0));dummy.updateMatrix();chunk.setMatrixAt(i,dummy.matrix)}
 chunk.instanceMatrix.needsUpdate=chunk.instanceColor.needsUpdate=true}
// прицел и плевок: держать кнопку, стиком навести, отпустить
function spitInput(r,I,dt){const m=r.mouth;if(!m||m.chew>0||r.sp||r.stun>0){r.fc=r.ft=r.pit=0;r.aim=false;return}
 if(I.b){r.fc=1;r.ft+=dt;r.aim=r.ft>AIM.hold;if(r.aim){const ax=Math.max(-1,Math.min(1,I.r-I.l+(I.ax||0))),ay=Math.max(-1,Math.min(1,I.d-I.u+(I.ay||0)));r.yaw-=ax*AIM.turn*dt;r.pit=Math.max(AIM.min,Math.min(AIM.max,r.pit-ay*AIM.tilt*dt))}return}
 if(r.fc>0){const d=aimDir(r);r.sp={p:mouthAt(r),d,m,left:FROG.spit,t:0};r.mouth=null;shake+=.4;emit('spit',{p:r.idx})}
 r.fc=r.ft=r.pit=0;r.aim=false}
function spitStep(r,dt){const q=r.sp;if(!q){chunk.visible=false;return}q.t+=dt;const p=q.p,dist=Math.min(q.left,FROG.speed*dt),n=Math.max(1,Math.ceil(dist));let hit=false;
 for(let i=0;i<n&&!hit;i++){p.addScaledVector(q.d,dist/n);hit=p.y<.5||solidAt(p.x,p.y,p.z)||defs.some(d=>d.alive&&!d.grab&&Math.hypot(d.x-p.x,d.y+.8-p.y,d.z-p.z)<DR[d.kind]+.6)||(H.on&&!H.dead&&Math.hypot(H.pos.x-p.x,H.pos.z-p.z)<1.8&&Math.abs(H.pos.y+3-p.y)<3.5)||(pvp()&&Math.hypot(buddy.pos.x-p.x,buddy.pos.z-p.z)<1.8&&Math.abs(buddy.pos.y+3-p.y)<3.5)}
 q.left-=dist;if(hit||q.left<=0){const R=2+2*q.m.k;smash(p,R,r,q.d.x,q.d.z,2);crush(p.x,p.z,R,r);hitDef(p.x,p.y,p.z,R,4+5*q.m.k,r);
  for(const c of q.m.cols)dbr(p.x,p.y,p.z,c.getHex(),2);flash(p.x,p.y,p.z,2+2*q.m.k,0xc9e265,.3);shake+=.5;emit('spithit',{});r.sp=null;chunk.visible=false;return}
 drawChunk(q.m,p.x,p.y,p.z,q.t*12)}
// язык: хватает ближайшую видимую технику и тащит в пасть
function clearPath(a,d){for(let u=.08;u<.9;u+=1/24)if(solidAt(a.x+(d.x-a.x)*u,a.y+(d.y+1.2-a.y)*u,a.z+(d.z-a.z)*u))return false;return true}
// автозахват: ближайшая видимая техника рядом
function nearTech(r){const a=mouthAt(r);let best=null,bd=FROG.grab;for(const d of defs){if(!d.alive||d.grab)continue;const q=Math.hypot(d.x-r.pos.x,d.z-r.pos.z),h=d.y-r.pos.y;if(q<=bd&&h>-3&&h<6&&clearPath(a,d)){bd=q;best=d}}return best}
function tongueStart(r,target){const a=mouthAt(r);let best=target||null,bd=target?0:FROG.tongue;for(const d of defs){if(!d.alive||d.grab)continue;const q=Math.hypot(d.x-a.x,d.y+1-a.y,d.z-a.z);if(q<bd&&clearPath(a,d)){bd=q;best=d}}
 if(best)r.yaw=Math.atan2(best.x-r.pos.x,best.z-r.pos.z);const f=fwd(r);
 r.tg={d:best,t:0,held:false,end:best?new T.Vector3(best.x,best.y+1,best.z):a.clone().add(new T.Vector3(f.x*7,-1,f.z*7))};r.tcool=best?FROG.tcd:.6;emit('tongue',{p:r.idx})}
function tongueStep(r,dt){const g=r.tg;if(!g){tongue.visible=tip.visible=false;return}g.t+=dt;const a=mouthAt(r),d=g.d,OUT=.14,BACK=.28;let e;
 if(g.t<OUT){if(d&&d.alive)g.end.set(d.x,d.y+1,d.z);e=a.clone().lerp(g.end,g.t/OUT)}
 else{if(d&&d.alive&&!g.held){g.held=true;d.grab=true;d.tele=0;d.tl.visible=false}
  const u=Math.min(1,(g.t-OUT)/BACK);e=g.end.clone().lerp(a,u);
  if(g.held&&d.alive){d.g.position.set(e.x,e.y-1*(1-u*.8),e.z);d.g.scale.setScalar(1-.7*u)}
  if(u>=1){if(g.held&&d.alive){d.alive=d.grab=false;d.g.visible=false;d.g.scale.set(1,1,1);d.rs=6;r.score+=d.kind==1?40:25;emit('gulp',{p:r.idx});shake+=.25;
    const tank=d.kind==1,k=tank?1:.35,pal=tank?[0x5b6b3d,0x6b7d46,0x2b2f2a,0x22262b]:[0x6b737c,0x4a5058,0xa7a9ac,0x22262b];
    r.mouth={n:tank?CN:8,k,cols:pal.map(c=>new T.Color(c)),chew:tank?FROG.chew[1]:FROG.chewSmall}}r.tg=null;tongue.visible=tip.visible=false;return}}
 tongue.visible=tip.visible=true;tongue.position.copy(a).lerp(e,.5);tongue.lookAt(e);tongue.scale.set(1,1,Math.max(.01,a.distanceTo(e)));tip.position.copy(e)}
function frogStep(r,I,dt){if(chars[r.idx]!==3)return;if(over||r.dead){if(r.tg&&r.tg.held)boom(r.tg.d,null);frogReset(r);r.aim=false;return}
 r.tcool-=dt;const m=r.mouth;if(m&&m.chew>0){m.chew-=dt;r.chewT-=dt;if(r.chewT<=0){r.chewT=.36;emit('chew',{})}}
 if(!r.tg&&!r.mouth&&!r.sp&&r.at<0&&!(r.tcool>0)&&r.stun<=0){const near=nearTech(r);if(near)tongueStart(r,near);else if(I.f)tongueStart(r)}
 tongueStep(r,dt);spitInput(r,I,dt);spitStep(r,dt);
 if(!r.sp&&r.mouth&&r.aim){const a=mouthAt(r),d=aimDir(r);drawChunk(r.mouth,a.x+d.x,a.y+d.y,a.z+d.z,0)}}
function frogPose(r){if(chars[r.idx]!==3)return;const P=r.P,m=r.mouth,air=r.gr?0:1;
 for(let i=0;i<2;i++){P.th[i].rotation.x=air?-.1:-1.1;P.sh[i].rotation.x=air?.5:2;P.ar[i].rotation.x=air?-.9:-.15;P.el[i].rotation.x=-.1}
 P.body.rotation.x=air?.18:0;P.torso.rotation.y=0;
 let jaw=.04;if(r.at>=0){const u=r.at;jaw=u<W.hitAt?Math.min(1,u/.3)*.9:Math.max(0,.9-(u-W.hitAt)*9);P.body.rotation.x=u<.3?-.15:u<.65?.3:.05}
 else if(r.tg)jaw=.6;else if(r.aim)jaw=.45;else if(m&&m.chew>0)jaw=.06+Math.abs(Math.sin(m.chew*9))*.25;
 P.jaw.rotation.x=jaw;const puff=m?1+m.k*.8+(m.chew>0?Math.sin(m.chew*18)*.12:0):.7;P.cheek.forEach(c=>c.scale.set(puff,puff,puff))}
function frogView(r,cam){const show=r.aim&&!over&&!r.dead;armCam.visible=false;sight.visible=show;cross.style.display=show&&!paused?'block':'none';
 if(!show){if(r.hid){r.hid=false;r.P.g.visible=true}cam.fov=55;return false}
 r.hid=true;r.P.g.visible=false;const a=aimDir(r),o=mouthAt(r);sight.position.copy(o).addScaledVector(a,3+FROG.spit/2);sight.lookAt(o.x+a.x*80,o.y+a.y*80,o.z+a.z*80);sight.scale.set(1,1,FROG.spit);
 cam.fov=AIM.fov;cam.position.copy(o).addScaledVector(a,-4.5);cam.position.y+=2.4;cam.lookAt(o.x+a.x*14,o.y+a.y*14,o.z+a.z*14);return true}
// ---- парирование: жёлтый блик — «Парри», красный — только рывок ----
let pslow=0;

function dodgeStep(r,I,dt){if(chars[r.idx]===4){r.dg=0;return}r.dg-=dt;r.dgc-=dt;const press=I.o&&!r.oh;r.oh=!!I.o;
 if(press&&r.dgc<=0&&r.stun<=0&&r.dash<=0&&!r.aim&&!(r.beam>0)){let[x,z]=camRot(I.r-I.l+(I.ax||0),I.d-I.u+(I.ay||0)),l=Math.hypot(x,z);if(l<.1){const f=fwd(r);x=-f.x;z=-f.z;l=1}
  r.ox=x/l;r.oz=z/l;r.dg=DODGE.t;r.dgc=DODGE.cd;dust(r.pos.x,r.pos.y,r.pos.z,10,false);emit('dash',{p:r.idx})}
 if(r.dg>0){const cl=v=>Math.max(-58,Math.min(58,v)),nx=cl(r.pos.x+r.ox*DODGE.speed*dt);if(!blocked(nx,r.pos.z,r.pos.y,r.s))r.pos.x=nx;const nz=cl(r.pos.z+r.oz*DODGE.speed*dt);if(!blocked(r.pos.x,nz,r.pos.y,r.s))r.pos.z=nz}}
function say(t){note.textContent=t;note.style.display='block';H.msg=1}
function parryStep(r,I,dt){if(pvp()||chars[r.idx]===4){r.pw=r.ctr=0;return}r.pw-=dt;r.pcd-=dt;r.ctr-=dt;r.pg-=dt;const press=I.p&&!r.ph0;r.ph0=!!I.p;
 if(r.score>=r.pm){r.pn=Math.min(PAR.max,r.pn+PAR.add*(Math.floor((r.score-r.pm)/PAR.every)+1));r.pm=(Math.floor(r.score/PAR.every)+1)*PAR.every}
 if(press&&r.pn>0&&r.pcd<=0&&r.stun<=0&&!r.aim){r.pw=PAR.win;r.pcd=PAR.cd;const f=fwd(r);flash(r.pos.x+f.x*2,r.pos.y+3*r.s,r.pos.z+f.z*2,.8,0xbfe9ff,.15)}
 if(r.ctr>0&&I.h&&!r.hold&&r.stun<=0&&r.dash<=0)counter(r)}
function parrySuccess(r,x,y,z){r.pn--;r.pw=r.pcd=0;r.pg=.5;r.ctr=PAR.ctr;r.yaw=Math.atan2(x-r.pos.x,z-r.pos.z);r.score+=PAR.score;pslow=PAR.slow;shake+=.8;
 flash(x,y,z,3.5,0xfff2a0,.3);dbr(x,y,z,0xffd34a,14);say('ПАРИРОВАНИЕ! Жми «Удар»');emit('parry',{p:r.idx})}
function counter(r){r.ctr=0;if(!H.on||H.dead)return;
 const dx=H.pos.x-r.pos.x,dz=H.pos.z-r.pos.z,l=Math.hypot(dx,dz)||1,nx=H.pos.x-dx/l*3,nz=H.pos.z-dz/l*3;
 r.yaw=Math.atan2(dx,dz);if(l>3&&!blocked(nx,nz,r.pos.y,r.s)){dust(r.pos.x,r.pos.y,r.pos.z,20,true);r.pos.x=nx;r.pos.z=nz}
 H.inv=0;hitHero(H.pos.x,H.pos.y+3,H.pos.z,3,PAR.dmg/(HERO.per*2),r);flash(H.pos.x,H.pos.y+3,H.pos.z,3,0xffd34a,.3);shake+=.6;r.at=.37;r.hit=1;r.hh=1;r.cmb=r.que=0;r.hold=true;say('КОНТРАТАКА!')}
function heroStrike(r,dx,dz,d,dmg){if(d>=HERO.reach+.5||Math.abs(r.pos.y-H.pos.y)>=4)return;
 if(r.dash>0||r.dg>0){if(H.red){pslow=.5;say('ИДЕАЛЬНОЕ УКЛОНЕНИЕ!')}return}
 if(!H.red&&r.pw>0){H.stun=H.open=2;H.pos.x-=dx/d*1.5;H.pos.z-=dz/d*1.5;parrySuccess(r,H.pos.x,H.pos.y+4,H.pos.z);return}
 if(r.inv<=0&&r.pg<=0){r.stun=.3;hurt(r,dx/d*20,dz/d*20,3.8,dmg)}}
// ---- огненное дыхание Буяна: тратит ярость ----
// drain — доля ярости в секунду, min — сколько нужно для начала

const FN=80,flame=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial(),FN),fireP=[],fireV=new T.Vector3();flame.frustumCulled=false;S.add(flame);
for(let i=0;i<FN;i++){fireP.push({p:new T.Vector3(),v:new T.Vector3(),t:0});flame.setColorAt(i,tc.set(0xff7a22))}
let fireN=0,fireT=0,fireS=0;
const rageRaw=r=>r.score/RG.score+(r.max-Math.max(0,r.hp))/RG.dmg;
const rageLeft=r=>Math.max(0,Math.min(1,rageRaw(r)-(r.spent||0)));
function flameStep(r,I,dt){
 r.fire=chars[r.idx]===2&&!over&&!r.dead&&r.stun<=0&&!r.leap&&r.dash<=0&&I.f&&rageLeft(r)>(r.fire?0:FIRE.min);
 if(r.fire){r.spent=Math.max(r.spent,rageRaw(r)-1)+FIRE.drain*dt;const f=fwd(r);r.P.g.updateMatrixWorld(true);const m=r.P.head.localToWorld(fireV.set(0,-.4,1));
  for(let k=0;k<3;k++){const q=fireP[fireN++%FN];q.t=.45;q.p.copy(m);q.v.set(f.x*24+(rnd()-.5)*7,(1.2-m.y)*2+(rnd()-.5)*5,f.z*24+(rnd()-.5)*7)}
  fireS-=dt;if(fireS<=0){fireS=.22;emit('fire',{p:r.idx})}
  fireT-=dt;if(fireT<=0){fireT=FIRE.tick;const s0=r.score;
   for(let d=1.5;d<=FIRE.len;d+=1.6){const x=m.x+f.x*d,y=m.y+(1.2-m.y)*d/FIRE.len,z=m.z+f.z*d,R=.7+d*.12;tmp.set(x,y,z);smash(tmp,R,r,f.x,f.z,1);bossHit(tmp,R,r);crush(x,z,R,r);hitDef(x,y,z,R,1,r)}
   r.spent+=(r.score-s0)/RG.score}} // разрушения от огня не возвращают ярость
 for(let i=0;i<FN;i++){const q=fireP[i];let s=0;if(q.t>0){q.t-=dt;q.p.addScaledVector(q.v,dt);const u=Math.max(0,q.t/.45);s=.3+(1-u)*1.1;if(q.t<.08)s*=.5;flame.setColorAt(i,tc.setRGB(1,.15+u*.75,u*u*.3))}
  dummy.position.copy(q.p);dummy.rotation.set(q.t*9,q.t*7,0);dummy.scale.setScalar(s);dummy.updateMatrix();flame.setMatrixAt(i,dummy.matrix)}
 flame.instanceMatrix.needsUpdate=flame.instanceColor.needsUpdate=true}
