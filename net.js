// ---- мультиплеер, шаг 1: комната по коду, игроки видят друг друга ----
// Каждый до 30 раз в секунду шлёт другому своё состояние. Город и разрушения общие; люди, враги и урон пока у каждого свои.
// Связь напрямую между двумя игроками через PeerJS: хозяин занимает id по коду комнаты, гость к нему звонит.
// Возвращает объект с presence / peers / leave.
const PID='kaijucrush-mp-';
function p2pRoom(host){let peer=null,conn=null,last=null,heard=0,dialed=0,opened=false,dead=false,fails=0;const timers=[];
 const later=(f,ms)=>timers.push(setTimeout(()=>{if(!dead)f()},ms));
 const drop=c=>{if(conn===c){conn=null;last=null}try{c.close()}catch(e){}};
 function wire(c){seen.clear();relQ.clear();conn=c;last=null;heard=0;dialed=Date.now();
  c.on('data',d=>{if(c!==conn||!d||typeof d!=='object')return;
   if(d.full){net.msg='Комната занята: там уже двое';dead=true;drop(c);return}
   heard=Date.now();fails=0;net.msg='';
   if(d.ev==='ack'){relQ.delete(d.a);return}
   if(d.id){conn.send({ev:'ack',a:d.id});if(seen.has(d.id))return;seen.add(d.id)}
   if(d.ev){if(d.n===net.round){if(d.ev==='boss'||d.ev==='bh')bossNet(d);else if(d.ev==='hit')netHit(d);else if(d.ev==='ko'){if(net.duel&&!over){mate.dead=true;over=true;halt();showEnd(false,true)}}else if(['w','shot','strike','dd','hh','stun'].includes(d.ev))netWorld(d);else mechRemote(d)}return}
   if(d.d){netRound(d.n);if(d.n===net.round)applyCity(d.d);return}
   // пакеты приходят не по порядку: опоздавшее старое состояние пропускаем
   if(!last||!(d.sq<=last.sq))last=d});
  // новое соединение: досылаем все разрушения с начала
  c.on('open',()=>{net.sent=null});
  c.on('close',()=>{if(c===conn){conn=null;last=null}});c.on('error',()=>drop(c))}
 function dial(){if(dead||host||conn||!peer||peer.destroyed||peer.disconnected||!peer.open)return;
  wire(peer.connect(PID+net.code,{reliable:false,serialization:'json'}))}
 // TURN из config.js передаёт данные, когда напрямую телефоны не соединяются
 const opt=typeof TURN!=='undefined'&&TURN.length?{config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},...TURN]}}:undefined;
 function start(){if(dead)return;opened=false;peer=host?new Peer(PID+net.code,opt):new Peer(opt);
  peer.on('open',()=>{opened=true;net.msg='';dial()});
  peer.on('connection',c=>{if(!host){c.close();return}
   // третьего не пускаем; старое замолчавшее соединение заменяем новым
   if(conn&&conn.open&&Date.now()-heard<3000){c.on('open',()=>{c.send({full:1});setTimeout(()=>c.close(),500)});return}
   if(conn)drop(conn);wire(c)});
  peer.on('disconnected',()=>later(()=>{if(!peer.destroyed&&peer.disconnected)peer.reconnect()},1000));
  peer.on('error',e=>{if(dead)return;const t=e&&e.type;
   if(t==='peer-unavailable'){if(conn)drop(conn);net.msg='Ждём хозяина комнаты '+net.code+'… Проверь код';return}
   if(host&&t==='unavailable-id'&&!opened){net.code=newCode();netCity();peer.destroy();start();if(scr==='mp_wait')show('mp_wait');return}
   if(t==='browser-incompatible'){net.msg='Этот браузер не поддерживает связь';return}
   net.msg='Нет связи с сервером, пробую ещё…';if(peer.destroyed)later(start,3000)})}
 // раз в 2 с: дозваниваемся и бросаем замолчавшее соединение
 const tick=setInterval(()=>{if(dead)return;
  if(conn&&!host&&Date.now()-Math.max(heard,dialed)>10000){if(!heard&&++fails>=2)net.msg='Не выходит соединиться напрямую. Попробуйте одну сеть Wi-Fi';drop(conn)}
  dial()},2000);
 start();
 return{
  presence(d){this.send(d);return Promise.resolve()},
  send(d){if(!conn||!conn.open)return false;try{conn.send(d);return true}catch(e){return false}},
  // молчит дольше 6 с: считаем, что друга нет
  peers(){return last&&Date.now()-heard<6000?[{presence:last}]:[]},
  leave(){dead=true;clearInterval(tick);timers.forEach(clearTimeout);if(peer)peer.destroy();conn=last=null;return Promise.resolve()}}}
const WINS=3; // матч дуэли до стольких побед
const newCode=()=>String(1000+Math.floor(rnd()*9000));
const inviteUrl=()=>location.origin+location.pathname+'?room='+net.code;
function invite(){const url=inviteUrl(),el=$('inv'),manual=()=>{el.textContent=url};
 const copy=()=>navigator.clipboard?navigator.clipboard.writeText(url).then(()=>{el.textContent='Ссылка скопирована'},manual):manual();
 if(navigator.share)navigator.share({title:'Kaiju Crush',url}).catch(e=>{if(!e||e.name!=='AbortError')copy()});else copy()}
const net={room:null,host:false,code:'',seq:0,t:0,live:false,msg:'',sh:0,sg:0,scored:-1,rm:-1,duel:false,hitT:0,ohp:0,ofr:1,round:0,pick:null,cd:-1,oc:0,sent:null,dt:0,arm:0};
const buddy={models:[mkRobot(0xe0662f,0xfff0d0,false),mkKaiju(0x8a3b8f,0xf0c080),mkBrute(),mkFrog(),mkMech05(),mkShark()],pos:new T.Vector3(),yaw:0,phase:0,had:false};
buddy.models.forEach((m,i)=>{texture(m,i);bake(m.g);m.g.visible=false});
const mark=lit(.8,.8,.8,0xffd34a,0,0,0,S);mark.visible=false;mark.rotation.set(.78,.78,0);
// ---- умения друга: по его состоянию рисуем только картинку, урон считается отдельно ----
const twin=m=>{const c=m.clone();c.material=m.material.clone();c.visible=false;S.add(c);return c};
const B={beam:beams[0].map(twin),orb:twin(orbs[0]),field:fields[0].map(twin),wave:twin(waves[0]),tongue:twin(tongue),tip:twin(tip),chunk:new T.InstancedMesh(chunk.geometry,new T.MeshLambertMaterial({color:0x9aa7b5}),CN),fist:buddy.models[0].el[1].clone(),prev:{}};
B.chunk.frustumCulled=false;B.chunk.visible=B.fist.visible=false;S.add(B.chunk,B.fist);
function fxState(r){return{b:+(r.beam||0).toFixed(2),e:+Math.max(0,r.eon||0).toFixed(2),w:+Math.max(0,r.wave||0).toFixed(2),fi:r.fire?1:0,d:r.dash>0?1:0,m:r.mouth?1:0,fc:+(r.fc||0).toFixed(2),
 fp:r.fs?arr(r.fs.p):0,fd:r.fs?arr({x:r.fs.dx,y:r.fs.dy,z:r.fs.dz}):0,sp:r.sp?arr(r.sp.p):0,tg:r.tg?arr(tip.position):0,mb:chars[r.idx]===4?[r.gd,r.bd,r.sw,r.cm,r.pt,r.kk,r.spin].map(v=>+(v||0).toFixed(2)):0}}
function buddyFx(P,c,x,dt){x=x&&typeof x==='object'?x:{};const o=B.prev,pos=buddy.pos,fx=Math.sin(buddy.yaw),fz=Math.cos(buddy.yaw),play=n=>SFX.play(n,{});
 if(c===4&&Array.isArray(x.mb)&&x.mb.every(Number.isFinite)){const[gd,bd,sw,cm,pt,kk,spin]=x.mb;mech05Arms(P,{gd,bd,sw,cm,pt,kk,spin})}
 // луч
 const b=c===1?num(x.b,0,30):0,on=b>CH;B.orb.visible=b>0&&!on;B.beam.forEach(m=>m.visible=on);
 if(c===1)P.head.rotation.x=on?.08:-1.05*Math.min(1,b/.8);
 if(b>0){P.g.updateMatrixWorld(true);const a=P.head.localToWorld(new T.Vector3(0,-.1,1.1));
  if(on){const e=new T.Vector3(pos.x+fx*24,pos.y+1.5,pos.z+fz*24),w=(.85+rnd()*.3)*BEAMW;for(const m of B.beam){m.position.copy(a).lerp(e,.5);m.lookAt(e);m.scale.set(w,w,a.distanceTo(e))}if(rnd()<.3)flash(e.x,e.y,e.z,1.8,0xd34cff,.2)}
  else{B.orb.position.copy(a);B.orb.scale.setScalar(.15+Math.min(1,b/CH)*.85)}}
 // ракетный кулак
 const fist=c===0&&okv(x.fp)&&okv(x.fd);B.fist.visible=fist;buddy.models[0].el[1].visible=!fist;
 if(fist){const d=V3(x.fd).normalize(),F=B.fist;F.rotation.order='YXZ';F.rotation.set(-Math.PI/2-Math.asin(d.y),Math.atan2(d.x,d.z),0);F.scale.setScalar(1.5);F.position.copy(V3(x.fp)).addScaledVector(d,-1.4);flash(F.position.x,F.position.y,F.position.z,.5,0xff8a2a,.12);P.ar[1].rotation.x=-1.5-Math.asin(d.y);if(!o.fist)play('fist')}
 else if(c===0&&x.fc>0)P.ar[1].rotation.x=.4+num(x.fc,0,1)*.8;
 // электрополе
 const e=c===0?num(x.e,0,FIELD.show):0,u=1-e/FIELD.show;
 B.field.forEach((m,i)=>{m.visible=e>0;m.position.set(pos.x,pos.y+3,pos.z);m.scale.setScalar(FIELD.r*Math.min(1,.2+u*4));m.material.opacity=(i?.55:.28)*(1-u*u);m.rotation.y+=dt*(i?5:-2)});
 if(e>0&&!(o.e>0))play('field');
 // ударная волна: метеор, приземление, хвост, слэм
 const w=num(x.w,0,.5),k=2+(1-w/.5)*6;B.wave.visible=w>0;B.wave.position.set(pos.x,pos.y+.5,pos.z);B.wave.scale.set(k,k,1);B.wave.material.opacity=w/.5;
 if(w>0&&!(o.w>0)){dust(pos.x,pos.y,pos.z,30,true);flash(pos.x,pos.y+1,pos.z,3,0xff5522,.35);play('land')}
 if(x.d&&rnd()<.5)dust(pos.x,pos.y,pos.z,3);
 // пламя
 if(c===2&&x.fi&&!paused){P.g.updateMatrixWorld(true);const m=P.head.localToWorld(new T.Vector3(0,-.4,1));
  for(let i=0;i<3;i++){const q=fireP[fireN++%FN];q.t=.45;q.p.copy(m);q.v.set(fx*24+(rnd()-.5)*7,(1.2-m.y)*2+(rnd()-.5)*5,fz*24+(rnd()-.5)*7)}play('fire')}
 // лягушка: щёки, пасть, плевок, язык
 if(c===3){P.cheek.forEach(q=>q.scale.setScalar(x.m?1.7:.7));if(x.tg||x.sp)P.jaw.rotation.x=.6}
 const sp=c===3&&okv(x.sp);B.chunk.visible=sp;
 if(sp){for(let i=0;i<CN;i++){const a=i*2.4+T0*12;dummy.position.set(x.sp[0]+Math.cos(a)*(i%3)*.45,x.sp[1]+((i%5)-2)*.22,x.sp[2]+Math.sin(a)*(i%3)*.45);dummy.rotation.set(a,a,i);dummy.scale.setScalar(1);dummy.updateMatrix();B.chunk.setMatrixAt(i,dummy.matrix)}B.chunk.instanceMatrix.needsUpdate=true;if(!o.sp)play('spit')}
 const tg=c===3&&okv(x.tg);B.tongue.visible=B.tip.visible=tg;
 if(tg){const a=mouthAt(buddy),t=V3(x.tg);B.tongue.position.copy(a).lerp(t,.5);B.tongue.lookAt(t);B.tongue.scale.set(1,1,Math.max(.01,a.distanceTo(t)));B.tip.position.copy(t);if(!o.tg)play('tongue')}
 B.prev={fist,e,w,sp,tg}}
function netLeave(){net.pick=null;net.seq++;if(net.room)net.room.leave().catch(()=>{});net.room=null;net.live=false}
// проверка TURN: разрешаем только путь через сервер и смотрим, выдал ли он адрес
function turnTest(){if(typeof TURN==='undefined'){net.turn='TURN: нет в config.js (старый файл?)';return}
 net.turn='TURN: проверяю…';let code='';
 try{const c=new RTCPeerConnection({iceServers:TURN,iceTransportPolicy:'relay'});
  const done=ok=>{if(c.signalingState==='closed')return;net.turn=ok?'TURN: работает':'TURN: не отвечает'+(code?' (код '+code+')':'');c.close()};
  c.onicecandidate=e=>{if(e.candidate&&/ typ relay/.test(e.candidate.candidate))done(true)};
  c.onicecandidateerror=e=>{code=e.errorCode};
  c.createDataChannel('t');c.createOffer().then(o=>c.setLocalDescription(o)).catch(()=>done(false));setTimeout(()=>done(false),8000)}
 catch(e){net.turn='TURN: ошибка в config.js'}}
function netJoin(){turnTest();netLeave();show('mp_wait');
 if(!window.Peer){net.msg='Не загрузилась библиотека связи. Проверь интернет и обнови страницу.';return}
 net.msg='';net.round=0;net.sh=net.sg=0;net.scored=net.rm=-1;netCity();net.room=p2pRoom(net.host)}
// город комнаты строится по её коду; гость встаёт рядом с хозяином
function netPlace(){const r=robots[0],x=net.host?-9:9;let z=45;while(z<57&&blocked(x,z,0,1.3))z++;r.pos.set(x,0,z);camUpd(cams[0],r,0,true);if(net.live&&net.duel)net.cd=3}
function netCity(){buildCity(+net.code);reset();netPlace()}
// раунд общий: кто начал заново, тот перезапускает и друга
function netRound(n){if(!Number.isInteger(n)||n<=net.round||n>1e6)return;net.round=n;reset();netPlace();if(scr==='pause'||scr==='set')show()}
function restart(){if(!net.room||!net.live){reset();return}
 if(pvp()&&over){net.rm=net.round;return}
 // в сетевой игре нужно два нажатия, чтобы случайно не стереть раунд другу
 if(performance.now()-net.arm>2500){net.arm=performance.now();say('Нажми ещё раз: раунд начнётся заново у обоих');return}
 net.arm=0;net.round++;reset();netPlace()}
// в сообщении только разрушенное с прошлой отправки: номер кубика * 3 + прочность
function sendCity(room){if(!net.sent)net.sent=hp0.slice();const d=[];
 for(let i=0;i<N&&d.length<800;i++)if(hp[i]<net.sent[i])d.push(i*3+Math.max(0,hp[i]));
 if(d.length&&rel({d,n:net.round}))for(const v of d)net.sent[v/3|0]=v%3}
function applyCity(d){if(!Array.isArray(d)||d.length>800)return;const a=vox.instanceColor.array;if(!net.sent)net.sent=hp0.slice();
 for(const v of d){if(!Number.isInteger(v)||v<0||v>=N*3)continue;const i=v/3|0,h=v%3;if(h>=hp[i])continue;
  if(h===0)kill(i,null,0,0);else{hp[i]=h;decoHit(i);a[i*3]*=.7;a[i*3+1]*=.7;a[i*3+2]*=.7;vox.instanceColor.needsUpdate=true}
  net.sent[i]=h}}
function mpScreen(v,b){return v=='mp'?'<h2>Мультиплеер</h2>'+b('n_make','Создать комнату')+b('n_join','Присоединиться к комнате')+b('menu','Назад'):
 v=='mp_mode'?'<h2>Режим</h2>'+b('n_coop','Крушить вместе')+b('n_duel','Дуэль')+b('mp','Назад'):
 v=='mp_code'?'<h2>Код комнаты</h2><input id="code" inputmode="numeric" maxlength="4" autocomplete="off" style="font:700 28px system-ui;width:5em;text-align:center;padding:8px;border-radius:10px;user-select:text;-webkit-user-select:text">'+b('n_code','Войти')+b('mp','Назад'):
 v=='mp_pick'?'<h2>Персонаж</h2>'+picker(chars[0])+b('n_ready','Готов')+b('mp','Назад'):
 '<h2>Комната '+net.code+'</h2><small>версия '+VER+'</small><p id="mpst" style="max-width:300px;text-align:center"></p>'+(net.host?b('n_link','Отправить ссылку другу')+'<p id="inv" style="max-width:300px;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text"></p>':'')+b('mp','Отмена')}
function mpClick(a){
 if(a=='n_make'){net.host=true;net.code=newCode();show('mp_mode')}
 else if(a=='n_join'){net.host=false;net.duel=false;show('mp_code')}
 else if(a=='n_coop'||a=='n_duel'){net.duel=a=='n_duel';show('mp_pick')}
 else if(a=='n_code'){const c=$('code').value.replace(/\D/g,'');if(c.length==4){net.code=c;show('mp_pick')}}
 else if(a=='n_link')invite();
 else if(a=='n_ready')netJoin()}
// чужие данные не доверенные: берём только числа в разумных пределах
const num=(v,lo,hi)=>Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):lo>0?lo:0;
// счёт ведёт хозяин комнаты; новый раунд начинается, когда реванш нажали оба
const myScore=()=>net.host?net.sh+' : '+net.sg:net.sg+' : '+net.sh;
function duelStep(q){const r=robots[0],same=q.n===net.round;
 if(!net.host){net.sh=num(q.sh,0,999);net.sg=num(q.sg,0,999)}
 else if(over&&same&&net.scored!==net.round){const me=!!r.dead,him=!!q.dd;
  if(me||him||tleft<=0){net.scored=net.round;const diff=me||him?him-me:Math.sign(r.hp/r.max-net.ofr);if(diff>0)net.sh++;else if(diff<0)net.sg++}}
 const done=Math.max(net.sh,net.sg)>=WINS,won=(net.host?net.sh:net.sg)>=WINS;
 const el=$('mst');if(el)el.textContent=(done?(won?'🏆 Матч ваш! ':'Матч за соперником. '):'')+'Счёт '+myScore()+' · '+(net.rm===net.round?'ждём друга…':(same&&q.rm===net.round?'друг готов! ':'')+(done?'Нажмите: новый матч':'Нажмите: следующий раунд'));
 if(net.host&&over&&same&&net.rm===net.round&&q.rm===net.round){if(done)net.sh=net.sg=0;net.round++;reset();netPlace()}}
function netStep(dt){const room=net.room,r=robots[0],el=$('mpst');
 relStep(dt);sendWorld(dt);
 if(el)el.textContent=net.msg||(net.host?'Скажи другу код. Ждём друга…':'Ждём хозяина комнаты…');
 if(el&&net.turn)el.textContent+=' · '+net.turn;
 const p=room&&room.peers().find(q=>!q.sameTab&&q.presence.r&&!!q.presence.h!==net.host);
 if(room){net.t-=dt;if(net.t<=0){net.t=.033;const f=v=>+(v||0).toFixed(2);
  room.presence({sq:net.seq2=(net.seq2||0)+1,r:1,h:net.host?1:0,c:chars[0],x:f(r.pos.x),y:f(r.pos.y),z:f(r.pos.z),a:f(r.yaw),v:f(r.sv),at:f(chars[0]===5?(r.bit>=0?r.bit-2:r.rt??-1):r.at),s:f(r.s),k:f(r.sz),g:r.aim||r.shot>0?f(r.pit):null,n:net.round,tl:f(tleft),m:net.duel?1:0,hp:r.hp,mh:r.max,dd:r.dead?1:0,rm:net.rm,sh:net.sh,sg:net.sg,fx:fxState(r)}).catch(()=>{});
  if(net.live)sendCity(room)}}
 if(p){netRound(p.presence.n);
  // часы у гостя идут по часам хозяина
  const tl=p.presence.tl;if(!net.host&&!over&&p.presence.n===net.round&&Number.isFinite(tl)&&tl>0&&tl<=300&&Math.abs(tl-tleft)>1)tleft=tl}
 if(p){const q=p.presence;if(!net.host)net.duel=!!q.m;net.ohp=Math.round(num(q.hp,0,700));net.ofr=net.ohp/(num(q.mh,0,700)||500);mate.dead=!!q.dd;mate.s=num(q.s,.3,4)||1;
  if(net.duel&&net.live&&q.dd&&q.n===net.round&&!over){over=true;halt();showEnd(false,true)}}
 if(p&&!net.live){net.live=true;if(net.duel)net.cd=3;if(scr==='mp_wait')show()}
 if(!p&&net.live){net.live=false;say('Друг отключился');if(scr==='pause'||scr==='set')paused=true}
 if(p&&pvp())duelStep(p.presence);
 const d=p&&p.presence,c=d?Math.floor(num(d.c,0,5)):-1;
 if(c>=0)net.oc=c;buddy.models.forEach((m,i)=>m.g.visible=i===c);mark.visible=c>=0;if(c<0){buddy.had=false;buddyFx(null,-1,null,dt);return}
 tmp.set(num(d.x,-60,60),num(d.y,0,40),num(d.z,-60,60));const yaw=num(d.a,-20,20),k=buddy.had?1-Math.exp(-22*dt):1;
 buddy.pos.lerp(tmp,k);buddy.yaw=la(buddy.yaw,yaw,k);buddy.had=true;
 const P=buddy.models[c],v=num(d.v,0,30),at=Number.isFinite(d.at)?Math.min(1,d.at):-1,s=num(d.s,.3,1.3);
 buddy.phase+=(c==4?v*6.283/M05.cycle:Math.min(11,v))*dt;const w=Math.sin(buddy.phase)*Math.min(1,v/7);
 P.g.position.copy(buddy.pos);P.g.rotation.y=buddy.yaw+(c==1&&at>=0?at*6.283:0);
 for(let i=0;i<2;i++){const q=i?-1:1;P.th[i].rotation.x=c==3?-1.1:w*.8*q;P.sh[i].rotation.x=c==3?2:Math.max(0,w*q)*.9;P.ar[i].rotation.x=c==3?-.15:-w*.7*q;P.el[i].rotation.x=-.3}
 if(c==4)P.walk(dt,v>.6,buddy.phase/6.283-.25);else if(at>=0&&c!=1&&c!=3)P.ar[1].rotation.x=at<W.hitAt?1.6:-1.5;
 if(P.jaw)P.jaw.rotation.x=at>=0?.8:.04;
 if(c==5)sharkLegs(P,buddy.phase,Math.min(1,v/8),0);
 if(c==5){const ph=performance.now()*.008,v1=Math.min(1,v/8),c5=sharkBend(P,buddy.yaw,dt,ph,v1,0),bt=d.at<-1.5?d.at+2:-1;sharkWag(P,ph,.13+v1*.2,-c5*.17);sharkBite(P,bt)}
 if(P.z)P.z.scale.setScalar(s);if(c==2)P.skin.color.copy(cCalm).lerp(cRage,num(d.k,0,1));
 buddyFx(P,c,d.fx,dt);
 mark.position.set(buddy.pos.x,buddy.pos.y+(c==2?8*s:c==4?13:8),buddy.pos.z)}
