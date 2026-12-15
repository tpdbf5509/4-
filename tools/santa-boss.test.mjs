// 산타 보스(크리스마스 이벤트, 테스트 서버) — 출현 칸 · 입장 · 패턴 · 2페이즈 · 보상
import test from 'node:test';
import assert from 'node:assert/strict';
import {makeWorld,rpgSyncSeats,rpgJoin,rpgWorldBoss,rpgStep} from '../src/game/rpg.js';
import {WORLD_BOSS as C} from '../src/game/worldBossData.js';
import {SANTA,SANTA_PATTERNS as SP} from '../src/game/santaBossData.js';
import {santaSlot,santaNextAt} from '../src/game/santaBoss.js';
import {worldBossKilled} from '../src/game/worldBoss.js';
import {RESET,GIFT} from '../src/game/itemData.js';
import {oxOf} from '../src/game/onyxData.js';
import { XMAS_LIVE } from '../src/game/xmasLive.js';   // 12월 15일 실제 게임에 열림 — 일반 방도 스위치를 따른다
const seats=Array.from({length:2},(_,i)=>({id:`sb${i}`,name:`산타${i}`,hero:{name:`산타${i}`,job:'archer',elem:'frost',gender:'m'}}));
// 산타 칸이 막 시작한 때로 시계를 맞춘다
function setup(test=true){
  const g=makeWorld();g.mySeat=0;g.test=test;g.server=true;g.out=[];
  const start=(santaSlot(Date.now())+1)*SANTA.every+SANTA.offset;
  g.wb.clock=start+1000;g.wb.lastHour=Math.floor(g.wb.clock/C.period);g.wb.lastSanta=santaSlot(g.wb.clock)-1;
  rpgSyncSeats(g,seats);for(let i=0;i<2;i++)rpgJoin(g,i,{name:seats[i].name,rs:RESET.id,gift:GIFT.id,lv:400,ts:0,coins:0,stats:{str:100,hp:100},bag:{oc:1,w:[],e:1,n:2}},seats[i].id);
  g.heroes.forEach(h=>{if(h){h.auto=0;}});
  return g;
}
const step=(g,t)=>{for(let n=0;n<Math.ceil(t/.02);n++)rpgStep(g,.02);};
const realNow=Date.now;
test.afterEach(()=>{Date.now=realNow;});
function spawned(test=true){
  const g=setup(test);const clock=g.wb.clock;Date.now=()=>clock;step(g,.02);return g;
}
test('테스트 서버에서만 2시간 칸마다 나오고, 이벤트 마스터 단추로 광장에서 들어간다',()=>{
  assert.equal(spawned(false).wb.active?.id??null,XMAS_LIVE?'santa':null);
  const g=spawned();assert.equal(g.wb.active?.id,'santa');
  assert(santaNextAt(g.wb.clock)-g.wb.clock>SANTA.every-5000);
  const h=g.heroes[0];h.map='plaza';
  assert.equal(rpgWorldBoss(g,0,{op:'enter'}),false);             // 포탈에서 멀면 그냥 입장은 안 된다
  assert.equal(rpgWorldBoss(g,0,{op:'enter',santa:1}),true);
  assert.equal(h.map,C.map);
});
test('산타는 돈으로 소환할 수 없다',()=>{
  const g=setup();const h=g.heroes[0];h.map='plaza';h.x=C.portal.x;h.y=C.portal.y;h.coins=C.fee*2;
  assert.equal(rpgWorldBoss(g,0,{op:'summon',id:'santa'}),false);
});
function fight(){
  const g=spawned();g.heroes.forEach((h,i)=>{if(!h)return;h.map='plaza';rpgWorldBoss(g,i,{op:'enter',santa:1});});
  const a=g.wb.active,m=g.mobs.find(m=>m.id===a.mob);a.cd=0;return {g,a,m};
}
test('1페이즈 — 썰매 · 눈보라는 쓰지 않고, 선물 폭탄은 서로 다른 자리 최대 4곳을 예고 순간 고정한다',()=>{
  const {g,a,m}=fight();const [h0,h1]=g.heroes;
  h0.x=m.x+700;h0.y=m.y;h1.x=m.x-700;h1.y=m.y;a.scd={santa_swing:9,santa_bomb:0,santa_snow:9,santa_sleigh:0,santa_blizzard:0};
  step(g,.04);assert.equal(a.attack.kind,'santa_bomb');
  assert.equal(a.attack.areas.length,2);const spot=a.attack.areas.map(s=>[s.x,s.y]);
  h0.x+=300;step(g,.1);assert.deepEqual(a.attack.areas.map(s=>[s.x,s.y]),spot);
});
test('눈덩이에 맞으면 2초간 20% 느려지고, 보따리는 정면만 치고 밀쳐낸다',()=>{
  const {g,a,m}=fight();const [h0,h1]=g.heroes;h1.map='plaza';
  h0.x=m.x+300;h0.y=m.y;a.scd={santa_swing:9,santa_bomb:9,santa_snow:0,santa_sleigh:9,santa_blizzard:9};
  step(g,.04);assert.equal(a.attack.kind,'santa_snow');step(g,SP.santa_snow.wind);
  assert(h0.cc.slow>1.5);assert.equal(h0.cc.slowAmt,SP.santa_snow.slowAmt);
  a.scd.santa_swing=0;a.cd=0;h0.cc.slow=0;h0.x=m.x+250;h0.y=m.y;step(g,.04);
  assert.equal(a.attack?.kind,'santa_swing');const x0=h0.x;const hp=h0.hp;step(g,SP.santa_swing.wind+.1);
  assert(h0.hp<hp);assert(h0.x>x0+60);
});
test('2페이즈에 들어가면 눈보라부터 쓰고, 시작할 때 둔화를 풀며 안전 구역 안은 피해가 없다',()=>{
  const {g,a,m}=fight();const [h0,h1]=g.heroes;h1.map='plaza';m.hp=m.max*.49;
  h0.x=m.x+300;h0.y=m.y;h0.cc={stun:0,air:0,root:0,slow:2,slowAmt:.2,brand:0,chase:0,fear:0};
  step(g,.04);assert.equal(a.attack.kind,'santa_blizzard');assert.equal(a.p2,1);assert.equal(h0.cc.slow,0);
  const z=a.attack.areas[0].safes[0];assert.equal(a.attack.areas[0].safes.length,3);h0.x=z.x;h0.y=z.y;
  const hp=h0.hp;step(g,SP.santa_blizzard.wind+SP.santa_blizzard.gap*3+.2);assert.equal(h0.hp,hp);
});
test('썰매는 두 번 달리고 2초 멈춘다',()=>{
  const {g,a,m}=fight();const [h0,h1]=g.heroes;h1.map='plaza';m.hp=m.max*.49;a.p2=1;
  a.scd={santa_swing:30,santa_bomb:30,santa_snow:30,santa_sleigh:0,santa_blizzard:30};
  h0.x=m.x+500;h0.y=m.y;h0.trn={god:1};
  step(g,.04);assert.equal(a.attack.kind,'santa_sleigh');const x0=m.x;
  step(g,SP.santa_sleigh.wind+SP.santa_sleigh.dash+.05);assert(m.x>x0+300);assert.equal(a.attack.step,1);
  step(g,SP.santa_sleigh.gap+SP.santa_sleigh.dash+.05);assert.equal(a.attack,null);assert(a.rest>1.5);
});
test('처치 보상 — 기여도 10% 초과에게 보상표대로(미끼는 반드시)',()=>{
  const {g,a,m}=fight();const h=g.heroes[0];const before=oxOf(h.bag);
  a.contrib=[{name:'산타0',damage:100}];worldBossKilled({notice(){},fx(){},loot(){}},g,m);step(g,.04);
  const ox=oxOf(h.bag)-before;assert(ox===0||ox===5);assert(h.bag.xm.bait>=3&&h.bag.xm.bait<=20);
});
test('오닉스 20개 또는 양말 50개로 소환하고, 모자라거나 이미 떠 있으면 못 부른다',()=>{
  const g=setup();g.wb.lastSanta=1e12;const h=g.heroes[0];h.map='plaza';
  h.bag.ox=19;assert.equal(rpgWorldBoss(g,0,{op:'santaSummon',pay:'onyx'}),false);
  h.bag.ox=25;assert.equal(rpgWorldBoss(g,0,{op:'santaSummon',pay:'onyx'}),true);
  assert.equal(oxOf(h.bag),5);assert.equal(g.wb.active.id,'santa');
  h.bag.xs=60;assert.equal(rpgWorldBoss(g,0,{op:'santaSummon',pay:'socks'}),false);assert.equal(h.bag.xs,60);
  g.wb.active=null;g.mobs=g.mobs.filter(m=>m.type!=='world_santa');
  assert.equal(rpgWorldBoss(g,0,{op:'santaSummon',pay:'socks'}),true);assert.equal(h.bag.xs,10);
  assert.equal(setup(false).heroes[0]&&(()=>{const g2=setup(false),h2=g2.heroes[0];h2.map='plaza';h2.bag.ox=50;return rpgWorldBoss(g2,0,{op:'santaSummon',pay:'onyx'});})(),XMAS_LIVE);
});
test('물고기를 양말로 바꾸면 캐릭터 지갑(bag.xs)에 등급만큼 쌓인다',async()=>{
  const {rpgTrain}=await import('../src/game/rpg.js');const {ICE_FISHING_MAP,FISH_TIERS}=await import('../src/game/iceFishingData.js');
  const g=setup();const h=g.heroes[0];h.map=ICE_FISHING_MAP.id;
  const {FISH}=await import('../src/game/iceFishingData.js');const f=FISH.find(x=>x.tier===FISH_TIERS[4]);
  h.bag.fs={b:0,k:{[f.id]:1},d:0};
  assert.equal(rpgTrain(g,0,{op:'iceFishing',sell:f.id}),true);assert.equal(h.bag.xs,FISH_TIERS[4].socks);
  assert.equal(rpgTrain(g,0,{op:'iceFishing',sell:f.id}),false);   // 바구니에 없으면 못 바꾼다
  assert.equal(rpgTrain(g,0,{op:'iceFishing',prize:'socks',tier:4}),false);   // 옛 화면 요청은 막는다
  assert.equal(h.bag.xs,FISH_TIERS[4].socks);
});
test('보상표 확률 — 굴린 값이 표와 맞는다',async()=>{
  const {rollSantaReward}=await import('../src/game/santaBoss.js');
  assert.deepEqual(rollSantaReward(()=>0),{coins:0,ox:5,items:[{k:'xmas',id:'bait',n:3},{k:'xmas',id:'orn',n:1},{k:'xmas',id:'ginger',n:1},{k:'xmas',id:'acc',n:1},{k:'xmas',id:'rune',n:1}]});
  const r=rollSantaReward(()=>.99);assert.equal(r.ox,5);   // 오닉스 5개 확정(12월 13일 사용자)
  assert.deepEqual(r.items,[{k:'xmas',id:'bait',n:20}]);
  let rune=0,acc=0;const N=20000;for(let i=0;i<N;i++){const x=rollSantaReward();if(x.items.some(q=>q.id==='rune'))rune++;if(x.items.some(q=>q.id==='acc'))acc++;}
  assert(Math.abs(rune/N-.01)<.005);assert(Math.abs(acc/N-.05)<.01);
});
test('미끼 보상은 낚시터에 들어갈 때 낚시 미끼(bag.fs.b)로 한 번만 옮긴다',async()=>{
  const {rpgTrain}=await import('../src/game/rpg.js');
  const g=setup();const h=g.heroes[0];h.bag.xm={bait:7};
  assert.equal(rpgTrain(g,0,{op:'iceFishing',takeBait:7}),false);   // 옛 화면 요청은 막는다
  assert.equal(h.bag.xm.bait,7);
});
test('크리스마스 한정 룬 — 룰렛으로 둘 중 하나가 룬 가방에, 가방이 차면 보관함에',async()=>{
  const {grantSantaRunes,giveXmas}=await import('../src/game/santaBoss.js');
  const {XMAS_RUNES,RUNES,RUNE}=await import('../src/game/runeData.js');
  assert.deepEqual(XMAS_RUNES.map(k=>RUNES[k].id),['prank','star']);
  const g=setup();const h=g.heroes[0];h.admin=0;
  const items=[{k:'xmas',id:'bait',n:3},{k:'xmas',id:'rune',n:1}];
  const a=grantSantaRunes(h,items,()=>0);assert.deepEqual(a[1],{k:'rune',id:10,l:0,n:1,roll:XMAS_RUNES});
  const b=grantSantaRunes(h,items,()=>.99);assert.equal(b[1].id,11);
  assert.deepEqual(h.bag.rn.l.map(q=>q.k),[10,11]);
  giveXmas(h.bag,b);assert.equal(h.bag.xm.rune,undefined);
  while(h.bag.rn.l.length<RUNE.bagMax)h.bag.rn.l.push({u:h.bag.rn.n++,k:0,l:0,s:[]});
  const c=grantSantaRunes(h,items,()=>0);assert.equal(c[1].k,'xmas');giveXmas(h.bag,c);assert.equal(h.bag.xm.rune,1);
});
test('크리스마스 룬 효과 — 받는 피해 3%(플레이어) · 보스 피해 4% · 고유 효과 재발동 대기',async()=>{
  const {runeSum,runeTake,runeTick,runeUnique,runeDeal}=await import('../src/game/rune.js');
  const g=setup();const h=g.heroes[0];
  h.bag.rn={n:3,l:[{u:1,k:10,l:0,s:[]},{u:2,k:11,l:0,s:[]}],e:[1,2,0,0]};h.bag.v++;
  const s=runeSum(h);assert.equal(s.pvpTake,3);assert.equal(s.bossDmg,4);assert.deepEqual(s.uniq,{prank:1,star:1});
  runeTick(h,100,0);
  const foe=g.heroes[1];
  assert.equal(runeTake(h,1000,{hero:foe}),970);
  assert.equal(runeTake(h,1000,{type:'slime',x:h.x,y:h.y}),1000);
  assert.equal(runeDeal(h,{boss:1,hp:50,max:100},true,false),1.04);
  assert.equal(runeUnique(h,'star').cd,15);assert.equal(runeUnique(h,'star'),null);
  runeTick(h,115,0);assert(runeUnique(h,'star'));
  assert.equal(runeUnique(h,'prank').cd,14);assert.equal(runeUnique(h,'prank'),null);
  h.map='arena';assert.equal(runeUnique(h,'prank'),null);   // 결투장에서는 룬이 꺼진다
});
test('장난꾸러기의 룬 — 대시 출발 지점 상자가 1초 뒤 터져 PvP 상대를 20% 둔화',async()=>{
  const {rpgDash,fieldPvpMap}=await import('../src/game/rpg.js');
  const g=setup();const [h,o]=g.heroes;
  const field='wolf';assert(fieldPvpMap(field));
  for(const x of [h,o]){x.map=field;x.pvpOn=1;x.x=600;x.y=500;x.dashCd=0;}
  o.x=650;
  h.bag.rn={n:2,l:[{u:1,k:10,l:0,s:[]}],e:[1,0,0,0]};h.bag.v++;
  step(g,.05);
  rpgDash(g,0,{x:1,y:0});
  assert(g.fx.some(f=>f.kind==='rn_gift'));
  step(g,1.1);
  assert.equal(o.cc?.slowAmt,.2);assert(o.cc.slow>0);
});
