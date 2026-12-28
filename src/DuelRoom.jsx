/* 커스텀 결투 방(12월 28일 사용자 「혼자 하거나 사람 모아서 2명 4명 이렇게」). 규칙은 game/duel.js roomInput, 여기는 화면만 */
import {MAPS} from './game/rpg.js';
import {ROOM_TEAM} from './game/duel.js';
const count=(d,t)=>d.members.filter(p=>p.team===t).length;
const vs=d=>`${count(d,0)}대${count(d,1)}`;
const mapName=d=>d.map<0?'무작위 맵':MAPS.arena.rings[d.map].name;
const inRoom=(d,pi)=>d.members.some(p=>p.pi===pi);

export default function DuelRoom({rooms,why='',party,names,selfSeat,act}){
 const go=(what,more)=>act('duel',{op:'room',do:what,...more}),room=rooms.find(d=>inRoom(d,selfSeat)),name=pi=>names[pi]||'모험가';
 if(!room)return <>
 <p>혼자 연습하거나 같은 서버 모험가를 모아 1대1부터 4대4까지 겨룹니다. 2대4처럼 인원이 달라도 됩니다. 길드와 파티가 없어도 됩니다.</p>
 <p className="wb-rule">커스텀 결투는 명예가 오르내리지 않습니다.</p>
 <button type="button" className="shop-btn main" onClick={()=>go('make')}>방 만들기</button>{' '}
 <button type="button" className="shop-btn" onClick={()=>{go('make');go('start');}}>바로 혼자 연습</button>
 <h3 className="shop-h">열린 방 <small>{rooms.length}개</small></h3>
 {rooms.length?rooms.map(d=><article className="guild-row" key={d.id}><span><b>{name(d.host)}님의 방</b><small>{vs(d)} · {mapName(d)}{d.busy?' · 결투 중':''}</small></span>
   <button type="button" className="shop-btn" disabled={d.busy||d.members.length>=ROOM_TEAM*2} onClick={()=>go('join',{id:d.id})}>참가</button></article>):<p>아직 열린 방이 없습니다.</p>}
 </>;
 const host=room.host===selfSeat,my=room.members.find(p=>p.pi===selfSeat).team,solo=!count(room,0)||!count(room,1),lv=new Map(party.map(h=>[h.pi,h.lv]));
 const others=party.filter(h=>!inRoom(room,h.pi));
 return <>
 <div className="duel-room">
 {[0,1].map(t=>{const list=room.members.filter(p=>p.team===t);
   return <section key={t} aria-label={`${t+1}팀`}><h3 className="shop-h">{t+1}팀 <small>{list.length}/{ROOM_TEAM}명</small></h3>
   {Array.from({length:ROOM_TEAM},(_,i)=>{const p=list[i];
     return <div className={`duel-seat${p?'':' empty'}`} key={i}>{p?<><span><b>{name(p.pi)}</b><small>Lv {lv.get(p.pi)??'-'}{p.pi===room.host?' · 방장':''}</small></span>
       {host&&p.pi!==selfSeat&&<button type="button" className="shop-btn" disabled={room.busy} onClick={()=>go('kick',{to:p.pi})}>내보내기</button>}</>
       :<><span>비어 있음</span>{i===list.length&&t!==my&&<button type="button" className="shop-btn" disabled={room.busy} onClick={()=>go('join',{id:room.id,team:t})}>참가</button>}</>}</div>;})}
   </section>;})}
 </div>
 <h3 className="shop-h">맵 {!host&&<small>방장이 고릅니다</small>}</h3>
 <div className="duel-room-maps">{[[-1,'무작위'],...MAPS.arena.rings.map((R,k)=>[k,R.name,R.theme]).filter(q=>q[2])].map(([k,label])=>
   <button type="button" key={k} className={`shop-btn${room.map===k?' on':''}`} aria-pressed={room.map===k} disabled={!host||room.busy} onClick={()=>go('map',{ring:k})}>{label}</button>)}</div>
 <h3 className="shop-h">초대</h3>
 {others.length?others.map(h=>{const sent=room.inv.find(p=>p.pi===h.pi);
   return <article className="guild-row" key={h.pi}><span><b>{name(h.pi)}</b><small>Lv {h.lv}{h.gname?` · ${h.gname}`:''}{h.dvs>=0?' · 결투 중':''}</small></span>
   <button type="button" className="shop-btn" disabled={!!sent||h.dvs>=0} onClick={()=>go('invite',{to:h.pi})}>{sent?`응답 대기 ${Math.ceil(sent.t)}초`:'초대'}</button></article>;}):<p>이 서버에 초대할 사람이 없습니다.</p>}
 <div className="duel-room-foot">{!room.busy&&(why||!host)&&<p className="shop-result no" role="status">{why||`방장 ${name(room.host)}님이 시작할 수 있습니다. 혼자 연습하려면 방을 나가 「바로 혼자 연습」을 누르세요`}</p>}<button type="button" className="shop-btn" onClick={()=>go('leave')}>방 나가기</button>
 <button type="button" className="shop-btn main" disabled={!host||room.busy||!!why} onClick={()=>go('start')}>{room.busy?'결투 중':!host?'방장이 시작합니다':solo?(room.members.length>1?'함께 연습 시작':'혼자 연습 시작'):`${vs(room)} 시작`}</button></div>
 </>;
}
// 창을 닫아도 보이는 작은 줄 — 받은 초대, 또는 들어가 있는 방
export function DuelRoomBar({rooms,names,selfSeat,second,act,onOpen}){
 const call=rooms.find(d=>!inRoom(d,selfSeat)&&d.inv.some(p=>p.pi===selfSeat)),room=rooms.find(d=>inRoom(d,selfSeat));
 if(call)return <div className={`rpg-invite duel${second?' second':''}`} role="alertdialog" aria-label="커스텀 결투 초대">
   <span><b>{names[call.inv.find(p=>p.pi===selfSeat).from]||'모험가'}</b>님이 커스텀 결투에 초대했습니다<small>지금 {vs(call)} · {mapName(call)} · 명예 변화 없음</small></span>
   <button type="button" className="btn-main" onClick={()=>{act('duel',{op:'room',do:'join',id:call.id});onOpen();}}>참가</button>
   <button type="button" className="btn-ghost" onClick={()=>act('duel',{op:'room',do:'no',id:call.id})}>거절</button></div>;
 return room?<div className={`rpg-invite duel${second?' second':''}`} role="status"><span>커스텀 방 <b>{vs(room)}</b></span><button type="button" className="btn-ghost" onClick={onOpen}>방 보기</button></div>:null;
}
