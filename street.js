// ---- вечерний свет, тени и уличные детали ----
(()=>{
// свет
const SKY=0xa98b9f;R.setClearColor(SKY);S.fog.color.set(SKY);
const hemi=S.children.find(o=>o.isHemisphereLight);hemi.color.set(0xb4bcff);hemi.groundColor.set(0x5a423a);hemi.intensity=.75;
sun.color.set(0xffb478);sun.intensity=.95;
// горящие окна и фонари светятся (цвет 0xffd97a)
dmat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n if(vColor.r>.95&&vColor.g>.8&&vColor.b>.4&&vColor.b<.55)gl_FragColor.rgb=vColor;')};dmat.needsUpdate=true;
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
 let prev=null;for(let i=0;i<6;i++)for(const d of[-4.5,4.5]){const t=-45+i*18+d,L=[at(t,2.85,2.8,.2,5.6,.2,0x4a3f38),at(t,2.85,5.2,.12,.12,1.3,0x4a3f38),at(t,2.1,4.9,.5,.1,.8,0x2b323c),at(t,1.9,4.78,.34,.16,.34,0xffd97a)];
  if(rnd()<.3)L.push(at(t+.3,2.85,3.3,.35,1.5,.14,[0xd9463b,0x2e8fc0,0x2fa06c,0xe0a020][rnd()*4|0]));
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
const restore=()=>{items.forEach(it=>it.flat=false);boxes.forEach((b,i)=>put(i));mesh.instanceMatrix.needsUpdate=true};
const oldReset=reset;reset=function(){oldReset.apply(this,arguments);restore()};
// бойцы давят машины и столбы; тени следуют за игроком
let frame=0;(function tick(){requestAnimationFrame(tick);const r=robots[0];
 for(const it of items){if(it.flat||r.dead||r.pos.y>1.5||Math.hypot(it.x-r.pos.x,it.z-r.pos.z)>1.5*(r.s||1))continue;
  it.flat=true;for(let i=0;i<it.n;i++)put(it.from+i,.12);
  if(it.pole)for(const w of wireAt)if(w.a===it||w.b===it){o.scale.set(0,0,0);o.updateMatrix();mesh.setMatrixAt(w.from,o.matrix);mesh.setMatrixAt(w.from+1,o.matrix)}
  mesh.instanceMatrix.needsUpdate=true;dust(it.x,.2,it.z,6)}
 sun.target.position.copy(r.pos);sun.position.set(r.pos.x+35,r.pos.y+38,r.pos.z+20);
 if(frame++%30===0)S.traverse(m=>{if(m.isMesh&&m.material.isMeshLambertMaterial){m.castShadow=true;m.receiveShadow=true}})})();
})();
