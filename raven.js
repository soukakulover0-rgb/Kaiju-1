// ---- «Ворон»: чёрный мех людей (пока только модель, для просмотра в одиночной игре) ----
const RAVEN={show:true,scale:1.1};
(()=>{
const ph=(c,s)=>new T.MeshPhongMaterial({color:c,specular:s||0x8899bb,shininess:55,flatShading:true});
const A=ph(0x343a48),B=ph(0x535d72),C=ph(0x7b879d,0xccddff),D=ph(0x14161c,0x333333),R=new T.MeshBasicMaterial({color:0xff2233});
const put=(g,m,x,y,z,p,rx,ry,rz)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,rz||0);p.add(o);return o};
// клин: брусок, у которого верх шире или уже низа
const wedge=(w,h,d,tx,tz,m,x,y,z,p,rx,ry,rz)=>{const g=new T.BoxGeometry(w,h,d),a=g.attributes.position;for(let i=0;i<a.count;i++)if(a.getY(i)>0){a.setX(i,a.getX(i)*tx);a.setZ(i,a.getZ(i)*tz)}return put(g,m,x,y,z,p,rx,ry,rz)};
const cyl=(r1,r2,h,m,x,y,z,p,rx,rz)=>put(new T.CylinderGeometry(r1,r2,h,10),m,x,y,z,p,rx,0,rz);
const cable=(pts,r,p)=>put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),24,r,6),D,0,0,0,p);
const grp=(p,x,y,z,rz)=>{const o=new T.Group();o.position.set(x,y,z);o.rotation.z=rz||0;p.add(o);return o};
const root=new T.Group(),torso=grp(root,0,0,0),vents=[];
for(const s of[-1,1]){
 const leg=grp(root,s*1.5,0,0,s*.05);
 wedge(1.8,.85,3,.7,.6,B,0,.45,.3,leg);for(const q of[-.35,.35])wedge(.4,.45,1,.2,.3,C,q,.25,1.8,leg,.15);wedge(.4,.4,.9,.2,.4,C,0,.25,-1.2,leg,-.2);
 cyl(.3,.3,.9,D,0,.9,0,leg);wedge(1.15,3,1.5,1.55,1.35,A,0,2.7,0,leg);wedge(.9,2.6,.8,1.4,1.2,D,0,2.8,-.9,leg);wedge(1.5,1.8,.5,.5,.6,B,0,3.5,1.05,leg,.08);wedge(.9,3.2,.4,1.5,1,B,0,2.4,.95,leg,.04);wedge(.12,2.4,.1,1,1,R,s*.56,2.6,.2,leg);
 cyl(.8,.8,1.9,D,0,4.45,0,leg,0,Math.PI/2);wedge(1.1,1.9,.8,.1,.3,C,0,4.9,1.15,leg,.2);
 wedge(1.3,2.8,1.6,1.45,1.4,A,0,5.9,-.05,leg);wedge(.55,3,2.2,1,.6,B,s*1.15,5.9,0,leg,0,0,-s*.1);wedge(1.2,2,.4,1.3,1,B,0,6,1,leg,-.08);cyl(.14,.14,2.6,C,0,5.7,-.9,leg,.12);
 // плечо и рука
 wedge(2.6,1.9,2.8,.55,.65,A,s*2.7,11.3,0,torso,0,0,-s*.32);wedge(2.4,.45,2.5,.65,.65,C,s*3,12.25,0,torso,0,0,-s*.32);wedge(2.1,.9,3,.9,.8,B,s*3.2,10.4,0,torso,0,0,-s*.45);
 for(const z of[-.5,.4])wedge(.3,1.3,.5,.05,.2,B,s*3.2,12.4,z,torso,0,0,-s*.5);
 wedge(1.25,2.2,1.5,1.3,1.3,D,s*2.75,9.6,0,torso,0,0,s*.08);cyl(.65,.65,1.5,B,s*2.95,8.5,0,torso,0,Math.PI/2);
 wedge(1.8,2.5,2,.65,.65,A,s*3,7.4,.25,torso,-.12);wedge(.4,2.8,2,1,.4,B,s*4,7.8,.2,torso);
 wedge(1.2,.9,1.2,.9,.9,B,s*3,5.9,.45,torso);for(const q of[-.38,0,.38])wedge(.28,1.1,.34,1.8,1.5,C,s*3+q,5,.7,torso,-.25);
 // ствол-крыло: казённик, два рельса, свечение между ними, дульный блок и трубы
 const gun=grp(torso,s*5.3,10.4,-1.6,s*.24);
 wedge(1.9,3.6,2.1,.7,.75,A,0,3,0,gun);wedge(.6,3.4,2.4,.3,.5,B,s*1.1,3.2,0,gun);
 for(const q of[-.34,.34]){wedge(.55,8.4,1.2,1,1,A,q*1.3,-2.6,0,gun);wedge(.3,8,.15,1,1,C,q*1.3,-2.6,.68,gun)}
 wedge(.16,7.4,.25,1,1,R,0,-2.4,.1,gun);for(const y of[.6,-2,-4.6])wedge(1.8,.6,1.5,1,1,B,0,y,0,gun);
 wedge(1.9,1.5,1.6,.75,.85,D,0,-7,0,gun);wedge(.3,1.2,.5,4,1.5,C,0,-8.1,0,gun);
 for(const q of[-.3,.35]){cyl(.26,.34,1.7,D,q,5.2,-.2,gun);cyl(.32,.32,.2,C,q,6.1,-.2,gun);vents.push([gun,q,6.3,-.2])}
 wedge(3.4,.9,1,1,1,D,s*3.5,10.8,-1.3,torso,0,0,-s*.15);wedge(1.6,3,1.2,1.3,1,D,s*1.6,11.3,-1.8,torso,0,0,-s*.3);cyl(.45,.6,2,B,s*1.5,12.9,-2,torso,-.35,-s*.3);wedge(1,3.2,.5,1.8,1,B,s*1.9,6.4,-.2,root,0,0,s*.2);
 cable([[s*.4,12,-.8],[s*1.6,14.2,-1.5],[s*3.2,14,-1.8],[s*4.2,12.6,-1.7]],.16,torso);
 cable([[s*.8,10.4,.9],[s*2,9.2,.6],[s*1.6,8,-.6],[s*.7,7.6,-.9]],.13,torso);
 wedge(1.25,1,.5,1.3,.6,B,s*.75,10.7,1.05,torso,-.15,s*.3,s*.25);
 wedge(.5,1.6,.3,.3,1,C,s*.55,12.9,-.5,torso,-.5,0,-s*.35);
 put(new T.BoxGeometry(.42,.09,.08),R,s*.17,12.28,.66,torso,0,0,s*.45);
}
wedge(3.2,1.5,2.2,1.15,1.1,A,0,7.4,0,root);wedge(.7,2.4,.35,2,1,B,0,6.3,.95,root,-.1);
for(const[x,h]of[[-.8,3],[0,3.8],[.8,2.6]])wedge(.9,h*1.4,.2,1.5,1,D,x*1.2,7.2-h*.7,-1.4,root,.18);
for(const[y,w]of[[8.2,2.4],[8.65,2],[9.1,2.4]])wedge(w,.42,1.8,.9,.9,D,0,y,0,torso);
wedge(2.8,2.6,2.3,1.5,1.15,A,0,10.3,0,torso);for(const q of[-1,1])wedge(1.5,1.3,.6,1.25,.7,B,q*.95,10.75,1.3,torso,-.15,q*.25,q*.2);wedge(2.6,2.8,1.4,.8,.8,D,0,10.6,-1.6,torso);wedge(.5,1.4,.2,2,1,D,0,10,1.3,torso);wedge(.14,1,.08,2.5,1,R,0,10,1.43,torso);
wedge(1.9,.5,1.4,.6,.7,B,0,11.6,0,torso);wedge(2,2,.9,.7,.7,B,0,10.4,-1.1,torso);
wedge(.75,.9,1,1.25,.85,A,0,12.35,.1,torso);wedge(.5,.4,.5,1.7,1.4,C,0,11.85,.4,torso);wedge(.16,.7,1.1,.2,.5,C,0,13.1,0,torso);
bake(root);
const g=new T.Group();g.add(root);g.scale.setScalar(RAVEN.scale);g.visible=false;S.add(g);
const puffs=[];for(const v of vents)for(let k=0;k<5;k++){const m=new T.Mesh(new T.IcosahedronGeometry(.45,0),new T.MeshBasicMaterial({color:0xdde4ee,transparent:true,depthWrite:false}));g.add(m);puffs.push({m,v,k})}
// свободное место рядом со стартом: лучи сверху не должны попадать в дома
const spot=()=>{const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
 for(const[x,z]of[[-9,45],[1,48],[-19,48],[3,57],[-21,57],[-9,37],[-9,68]]){if([[0,0],[4,0],[-4,0],[0,2],[0,-2]].every(([a,c])=>{ray.set(new T.Vector3(x+a,60,z+c),down);return!ray.intersectObject(vox).length}))return[x,z]}
 return[-9,68]};
let placed=false,last=0,t=0;const w=new T.Vector3();
const tick=now=>{requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
 g.visible=RAVEN.show&&!net.live;if(!g.visible)return;
 if(!placed){vox.updateMatrixWorld();const[x,z]=spot();g.position.set(x,0,z);placed=true}
 torso.position.y=Math.sin(t*1.6)*.12;g.updateMatrixWorld(true);
 for(const p of puffs){const q=(t*.45+p.k/5)%1,[gun,x,y,z]=p.v;gun.localToWorld(w.set(x,y,z));g.worldToLocal(w);
  p.m.position.set(w.x+Math.sin(p.k*2+t)*q*.5,w.y+q*3.2,w.z);p.m.scale.setScalar(.4+q*1.6);p.m.material.opacity=.3*(1-q)}};
requestAnimationFrame(tick);
})();
