// Настройки игры. Меняйте числа и перезагружайте страницу.
// cd = перезарядка в секундах, dmg = урон, hp = здоровье.

// здоровье всех, кроме Бастиона (у него MECH.hp)
const ROBOT_HP=500;

// Общее: бег, рывок, удар
const W={run:8.5,dash:28,dashT:.34,dashCd:5,acc:5,coast:3.5,dashAcc:14,brake:6,turn:10,punch:1.15,hitAt:.45,punchEnd:.8,stop:.075};

// Буян: рост и ярость
const RG={h0:3,h1:6.5,model:5.8,score:1000,dmg:100};

// Буян: пламя
const FIRE={drain:.2,min:.1,len:11,tick:.12};

// Буян: метеор
const METEOR={cd:8,up:24,speed:16,r:4.5,dmg:5,rage:3};

// Бастион
const MECH={hp:700,run:.45,
 punch:{r:3.6,stop:.13,cd:.35},
 gun:{gap:.32,dmg:14,len:40,speed:80},
 blade:{t:.45,r:3.2,dmg:12},
 salvo:{cd:10,n:8,range:34,size:11,r:2.6,dmg:3,delay:.9,fly:1,gap:.09,arc:12},
 slam:{r:6,dmg:4,minFall:7},
 dash:{t:.55,speed:30}};

// Глобстэр
const FROG={s:1.1,hop:8,air:1.3,biteR:2.4,biteDmg:25,pause:.5,chew:[1,2],chewSmall:1,full:35,tongue:20,grab:5,tcd:3,spit:35,speed:40};

// Таргон: хвост
const TAIL={cd:1,dmg:28,r:3};

// Робот: ракетный кулак
const FIST={cd:8,charge:1.5,range:20,extra:40,speed:34,back:42,r:1.6};

// Робот: электрополе
const FIELD={r:12,show:1,stun:1.5,cd:12};

// Парирование
const PAR={max:5,every:300,add:2,win:.35,cd:.7,warn:.3,slow:.45,score:50,ctr:1.5,dmg:50};

// Прыжок: скорость толчка (mech для Меха 05)
const JUMP={v:19,mech:23};

// Уворот
const DODGE={t:.22,cd:1,speed:24};

// Перешагивание уступов
const STEP={big:2,small:1};

// Танки
const TANK={speed:4,range:18,turn:3,rad:1.9};

// Защитник людей
const HERO={at:[.3,.5],hp:300,speed:8.5,dmg:20,reach:3.8,cd:1.1,wind:.55,per:7,reward:300,heal:150};

// Второй защитник
const HERO2={hp:450,speed:10.5,dmg:30,cd:.85,dodge:.35,dodgeCd:2,dash:8,time:.28,slow:.55};

// TURN-сервер Metered: нужен для игры из разных сетей
const TURN=[
 {urls:'turn:global.relay.metered.ca:80',username:'e578b884c64076b45c0685f1',credential:'AVfWccefjlxPPwpN'},
 {urls:'turn:global.relay.metered.ca:80?transport=tcp',username:'e578b884c64076b45c0685f1',credential:'AVfWccefjlxPPwpN'},
 {urls:'turn:global.relay.metered.ca:443',username:'e578b884c64076b45c0685f1',credential:'AVfWccefjlxPPwpN'},
 {urls:'turns:global.relay.metered.ca:443?transport=tcp',username:'e578b884c64076b45c0685f1',credential:'AVfWccefjlxPPwpN'},
];
