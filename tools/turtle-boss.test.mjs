import test from 'node:test';
import assert from 'node:assert/strict';
import {RpgRoom} from '../server/src/room.js';
import {makeWorld,rpgSyncSeats,rpgJoin,rpgStep,rpgWorldBoss,rpgWeaponSkill,rpgDuel,rpgFire,rpgPack,rpgApply,rpgPromote,RPG,SNAP_ORDER} from '../src/game/rpg.js';
import {WORLD_BOSS as C,WORLD_BOSSES,WORLD_BOSS_PATTERNS as P} from '../src/game/worldBossData.js';
import {worldBossAreaContains,worldBossHit,worldBossKilled,rollWorldBossReward,collectWorldBossMail} from '../src/game/worldBoss.js';
import {turtleBossAreas,turtleBossBegin} from '../src/game/turtleBossCombat.js';
import {NC_BOSS_SKILL} from '../src/game/necroData.js';
import {REC_IDS} from '../src/game/socialData.js';
import {TURTLE_WEAPONS,worldArt,worldArtFrame,WORLD_WEAPON_SKILLS} from '../src/game/worldEquipmentData.js';
import {cleanBag,specialsFor,specialTier} from '../src/game/shop.js';
import {worldTurtleTake,worldTurtleGuard,worldTurtlePierce,worldArmorAbsorb,worldArmorTick,packArmor,applyArmor} from '../src/game/armor.js';
import {RESET,GIFT} from '../src/game/itemData.js';
import {DUEL} from '../src/game/duelBalance.js';
import {highTake} from '../src/game/highCombat.js';
import {classCut} from '../src/game/jobTuneData.js';

const advance=(g,seconds)=>{for(let i=0;i<Math.ceil(seconds/.02);i++)rpgStep(g,.02);};
const slots=['head','body','legs','feet'];
function setup(n,weapon=null){
  const g=makeWorld(),job=weapon?.t==='staff'?'mage':weapon?.t==='bow'?'archer':'warrior';
  const seats=Array.from({length:n},(_,i)=>({id:`turtle${i}`,name:`해류${i}`,hero:{name:`해류${i}`,job,elem:'frost',gender:'m'}}));
  g.mySeat=0;g.wb.lastHour=Math.floor(g.wb.clock/C.period);rpgSyncSeats(g,seats);
  seats.forEach((seat,i)=>{
    const item=weapon&&i===0?{u:1,t:weapon.t,r:specialTier(weapon),g:weapon.g,p:100,sp:weapon.id}:null;
    rpgJoin(g,i,{name:seat.name,rs:RESET.id,gift:GIFT.id,lv:1000,coins:1e6,stats:{hp:100,str:100,int:100},
      bag:{oc:1,w:item?[item]:[],e:item?1:0,n:20}},seat.id);
    Object.assign(g.heroes[i],{auto:0,x:C.portal.x,y:C.portal.y});
  });
  return {g,seats,heroes:g.heroes.filter(Boolean)};
}
function raid(n,pattern){
  const {g,seats,heroes}=setup(n);
  assert(rpgWorldBoss(g,0,{op:'summon',id:'turtle'}));
  heroes.forEach((h,i)=>{assert(rpgWorldBoss(g,i,{op:'enter'}));h.inv=0;});
  const a=g.wb.active,m=g.mobs.find(m=>m.id===a.mob);
  if(pattern!==undefined){a.seq=pattern;a.cd=0;advance(g,.02);}
  return {g,seats,heroes,a,m};
}

test('여섯 번째 순환 · 소환비 · 기존 몹과 처치 기록 번호',()=>{
  assert.deepEqual(WORLD_BOSSES.map(b=>[b.id,b.hp]),[
    ['dragon',300000000],['serpent',360000000],['machine',400000000],['thunderbird',450000000],['void',640000000],['turtle',720000000],
  ]);
  assert.equal(SNAP_ORDER.mobs.indexOf('world_void'),41);
  assert.equal(SNAP_ORDER.mobs.indexOf('world_turtle'),63);
  assert.equal(REC_IDS.indexOf('alch'),67);
  assert.equal(REC_IDS.indexOf('world_turtle'),68);
  const {g,heroes:[h],a}=raid(1);
  assert.equal(h.coins,650000);assert.equal(a.expires-g.wb.clock,C.duration);assert(a.cd>=C.introGrace);
  assert.equal(rpgWorldBoss(g,0,{op:'summon',id:'turtle'}),false);
  assert.equal(h.coins,650000);
  const natural=makeWorld();natural.wbServer='RPG4';
  let hour=Math.floor(Date.now()/C.period)+1;
  while((hour+4)%6!==5)hour++;
  Object.assign(natural.wb,{clock:hour*C.period,lastHour:hour-1});
  advance(natural,.02);assert.equal(natural.wb.active.id,'turtle');
});

test('악문 두 타격 · 쇠사슬 재조준과 고정된 범위',()=>{
  const {g,a,m,heroes}=raid(3,0),bite=a.attack.areas[0];
  assert.deepEqual([bite.len,bite.arc,a.attack.life],[520,.60,1.5]);
  heroes.forEach(h=>{h.x=m.x+Math.cos(bite.a)*160;h.y=m.y+Math.sin(bite.a)*160*C.squash;});
  const hp=heroes[0].hp;advance(g,a.attack.t+.02);
  assert(heroes[0].hp<hp);assert.equal(a.attack.step,1);assert.equal(a.attack.life,1.2);
  assert.deepEqual([a.attack.areas[0].len,a.attack.areas[0].arc],[680,.70]);
  advance(g,a.attack.t+.02);assert.equal(a.attack,null);assert(a.cd<=2.8&&a.cd>=2.76);
  m.hp=Math.round(m.max*.29);
  heroes.forEach((h,i)=>{h.x=m.x-280+i*280;h.y=m.y-180+i*180;h.hp=h.max;h.inv=99;});
  a.cd=0;advance(g,.02);
  const chain=a.attack.areas[0],first=a.attack.turtleTarget;
  assert.deepEqual([chain.len,chain.width,chain.back],[900,60,0]);
  const near=[0,1,2].find(i=>i!==first);
  const expected=Math.atan2((heroes[near].y-m.y)/C.squash,heroes[near].x-m.x);
  advance(g,a.attack.t+.02);
  assert.equal(a.attack.life,1.3);
  assert.equal(a.attack.areas[0].a,expected);
  const angle=a.attack.areas[0].a;heroes[near].x+=200;advance(g,.20);
  assert.equal(a.attack.areas[0].a,angle);
  advance(g,a.attack.t+.02);assert(a.cd<=1.8&&a.cd>=1.76);
});

test('삼중 해류 통로는 모든 시작 위치에서 한 칸씩 이동하고 승계 뒤에도 이어진다',()=>{
  for(const x of [20,500,1100,1700,C.w-20]){
    const m={x:1200,y:900},target={x,y:170},extras=turtleBossBegin('turtle_current',target);
    const slits=[0,1,2].map(i=>turtleBossAreas('turtle_current',i,m,[target],0,extras)[0]);
    slits.forEach(({safes:[[l,r]]},i)=>{
      assert(l>20&&r<C.w-20);
      if(i)assert(Math.abs(l-slits[i-1].safes[0][0])<RPG.spd*P.turtle_current.gap);
      if(!i)assert(Math.max(l-x,x-r)<RPG.spd*P.turtle_current.wind);
    });
  }
  const {g,a,seats,heroes}=raid(5,2);
  const snap=JSON.parse(JSON.stringify(rpgPack(g))),guest=makeWorld();
  rpgSyncSeats(guest,seats);rpgApply(guest,snap);rpgPromote(guest);
  assert.deepEqual(guest.wb.active.attack.areas,a.attack.areas);
  for(let i=0;i<3;i++){
    const s=a.attack.areas[0],[l,r]=s.safes[0];
    assert.equal(a.attack.step,i);
    assert(!worldBossAreaContains(s,{x:l,y:170}));
    assert(!worldBossAreaContains(s,{x:r,y:C.h-20}));
    assert(worldBossAreaContains(s,{x:r+.01,y:C.h-20}));
    heroes.forEach(h=>{h.x=(l+r)/2;h.y=900;});
    const hp=heroes[0].hp;
    advance(g,a.attack.t+.02);advance(guest,guest.wb.active.attack.t+.02);
    assert.equal(heroes[0].hp,hp);
    assert.deepEqual(guest.wb.active.attack?.areas,a.attack?.areas);
  }
});

test('해일 안전 통로 셋 · 기존 즉사 처리와 10명 입장',()=>{
  const {g,a,heroes}=raid(10,3),s=a.attack.areas[0];
  assert.equal(a.attack.life,4.6);assert.equal(s.safes.length,3);
  heroes.forEach((h,i)=>{
    h.x=i<3?(s.safes[i][0]+s.safes[i][1])/2:40;h.y=900;h.guard=90;
  });
  heroes[4].inv=99;
  heroes[5].bag.a=[{u:20,s:'body',g:3,set:'turtle'}];heroes[5].bag.ae={body:20};
  const hp=heroes[0].hp;
  advance(g,a.attack.t+.02);
  assert(heroes.slice(0,3).every(h=>h.hp===hp));
  assert.equal(heroes[3].hp,0);assert(heroes[3].down>0);
  assert.equal(heroes[4].hp,hp);assert(heroes[5].hp>0);assert(heroes[5].arm.revCd>0);
});
test('전용 서버는 접속 때 바다거북을 모르는 화면에서만 새 보스를 가린다',async()=>{
  const {g,seats,heroes,a}=raid(2,2),room=new RpgRoom({},{});
  room.g=g;room.seats=seats;room.start=()=>{};
  g.out=[];
  const snapshots=[];
  for(const [i,seat] of seats.entries()){
    const c={id:seat.id,queue:[],gone:0,closed:false,ws:{send(msg){snapshots[i]=JSON.parse(msg).d;}}};
    await room.auth(c,JSON.stringify({k:'auth',d:{s:'0'.repeat(64),...(i===1?{seaTurtle:true}:{})}}));
  }
  room.snap();
  assert.equal(snapshots[0].wb.active,null);
  assert(!snapshots[0].m.some(m=>m[0]===a.mob));
  assert.equal(snapshots[1].wb.active.id,'turtle');
  assert(snapshots[1].m.some(m=>m[0]===a.mob));assert.equal(heroes[1].map,C.map);
  assert.deepEqual(snapshots[1].wb.active.attack.areas,a.attack.areas);
});

test('큰 기술 두 종류는 첫 준비에서 직접 공격 세 명으로 끊긴다',()=>{
  for(const pattern of [2,3]){
    const {g,a,m,heroes}=raid(3,pattern);a.attack.t=1;
    worldBossHit(g,m,heroes[0],100);worldBossHit(g,m,heroes[0],100);
    worldBossHit(g,m,heroes[1],100,{direct:false});assert.equal(a.attack.coop.length,1);
    worldBossHit(g,m,heroes[1],100);worldBossHit(g,m,heroes[2],100);
    assert.equal(a.attack,null);assert.equal(a.stun,4);
  }
});

test('새 장비 각 2%/3%, 수령함 및 전설 장비 저장, 그림자 즉사기 제외',()=>{
  const won=rollWorldBossReward('turtle',()=>0);
  assert.deepEqual(won.items.filter(x=>x.k==='weapon').map(x=>x.id),TURTLE_WEAPONS.map(w=>w.id));
  assert.deepEqual(won.items.filter(x=>x.k==='armor').map(x=>x.id),slots);
  assert.equal(rollWorldBossReward('turtle',()=>.02).items.filter(x=>x.k==='weapon').length,0);
  assert.equal(rollWorldBossReward('turtle',()=>.03).items.filter(x=>x.k==='armor').length,0);
  const {g,a,m,heroes:[h]}=raid(1);
  const effects=[];
  worldBossHit(g,m,h,m.hp);worldBossKilled({notice(){},fx(_g,_map,f){effects.push(f);}},g,m);
  assert.equal(effects.find(f=>f.kind==='sk_raid_end')?.tone,'turtle');
  assert.equal(h.rec.world_turtle,1);assert(h.bag.wbDone.includes(a.key));
  h.bag.wbMail=won.items;h.bag=cleanBag(JSON.parse(JSON.stringify(h.bag)));
  assert(collectWorldBossMail(h)>0);
  assert(h.bag.w.some(w=>w.sp==='turtle_great'));
  assert(h.bag.a.some(w=>w.set==='turtle'));
  assert(!specialsFor(1200).some(w=>w.set==='turtle'));
  assert.deepEqual(NC_BOSS_SKILL.world_turtle.map(s=>s.name),Object.values(P).filter(s=>['심해의 악문','침몰선의 쇠사슬','삼중 해류'].includes(s.name)).map(s=>s.name));
});

function wear(h,set='turtle',parts=slots){
  h.bag.a=parts.map((s,i)=>({u:20+i,s,g:3,set}));
  h.bag.ae=Object.fromEntries(h.bag.a.map(a=>[a.s,a.u]));
}
const near=(actual,wanted)=>assert(Math.abs(actual-wanted)<1e-7,`${actual} ≈ ${wanted}`);

test('해갑은 최대 체력 피해 20%부터 발동하고 결투의 보호막 보정과 승계·만료를 적용한다',()=>{
  for(const duel of [false,true]){
    const {heroes:[h]}=setup(1);
    wear(h);h.max=1000;h.hp=800;
    if(duel){h.map='arena';h.dvs=0;}
    assert.equal(worldTurtleTake(h),.95);
    assert.equal(worldTurtleGuard(h,199),false);assert(worldTurtleGuard(h,200));
    const capacity=duel?108:180;
    near(h.arm.sets.turtleShield,capacity);
    near(worldArmorAbsorb(h,100),0);
    const restored={...h,arm:null};applyArmor(restored,JSON.parse(JSON.stringify(packArmor(h))));
    near(worldArmorAbsorb(restored,100),200-capacity);
    assert.equal(worldTurtleGuard(restored,200),false);
    worldArmorTick(restored,18);assert(worldTurtleGuard(restored,200));
    worldArmorTick(restored,5);assert.equal(worldArmorAbsorb(restored,100),100);
    restored.hp=0;worldArmorTick(restored,18);assert.equal(worldTurtleGuard(restored,1000),false);
  }
});

test('2세트는 바다거북 피격과 PvP 평타 피해를 각각 5% 줄인다',()=>{
  const raidLoss=set=>{
    const {g,a,m,heroes:[h]}=raid(1,0);
    wear(h,set,['head','legs']);
    const s=a.attack.areas[0];
    h.x=m.x+Math.cos(s.a)*190;h.y=m.y+Math.sin(s.a)*190*C.squash;
    const hp=h.hp;advance(g,a.attack.t+.02);return hp-h.hp;
  };
  const damage=raidLoss('void');assert(damage>0);
  near(raidLoss('turtle'),damage*.95);
  for(const map of ['arena','wolf']){
    const early=pvpHit(map,'void','void',false);
    near(pvpHit(map,'void','turtle',false).loss,early.loss*.95);
  }
});

function pvpHit(map,attackerSet,defenderSet,shield){
  const {g,heroes:[h,o]}=setup(2);
  g.mobs=[];
  if(map==='arena'){
    assert(rpgDuel(g,0,{op:'ask',to:1}));assert(rpgDuel(g,1,{op:'accept'}));
    advance(g,DUEL.ready+.04);
  }
  wear(h,attackerSet);wear(o,defenderSet);
  [h,o].forEach((q,i)=>Object.assign(q,{map,x:1000+35*i,y:900,inv:0,pvpOn:1}));
  h.buff=100;h.buffAmt=100000;h.cd=0;
  if(shield){
    assert(worldTurtleGuard(o,o.max*.20));
    o.arm.sets.turtleShield=8;    // 먼저 해갑을 소모한 뒤 마나 보호막이 남은 피해를 받는다
    o.jb={iron:0,sh:o.max,shT:10};
  }
  const hp=o.hp;rpgFire(g,0,true);advance(g,.02);rpgFire(g,0,false);
  return {loss:hp-o.hp,shieldUsed:shield?o.max-o.jb.sh:0,earlyShieldShare:8*(1-classCut(o,undefined,'phys'))};
}

test('4세트 관통은 결투·사냥터 PvP에서 두 겹 보호막을 통과해도 타격당 10%다',()=>{
  for(const map of ['arena','wolf']){
    const {loss}=pvpHit(map,'turtle','turtle',false);
    assert(loss>8);
    const hit=pvpHit(map,'turtle','turtle',true);
    near(hit.loss,loss*.10);near(hit.shieldUsed,loss*.90-hit.earlyShieldShare);
    assert.equal(pvpHit(map,'void','turtle',true).loss,0);
  }
});

test('PvE 관통은 몬스터의 흡수 보호막에 적용되고 방패 피해 감소를 건드리지 않는다',()=>{
  const {heroes:[h]}=setup(1);
  const mob={hshT:4,hshCut:.40,hbar:500,hbarT:4};
  wear(h);
  near(highTake(mob,100,0,worldTurtlePierce(h)),6);
  near(mob.hbar,446);
  wear(h,'turtle',['head','feet']);
  assert.equal(highTake(mob,100,0,worldTurtlePierce(h)),0);
  near(mob.hbar,386);
});

const weaponFxBeats={
  turtle_great:['anchor','anchor:turtleAnchorSlam',...Array(3).fill('column:turtleColumnRise')],
  turtle_staff:['pressure:turtlePressureGather',...Array(3).fill('pressure:turtlePressureBeat'),'pressure:turtlePressureBurst'],
  turtle_bow:['arrow','arrow:turtleArrowRelease','split:turtleArrowBreakers'],
};
for(const w of TURTLE_WEAPONS)test(`${w.name} — 기존 X 시전과 자기 전용 연출·판정`,()=>{
  const {g,heroes:[h]}=setup(1,w);
  Object.assign(h,{map:'train',x:900,y:700,look:[1,0],dir:1});
  advance(g,.02);g.out=[];
  rpgWeaponSkill(g,0);assert.equal(h.ws.wcd,WORLD_WEAPON_SKILLS[w.id].skill.cd);
  const effects=()=>g.out.filter(f=>f.kind.startsWith('sk_wb_turtle_'));
  assert.equal(effects().length,1);
  assert.equal(h.trn?.tot||0,0);
  advance(g,2);
  assert(h.trn?.tot>0);assert.equal(h.ws.world.cast,null);
  assert.deepEqual(effects().map(f=>f.kind.slice('sk_wb_turtle_'.length)+(f.snd?`:${f.snd}`:'')),weaponFxBeats[w.id]);
  const frame=worldArtFrame(worldArt(w.id));
  assert(frame.atlas.endsWith('turtle-equipment.webp'));assert(frame.cell>=0&&frame.cell<3);
});
