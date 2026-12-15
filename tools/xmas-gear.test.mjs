// 크리스마스 장비(테스트 서버) — 산타 장신구 세트 2 · 4 (결투 · 사냥) · 무기 6종 전용 스킬 · 양말로 사기
import test from 'node:test';
import assert from 'node:assert/strict';
import {makeWorld,rpgSyncSeats,rpgJoin,rpgStep,rpgWeaponSkill,rpgTrain,rpgFire,rpgDuel,rpgPack,rpgApply,RPG} from '../src/game/rpg.js';
import {XMAS_SET as XS,XMAS_SKILLS as SK,XMAS_WEAPONS,XMAS_WEAPON_PRICE,XMAS_ORN_PRICE,XMAS_TITLE_PRICE} from '../src/game/xmasGearData.js';
import {xmasSetN} from '../src/game/xmasGear.js';
import {specialTier,cleanBag} from '../src/game/shop.js';
import {DUEL} from '../src/game/duelBalance.js';
import {RESET,GIFT} from '../src/game/itemData.js';
import { XMAS_LIVE } from '../src/game/xmasLive.js';   // 12월 15일 실제 게임에 열림 — 일반 방도 스위치를 따른다
const run=(g,t)=>{for(let n=0;n<Math.round(t/.01);n++)rpgStep(g,.01);};
const JOB={staff:'mage',tome:'mage',bow:'archer'};
function setup(id='xmas_staff',{test=true}={}){
  const sp=XMAS_WEAPONS.find(s=>s.id===id),g=makeWorld();g.out=[];g.test=test;g.server=true;
  const ss=[{id:'x0',name:'성탄',hero:{name:'성탄',job:JOB[sp.t]||'warrior',elem:'frost',gender:'m'}},{id:'x1',name:'상대',hero:{name:'상대',job:'warrior',elem:'frost',gender:'f'}}];
  rpgSyncSeats(g,ss);
  ss.forEach((s,i)=>rpgJoin(g,i,{name:s.name,rs:RESET.id,gift:GIFT.id,lv:100,ts:0,coins:100000,stats:{str:100,int:100,hp:100},
    bag:{oc:1,w:i?[]:[{u:1,t:sp.t,r:specialTier(sp),g:4,p:100,sp:id}],e:i?0:1,n:2}},s.id));
  const h=g.heroes[0];h.map='train';h.x=900;h.y=700;h.auto=0;h.look=[1,0];h.dir=1;g.heroes[1].auto=0;rpgStep(g,.01);
  const m=g.mobs.find(m=>m.map==='train'&&m.hp>0);h.x=m.x-80;h.y=m.y;
  return {g,h,m,o:g.heroes[1]};
}
const SL=['head','body','legs','feet'];
const wear=(h,n)=>{h.bag.a=SL.map((s,i)=>({u:900+i,s,g:3,set:'santa'}));h.bag.ae={};SL.slice(0,n).forEach((s,i)=>{h.bag.ae[s]=900+i;});};
const dmg=(h)=>h.trn?.tot||0;

test('세트 수는 입은 산타 방어구 부위만 세고 테스트 서버에서만 켜진다',()=>{
  const {g,h}=setup();wear(h,4);assert.equal(xmasSetN(g,h),4);
  wear(h,2);assert.equal(xmasSetN(g,h),2,'입지 않은 것은 세지 않는다');
  h.bag.xw=31;h.bag.xa=[1,1,1,1,1];assert.equal(xmasSetN(g,h),2,'장신구는 세지 않는다');
  const b=cleanBag({a:[{u:5,s:'head',g:2,set:'santa'}],ae:{head:5}});assert.equal(b.a[0].g,3,'예전 영웅 산타 방어구는 전설로');assert.equal(b.ae.head,5);
  wear(h,4);
  g.test=false;if(!XMAS_LIVE)assert.equal(xmasSetN(g,h),0);
});
test('장신구 달기 · 빼기 입력과 저장 다듬기',()=>{
  const {g,h}=setup();h.bag.xa=[1,0,2,0,0];
  assert(rpgTrain(g,0,{op:'xmas',act:'accWear',id:'cape'}));assert.equal(h.bag.xw,1);
  assert.equal(rpgTrain(g,0,{op:'xmas',act:'accWear',id:'hat'}),false,'없는 것');
  assert(rpgTrain(g,0,{op:'xmas',act:'accWear',id:'sack'}));assert.equal(h.bag.xw,5);
  assert(rpgTrain(g,0,{op:'xmas',act:'accWear',id:'cape'}));assert.equal(h.bag.xw,4);
  assert.equal(cleanBag({xa:[0,0,1],xw:7}).xw,4);
});
test('양말 500개로 무기를 사고 한 자루만 가진다',()=>{
  const {g,h}=setup();h.bag.w=[];h.bag.e=0;h.bag.xs=XMAS_WEAPON_PRICE;
  assert(rpgTrain(g,0,{op:'xmas',act:'wpnBuy',id:'xmas_bow'}));assert.equal(h.bag.xs,0);assert(h.bag.w.some(w=>w.sp==='xmas_bow'));
  h.bag.xs=XMAS_WEAPON_PRICE;assert.equal(rpgTrain(g,0,{op:'xmas',act:'wpnBuy',id:'xmas_bow'}),false);
  assert.equal(rpgTrain(g,0,{op:'xmas',act:'wpnBuy',id:'xmas_staff'}),true);assert.equal(h.bag.xs,0);
});
test('양말 상점 — 트리 장식 50개 · 칭호 100개, 칭호는 한 번만',()=>{
  const {g,h}=setup();h.bag.xs=XMAS_ORN_PRICE*5+XMAS_TITLE_PRICE;h.bag.xm={};
  assert(rpgTrain(g,0,{op:'xmas',act:'ornBuy',n:5}));assert.equal(h.bag.xm.orn,5);assert.equal(h.bag.xs,XMAS_TITLE_PRICE);
  assert.equal(rpgTrain(g,0,{op:'xmas',act:'ornBuy',n:3}),false,'양말 모자람');
  assert(rpgTrain(g,0,{op:'xmas',act:'titleBuy',id:'xmas_snow'}));assert.equal(h.bag.xs,0);assert(h.titles.includes('xmas_snow'));
  h.bag.xs=XMAS_TITLE_PRICE;assert.equal(rpgTrain(g,0,{op:'xmas',act:'titleBuy',id:'xmas_snow'}),false,'이미 가짐');assert.equal(h.bag.xs,XMAS_TITLE_PRICE);
  assert.equal(rpgTrain(g,0,{op:'xmas',act:'titleBuy',id:'abyss_title_conqueror'}),false,'양말 칭호만');
  const p=rpgPack(g),g2=makeWorld();rpgApply(g2,p);assert(g2.heroes[0].titles.includes('xmas_snow'),'스냅샷');
  g.test=false;assert.equal(rpgTrain(g,0,{op:'xmas',act:'titleBuy',id:'xmas_gift'}),XMAS_LIVE,'스위치를 따른다');
});
test('2세트(사냥) — 스킬이 맞으면 눈밭 하나, 위 몬스터는 피해 +8% · 플레이어 회복',()=>{
  const {g,h,m}=setup('xmas_great');wear(h,2);h.x=m.x-60;
  rpgWeaponSkill(g,0);run(g,.05);
  const snow=(g.xz||[]).filter(z=>z.k==='snow');assert.equal(snow.length,1,'한 시전에 하나');
  h.hp=h.max*.5;h.x=snow[0].x;h.y=snow[0].y;const hp=h.hp;run(g,1);assert(h.hp>hp+h.max*XS.field2.heal*.8,'회복');
  run(g,XS.field2.dur);assert.equal((g.xz||[]).filter(z=>z.k==='snow').length,0,'3초 뒤 사라진다');
});
test('4세트(사냥) — 20초마다 선물 상자가 떨어져 범위 피해 · 스킬 대기 15% 감소',()=>{
  const {g,h,m}=setup('xmas_great');wear(h,4);h.x=m.x-60;
  rpgWeaponSkill(g,0);const cd=h.ws.wcd;run(g,.02);
  assert.equal(g.out.filter(f=>f.kind==='sk_xg_gift').length,1);
  const before=dmg(h);run(g,XS.field4.delay+.05);assert(dmg(h)>before,'상자 피해');
  assert(h.ws.wcd<cd*(1-XS.field4.cdCut)+.5,'대기 시간 감소');
  assert(h.xg.gCd>XS.field4.every-1.5);
});
function duel(id='xmas_katana'){
  const s=setup(id),{g,h,o}=s;wear(h,4);g.mobs=[];
  assert(rpgDuel(g,0,{op:'ask',to:1}));assert(rpgDuel(g,1,{op:'accept'}));
  run(g,.05);assert.equal(h.xg?.coat,1,'결투 시작 전에 외투를 두른다');
  run(g,DUEL.ready+.1);
  [h,o].forEach((q,i)=>{q.map='arena';q.x=1000+i*60;q.y=900;q.inv=0;q.auto=0;});o.xg=null;
  return s;
}
test('2세트(결투) — 3번 피해마다 빙판, 위 상대는 25% 느려지고 재사용 20초',()=>{
  const {g,h,o}=duel();assert.equal(h.dph,2);
  for(let i=0;i<3;i++){h.cd=0;rpgFire(g,0,true);rpgStep(g,.01);rpgFire(g,0,false);run(g,.3);}
  const ice=(g.xz||[]).filter(z=>z.k==='ice');assert.equal(ice.length,1);run(g,.1);
  assert(o.cc.slow>0&&Math.abs(o.cc.slowAmt-XS.duel2.slowAmt)<1e-9);
  assert(h.xg.cd2>XS.duel2.cd-2);
});
test('4세트(결투) — 첫 피격 40% 감소 뒤 외투가 깨져 상대를 밀치고 빙결 · 공격 속도 +20%',()=>{
  const {g,h,o}=duel();assert.equal(h.xg.coat,1);
  const hp=h.hp;o.cd=0;rpgFire(g,1,true);rpgStep(g,.01);rpgFire(g,1,false);run(g,.3);
  assert(h.hp<hp,'맞았다');assert.equal(h.xg.coat,0);assert(h.xg.aspdT>3);
  assert(o.cc.stun>0.5,'빙결');
  run(g,XS.duel4.every+.1);assert.equal(h.xg.coat,1,'35초 뒤 다시 두른다');
});
for(const id of Object.keys(SK)) test(`${SK[id].name} — 피해가 들어가고 끝나면 진행이 비워진다 · 스냅샷으로 옮겨진다`,()=>{
  const {g,h,m}=setup(id);h.x=m.x-(id==='xmas_great'?60:id==='xmas_katana'?150:200);
  rpgWeaponSkill(g,0);assert(h.ws.xmas,'시작');
  const row=rpgPack(g),g2=makeWorld();g2.mySeat=1;rpgApply(g2,row);assert.equal(g2.heroes[0].ws.xmas.id,id,'스냅샷');
  if(id==='xmas_katana'){run(g,.35);assert.equal(h.ws.xmas.ph,'cut');assert(Math.abs(h.x-m.x)<80,'적에게 돌진');}
  run(g,SK[id].skill.life+.3);assert(dmg(h)>0,'피해');assert.equal(h.ws.xmas,null);
  assert(h.ws.wcd>0);
});
test('육화개화 — 펼칠 때 · 닫힐 때 두 번, 마지막에 몬스터 25% 둔화',()=>{
  const {g,h,m}=setup('xmas_staff'),S=SK.xmas_staff.skill;h.x=m.x-200;
  rpgWeaponSkill(g,0);run(g,S.open-.05);assert.equal(dmg(h),0);run(g,.1);const a=dmg(h);assert(a>0);
  run(g,S.close-S.open);assert(dmg(h)>a*1.5,'닫힐 때 1.4배');
});
test('설록 쇄빙탄 — 박힐 때와 0.5초 뒤 터질 때',()=>{
  const {g,h,m}=setup('xmas_xbow'),S=SK.xmas_xbow.skill;h.x=m.x-300;
  rpgWeaponSkill(g,0);run(g,S.flight+.02);const a=dmg(h);assert(a>0);run(g,S.delay);assert(dmg(h)>a);
});
