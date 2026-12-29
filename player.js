// ---- хвост и булава: бьют там, где реально пролетают во время взмаха ----
const CLUB={r:2.2},TAILR=1.8;
function clubStep(r){if(over||chars[r.idx]!==1||!(r.at>.3&&r.at<.75)){r.cp=null;return}
 r.P.g.updateMatrixWorld(true);const f=fwd(r),T5=r.P.tail;
 // по точке на каждый из пяти сегментов и одна на булаву
 const pts=T5.map(s=>s.localToWorld(new T.Vector3(0,0,-.5)));pts.push(T5[4].localToWorld(new T.Vector3(0,0,-1.3)));
 pts.forEach((c,k)=>{const R=k<5?TAILR:CLUB.r,p=r.cp?r.cp[k]:c,n=Math.max(1,Math.ceil(c.distanceTo(p)/1.5));
  for(let i=1;i<=n;i++){tmp.copy(p).lerp(c,i/n);smash(tmp,R,r,f.x,f.z,2);crush(tmp.x,tmp.z,R,r);hitDef(tmp.x,tmp.y,tmp.z,R,6,r,true);
  }});
 r.cp=pts}
function waveStep(r,dt){const m=waves[r.idx];if(!(r.wave>0)){m.visible=false;return}r.wave-=dt;const u=1-Math.max(0,r.wave)/.5;m.visible=true;m.position.set(r.pos.x,r.pos.y+.5,r.pos.z);const k=2+u*6;m.scale.set(k,k,1+2*(1-u));m.material.opacity=1-u}
const CH=1.5,BEAM_CD=10,BEAMW=1.2,orbs=[0].map(()=>{const m=new T.Mesh(new T.SphereGeometry(1,10,8),new T.MeshBasicMaterial({color:0xe07bff,transparent:true,opacity:.85}));m.visible=false;S.add(m);return m});
const chars=[0],beamA=new T.Vector3(),beamB=new T.Vector3();
function beamStep(r,dt){waveStep(r,dt);const on=!over&&r.beam>CH,orb=orbs[r.idx];orb.visible=!over&&r.beam>0&&r.beam<=CH;for(const m of beams[r.idx])m.visible=on;if(over||!(r.beam>0))return;
 if(r.stun>0){r.beam=0;return}const f=fwd(r);r.P.g.updateMatrixWorld(true);r.P.head.localToWorld(beamA.set(0,-.1,1.1));
 if(!on){const u=Math.min(1,r.beam/CH);orb.position.copy(beamA);orb.scale.setScalar(.15+u*.85+Math.sin(r.beam*(10+u*30))*.08*u);shake=Math.max(shake,u*.25);
  if(rnd()<.2+u*.6){const a=rnd()*6.283,d=2.5-u;flash(beamA.x+Math.cos(a)*d,beamA.y+(rnd()-.5)*2,beamA.z+Math.sin(a)*d,.25+u*.2,0xb45cff,.18)}return}
 beamB.set(r.pos.x+f.x*24,r.pos.y+1.5,r.pos.z+f.z*24);
 for(const m of beams[r.idx]){m.position.copy(beamA).lerp(beamB,.5);m.lookAt(beamB);const w=(.85+rnd()*.3)*BEAMW;m.scale.set(w,w,beamA.distanceTo(beamB))}
 r.tick-=dt;if(r.tick>0)return;r.tick=.1;shake+=.12;
 for(let d=.08;d<=1;d+=.09){tmp.copy(beamA).lerp(beamB,d);smash(tmp,1.7*BEAMW,r,f.x,f.z,1);bossHit(tmp,BEAMW,r);hitDef(tmp.x,tmp.y,tmp.z,BEAMW,1,r);if(d>.55)crush(tmp.x,tmp.z,1.5*BEAMW,r)}
 flash(beamB.x,beamB.y,beamB.z,1.8,0xd34cff,.2);shake=Math.min(shake,.7);
}
const robots=[{idx:0,P:mkRobot(0x3b7dd8,0xe8eef7,false),pos:new T.Vector3(),vy:0,yaw:Math.PI,phase:0,dash:0,dcd:0,at:-1,hit:0,score:0,hp:500,stun:0,kx:0,kz:0,dx:0,dz:1,mv:0}];
const shTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,6,32,32,32);g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const shadows=robots.map(()=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:shTex,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;S.add(m);return m});
function updShadows(){robots.forEach((r,i)=>{const m=shadows[i];m.visible=true;const y=Math.max(.15,floorAt(r.pos.x,r.pos.z,r.pos.y,.8*r.s)),k=Math.max(.4,1-(r.pos.y-y)*.06),d=4.6*(r.s||1)*k;m.position.set(r.pos.x,y+.03,r.pos.z);m.scale.set(d,d,1);m.material.opacity=k})}
robots.forEach((r,i)=>r.models=[r.P,mkKaiju(0x2f7d6d,0xd9c78f),mkBrute(),mkFrog(),mkMech05(),mkShark()]);
robots.forEach(r=>r.models.forEach((m,i)=>{texture(m,i);bake(m.g)}));
const inp=[{l:0,r:0,u:0,d:0,s:0,h:0,b:0,f:0,p:0,o:0}];
let paused=true,camMode=0,camYaw=0,camPitch=0,shake=0,tleft=300,over=false,tsup=0,T0=0;
// ввод «вверх/вправо» считается от того, куда смотрит камера
const camRot=(x,z)=>{const s=Math.sin(camYaw),c=Math.cos(camYaw);return[x*c+z*s,z*c-x*s]};
const la=(a,b,t)=>a+(((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI)*t;
// полуширина тела: у Меха 05 по размеру модели
const halfW=s=>s===M05.size?M05.half:.8*s;
function blocked(x,z,y,s=1){const w=halfW(s),n=Math.max(1,Math.ceil(2*w/.95)),m=Math.max(2,Math.ceil(3.6*s/.95));
 for(let i=0;i<=n;i++)for(let k=0;k<=n;k++)for(let j=0;j<=m;j++)if(solidAt(x+(2*i/n-1)*w,y+(.6+3.6*j/m)*s,z+(2*k/n-1)*w))return true;return false}
// выталкивает из стены в ближайшее свободное место; false, если рядом его нет
function pushOut(r){if(!blocked(r.pos.x,r.pos.z,r.pos.y,r.s))return true;
 for(let d=.2;d<=2.4;d+=.2)for(let i=0;i<16;i++){const a=i*Math.PI/8,x=r.pos.x+Math.cos(a)*d,z=r.pos.z+Math.sin(a)*d;
  if(Math.abs(x)<=58&&Math.abs(z)<=58&&!blocked(x,z,r.pos.y,r.s)){r.pos.x=x;r.pos.z=z;return true}}
 return false}
const fwd=r=>({x:Math.sin(r.yaw),z:Math.cos(r.yaw)}),tmp=new T.Vector3();
// перешагивание: крупные берут уступ в 2 кубика, маленький Буян в 1

function stepUp(r,x,z){if(!r.gr)return false;const max=r.s<.8?STEP.small:STEP.big,base=Math.max(0,Math.floor(r.pos.y-.1+1e-3));
 for(let k=1;k<=max;k++){const top=.1+base+k;if(!blocked(x,z,top,r.s)){r.sy-=top-r.pos.y;r.pos.y=top;r.vy=0;return true}}return false}
// ---- баланс хвоста: пауза после взмаха и один урон Защитнику за взмах ----

// Метеор Буяна: rage — прибавка к радиусу и урону на полной ярости

function stepRobot(r,I,dt){if(over)return;grow(r,dt);const kj=chars[r.idx]===1,br=chars[r.idx]===2,fr=chars[r.idx]===3;if(r.hs>0){r.hs-=dt;return}
 let mx=r.aim?0:I.r-I.l+(I.ax||0),mz=r.aim?0:I.d-I.u+(I.ay||0);[mx,mz]=camRot(mx,mz);const len=Math.hypot(mx,mz),mag=Math.min(1,len)||1;if(len){mx/=len;mz/=len}
 if(r.stun>0){r.stun-=dt;mx=mz=0}
 if(chars[r.idx]===0)fistInput(r,I,dt);
 if(br){r.lcd-=dt;if(I.b&&!(r.lcd>0)&&!r.leap&&r.gr&&r.stun<=0&&r.dash<=0){r.leap=1;r.lcd=METEOR.cd;r.vy=METEOR.up;r.gr=false;r.jc=2;shake+=.4;dust(r.pos.x,r.pos.y,r.pos.z,20,true);emit('jump',{p:r.idx})}}
 if(r.aim)I=Object.assign({},I,{s:0,h:0});
 if(kj){if(r.beam>CH)r.bcd=BEAM_CD;else r.bcd-=dt;if(!I.b)r.lock=0;if(r.beam>0){if(I.b&&r.en>0&&r.stun<=0){r.beam+=dt;if(r.beam>CH){r.en-=dt/5;if(r.en<=0){r.en=0;r.lock=1}}}else r.beam=0}
  else{r.en=Math.min(1,r.en+dt/5);if(I.b&&!r.lock&&!(r.bcd>0)&&r.en>=.25&&r.at<0&&r.dash<=0&&r.stun<=0){r.beam=1e-3;r.tick=0;emit('beam',{p:r.idx})}}}
 if(I.s&&!(r.beam>0)&&(r.dcd<=0||r.rcv&&!(r.ccd>0))&&r.dash<=0&&chars[r.idx]!==5&&chars[r.idx]!==4&&r.stun<=0){r.dash=chars[r.idx]===4?MECH.dash.t:W.dashT;r.dcd=W.dashCd;const f=fwd(r);r.dx=len?mx:f.x;r.dz=len?mz:f.z;shake+=.3;emit('dash',{p:r.idx})}
 r.dcd-=dt;const press=I.h&&!r.hold;r.hold=!!I.h;if(press&&r.at>=0&&!kj)r.que=1;if(r.stun>0)r.que=0;r.idle=r.at<0?r.idle+dt:0;
 r.tcd-=dt;if(fr&&r.mouth){r.que=0;if(press&&r.mouth.chew<=0&&!r.aim){r.mouth=null;r.gulped=1;emit('gulp',{p:r.idx})}}
 if(!I.h)r.gulped=0;if((I.h||r.que)&&!(fr&&(r.mouth||r.gulped||r.tg))&&!((kj||fr||chars[r.idx]===4)&&r.tcd>0)&&!(r.beam>0)&&chars[r.idx]!==5&&chars[r.idx]!==4&&r.at<0&&r.stun<=0&&!over){r.cmb=r.idle<COMBO_GAP?(r.cmb+1)%3:0;r.que=0;r.at=0;r.hh=0;r.hit=0;if(kj)r.sqv=-4}
 let sp_=W.run*r.rm*mag,dx=mx,dz=mz;if(r.dash>0){r.dash-=dt;r.brk=.35;sp_=chars[r.idx]===4?MECH.dash.speed*(1-.6*r.dash/MECH.dash.t):W.dash*(br?(1+r.rm)/2:1);dx=r.dx;dz=r.dz;tmp.set(r.pos.x+dx*1.4*r.s,r.pos.y+2*r.s,r.pos.z+dz*1.4*r.s);if(smash(tmp,2*r.s,r,dx,dz,1))bump(r,dx,dz);hitDef(tmp.x,tmp.y,tmp.z,2,3,r)}
 if(r.at>=0&&r.dash<=0)sp_*=kj?.12:.45;if(r.beam>0)sp_=0;if(r.fire)sp_*=.4;if(r.rec>0){r.rec-=dt;sp_*=.45}
 if(r.lunge){const f=fwd(r);dx=f.x;dz=f.z;sp_=r.lunge}r.mv=len||r.dash>0||r.lunge?1:0;if(r.mv)r.yaw=la(r.yaw,Math.atan2(dx,dz),Math.min(1,(r.beam>0?3:chars[r.idx]===5?SHARK.turn:W.turn)*dt));
 if(fr){if(!r.gr)r.hop=.12;else if(r.dash<=0){r.hop-=dt;if(r.mv&&r.hop<=0&&r.at<0){r.vy=FROG.hop;r.gr=false;r.jc=1;emit('hop',{})}}}
 if(fr&&r.dash<=0)sp_*=r.gr?.1:FROG.air;const tvx=r.mv?dx*sp_:0,tvz=r.mv?dz*sp_:0,ac=Math.min(1,(r.dash>0||fr||r.lunge?W.dashAcc:r.brk>0?W.brake:r.mv?W.acc:W.coast)*dt);if(r.dash<=0&&r.brk>0)r.brk-=dt;r.vx=(r.vx||0)+(tvx-(r.vx||0))*ac;r.vz=(r.vz||0)+(tvz-(r.vz||0))*ac;if(r.leap){const f=fwd(r);r.vx=f.x*METEOR.speed;r.vz=f.z*METEOR.speed;tmp.set(r.pos.x+f.x*1.4*r.s,r.pos.y+2*r.s,r.pos.z+f.z*1.4*r.s);smash(tmp,2*r.s,r,f.x,f.z,1)}r.sv=Math.hypot(r.vx,r.vz);const ox=r.vx*dt+r.kx*dt,oz=r.vz*dt+r.kz*dt;r.kx*=Math.max(0,1-6*dt);r.kz*=Math.max(0,1-6*dt);
 r.dnt-=dt;const hvx=r.vx,hvz=r.vz;let wl=0;const stuck=(chars[r.idx]===2||chars[r.idx]===4)&&blocked(r.pos.x,r.pos.z,r.pos.y,r.s);const nx=r.pos.x+ox;if(r.dash>0||r.leap||stuck||!blocked(nx,r.pos.z,r.pos.y,r.s))r.pos.x=nx;else if(stepUp(r,nx,r.pos.z))r.pos.x=nx;else{wl=1;r.vx=0}const nz=r.pos.z+oz;if(r.dash>0||r.leap||stuck||!blocked(r.pos.x,nz,r.pos.y,r.s))r.pos.z=nz;else if(stepUp(r,r.pos.x,nz))r.pos.z=nz;else{wl=1;r.vz=0}
 if(wl&&Math.hypot(hvx,hvz)>4)bump(r,hvx,hvz);
 r.pos.x=Math.max(-58,Math.min(58,r.pos.x));r.pos.z=Math.max(-58,Math.min(58,r.pos.z));
 const jp=I.j&&!r.jh;r.jh=!!I.j;if(jp&&r.gr&&!fr&&!r.leap&&r.dash<=0&&r.stun<=0){r.vy=chars[r.idx]===4?JUMP.mech:JUMP.v;r.gr=false;r.jc=1;dust(r.pos.x,r.pos.y,r.pos.z,10,true);emit('jump',{p:r.idx})}
 r.vy-=34*dt;const py0=r.pos.y;r.pos.y+=r.vy*dt;const fl=floorAt(r.pos.x,r.pos.z,py0,halfW(r.s));r.sy*=Math.exp(-12*dt);if(r.pos.y<=fl&&r.vy<=0){if(r.leap){r.leap=0;const R=METEOR.r+METEOR.rage*r.sz;crush(r.pos.x,r.pos.z,R,r);hitDef(r.pos.x,fl+1,r.pos.z,R,METEOR.dmg+METEOR.rage*r.sz,r);tmp.set(r.pos.x,fl+1,r.pos.z);smash(tmp,R,r,0,0,2);dust(r.pos.x,fl,r.pos.z,40,true);flash(r.pos.x,fl+1,r.pos.z,R*.6,0xff5522,.4);r.wave=.5;shake+=1.2;emit('land',{p:r.idx})}if(!r.gr&&r.vy<-3){r.land=-r.vy;if(chars[r.idx]===4&&r.jc)mechSlam(r);if(r.land>14&&chars[r.idx]!==4){emit('land',{p:r.idx});const R0=(3+Math.min(2,(r.land-14)*.2))*r.s;shake+=.45+(R0-3)*.25;kick(r,0,-18-R0*2,0);if(!br||r.s*RG.model>4.5){r.vx*=.3;r.vz*=.3;r.rec=.25}
  crush(r.pos.x,r.pos.z,R0,r);hitDef(r.pos.x,fl+.5,r.pos.z,R0,3,r);tmp.set(r.pos.x,fl+.3,r.pos.z);smash(tmp,R0*.8,r,0,0,2);dust(r.pos.x,fl,r.pos.z,22,true)}else dust(r.pos.x,fl,r.pos.z,4)}r.pos.y=fl;r.vy=0;r.jc=0;r.gr=true}else r.gr=false;
 if(r.at>=0){r.at+=dt*(kj?.72:br?W.punch*r.rm:W.punch);if(!r.hit&&r.at>=W.hitAt){r.hit=1;r.at=W.hitAt;if(fr){frogBite(r)}else{const f=fwd(r),tail=kj,off=tail?0:2.4*r.s,PR=chars[r.idx]===4?MECH.punch.r:br?1.6+1.9*r.sz:r.fs?1.8:2.9;tmp.set(r.pos.x+f.x*off,r.pos.y+(tail?1.5:2.2*r.s),r.pos.z+f.z*off);let n=smash(tmp,tail?TAIL.r:PR,r,f.x,f.z,2);crush(tmp.x,tmp.z,tail?TAIL.r:PR,r);n+=hitDef(tmp.x,tmp.y,tmp.z,tail?TAIL.r:PR,tail?6:3,r,tail);shake+=.3;if(tail){shake+=.8;r.wave=.5;dust(r.pos.x,r.pos.y,r.pos.z,30,true);dbr(r.pos.x,r.pos.y+.4,r.pos.z,0x6f6a62,16);kick(r,0,-24,0)}emit('punch',{p:r.idx});
   if(n){r.hs=tail?.14:chars[r.idx]===4?MECH.punch.stop:W.stop;r.hsn=1;r.kx-=f.x*5;r.kz-=f.z*5;r.vx*=.2;r.vz*=.2;shake+=.35;kick(r,f.x*18,-6,f.z*18)}}}
  if(r.at>(kj?1:W.punchEnd)){r.at=-1;if(kj)r.tcd=TAIL.cd;if(chars[r.idx]===4)r.tcd=MECH.punch.cd;if(fr)r.tcd=FROG.pause}}}
function floorAt(x,z,y,w=.5){let best=0;const k=w>1.6?Math.ceil(w):1,off=Array.from({length:2*k+1},(_,i)=>(i-k)*w/k);for(const s of sp){if(!s.alive)continue;
 for(const ox of off)for(const oz of off){const lx=Math.floor(x+ox-s.x0),lz=Math.floor(z+oz-s.z0);if(lx<0||lz<0||lx>=s.nx||lz>=s.nz)continue;
  for(let ly=s.ny-1;ly>=0;ly--){const top=.1+ly+1;if(top>y+.6)continue;if(hp[s.base+(ly*s.nz+lz)*s.nx+lx]>0){if(top>best)best=top;break}}}}return best}
function soft(r,dt,t){const P=r.P;if(!r.sm)r.sm=new Map();const run=chars[r.idx]!==3&&r.gr&&(r.sv||0)>2&&r.at<0&&r.dash<=0,sw=Math.sin(r.phase);
 if(run&&!r.gait){P.torso.rotation.y+=sw*.22;P.ar[0].rotation.x*=1.35;P.ar[1].rotation.x*=1.35;if(!P.ft){P.th[0].rotation.x*=1.25;P.th[1].rotation.x*=1.25}P.el[0].rotation.x=P.el[1].rotation.x=-.9}
 if(r.land){r.sqv=-r.land*.55;r.land=0}
 r.sqv=(r.sqv||0)+(-90*(r.sq||0)-17*(r.sqv||0))*dt;r.sq=Math.max(-.55,Math.min(.15,(r.sq||0)+r.sqv*dt));
 const bend=Math.max(0,-r.sq)*1.6;for(let i=0;i<2;i++){const n=P.ft?.5:1;P.th[i].rotation.x-=bend*n;P.sh[i].rotation.x+=bend*2*n;if(P.ft)P.ft[i].rotation.x-=bend*n}P.body.rotation.x+=bend*.25;
 const J=[...P.th,...P.sh,...(P.ft||[]),...P.ar,...P.el,P.torso,P.body],k=1-Math.exp(-16*dt),kf=1-Math.exp(-45*dt);
 for(const o of J){let s=r.sm.get(o);if(!s){s={x:o.rotation.x,y:o.rotation.y};r.sm.set(o,s)}
  const f=r.gait&&(P.th.includes(o)||P.sh.includes(o))?kf:r.at>=0&&(o===P.ar[0]||o===P.el[0]||o===P.ar[1]||o===P.el[1]||o===P.torso||o===P.body)?kf:k;s.x+=(o.rotation.x-s.x)*f;s.y+=(o.rotation.y-s.y)*f;o.rotation.x=s.x;o.rotation.y=s.y}
 P.body.rotation.z=run?sw*.07:0;P.torso.rotation.z=run?-sw*.05:0;
 P.ar[0].rotation.z=-.15-Math.sin(t*2)*.02-(run?.1:0);P.ar[1].rotation.z=.15+Math.sin(t*2+1)*.02+(run?.1:0);
 const dy=la(0,r.yaw-(r.pyaw==null?r.yaw:r.pyaw),1);r.pyaw=r.yaw;r.hy=(r.hy||0)+(-dy/Math.max(dt,.001)*.06-(r.hy||0))*k;P.head.rotation.y=Math.max(-.5,Math.min(.5,r.hy));
 P.body.position.y=r.sq+(r.gait?-r.drop:run?(1-Math.abs(sw))*.2:0);
 const st=r.gr?0:Math.min(.05,Math.abs(r.vy)*.003),sx=1/Math.sqrt(1+st);P.g.scale.set(sx,1+st,sx)}
const COMBO_GAP=.8;
function comboPose(r){const P=r.P,u=r.at,e=v=>v*v*(3-2*v),w=e(Math.min(1,u/.3)),s=e(Math.max(0,Math.min(1,(u-.37)/.08))),back=e(Math.max(0,Math.min(1,(u-.55)/.3)));
 // поза: замах (w) → удар (s) → возврат (back)
 const mix=(wind,hit)=>(wind*w*(1-s)+hit*s)*(1-back);
 if(r.cmb===1){ // боковой хук левой с разворотом корпуса
  P.torso.rotation.y=mix(-.9,1.1);P.ar[0].rotation.x=mix(.9,-1.65);P.el[0].rotation.x=mix(-1.5,-.9);P.ar[1].rotation.x=mix(-.9,.7);P.el[1].rotation.x=-.9;
  P.body.rotation.x=mix(-.08,.2)}
 else{ // финал: замах двумя руками и удар о землю с приседом
  for(let i=0;i<2;i++){P.ar[i].rotation.x=mix(-3.0,-.75);P.el[i].rotation.x=mix(-.8,-.1);P.th[i].rotation.x=mix(.15,-.75);P.sh[i].rotation.x=mix(.1,1.2)}
  P.body.rotation.x=mix(-.3,.6);P.torso.position.y=2.75+mix(.25,-.35)}}
// L: длина ноги; amp: размах шага растёт со скоростью
const L=2.2,stride=r=>.35+.45*Math.min(1,(r.sv||0)/W.run);
function gait(r){const P=r.P,A=stride(r),m=Math.min(1,(r.sv||0)/2),amp=Math.min(1,(r.sv||0)/W.run);
 for(let i=0;i<2;i++){const ph=r.phase+i*Math.PI,th=Math.sin(ph)*A*m;
  // колено сгибается только когда нога идёт вперёд, опорная почти прямая
  P.th[i].rotation.x=th;P.sh[i].rotation.x=.08+Math.max(0,-Math.cos(ph))*(.6+.7*amp)*m;
  P.ar[i].rotation.x=-th*.85;P.el[i].rotation.x=-.3-.5*amp}
 P.torso.rotation.y=Math.sin(r.phase)*.12*m;P.body.rotation.x=.03+.1*amp;
 r.drop=L*(1-Math.cos(Math.sin(r.phase)*A*m))*.9}
function anim(r,t,dt){const biped=chars[r.idx]<2,P=r.P,a=!r.gr?0:Math.sin(r.phase)*Math.min(1,(r.sv||0)/7);r.phase+=(biped&&r.dash<=0?(r.gr?(r.sv||0)*6.283/(4*L*Math.sin(stride(r))*(r.s||1)):0):P.walk?(r.gr?(r.sv||0)*6.283/M05.cycle:0):(r.dash>0?16:Math.min(11,r.sv||0))/Math.min(1,r.s))*dt;
 const stp=Math.floor((r.phase-Math.PI/2)/Math.PI);if(stp!==r.stp){if(chars[r.idx]!==3&&r.gr&&(r.sv||0)>2&&r.dash<=0&&r.at<0){shake+=.06;r.cnt=(r.cnt||0)+1;const sd=stp%2?.6:-.6;if(r.cnt%3==0)dust(r.pos.x+Math.cos(r.yaw)*sd,r.pos.y,r.pos.z-Math.sin(r.yaw)*sd,3);emit('step',{p:r.idx})}r.stp=stp}
 P.g.position.copy(r.pos);P.g.rotation.y=r.yaw;
 if(P.ft)mechLegs(P,r.phase,r.gr?Math.min(1,(r.sv||0)/5):0,!r.gr);else{P.th[0].rotation.x=a*.8;P.th[1].rotation.x=-a*.8;P.sh[0].rotation.x=Math.max(0,a)*.9;P.sh[1].rotation.x=Math.max(0,-a)*.9}
 P.ar[0].rotation.x=-a*.7;P.ar[1].rotation.x=a*.7;P.el[0].rotation.x=P.el[1].rotation.x=-.3;P.torso.rotation.y=0;P.body.rotation.x=r.mv&&r.dash<=0?.14:0;P.torso.position.y=2.75+Math.sin(t*3)*.03;
 r.gait=biped&&r.gr&&r.dash<=0&&r.at<0&&r.stun<=0&&!(r.beam>0)&&(r.sv||0)>.3;if(r.gait)gait(r);
 if(!r.gr){if(!P.ft){P.th[0].rotation.x=P.th[1].rotation.x=-.6;P.sh[0].rotation.x=P.sh[1].rotation.x=.8}P.ar[0].rotation.x=P.ar[1].rotation.x=-.6}
 if(r.dash>0){P.body.rotation.x=.55;P.ar[0].rotation.x=P.ar[1].rotation.x=1.3}
 if(r.stun>0)P.body.rotation.x=-.35;
if(P.tail){const u=r.at,c=Math.max(0,Math.min(1,(u-.3)/.36)),spin=u<0?0:u<.3?-1.1*Math.sin(u/.3*1.571):-1.1+(6.283+1.1)*c*c*(3-2*c),sw=u>.3&&u<.75;P.g.rotation.y+=spin;
  P.tail.forEach((t,i)=>{t.rotation.y=sw?.06:u>=0&&u<=.3?-.3:Math.sin(T0*2.5-i*.7)*.14;t.rotation.x=sw?(i?0:-.12):0;t.scale.setScalar(!i&&sw?1.25:1)});
  if(u>=0){P.body.rotation.x=u<.3?.3:sw?.38:.15;P.torso.rotation.y=u<.3?-.5:sw?.45:0;P.ar[0].rotation.x=P.ar[1].rotation.x=sw?.9:-.5;
   if(sw){const a=r.yaw+spin+Math.PI;dust(r.pos.x+Math.sin(a)*4.5,r.pos.y,r.pos.z+Math.cos(a)*4.5,2)}}
  let hx=0,tx=0;if(r.beam>0){const u=Math.min(1,r.beam/.8),d=Math.max(0,Math.min(1,(r.beam-CH+.2)/.2));hx=-1.05*u*(1-d)+.08*d;tx=-.35*u*(1-d)+.18*d;
   P.body.rotation.x=.1*d;P.ar[0].rotation.x=P.ar[1].rotation.x=.7*u;P.tail.forEach(t=>t.rotation.x=.07*u*(1-d));if(r.beam<CH)P.head.position.x=(rnd()-.5)*.1*r.beam/CH;else P.head.position.x=0}else P.head.position.x=0;
  P.head.rotation.x=hx;P.torso.rotation.x=tx}
 else if(r.at>=0&&r.cmb&&!P.ft)comboPose(r);
 else if(r.at>=0){const u=r.at,e=v=>v*v*(3-2*v);let th,tw;if(u<.3){const k=e(u/.3);th=2.8*k;tw=.6*k}else if(u<.37){th=2.95;tw=.68;P.body.rotation.x=-.14}else if(u<.47){const k=Math.min(1,(u-.37)/.08);th=2.95-4.55*k;tw=.68-1.18*k;P.body.rotation.x=.28*k}else{const k=1-e(Math.min(1,(u-.47)/.33));th=-1.6*k;tw=-.5*k;P.body.rotation.x=.28*k}
  P.torso.rotation.y=tw;P.ar[1].rotation.x=th;P.el[1].rotation.x=u>.37&&u<.56?-.2:-.7}}
// ---- смерть и конец забега ----
function halt(){for(const q of robots){q.vx=q.vz=q.sv=q.kx=q.kz=q.dash=q.mv=q.hs=q.stun=0}}
function die(r){if(over)return;over=true;r.hp=0;r.dead=1e-3;r.boomT=0;r.fell=0;r.at=-1;r.inv=0;r.P.g.visible=true;r.P.g.scale.set(1,1,1);
 halt();shake+=.9;if(pvp())rel({ev:'ko'});emit('death',{p:r.idx})}
// после конца забега: выживший доигрывает удар и опускается на землю
function settle(r,dt){if(r.hs>0)r.hs-=dt;if(r.at>=0){r.at+=dt*W.punch;if(r.at>W.punchEnd)r.at=-1}
 r.vy-=34*dt;const fl=floorAt(r.pos.x,r.pos.z,r.pos.y,.8*r.s);r.pos.y+=r.vy*dt;if(r.pos.y<=fl){if(r.vy<-3)r.land=-r.vy;r.pos.y=fl;r.vy=0;r.gr=true}else r.gr=false}
// 0–0.7 с шатается, 0.7–1.4 подламываются колени, 1.4–2.1 падает лицом вниз
function dieAnim(r,dt){const P=r.P,g=P.g,t=r.dead+=dt,c=v=>Math.max(0,Math.min(1,v));
 r.vy-=34*dt;const fl=floorAt(r.pos.x,r.pos.z,r.pos.y,.8*r.s);r.pos.y=Math.max(fl,r.pos.y+r.vy*dt);if(r.pos.y<=fl)r.vy=0;
 const st=1-c((t-.5)/.4),kn=c((t-.7)/.7),fall=c((t-1.4)/.7)**2,w=Math.sin(t*17)*st;
 g.position.set(r.pos.x,r.pos.y+fall*.6*r.s,r.pos.z);g.rotation.order='YXZ';g.rotation.set(fall*1.45,r.yaw,0);
 P.body.position.y=-1.1*kn;P.body.rotation.set(-.25*st+.2*kn,0,w*.09);P.torso.rotation.set(kn*.3,w*.25,0);P.head.rotation.set(kn*.5,w*.4,0);
 for(let i=0;i<2;i++){const s=i?1:-1;if(P.ft){P.th[i].rotation.x=LEG.th-.5*kn;P.sh[i].rotation.x=LEG.sh+kn;P.ft[i].rotation.x=LEG.ft-.5*kn}else{P.th[i].rotation.x=-1.1*kn;P.sh[i].rotation.x=2.1*kn}P.ar[i].rotation.set(-.6*st-1.2*fall,0,s*(.3+.4*kn));P.el[i].rotation.x=-.3-.5*kn}
 r.boomT-=dt;if(t<2&&r.boomT<=0){r.boomT=.22;const x=r.pos.x+(rnd()-.5)*2,y=r.pos.y+1+rnd()*3*(1-fall),z=r.pos.z+(rnd()-.5)*2;flash(x,y,z,1+rnd(),rnd()<.5?0xff7a22:0xffee99,.3);dbr(x,y,z,0x333b47,3);shake+=.12}
 if(fall>=1&&!r.fell){r.fell=1;const f=fwd(r),x=r.pos.x+f.x*3,z=r.pos.z+f.z*3;shake+=1.2;kick(r,0,-30,0);dust(x,r.pos.y,z,26,true);flash(x,r.pos.y+1,z,3.5,0xff7a22,.6);crush(x,z,3.5,r);tmp.set(x,r.pos.y+.8,z);smash(tmp,2.8,null,f.x,f.z,2)}
 if(t>3&&$('msg').style.display!=='grid')showEnd(r)}
let endAt=0;
function showEnd(dead,won){endAt=performance.now();const a=robots[0];$('msg').innerHTML=(net.duel&&net.room?(dead?'Поражение':won||a.hp/a.max>net.ofr?'Победа!':a.hp/a.max<net.ofr?'Поражение':'Ничья'):dead?nm[chars[0]]+' уничтожен':'Время вышло')+'<br><small>Очки: '+a.score+(net.duel&&net.room?'<br><span id="mst"></span>':' · нажмите, чтобы сыграть снова')+'</small>'+(net.duel&&net.room?'<button class="tb" id="mch">Персонаж: '+nm[net.pick??chars[0]]+'</button>':'');$('msg').style.display='grid'}
