// 서버가 새로 떠도 방금 있던 자리로 돌아온다(12월 4일). 시험: node --test tools/back-at.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {makeWorld,rpgSyncSeats,rpgJoin,heroRecord,MAPS,BACK} from '../src/game/rpg.js';
import {RESET,GIFT} from '../src/game/itemData.js';
const NAME='자리시험';
const base={name:NAME,lv:30,rs:RESET.id,gift:GIFT.id,stats:{},bag:{oc:1,w:[],n:1}};
const join=(d)=>{const g=makeWorld();g.mySeat=0;rpgSyncSeats(g,[{id:'back-test',name:NAME,hero:{name:NAME,job:'warrior',gender:'m'}}]);rpgJoin(g,0,{...base,...d},'back-test');return g;};
const at=(map,x,y,ago=0)=>[map,x,y,Math.floor(Date.now()/BACK.slot)-ago];

test('사냥터에 있던 기록은 그 자리로 돌아온다',()=>{
 const [x,y]=MAPS.wolf.spawn;const h=join({at:at('wolf',x+40,y)}).heroes[0];
 assert.equal(h.map,'wolf');assert.equal(h.x,x+40);
});
test('오래된 자리 · 던전 · 탑 · 모르는 맵은 광장',()=>{
 const [x,y]=MAPS.wolf.spawn;
 assert.equal(join({at:at('wolf',x,y,BACK.recent+1)}).heroes[0].map,'plaza');
 const dg=Object.values(MAPS).find(m=>m.dungeon);
 assert.equal(join({at:at(dg.id,500,500)}).heroes[0].map,'plaza');
 assert.equal(join({at:at('없는맵',500,500)}).heroes[0].map,'plaza');
 assert.equal(join({}).heroes[0].map,'plaza');
});
test('기록에는 지금 자리가 남고, 다시 불러오기(거래 뒤)는 자리를 옮기지 않는다',()=>{
 const g=join({});const h=g.heroes[0];
 h.map='wolf';[h.x,h.y]=MAPS.wolf.spawn;
 const rec=heroRecord(h,{});assert.equal(rec.at[0],'wolf');
 const dg=Object.values(MAPS).find(m=>m.dungeon);h.map=dg.id;
 assert.equal(heroRecord(h,{}).at,0,'던전 안은 남기지 않는다');
 h.map='plaza';rpgJoin(g,0,{...base,ts:5,at:at('wolf',100,900)},'back-test');
 assert.equal(h.map,'plaza');
});
