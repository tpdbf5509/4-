/* 결투장 능력치(12월 28일 사용자) — 치명타 · 룬 · 방어가 실제 결투 판정에 들어가고 상한은 그대로다. 총 능력치 표도 같은 값을 보인다 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {makeWorld,rpgSyncSeats,rpgJoin,rpgStep,rpgDuel,rpgFire,rpgUseSkill,physMul,critMul,JOBS,DUEL,statSheet} from '../src/game/rpg.js';
import {duelCrit} from '../src/game/duelBalance.js';
import {SKILL_USE,SKILLS} from '../src/game/shopData.js';
import {RUNES} from '../src/game/runeData.js';
import {runeSum} from '../src/game/rune.js';
import {RESET,GIFT} from '../src/game/itemData.js';

const near=(a,b,e=1e-6)=>assert(Math.abs(a-b)<e,`${a} != ${b}`);
const run=(g,t)=>{for(let n=0;n<Math.round(t/.01);n++)rpgStep(g,.01);};
const roll=v=>{Math.random=()=>v;};
const runes=(...ids)=>({n:9,l:ids.map((id,i)=>({u:i+1,k:RUNES.findIndex(r=>r.id===id),l:30,s:[]})),e:[0,1,2,3].map(i=>ids[i]?i+1:0)});
function setup({rn=[null,null],field=false}={}){
 roll(.999);
 const g=makeWorld();g.out=[];
 const seats=[0,1].map(i=>({id:`s${i}`,name:`능력${i}`,hero:{name:`능력${i}`,job:'warrior',elem:'frost',gender:'m'}}));
 rpgSyncSeats(g,seats);
 seats.forEach((s,i)=>rpgJoin(g,i,{name:s.name,rs:RESET.id,gift:GIFT.id,lv:400,ts:0,stats:{str:20,hp:400,cdmg:20,crit:50},bag:{oc:1,w:[],n:1,p:{},s:{pierce:1},ks:{g:['pierce']},...(rn[i]?{rn:rn[i]}:{})}},s.id));
 g.mobs=[];
 if(!field){assert(rpgDuel(g,0,{op:'ask',to:1,size:1}));assert(rpgDuel(g,1,{op:'accept'}));run(g,DUEL.ready+.02);}
 const [h,o]=g.heroes;
 [h,o].forEach((q,i)=>{q.auto=0;q.inv=0;q.fire=0;q.pvpOn=1;q.map=field?'wolf':'arena';q.x=1000+i*40;q.y=900;q.calm=0;});
 return {g,h,o};
}
const hit=(g,h,o)=>{const b=o.hp;h.cd=0;rpgFire(g,h.pi,true);rpgStep(g,.01);rpgFire(g,h.pi,false);return b-o.hp;};

test('결투 평타 — 치명타면 치명타 피해만큼 커지고 사냥터 PvP 는 굴리지 않는다',()=>{
 const {g,h,o}=setup();const plain=hit(g,h,o);assert(plain>0);
 roll(0);near(hit(g,h,o)/plain,duelCrit(critMul(h)),1e-6);
 const f=setup({field:true});f.o.hp=f.o.max;const a=hit(f.g,f.h,f.o);roll(0);near(hit(f.g,f.h,f.o),a);
 assert(a>0);
});
test('결투 치명타 피해 — 150%까지 그대로, 넘는 몫은 10%만',()=>{
 near(duelCrit(1.2),1.2);near(duelCrit(1.5),1.5);near(duelCrit(3),1.65);near(duelCrit(10),2.35);
});
test('확정 치명타 스킬은 치명타를 한 번만 곱한다',()=>{
 const u=SKILLS.find(s=>s.id==='pierce').use;
 const cast=v=>{const {g,h,o}=setup();const plain=hit(g,h,o),b=o.hp;roll(v);rpgUseSkill(g,0,'pierce');return {d:b-o.hp,plain,h};};
 const no=cast(.999),yes=cast(0);assert(no.d>0);near(no.d,yes.d);
 near(no.d/no.plain,SKILL_USE.base*u.mul[0]*duelCrit(critMul(no.h))/JOBS[0].dmg,1e-6);
});
test('치명타도 평타 4% 상한을 넘지 않는다',()=>{
 const {g,h,o}=setup();const plain=hit(g,h,o);h.buff=100;h.buffAmt=100000;roll(0);
 const d=hit(g,h,o);assert(d>plain);assert(d<=o.max*DUEL.basicPct+1e-6);
});
test('때리는 쪽 룬 — 공격력 · 치명타 피해가 결투 피해에 들어간다',()=>{
 const a=setup(),b=setup({rn:[runes('battle','strike'),null]});
 const pa=hit(a.g,a.h,a.o),pb=hit(b.g,b.h,b.o);
 near(pb/pa,physMul(b.h)/physMul(a.h));assert(physMul(b.h)>physMul(a.h)*1.19);
 roll(0);near(hit(b.g,b.h,b.o)/pb,duelCrit(critMul(b.h)+runeSum(b.h).cdmg/100));
});
test('맞는 쪽 룬 — 방어력이 피해를 줄이고 최대 체력이 결투장에서도 크다',()=>{
 const a=setup(),b=setup({rn:[null,runes('guard','life')]});
 near(hit(b.g,b.h,b.o)/hit(a.g,a.h,a.o),1-runeSum(b.o).def/100);
 assert(b.o.max>a.o.max*1.29);near(b.o.hp/b.o.max,1,.05);
});
test('연타 셈은 사람마다 따로다 — 같은 상대 3번 뒤 다음 평타가 세진다(전투+속공)',()=>{
 const {g,h,o}=setup({rn:[runes('battle','haste'),null]});
 const d=[1,2,3,4].map(()=>hit(g,h,o));near(d[0],d[2]);near(d[3]/d[0],1.08);
});
test('총 능력치 표 — 판정과 같은 값',()=>{
 const {h}=setup({rn:[runes('battle','keen','guard','hunt'),null]});const S=statSheet(h),m=Object.fromEntries(S.main.map(q=>[q[0],q]));
 assert.equal(m['공격력'][1],Math.round(physMul(h)*10).toLocaleString('ko-KR'));assert.equal(m['공격력'][2],'+20%');
 assert.equal(m['최대 체력'][1],h.max.toLocaleString('ko-KR'));assert.equal(m['치명타 확률'][2],'+10%p');
 assert.deepEqual(S.more,[['몬스터에게 주는 피해','+20%']]);
});
