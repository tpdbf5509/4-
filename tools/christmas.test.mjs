// 크리스마스 트리 꾸미기 · 크리스마스 펫(테스트 서버) — 장식 보상 · 별 칭호 · 펫 값 · 능력치 · 저장 다듬기 · 스냅샷
import test from 'node:test';
import assert from 'node:assert/strict';
import {makeWorld,rpgSyncSeats,rpgJoin,rpgStep,rpgTrain,rpgPack,rpgApply} from '../src/game/rpg.js';
import {XMAS_TREE as T,XMAS_PET as PET,petFeedCost,petVal} from '../src/game/christmasData.js';
import {runeSum,runeAtkMul} from '../src/game/rune.js';
import {cleanBag} from '../src/game/shop.js';
import {RESET,GIFT} from '../src/game/itemData.js';
import { XMAS_LIVE } from '../src/game/xmasLive.js';   // 12월 15일 실제 게임에 열림 — 일반 방도 스위치를 따른다
const seats=[{id:'xm0',name:'성탄0',hero:{name:'성탄0',job:'archer',elem:'frost',gender:'m'}},{id:'xm1',name:'성탄1',hero:{name:'성탄1',job:'archer',elem:'frost',gender:'m'}}];
function setup(t=true){
  const g=makeWorld();g.mySeat=0;g.test=t;g.server=true;g.out=[];
  rpgSyncSeats(g,seats);for(let i=0;i<2;i++)rpgJoin(g,i,{name:seats[i].name,rs:RESET.id,gift:GIFT.id,lv:100,ts:0,coins:0,stats:{str:10,hp:10},bag:{oc:1,w:[],e:1,n:2}},seats[i].id);
  rpgStep(g,.02);return g;
}
const x=(g,req,pi=0)=>rpgTrain(g,pi,{op:'xmas',...req});
test('테스트 서버에서만 연다',()=>{const g=setup(false);g.heroes[0].bag.xm={orn:5};assert.equal(x(g,{act:'hang'}),XMAS_LIVE);});
test('장식 5 · 10 · 15 · 20개에 투구 · 신발 · 바지 · 갑옷, 별은 20개 뒤 칭호',()=>{
  const g=setup(),h=g.heroes[0];h.bag.xm={orn:21,star:1};
  assert.equal(x(g,{act:'star'}),false,'20개 전에는 별 못 단다');
  for(let i=0;i<20;i++)assert(x(g,{act:'hang'}));
  assert.equal(x(g,{act:'hang'}),false,'20개가 끝');
  assert.equal(h.bag.xt.o,20);assert.equal(h.bag.xm.orn,1);
  assert.deepEqual(h.bag.a.filter(a=>a.g===T.armorGrade).map(a=>a.s),['head','feet','legs','body']);
  assert(x(g,{act:'star'}));assert.equal(h.bag.xt.s,1);assert.equal(h.bag.xm.star,0);
  assert(h.titles.includes(T.title));assert.equal(x(g,{act:'star'}),false,'한 번만');
});
test('펫 — 양말로 사고 쿠키로 강화 · 코인으로 다시 뽑기',()=>{
  const g=setup(),h=g.heroes[0];h.bag.xs=PET.price-1;h.bag.xm={ginger:200};h.coins=PET.reroll;
  assert.equal(x(g,{act:'petBuy',id:'santa'}),false,'양말 모자람');
  h.bag.xs=PET.price;assert(x(g,{act:'petBuy',id:'santa'}));assert.equal(h.bag.xs,0);
  assert.equal(h.bag.pt.e,2,'처음 펫은 바로 데리고 다닌다');assert.equal(h.bag.pt.s[1].length,PET.subs);
  let cost=0;for(let lv=0;lv<PET.max;lv++){cost+=petFeedCost(lv);assert(x(g,{act:'petFeed',id:'santa'}));}
  assert.equal(cost,110);assert.equal(h.bag.xm.ginger,90);assert.equal(x(g,{act:'petFeed',id:'santa'}),false,'최대');
  assert(x(g,{act:'petReroll',id:'santa',line:0}));assert.equal(h.coins,0);
  assert.equal(x(g,{act:'petReroll',id:'santa',line:1}),false,'코인 모자람');
  assert.equal(x(g,{act:'petFeed',id:'tree'}),false,'없는 펫');
});
test('데리고 다니는 펫 능력치는 룬 합에 더하고 결투장에서는 꺼진다',()=>{
  const g=setup(),h=g.heroes[0];h.bag.xs=PET.price;assert(x(g,{act:'petBuy',id:'santa'}));
  h.bag.pt.s[1]=[[1,30]];h.bag.v+=1;   // 부가는 최대 체력 3%로 고정
  const s=runeSum(h);assert.equal(s.atk,petVal(1,0));assert.equal(s.hp,3);
  assert(runeAtkMul(h)>1);
  h.map='arena';assert.equal(runeAtkMul(h),1,'결투장 꺼짐');h.map='plaza';
  assert(x(g,{act:'petOn',id:'santa'}));assert.equal(h.bag.pt.e,0);assert.equal(runeSum(h),null,'쉬게 하면 없음');
});
test('저장 다듬기가 xt · pt 를 지키고 이상한 값은 자른다',()=>{
  const b=cleanBag({oc:1,w:[],xt:{o:99,s:1,g:1},pt:{o:3,e:4,l:[50,2,9],s:[[[1,999]],[[3,20]],[[2,20]]]}});
  assert.deepEqual(b.xt,{o:T.max,s:1,g:1});
  assert.equal(b.pt.o,3);assert.equal(b.pt.e,0,'안 가진 펫은 못 데리고 다닌다');
  assert.deepEqual(b.pt.l,[PET.max,2,0,0,0]);assert.deepEqual(b.pt.s[0],[[1,60]]);assert.deepEqual(b.pt.s[2],[]);
  assert.equal(cleanBag({oc:1,w:[],xt:{o:20,s:0}}).xt.s,0);
});
test('남의 화면에도 데리고 다니는 펫이 보인다',()=>{
  const g=setup(),h=g.heroes[1];h.bag.xs=PET.price;assert(x(g,{act:'petBuy',id:'snow'},1));
  const c=makeWorld();c.mySeat=0;rpgSyncSeats(c,seats);rpgApply(c,structuredClone(rpgPack(g)));
  assert.equal(c.heroes[1].pev,4);
});
test('아기 눈사람은 방어력 · +20 에 6%',()=>{
  const g=setup(),h=g.heroes[0];h.bag.xs=PET.price;assert(x(g,{act:'petBuy',id:'snowman'}));
  assert.equal(h.bag.pt.e,5);h.bag.pt.l[4]=PET.max;h.bag.pt.s[4]=[];h.bag.v+=1;
  assert.equal(Math.round(runeSum(h).def*100)/100,6);
});
