// ---- Мех 05: выдвижная пушка (правая рука) и клинок (левая) ----
function mech05Weapons(m,P){
 const p=m.userData.parts,L=c=>new T.MeshLambertMaterial({color:c,emissive:new T.Color(c).multiplyScalar(.35)}),
  A=L('#6e6758'),D=L('#303136'),M=L('#8b8a85'),R=new T.MeshBasicMaterial({color:0xff3028});
 const G=(par,x=0,y=0,z=0)=>{const o=new T.Group();o.position.set(x,y,z);par.add(o);return o};
 const add=(par,geo,mt,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,mt);o.position.set(x,y,z);par.add(o);return o};
 const bx=(par,w,h,d,mt,x,y,z)=>add(par,new T.BoxGeometry(w,h,d),mt,x,y,z);
 const cy=(par,r,h,mt,x,y,z)=>add(par,new T.CylinderGeometry(r,r,h,12),mt,x,y,z);
 // оси предплечья: -y к кулаку, +z наружная (верхняя) сторона
 const fore=(arm,x)=>{const g=G(arm,x,-1.02,0);g.rotation.x=-.698;return g},FR=fore(p.arm_r,-.62),FL=fore(p.arm_l,.62);
 // пушка: крышка откидывается, барабан поднимается, стволы выезжают
 const gun=G(FR),lid=G(gun,0,.1,.5);
 bx(lid,.72,1.2,.22,A,0,-.6,.12);bx(lid,.42,.55,.07,D,0,-.55,.26);bx(lid,.5,.07,.06,R,0,-1.05,.25);
 const core=G(gun);
 cy(core,.3,.85,M,0,-.45,0);cy(core,.35,.14,D,0,-.15,0);cy(core,.35,.14,D,0,-.85,0);
 for(let i=0;i<7;i++)bx(core,.16,.07,.34,D,-.34,-.1-i*.11,-.05);
 cy(core,.08,.8,D,.3,-.3,-.25);
 const br=G(core);
 for(let i=0;i<3;i++){const a=i*2.094,x=Math.cos(a)*.2,z=Math.sin(a)*.2;
  cy(br,.13,1.5,M,x,0,z);cy(br,.17,.22,D,x,-.72,z);cy(br,.09,.02,R,x,-.84,z)}
 cy(br,.36,.12,D,0,-.35,0);
 const muzzle=G(br,0,-.9,0);
 // клинок: складной, изогнутый, с красной кромкой
 const shape=pts=>{const s=new T.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));
  const g=new T.ExtrudeGeometry(s,{depth:.07,bevelEnabled:false});g.rotateY(-Math.PI/2);return g};
 const blade=G(FL,.45,-.9,0);
 add(blade,shape([[-.1,0],[.22,0],[.34,-.8],[.27,-1.7],[-.05,-2.6],[.03,-1.7],[-.1,-.8]]),M,.035);
 add(blade,shape([[.22,0],[.34,-.8],[.27,-1.7],[-.05,-2.6],[.18,-1.7],[.25,-.8],[.14,0]]),R,.05).scale.x=1.3;
 cy(blade,.14,.2,D,0,0,0).rotation.z=Math.PI/2;
 const flap=G(FL,.36,.05,.3);bx(flap,.08,1,.3,A,0,-.5,.1);
 // след удара
 const trail=add(P.g,new T.RingGeometry(3,6.8,24,1,Math.PI*1.5-1.2,2.4),new T.MeshBasicMaterial({color:0xff5a50,transparent:true,side:T.DoubleSide,depthWrite:false}),0,5,0);
 trail.rotation.order='ZXY';trail.visible=false;
 gun.visible=blade.visible=flap.visible=false;
 P.mw={p,gun,lid,core,br,muzzle,blade,flap,trail};
}
// поза рук поверх ходьбы. s: gd пушка 0..1, bd клинок 0..1, sw фаза удара (-1 нет), cm сторона, pt наклон
function mech05Arms(P,s){const w=P.mw,p=w.p,c=v=>Math.max(0,Math.min(1,v)),e=v=>{v=c(v);return v*v*(3-2*v)},mix=(a,b,k)=>a+(b-a)*k;
 const g=c(s.gd),b=c(s.bd);
 w.gun.visible=g>0;w.lid.rotation.x=-.75*e(g/.4);w.core.position.z=.15+.65*e((g-.25)/.45);
 w.br.position.y=-.35-1.05*e((g-.6)/.4)+.22*(s.kk||0);w.br.rotation.y=s.spin||0;
 const k=e(g/.6),R=p.arm_r.rotation;R.x=mix(R.x,-.87-(s.pt||0),k);R.z=mix(R.z,-.12,k);
 w.blade.visible=w.flap.visible=b>0;w.blade.rotation.x=-Math.PI*(1-e(b));w.flap.rotation.z=.7*e(b*2);
 // [плечо x, плечо z, поворот корпуса]
 const ready=[-.75,.25,0],two=s.cm?1:0,from=two?[-1.4,-.7,-.4]:[-1.8,1,.4],to=two?[-.75,1.1,.45]:[-.3,-.75,-.5],u=s.sw;
 let q=ready;const l=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
 if(u>=0)q=u<.35?l(ready,from,e(u/.35)):u<.6?l(from,to,e((u-.35)/.25)):l(to,ready,e((u-.6)/.4));
 const a=e(b),Q=p.arm_l.rotation;Q.x=mix(Q.x,q[0],a);Q.z=mix(Q.z,q[1],a);p.torso.rotation.y+=q[2]*a;
 const t=w.trail;t.visible=u>.38&&u<.8;if(t.visible){t.material.opacity=.75*(1-(u-.38)/.42);
  t.rotation.set(-Math.PI/2,0,two?-.4:.4);t.scale.setScalar(.9+.3*c((u-.38)*3))}
}
// управление и урон
function mech05Fight(r,I,dt){const C=MECH.blade,ok=!over&&!r.dead&&r.stun<=0,fire=ok&&(I.p||I.b),cut=ok&&I.h,
  step=(v,on,up,down)=>Math.max(0,Math.min(1,v+(on?dt/up:-dt/down)));
 r.gh=fire?1.2:r.gh-dt;r.gd=step(r.gd,ok&&r.gh>0,.6,.45);r.gk-=dt;r.shot-=dt;r.kk*=Math.exp(-9*dt);r.spin+=r.kk*14*dt;
 if(fire&&r.gd>=1&&r.gk<=0){gunShot(r);r.gk=MECH.gun.gap;r.kk=1}
 r.bh=cut?2.5:r.bh-dt;r.bd=step(r.bd,ok&&r.bh>0,.22,.35);
 if(cut&&r.sw<0&&r.bd>=1){r.sw=0;r.cm^=1;r.cut=0}
 if(r.sw<0)return;
 r.sw+=dt/C.t;
 if(!r.cut&&r.sw>=.45&&ok){r.cut=1;const f=fwd(r),x=r.pos.x+f.x*4.2,z=r.pos.z+f.z*4.2;let n=0;
  for(const h of[3.5,1.2]){tmp.set(x,r.pos.y+h,z);n+=smash(tmp,C.r,r,f.x,f.z,2)}
  crush(x,z,C.r,r);n+=hitDef(x,r.pos.y+2,z,C.r+.6,C.dmg,r);shake+=.35;emit('punch',{p:r.idx});
  if(n){r.hs=.07;r.hsn=1;flash(x,r.pos.y+2.5,z,1.6,0xff5a50,.15)}}
 if(r.sw>=1)r.sw=-1;
}
