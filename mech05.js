// Мех 05 для three.js. Оси: x вбок, y вверх, z вперёд
function mech05Data() {
  const A='#6e6758',D='#303136',N='#333d50',M='#8b8a85',R='#b02a24',W='#d8d6ca',Y='#d09530';
  const PIVOT={torso:[0,3.3,0]}, PARENT={}, DATA={torso:{}};
  let part='torso', BEND=null;
  const joint=(n,parent,p)=>{PIVOT[n]=p;PARENT[n]=parent;DATA[n]={};part=n};
  function tri(c,a,b,d,mid){
    if(BEND){[a,b,d,mid]=[a,b,d,mid].map(BEND)} // разворачивает грань наружу
    const u=b.map((v,i)=>v-a[i]),w=d.map((v,i)=>v-a[i]);
    const n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
    if(n.reduce((s,v,i)=>s+v*((a[i]+b[i]+d[i])/3-mid[i]),0)<0)[b,d]=[d,b];
    (DATA[part][c]=DATA[part][c]||[]).push(...[a,b,d].flatMap(p=>p.map((v,i)=>+(v-PIVOT[part][i]).toFixed(3))));
  }
  const quad=(c,p,q,r,s,mid)=>{tri(c,p,q,r,mid);tri(c,p,r,s,mid)};
  // брусок с фасками; tilt: наклон вокруг оси x
  function box(x,y,z,w,h,d,c=A,k=.07,tilt=0){
    k=Math.min(k,w/3,h/3,d/3); const H=[w/2,h/2,d/2], mid=[x,y,z];
    const P=(s,ax)=>{const p=s.map((v,i)=>v*(H[i]-(i===ax?0:k)));
      const cs=Math.cos(tilt),sn=Math.sin(tilt);
      return [x+p[0],y+p[1]*cs-p[2]*sn,z+p[1]*sn+p[2]*cs]};
    const S=[-1,1];
    for(let ax=0;ax<3;ax++)for(const s of S){const u=(ax+1)%3,v=(ax+2)%3;
      const f=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const t=[0,0,0];t[ax]=s;t[u]=a;t[v]=b;return P(t,ax)});
      quad(c,...f,mid)}
    for(let ax=0;ax<3;ax++){const u=(ax+1)%3,v=(ax+2)%3;
      for(const a of S)for(const b of S){const t=s=>{const r=[0,0,0];r[ax]=s;r[u]=a;r[v]=b;return r};
        quad(c,P(t(-1),u),P(t(1),u),P(t(1),v),P(t(-1),v),mid)}}
    for(const a of S)for(const b of S)for(const e of S)tri(c,P([a,b,e],0),P([a,b,e],1),P([a,b,e],2),mid);
  }
  function cyl(a,b,r,c=D,n=12){
    const d=b.map((v,i)=>v-a[i]),L=Math.hypot(...d),e=d.map(v=>v/L);
    const h=Math.abs(e[0])<.9?[1,0,0]:[0,1,0];
    let u=[e[1]*h[2]-e[2]*h[1],e[2]*h[0]-e[0]*h[2],e[0]*h[1]-e[1]*h[0]];const l=Math.hypot(...u);u=u.map(v=>v/l);
    const w=[e[1]*u[2]-e[2]*u[1],e[2]*u[0]-e[0]*u[2],e[0]*u[1]-e[1]*u[0]];
    const at=(p,i)=>{const t=i/n*2*Math.PI;return p.map((v,j)=>v+r*(u[j]*Math.cos(t)+w[j]*Math.sin(t)))};
    const mid=a.map((v,i)=>(v+b[i])/2);
    for(let i=0;i<n;i++){quad(c,at(a,i),at(a,i+1),at(b,i+1),at(b,i),mid);tri(c,a,at(a,i),at(a,i+1),mid);tri(c,b,at(b,i),at(b,i+1),mid)}
  }
  const wheel=(x,y,z,r,s)=>{cyl([x-.13,y,z],[x+.13,y,z],r);cyl([x+s*.12,y,z],[x+s*.18,y,z],r*.55,M);cyl([x+s*.17,y,z],[x+s*.21,y,z],r*.2)};
  const piston=(a,b)=>{const m=a.map((v,i)=>v+(b[i]-v)*.6);cyl(a,m,.08);cyl(m,b,.045,M)};

  // Размеры сняты с видов спереди и сзади (пиксели рисунка). X<0 = правая сторона меха
  const E='#5e584b',K='#141416';
  const X=p=>(p-535)/145, Yp=p=>(865-p)/145;
  const B=(x0,y0,x1,y1,z0,z1,c=A,k=.06)=>box(X((x0+x1)/2),Yp((y0+y1)/2),(z0+z1)/2,(x1-x0)/145,(y1-y0)/145,z1-z0,c,k);
  const rodX=(x0,x1,y,z,r,c=D)=>cyl([X(x0),Yp(y),z],[X(x1),Yp(y),z],r/145,c);
  const rodZ=(x,y,z0,z1,r,c=D)=>cyl([X(x),Yp(y),z0],[X(x),Yp(y),z1],r/145,c,14);
  const rod=(x0,y0,z0,x1,y1,z1,r,c=D)=>cyl([X(x0),Yp(y0),z0],[X(x1),Yp(y1),z1],r/145,c,8);
  function slab(pts,z0,z1,c=A){ // четырёхугольная плита по контуру
    const f=pts.map(([x,y])=>[X(x),Yp(y),z1]), b=pts.map(([x,y])=>[X(x),Yp(y),z0]);
    const mid=[0,1,2].map(i=>[...f,...b].reduce((s,p)=>s+p[i],0)/8);
    quad(c,...f,mid);quad(c,...b,mid);for(let i=0;i<4;i++)quad(c,f[i],f[(i+1)%4],b[(i+1)%4],b[i],mid)}
  const bolts=(z,pts,s=1)=>pts.forEach(([x,y])=>rodZ(x,y,z,z+.04*s,5,M));
  const slats=(x0,x1,y,n,z,c=K,step=9)=>{for(let i=0;i<n;i++)B(x0,y+i*step,x1,y+i*step+4,z-.02,z+.02,c,0)};
  const FONT={W:'101101101111101',A:'010101111101101',L:'100100100100111',R:'110101110101101',U:'101101101101111',S:'011100010001110',I:'111010010010111',M:'101111111101101',X:'101101010101101'};
  const text=(t,px,py,z,p)=>[...t].forEach((ch,n)=>{for(let r=0;r<5;r++){const row=(FONT[ch]||'000000000000000').slice(r*3,r*3+3);
    for(const m of row.matchAll(/1+/g)){const x0=px+(n-t.length/2)*4*p+m.index*p;B(x0,py+r*p,x0+m[0].length*p,py+(r+1)*p,z,z+.012,W,0)}}});
  const mx=(x,s)=>s<0?x:1070-x; // зеркало для правой стороны рисунка
  const SB=(s,x0,y0,x1,y1,z0,z1,c,k)=>B(Math.min(mx(x0,s),mx(x1,s)),y0,Math.max(mx(x0,s),mx(x1,s)),y1,z0,z1,c,k);
  const piv=(x,y)=>[X(x),Yp(y),0];

  // корпус
  B(432,262,638,345,-.72,.72,A,.18); B(440,205,506,268,-.6,.66); B(564,205,630,268,-.6,.66); B(500,215,570,285,-.55,.8,E);
  B(515,180,558,216,-.25,.45); B(522,205,552,214,.44,.48,K,0); B(540,206,550,213,.47,.49,R,0); B(525,172,548,182,-.15,.3,D,.02);
  for(const x of[452,578]){B(x,243,x+40,262,.62,.73,N,.02);B(x-4,218,x+14,230,.64,.69,M,.01)}
  B(512,256,558,284,.7,.86,N,.04); B(463,270,488,302,.7,.88,K,.03); rodZ(475,285,.86,.91,7,M);
  B(515,325,558,347,.68,.82,D,.03); B(524,330,548,336,.81,.84,R,0); bolts(.72,[[502,330],[570,330],[605,298],[450,285]]);
  for(const x of[466,590])slab([[x,305],[x+14,305],[x+7,294],[x+7,294]],.72,.745,Y);
  for(const s of[-1,1]){rodX(mx(385,s),mx(445,s),268,0,34);rodX(mx(418,s),mx(436,s),268,0,48,K);SB(s,420,285,442,338,-.4,.5,D)}
  B(505,342,565,368,-.45,.45,D); B(458,364,612,390,-.3,.35,E,.03); for(const x of[478,592])rodZ(x,377,.3,.39,8,K);
  B(495,385,575,500,-.55,.6,A,.1); B(515,388,555,425,.58,.7,E); slats(522,548,396,1,.71);
  B(508,438,564,498,.55,.72,A,.04); B(478,490,592,560,-.55,.62,A,.12); B(496,545,574,586,-.45,.55,A,.14);
  rodZ(535,525,.6,.72,20,N); rodZ(535,525,.71,.76,11,K);
  for(const s of[-1,1]){SB(s,478,420,497,520,-.3,.45,N);for(const y of[425,455])rod(mx(498,s),y,.45,mx(455,s),y+22,.25,6,M)}
  // спина
  B(495,190,575,305,-1.08,-.7,A,.1); B(505,182,562,200,-1.0,-.6,E,.03); bolts(-1.08,[[507,215],[563,215],[507,270],[563,270]],-1);
  B(520,282,550,300,-1.14,-1.06,K,.01);
  for(const x of[432,577]){B(x,262,x+62,345,-.98,-.6,A,.08);slats(x+15,x+47,281,5,-.99)}
  rod(492,292,-1.08,492,312,-1.2,7,M); rod(578,292,-1.08,578,312,-1.2,7,M); rod(492,312,-1.2,578,312,-1.2,7,M);
  B(492,415,578,590,-.82,-.5,A,.07); B(515,480,555,500,-.9,-.8,D,.02); B(510,500,560,555,-.92,-.78,D,.03); slats(516,554,508,5,-.93,M);
  B(518,468,552,475,-.84,-.81,Y,0); slats(510,560,235,3,-1.09,M,6);

  for(const s of[-1,1]){const side=s<0?'r':'l';
    // пушки
    part='torso';
    SB(s,448,152,502,215,-.85,-.15,A,.08); SB(s,453,70,497,160,-.75,-.25,A,.08); SB(s,463,52,487,76,-.65,-.35,E,.03);
    slats(mx(475,s)-10,mx(475,s)+10,58,3,-.34); rodX(mx(432,s),mx(456,s),113,-.5,19); rodX(mx(436,s),mx(446,s),113,-.5,24,K);
    const cx=mx(468,s);
    rodZ(cx,115,-.75,-1.15,23); rodZ(cx,115,-1.12,-1.25,29,E); rodZ(cx,115,-1.25,-1.27,17,K);
    for(let i=0;i<5;i++)rodX(cx-20,cx+20,152+i*9,-.92,5);
    SB(s,450,188,488,240,-1.0,-.82,D,.03); SB(s,461,200,478,215,-1.03,-.98,E,.01); slats(cx-9,cx+9,56,4,-.76,K,7);

    joint('arm_'+side,'torso',piv(mx(385,s),250));
    SB(s,270,178,392,312,-.6,.6,A,.14); SB(s,256,188,294,305,-.68,.68,N,.07); SB(s,360,192,400,322,-.68,.68,N,.07);
    SB(s,248,170,266,295,-.45,.45,D,.03); for(const x of[268,370]){SB(s,x,158,x+28,196,-.62,.62,D,.03);SB(s,x+6,196,x+22,212,.66,.7,M,.01)}
    SB(s,285,232,294,268,.59,.62,Y,0); SB(s,285,232,294,268,-.62,-.59,Y,0); rod(mx(295,s),285,-.62,mx(355,s),212,-.62,5,K);
    bolts(.68,[[mx(266,s),240],[mx(388,s),240],[mx(388,s),300]]);
    SB(s,296,305,348,385,-.3,.3,A,.06); SB(s,310,335,340,375,.28,.4,D,.03); SB(s,305,345,335,372,-.4,-.28,D,.03);
    rodX(mx(292,s),mx(352,s),398,0,26); rodX(mx(286,s),mx(296,s),398,0,14,M);
    rod(mx(300,s),310,.34,mx(292,s),392,.34,7,M);
    BEND=([x,y,z])=>{const h=Yp(398)-y,c=.766,n=.643;return [x,Yp(398)-(h*c-z*n),z*c+h*n]};
    SB(s,226,400,242,505,-.38,.42,'#55584d',.03);
    for(const y of[408,462])for(const z of[-.3,.06])SB(s,214,y,234,y+30,z,z+.27,N,.04);
    SB(s,255,392,335,512,-.45,.5,A,.11); SB(s,270,382,322,398,-.35,.4,D,.03);
    for(const y of[402,442]){SB(s,232,y,270,y+34,-.4,.42,N,.05);SB(s,322,y+8,340,y+32,-.3,.3,D,.02)}
    SB(s,238,478,258,515,-.25,.3,E,.02); SB(s,268,488,315,500,.49,.53,E,.01);
    slab([[mx(283,s),470],[mx(303,s),470],[mx(293,s),456],[mx(293,s),456]],.5,.52,Y);
    SB(s,262,512,308,545,-.28,.3,D,.04);
    for(let i=0;i<3;i++){SB(s,256,540+i*17,318,555+i*17,.05,.42,D,.03);SB(s,266,542+i*17,300,553+i*17,.41,.46,K,.01)}
    SB(s,305,528,326,575,.1,.35,D,.04);
    BEND=null;

    // большие бедренные щиты
    joint('thigh_'+side,'torso',piv(mx(440,s),480));
    rodX(mx(415,s),mx(500,s),470,0,38); SB(s,400,440,455,565,-.3,.3,D);
    joint('skirt_'+side,'thigh_'+side,piv(mx(440,s),480));
    slab([[mx(378,s),372],[mx(472,s),398],[mx(446,s),548],[mx(336,s),530]],.2,.8);
    slab([[mx(384,s),368],[mx(468,s),390],[mx(464,s),404],[mx(380,s),382]],.15,.72,D);
    part='thigh_'+side; SB(s,392,440,455,490,-.83,-.71,N,.03); part='skirt_'+side;
    bolts(.8,[[mx(382,s),395],[mx(456,s),415],[mx(352,s),513],[mx(432,s),528]]);
    SB(s,372,505,425,525,.79,.83,E,.01);
    slab([[mx(390,s),490],[mx(410,s),490],[mx(400,s),477],[mx(400,s),477]],.8,.825,Y);
    if(s<0){for(const y of[432,455])slab([[360,y],[452,y+14],[449,y+28],[357,y+14]],.8,.815,W)}
    else{slab([[618,400],[718,382],[726,432],[628,450]],.8,.92,K);
      for(let i=0;i<5;i++)slab([[630+i*13,407-i*2],[636+i*13,406-i*2],[642+i*13,438-i*2],[636+i*13,439-i*2]],.91,.94,M);
      slab([[694,392],[712,389],[718,418],[704,420]],.91,.945,R)}
    part='thigh_'+side;
    for(let i=0;i<5;i++)SB(s,365,545+i*14,438,554+i*14,-.34,.34,i%2?E:D,.02);
    piston([X(mx(420,s)),Yp(500),-.45],[X(mx(385,s)),Yp(590),-.4]);

    joint('shin_'+side,'thigh_'+side,piv(mx(398,s),590));
    rodX(mx(355,s),mx(445,s),592,0,30); rodX(mx(345,s),mx(357,s),592,0,18,M);
    SB(s,325,605,422,735,-.45,.65,A,.14); SB(s,342,588,408,645,.55,.78,A,.06); SB(s,306,625,338,702,-.4,.5,A,.06);
    SB(s,312,672,338,712,-.3,.45,N,.04); SB(s,405,655,438,725,-.35,.42,N,.05); SB(s,336,720,412,742,-.3,.55,E,.03);
    if(s<0)SB(s,358,697,388,706,.74,.79,M,.01); SB(s,350,640,400,660,.62,.72,D,.02); bolts(.65,[[mx(335,s),665],[mx(412,s),665],[mx(345,s),715],[mx(402,s),715]]);
    if(s>0){text('WALRUS',700,668,.655,3.2);text('III',700,689,.655,3.2);text('MAX',700,709,.655,3.2)}
    SB(s,352,620,396,720,-.68,-.42,E,.04); rodX(mx(335,s),mx(360,s),680,-.4,40); rodX(mx(396,s),mx(420,s),680,-.4,40);
    piston([X(mx(374,s)),Yp(690),-.72],[X(mx(374,s)),Yp(768),-.6]);
    SB(s,350,735,400,785,-.35,.35,D);

    joint('foot_'+side,'shin_'+side,piv(mx(372,s),760));
    rodX(mx(322,s),mx(425,s),765,0,30); SB(s,325,775,420,835,-.45,.4,D,.08); SB(s,348,792,400,845,-.68,-.4,N,.04);
    for(const x of[308,437]){const c=mx(x,s);B(c-13,715,c+13,850,-.52,.05,D,.08);
      for(let i=0;i<10;i++)B(c-19,720+i*13,c+19,727+i*13,-.57,.1,K,.01);
      rodX(c-17,c+17,765,-.22,15,M);B(c-12,835,c+12,865,-.55,.3,D,.04)}
    for(const x of[298,408]){const c=mx(x,s);
      slab([[c-22,798],[c+22,798],[c+25,832],[c-25,832]],.1,.7);
      B(c-36,826,c+36,864,.55,1.05,A,.13); B(c-30,840,c+30,865,1.0,1.28,A,.09); rodX(c-30,c+30,822,.55,9)}
    SB(s,340,795,398,862,.2,.95,D,.06); SB(s,355,800,388,810,.94,.97,Y,0);
  }
  part='arm_r';
  for(let i=0;i<24;i++){const t=i/24*2*Math.PI;if(i!==6&&i!==18){const x=328+23*Math.cos(t),y=250+23*Math.sin(t);B(x-4,y-4,x+4,y+4,.6,.615,W,0)}}
  for(const x of[318,332]){B(x,242,x+9,246,.6,.615,W,0);B(x+5,242,x+9,259,.6,.615,W,0);B(x,249,x+9,253,.6,.615,W,0);B(x,255,x+9,259,.6,.615,W,0)}
  part='arm_l';
  for(const[x0,y0,x1,y1]of[[718,229,738,236],[718,261,738,268],[718,229,725,268],[731,229,738,268],[748,229,770,236],[748,245,770,252],[748,261,770,268],[748,229,755,252],[763,245,770,268]])B(x0,y0,x1,y1,.6,.615,W,0);
  // ---------- боковые виды (пиксели вида слева: вперёд = влево) ----------
  const G='#55584d', sZ=p=>(425-p)/118, sY=p=>(705-p)/118;
  function side(s,pts,f0,f1,c){ // контур сбоку, выдавленный по X
    const x0=X(mx(f0,s)),x1=X(mx(f1,s));
    const a=pts.map(([z,y])=>[x0,sY(y),sZ(z)]), b=pts.map(([z,y])=>[x1,sY(y),sZ(z)]), n=pts.length;
    const avg=l=>[0,1,2].map(i=>l.reduce((t,p)=>t+p[i],0)/l.length), mid=avg([...a,...b]);
    for(let i=0;i<n;i++){const j=(i+1)%n;tri(c,avg(a),a[i],a[j],mid);tri(c,avg(b),b[i],b[j],mid);quad(c,a[i],a[j],b[j],b[i],mid)}}
  const disk=(s,z,y,r,f0,f1,c)=>cyl([X(mx(f0,s)),sY(y),sZ(z)],[X(mx(f1,s)),sY(y),sZ(z)],r/118,c,16);
  const hub=(s,z,y,r,f,slash)=>{disk(s,z,y,r,f,f+30,D);disk(s,z,y,r*.65,f-6,f,K);
    if(slash)side(s,[[z-9,y+9],[z-4,y+12],[z+9,y-9],[z+4,y-12]],f-9,f-6,Y);else disk(s,z,y,r*.45,f-9,f-6,M)};
  const sideText=(t,s,z,y,f,p)=>[...t].forEach((ch,n)=>{for(let r=0;r<5;r++){
    const row=(FONT[ch]||{0:'111101101101111',5:'111100111001111'}[ch]||'000000000000000').slice(r*3,r*3+3);
    for(const m of row.matchAll(/1+/g)){const a=(n-t.length/2)*4*p+m.index*p, z0=z+(s>0?a:-a), z1=z+(s>0?a+m[0].length*p:-a-m[0].length*p);
      side(s,[[z0,y+r*p],[z1,y+r*p],[z1,y+(r+1)*p],[z0,y+(r+1)*p]],f,f-2,W)}}});

  for(const s of[-1,1]){const sd=s<0?'r':'l';
    part='arm_'+sd; // плечо: синий восьмиугольник
    side(s,[[405,142],[478,142],[502,168],[502,225],[478,250],[405,250],[380,225],[380,168]],244,258,N);
    side(s,[[410,140],[462,140],[462,182],[410,182]],232,246,G);
    side(s,[[418,196],[478,196],[478,218],[418,218]],236,246,D);
    side(s,[[426,243],[468,243],[462,290],[432,290]],240,262,A);
    side(s,[[340,185],[380,170],[380,235],[340,240]],262,300,D);
    for(const[z,y]of[[392,155],[490,160],[392,238],[490,232]])disk(s,z,y,5,238,246,M);
    if(s>0)sideText('05',s,436,148,229,6.5);

    part='torso';
    side(s,[[282,235],[330,195],[375,190],[375,285],[310,292],[284,270]],392,425,A);
    for(let i=0;i<4;i++)side(s,[[300+i*11,238],[306+i*11,236],[300+i*11,268],[294+i*11,270]],388,394,K);
    side(s,[[478,160],[520,172],[550,210],[545,245],[500,262],[478,240]],398,432,A);
    hub(s,347,270,13,386);hub(s,515,210,13,392);hub(s,487,268,12,400);
    for(const z of[524,534,544])for(const y of[132,142,152])disk(s,z-4,y,3.5,441,448,K);

    part='thigh_'+sd;
    side(s,[[455,330],[500,322],[512,400],[490,478],[440,470]],360,420,A);
    side(s,[[462,372],[494,385],[490,430],[458,424]],352,362,N);
    for(const[a,b]of[[[464,378],[490,424]],[[492,388],[462,418]]])side(s,[a,[a[0]+4,a[1]],[b[0]+4,b[1]],b],349,353,D);
    hub(s,410,458,22,345,true);

    part='shin_'+sd;
    side(s,[[318,500],[332,488],[438,492],[436,570],[405,606],[335,602],[312,570]],298,312,A);
    side(s,[[322,532],[370,524],[372,568],[424,570],[402,598],[334,595]],292,300,N);
    for(const[a,b]of[[[326,536],[368,590]],[[368,532],[330,590]],[[372,572],[398,594]]])side(s,[a,[a[0]+5,a[1]],[b[0]+5,b[1]],b],288,293,D);
    for(const[z,y]of[[343,497],[428,500],[428,560],[320,520]])disk(s,z,y,5,294,299,M);
    disk(s,458,552,29,315,385,D);disk(s,458,552,20,308,316,M);disk(s,458,552,9,303,309,D);
    if(s<0)sideText('WALRUS',s,400,507,296,2.8),sideText('MAX',s,400,526,296,2.8);
    hub(s,425,600,20,318,true);

    part='foot_'+sd;
    hub(s,425,640,26,300,true);hub(s,463,688,19,288,false);
    side(s,[[490,590],[516,598],[516,688],[478,700],[446,690],[452,648]],305,335,D);
    side(s,[[492,608],[506,612],[502,668],[478,674]],301,306,K);
    for(let i=0;i<7;i++)side(s,[[515,600+i*13],[524,603+i*13],[524,609+i*13],[515,610+i*13]],305,335,K);
    side(s,[[260,705],[262,692],[300,674],[382,662],[398,705]],268,322,A);
    side(s,[[312,680],[345,674],[345,682],[312,688]],264,269,E);
  }
  // ---------- слой мелких деталей по референсу ----------
  const rivet=(x,y,z,d=1)=>rodZ(x,y,z,z+.028*d,3.2,M);
  // панель: швы по контуру и заклёпки по углам; d=1 спереди, -1 сзади
  function panel(s,x0,y0,x1,y1,z,d=1){const za=Math.min(z,z+.014*d),zb=Math.max(z,z+.014*d);
    for(const y of[y0,y1])SB(s,x0,y-1,x1,y+1,za,zb,K,0);
    for(const x of[x0,x1])SB(s,x-1,y0,x+1,y1,za,zb,K,0);
    for(const x of[x0+6,x1-6])for(const y of[y0+6,y1-6])rivet(mx(x,s),y,z,d)}
  const hose=(pts,r=4)=>{for(let i=1;i<pts.length;i++)rod(...pts[i-1],...pts[i],r,K)};
  const vent=(s,x0,y0,x1,y1,z,d)=>{SB(s,x0-4,y0-4,x1+4,y1+4,z-.02,z+.02,D,.01);
    for(let y=y0;y<y1;y+=7)SB(s,x0,y,x1,y+3,z+.02*d-.012,z+.02*d+.012,M,0)};
  for(const s of[-1,1]){const sd=s<0?'r':'l';
    part='torso';
    panel(s,438,286,500,338,.72); panel(s,498,392,530,430,.7); panel(s,482,496,530,552,.62);
    panel(s,438,286,488,340,-.72,-1); panel(s,498,200,530,262,-1.08,-1); panel(s,496,424,530,472,-.82,-1);
    vent(s,447,300,480,336,-1.0,-1);
    // пушки: кольца на стволах и ребристый блок
    const cx=mx(468,s);
    for(const z of[-1.17,-1.22])rodZ(cx,115,z,z-.025,32,K);
    for(let i=0;i<6;i++)rodX(cx-17+i*6,cx-14+i*6,160,-1.08,14,i%2?D:K);
    for(const y of[80,100,135])SB(s,456,y,494,y+3,-.25,-.23,K,0);
    for(const y of[90,145,205])rivet(mx(458,s),y,-.15);
    // тросы: шея и пояс
    hose([[mx(500,s),345,.4],[mx(478,s),368,.55],[mx(492,s),395,.55]],5);
    hose([[mx(490,s),350,-.5],[mx(462,s),385,-.65],[mx(495,s),420,-.75]]);
    // бёдра: защёлки вокруг синих накладок
    part='thigh_'+sd;
    for(const x of[400,436])for(const y of[436,488])SB(s,x,y,x+12,y+7,-.86,-.8,D,.01);
    hose([[mx(432,s),520,-.35],[mx(455,s),565,-.45],[mx(420,s),610,-.4]],5);
    part='shin_'+sd;
    panel(s,346,664,404,722,.65);
    // жёлтые скобы колена сзади
    for(const x of[355,388]){SB(s,x,575,x+5,598,-.5,-.34,Y,.01);SB(s,x,598,x+16,603,-.5,-.34,Y,.01)}
    for(const x of[330,415])for(const y of[615,725])rivet(mx(x,s),y,.65);
    part='foot_'+sd;
    SB(s,362,836,384,842,1.28,1.3,Y,0);
    for(const x of[298,408]){const c=mx(x,s);for(const d of[-24,24])rivet(c+d,845,1.05);B(c-20,826,c+20,831,1.05,1.08,K,0)}
    // плечо: уголки, защёлки, косая канавка сзади
    part='arm_'+sd;
    panel(s,298,186,356,300,.6); panel(s,290,186,356,300,-.6,-1);
    for(const x of[258,366]){for(const y of[186,296])SB(s,x,y,x+30,y+14,-.72,.72,D,.04);
      SB(s,x+8,202,x+24,214,.68,.72,W,.01)}
    rod(mx(352,s),205,-.63,mx(305,s),280,-.63,4,K);
    hose([[mx(352,s),310,-.3],[mx(372,s),350,-.42],[mx(340,s),392,-.3]]);
    // предплечье и кисть (с тем же сгибом)
    BEND=([x,y,z])=>{const h=Yp(398)-y,c=.766,n=.643;return [x,Yp(398)-(h*c-z*n),z*c+h*n]};
    panel(s,268,430,322,496,.5); panel(s,262,400,326,500,-.45,-1);
    for(const y of[408,462])for(const z of[-.28,.08])SB(s,210,y+4,216,y+26,z,z+.23,D,.01);
    for(let i=0;i<4;i++){const x=255+i*17;
      SB(s,x,546,x+14,563,.4,.52,M,.02);SB(s,x,565,x+14,584,.34,.49,D,.04);SB(s,x+1,586,x+13,598,.18,.4,K,.04)}
    SB(s,318,548,334,582,.2,.42,D,.05);
    BEND=null;
  }
  // выносной блок на правом плече и таблички
  part='arm_r'; B(262,180,318,240,-.95,-.6,D,.06); B(272,190,308,230,-1.04,-.94,N,.03); rodZ(290,210,-1.04,-1.1,11,K);
  part='arm_l'; for(const y of[244,254])B(735,y,765,y+4,-.635,-.6,W,0);
  part='torso';
  for(let i=0;i<4;i++)B(515,262+i*5,555-(i%2)*8,264+i*5,-1.095,-1.08,W,0);
  slab([[527,245],[543,245],[535,233],[535,233]],-1.095,-1.08,Y);
  return {DATA,PIVOT,PARENT};
}
function createMech05(T3 = window.THREE) {
  const {DATA,PIVOT,PARENT}=mech05Data(), root=new T3.Group(), parts={};
  const ink=new T3.LineBasicMaterial({color:'#141414'});
  for(const n in DATA){const g=parts[n]=new T3.Group();g.name=n;
    for(const color in DATA[n]){const geo=new T3.BufferGeometry();
      geo.setAttribute('position',new T3.Float32BufferAttribute(DATA[n][color],3));geo.computeVertexNormals();
      g.add(new T3.Mesh(geo,new T3.MeshLambertMaterial({color,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})));
      if(color!=='#d8d6ca')g.add(new T3.LineSegments(new T3.EdgesGeometry(geo,35),ink))}}
  for(const n in parts){const p=PARENT[n],a=PIVOT[n],b=p?PIVOT[p]:[0,0,0];
    parts[n].position.set(a[0]-b[0],a[1]-b[1],a[2]-b[2]);(p?parts[p]:root).add(parts[n])}
  parts.torso.position.y+=.25; // корпус выше ног
  for(const n of['thigh_l','thigh_r'])parts[n].position.y-=.25;
  root.userData.parts=parts;return root;
}
// Анимация меха. update(dt, walking) возвращает пройденный за кадр путь (для движения в игре)
function createMech05Animator(mech,opt={}){
  const p=mech.userData.parts, legs=['l','r'].map((n,i)=>{
    const t=p['thigh_'+n], x=t.position.x; mech.add(t); // ноги отдельно от корпуса, чтобы он качался сам
    return {t,k:p['skirt_'+n],s:p['shin_'+n],f:p['foot_'+n],x,off:i*.5}});
  const L1=.758,L2=1.172,HIP=2.655,ANKLE=.724,STANCE=.62,STRIDE=opt.stride||.75,CROUCH=opt.crouch||0,LEAN=opt.lean===undefined?1:opt.lean,PERIOD=1.6;
  const clamp=v=>Math.max(-1,Math.min(1,v)), ease=k=>k*k*(3-2*k), mix=(a,b,k)=>a+(b-a)*k;
  let w=0,phase=0,time=0;
  return function update(dt,walking,at){ // at: фаза шага 0..1, если её задаёт игра
    time+=dt; w+=((walking?1:0)-w)*(1-Math.exp(-dt*2.5));
    const dp=w>.01?dt/PERIOD:0; phase=at===undefined?(phase+dp)%1:((at%1)+1)%1;
    const TAU=Math.PI*2, c=Math.cos(TAU*phase), half=phase%.5;
    const hit=half<.2?Math.sin(Math.PI*half/.2):0; // просадка от удара стопы
    const idle=1-w, breath=Math.sin(time*1.6)*.015*idle;
    const bob=-.015-CROUCH*w+breath+w*(-.035+.02*Math.cos(2*TAU*(phase-.31))-.015*hit);
    const sway=.11*w*Math.cos(TAU*(phase-.31)); // вес на опорную ногу
    const torso=p.torso;
    torso.position.set(sway,3.55+bob,0);
    torso.rotation.set(LEAN*(w*(.05+.025*hit)+breath*.4), w*.06*c+idle*.12*Math.sin(time*.45), -LEAN*sway*.3);
    for(const leg of legs){
      const u=(phase+leg.off)%1; let z,lift=0,pitch;
      if(u<STANCE){const k=u/STANCE; z=.5-k;
        pitch=k>.8?mix(0,.07,ease((k-.8)/.2)):0}
      else{const k=(u-STANCE)/(1-STANCE); z=-.5+ease(k); lift=.14*Math.sin(Math.PI*k); pitch=mix(.07,0,ease(Math.min(1,k/.7)))}
      z*=STRIDE*w; lift*=w; pitch*=w;
      const ankle=ANKLE+lift+Math.sin(Math.abs(pitch))*(pitch>0?1.2:.6); // носок и пятка не уходят в пол
      const h=HIP+bob-ankle, d=Math.min(Math.hypot(h,z),L1+L2-.002);
      const a=-Math.atan2(z,h)-Math.acos(clamp((L1*L1+d*d-L2*L2)/(2*L1*d)));
      const knee=Math.PI-Math.acos(clamp((L1*L1+L2*L2-d*d)/(2*L1*L2)));
      const roll=Math.asin(clamp(-sway/h));
      leg.t.position.set(leg.x+sway,HIP+bob,0);
      leg.t.rotation.set(a,0,roll); leg.k.rotation.x=-a*.5;
      leg.s.rotation.x=knee; leg.f.rotation.set(pitch-a-knee,0,-roll); // стопа держится параллельно земле
    }
    for(const[n,s]of[['l',1],['r',-1]]){ // руки идут в противофазе ногам, с запаздыванием
      p['arm_'+n].rotation.set(s*w*.09*Math.cos(TAU*phase-.5)+idle*.025*Math.sin(time*1.6-.8)-w*.02,0,s*(.09+.01*hit*w))}
    return dp*STRIDE*w/STANCE;
  };
}
