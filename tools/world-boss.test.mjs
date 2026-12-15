import test from 'node:test';
import assert from 'node:assert/strict';
import {makeWorld,rpgSyncSeats,rpgJoin,rpgWorldBoss,rpgStep,rpgPack,rpgApply,rpgPromote,rpgWeaponSkill,rpgDungeon,npcNear,MAPS} from '../src/game/rpg.js';
import {WORLD_BOSS as C,WORLD_BOSSES,WORLD_BOSS_PATTERNS} from '../src/game/worldBossData.js';
import {worldBossHit,worldBossKilled,rollWorldBossReward,collectWorldBossMail,worldBossAreaContains,worldBossCoopOpen} from '../src/game/worldBoss.js';
import {cleanBag} from '../src/game/shop.js';
import {RESET,GIFT,MAT_MAX} from '../src/game/itemData.js';
import {DUNGEONS,DUNGEON} from '../src/game/dungeonData.js';
import {thunderbirdAreas} from '../src/game/thunderbirdCombat.js';
const seats=Array.from({length:3},(_,i)=>({id:`wb${i}`,name:`토벌${i}`,hero:{name:`토벌${i}`,job:'archer',elem:'frost',gender:'m'}}));
function setup(){
 const g=makeWorld();g.mySeat=0;g.wb.lastHour=Math.floor(g.wb.clock/C.period);g.out=[];
 rpgSyncSeats(g,seats);for(let i=0;i<3;i++)rpgJoin(g,i,{name:seats[i].name,rs:RESET.id,gift:GIFT.id,lv:100,ts:0,coins:400000,stats:{str:100,hp:100},bag:{oc:1,w:[{u:1,t:'bow',r:10,g:4,p:100,sp:'dragon_bow'}],e:1,n:2}},seats[i].id);
 g.heroes.forEach(h=>{if(h){h.auto=0;h.x=C.portal.x;h.y=C.portal.y+70;}});return g;
}
function advance(g,t){for(let n=0;n<Math.ceil(t/.02);n++)rpgStep(g,.02);}
const E={notice(){}};
test('전격 깃털은 다섯 좁은 경로 사이에 피할 틈이 있고 두 번째 탄막은 틈을 바꾼다',()=>{
 const m={x:1000,y:800},P=WORLD_BOSS_PATTERNS.thunder_feathers;
 const first=thunderbirdAreas('thunder_feathers',0,m,[],0),second=thunderbirdAreas('thunder_feathers',1,m,[],0);
 assert.equal(first.length,5);assert(first.every(s=>s.width===P.width));
 const angle=P.shift,d=600,h={x:m.x+Math.cos(angle)*d,y:m.y+Math.sin(angle)*d*C.squash};
 assert(!first.some(s=>worldBossAreaContains(s,h)));assert(second.some(s=>worldBossAreaContains(s,h)));
});
function birdAttack(index){
 const g=setup();rpgWorldBoss(g,0,{op:'summon',id:'thunderbird'});rpgWorldBoss(g,0,{op:'enter'});
 const a=g.wb.active,m=g.mobs.find(m=>m.id===a.mob),h=g.heroes[0];h.x=m.x-400;h.y=m.y;h.inv=0;
 a.seq=index;a.cd=0;advance(g,.02);return {g,a,m,h};
}
test('뇌광 급강하는 예고 동안 멈추고 경로를 실제로 이동하며 같은 사람은 한 번만 친다',()=>{
 const {g,a,m,h}=birdAttack(1),P=WORLD_BOSS_PATTERNS.thunder_dive,s=a.attack.areas[0],x=m.x,y=m.y,before=h.hp;
 advance(g,1);assert.equal(m.x,x);assert.equal(m.y,y);assert.equal(h.hp,before);
 advance(g,.84);assert(a.attack.diving);assert(m.x<x);assert(m.x>x+Math.cos(s.a)*s.len);
 advance(g,.55);assert.equal(a.attack.step,1);assert.equal(a.attack.areas[0].shape,'ring');
 assert(Math.abs(m.x-(x+Math.cos(s.a)*s.len))<.001);assert.equal(a.attack.hitNames.length,1);
 assert(h.hp<before);const after=h.hp;advance(g,.3);assert.equal(h.hp,after);
 assert.equal(a.attack.areas[0].inner,P.inner);
});
test('급강하 경고 옆으로 피하면 피해가 없고 착지 원 안쪽은 안전하다',()=>{
 const {g,a,m,h}=birdAttack(1),s=a.attack.areas[0];h.x=s.x+Math.cos(s.a)*s.len*.5;h.y=s.y+Math.sin(s.a)*s.len*.5*C.squash+150*C.squash;
 const hp=h.hp;advance(g,2.4);assert.equal(h.hp,hp);assert.equal(a.attack.step,1);
 h.x=m.x;h.y=m.y;advance(g,1.5);assert.equal(h.hp,hp);assert(!a.attack);
});
test('폭풍의 눈은 매 단계 안전 원 안을 보호하고 밖에만 피해를 준다',()=>{
 const {g,a,h}=birdAttack(2),P=WORLD_BOSS_PATTERNS.thunder_eye;
 for(let step=0;step<P.hits;step++){
   const s=a.attack.areas[0];assert.equal(s.shape,'outside');assert(s.x>=P.margin&&s.x<=C.w-P.margin);
   assert(!worldBossAreaContains(s,{x:s.x,y:s.y}));assert(worldBossAreaContains(s,{x:s.x+s.r+1,y:s.y}));
   h.x=s.x;h.y=s.y;const hp=h.hp;advance(g,a.attack.t+.02);assert.equal(h.hp,hp);
 }
 assert(!a.attack);
 const other=birdAttack(2);other.h.x=100;other.h.y=100;const hp=other.h.hp;advance(other.g,other.a.attack.t+.02);assert(other.h.hp<hp);
});
test('급강하 도중 승계해도 같은 위치에서 이어지고 이미 맞은 사람을 다시 치지 않는다',()=>{
 const {g,a,m,h}=birdAttack(1);const s=a.attack.areas[0];h.x=s.x+Math.cos(s.a)*80;h.y=s.y+Math.sin(s.a)*80*C.squash;
 advance(g,2);assert(a.attack.diving);assert.equal(a.attack.hitNames.length,1);
 const guest=makeWorld();rpgSyncSeats(guest,seats);rpgApply(guest,JSON.parse(JSON.stringify(rpgPack(g))));rpgPromote(guest);
 const copy=guest.heroes[0],gm=guest.mobs.find(q=>q.id===m.id),hp=copy.hp;assert(Math.abs(gm.x-m.x)<1);
 advance(guest,.4);assert.equal(copy.hp,hp);assert.equal(guest.wb.active.attack.step,1);
});
test('소환은 광장·코인 확인 후 한 번만 차감하며 중복 출현을 거절한다',()=>{
 const g=setup(),h=g.heroes[0];h.coins=C.fee-1;assert(!rpgWorldBoss(g,0,{op:'summon',id:'dragon'}));assert(!g.wb.active);
 h.coins=400000;h.map='train';assert(!rpgWorldBoss(g,0,{op:'summon',id:'dragon'}));h.map='plaza';
 assert(rpgWorldBoss(g,0,{op:'summon',id:'dragon'}));assert.equal(h.coins,400000-C.fee);assert.equal(C.fee,350000);
 assert(!rpgWorldBoss(g,0,{op:'summon',id:'serpent'}));assert.equal(h.coins,400000-C.fee);assert.equal(g.mobs.filter(m=>m.map===C.map).length,1);
});
test('자연 출현은 시간 경계를 지나 한 번만 발생하고 서버별로 독립이다',()=>{
 const a=setup(),b=setup();a.wbServer='RPG1';b.wbServer='RPG2';const at=(Math.floor(a.wb.clock/C.period)+1)*C.period;
 a.wb.clock=b.wb.clock=at-5;a.wb.lastHour=b.wb.lastHour=at/C.period-1;
 advance(a,.02);advance(b,.02);assert(a.wb.active);assert(b.wb.active);assert.notEqual(a.wb.active.key,b.wb.active.key);assert.notEqual(a.wb.active.id,b.wb.active.id);
 const key=a.wb.active.key;advance(a,1);assert.equal(a.wb.active.key,key);assert.equal(a.heroes[0].coins,400000);
});
test('성역에 세 명이 각각 입장하고 언제든 살아서 나올 수 있다',()=>{
 const g=setup();rpgWorldBoss(g,0,{op:'summon',id:'dragon'});
 for(let i=0;i<3;i++)assert(rpgWorldBoss(g,i,{op:'enter'}));assert(g.heroes.every(h=>!h||h.map===C.map));
 assert(rpgWorldBoss(g,1,{op:'leave'}));assert.equal(g.heroes[1].map,'plaza');
});
test('실제 무기 스킬 피해가 월드보스 기여도에 집계되고 보상을 한 번만 준다',()=>{
 const g=setup();rpgWorldBoss(g,0,{op:'summon',id:'dragon'});rpgWorldBoss(g,0,{op:'enter'});
 const a=g.wb.active,m=g.mobs.find(m=>m.id===a.mob),h=g.heroes[0];m.hp=m.max=a.hp=a.max=1000;h.x=m.x-130;h.y=m.y;h.look=[1,0];h.dir=1;
 rpgWeaponSkill(g,0);advance(g,2);assert.equal(a.phase,'clear');assert(a.contrib[0].damage===1000);assert(h.coins>=400000-C.fee+C.coins[0]);assert(h.bag.m.heart>=10);assert(h.bag.wbDone.includes(a.key));
 assert.equal(h.rec.world_dragon,1);assert.equal(g.heroes[1].rec.world_dragon||0,0);   // 도감 — 피해를 넣은 사람만(12월 15일)
 const before=h.coins;advance(g,1);assert.equal(h.coins,before);
});
test('기여도 정확히 10%는 제외하고 10% 초과만 지급하며 과잉 피해는 집계하지 않는다',()=>{
 const g=setup();rpgWorldBoss(g,0,{op:'summon',id:'serpent'});const a=g.wb.active,m=g.mobs.find(m=>m.id===a.mob);m.hp=m.max=a.hp=a.max=1000;
 worldBossHit(g,m,g.heroes[0],100);m.hp-=100;worldBossHit(g,m,g.heroes[1],110);m.hp-=110;worldBossHit(g,m,g.heroes[2],999999);
 assert.equal(a.contrib[2].damage,790);worldBossKilled(E,g,m);
 assert(!g.heroes[0].bag.wbDone.includes(a.key));assert(g.heroes[1].bag.wbDone.includes(a.key));assert(g.heroes[2].bag.wbDone.includes(a.key));
});
test('드롭은 독립 추첨이고 확정 보상 범위와 코인 100 단위를 지킨다',()=>{
 const all=rollWorldBossReward('dragon',()=>0);assert.equal(all.items.length,13);assert.equal(all.coins,50000);assert.equal(all.items[0].n,10);
 const min=rollWorldBossReward('machine',()=>.999999);assert.equal(min.items.length,1);assert.equal(min.items[0].n,20);assert.equal(min.coins,150000);
 for(let i=0;i<100;i++){const r=rollWorldBossReward('serpent');assert(r.coins>=50000&&r.coins<=150000&&r.coins%100===0);assert(r.items[0].n>=10&&r.items[0].n<=20);}
});
test('가방이 차면 물품을 보관하고 재접속 정리 후 빈 칸만큼 수령한다',()=>{
 const g=setup(),h=g.heroes[0];h.bag.m.heart=MAT_MAX;h.bag.w=Array.from({length:30},(_,i)=>({u:i+1,t:'sword',r:0,g:0,p:1}));h.bag.a=Array.from({length:30},(_,i)=>({u:100+i,s:'head',g:0}));h.bag.n=200;
 h.bag.wbMail=[{k:'material',id:'heart',n:20},{k:'weapon',id:'dragon_dual',n:1},{k:'armor',id:'head',set:'dragon',n:1}];
 assert.equal(collectWorldBossMail(h),0);assert.equal(h.bag.wbMail.length,3);
 h.bag=cleanBag(JSON.parse(JSON.stringify(h.bag)));assert.equal(h.bag.wbMail[0].n,20);h.bag.m.heart-=5;h.bag.w.pop();h.bag.a.pop();
 assert.equal(collectWorldBossMail(h),7);assert.equal(h.bag.wbMail[0].n,15);assert(h.bag.w.some(w=>w.sp==='dragon_dual'));assert(h.bag.a.some(a=>a.set==='dragon'));
});
test('방장 승계는 보스 체력·기여·위험지역·남은 공격을 복구한다',()=>{
 const g=setup();rpgWorldBoss(g,0,{op:'summon',id:'machine'});rpgWorldBoss(g,0,{op:'enter'});advance(g,C.introGrace+.2);
 const a=g.wb.active,m=g.mobs.find(m=>m.id===a.mob);worldBossHit(g,m,g.heroes[0],200);m.hp-=200;advance(g,.02);
 const guest=makeWorld();rpgSyncSeats(guest,seats);rpgApply(guest,JSON.parse(JSON.stringify(rpgPack(g))));rpgPromote(guest);
 assert.equal(guest.wb.active.hp,a.hp);assert.deepEqual(guest.wb.active.contrib,a.contrib);assert.deepEqual(guest.wb.active.attack,a.attack);assert.equal(guest.mobs.find(m=>m.id===a.mob).hp,m.hp);assert.equal(guest.mobs.find(m=>m.id===a.mob).pose,1);
});
test('입장자가 없어 스냅샷에서 몹이 생략돼도 승계하면 복구한다',()=>{
 const g=setup();rpgWorldBoss(g,0,{op:'summon',id:'dragon'});const snap=JSON.parse(JSON.stringify(rpgPack(g)));assert(!snap.m.some(row=>row[0]===g.wb.active.mob));
 const guest=makeWorld();rpgSyncSeats(guest,seats);rpgApply(guest,snap);rpgPromote(guest);assert(guest.mobs.some(m=>m.id===guest.wb.active.mob));
});
test('보스마다 세 패턴이 순서대로 나오고 모든 연속 타격이 끝난다',()=>{
 for(const B of WORLD_BOSSES.filter(b=>b.id!=='void')){/* 공허의 관측자는 체력 50% 이하에서만 교차를 쓴다 — tools/void-boss.test.mjs */const g=setup();rpgWorldBoss(g,0,{op:'summon',id:B.id});rpgWorldBoss(g,0,{op:'enter'});const a=g.wb.active,h=g.heroes[0];h.inv=999;
  for(let n=0;n<3;n++){a.cd=0;advance(g,.02);assert.equal(a.attack.kind,B.attacks[n]);assert.equal(a.attack.major,n===2);
   const expected=WORLD_BOSS_PATTERNS[B.attacks[n]].hits,seen=new Set();
   for(let t=0;t<12&&a.attack;t+=.02){seen.add(a.attack.step);advance(g,.02);}
   assert(!a.attack);assert.equal(seen.size,expected);assert(g.out.some(f=>f.kind==='sk_raid_hit'&&f.pattern===B.attacks[n]));
  }
 }
 assert(worldBossAreaContains({shape:'ring',x:0,y:0,inner:100,r:300},{x:200,y:0}));assert(!worldBossAreaContains({shape:'ring',x:0,y:0,inner:100,r:300},{x:50,y:0}));
});
test('시간 초과는 보상 없이 종료하고 광장으로 돌아간다',()=>{
 const g=setup();rpgWorldBoss(g,0,{op:'summon',id:'dragon'});rpgWorldBoss(g,0,{op:'enter'});g.wb.active.expires=g.wb.clock;g.wb.active.stun=4;g.wb.active.breakPending=true;advance(g,.02);assert.equal(g.wb.active.phase,'fail');assert.equal(g.wb.active.stun,0);assert.equal(g.wb.active.breakPending,false);advance(g,C.endWait+.1);assert.equal(g.wb.active,null);assert.equal(g.heroes[0].map,'plaza');assert(!g.heroes[0].bag.m.heart);
});
test('경고 범위에 남으면 피해를 받고 대쉬 무적이면 피한다',()=>{
 for(const inv of [0,3]){
  const g=setup();rpgWorldBoss(g,0,{op:'summon',id:'dragon'});rpgWorldBoss(g,0,{op:'enter'});const a=g.wb.active,h=g.heroes[0];
  a.cd=0;advance(g,.02);const before=h.hp;h.inv=inv;advance(g,C.wind+.04);
  if(inv)assert.equal(h.hp,before);else assert(h.hp<before*.8);
 }
});
test('같은 자리에 들어온 다른 캐릭터는 이전 기여도와 보상을 물려받지 않는다',()=>{
 const g=setup();rpgWorldBoss(g,0,{op:'summon',id:'dragon'});const a=g.wb.active,m=g.mobs.find(m=>m.id===a.mob);
 worldBossHit(g,m,g.heroes[0],m.hp);
 const replacement=structuredClone(seats);replacement[0]={id:'new',name:'새모험가',hero:{...seats[0].hero,name:'새모험가'}};rpgSyncSeats(g,replacement);
 rpgJoin(g,0,{name:'새모험가',rs:RESET.id,gift:GIFT.id,lv:100,stats:{hp:100},coins:0,bag:{oc:1}},'new');
 worldBossKilled(E,g,m);assert.equal(g.heroes[0].coins,0);assert.equal(g.heroes[0].bag.wbDone.length,0);assert(g.wb.results[0].rewards.some(r=>r.name==='토벌0'&&!r.applied));
});
test('던전 입장권은 코인 대신 한 장 소비하고 중복 요청은 소비하지 않는다',()=>{
 const g=setup(),h=g.heroes[0],d=DUNGEONS[0];h.x=DUNGEON.npc.x;h.y=DUNGEON.npc.y;h.coins=0;h.bag.m.dungeon_ticket=2;
 assert(rpgDungeon(g,0,{op:'enter',id:d.id,ticket:true}));assert.equal(h.bag.m.dungeon_ticket,1);assert.equal(h.coins,0);
 rpgDungeon(g,0,{op:'enter',id:d.id,ticket:true});assert.equal(h.bag.m.dungeon_ticket,1);assert(MAPS[h.map].dungeon);
});

function major(id='dragon'){
 const g=setup();rpgWorldBoss(g,0,{op:'summon',id});
 for(let i=0;i<3;i++){rpgWorldBoss(g,i,{op:'enter'});g.heroes[i].lv=400;g.heroes[i].inv=999;}
 const a=g.wb.active,m=g.mobs.find(m=>m.id===a.mob);a.seq=id==='void'?3:2;a.cd=0;advance(g,.02);   // 공허의 관측자는 큰 기술이 사건의 지평선(4.6초 예고)
 advance(g,id==='void'?3.1:1.7);assert(worldBossCoopOpen(a));return {g,a,m};
}
test('만렙 세 명의 실제 무기 스킬을 맞추면 패턴을 취소하고 4초 기절한다',()=>{
 const {g,a,m}=major();g.heroes.filter(Boolean).forEach(h=>{h.x=m.x-100;h.y=m.y;h.look=[1,0];});
 rpgWeaponSkill(g,0);rpgWeaponSkill(g,1);advance(g,.04);assert(!a.stun);assert.equal(a.attack.coop.length,2);
 rpgWeaponSkill(g,2);advance(g,.04);assert(a.stun>3.9);assert.equal(a.attack,null);assert(g.out.some(f=>f.kind==='sk_raid_break'));
 const hits=g.out.filter(f=>f.kind==='sk_raid_hit').length;advance(g,3.5);assert.equal(g.out.filter(f=>f.kind==='sk_raid_hit').length,hits);assert(a.stun>0);
});
test('한 사람의 다단 공격·평타·지속 피해·만렙 미만은 합동 인원을 채우지 않는다',()=>{
 const {g,a,m}=major();for(let i=0;i<20;i++)worldBossHit(g,m,g.heroes[0],10);
 assert.equal(a.attack.coop.length,1);worldBossHit(g,m,g.heroes[1],10,{direct:false});assert.equal(a.attack.coop.length,1);
 g.heroes[1].lv=399;worldBossHit(g,m,g.heroes[1],10);assert.equal(a.attack.coop.length,1);
 worldBossHit(g,m,g.heroes[2],10);assert.equal(a.attack.coop.length,2);assert(!a.stun);
});
test('만렙 세 명이 자동 평타를 유지해도 합동 차단이 저절로 발동하지 않는다',()=>{
 const {g,a,m}=major();g.heroes.filter(Boolean).forEach(h=>{h.x=m.x-100;h.y=m.y;h.auto=1;h.cd=0;});
 advance(g,.4);assert(!a.stun);assert.equal(a.attack.coop.length,0);assert(a.contrib.length>0);
});
test('너무 이른 타격과 0.85초 넘게 어긋난 타격은 차단에 실패한다',()=>{
 const {g,a,m}=major();a.attack.t=2;for(const h of g.heroes.filter(Boolean))worldBossHit(g,m,h,10);assert.equal(a.attack.coop.length,0);
 a.attack.t=1.5;worldBossHit(g,m,g.heroes[0],10);advance(g,.9);worldBossHit(g,m,g.heroes[1],10);worldBossHit(g,m,g.heroes[2],10);assert(!a.stun);assert.equal(a.attack.coop.length,2);
 worldBossHit(g,m,g.heroes[0],10);assert.equal(a.stun,C.coop.stun);assert.equal(a.attack,null);
});
test('모든 보스의 합동 차단과 기절은 방장 승계 후에도 유지된다',()=>{
 for(const B of WORLD_BOSSES){const {g,a,m}=major(B.id);g.heroes.filter(Boolean).forEach(h=>worldBossHit(g,m,h,10));assert(a.stun>0);
 const guest=makeWorld();rpgSyncSeats(guest,seats);rpgApply(guest,JSON.parse(JSON.stringify(rpgPack(g))));rpgPromote(guest);
 assert.equal(guest.wb.active.stun,4);assert.equal(guest.wb.active.attack,null);advance(guest,.5);assert(guest.wb.active.stun<4&&guest.wb.active.stun>3.4);assert(!guest.out.some(f=>f.kind==='sk_raid_hit'));
 }
});
test('뇌조만 새 무기 셋과 뇌제 방어구 넷을 독립 추첨한다',()=>{
 const expected=['storm_staff','violet_bow','azure_dual'];
 const all=rollWorldBossReward('thunderbird',()=>0);
 assert.deepEqual(all.items.filter(x=>x.k==='weapon').map(x=>x.id),expected);
 assert.deepEqual(all.items.filter(x=>x.k==='armor').map(x=>x.id+':'+x.set),['head','body','legs','feet'].map(s=>s+':thunderbird'));
 for(const id of ['dragon','serpent','machine'])assert(!rollWorldBossReward(id,()=>0).items.some(x=>expected.includes(x.id)));
 const none=rollWorldBossReward('thunderbird',()=>.02);assert(!none.items.some(x=>x.k==='weapon'));
 let draws=0;
 const single=rollWorldBossReward('thunderbird',()=>[0,.019,.02,.5][draws++]??1-Number.EPSILON);
 assert.deepEqual(single.items.filter(x=>x.k==='weapon').map(x=>x.id),['storm_staff']);
});
test('뇌조 무기는 가방이 가득 차도 재접속·승계 뒤 수령할 수 있다',()=>{
 const g=setup(),h=g.heroes[0],ids=['storm_staff','violet_bow','azure_dual'];
 h.bag.w=Array.from({length:30},(_,i)=>({u:i+1,t:'sword',r:0,g:0,p:1}));h.bag.n=31;
 h.bag.wbMail=ids.map(id=>({k:'weapon',id,n:1}));
 assert.equal(collectWorldBossMail(h),0);
 h.bag=cleanBag(JSON.parse(JSON.stringify(h.bag)));assert.equal(h.bag.wbMail.length,3);
 h.bag.w.splice(0,3);assert.equal(collectWorldBossMail(h),3);assert.equal(h.bag.wbMail.length,0);
 assert.deepEqual(h.bag.w.slice(-3).map(w=>w.sp),ids);
 assert(h.bag.w.slice(-3).every(w=>w.g===4&&w.r>=0));
 rpgWorldBoss(g,0,{op:'summon',id:'thunderbird'});rpgWorldBoss(g,0,{op:'enter'});
 const a=g.wb.active,m=g.mobs.find(m=>m.id===a.mob);worldBossHit(g,m,h,200);m.hp-=200;
 const guest=makeWorld();rpgSyncSeats(guest,seats);rpgApply(guest,JSON.parse(JSON.stringify(rpgPack(g))));rpgPromote(guest);
 assert.equal(guest.wb.active.id,'thunderbird');assert.equal(guest.mobs.find(m=>m.id===a.mob).type,'world_thunderbird');
 assert.deepEqual(guest.heroes[0].bag.w.slice(-3).map(w=>w.sp),ids);
});
test('뇌조 실제 토벌은 기여자에게 전용 무기 셋을 한 번만 지급한다',()=>{
 const g=setup(),h=g.heroes[0];rpgWorldBoss(g,0,{op:'summon',id:'thunderbird'});
 const a=g.wb.active,m=g.mobs.find(m=>m.id===a.mob),rng=Math.random;
 worldBossHit(g,m,h,m.hp);
 try{Math.random=()=>0;worldBossKilled(E,g,m);}finally{Math.random=rng;}
 assert.equal(a.phase,'clear');assert.equal(h.bag.wbDone.filter(k=>k===a.key).length,1);
 const weapons=h.bag.w.filter(w=>['storm_staff','violet_bow','azure_dual'].includes(w.sp));
 assert.equal(weapons.length,3);const before=h.bag.w.length;
 worldBossKilled(E,g,m);assert.equal(h.bag.w.length,before);
 assert.equal(cleanBag(JSON.parse(JSON.stringify(h.bag))).w.filter(w=>weapons.some(q=>q.sp===w.sp)).length,3);
});
test('기절 차단에 실패하면 큰 기술이 여러 단계로 터지고 공격력이 증가했다',()=>{
 const {g,a}=major('machine'),h=g.heroes[0];h.inv=0;const s=a.attack.areas[0];h.x=s.x+100;h.y=s.y;const before=h.hp;
 advance(g,a.attack.t+.02);assert(h.hp<before*.6);assert.equal(a.attack.step,1);assert(a.attack.major);assert(!a.stun);
});
test('다섯 보스는 이전 체력에서 남은 체력과 기여 비율을 보존해 새 체력으로 바뀐다',()=>{
 const old=[11500000,12000000,12500000,13000000,15000000],updated=[300000000,360000000,400000000,450000000,640000000];
 WORLD_BOSSES.slice(0,old.length).forEach((B,i)=>{
  const g=setup();rpgWorldBoss(g,0,{op:'summon',id:B.id});const a=g.wb.active,m=g.mobs.find(m=>m.id===a.mob);
  assert.equal(m.max,updated[i]);
  a.balance=4;m.max=a.max=old[i];m.hp=a.hp=old[i]/2;a.contrib=[{name:'토벌0',damage:old[i]/2}];advance(g,.02);
  assert.equal(m.max,updated[i]);assert.equal(m.hp,updated[i]/2);assert.equal(a.max,updated[i]);assert.equal(a.contrib[0].damage,updated[i]/2);
 });
});
test('버전 표식이 같아도 이전 체력이 남은 보스 다섯 종을 고치고 화면 스냅샷에도 반영한다',()=>{
 const old=[11500000,12000000,12500000,13000000,15000000];
 WORLD_BOSSES.slice(0,old.length).forEach((B,i)=>{
  const g=setup();rpgWorldBoss(g,0,{op:'summon',id:B.id});const a=g.wb.active,m=g.mobs.find(m=>m.id===a.mob);
  m.max=a.max=old[i];m.hp=a.hp=old[i]/2;a.contrib=[{name:'토벌0',damage:old[i]/2}];advance(g,.02);
  assert.equal(m.max,B.hp);assert.equal(m.hp,B.hp/2);assert.equal(a.hp,B.hp/2);assert.equal(a.max,B.hp);assert.equal(a.contrib[0].damage,B.hp/2);
  const snap=rpgPack(g);assert.equal(snap.wb.active.max,B.hp);assert.equal(snap.wb.active.hp,B.hp/2);
  a.max=old[i];advance(g,.02);assert.equal(a.max,B.hp);assert.equal(m.hp,B.hp/2);
 });
});
test('광장 포탈 근처에서만 소환·입장하고 포탈은 대화 대상이다',()=>{
 const g=setup(),h=g.heroes[0];h.x=900;h.y=820;assert(!rpgWorldBoss(g,0,{op:'summon',id:'dragon'}));
 h.x=C.portal.x;h.y=C.portal.y+70;assert(npcNear(h).worldBoss);assert(rpgWorldBoss(g,0,{op:'summon',id:'dragon'}));
 h.x=900;h.y=820;assert(!rpgWorldBoss(g,0,{op:'enter'}));h.x=C.portal.x;h.y=C.portal.y+70;assert(rpgWorldBoss(g,0,{op:'enter'}));
});
// 즉사 기술(11월 4일) — 네 보스 모두 네 번째 공격. 안전한 자리는 멀쩡하고 범위 안은 방어와 상관없이 쓰러진다
const DOOM={dragon:'dragon_doom',serpent:'serpent_doom',machine:'machine_doom',thunderbird:'thunder_doom'};
function safeSpot(s,m){
 if(s.shape==='shelter')return {x:s.safes[0].x,y:s.safes[0].y};
 if(s.shape==='cone')return {x:m.x-Math.cos(s.a)*120,y:m.y-Math.sin(s.a)*120*C.squash};
 if(s.shape==='ring')return {x:m.x+60,y:m.y};
 return {x:m.x+(m.x>C.w/2?-1:1)*(s.r+150),y:m.y};
}
for(const [id,kind] of Object.entries(DOOM))test(`${id} 즉사 기술은 예고 뒤 안전한 자리만 살리고 범위 안은 방어와 상관없이 쓰러뜨린다`,()=>{
 const g=setup();rpgWorldBoss(g,0,{op:'summon',id});for(let i=0;i<3;i++)rpgWorldBoss(g,i,{op:'enter'});
 const a=g.wb.active,m=g.mobs.find(q=>q.id===a.mob),B=WORLD_BOSSES.find(b=>b.id===id),P=WORLD_BOSS_PATTERNS[kind];
 assert.equal(B.attacks[3],kind);assert(P.doom&&P.major&&P.hint);
 const [h0,h1,h2]=g.heroes.filter(Boolean);[h0,h1,h2].forEach(h=>{h.inv=0;h.x=m.x+300;h.y=m.y+120;});
 a.seq=3;a.cd=0;advance(g,.02);assert.equal(a.attack.kind,kind);assert(a.attack.t>4);
 const s=a.attack.areas[0],safe=safeSpot(s,m);
 Object.assign(h0,safe);assert(!worldBossAreaContains(s,h0),'안전 자리');
 const danger=s.shape==='ring'||s.shape==='shelter'?{x:m.x+500,y:m.y}:s.shape==='cone'?{x:m.x+Math.cos(s.a)*300,y:m.y+Math.sin(s.a)*300*C.squash}:{x:m.x+80,y:m.y};
 Object.assign(h1,danger);Object.assign(h2,danger);h2.guard=99;assert(worldBossAreaContains(s,h1),'위험 자리');
 const hp0=h0.hp;advance(g,a.attack.t+.04);
 assert.equal(h0.hp,hp0);assert(h0.down<=0);assert.equal(h1.hp,0);assert(h1.down>0);assert.equal(h2.hp,0);assert(h2.down>0);
});
test('즉사 기술도 마지막 1.6초에 합동 공격으로 끊을 수 있다',()=>{
 const g=setup();g.heroes.filter(Boolean).forEach(h=>h.lv=C.coop.lv);rpgWorldBoss(g,0,{op:'summon',id:'machine'});for(let i=0;i<3;i++)rpgWorldBoss(g,i,{op:'enter'});
 const a=g.wb.active,m=g.mobs.find(q=>q.id===a.mob);a.seq=3;a.cd=0;advance(g,.02);
 a.attack.t=1;assert(worldBossCoopOpen(a));g.heroes.filter(Boolean).forEach(h=>worldBossHit(g,m,h,10));assert.equal(a.attack,null);assert.equal(a.stun,C.coop.stun);
});

test('성역에 들어와 등장 연출을 보는 동안(introGrace)은 보스가 공격을 시작하지 않고, 이미 싸우는 중이면 늦추지 않는다',()=>{
 const g=setup();rpgWorldBoss(g,0,{op:'summon',id:'dragon'});rpgWorldBoss(g,0,{op:'enter'});
 advance(g,C.introGrace-.2);assert.equal(g.wb.active.attack,null,'연출 동안은 공격 없음');
 advance(g,.4);assert(g.wb.active.attack,'연출이 끝나면 공격을 시작한다');
 // 다른 사람이 싸우는 중(체력이 깎임)에 들어오면 화면은 이름표만 — 공격 간격을 늘리지 않는다
 const h=setup();rpgWorldBoss(h,0,{op:'summon',id:'serpent'});rpgWorldBoss(h,0,{op:'enter'});
 const a=h.wb.active,m=h.mobs.find(m=>m.id===a.mob);worldBossHit(h,m,h.heroes[0],500);m.hp-=500;a.hp=m.hp;a.cd=1;
 h.heroes[1].x=C.portal.x;h.heroes[1].y=C.portal.y+70;rpgWorldBoss(h,1,{op:'enter'});assert.equal(a.cd,1);
});
