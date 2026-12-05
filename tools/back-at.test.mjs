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

// 12월 5일 리뷰 — 화면 저장 · 계정 만들기로 at 을 넣어 열리지 않은 맵으로 옮겨 갈 수 없다(서버 저장만 적는다)
test('화면 저장 · 계정 만들기로는 at 을 바꿀 수 없다',async()=>{
 const {LedgerCore}=await import('../server/src/ledger.js');const {fakeD1}=await import('./fake-d1.mjs');
 const L=new LedgerCore(fakeD1());const fake=at('wolf',100,900);
 const made=await L.call('rpg_create',{p_name:NAME,p_code:'24680',p_data:{name:NAME,lv:1,at:fake}});
 assert.ok(made.ok,JSON.stringify(made));const tok=made.token||made.tok;
 const c1=await L.call('rpg_srv_load',{p_name:NAME,p_token:tok});assert.equal(c1.data.at,0);
 await L.call('rpg_save',{p_name:NAME,p_token:tok,p_data:{...c1.data,at:fake}});
 const c2=await L.call('rpg_srv_load',{p_name:NAME,p_token:tok});assert.equal(c2.data.at,0);
 // 전용 서버가 적은 자리는 화면 저장이 지운다 · 바꾸지 못한다
 const real=at('wolf',300,800);await L.call('rpg_srv_save',{p_name:NAME,p_token:tok,p_data:{...c2.data,at:real}});
 await L.call('rpg_save',{p_name:NAME,p_token:tok,p_data:{...c2.data,at:fake}});
 assert.deepEqual((await L.call('rpg_srv_load',{p_name:NAME,p_token:tok})).data.at,real);
});

test('레비아탄 루트 맵 — 그 문을 지난 사람만, 루트가 닫혀 있으면 광장',async()=>{
 const {LQ_ROUTE,LQ_FLAGS}=await import('../src/game/leviQuestData.js');
 const bit=(n)=>{const i=LQ_FLAGS.indexOf(n);const f=[0,0];f[Math.floor(i/24)]=1<<(i%24);return f;};
 assert.equal(join({at:at('levi_port',600,800),bag:{...base.bag,lu:{f:bit('s_done'),c:0}}}).heroes[0].map,'plaza');   // 실제 게임은 닫혀 있다
 LQ_ROUTE.live=true;
 try{
  assert.equal(join({at:at('levi_port',600,800),bag:{...base.bag,lu:{f:bit('s_done'),c:0}}}).heroes[0].map,'levi_port');
  assert.equal(join({at:at('levi_port',600,800)}).heroes[0].map,'plaza');
 }finally{LQ_ROUTE.live=false;}
});
