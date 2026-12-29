// ---- ночной неоновый свет, тени и уличные детали ----
(()=>{
// свет
const SKY=0x1d4a66;R.setClearColor(SKY);S.fog.color.set(SKY);
const hemi=S.children.find(o=>o.isHemisphereLight);hemi.color.set(0x8fdcff);hemi.groundColor.set(0x8a2f7a);hemi.intensity=1;
sun.color.set(0xb9a8ff);sun.intensity=.55;
// светятся все яркие цвета: один канал FF
dmat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n if(max(vColor.r,max(vColor.g,vColor.b))>.98&&min(vColor.r,min(vColor.g,vColor.b))<.75)gl_FragColor.rgb=vColor;')};dmat.needsUpdate=true;
// тени
let on=true;try{on=localStorage.getItem('kc_shadow')!=='0'}catch(e){}
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=on;sun.shadow.mapSize.set(1024,1024);
const sc=sun.shadow.camera;sc.left=sc.bottom=-45;sc.right=sc.top=45;sc.near=1;sc.far=180;sc.updateProjectionMatrix();sun.shadow.bias=-.0005;sun.shadow.normalBias=.05;S.add(sun.target);
const btn=document.createElement('button');btn.className='tb';btn.textContent=on?'Тени ✓':'Тени ✕';$('ctl').prepend(btn);
btn.onclick=()=>{on=!on;sun.castShadow=on;btn.textContent=on?'Тени ✓':'Тени ✕';try{localStorage.setItem('kc_shadow',on?'1':'0')}catch(e){}};
// уличные предметы: каждый состоит из брусков [x,y,z,ширина,высота,глубина,цвет]
const items=[],boxes=[],rnd=seeded(77),roads=[-36,-18,0,18,36];
const item=(x,z,list,pole)=>{const it={x,z,from:boxes.length,n:list.length,flat:false,pole};boxes.push(...list);items.push(it);return it};
const lines=[];
for(const v of roads)for(const along of[0,1]){ // along: вдоль какой оси идёт дорога
 const at=(t,off,y,len,h,w,c)=>along?[v+off,y,t,w,h,len,c]:[t,y,v+off,len,h,w,c];
 // столбы с фонарями и вывесками по одной стороне
 let prev=null;for(let i=0;i<6;i++)for(const d of[-4.5,4.5]){const t=-45+i*18+d,L=[at(t,2.85,2.8,.2,5.6,.2,0x4a3f38),at(t,2.85,5.2,.12,.12,1.3,0x4a3f38),at(t,2.1,4.9,.5,.1,.8,0x2b323c),at(t,1.9,4.78,.34,.16,.34,d<0?0x5ff4ff:0xff5fc8)];
  if(rnd()<.3)L.push(at(t+.3,2.85,3.3,.35,1.5,.14,[0xff3da6,0x35f2ff,0x9dff6a,0xffb300][rnd()*4|0]));
  const it=item(along?v+2.85:t,along?t:v+2.85,L,1);if(prev)lines.push([prev,it,along]);prev=it}
 // машины у обочин
 for(let i=0;i<6;i++){if(rnd()<.45)continue;const t=-45+i*18+(rnd()*6-3),off=rnd()<.5?-1.35:1.35,c=[0xc0392b,0x2e6fb0,0xe2d9c4,0x2b323c,0xd08a1e,0x27856a][rnd()*6|0];
  item(along?v+off:t,along?t:v+off,[at(t,off,.55,2.3,.5,1.1,c),at(t-.15,off,1.02,1.2,.46,1,0x456a8c),at(t-.15,off,1.29,1.25,.1,1.05,c),at(t-.75,off,.28,.45,.45,1.2,0x17191c),at(t+.75,off,.28,.45,.45,1.2,0x17191c),at(t+1.16,off,.6,.06,.16,.8,0xffd97a)])}
}
// провода
const wireAt=lines.map(([a,b,along])=>{const from=boxes.length;for(const o of[-.45,.45])boxes.push(along?[a.x+o,5.3,(a.z+b.z)/2,.04,.04,b.z-a.z,0x1d1f24]:[(a.x+b.x)/2,5.3,a.z+o,b.x-a.x,.04,.04,0x1d1f24]);return{a,b,from}});
// переходы
for(const x of roads)for(const z of roads)for(const s of[-3.6,3.6])for(let k=-2;k<=2;k++){boxes.push([x+k*.9,.03,z+s,.45,.2,1.6,0xd9dde2],[x+s,.03,z+k*.9,1.6,.2,.45,0xd9dde2])}
const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),dmat,boxes.length),o=new T.Object3D(),col=new T.Color();mesh.frustumCulled=false;mesh.name='street';
const put=(i,k=1)=>{const b=boxes[i];o.position.set(b[0],b[1]*k,b[2]);o.scale.set(b[3],b[4]*k,b[5]);o.updateMatrix();mesh.setMatrixAt(i,o.matrix)};
boxes.forEach((b,i)=>{put(i);mesh.setColorAt(i,col.set(b[6]))});S.add(mesh);
// ---- дальний мегаполис, пагоды и летающие джонки ----
const cv=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));return new T.CanvasTexture(c)};
S.background=cv(4,256,g=>{const q=g.createLinearGradient(0,0,0,256);q.addColorStop(0,'#140f33');q.addColorStop(.35,'#3b2466');q.addColorStop(.65,'#1d4a66');q.addColorStop(1,'#1d4a66');g.fillStyle=q;g.fillRect(0,0,4,256)});
S.fog.near=70;S.fog.far=240;
const wins=['#35f2ff','#ff6ad5','#ffd97a'].map(c=>new T.MeshBasicMaterial({map:cv(64,256,g=>{g.fillStyle='#101a36';g.fillRect(0,0,64,256);for(let y=4;y<256;y+=7)for(let x=4;x<60;x+=8)if(rnd()<.35){g.fillStyle=rnd()<.8?c:'#cfe8ff';g.fillRect(x,y,4,3)}})}));
const cube=new T.BoxGeometry(1,1,1),add=(geo,m,x,y,z,w,h,d,p=S)=>{const q=new T.Mesh(geo,m);q.position.set(x,y,z);q.scale.set(w,h,d);p.add(q);return q},flat=c=>new T.MeshBasicMaterial({color:c});
for(let i=0;i<56;i++){const a=i/56*6.283+rnd()*.08,q=105+rnd()*45,h=22+rnd()*rnd()*60,w=7+rnd()*8,x=Math.sin(a)*q,z=Math.cos(a)*q;
 add(cube,wins[i%3],x,h/2-1,z,w,h,w);if(i%4==0)add(cube,flat(i%8?0x35f2ff:0xff3da6),x,h-.6,z,w+.4,.7,w+.4)}
const red=flat(0xd92b45),glow=flat(0xff6a7a),eave=new T.CylinderGeometry(.3,.75,1,4);eave.rotateY(Math.PI/4);
for(const[x,z]of[[-73,-73],[73,73]]){add(cube,wins[2],x,4,z,9,8,9);
 for(let i=0;i<5;i++){const y=9+i*5,w=11-i*1.4;add(cube,wins[2],x,y,z,w*.55,3.4,w*.55);add(eave,red,x,y+2.3,z,w,1.6,w);add(cube,glow,x,y+1.5,z,w*1.02,.15,w*1.02)}
 add(cube,glow,x,37,z,.35,8,.35)}
const sail=new T.BufferGeometry();sail.setAttribute('position',new T.Float32BufferAttribute([0,0,0, 2.6,.3,0, .3,4.2,0],3));sail.computeVertexNormals();
const sm=new T.MeshBasicMaterial({color:0xc2452f,side:T.DoubleSide}),boats=[0,1,2,3].map(i=>{const b=new T.Group();S.add(b);
 add(cube,flat(0x2a2440),0,0,0,5,.8,1.6,b);add(cube,flat(0xd9d4e8),0,.55,0,5.4,.25,1.9,b);add(cube,flat(0x35f2ff),0,-.5,0,3.5,.15,1,b);
 add(sail,sm,-.6,.7,0,1,1,1,b);add(sail,sm,1.4,.7,0,.65,.7,1,b);return b});
// пятна неона на асфальте под фонарями
const poolTex=cv(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,64,64)});
const pg=new T.PlaneGeometry(1,1);pg.rotateX(-Math.PI/2);
for(const it of items)if(it.pole){const c=boxes[it.from+3][6];it.pool=add(pg,new T.MeshBasicMaterial({map:poolTex,color:c,transparent:true,opacity:.45,blending:T.AdditiveBlending,depthWrite:false}),it.x,.2,it.z,5,1,5)}
(function fly(t){requestAnimationFrame(fly);boats.forEach((b,i)=>{const a=(t||0)*.00005+i*1.57,q=38+i*9;b.position.set(Math.cos(a)*q,19+i*3+Math.sin(a*9)*.6,Math.sin(a)*q);b.rotation.y=-a-1.57})})();
const restore=()=>{items.forEach(it=>{it.flat=false;if(it.pool)it.pool.visible=true});boxes.forEach((b,i)=>put(i));mesh.instanceMatrix.needsUpdate=true};
const oldReset=reset;reset=function(){oldReset.apply(this,arguments);restore()};
// бойцы давят машины и столбы; тени следуют за игроком
let frame=0;(function tick(){requestAnimationFrame(tick);const r=robots[0];
 for(const it of items){if(it.flat||r.dead||r.pos.y>1.5||Math.hypot(it.x-r.pos.x,it.z-r.pos.z)>1.5*(r.s||1))continue;
  it.flat=true;if(it.pool)it.pool.visible=false;for(let i=0;i<it.n;i++)put(it.from+i,.12);
  if(it.pole)for(const w of wireAt)if(w.a===it||w.b===it){o.scale.set(0,0,0);o.updateMatrix();mesh.setMatrixAt(w.from,o.matrix);mesh.setMatrixAt(w.from+1,o.matrix)}
  mesh.instanceMatrix.needsUpdate=true;dust(it.x,.2,it.z,6)}
 sun.target.position.copy(r.pos);sun.position.set(r.pos.x+35,r.pos.y+38,r.pos.z+20);
 if(frame++%30===0)S.traverse(m=>{if(m.isMesh&&m.material.isMeshLambertMaterial){m.castShadow=true;m.receiveShadow=true}})})();
})();
