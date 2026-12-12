// 산타 장신구(bag.xa) · 산타 방어구(트리 보상) — 뽑기 · 저장 다듬기 · 거래 막기 · 같은 보관함 재고
import test from 'node:test';
import assert from 'node:assert/strict';
import {makeWorld,rpgSyncSeats,rpgJoin,rpgStep,rpgTrain} from '../src/game/rpg.js';
import {XMAS_ACCS,XMAS_ARMOR} from '../src/game/christmasData.js';
import {grantXmasAcc} from '../src/game/christmas.js';
import {giveXmas} from '../src/game/santaBoss.js';
import {cleanBag} from '../src/game/shop.js';
import {armorName,armorArt,armorNoTrade} from '../src/game/armorData.js';
import {tradeOffer} from '../server/src/ledger-trade.js';
import {RESET,GIFT} from '../src/game/itemData.js';
const seats=[{id:'xa0',name:'성탄0',hero:{name:'성탄0',job:'archer',elem:'frost',gender:'m'}}];
function setup(){
  const g=makeWorld();g.mySeat=0;g.test=true;g.server=true;g.out=[];
  rpgSyncSeats(g,seats);rpgJoin(g,0,{name:'성탄0',rs:RESET.id,gift:GIFT.id,lv:100,ts:0,coins:0,stats:{str:10,hp:10},bag:{oc:1,w:[],e:1,n:2}},'xa0');
  rpgStep(g,.02);return g;
}
test('산타 장신구는 다섯 가운데 하나로 bag.xa 에 쌓이고 보관함 xm 에는 남지 않는다',()=>{
  const bag={};let i=0;const rnd=()=>[0,.99,.45][i++%3];
  const out=grantXmasAcc(bag,[{k:'xmas',id:'orn',n:1},{k:'xmas',id:'acc',n:3}],rnd);
  assert.deepEqual(out.map(x=>x.k==='xacc'?x.id:x.id),['orn','cape','sleigh','sack']);
  assert.deepEqual(bag.xa,[1,0,1,0,1]);
  giveXmas(bag,out);assert.deepEqual(bag.xm,{orn:1});
});
test('옛 보관함 xm.acc 는 저장 다듬기에서 장신구로 옮긴다',()=>{
  const b=cleanBag({xm:{acc:7,orn:2},xa:[1]});
  assert.equal(b.xm.acc,undefined);assert.equal(b.xm.orn,2);
  assert.deepEqual(b.xa,[3,2,1,1,1]);
});
test('트리 보상은 산타 방어구 — 이름 · 그림 · 저장 유지 · 거래 불가',()=>{
  const g=setup(),h=g.heroes[0];h.bag.xm={orn:5};
  for(let k=0;k<5;k++)assert(rpgTrain(g,0,{op:'xmas',act:'hang'}));
  const a=h.bag.a.find(q=>q.set===XMAS_ARMOR.set);
  assert.equal(a.s,'head');assert.equal(armorName(a.s,a.g,a.set),'산타 투구');
  assert.equal(armorArt(a.s,a.g,a.set),'/assets/game/rpg/xmas/armor-head.webp');
  const b=cleanBag(JSON.parse(JSON.stringify(h.bag)));
  assert.equal(b.a.find(q=>q.u===a.u).set,XMAS_ARMOR.set);
  assert(armorNoTrade(a));
  assert.throws(()=>tradeOffer({coins:0,bag:h.bag},{coins:'0',items:[{k:'a',u:String(a.u)}]}),/trade_item/);
});
test('아무 방어구에나 산타 세트 이름을 붙이지 못한다(초급 · 희귀 등급은 버린다)',()=>{
  const b=cleanBag({a:[{u:5,s:'head',g:1,set:'santa'}],n:6});
  assert.equal(b.a[0].set,undefined);
});
test('트리 장식 · 진저쿠키는 보스 · 상자와 같은 보관함 재고(xm)를 쓴다',()=>{
  const g=setup(),h=g.heroes[0];h.bag.xs=300;
  giveXmas(h.bag,[{k:'xmas',id:'orn',n:1},{k:'xmas',id:'ginger',n:1}]);
  assert(rpgTrain(g,0,{op:'xmas',act:'hang'}));assert.equal(h.bag.xm.orn,0);
  assert(rpgTrain(g,0,{op:'xmas',act:'petBuy',id:'tree'}));
  assert(rpgTrain(g,0,{op:'xmas',act:'petFeed',id:'tree'}));assert.equal(h.bag.xm.ginger,0);
});
