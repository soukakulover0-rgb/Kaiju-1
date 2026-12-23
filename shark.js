// ==== АКУЛА-МОЛОТ «Молот» (боец №5) ====
const SHARK={wind:.12,lunge:.22,rec:.25,speed:34,rad:2.4,dmg:5,turn:18,stop:.049,cancelCd:1.5,cd:.3,bend:1}; // bend: сила изгиба корпуса, -1 = в другую сторону

function mkShark(){const g=new T.Group(),body=new T.Group();g.add(body);const P={g,body,th:[],sh:[],ar:[],el:[],pw:[],fpw:[],st:[]};
 const A=0x4f7080,A2=0x436272,B=0x33495a,W1=0xe8cfcb,C=0x1f2830,G=(x,y,z,p)=>{const o=new T.Group();o.position.set(x,y,z);p.add(o);return o};
 // лапы из трёх звеньев: бедро/плечо, голень/предплечье, ступня; в суставах — светлые «колени» и «локти»
 for(const[up,low,paw,y,z]of[[P.th,P.sh,P.pw,2.35,-1.6],[P.ar,P.el,P.fpw,2.47,1.35]])for(const q of[-1,1]){const a=G(q*1.65,y,z,body);box(1,1,1.3,A,0,-.15,0,a);box(.8,1.2,.85,A2,0,-.75,0,a);
  const e=G(0,-1.25,0,a);box(.95,.55,.75,W1,0,0,0,e);box(.65,1.1,.65,A,0,-.6,0,e);
  const f=G(0,-1.15,0,e);box(1.05,.32,1.25,B,0,-.15,.3,f);for(const x of[-.33,0,.33])box(.2,.18,.45,C,x,-.2,1.05,f);up.push(a);low.push(e);paw.push(f)}
 P.torso=G(0,2.75,0,body);const h=G(0,-.15,0,P.torso);
 // корпус из трёх секций: перед и зад поворачиваются на шарнирах и дают дугу
 P.front=G(0,0,.4,h);P.rear=G(0,0,-.6,h);const F=G(0,0,-.4,P.front),R=G(0,0,.6,P.rear);
 box(2.36,1.57,1.8,A,0,0,-.1,h);box(1.86,.57,1.8,W1,0,-.9,-.1,h);box(1.56,.53,1.9,B,0,1.05,-.05,h);
 box(2.4,1.6,1.7,A,0,0,1.15,F);box(1.9,.6,1.6,W1,0,-.9,1.1,F);box(2.9,2,1.7,A,0,.25,1.2,F);box(2.2,.9,.5,W1,0,-.55,2.05,F);box(1.6,.55,1,B,0,1.05,.8,F);box(2,.5,1.3,B,0,1.35,1.2,F);
 box(2.4,1.6,1.9,A,0,0,-1.45,R);box(1.9,.6,1.6,W1,0,-.9,-1.3,R);box(2.7,1.7,1.4,A2,0,.05,-1.6,R);box(1.6,.55,1.7,B,0,1.05,-1.45,R);
 [[.8,2,1.65,.1],[.7,1.45,2.35,-.4],[.6,.95,2.95,-.85],[.45,.55,3.4,-1.25]].forEach(([y,d,py,z])=>box(.32,y,d,B,0,py,z,h));
 for(const q of[-1,1]){box(1.3,.2,1,B,q*1.9,-.1,.1,h).rotation.z=-q*.55;for(const z of[1.7,1.35,1])box(.06,.8,.12,C,q*1.47,.2,z,F)}
 // лапы крепятся к своим секциям и двигаются вместе с ними
 P.ar.forEach(a=>{a.position.y-=2.6;F.add(a)});P.th.forEach(a=>{a.position.y-=2.6;R.add(a)});
 P.neck=G(0,.25,2.35,F);P.head=G(0,0,0,P.neck);P.head.rotation.order='YXZ';box(1.9,1.25,1,A,0,0,.3,P.head);box(1.5,.8,1.1,A,0,.05,1.1,P.head);box(4,.5,.95,A,0,.15,1.7,P.head);box(4.05,.14,.97,B,0,.45,1.7,P.head);box(1.4,.25,1.3,W1,0,-.4,1.1,P.head);
 for(const q of[-1,1]){box(.5,.7,1.1,A2,q*2,.15,1.7,P.head);lit(.14,.28,.28,0xff4a30,q*2.27,.2,1.85,P.head)}
 for(let x=-.6;x<=.61;x+=.24)box(.12,.28,.12,0xffffff,x,-.62,1.65,P.head);
 P.jaw=G(0,-.55,.4,P.head);box(1.35,.3,1.35,W1,0,-.3,.55,P.jaw);box(1.1,.08,1.1,0x8a2e38,0,-.12,.55,P.jaw);for(let x=-.55;x<=.56;x+=.22)box(.11,.26,.11,0xffffff,x,-.02,1.17,P.jaw);
 let p=G(0,-.1,-2.4,R);for(let i=0;i<8;i++){const s=G(0,i?-.12:0,i?-.85:0,p),w=1.75-i*.19;box(w,w,1.05,i%2?A2:A,0,0,-.45,s);box(w*.7,.22,.95,W1,0,-w/2,-.45,s);if(i==3)box(.2,.7,.7,B,0,w/2+.25,-.45,s).rotation.x=-.5;P.st.push(s);p=s}
 box(.22,2.3,.85,B,0,1,-1.35,p).rotation.x=-.65;box(.22,1.4,.7,B,0,-.65,-1.15,p).rotation.x=.65;
 S.add(g);return P}

// диагональная походка: лапа в переносе сгибается в колене/локте и отрывается от земли, ступня остаётся плоской
function sharkLegs(P,ph,amp,mode){for(let i=0;i<2;i++)for(const front of[0,1]){const u=ph+((front?1-i:i)*Math.PI),lift=mode?0:Math.max(0,-Math.cos(u))*amp,sw=mode?0:Math.sin(u)*amp*.55,q=i?1:-1;
 let a,b;if(front){a=.5+sw-lift*.25;b=-.9-lift*1.1;if(mode===1){a=.95;b=-1.6}if(mode===2){a=-.9;b=-.25}P.ar[i].rotation.set(a,0,q*.08);P.el[i].rotation.x=b;P.fpw[i].rotation.x=-a-b}
 else{a=-.6+sw-lift*.35;b=1.1+lift*1.1;if(mode===1){a=-1;b=1.8}if(mode===2){a=.55;b=.35}P.th[i].rotation.set(a,0,q*.08);P.sh[i].rotation.x=b;P.pw[i].rotation.x=-a-b}}}

// волна по хвосту: ph — фаза, amp — размах, bend — занос от поворота
function sharkWag(P,ph,amp,bend){P.st.forEach((s,i)=>{s.rotation.y=Math.sin(ph-i*.85)*amp*(.4+i*.16)+bend*(.5+i*.12)})}

function sharkStep(r,I,dt){if(chars[r.idx]!==5||r.hs>0)return;const press=I.h&&!r.sph;r.sph=!!I.h;r.ccd-=dt;
 if(over||r.dead||r.stun>0){r.rt=-1;r.lunge=r.rcv=r.busy=0;return}
 // отмена восстановления рывком
 if(r.rcv&&r.dash>0){r.rt=-1;r.rcv=0;r.ccd=SHARK.cancelCd}
 if(!(r.rt>=0)){if(press&&r.dash<=0&&!(r.tcd>0)){r.rt=0;r.hit=0;r.busy=1}return}
 r.rt+=dt;const a=SHARK.wind,b=a+SHARK.lunge,on=r.rt>=a&&r.rt<b;
 if(on&&!r.lunge)emit('dash',{p:r.idx});r.lunge=on?SHARK.speed:0;r.rcv=r.rt>=b?1:0;r.busy=r.rcv?0:1;
 if(r.rcv)r.rec=Math.max(r.rec||0,.01);
 if(on){const f=fwd(r),fx=f.x,fz=f.z;tmp.set(r.pos.x+fx*3.6,r.pos.y+2.4,r.pos.z+fz*3.6);
  let n=smash(tmp,SHARK.rad,r,fx,fz,2);crush(tmp.x,tmp.z,SHARK.rad,r);if(!r.hit){const h=hitDef(tmp.x,tmp.y,tmp.z,SHARK.rad,SHARK.dmg,r);n+=h;
   if(n){r.hit=1;r.hs=SHARK.stop;r.hsn=1;shake+=.5;kick(r,fx*18,-6,fz*18);emit('punch',{p:r.idx})}}}
 if(r.rt>=b+SHARK.rec){r.rt=-1;r.rcv=0;r.tcd=SHARK.cd}}

function sharkPose(r,dt){if(chars[r.idx]!==5)return;const P=r.P,v=Math.min(1,(r.sv||0)/8);
 const w=la(0,r.yaw-(r.syaw??r.yaw),1)/Math.max(dt,.001);r.syaw=r.yaw;
 r.roll=(r.roll||0)+(Math.max(-.5,Math.min(.5,-w*.11))-(r.roll||0))*Math.min(1,22*dt);
 r.wag=(r.wag||0)+dt*(3+v*11);
 const t=r.rt,wind=t>=0&&t<SHARK.wind,on=r.lunge>0;
 // дуга корпуса: -1…1, плавно догоняет поворот и так же плавно выпрямляется
 r.bend=(r.bend||0)+(Math.max(-1,Math.min(1,w*.25))-(r.bend||0))*Math.min(1,9*dt);
 const c=r.bend*SHARK.bend,sway=Math.sin(r.wag+.9)*(on?.02:.025+v*.05);
 P.front.rotation.y=c*.28+sway;P.rear.rotation.y=-c*.28-sway;P.neck.rotation.y=c*.22-sway*.6;
 sharkWag(P,r.wag,on?.08:.13+v*.2,wind?.3:-c*.17);
 P.body.rotation.z=r.roll;P.jaw.rotation.x=on?.75:wind?.35:.08+Math.sin(T0*3)*.04;
 P.head.rotation.x=wind?-.3:on?.15:0;
 P.torso.rotation.y*=.4;P.body.rotation.x=r.stun>0?-.15:wind?-.07:on?.08:0;
 sharkLegs(P,r.phase,r.gr?v:0,wind?1:on||r.dash>0?2:0)}
