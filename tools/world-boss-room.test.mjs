// 월드보스 보상과 전용 서버 방 — 12월 29일 사용자 신고 「산타보스를 잡아도 보상이 안 들어온다」
// 방이 서버 이름을 몰라 네 서버의 보상 열쇠가 같았고, 사람이 모두 나가면 잡은 보스가 같은 열쇠로 되살아났다
import test from 'node:test';
import assert from 'node:assert/strict';
import {RpgRoom} from '../server/src/room.js';
import {rpgJoin,rpgWorldBoss,rpgStep,heroRecord} from '../src/game/rpg.js';
import {RESET,GIFT} from '../src/game/itemData.js';
import {santaNextAt} from '../src/game/santaBoss.js';
import {oxOf} from '../src/game/onyxData.js';
const realNow=Date.now;
test.afterEach(()=>{Date.now=realNow;});
const look={name:'산타0',job:'archer',elem:'frost',gender:'m'};
const fresh=()=>({name:'산타0',rs:RESET.id,gift:GIFT.id,lv:400,ts:0,coins:0,stats:{str:100,hp:100},bag:{oc:1,w:[],e:1,n:2}});
// 저장소(ctx.storage) 가짜 — 방이 새로 떠도 남는다
const disk=()=>{const m=new Map();return {get:async k=>structuredClone(m.get(k)),put:async(k,v)=>{m.set(k,structuredClone(v));}};};
async function open(srv,storage,rec){
  let ready;const r=new RpgRoom({storage,blockConcurrencyWhile:f=>{ready=f();}},{});await ready;
  r.srv=srv;r.start();r.stop();
  r.seats[0]={id:'a1b2c3d4',name:look.name,hero:look};r.publish();rpgJoin(r.g,0,rec,'a1b2c3d4');
  const sent=[];r.conns.set('a1b2c3d4',{id:'a1b2c3d4',ws:{send:t=>sent.push(t),close(){}},gone:0});
  r.sent=sent;rpgStep(r.g,.02);return r;
}
// 입장해서 평타로 잡는다 — 체력만 1 로 줄여 둔다
function kill(r){
  const g=r.g,h=g.heroes[0];h.map='plaza';h.auto=1;
  assert.equal(rpgWorldBoss(g,0,{op:'enter',santa:1}),true);
  const m=g.mobs.find(m=>m.type==='world_santa');
  for(let t=0;t<20&&!m.dead;t+=.02){h.hp=h.max;h.down=0;h.x=m.x+60;h.y=m.y;m.hp=Math.min(m.hp,1);rpgStep(g,.02);}
  assert.equal(m.dead,true);r.last=Date.now();r.tick(true);
}
test('서버마다 산타를 잡으면 저마다 보상이 들어온다',async()=>{
  const now=santaNextAt(realNow())+60000;Date.now=()=>now;
  const a=await open('RPG1',disk(),fresh());kill(a);
  assert.equal(oxOf(a.g.heroes[0].bag),5);
  const rec=JSON.parse(JSON.stringify(heroRecord(a.g.heroes[0],fresh(),look,a.g)));
  const b=await open('RPG2',disk(),rec);kill(b);
  assert.equal(oxOf(b.g.heroes[0].bag),10);assert.equal(b.g.loots.length,1);
});
test('잡은 산타는 방이 새로 열려도 그 칸에 다시 나오지 않고, 다음 칸에는 나온다',async()=>{
  let now=santaNextAt(realNow())+60000;Date.now=()=>now;
  const d=disk(),a=await open('RPG1',d,fresh());kill(a);
  const b=await open('RPG1',d,fresh());assert.equal(b.g.wb.active,null);
  now=santaNextAt(now)+60000;
  const c=await open('RPG1',d,fresh());assert.equal(c.g.wb.active?.id,'santa');
});
test('못 잡은 산타는 방이 새로 열리면 다시 나온다',async()=>{
  const now=santaNextAt(realNow())+60000;Date.now=()=>now;
  const d=disk(),a=await open('RPG1',d,fresh());assert.equal(a.g.wb.active?.id,'santa');
  assert.equal((await open('RPG1',d,fresh())).g.wb.active?.id,'santa');
});
test('보스 알림은 성역 안에 있는 사람에게도 간다',async()=>{
  const now=santaNextAt(realNow())+60000;Date.now=()=>now;
  const a=await open('RPG1',disk(),fresh());a.g.out.length=0;kill(a);
  assert.equal(a.g.heroes[0].map,'worldboss');
  assert(a.sent.some(t=>t.includes('산타 보스 보상 획득')));
});
