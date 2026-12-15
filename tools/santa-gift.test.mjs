// 산타 선물 상자(크리스마스 이벤트, 테스트 서버) — 놓기 · 새로 놓기 · 열기 · 하루 한도 · 누적 보상 · 다시 들어와도 한도 유지
import test from 'node:test';
import assert from 'node:assert/strict';
import {makeWorld,rpgSyncSeats,rpgJoin,rpgStep,rpgTrain,rpgPack,rpgApply,MAPS} from '../src/game/rpg.js';
import {SANTA_GIFT as G,SANTA_GIFT_REWARDS as R} from '../src/game/santaGiftData.js';
import {giftSlot,rollGift,giftView,cleanXg} from '../src/game/santaGift.js';
import {cleanBag} from '../src/game/shop.js';
import {RESET,GIFT} from '../src/game/itemData.js';
import {oxOf} from '../src/game/onyxData.js';
import { XMAS_LIVE } from '../src/game/xmasLive.js';   // 12월 15일 실제 게임에 열림 — 일반 방도 스위치를 따른다
const seats=Array.from({length:2},(_,i)=>({id:`gf${i}`,name:`선물${i}`,hero:{name:`선물${i}`,job:'archer',elem:'frost',gender:'m'}}));
const realNow=Date.now;
test.afterEach(()=>{Date.now=realNow;});
function setup(t=true){
  const g=makeWorld();g.mySeat=0;g.test=t;g.server=true;g.out=[];
  rpgSyncSeats(g,seats);for(let i=0;i<2;i++)rpgJoin(g,i,{name:seats[i].name,rs:RESET.id,gift:GIFT.id,lv:100,ts:0,coins:0,stats:{str:10,hp:10},bag:{oc:1,w:[],e:1,n:2}},seats[i].id);
  rpgStep(g,.02);return g;
}
const at=(g,pi,q)=>{const h=g.heroes[pi];h.map=q.m;h.x=q.x;h.y=q.y;return h;};
test('테스트 서버에만 100개 · 매시 새로 놓는다 · 막힌 곳 · 던전 밖',()=>{
  assert.equal(!!setup(false).gifts, XMAS_LIVE);
  const g=setup();assert.equal(g.gifts.l.length,G.count);
  g.gifts.l.forEach(q=>{const M=MAPS[q.m];assert(M&&!M.dungeon&&!M.pvp&&!M.worldBoss,q.m);assert(q.x>=0&&q.x<=M.w&&q.y>=M.top&&q.y<=M.h);
    M.blocks.forEach(b=>assert(Math.hypot(q.x-b.x,(q.y-b.y)/.78)>=b.r+30,`${q.m} 막힌 곳`));});
  assert(new Set(g.gifts.l.map(q=>q.m)).size>5,'여러 맵에 흩어진다');
  const s=g.gifts.s,now=realNow();Date.now=()=>now+G.every;rpgStep(g,.02);assert.equal(g.gifts.s,s+1);assert.equal(g.gifts.l.length,G.count);
});
test('열면 모두에게서 사라지고 거리 · 하루 50개 · 누적 보상을 지킨다',()=>{
  const g=setup();const h=g.heroes[0];
  const q=g.gifts.l[0];h.map=q.m;h.x=q.x+G.reach+60;h.y=q.y;
  assert.equal(rpgTrain(g,0,{op:'gift',id:q.id}),false,'멀다');
  at(g,0,q);assert.equal(rpgTrain(g,0,{op:'gift',id:q.id}),true);
  assert(!g.gifts.l.includes(q));at(g,1,q);assert.equal(rpgTrain(g,1,{op:'gift',id:q.id}),false,'이미 열림');
  assert.equal(giftView(h.bag).n,1);
  // 24개 더 — 25개째에 오닉스 100
  const ox0=oxOf(h.bag);for(let i=0;i<24;i++){const b=g.gifts.l[0];at(g,0,b);assert(rpgTrain(g,0,{op:'gift',id:b.id}));}
  assert.equal(h.bag.xg.t,25);assert.equal(h.bag.xg.m&1,1);assert(oxOf(h.bag)-ox0>=G.markOnyx);
  for(let i=0;i<25;i++){const b=g.gifts.l[0];at(g,0,b);assert(rpgTrain(g,0,{op:'gift',id:b.id}));}
  assert.equal(h.bag.xg.n,50);assert.equal(h.bag.xg.m,3,'50개 보상까지 한 번씩');
  const b=g.gifts.l[0];at(g,0,b);assert.equal(rpgTrain(g,0,{op:'gift',id:b.id}),false,'하루 50개');
  // 다음 날 — 오늘 수만 0
  const v=giftView(h.bag,'2999-01-01');assert.equal(v.n,0);assert.equal(v.t,50);
});
test('테스트 방에서 다시 들어와도 한도와 누적이 이어진다 · 저장 칸 다듬기',()=>{
  const g=setup();const h=g.heroes[0];
  for(let i=0;i<3;i++){const b=g.gifts.l[0];at(g,0,b);rpgTrain(g,0,{op:'gift',id:b.id});}
  h.bag=cleanBag({oc:1,w:[],e:1,n:2});rpgStep(g,.02);
  assert.equal(h.bag.xg.n,3);
  const c=cleanBag({oc:1,w:[],e:1,n:2,xs:12,xm:{bait:3,zz:9},xg:{d:'2026-12-12',n:999,t:7,m:99}});
  assert.equal(c.xs,12);assert.deepEqual(c.xm,{bait:3});assert.deepEqual(c.xg,{d:'2026-12-12',n:G.dayMax,t:7,m:31});
  assert.equal(cleanXg(null),undefined);
});
test('상자 보상 — 확률 합과 범위',()=>{
  assert.equal(R.reduce((a,r)=>a+r.w,0),100);
  const seen={};for(let i=0;i<20000;i++){const r=rollGift();const d=R.find(q=>q.id===r.id);assert(r.n>=d.n[0]&&r.n<=d.n[1]);seen[r.id]=(seen[r.id]||0)+1;if(d.pool)assert(d.pool.includes(r.p));}
  R.forEach(r=>assert(Math.abs(seen[r.id]/20000-r.w/100)<.015,r.id));
});
test('손님은 사람이 있는 맵의 상자만 받는다',()=>{
  const g=setup();const h=g.heroes[0];const q=g.gifts.l.find(b=>b.m!=='plaza');at(g,0,q);
  const s=rpgPack(g);assert.equal(s.gb.n,G.count);assert(s.gb.l.every(b=>g.heroes.some(o=>o&&o.map===b.m)));
  const c=makeWorld();rpgApply(c,JSON.parse(JSON.stringify(s)));assert.equal(c.gifts.n,G.count);assert(c.gifts.l.some(b=>b.id===q.id));
});
