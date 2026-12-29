// ---- сцена ----
const R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));document.body.prepend(R.domElement);R.setClearColor(0x1d4a66);
const S=new T.Scene();S.fog=new T.Fog(0x9fc4e8,70,190);
S.add(new T.HemisphereLight(0xffffff,0x445566,.85));
const sun=new T.DirectionalLight(0xffffff,.8);sun.position.set(30,60,20);S.add(sun);
const mats={};const mat=c=>mats[c]||(mats[c]=new T.MeshLambertMaterial({color:c}));
function plane(w,d,c,x,y,z){const m=new T.Mesh(new T.BoxGeometry(w,.2,d),mat(c));m.position.set(x,y,z);S.add(m);return m}
plane(160,160,0x171c2e,0,-.1,0);
for(const v of[-54,-36,-18,0,18,36,54]){plane(.12,150,0x586080,v,.02,0);plane(150,.12,0x586080,0,.02,v)}
// ---- воксельные дома ----
for(let i=0;i<6;i++)for(let j=0;j<6;j++)plane(13,13,0x343a58,-45+i*18,.05,-45+j*18);
let sp=[],N=0,hp,px,py,pz,bi,vox,hp0,m0,c0,deco=[],dStart,dCount,citySeed;
const voxMat=new T.MeshLambertMaterial(),dummy=new T.Object3D(),tc=new T.Color(),gone=new T.Matrix4().makeScale(0,0,0),dmat=new T.MeshLambertMaterial();
// ---- неоновые вывески: гаснут, если разрушен любой блок под ними ----
const signMats={},signGeo=new T.PlaneGeometry(1,1),WORDS=['酒','寿司','電脳','ホテル','ラーメン','カラオケ','怪獣注意'],NEON=['#ff3da6','#35f2ff','#ffb300','#ff4a3d','#9dff6a'];
let signs=[],signAt=new Map();
function signMat(word,c){return signMats[word+c]||(signMats[word+c]=(()=>{const v=document.createElement('canvas'),n=word.length;v.width=80;v.height=n*64+24;const g=v.getContext('2d');
 g.fillStyle='#0d0a1c';g.fillRect(0,0,80,v.height);g.strokeStyle=g.shadowColor=c;g.lineWidth=5;g.shadowBlur=12;g.strokeRect(4,4,72,v.height-8);
 g.fillStyle=c;g.font='bold 52px sans-serif';g.textAlign='center';g.textBaseline='middle';
 [...word].forEach((ch,i)=>{g.save();g.translate(40,44+i*64);if(ch=='ー')g.rotate(Math.PI/2);g.fillText(ch,0,0);g.restore()});
 return new T.MeshBasicMaterial({map:new T.CanvasTexture(v)})})())}
// ---- большие экраны: ролики меняются, гаснут вместе со стеной ----
let adMats,adStep=0;
function makeAds(){const mk=(bg,text,tc_,draw)=>{const v=document.createElement('canvas');v.width=160;v.height=120;const g=v.getContext('2d');
 const fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},oval=(c,x,y,a,b)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
 fill(bg,0,0,160,120);draw(fill,oval);g.fillStyle=tc_;g.font='bold 22px sans-serif';g.textAlign='center';g.fillText(text,80,112);
 return new T.MeshBasicMaterial({map:new T.CanvasTexture(v)})};
 return[mk('#ffd23f','新味！','#7a1f5c',(f,o)=>{o('#127d78',80,48,48,46);o('#ffe1c8',80,58,34,34);o('#127d78',68,30,34,14);for(const x of[65,96]){o('#1c2a55',x,58,7,11);o('#fff',x+2,54,3,3)}o('#e0527a',80,78,7,3)}),
 mk('#c8203c','ラーメン','#fff',(f,o)=>{o('#fff',80,52,46,38);f('#c8203c',30,12,100,40);o('#ffcf5a',80,52,44,10);for(let x=55;x<110;x+=9)f('#ffe9a8',x,20,4,30);o('#7ac943',62,50,9,5)}),
 mk('#141414','怪獣警報','#ffd400',f=>{for(let x=0;x<160;x+=32){f('#ffd400',x,0,16,16);f('#ffd400',x+16,76,16,12)}f('#ff3b30',70,24,20,34);f('#ff3b30',70,64,20,10)}),
 mk('#0a6f9e','ソーダ','#eaffff',(f,o)=>{for(const x of[35,80,125]){f('#8ff6ff',x-13,36,26,52);f('#8ff6ff',x-5,14,10,24);f('#ff3da6',x-13,52,26,18);f('#fff',x-6,10,12,6)}})]}
function addScreen(s,rnd,used){const f=rnd()*4|0,[dx,dz]=[[0,1],[1,0],[0,-1],[-1,0]][f],len=dz?s.nx:s.nz,u0=(len-4)>>1;if(len<4)return;
 const ids=[];for(let y=2;y<5;y++)for(let u=u0;u<u0+4;u++){const x=dx?(dx>0?s.nx-1:0):u,z=dz?(dz>0?s.nz-1:0):u;if(s.ok(x,y,z))ids.push(s.base+(y*s.nz+z)*s.nx+x)}
 if(ids.length<12)return;used[f]=1;adMats=adMats||makeAds();const m=new T.Mesh(signGeo,adMats[rnd()*4|0]);m.userData.ad=rnd()*4|0;m.scale.set(3.9,2.9,1);
 m.position.set(dx?s.x0+(dx>0?s.nx:0)+dx*.4:s.x0+u0+2,3.6,dz?s.z0+(dz>0?s.nz:0)+dz*.4:s.z0+u0+2);m.rotation.y=f*Math.PI/2;S.add(m);signs.push(m);
 for(const i of ids)(signAt.get(i)||signAt.set(i,[]).get(i)).push(m)}
setInterval(()=>{adStep++;for(const m of signs)if(m.userData.ad!==undefined)m.material=adMats[(m.userData.ad+adStep)%4]},2500);
function addSigns(s,rnd,used){for(let t=0;t<7;t++){const f=rnd()*4|0,[dx,dz]=[[0,1],[1,0],[0,-1],[-1,0]][f],word=WORDS[rnd()*WORDS.length|0],h=word.length*.72+.3,rows=Math.ceil(h),color=NEON[rnd()*5|0];
 const x=dx?(dx>0?s.nx-1:0):rnd()*s.nx|0,z=dz?(dz>0?s.nz-1:0):rnd()*s.nz|0;if(used[f])continue;
 const ids=[];for(let y=1;y<=rows;y++)if(s.ok(x,y,z))ids.push(s.base+(y*s.nz+z)*s.nx+x);if(ids.length<rows)continue;used[f]=1;
 const m=new T.Mesh(signGeo,signMat(word,color));m.scale.set(.95,h,1);m.position.set(s.x0+x+.5+dx*.66,1.2+h/2,s.z0+z+.5+dz*.66);m.rotation.y=f*Math.PI/2;S.add(m);signs.push(m);
 for(const i of ids)(signAt.get(i)||signAt.set(i,[]).get(i)).push(m)}}
// генератор с зерном: по одному зерну у всех игроков получается один и тот же город
function seeded(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function buildCity(seed){if(seed===citySeed)return;citySeed=seed;const rnd=seeded(seed);
 for(const m of vox?[vox,...deco]:[]){S.remove(m);m.geometry.dispose();m.dispose()}sp=[];deco=[];N=0;for(const m of signs)S.remove(m);signs=[];signAt.clear();
for(let i=0;i<6;i++)for(let j=0;j<6;j++){const q=rnd(),ty=[0,0,1,1,2,3,3,4,4,5,5,6,6][q*13|0],s={cx:-45+i*18,cz:-45+j*18,ty};
 if(ty==3){s.nx=s.nz=7;s.h1=s.ny=8+(rnd()*4|0)}else if(ty==4){s.nx=s.nz=5;s.h1=s.ny=13+(rnd()*5|0)}else if(ty==5){s.nx=s.nz=s.ny=9;s.h1=3}else if(ty==6){s.nx=10;s.nz=6;s.h1=2;s.h2=5+(rnd()*3|0);s.ny=9+(rnd()*4|0)}else if(ty==0){s.nx=s.nz=4+(rnd()*2|0);s.h1=5+(rnd()*4|0);s.ny=s.h1+(rnd()<.6?1+(rnd()*2|0):0)}else if(ty==1){s.nx=9+(rnd()*2|0);s.nz=7;s.h1=3+(rnd()*2|0);s.ny=s.h1+1}else{s.nx=s.nz=5;s.h1=4+(rnd()*2|0);s.h2=s.h1+3+(rnd()*2|0);s.ny=s.h3=s.h2+2}
 s.ok=(x,y,z)=>{if(x<0||z<0||y<0||x>=s.nx||z>=s.nz)return false;if(ty>2){if(y>=s.ny)return false;if(ty==3)return(x-3)**2+(z-3)**2<=10;if(ty==4)return true;if(ty==5){const n=y/3|0;return x>=n&&z>=n&&x<9-n&&z<9-n}return y<2||(x<4&&y<s.h2)||(x>5&&y<s.ny)}if(ty==2)return y<s.h1||(y<s.h2&&x>0&&x<4&&z>0&&z<4)||(y<s.h3&&x==2&&z==2);if(y<s.h1)return true;if(y>=s.ny)return false;const c=x>0&&z>0&&x<s.nx-1&&z<s.nz-1;return ty==0?c:c&&x%3<2&&z%3<2};
 s.x0=s.cx-s.nx/2;s.z0=s.cz-s.nz/2;s.base=N;s.n=s.nx*s.ny*s.nz;s.ne=0;for(let y=0;y<s.ny;y++)for(let z=0;z<s.nz;z++)for(let x=0;x<s.nx;x++)if(s.ok(x,y,z))s.ne++;s.alive=s.ne;s.dirty=0;N+=s.n;sp.push(s)}
hp=new Int8Array(N).fill(2);px=new Float32Array(N);py=new Float32Array(N);pz=new Float32Array(N);bi=new Uint8Array(N);
vox=new T.InstancedMesh(new T.BoxGeometry(1.002,1.002,1.002),voxMat,N);
vox.instanceMatrix.setUsage(T.DynamicDrawUsage);vox.frustumCulled=false;S.add(vox);
sp.forEach((s,k)=>{const base=new T.Color(s.ty==1?[0x39406a,0x443a68,0x2e4a68][rnd()*3|0]:s.ty==2||s.ty==4?[0x27466e,0x343a72,0x1f5064][rnd()*3|0]:[0x4a3f6c,0x70344f,0x3b4a6e,0x2b5a6c,0x574666][rnd()*5|0]);
 for(let y=0;y<s.ny;y++)for(let z=0;z<s.nz;z++)for(let x=0;x<s.nx;x++){const i=s.base+(y*s.nz+z)*s.nx+x;
  px[i]=s.x0+x+.5;py[i]=.1+y+.5;pz[i]=s.z0+z+.5;bi[i]=k;const ex=s.ok(x,y,z);if(!ex)hp[i]=0;
  const mi=(s.ok(x-1,y,z)?0:1)+(s.ok(x+1,y,z)?0:1)+(s.ok(x,y,z-1)?0:1)+(s.ok(x,y,z+1)?0:1),top=!s.ok(x,y+1,z);
  if(!ex)tc.set(0);else if(top)tc.set(0x2b3048);else tc.copy(base).multiplyScalar(y==0?.7:.94+rnd()*.1);
  vox.setColorAt(i,tc);dummy.position.set(px[i],py[i],pz[i]);dummy.scale.setScalar(ex?1:0);dummy.rotation.set(0,0,0);dummy.updateMatrix();vox.setMatrixAt(i,dummy.matrix)}});
hp0=hp.slice();m0=vox.instanceMatrix.array.slice();c0=vox.instanceColor.array.slice();
// ---- детали домов: у каждой есть кубик-хозяин и она исчезает вместе с ним ----
dStart=new Int32Array(N);dCount=new Uint8Array(N);
sp.forEach((s,k)=>{const L=[],trim=s.ty==2?0x5a6a9a:0x6a5a80,awn=[0xff3d6e,0x2affd5,0xffb300,0x35a2ff][rnd()*4|0],DKC=0x2b323c,glass=()=>{const q=rnd();return q<.3?0xffd97a:q<.45?0x5ff4ff:q<.53?0xff6ad5:q<.8?0x1a2a48:0x27395c};
 for(let y=0;y<s.ny;y++)for(let z=0;z<s.nz;z++)for(let x=0;x<s.nx;x++){if(!s.ok(x,y,z))continue;const i=s.base+(y*s.nz+z)*s.nx+x,top=!s.ok(x,y+1,z);dStart[i]=L.length;
  const add=(ox,oy,oz,w,h,d,c)=>L.push([px[i]+ox,py[i]+oy,pz[i]+oz,w,h,d,c]);
  for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){if(s.ok(x+dx,y,z+dz))continue;
   const f=(a,v,o,w,h,t,c)=>add(dx?dx*(.5+o):a,v,dz?dz*(.5+o):a,dx?t:w,h,dx?w:t,c),u=dx?z:x,mid=(dx?s.nz:s.nx)>>1;
   if(y==0){if(dz==1&&u==mid){f(0,-.05,.02,.78,.9,.06,trim);f(0,-.1,.05,.6,.8,.06,0x5a3a26);f(.18,-.1,.09,.07,.07,.04,0xffd34a);f(0,.46,.2,.95,.08,.42,DKC)}
    else{f(0,-.08,.02,.86,.66,.05,DKC);f(0,-.08,.05,.74,.54,.04,0x8ff6ff);f(0,.34,.17,1,.09,.36,u%2?awn:trim)}}
   else if(s.ty>=2&&s.ty<=4){f(0,0,.02,.82,.82,.05,glass());f(0,0,.06,.05,.86,.04,trim);f(0,-.46,.04,1.02,.08,.08,trim)}
   else if(s.ty==1||u%2){f(0,.02,.02,.64,.68,.05,trim);f(0,.02,.05,.5,.54,.04,glass());f(0,.02,.08,.04,.54,.03,trim);f(0,-.36,.09,.74,.08,.18,trim);
    if(s.ty==0&&y>1&&rnd()<.14){f(0,-.42,.18,.9,.09,.36,0x8b9099);f(0,-.14,.34,.9,.06,.04,DKC);for(const a of[-.4,0,.4])f(a,-.27,.34,.04,.26,.04,DKC)}}
   if(top)f(0,.56,-.07,1.04,.14,.16,y==s.ny-1?(k%2?0x35f2ff:0xff3da6):trim)}
  if((s.ty==3&&(x==0||x==6||z==0||z==6))||(s.ty==4&&(x==0||x==4)&&(z==0||z==4)))add(x<s.nx/2?-.52:.52,0,z<s.nz/2?-.52:.52,.14,1,.14,[0x35f2ff,0xff3da6,0xffb300][k%3]);
  if(top){const q=rnd();if(q<.07){add(0,.66,0,.6,.32,.5,0xbfc4c9);add(0,.84,0,.36,.04,.36,DKC)}else if(q<.11){add(.2,.72,.2,.22,.44,.22,0x9a5a44);add(.2,.98,.2,.3,.08,.3,DKC)}
   if(y==s.ny-1){if(s.ty==2||(s.ty==4&&x==2&&z==2)){add(0,1.6,0,.08,2.2,.08,DKC);add(0,1.9,0,.6,.05,.05,DKC);add(0,2.76,0,.18,.18,.18,0xff3b30)}
    else if(s.ty!=4&&(s.ty==0?x==2&&z==2:x==3&&z==3)){for(const a of[-.28,.28])for(const b of[-.28,.28])add(a,.75,b,.08,.5,.08,DKC);add(0,1.35,0,.8,.75,.8,0x8a6a48);add(0,1.35,0,.84,.08,.84,DKC);add(0,1.79,0,.9,.14,.9,0x5d4634)}}}
  dCount[i]=L.length-dStart[i]}
 const g=new T.BoxGeometry(1,1,1);g.boundingSphere=new T.Sphere(new T.Vector3(s.cx,s.ny/2,s.cz),Math.hypot(s.nx,s.ny+6,s.nz));
 const m=new T.InstancedMesh(g,dmat,L.length);dummy.rotation.set(0,0,0);
 L.forEach((q,k)=>{dummy.position.set(q[0],q[1],q[2]);dummy.scale.set(q[3],q[4],q[5]);dummy.updateMatrix();m.setMatrixAt(k,dummy.matrix);m.setColorAt(k,tc.set(q[6]))});
 m.userData.m0=m.instanceMatrix.array.slice();m.userData.c0=m.instanceColor.array.slice();S.add(m);deco.push(m);const used={};addScreen(s,rnd,used);addSigns(s,rnd,used)});
}
buildCity(rnd()*1e9|0);
function decoHit(i,dead){if(dead&&signAt.has(i))for(const m of signAt.get(i))m.visible=false;if(!dCount[i])return;const m=deco[bi[i]];for(let k=dStart[i],e=k+dCount[i];k<e;k++){if(dead)m.setMatrixAt(k,gone);else for(let j=k*3;j<k*3+3;j++)m.instanceColor.array[j]*=.7}
 if(dead)m.instanceMatrix.needsUpdate=true;else m.instanceColor.needsUpdate=true}
function decoReset(){for(const m of signs)m.visible=true;for(const m of deco){m.instanceMatrix.array.set(m.userData.m0);m.instanceColor.array.set(m.userData.c0);m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}}
function solidAt(x,y,z){for(const s of sp){if(!s.alive)continue;const lx=Math.floor(x-s.x0),lz=Math.floor(z-s.z0),ly=Math.floor(y-.1);
 if(lx>=0&&lz>=0&&ly>=0&&lx<s.nx&&lz<s.nz&&ly<s.ny&&hp[s.base+(ly*s.nz+lz)*s.nx+lx]>0)return true}return false}
// ---- обломки (кольцевой пул) ----
const M=350,D=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial(),M);D.frustumCulled=false;S.add(D);
const dp=new Float32Array(M*3),dv=new Float32Array(M*3),dr=new Float32Array(M*3),dw=new Float32Array(M*3),dl=new Float32Array(M),ds=new Float32Array(M);let dn=0;
for(let k=0;k<M;k++){D.setColorAt(k,tc.set(0x888888));dummy.scale.set(0,0,0);dummy.updateMatrix();D.setMatrixAt(k,dummy.matrix)}
function spawn(i,fx,fz){const k=dn++%M,j=k*3,a=vox.instanceColor.array;
 dp[j]=px[i];dp[j+1]=py[i];dp[j+2]=pz[i];dv[j]=fx*(5+rnd()*7)+(rnd()-.5)*4;dv[j+1]=(fx||fz?3:0)+rnd()*6;dv[j+2]=fz*(5+rnd()*7)+(rnd()-.5)*4;
 dr[j]=dr[j+1]=dr[j+2]=rnd()*3;dw[j]=(rnd()-.5)*14;dw[j+1]=(rnd()-.5)*14;dw[j+2]=(rnd()-.5)*14;dl[k]=3+rnd()*2;ds[k]=.4+rnd()*.45;
 D.setColorAt(k,tc.setRGB(a[i*3],a[i*3+1],a[i*3+2]));D.instanceColor.needsUpdate=true}
function updDebris(dt){for(let k=0;k<M;k++){let s=0;const j=k*3;
 if(dl[k]>0){dl[k]-=dt;dv[j+1]-=30*dt;dp[j]+=dv[j]*dt;dp[j+1]+=dv[j+1]*dt;dp[j+2]+=dv[j+2]*dt;dr[j]+=dw[j]*dt;dr[j+1]+=dw[j+1]*dt;dr[j+2]+=dw[j+2]*dt;
  if(dp[j+1]<ds[k]/2+.1){dp[j+1]=ds[k]/2+.1;dv[j+1]*=-.35;if(Math.abs(dv[j+1])<1.2)dv[j+1]=0;dv[j]*=.6;dv[j+2]*=.6;dw[j]*=.5;dw[j+1]*=.5;dw[j+2]*=.5}
  s=ds[k]*Math.min(1,dl[k])}
 dummy.position.set(dp[j],dp[j+1],dp[j+2]);dummy.rotation.set(dr[j],dr[j+1],dr[j+2]);dummy.scale.setScalar(s);dummy.updateMatrix();D.setMatrixAt(k,dummy.matrix)}
 D.instanceMatrix.needsUpdate=true}
function kill(i,own,fx,fz){hp[i]=0;decoHit(i,1);const s=sp[bi[i]];s.alive--;s.dirty=1;dummy.position.set(px[i],py[i],pz[i]);dummy.scale.set(0,0,0);dummy.updateMatrix();vox.setMatrixAt(i,dummy.matrix);vox.instanceMatrix.needsUpdate=true;spawn(i,fx,fz);if(own)own.score++}
function smash(c,Rd,own,fx,fz,full){if(own&&full>=2&&typeof bossHit==='function')bossHit(c,Rd,own);const R2=Rd*Rd,a=vox.instanceColor.array;let n=0;
 for(const s of sp){if(!s.alive||c.x<s.x0-Rd||c.x>s.x0+s.nx+Rd||c.z<s.z0-Rd||c.z>s.z0+s.nz+Rd)continue;
  for(let i=s.base,e=s.base+s.n;i<e;i++){if(hp[i]<=0)continue;const dx=px[i]-c.x,dy=py[i]-c.y,dz=pz[i]-c.z,d=dx*dx+dy*dy+dz*dz;if(d>R2)continue;
   hp[i]-=d<R2*.4?full:1;n++;if(hp[i]<=0)kill(i,own,fx,fz);else{decoHit(i);a[i*3]*=.7;a[i*3+1]*=.7;a[i*3+2]*=.7;vox.instanceColor.needsUpdate=true}}}
 if(n){shake=Math.min(1.2,shake+.04+n*.004);emit('smash',{p:own&&own.idx,n});if(own)lastOwn=own}return n}
function support(){for(const s of sp){if(!s.dirty)continue;s.dirty=0;const L=s.nx*s.nz;
 for(let y=s.ny-1;y>=1;y--)for(let z=0;z<s.nz;z++)for(let x=0;x<s.nx;x++){const i=s.base+(y*s.nz+z)*s.nx+x;if(hp[i]>0&&hp[i-L]<=0){kill(i,null,0,0);s.dirty=1}}}}
// ---- граница города: стена с башнями, парк, река и горы ----
{const WALL=60.6,put=(geo,color,list,opt)=>{const m=new T.InstancedMesh(geo,new T.MeshLambertMaterial(Object.assign({color},opt)),list.length);
 list.forEach(([x,y,z,w,h,d,ry=0],i)=>{dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,ry,0);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)});m.frustumCulled=false;S.add(m)};
 const cube=new T.BoxGeometry(1,1,1),wall=[],cap=[],teeth=[],hazard=[],dark=[],tower=[],roof=[],lamp=[],trunk=[],leaf=[],grass=[],peak=[];
 // четыре стороны: a — вдоль стены, o — наружу от центра
 for(const[sx,sz]of[[0,1],[0,-1],[1,0],[-1,0]]){const add=(L,a,o,y,w,h,d)=>L.push(sx?[sx*o,y,a,d,h,w]:[a,y,sz*o,w,h,d]);
  add(wall,0,WALL,.9,121.2,1.8,1);add(cap,0,WALL,1.9,121.6,.25,1.4);add(grass,0,71,.05,162,.2,19.6);
  for(let a=-58;a<=58;a+=2){add(teeth,a,WALL,2.25,1,.5,1.2);add(a%4?hazard:dark,a,WALL-.55,.35,2,.4,.12)}
  for(let a=-40;a<=40;a+=20){add(tower,a,WALL+.2,1.6,2.2,3.2,2.2);add(roof,a,WALL+.2,3.35,2.7,.35,2.7);add(lamp,a,WALL+.2,3.75,.5,.45,.5)}
  for(let a=-72;a<=72;a+=4.5){const o=64+rnd()*13,p=a+rnd()*2,k=.8+rnd()*.7;add(trunk,p,o,.7*k,.4,1.4*k,.4);add(leaf,p,o,2*k,1.8*k,1.8*k,1.8*k)}}
 for(const x of[-1,1])for(const z of[-1,1]){tower.push([x*WALL,2.2,z*WALL,4,4.4,4]);roof.push([x*WALL,4.6,z*WALL,4.8,.5,4.8]);lamp.push([x*WALL,5.2,z*WALL,.9,.8,.9])}
 put(cube,0x3c4266,wall);put(cube,0x262b45,cap);put(cube,0x3c4266,teeth);put(cube,0xf1c40f,hazard);put(cube,0x22262b,dark);put(cube,0x4a4f78,tower);put(cube,0xb02a48,roof,{emissive:0x400818});put(cube,0xff5a3c,lamp,{emissive:0xaa2a10});
 put(cube,0x1d4448,grass);put(cube,0x6b4a32,trunk);put(new T.IcosahedronGeometry(.75,0),0xd9679f,leaf,{flatShading:true,emissive:0x3a0c28});
 // вода под всей картой: видна там, где заканчивается суша
 plane(600,600,0x0f2c4a,0,-.5,0)}
