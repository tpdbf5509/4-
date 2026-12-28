import {trading} from './tradeData.js';
/* 1대1·2대2(파티)·4대4(길드) 결투. 팀·소유자·귀환 위치를 통째로 스냅샷에 보존한다. */
import { duelSupply } from './alchemy.js';
import { blocks } from './block.js';
import { DUEL } from './duelBalance.js';
import { isGuildHall } from './guild.js';
import { honorWin, honorLose, heroWeekHonor } from './honorData.js';   // 총 명예 · 주간 명예(11월 30일)
// 팀 결투(2대2 · 4대4) 팀 색 — 넷 가운데 두 색을 뽑아 팀마다 하나씩. 톤을 낮춘 빨강 · 파랑 · 녹색 · 노랑(11월 2일 사용자 요청)
export const DUEL_COLORS=[{id:'red',name:'빨강',c:'#e07a6e'},{id:'blue',name:'파랑',c:'#6f9fd8'},{id:'green',name:'녹색',c:'#7cc08a'},{id:'yellow',name:'노랑',c:'#e8c766'}];
// rollT: 결투장에 들어가 색이 돌다 멈추기까지 초(이 시간이 지나야 시작 세기가 시작된다)
// noLimit: 팀 결투는 시간 제한 없이 한 팀이 모두 쓰러지거나 기권할 때까지(1대1 은 그대로 DUEL.time 무승부)
// 4대4 편 색 — 누가 보든 우리 팀은 파랑, 상대는 빨강(12월 28일 사용자 「팀 구별이 너무 어려워」)
export const DUEL_SIDE={mate:'#4a8fe6',foe:'#e2503f'};
export const DUEL_TEAM={rollT:2.4,noLimit:true};
export const duelEndless=size=>size>1&&DUEL_TEAM.noLimit;
// 이 사람을 무슨 색으로 그릴지 — me 는 보는 사람. 팀 결투가 아니거나 2대2 색을 아직 뽑는 중이면 null
export function duelSide(h,me){
  if(!(h?.duelSize>1)||h.map!=='arena'||!(h.dph>=1))return null;
  const ref=me&&me.ring===h.ring&&me.duelTeam!==undefined?me.duelTeam:0,foe=h.duelTeam!==ref;
  if(h.duelSize===GUILD_DUEL)return {foe,c:foe?DUEL_SIDE.foe:DUEL_SIDE.mate};
  return h.duelColor>=0&&!(h.dph===1&&h.dtl>DUEL.ready)?{foe,c:DUEL_COLORS[h.duelColor].c}:null;
}
// 줄어드는 결투장 — 지금 칸 크기 비율(1 = 원래, 싸움 단계에서만 줄어든다). 판정(rpg.js keepIn)과 화면(rpgArt.js drawArenaFloor)이 같은 값을 쓴다.
// 단계 dph · 남은 시간 dtl(팀 결투는 지난 시간) · 크기 duelSize 는 이미 스냅샷에 실려 관전 · 재접속 화면도 같다
export function duelZoneK(h){
  if(!h||h.dph!==2)return 1;
  const S=DUEL.shrink,past=duelEndless(h.duelSize)?(h.dtl||0):DUEL.time-(h.dtl||0);
  return 1-(1-S.min)*Math.min(1,Math.max(0,(past-S.start)/S.span));
}
export const duelMembers=d=>d.members||[{pi:d.a,owner:d.wa,team:0},{pi:d.b,owner:d.wb,team:1}];
const present=(g,p)=>{const h=g.heroes[p.pi];return h?.who===p.owner?h:null;};
export const duelOpponents=(g,h)=>g.heroes.filter(o=>o&&o!==h&&o.loaded&&o.map===h.map&&o.ring===h.ring&&o.dph===2&&o.down<=0&&
  (h.duelTeam===undefined?o.pi===h.dvs:o.duelTeam!==h.duelTeam));
const team=(g,h)=>h.pty?g.heroes.filter(o=>o?.loaded&&o.pty===h.pty):[];
const eligible=h=>h?.loaded&&h.down<=0&&h.dvs<0&&!trading(h);
// 2대2 를 신청 · 수락할 수 있는 곳 — 광장 · 길드 광장 · 사냥터. 던전 · 심연의 탑 · 훈련장 · 월드보스 · 결투장은 뺀다.
// 예전에는 4명 모두 광장이어야 했다. 1대1 은 어디서나 되는데 2대2 만 조용히 막혀 "신청이 안 온다"고 보였다(11월 2일)
export const duelSpot=M=>!!M&&!M.pvp&&!M.dungeon&&!M.train&&!M.worldBoss;
// 4대4(12월 22일 사용자) — 길드 광장의 결투 문에서 신청한다. 팀 = 지금 자기 길드 광장에 모인 길드원 넷(길드 정원이 넷)
export const GUILD_DUEL=4;
export const hallTeam=(g,id)=>id?g.heroes.filter(o=>o?.loaded&&o.guild?.id===id&&isGuildHall(o.map)):[];
// 팀 결투가 안 되는 까닭 — 되면 ''. 화면 버튼 안내와 판정이 같은 글을 쓴다
export function duelTeamWhy(E,g,a,b,size=2){
  if(size===GUILD_DUEL){
    const ia=a.guild?.id,ib=b.guild?.id;
    if(!ia||!ib||ia===ib)return '서로 다른 길드끼리만 4대4 결투를 할 수 있습니다';
    const sides=[hallTeam(g,ia),hallTeam(g,ib)];
    if(!sides[0].includes(a))return '길드 광장에서 4대4 결투를 신청하세요';
    const short=sides.findIndex(s=>s.length!==size);
    if(short>=0)return `4대4 결투는 ${(short?b:a).guild.name} 길드원 ${size}명이 길드 광장에 모여야 합니다(지금 ${sides[short].length}명)`;
    const busy=sides.flat().find(h=>!eligible(h));
    return busy?`${E.name(g,busy.pi)}님이 지금 결투할 수 없는 상태입니다(쓰러짐 · 결투 · 거래 중)`:'';
  }
  if(!a.pty||!b.pty||a.pty===b.pty)return '서로 다른 2인 파티끼리만 2대2 결투를 할 수 있습니다';
  const sides=[team(g,a),team(g,b)];
  if(!sides.every(s=>s.length===2))return '두 파티 모두 2명이어야 합니다';
  const far=sides.flat().find(h=>!duelSpot(E.map(h.map)));
  if(far)return `${E.name(g,far.pi)}님이 던전 · 훈련장 같은 곳에 있어 2대2 결투를 할 수 없습니다`;
  const busy=sides.flat().find(h=>!eligible(h));
  if(busy)return `${E.name(g,busy.pi)}님이 지금 결투할 수 없는 상태입니다(쓰러짐 · 결투 · 거래 중)`;
  return '';
}
function teamsFor(E,g,a,b,size){
  if(size===1)return [[a],[b]];
  if(duelTeamWhy(E,g,a,b,size))return null;
  return size===GUILD_DUEL?[hallTeam(g,a.guild.id),hallTeam(g,b.guild.id)]:[team(g,a),team(g,b)];
}
// 4대4 맵 투표(12월 28일 사용자) — 수락하면 g.duels 에 phase 'vote' 로 먼저 들어가고, 끝나면 뽑힌 칸에서 결투를 연다. votes = {자리: 칸 번호}
export const voteOf=(g,h)=>(g.duels||[]).find(d=>d.phase==='vote'&&d.members.some(p=>p.pi===h?.pi))||null;   // 자리만 본다 — 손님 화면의 who 는 서버와 다르다. 자리 주인이 바뀌면 tickVote 가 바로 취소한다
// 커스텀 방(12월 28일 사용자 「혼자 하거나 사람 모아서 2명 4명 이렇게」) — g.duels 에 phase 'room' 으로 담는다. 한 판이 끝나도 방은 남고 싸우는 동안은 busy
// {id, host 방장 자리, map 고른 칸(-1 무작위), members:[{pi,owner,team}], inv:[{pi,owner,from,t}]}
export const ROOM_TEAM=4;                          // 한 팀 자리 수
export const waiting=d=>d.phase==='vote'||d.phase==='room';   // 아직 결투가 아닌 것 — 결투를 셀 때 뺀다
export const roomOf=(g,h)=>(g.duels||[]).find(d=>d.phase==='room'&&d.members.some(p=>p.pi===h?.pi))||null;
const teamSize=(d,t)=>d.members.filter(p=>p.team===t).length;
// 방을 시작하지 못하는 까닭 — 되면 ''. 판정과 방 화면이 같은 글을 쓴다(12월 28일 — 까닭이 창 뒤에 가려 단추가 먹통처럼 보였다)
export function roomWhy(E,g,d){
  for(const {pi} of d.members){
    const h=g.heroes[pi],M=h&&E.map(h.map),n=E.name(g,pi);if(!h)continue;
    if(h.down>0)return `${n}님이 쓰러져 있습니다. 일어난 뒤 시작하세요`;
    if(h.dvs>=0)return `${n}님이 다른 결투 중입니다`;
    if(trading(h))return `${n}님이 거래 중입니다. 거래를 마친 뒤 시작하세요`;
    if(voteOf(g,h))return `${n}님이 4대4 맵 투표 중입니다`;
    if(!M?.train&&!duelSpot(M))return `${n}님이 ${M?.name||'던전'}에 있습니다. 밖으로 나온 뒤 시작하세요`;   // 훈련장은 된다 — 1대1 도 거기서 된다
  }
  const free=freeRings(E,g,true);
  return !free.length?'결투장이 모두 차 있습니다':d.map>=0&&!free.includes(d.map)?'그 맵은 다른 결투가 쓰고 있습니다. 다른 맵을 고르세요':'';
}
function leaveRoom(g,pi){
  for(const d of g.duels)if(d.phase==='room')d.members=d.members.filter(p=>p.pi!==pi);
  tidyRooms(g);
}
function tidyRooms(g){                             // 빈 방은 지우고 방장이 나갔으면 먼저 온 사람이 잇는다
  g.duels=g.duels.filter(d=>d.phase!=='room'||d.members.length);
  g.duels.forEach(d=>{if(d.phase==='room'&&!d.members.some(p=>p.pi===d.host))d.host=d.members[0].pi;});
}
function roomInput(E,g,pi,req){
  const h=g.heroes[pi],no=msg=>{E.sys(g,pi,msg);return false;},mine=roomOf(g,h);
  if(req.do==='make'){
    if(h.dvs>=0||voteOf(g,h)||mine)return no('지금은 방을 만들 수 없습니다');
    g.duels.push({phase:'room',id:1+Math.max(0,...g.duels.map(d=>d.phase==='room'?d.id:0)),host:pi,map:-1,busy:false,ring:-1,ret:[],members:[{pi,owner:h.who,team:0}],inv:[]});
    return true;
  }
  if(req.do==='join'||req.do==='no'){
    const d=g.duels.find(q=>q.phase==='room'&&q.id===req.id);if(!d)return no('사라진 방입니다');
    if(req.do==='no'){d.inv=d.inv.filter(p=>p.pi!==pi);return true;}
    if(h.dvs>=0||voteOf(g,h)||d.busy)return no(d.busy?'결투 중인 방입니다. 끝난 뒤 들어가세요':'지금은 방에 들어갈 수 없습니다');
    const team=req.team===0||req.team===1?req.team:teamSize(d,1)<teamSize(d,0)?1:0;
    if(teamSize(d,team)>=ROOM_TEAM)return no('자리가 없습니다');
    d.inv=d.inv.filter(p=>p.pi!==pi);
    const at=d.members.find(p=>p.pi===pi);
    if(at){at.team=team;return true;}              // 같은 방 — 팀만 옮긴다
    d.members.push({pi,owner:h.who,team});
    if(mine){mine.members=mine.members.filter(p=>p.pi!==pi);tidyRooms(g);}
    return true;
  }
  if(!mine)return false;
  if(req.do==='leave'){leaveRoom(g,pi);return true;}
  if(req.do==='invite'){
    const o=g.heroes[req.to],me=E.name(g,pi);
    if(!o?.loaded||mine.members.some(p=>p.pi===o.pi)||mine.inv.some(p=>p.pi===o.pi))return false;
    if(blocks(h,E.name(g,o.pi)))return no('차단한 사람은 초대할 수 없습니다');
    const wait=askWait(g,h,o,E.config);if(wait>0)return no(`${Math.ceil(wait)}초 뒤에 다시 초대할 수 있습니다`);
    h.duelAsk={t:g.t||0,to:o.who||'p'+o.pi};
    if(blocks(o,me))return no('지금 초대할 수 없습니다');
    mine.inv.push({pi:o.pi,owner:o.who,from:pi,t:E.config.reqT});E.sys(g,o.pi,`${me}님이 커스텀 결투에 초대했습니다`);return true;
  }
  if(mine.host!==pi)return no('방장만 할 수 있습니다');
  if(mine.busy)return no('결투가 끝난 뒤에 할 수 있습니다');
  if(req.do==='kick'){if(req.to===pi)return false;mine.members=mine.members.filter(p=>p.pi!==req.to);return true;}
  if(req.do==='map'){if(req.ring!==-1&&!E.rings[req.ring]?.theme)return false;mine.map=req.ring;return true;}
  if(req.do!=='start')return false;
  const all=mine.members.map(p=>present(g,p)),why=roomWhy(E,g,mine);
  if(why)return no(why);
  if(!all.every(eligible))return no('아직 기록을 불러오는 사람이 있습니다. 잠시 뒤 다시 시작하세요');
  const free=freeRings(E,g,true),ring=mine.map>=0?mine.map:free[Math.floor(Math.random()*free.length)];
  const sides=[0,1].map(t=>all.filter((_,i)=>mine.members[i].team===t));if(!sides[0].length)sides.reverse();
  mine.busy=true;mine.inv=[];
  return begin(E,g,sides[0][0],sides[1][0],sides,GUILD_DUEL,ring,mine.id);   // 규칙 · 색은 4대4 와 같다. 인원만 다르다
}
function tickRooms(E,g,dt){
  for(const d of g.duels){if(d.phase!=='room')continue;
    d.busy=g.duels.some(q=>q.custom===d.id&&!waiting(q));
    d.members=d.members.filter(p=>{const h=present(g,p);return h&&(d.busy||h.dvs<0&&!voteOf(g,h));});   // 나간 사람 · 다른 결투로 간 사람
    d.inv=d.inv.filter(p=>(p.t-=dt)>0&&present(g,p));
  }
  tidyRooms(g);
}
// 반복 신청 막기 — 아무에게나 DUEL.askGap 초 · 같은 사람에게 DUEL.reaskGap 초. 남은 초를 돌려준다
function askWait(g,h,o,C){
  const last=h.duelAsk,now=g.t||0;
  return last?Math.max(C.askGap-(now-last.t),last.to===(o.who||'p'+o.pi)?C.reaskGap-(now-last.t):0):0;
}
const freeRings=(E,g,guild)=>E.rings.map((_,i)=>i).filter(i=>!!E.rings[i].theme===guild&&!g.duels.some(d=>d.ring===i));
// 가장 많이 받은 칸 — 표가 같거나 아무도 고르지 않으면 그 가운데 무작위
export function voteWinner(free,votes,rnd=Math.random){
  const n=i=>Object.values(votes).filter(v=>v===i).length,top=Math.max(...free.map(n)),best=free.filter(i=>n(i)===top);
  return best[Math.floor(rnd()*best.length)];
}
const sameTeams=(members,sides)=>members.every((s,i)=>s.length===sides[i].length&&s.every(p=>sides[i].some(q=>p.pi===q.pi&&p.owner===q.who)));
function tickVote(E,g,d,dt){
  const all=d.members.map(p=>present(g,p)),o=all.find(h=>h?.pi===d.a),h=all.find(q=>q?.pi===d.b),drop=()=>{g.duels=g.duels.filter(x=>x!==d);};
  const sides=o&&h&&teamsFor(E,g,o,h,d.size);
  if(!sides||!sameTeams([0,1].map(t=>d.members.filter(p=>p.team===t)),sides)){
    drop();all.forEach(q=>q&&E.sys(g,q.pi,'길드 광장을 떠난 사람이 있어 4대4 결투가 취소됐습니다'));return;
  }
  d.t-=dt;if(Object.keys(d.votes).length===d.members.length)d.t=Math.min(d.t,E.config.voteEnd);
  if(d.t>0)return;
  drop();const free=freeRings(E,g,true);
  if(!free.length){all.forEach(q=>E.sys(g,q.pi,'결투장이 모두 차 있습니다'));return;}
  begin(E,g,o,h,sides,d.size,voteWinner(free,d.votes));
}
export function duelInput(E,g,pi,req){
  const h=g.heroes[pi],C=E.config;if(!h?.loaded||!req)return false;
  if(req.op==='room')return roomInput(E,g,pi,req);
  if(req.op==='vote'){
    const d=voteOf(g,h);if(!d||!E.rings[req.ring]?.theme)return false;
    d.votes[pi]=req.ring;return true;
  }
  if(req.op==='giveup'){
    const d=g.duels.find(d=>d.phase!=='end'&&!waiting(d)&&duelMembers(d).some(p=>p.pi===pi&&p.owner===h.who));if(!d)return false;
    finish(E,g,d,1-(h.duelTeam||0),'상대 팀이 기권했습니다');return true;
  }
  if(req.op==='ask'){
    const o=g.heroes[req.to];if(!o||o===h)return false;
    const size=req.size===GUILD_DUEL?GUILD_DUEL:req.size===2?2:1,sides=teamsFor(E,g,h,o,size);
    if(!sides||!sides.flat().every(eligible)){E.sys(g,pi,size>1?duelTeamWhy(E,g,h,o,size)||'지금 결투를 신청할 수 없습니다':'지금 결투를 신청할 수 없습니다');return false;}
    if(sides.flat().some(q=>voteOf(g,q))){E.sys(g,pi,'맵 투표 중인 사람이 있어 결투를 신청할 수 없습니다');return false;}
    // 차단 — 내가 차단한 사람에게는 못 보내고, 나를 차단한 쪽(팀 결투는 상대 팀 누구라도)에는 조용히 가지 않는다(block.js)
    if(blocks(h,E.name(g,o.pi))){E.sys(g,pi,'차단한 사람에게는 결투를 신청할 수 없습니다');return false;}
    const me=E.name(g,pi),foes=size>1?sides[1]:[o];
    if(o.duelInv&&o.duelInv.from===pi){E.sys(g,pi,'이미 신청했습니다. 답을 기다리세요');return false;}
    const wait=askWait(g,h,o,C);
    if(wait>0){E.sys(g,pi,`${Math.ceil(wait)}초 뒤에 다시 신청할 수 있습니다`);return false;}
    h.duelAsk={t:g.t||0,to:o.who||'p'+o.pi};
    if(foes.some(q=>blocks(q,me))){E.sys(g,pi,'지금 결투를 신청할 수 없습니다');return false;}
    const members=sides.map(s=>s.map(q=>({pi:q.pi,owner:q.who})));
    // 4대4 는 상대 넷 모두에게 신청 창이 뜨고 한 명이 수락하면 시작한다
    if(size===GUILD_DUEL){
      foes.forEach(q=>{q.duelInv={from:pi,t:C.reqT,size,members};E.sys(g,q.pi,`${h.guild.name} 길드가 4대4 결투를 신청했습니다. 한 명이 수락하면 시작합니다`);});
      sides[0].forEach(q=>E.sys(g,q.pi,`${me}님이 ${o.guild.name} 길드에 4대4 결투를 신청했습니다`));
      return true;
    }
    o.duelInv={from:pi,t:C.reqT,size,members};
    E.sys(g,pi,`${E.name(g,o.pi)}님에게 ${size}대${size} 결투를 신청했습니다`);
    E.sys(g,o.pi,`${E.name(g,pi)}님이 ${size}대${size} 결투를 신청했습니다`);
    // 2대2 — 양쪽 파티원에게도 알린다. 수락은 신청받은 사람 한 명이 한다
    if(size===2)sides.flat().forEach(q=>{if(q!==h&&q!==o)E.sys(g,q.pi,`${E.name(g,pi)}님 파티가 ${E.name(g,o.pi)}님 파티에 2대2 결투를 신청했습니다(${E.name(g,o.pi)}님이 수락하면 시작)`);});
    return true;
  }
  if(req.op!=='accept'&&req.op!=='decline')return false;
  const inv=h.duelInv;h.duelInv=null;const o=inv&&g.heroes[inv.from];
  if(!o)return false;
  if(req.op==='decline'){
    if(inv.size===GUILD_DUEL)g.heroes.forEach(q=>{if(q?.duelInv?.size===GUILD_DUEL&&q.duelInv.from===inv.from&&q.guild?.id===h.guild?.id)q.duelInv=null;});   // 한 명이 거절하면 팀 전체가 거절한다
    E.sys(g,o.pi,'결투 신청이 거절됐습니다');return true;}
  const size=inv.size||1,sides=teamsFor(E,g,o,h,size);
  if(!sides||!sides.flat().every(eligible)||inv.members&&!sameTeams(inv.members,sides)||sides.flat().some(q=>voteOf(g,q))){
    E.sys(g,pi,'신청 뒤 참가자나 파티 상태가 바뀌었습니다. 다시 신청하세요');return false;
  }
  // 4대4 는 전용 결투장(duelMapData.js)을 투표로, 1대1 · 2대2 는 앞의 보통 칸
  const guild=size===GUILD_DUEL,free=freeRings(E,g,guild);
  if(!free.length){E.sys(g,pi,'결투장이 모두 차 있습니다');return false;}
  o.duelAsk=null;                                  // 받아들여진 신청은 간격을 세지 않는다 — 다시 붙기는 바로 된다
  if(!guild)return begin(E,g,o,h,sides,size,free[0]);
  g.duels.push({a:o.pi,b:h.pi,wa:o.who,wb:h.who,ring:-1,size,phase:'vote',t:C.voteT,votes:{},ret:[],
    members:sides.flatMap((s,t)=>s.map(q=>({pi:q.pi,owner:q.who,team:t})))});
  sides.flat().forEach(q=>{q.duelInv=null;E.sys(g,q.pi,'4대4 결투가 성사됐습니다. 싸울 맵을 투표하세요');});
  return true;
}
function begin(E,g,o,h,sides,size,ring,custom=0){
  const C=E.config,R=E.rings[ring],all=sides.flat();
  const c0=Math.floor(Math.random()*DUEL_COLORS.length),c1=(c0+1+Math.floor(Math.random()*(DUEL_COLORS.length-1)))%DUEL_COLORS.length;
  const roll=size===2,colors=roll?[c0,c1]:[-1,-1],ready=C.ready+(roll?DUEL_TEAM.rollT:0);   // 4대4 는 색을 뽑지 않는다 — 화면마다 우리 팀 파랑 · 상대 빨강(DUEL_SIDE)
  const solo=!sides[1].length,d={a:o.pi,b:h?.pi??-1,wa:o.who,wb:h?.who,ring,size,custom,solo,phase:'ready',t:ready,cnt:ready+1,colors,
    members:sides.flatMap((s,t)=>s.map(q=>({pi:q.pi,owner:q.who,team:t}))),ret:all.map(q=>({map:q.map,x:q.x,y:q.y}))};
  g.duels.push(d);
  sides.forEach((side,t)=>side.forEach((q,i)=>{
    q.ret=null;q.map='arena';q.x=R.x+(t?1:-1)*(R.spawn||R.rx*.3);q.y=R.y+(i-(side.length-1)/2)*130;
    q.dir=t?-1:1;q.face=0;q.hold=[];q.dest=null;q.fire=0;q.dash=0;q.hp=q.max;q.down=0;q.duelInv=null;
    q.dvs=(sides[1-t][0]||q).pi;q.dph=1;q.dtl=ready;q.duelColor=colors[t];q.ring=ring;q.duelTeam=t;q.duelSize=size;const sup=duelSupply(q);q.duelPotions=sup.potions;q.duelPick=sup.pick;
    q.calm=0;q.cast=null;q.bf={};q.buff=0;q.guard=0;q.tauntBy=-1;q.tauntT=0;
    E.fresh(g,q,true);                             // 대기 시간 0 · 체력과 직업 자원 가득(12월 22일 사용자)
    E.sys(g,q.pi,`${solo?'연습':`${side.length}대${sides[1-t].length} 결투`} 시작${R.name?` · ${R.name}`:''} · 결투용 회복 물약 (소) ${q.duelPotions}개 지급${q.duelPick?` · 가방의 원하는 물약 ${q.duelPick}개 사용 가능`:''}`);
  }));return true;
}
function finish(E,g,d,win,why){
  if(d.phase==='end')return;d.phase='end';d.t=E.config.end;
  const members=duelMembers(d),losers=members.filter(p=>p.team!==win).map(p=>present(g,p)).filter(Boolean);
  const now=Date.now(),honor=losers.reduce((n,h)=>n+heroWeekHonor(h,now),0)/Math.max(1,losers.length);
  const gain=E.honorGain(honor);   // 이긴 쪽이 얻는 명예 = 진 쪽이 잃는 주간 명예(진 쪽 주간 명예 평균으로 한 번 셈한다)
  for(const p of members){const h=present(g,p);if(!h)continue;
    h.dph=3;h.dtl=E.config.end;h.duelPotions=0;h.duelPick=0;h.tauntBy=-1;h.tauntT=0;
    if(d.solo){E.sys(g,h.pi,'연습을 마쳤습니다');continue;}
    if(win<0){E.sys(g,h.pi,'결투 무승부. 명예는 그대로입니다');continue;}
    if(d.custom){                                  // 커스텀은 명예 · 전적 · 전직 과제가 움직이지 않는다 — 인원이 달라도 되니 몰아주기를 막는다
      if(p.team===win)E.fx(g,'arena',{kind:'call',x:h.x,y:h.y-110,text:'승리!',color:'#ffd873',t:1.6,life:1.6,snd:'clear',who:h.pi});
      E.sys(g,h.pi,`커스텀 결투에서 ${p.team===win?'이겼습니다':'졌습니다'}${why&&p.team===win?' · '+why:''}`);continue;
    }
    if(p.team===win){honorWin(h,gain,now);h.rec.pvp++;E.win(g,h);
      E.fx(g,'arena',{kind:'call',x:h.x,y:h.y-110,text:`승리! 명예 +${gain}`,color:'#ffd873',t:1.6,life:1.6,snd:'clear',who:h.pi});
      E.sys(g,h.pi,`결투에서 이겼습니다. 주간 명예 +${gain}${why?' · '+why:''}`);
    }else{const lost=honorLose(h,gain,now);
      E.sys(g,h.pi,`결투에서 졌습니다. 주간 명예 -${lost}`);}
  }
}
export function tickDuelMatches(E,g,dt){
  for(const h of g.heroes){if(!h?.duelInv)continue;h.duelInv.t-=dt;if(h.duelInv.t<=0||!g.heroes[h.duelInv.from])h.duelInv=null;}
  tickRooms(E,g,dt);
  g.duels.filter(d=>d.phase==='vote').forEach(d=>tickVote(E,g,d,dt));
  g.duels=g.duels.filter(d=>{
    if(waiting(d))return true;
    const members=duelMembers(d),live=[0,1].map(t=>members.filter(p=>p.team===t).map(p=>present(g,p)).filter(h=>h&&h.map==='arena'&&h.ring===d.ring&&h.down<=0));
    if(d.phase!=='end'&&(!live[0].length||!live[1].length&&!d.solo))finish(E,g,d,live[0].length?0:live[1].length?1:-1,'상대 팀 전원 전투 불가');
    if(d.solo&&d.phase==='fight')d.t=0;             // 혼자 연습 — 시간도 좁아지는 벽도 없다
    else if(d.phase==='fight'&&duelEndless(d.size))d.t+=dt;else d.t-=dt;   // 시간 제한 없는 팀 결투는 지난 시간을 센다
    if(d.phase==='ready'&&d.t<=0){d.phase='fight';d.t=duelEndless(d.size)?0:E.config.time;
      members.forEach(p=>{const h=present(g,p);if(h)E.fresh(g,h);});}   // 준비하는 사이 끝난 연계 · 장전이 다시 건 대기까지 비우고 시작한다
    else if(d.phase==='fight'&&d.t<=0&&!d.solo)finish(E,g,d,-1,'시간 초과');
    else if(d.phase==='end'&&d.t<=0){
      members.forEach((p,i)=>{const h=present(g,p);if(!h)return;const r=d.ret[i];
        const back=E.map(r.map)&&r.map!=='arena'?r:E.plaza;h.map=back.map;h.x=back.x;h.y=back.y;h.dest=null;
        h.down=0;h.hp=h.max;h.dvs=-1;h.dph=0;h.dtl=0;h.ring=-1;h.duelPotions=0;h.duelPick=0;delete h.duelTeam;h.duelColor=-1;h.duelSize=0;h.gateCd=1;E.back(g,h);
      });return false;
    }
    for(const p of members){const h=present(g,p);if(h){h.dph=d.phase==='ready'?1:d.phase==='fight'?2:3;h.dtl=Math.max(0,d.t);}}
    if(d.phase==='fight')for(const p of members){const h=present(g,p);if(h&&h.map==='arena'&&h.down<=0&&duelZoneK(h)<1)E.keep?.(h);}   // 가만히 서 있어도 줄어드는 벽이 안으로 민다
    if(d.phase==='fight'&&!d.zs&&members.some(p=>duelZoneK(present(g,p))<1)){d.zs=1;   // 줄어들기 시작 — 한 번만 알린다
      members.forEach(p=>{const h=present(g,p);if(h)E.sys(g,h.pi,'결투장이 점점 좁아집니다');});}
    return true;
  });
}
