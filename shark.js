// ==== АКУЛА-МОЛОТ «Молот» (боец №5) ====
const SHARK={wind:.12,lunge:.22,rec:.25,speed:34,rad:2.4,dmg:5,turn:18,stop:.049,cancelCd:1.5,cd:.3};

function mkShark(){const g=new T.Group(),body=new T.Group();g.add(body);const P={g,body,th:[],sh:[],ar:[],el:[],st:[]};
 const A=0x4f7080,B=0x33495a,W1=0xe8cfcb,C=0x26303a,G=(x,y,z,p)=>{const o=new T.Group();o.position.set(x,y,z);p.add(o);return o};
 // четыре лапы: задние — th/sh, передние — ar/el, длина 2
 for(const[up,low,z,w]of[[P.th,P.sh,-1.1,.8],[P.ar,P.el,.9,.7]])for(const q of[-1,1]){const a=G(q*1.15,2,z,body);box(w,1.15,w+.15,A,0,-.45,0,a);const e=G(0,-1,0,a);box(.55,.95,.6,A,0,-.4,0,e);box(.3,.8,.2,W1,0,-.4,.28,e);box(.75,.3,1.05,B,0,-.85,.25,e);for(const x of[-.22,0,.22])box(.12,.14,.3,C,x,-.93,.9,e);up.push(a);low.push(e)}
 // torso держится на высоте 2.75 (так его ставит общая анимация), корпус опущен внутри
 P.torso=G(0,2.75,0,body);const h=G(0,-.75,0,P.torso);
 box(2,1.3,2.8,A,0,0,-.1,h);box(1.5,.5,2.6,W1,0,-.75,0,h);box(2.3,1.5,1.3,A,0,.2,.8,h);box(1.4,.5,2,B,0,.8,-.3,h);
 [[.7,1.4,1.3,.2],[.6,1,1.85,-.15],[.45,.6,2.25,-.45]].forEach(([y,d,py,z])=>box(.25,y,d,B,0,py,z,h));
 for(const q of[-1,1])box(.9,.18,.8,B,q*1.4,0,-.2,h).rotation.z=-q*.5;
 P.head=G(0,.25,1.55,h);P.head.rotation.order='YXZ';box(1.3,.85,.9,A,0,0,.3,P.head);box(2.8,.35,.7,A,0,.1,.95,P.head);box(1.1,.2,.75,W1,0,-.34,.6,P.head);
 for(const q of[-1,1])lit(.2,.2,.2,0xff4a30,q*1.42,.1,1.05,P.head);
 for(let x=-.4;x<=.41;x+=.2)box(.09,.2,.09,0xffffff,x,-.5,.9,P.head);
 P.jaw=G(0,-.45,.2,P.head);box(.95,.22,.8,W1,0,-.2,.32,P.jaw);for(let x=-.36;x<=.37;x+=.18)box(.08,.18,.08,0xffffff,x,-.02,.68,P.jaw);
 // хвост: цепочка звеньев, каждое крутится относительно предыдущего
 let p=G(0,1.95,-1.5,body);for(let i=0;i<7;i++){const s=G(0,i?-.1:0,i?-.75:0,p),w=.95-i*.11;box(w,w,.9,i%2?B:A,0,0,-.4,s);box(w*.7,.16,.8,W1,0,-w/2,-.4,s);P.st.push(s);p=s}
 box(.16,1.3,.6,B,0,.6,-1.05,p).rotation.x=-.6;box(.16,.85,.5,B,0,-.4,-.95,p).rotation.x=.6;
 S.add(g);return P}

// диагональная рысь: левая задняя вместе с правой передней; mode: 1 замах, 2 бросок
function sharkLegs(P,ph,amp,mode){for(let i=0;i<2;i++){const q=i?-1:1,w=Math.sin(ph)*q*amp,up=Math.max(0,Math.cos(ph)*q)*amp;
 const back=mode===2?.8:mode===1?-.45:w*.6,front=mode===2?-.9:mode===1?.3:-w*.6,k=mode===1?.6:0;
 P.th[i].rotation.set(back-k*.5,0,0);P.sh[i].rotation.x=k+(mode?0:up*.7);P.ar[i].rotation.set(front-k*.3,0,0);P.el[i].rotation.x=k*.6-(mode?0:Math.max(0,-Math.cos(ph)*q)*amp*.7)}}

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
 if(on){const f=fwd(r),fx=f.x,fz=f.z;tmp.set(r.pos.x+fx*2.6,r.pos.y+1.9,r.pos.z+fz*2.6);
  let n=smash(tmp,SHARK.rad,r,fx,fz,2);crush(tmp.x,tmp.z,SHARK.rad,r);if(!r.hit){const h=hitDef(tmp.x,tmp.y,tmp.z,SHARK.rad,SHARK.dmg,r);n+=h;
   if(n){r.hit=1;r.hs=SHARK.stop;r.hsn=1;shake+=.5;kick(r,fx*18,-6,fz*18);emit('punch',{p:r.idx})}}}
 if(r.rt>=b+SHARK.rec){r.rt=-1;r.rcv=0;r.tcd=SHARK.cd}}

function sharkPose(r,dt){if(chars[r.idx]!==5)return;const P=r.P,v=Math.min(1,(r.sv||0)/8);
 const w=la(0,r.yaw-(r.syaw??r.yaw),1)/Math.max(dt,.001);r.syaw=r.yaw;
 r.roll=(r.roll||0)+(Math.max(-.5,Math.min(.5,-w*.11))-(r.roll||0))*Math.min(1,22*dt);
 r.wag=(r.wag||0)+dt*(3+v*11);
 const t=r.rt,wind=t>=0&&t<SHARK.wind,on=r.lunge>0;
 sharkWag(P,r.wag,on?.08:.13+v*.2,wind?.3:r.roll*.55);
 P.body.rotation.z=r.roll;P.jaw.rotation.x=on?.75:wind?.35:.08+Math.sin(T0*3)*.04;
 P.head.rotation.x=wind?-.3:on?.15:0;
 P.body.rotation.x=r.stun>0?-.15:wind?-.07:on?.08:0;
 sharkLegs(P,r.phase,r.gr?v:0,wind?1:on||r.dash>0?2:0)}
