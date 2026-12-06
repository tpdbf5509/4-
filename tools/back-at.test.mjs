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
 assert.equal(join({at:at('levi_port',600,800),bag:{...base.bag,lu:{f:bit('s_done'),c:0}}}).heroes[0].map,'levi_port');   // 12월 6일 실제 게임에 열림
 assert.equal(join({at:at('levi_port',600,800)}).heroes[0].map,'plaza');
 LQ_ROUTE.live=false;
 try{
  assert.equal(join({at:at('levi_port',600,800),bag:{...base.bag,lu:{f:bit('s_done'),c:0}}}).heroes[0].map,'plaza');   // 닫으면 광장
 }finally{LQ_ROUTE.live=true;}
});

// 12월 5일 사용자 — 홈 버튼으로 직접 나간 사람은 다시 들어오면 광장. 끊김 · 창 닫기(그냥 bye · 연결 끊김)는 제자리 그대로
test('홈 버튼 표시가 있으면 자리를 남기지 않는다',()=>{
 const h=join({}).heroes[0];h.map='wolf';[h.x,h.y]=MAPS.wolf.spawn;
 assert.equal(heroRecord(h,{}).at[0],'wolf');
 h.homeOut=1;assert.equal(heroRecord(h,{}).at,0);
});
test('전용 서버 — bye 에 home 이 있으면 at 0 으로 저장, 그냥 bye 는 자리 그대로 · 탑 기록은 둘 다 그대로',async()=>{
 const {RpgRoom}=await import('../server/src/room.js');
 const run=async(d)=>{
  const saved=[];
  const env={LEDGER:{idFromName:()=>1,get:()=>({fetch:async(url,init)=>{const b=JSON.parse(init.body);if(String(url).endsWith('rpg_srv_save'))saved.push(b.p_data);return new Response(JSON.stringify({ok:true}));}})}};
  const r=new RpgRoom({},env);r.start();r.stop();
  const id='h0me0001';const hero={name:NAME,job:'warrior',elem:'flame',gender:'m'};
  r.seats[0]={id,name:NAME,hero};r.publish();
  r.accts.set(id,{name:NAME,tok:'t',base:{...base},admin:false,look:hero,savedKey:'',dead:false});
  const c={id,ok:true,ws:{send(){},close(){}},gone:0};r.conns.set(id,c);
  r.rjoin(c,{cls:0,data:{}});
  const h=r.g.heroes[0];h.map='wolf';[h.x,h.y]=MAPS.wolf.spawn;
  r.onMessage(c,JSON.stringify({k:'bye',d}));
  await new Promise((res)=>setTimeout(res,20));
  assert.equal(r.seatOf(id),-1,'자리를 뺀다');
  return saved.at(-1);
 };
 assert.equal((await run({home:1})).at,0);
 assert.equal((await run(undefined)).at[0],'wolf');
});
