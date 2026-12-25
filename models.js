// ---- роботы ----
// настройки массы

// пыль и крошка из общего пула; скорость < 6, чтобы не ранить оборону
function dust(x,y,z,n,ring){for(let q=0;q<n;q++){const k=dn++%M,j=k*3,a=ring?q/n*6.283+rnd()*.3:rnd()*6.283,v=ring?4.5+rnd():1+rnd()*1.5;
 dp[j]=x+Math.cos(a)*(ring?1.2:.4);dp[j+1]=y+.2;dp[j+2]=z+Math.sin(a)*(ring?1.2:.4);dv[j]=Math.cos(a)*v;dv[j+1]=1+rnd()*(ring?1:2);dv[j+2]=Math.sin(a)*v;
 dr[j]=dr[j+1]=dr[j+2]=rnd()*3;dw[j]=dw[j+1]=dw[j+2]=(rnd()-.5)*8;dl[k]=.6+rnd()*.5;ds[k]=.14+rnd()*(ring?.3:.16);D.setColorAt(k,tc.set(q%2?0x9a958c:0x6f6a62))}D.instanceColor.needsUpdate=true}
function kick(r,x,y,z){const u=cams[r.idx].userData;u.kv.x+=x;u.kv.y+=y;u.kv.z+=z}
function box(w,h,d,c,x,y,z,p){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);p.add(m);return m}
// ---- детали моделей ----
const DK=0x222933,MD=0x56616f,glows={},glow=c=>glows[c]||(glows[c]=new T.MeshBasicMaterial({color:c}));
function lit(w,h,d,c,x,y,z,p){const m=box(w,h,d,c,x,y,z,p);m.material=glow(c);return m}
// склеивает кубики каждого сустава по материалам: деталей больше, а draw calls мало
function bake(o){o.children.slice().forEach(bake);const by=new Map();for(const m of o.children)if(m.isMesh){if(!by.has(m.material))by.set(m.material,[]);by.get(m.material).push(m)}
 by.forEach((list,material)=>{if(list.length<2&&!material.map)return;const pos=[],nor=[];for(const m of list){m.updateMatrix();const q=m.geometry.toNonIndexed();q.applyMatrix4(m.matrix);pos.push(...q.attributes.position.array);nor.push(...q.attributes.normal.array);o.remove(m)}
  const uv=[];for(let i=0;i<pos.length;i+=3){const ax=Math.abs(nor[i]),ay=Math.abs(nor[i+1]),az=Math.abs(nor[i+2]),u=ax>ay&&ax>az?pos[i+2]:pos[i],v=ay>=ax&&ay>az?pos[i+2]:pos[i+1];uv.push(u*TEXEL,v*TEXEL)}
  const g=new T.BufferGeometry();g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));o.add(new T.Mesh(g,material))})}
// ---- пиксельные текстуры 16×16: серые, цвет берётся от кубика ----
const TEXEL=.62,texMats={};
function pixTex(px){const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');
 for(let j=0;j<16;j++)for(let i=0;i<16;i++){const v=Math.max(0,Math.min(255,px(i,j)))|0;x.fillStyle='rgb('+v+','+v+','+v+')';x.fillRect(i,j,1,1)}
 const t=new T.CanvasTexture(c);t.magFilter=T.NearestFilter;t.wrapS=t.wrapT=T.RepeatWrapping;return t}
const TEX=[
 // металл: швы листов, заклёпки, царапины и косой блик
 pixTex((i,j)=>{if(i===0||j===0)return 165;if((i===2||i===13)&&(j===2||j===13))return 150;const d=(i+j)%16;return(d===9||d===10?255:222)+(Math.random()<.07?-38:Math.random()*14-7)}),
 // чешуя: ряды со сдвигом, светлый верх и тёмный край
 pixTex((i,j)=>{const row=j>>2,u=(i+(row&1)*2)&3,v=j&3;return(v===3||(v===2&&(u===0||u===3))?170:v===0?250:220)+Math.random()*24-12})];
function texture(m,k){if(k>1)return;m.g.traverse(q=>{if(!q.isMesh||q.material.isMeshBasicMaterial)return;const c=q.material.color.getHex(),id=k+':'+c;
 q.material=texMats[id]||(texMats[id]=k?new T.MeshLambertMaterial({color:c,map:TEX[1]}):new T.MeshPhongMaterial({color:c,map:TEX[0],specular:0x666666,shininess:40}))})}
// ---- вмятины на корпусе Робота ----
const DENT={r:1.15,depth:.17,max:.32,jit:.09};
const nz3=(x,y,z,k)=>{const v=Math.sin(x*12.9+y*78.2+z*37.7+k)*43758.5;return (v-Math.floor(v))*2-1};
// lx,lz: сторона удара в осях корпуса; h: высота удара над ногами
function dent(r,lx,lz,h){if(chars[r.idx]!==0)return;const P=r.P,hx=lx*1.1,hz=lz*.75,hy=Math.max(2.9,Math.min(5.6,h));
 for(const gr of[P.torso,P.head,...P.ar]){const oy=gr===P.torso?2.75:gr===P.head?5.35:4.65,ox=gr.position.x;
  for(const m of gr.children){if(!m.isMesh)continue;const g=m.geometry,at=g.attributes.position,a=at.array,o=g.orig||(g.orig=a.slice()),q=m.position;let hit=false;
   for(let i=0;i<a.length;i+=3){const x=o[i]+q.x,y=o[i+1]+q.y,z=o[i+2]+q.z,d=Math.hypot(x+ox-hx,y+oy-hy,z-hz);if(d>=DENT.r)continue;
    const w=1-d/DENT.r,n=[-lx*DENT.depth+nz3(x,y,z,1)*DENT.jit,nz3(x,y,z,2)*DENT.jit,-lz*DENT.depth+nz3(x,y,z,3)*DENT.jit];
    for(let k=0;k<3;k++)a[i+k]=o[i+k]+Math.max(-DENT.max,Math.min(DENT.max,a[i+k]-o[i+k]+n[k]*w));hit=true}
   if(hit){at.needsUpdate=true;g.computeVertexNormals()}}}}
function undent(m){m.g.traverse(q=>{const g=q.geometry;if(g&&g.orig){g.attributes.position.array.set(g.orig);g.attributes.position.needsUpdate=true;g.computeVertexNormals()}})}
// удар о дом: направление движения переводим в оси корпуса
function bump(r,vx,vz){if(r.dnt>0||chars[r.idx]!==0)return;const l=Math.hypot(vx,vz)||1,s=Math.sin(r.yaw),c=Math.cos(r.yaw),x=vx/l,z=vz/l,h=3+rnd()*1.8;
 r.dnt=.45;dent(r,x*c-z*s,x*s+z*c,h);flash(r.pos.x+x*1.2,r.pos.y+h,r.pos.z+z*1.2,.6,0xffee99,.14)}
function mkRobot(c,a,kaiju){const g=new T.Group(),body=new T.Group();g.add(body);const P={g,body,th:[],sh:[],ar:[],el:[]};
 box(1.6,.7,1,0x333b47,0,2.4,0,body);P.torso=new T.Group();P.torso.position.y=2.75;body.add(P.torso);
 box(2.2,2,1.3,c,0,1.1,0,P.torso);box(1.2,1,.1,a,0,1.2,.7,P.torso);P.head=new T.Group();P.head.position.set(0,2.6,0);P.torso.add(P.head);
 box(.9,.8,.9,c,0,0,0,P.head);box(.96,.3,.12,DK,0,.08,.44,P.head);lit(.78,.14,.08,0xffee55,0,.08,.52,P.head);box(.5,.2,.14,MD,0,-.27,.46,P.head);box(.3,.16,.7,a,0,.46,0,P.head);
 for(const s of[-1,1]){box(.14,.4,.4,DK,s*.51,0,0,P.head);box(.7,.45,.12,c,s*.6,1.6,.68,P.torso);box(.5,.08,.06,DK,s*.55,.55,.67,P.torso);box(.5,.08,.06,DK,s*.55,.35,.67,P.torso);box(.35,1.2,.4,DK,s*.65,1.4,-.8,P.torso);lit(.2,.16,.08,0xff8a2a,s*.65,.85,-1.02,P.torso)}
 box(.55,.55,.08,DK,0,1.2,.77,P.torso);lit(.3,.3,.08,0x6ff3ff,0,1.2,.82,P.torso);box(1.7,.3,1.15,MD,0,.05,0,P.torso);box(.6,.5,.15,a,0,2.3,.55,body);
 if(kaiju){box(.2,.9,1.3,a,0,3.2,-.1,P.torso);box(.2,.6,.8,a,0,2.9,-.9,P.torso)}else{box(.1,.7,.1,a,.3,3.2,0,P.torso);box(.1,.7,.1,a,-.3,3.2,0,P.torso)}
 for(const s of[-1,1]){const th=new T.Group();th.position.set(s*.6,2.3,0);body.add(th);box(.55,1.1,.65,DK,0,-.55,0,th);box(.74,.75,.82,c,0,-.45,0,th);
  const sh=new T.Group();sh.position.y=-1.1;th.add(sh);box(.6,1.1,.7,0x333b47,0,-.55,0,sh);box(.5,.3,.2,a,0,-.05,.42,sh);box(.72,.6,.2,c,0,-.55,.36,sh);box(.7,.25,1.1,a,0,-1.0,.2,sh);P.th.push(th);P.sh.push(sh);
  const ar=new T.Group();ar.position.set(s*1.45,1.9,0);P.torso.add(ar);box(.8,.8,.8,a,0,0,0,ar);box(1.15,.35,1.1,c,s*.12,.48,0,ar);box(.9,.12,.9,DK,s*.12,.25,0,ar);box(.45,1,.45,DK,0,-.55,0,ar);box(.64,.55,.64,c,0,-.55,0,ar);
  const el=new T.Group();el.position.y=-1;ar.add(el);box(.55,1,.55,c,0,-.5,0,el);box(.85,.85,.85,a,0,-1.1,0,el);box(.68,.4,.68,DK,0,-.6,0,el);for(const q of[-.25,0,.25])box(.18,.22,.1,MD,q,-1.3,.46,el);P.ar.push(ar);P.el.push(el)}
  // мелкие детали: швы, заклёпки, огни, решётки
 {const t=P.torso,h=P.head;box(1.5,.22,1.45,MD,0,2.12,0,t);box(.06,1.5,.06,DK,0,.95,.67,t);for(const y of[.32,.52])box(.7,.1,.1,MD,0,y,.72,t);
  for(const x of[-.22,0,.22])box(.08,.16,.06,DK,x,-.3,.56,h);box(.06,.5,.06,MD,.4,.62,-.2,h);lit(.1,.1,.1,0xff3b30,.4,.9,-.2,h);box(1.3,1.2,.3,MD,0,1.2,-.75,t);for(const y of[.85,1.15,1.45])box(.9,.1,.08,DK,0,y,-.92,t);
  for(let i=0;i<2;i++){const s=i?1:-1;for(const y of[.3,1.95]){box(.14,.14,.08,MD,s*.92,y,.68,t)}box(.08,1.2,.08,a,s*1.12,1.05,.45,t);box(.25,.5,.9,c,s*.9,2.3,0,body);
   box(.3,.3,.14,DK,0,-.4,.4,P.th[i]);box(.12,.6,.08,a,s*.38,-.45,.2,P.th[i]);lit(.18,.1,.08,0x6ff3ff,0,-.05,.54,P.sh[i]);box(.5,.08,.08,DK,0,-.75,.48,P.sh[i]);box(.3,.2,.2,MD,0,-.85,-.38,P.sh[i]);
   lit(.1,.12,.5,0x6ff3ff,s*.7,.5,0,P.ar[i]);box(.3,.25,.3,MD,s*.25,.75,0,P.ar[i]);box(.62,.12,.62,a,0,-.3,0,P.el[i]);box(.1,.5,.3,MD,s*.33,-.55,0,P.el[i]);box(.6,.12,.12,DK,0,-1.1,.45,P.el[i])}}
 S.add(g);return P}
// ---- Таргон: собственный кайдзю, те же суставы, что у робота ----
function mkKaiju(c,a){const g=new T.Group(),body=new T.Group();g.add(body);const P={g,body,th:[],sh:[],ar:[],el:[],tail:[]},cr=0xb45cff;
 box(1.9,1,1.5,c,0,2.4,0,body);P.torso=new T.Group();P.torso.position.y=2.75;body.add(P.torso);
 box(2.5,1.7,1.7,c,0,1,0,P.torso);box(1.6,1.4,.2,a,0,.85,.86,P.torso);
 for(const s of[-1,1]){const k=box(.55,1.3,.55,cr,s*1.15,2.2,-.3,P.torso);k.rotation.z=-s*.45}
 for(let i=0;i<3;i++){box(1.3-i*.18,.22,.1,0xe8c79a,0,1.3-i*.4,.99,P.torso);box(.25,.55-i*.08,.4,cr,0,1.75-i*.6,-1,P.torso)}
 lit(.3,.3,.08,0xd34cff,0,1.65,1,P.torso);
 for(const s of[-1,1]){box(.9,.4,1.2,DK,s*1.3,1.75,0,P.torso);box(.7,.2,1,a,s*1.35,2.02,0,P.torso);box(.12,.7,.9,DK,s*1.28,.7,0,P.torso)}
 P.head=new T.Group();P.head.position.set(0,2.2,.5);P.torso.add(P.head);box(1.5,.7,1.2,c,0,.15,.2,P.head);box(1.2,.25,1,a,0,-.32,.35,P.head);
 box(1.6,.18,.3,DK,0,.48,.72,P.head);for(const q of[-.42,-.14,.14,.42])box(.12,.18,.1,0xf3e6c4,q,-.17,.83,P.head);
 for(const s of[-1,1]){box(.34,.28,.06,DK,s*.45,.26,.8,P.head);lit(.22,.14,.1,0x7dff6a,s*.45,.26,.84,P.head);box(.8,.22,.22,0xf3e6c4,s*1,.4,0,P.head);box(.22,.6,.22,0xf3e6c4,s*1.4,.7,0,P.head)}
 for(const s of[-1,1]){const th=new T.Group();th.position.set(s*.75,2.3,0);body.add(th);box(.9,1.2,1.1,c,0,-.55,0,th);box(.2,.7,.8,DK,s*.48,-.4,0,th);
  const sh=new T.Group();sh.position.y=-1.1;th.add(sh);box(.7,1.1,.8,c,0,-.55,0,sh);box(.95,.3,1.3,a,0,-1,.25,sh);box(.55,.4,.25,DK,0,-.1,.48,sh);for(const q of[-.3,0,.3])box(.18,.18,.3,0xf3e6c4,q,-1.02,1,sh);P.th.push(th);P.sh.push(sh);
  const ar=new T.Group();ar.position.set(s*1.55,1.5,.2);P.torso.add(ar);box(.6,1,.7,c,0,-.45,0,ar);
  const el=new T.Group();el.position.y=-.9;ar.add(el);box(.5,.9,.6,c,0,-.4,0,el);box(.62,.3,.72,a,0,-.55,0,el);for(const q of[-.2,.2])box(.14,.35,.16,DK,q,-1.1,.5,el);box(.6,.3,.8,0xf3e6c4,0,-.95,.15,el);P.ar.push(ar);P.el.push(el)}
 let par=body;for(let i=0;i<5;i++){const t=new T.Group(),w=1.1-i*.15;t.position.set(0,i?-.12:2.3,i?-1:-.8);par.add(t);box(w,w*.8,1.15,c,0,0,-.5,t);box(w*.7,.16,.7,a,0,w*.42,-.5,t);box(.18,.4-i*.04,.3,cr,0,w*.42+.22,-.5,t);P.tail.push(t);par=t}
 box(1.3,1,1.1,cr,0,0,-1.3,par);
  {const t=P.torso,h=P.head,sc=0x24625a,bn=0xf3e6c4;
  for(let r=0;r<3;r++)for(const x of[-.9,-.45,.45,.9])box(.3,.24,.14,sc,x+(r%2?.1:-.1),1.65-r*.5,-.9,t);
  for(const x of[-.16,.16]){box(.1,.08,.1,DK,x,.3,.84,h);box(.1,.14,.1,bn,x*4.3,-.16,.7,h)}for(const x of[-.3,0,.3])box(.1,.14,.1,bn,x,-.22,.94,h);for(let i=0;i<3;i++)box(.2,.3-i*.06,.24,cr,0,.62,.3-i*.38,h);
  for(let i=0;i<2;i++){const s=i?1:-1;for(const y of[1.2,.75,.3])box(.14,.2,1.1,sc,s*1.28,y,.1,t);box(.2,.45,.2,bn,s*1.45,2.3,.3,t);box(.2,.35,.2,bn,s*1.45,2.25,-.35,t);
   box(.3,.3,.3,bn,0,-.1,.65,P.th[i]);for(const y of[-.3,-.7])box(.5,.12,.1,sc,0,y,.57,P.th[i]);box(.18,.18,.5,bn,0,-.05,-.5,P.el[i]);for(const q of[-.2,0,.2])box(.1,.1,.28,bn,q,-1.1,.65,P.el[i])}
  P.tail.forEach((s,i)=>{const w=1.1-i*.15;for(const q of[-1,1])box(.14,.14,.4,bn,q*w*.55,.05,-.55,s)})}
 S.add(g);return P}
// ---- Буян: растёт и краснеет от разрушений и ран ----
const cCalm=new T.Color(0x8fd19a),cRage=new T.Color(0xd8231b);
function mkBrute(){const g=new T.Group(),z=new T.Group(),body=new T.Group();g.add(z);z.add(body);const P={g,z,body,th:[],sh:[],ar:[],el:[]};
 const skin=new T.MeshLambertMaterial({color:cCalm.getHex()});P.skin=skin;
 const sk=(w,h,d,x,y,z_,p)=>{const m=box(w,h,d,0xffffff,x,y,z_,p);m.material=skin;return m};
 sk(1.7,.8,1.1,0,2.4,0,body);P.torso=new T.Group();P.torso.position.y=2.75;body.add(P.torso);
 sk(2,1.5,1.4,0,.8,0,P.torso);P.head=new T.Group();P.head.position.set(0,2.3,0);P.torso.add(P.head);sk(1.8,1.5,1.6,0,0,0,P.head);
 for(const s of[-1,1]){box(.35,.3,.1,0xffffff,s*.42,.15,.82,P.head);box(.16,.16,.06,0x111111,s*.42,.13,.89,P.head);const br=box(.6,.14,.12,0x222222,s*.42,.42,.86,P.head);br.rotation.z=s*.3;box(.25,.5,.25,0xf3e6c4,s*.6,.9,0,P.head)}
 box(1.2,.34,.1,DK,0,-.42,.81,P.head);for(const q of[-.4,-.13,.13,.4])box(.14,.16,.08,0xf3e6c4,q,-.35,.87,P.head);
 box(1.9,.2,.3,DK,0,.62,.72,P.head);box(.3,.25,1.2,MD,0,.82,-.1,P.head);
 box(1.5,.3,1.5,DK,0,.1,0,P.torso);box(.3,.25,.1,0xd9c24a,0,.1,.79,P.torso);
 for(const s of[-1,1]){sk(.85,.6,.25,s*.48,1.05,.72,P.torso);box(.18,1.45,.08,DK,s*.55,.85,.87,P.torso);box(.4,.5,.4,MD,s*.55,1.3,-.8,P.torso)}
 for(const s of[-1,1]){const th=new T.Group();th.position.set(s*.55,2.3,0);body.add(th);sk(.8,1.1,.9,0,-.55,0,th);box(.9,.4,1,DK,0,-.2,0,th);
  const sh=new T.Group();sh.position.y=-1.1;th.add(sh);sk(.7,1.1,.8,0,-.55,0,sh);box(.9,.3,1.2,0x333b47,0,-1,.2,sh);box(.6,.35,.2,MD,0,-.05,.46,sh);box(.8,.4,.9,DK,0,-.7,0,sh);P.th.push(th);P.sh.push(sh);
  const ar=new T.Group();ar.position.set(s*1.35,1.3,0);P.torso.add(ar);sk(.7,1,.7,0,-.45,0,ar);
  const el=new T.Group();el.position.y=-.9;ar.add(el);sk(.6,.9,.6,0,-.4,0,el);sk(.95,.85,.95,0,-1,0,el);box(.75,.35,.75,DK,0,-.5,0,el);for(const q of[-.3,0,.3])box(.2,.24,.14,0xf3e6c4,q,-1.15,.52,el);if(s<0){box(1.15,.35,1.1,MD,-.1,.2,0,ar);box(.25,.4,.25,0xf3e6c4,-.25,.55,0,ar)}else box(.85,.25,.85,DK,0,.1,0,ar);P.ar.push(ar);P.el.push(el)}
  {const t=P.torso,h=P.head,bn=0xf3e6c4;
  sk(.4,.35,.3,0,-.1,.9,h);for(const x of[-.1,.1])box(.08,.07,.06,DK,x,-.18,1.06,h);for(const s of[-1,1]){sk(.25,.6,.45,s*1.0,0,0,h);box(.1,.18,.18,0xd9c24a,s*1.12,-.36,0,h);box(.18,.42,.14,bn,s*.62,-.3,.86,h)}
  for(let i=0;i<4;i++)box(.18,.3-Math.abs(i-1.5)*.08,.22,MD,0,1.05,.3-i*.3,h);box(.07,.55,.05,0x9b5b4a,.68,.25,.82,h).rotation.z=.5;
  for(const y of[.45,.75])for(const x of[-.25,.25])sk(.4,.24,.14,x,y-.1,.74,t);for(const x of[-.55,-.2,.2,.55])box(.14,.14,.08,0xc4c9d0,x,.1,.8,t);
  for(let i=0;i<2;i++){const s=i?1:-1;for(const z of[-.25,.25])box(.18,.35,.18,bn,s*.15,.55,z,P.ar[i]);box(.82,.12,.82,0xc4c9d0,0,-.66,0,P.el[i]);for(const q of[-.28,0,.28])box(.18,.14,.18,bn,q,-1.5,.3,P.el[i]);
   box(.2,.2,.3,bn,0,-.05,.66,P.sh[i]);for(const q of[-.28,0,.28])box(.2,.16,.2,bn,q,-1.08,.86,P.sh[i])}}
 S.add(g);return P}
// s: масштаб, rm: множитель бега
function grow(r,dt){if(r===robots[0]){const el=$('ds'),t=chars[r.idx]===5?'Укус':'Рывок';if(el&&el.textContent!==t)el.textContent=t}
 if(chars[r.idx]===5){r.s=1;r.rm=SHARK.run/W.run;return}
 if(chars[r.idx]===4){r.s=1;r.rm=MECH.run;return}
 if(chars[r.idx]===3){r.s=FROG.s;r.rm=1;r.P.z.scale.setScalar(r.s);return}
 if(chars[r.idx]!==2){r.s=r.rm=1;return}
 const sz0=r.sz,s0=r.s;const want=rageLeft(r);r.sz+=(want-r.sz)*Math.min(1,3*dt);
 const h=RG.h0+(RG.h1-RG.h0)*r.sz,u=Math.max(0,Math.min(1,(h-4)/(RG.h1-4)));
 r.s=h/RG.model;r.rm=1.35-.6*u;r.P.z.scale.setScalar(r.s);// тесно и расти некуда: остаёмся прежнего размера, пока не отойдём
 if(!(r.dash>0)&&!r.leap&&!pushOut(r)&&r.sz>sz0&&s0>0){r.sz=sz0;r.s=s0}
 r.P.z.scale.setScalar(r.s);r.P.skin.color.copy(cCalm).lerp(cRage,r.sz)}
// ==== ТЯЖЁЛЫЙ МЕХ «Бастион» ====

// дигитиградные ноги: базовый Z-излом, все анимации — смещения от него
const LEG={th:-.55,sh:.95,ft:-.45};
function mechLegs(P,ph,amp,air){for(let i=0;i<2;i++){const q=i?-1:1,sw=Math.sin(ph)*q*amp*.35,up=Math.max(0,Math.cos(ph)*q)*amp*.4;
 P.th[i].rotation.x=LEG.th+sw-(air?.2:0);P.sh[i].rotation.x=LEG.sh+up+(air?.35:0);P.ft[i].rotation.x=LEG.ft-sw-up-(air?.15:0)}}
function mkHeavyMech(){const g=new T.Group(),body=new T.Group();g.add(body);const P={g,body,th:[],sh:[],ft:[],ar:[],el:[]};
 const A=0x5f6348,B=0x74785a,Y=0xe0b52a,G=(x,y,z,p)=>{const o=new T.Group();o.position.set(x,y,z);p.add(o);return o};
 box(1.7,.7,1.3,DK,0,2.75,0,body);box(.7,.6,.3,A,0,2.6,.75,body);
 P.torso=G(0,2.75,0,body);const hull=G(0,.5,0,P.torso);hull.rotation.x=.2;
 box(1.5,.6,1.2,DK,0,-.2,0,hull);box(2.5,1.5,1.8,A,0,.8,0,hull);box(1.7,.5,.9,B,0,1.7,.55,hull);box(1.5,.9,.4,B,0,.8,1.05,hull);
 for(const q of[-1,1]){box(.45,.1,.05,Y,q*.16,1,1.28,hull).rotation.z=q*.6;box(.3,.9,1.3,B,q*1.3,.9,.1,hull)}
 P.head=G(0,.25,1.15,hull);box(.9,.45,.6,A,0,0,0,P.head);box(.7,.18,.1,DK,0,.04,.32,P.head);for(const q of[-.2,.2])lit(.14,.1,.06,0xff3b30,q,.04,.38,P.head);
 P.pack=G(0,1.3,-1.25,hull);box(2,1.3,.9,A,0,0,0,P.pack);box(1.7,.6,1.1,B,0,.9,.05,P.pack);
 for(const x of[-.5,0,.5])for(const y of[.75,1.05])box(.32,.22,.1,DK,x,y,.62,P.pack);
 box(.09,1.6,.09,DK,-1.05,1.3,-.1,P.pack);lit(.14,.14,.14,0xff3b30,-1.05,2.15,-.1,P.pack);
 for(const q of[-1,1]){const disc=(d,w,x,y,p)=>{const c=box(1,1,1,MD,x,y,0,p);c.geometry=new T.CylinderGeometry(d/2,d/2,w,10);c.rotation.z=Math.PI/2};
  // бедро: вперёд-вниз, толстый щиток и поворотный узел
  const th=G(q*.9,2.76,0,body);th.rotation.x=LEG.th;disc(.85,.75,0,0,th);disc(.45,.12,q*.42,0,th);box(.55,1,.6,DK,0,-.55,0,th);box(.9,1.05,.5,A,q*.05,-.55,.4,th);box(.6,.3,.12,B,q*.05,-.45,.7,th);lit(.14,.1,.06,0xff3b30,q*.25,-.2,.68,th);
  // голень: назад, с гидравлической стойкой
  const sh=G(0,-1.1,0,th);sh.rotation.x=LEG.sh;disc(.65,.7,0,0,sh);box(.45,1.2,.5,DK,0,-.6,0,sh);box(.8,.85,.4,A,0,-.7,.32,sh);box(.82,.08,.42,Y,0,-.95,.32,sh);box(.14,1,.14,0xc4c9d0,0,-.55,-.4,sh);
  // плюсна и широкая четырёхпалая стопа: два упора вперёд, два назад
  const ft=G(0,-1.2,0,sh);ft.rotation.x=LEG.ft;disc(.45,.65,0,0,ft);box(.4,.55,.45,A,0,-.28,0,ft);box(.11,.6,.11,0xc4c9d0,0,-.2,-.3,ft);
  const pad=G(0,-.55,.35,ft);pad.rotation.x=-(LEG.th+LEG.sh+LEG.ft);box(.85,.3,.8,DK,0,.02,0,pad);box(.5,.2,.45,B,0,.22,-.2,pad);
  for(const x of[-.34,.34]){box(.32,.24,.7,B,x,-.02,.65,pad);box(.24,.16,.22,DK,x,-.07,1.07,pad);box(.28,.22,.45,B,x,-.03,-.55,pad);box(.2,.14,.18,DK,x,-.08,-.84,pad)}
  P.th.push(th);P.sh.push(sh);P.ft.push(ft);
  const ar=G(q*1.85,1.7,0,P.torso);box(.9,1,1.1,A,q*.1,.25,0,ar);box(.7,.2,.9,B,q*.1,.85,0,ar);box(.5,.8,.5,DK,0,-.5,0,ar);
  const el=G(0,-.95,0,ar);box(.75,1.1,.8,A,0,-.45,0,el);
  if(q>0){box(.08,.8,.5,B,.41,-.4,0,el);box(.1,.12,.82,Y,.42,-.75,0,el);box(.1,.14,.5,Y,.56,.35,0,ar);box(.6,.5,.65,DK,0,-1.25,0,el);for(const x of[-.2,.2])box(.18,.4,.25,MD,x,-1.6,.25,el)}
  P.ar.push(ar);P.el.push(el)}
 P.gun=G(-.15,-.9,.3,P.el[0]);box(.6,.65,1.8,DK,0,0,0,P.gun);box(.66,.2,1.1,A,0,.4,-.1,P.gun);
 for(const y of[-.17,.17])box(.3,.18,2.8,MD,0,y,2.1,P.gun);for(const z of[1.3,2.3])box(.42,.55,.18,DK,0,0,z,P.gun);box(.5,.55,.35,DK,0,0,3.6,P.gun);
  {const t=P.torso,si=0xc4c9d0;
  for(const x of[-1.1,-.6,.6,1.1])for(const y of[.65,1.85])box(.12,.12,.08,si,x,y,.93,hull);
  for(const s of[-1,1]){lit(.3,.18,.08,0xfff2b0,s*.95,1.25,.94,hull);box(.4,.3,.1,DK,s*.95,1.25,.9,hull);box(.3,1.1,.3,DK,s*.75,.85,-.55,P.pack);box(.38,.16,.38,si,s*.75,1.4,-.55,P.pack);lit(.2,.06,.2,0xff8a2a,s*.75,1.5,-.55,P.pack);
   for(const y of[.35,.65,.95])box(.08,.1,.9,DK,s*1.27,y,0,hull)}
  for(let i=0;i<6;i++)box(.2,.14,.06,i%2?DK:Y,-.5+i*.2,.25,1.27,hull);box(.5,.12,.5,B,0,.52,0,P.head);lit(.1,.1,.1,0x6ff3ff,.3,.5,.2,P.head);
  for(let i=0;i<5;i++)box(.14,.22,.16,Y,-.36,-.1+i*.12,-.55-i*.18,P.gun);for(const x of[-.2,.2])box(.08,.08,1.4,si,x,0,1.8,P.gun)}
 S.add(g);return P}
function mkFrog(){const g=new T.Group(),z=new T.Group(),body=new T.Group();g.add(z);z.add(body);const P={g,z,body,th:[],sh:[],ar:[],el:[],cheek:[]};
 const sk=0x3f5c2c,dk=0x1e2c19,be=0x8c8450,pk=0x6e1022,bn=0xd9cfae,cl=0x17130f,ey=0xff5a14,tox=0xa6ff2e;
 const rot=(m,x,y,z_)=>{m.rotation.set(x,y,z_);return m};
 // шип из двух сужающихся кубиков: кость с тёмным основанием
 const spike=(p,x,y,z_,h,rx,rz)=>{const q=new T.Vector3(0,1,0).applyEuler(new T.Euler(rx,0,rz));rot(box(.34,h*.6,.34,dk,x,y,z_,p),rx,0,rz);rot(box(.18,h*.7,.18,bn,x+q.x*h*.55,y+q.y*h*.55,z_+q.z*h*.55,p),rx,0,rz)};
 P.torso=new T.Group();P.torso.position.y=2.75;body.add(P.torso);
 box(3,1.9,2.4,sk,0,-.55,-.2,P.torso);box(2.2,1.1,.3,be,0,-.85,1.05,P.torso);
 for(const y of[-.45,-.85,-1.25])box(2.3,.1,.1,dk,0,y,1.23,P.torso);
 // горб, хребет шипов, ядовитые наросты
 box(2.5,.8,1.8,dk,0,.6,-.55,P.torso);box(1.6,.5,1.1,sk,0,1.1,-.7,P.torso);
 [[.15,.8],[-.45,1.35],[-1.05,1.1],[-1.5,.75]].forEach(([zz,h],k)=>spike(P.torso,0,k==3?.6:1.2,zz,h,-.55,0));
 for(const s of[-1,1]){spike(P.torso,s*.85,.95,-.3,.7,-.45,-s*.35);spike(P.torso,s*.95,.75,-1.15,.55,-.7,-s*.45);
  for(const[y,zz,q]of[[.15,-.7,.3],[-.35,-1.1,.22],[.45,-1.35,.2]])lit(q,q,q,tox,s*(y>.3?1.28:1.52),y,zz,P.torso);
  box(.5,.6,1.3,dk,s*1.55,.15,.35,P.torso);spike(P.torso,s*1.75,.55,.35,.9,0,-s*.8)}
 P.head=new T.Group();P.head.position.set(0,.55,.55);P.torso.add(P.head);
 box(3.3,.75,1.9,sk,0,.45,.25,P.head);box(3.45,.3,.5,dk,0,.2,1.05,P.head);box(2.9,.06,1.7,pk,0,.04,.3,P.head);box(1,.25,1.2,dk,0,.9,.1,P.head);
 for(const x of[-.28,.28])box(.16,.14,.1,cl,x,.62,1.23,P.head);
 // верхние клыки
 for(const[x,h]of[[-1.45,.55],[-1.05,.28],[-.65,.22],[-.22,.18],[.22,.18],[.65,.22],[1.05,.28],[1.45,.55]])box(.18,h,.16,bn,x,.02-h/2,1.24,P.head);
 // выпученные глаза под костяными бровями, рога и вторая пара глазок
 for(const s of[-1,1]){box(1,.8,1,sk,s*1.05,1.1,.1,P.head);box(.66,.46,.12,cl,s*1.05,1.12,.62,P.head);lit(.52,.32,.08,ey,s*1.05,1.1,.68,P.head);lit(.1,.34,.06,0x1a0500,s*1.05,1.1,.73,P.head);
  rot(box(1.25,.3,1.15,dk,s*1.07,1.56,.18,P.head),0,0,s*.3);spike(P.head,s*1.45,1.85,-.1,1,-.6,-s*.55);lit(.2,.14,.08,ey,s*.34,.95,.74,P.head);
  const c=new T.Group();c.position.set(s*1.55,-.05,.2);P.head.add(c);box(.5,.75,1,be,0,0,0,c);lit(.08,.4,.55,tox,s*.27,0,0,c);P.cheek.push(c);
  spike(P.head,s*1.75,.45,-.25,.65,-.3,-s*1.15)}
 P.jaw=new T.Group();P.jaw.position.set(0,0,-.55);P.head.add(P.jaw);
 box(3.2,.5,1.9,sk,0,-.28,.8,P.jaw);box(2.8,.06,1.7,pk,0,0,.8,P.jaw);box(2.6,.3,1.5,be,0,-.58,.75,P.jaw);box(3.3,.22,.4,dk,0,-.4,1.65,P.jaw);
 // нижние клыки и бивни по краям
 for(const[x,h]of[[-1.25,.45],[-.85,.2],[-.43,.16],[0,.2],[.43,.16],[.85,.2],[1.25,.45]])box(.18,h,.16,bn,x,h/2,1.68,P.jaw);
 for(const s of[-1,1]){rot(box(.3,.85,.3,bn,s*1.68,.12,1.45,P.jaw),.15,0,-s*.25);box(.36,.3,.36,dk,s*1.6,-.25,1.42,P.jaw)}
 // шесть пальцев с когтями
 const toes=(p,y,z0)=>{for(let i=0;i<6;i++){const u=i-2.5,x=u*.23;box(.17,.18,.65,dk,x,y,z0,p);box(.14,.14,.3,bn,x,y+.02,z0+.45,p);box(.08,.1,.22,cl,x,y-.03,z0+.68,p)}};
 for(const s of[-1,1]){const th=new T.Group();th.position.set(s*1.55,1.45,-.6);body.add(th);box(.95,1.35,1.1,sk,0,-.5,0,th);box(1.05,.45,.75,dk,0,-.2,-.3,th);spike(th,s*.6,-.1,-.3,.7,-.4,-s*1);lit(.1,.45,.16,tox,s*.5,-.6,.2,th);
  const sh=new T.Group();sh.position.y=-1.1;th.add(sh);box(.6,1.1,.6,sk,0,-.55,0,sh);box(.7,.5,.25,dk,0,-.25,.34,sh);spike(sh,0,-.05,-.4,.75,-1.3,0);box(1.3,.3,.85,sk,0,-1.06,.2,sh);toes(sh,-1.1,.78);P.th.push(th);P.sh.push(sh);
  const ar=new T.Group();ar.position.set(s*1.6,-.5,.8);P.torso.add(ar);box(.85,1.05,.9,sk,0,-.35,0,ar);box(.95,.35,1,dk,s*.05,.15,0,ar);
  const el=new T.Group();el.position.y=-.9;ar.add(el);box(.62,1,.65,sk,0,-.45,0,el);box(.72,.55,.3,dk,0,-.6,.28,el);spike(el,s*.2,-.15,-.38,.7,-1.6,-s*.3);box(1.3,.3,.65,sk,0,-1.06,.1,el);toes(el,-1.1,.55);P.ar.push(ar);P.el.push(el)}
  // бородавки и капли яда
 {const w=(p,x,y,zz,q=.2)=>box(q,q,q,be,x,y,zz,p);
  for(const s of[-1,1]){[[.5,1.05,-.1],[1,1.02,-.6],[.35,1.38,-.5],[.7,1.36,-1],[1.52,-.4,.3],[1.52,-.9,-.4],[1.52,-1.2,.5]].forEach(([x,y,zz],k)=>w(P.torso,s*x,y,zz,k%2?.14:.24));
   [[.5,.86,.6],[.75,.86,-.3],[1.65,.6,.7],[1.68,.3,-.2]].forEach(([x,y,zz])=>w(P.head,s*x,y,zz,.17));lit(.07,.3,.07,tox,s*.82,-.42,1.3,P.head);lit(.1,.1,.1,tox,s*.82,-.66,1.3,P.head)}
  for(let i=0;i<2;i++){w(P.th[i],0,-.3,.58);w(P.th[i],.2,-.7,.57,.14);w(P.el[i],.1,-.25,.36,.15)}}
 S.add(g);return P}
