/* 솔로 아레나 창(1월 1일 테스트 서버) — 경기 고르기 · 전술 · 점수판 · 결과. 규칙은 game/soloArena.js, 수치는 game/soloData.js.
   틀은 상점 창(.shop)과 결투 점수판(.rpg-duelbar)을 그대로 쓴다 */
import { useState } from 'react';
import { SOLO, SOLO_MODES, SOLO_MAPS, SOLO_FOES, SOLO_LEVELS, SOLO_TACTICS } from './game/soloData.js';
import { soloFoeArt } from './game/soloArt.js';

const ART = '/assets/game/rpg/solo', mmss = (t) => { const s = Math.max(0, Math.ceil(t)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const EVENT = { k: '상대를 쓰러뜨렸습니다', d: '쓰러졌습니다', z: '거점이 옮겨졌습니다', e: '정예를 잡아 3점을 얻었습니다', f: '상대가 정예를 잡아 3점을 얻었습니다', g: '정예 피해가 같아 점수가 없었습니다' };
const RESULT = ['패배', '승리', '무승부', '무효'];
const WHY = (S) => (S.why === 1 ? (S.rs === 2 ? '같은 순간에 함께 목표 점수에 닿았습니다' : `${S.rs === 1 ? '내가' : '상대가'} 먼저 목표 점수에 닿았습니다`) : S.rs === 2 ? '시간이 끝났고 점수가 같습니다' : `시간이 끝났고 ${S.rs === 1 ? '내' : '상대'} 점수가 높습니다`);
let last = { md: 0, mp: -1, fo: -1, lv: 1 };      // 마지막으로 고른 조건 — 창을 다시 열어도 남는다

// 상대 얼굴 — 캐릭터 그림의 윗몸
const Face = ({ i }) => <img className="solo-face" src={soloFoeArt(SOLO_FOES[i], 'turn')} alt="" />;
const Head = ({ title, sub, onClose, right }) => <header className="shop-top"><div className="shop-title"><b id="solo-title">{title}</b><span>{sub}</span></div>{right}{onClose && <button type="button" className="shop-x" aria-label="솔로 아레나 창 닫기" onClick={onClose}>×</button>}</header>;

export function SoloSetup({ act, why, onClose }) {
  const [q, setQ] = useState(last), M = SOLO_MODES[q.md];
  const set = (v) => setQ((o) => (last = { ...o, ...v }));
  const Row = ({ k, list }) => <div className="solo-row">{list.map(([v, name, pic]) => <button type="button" key={v} className={`shop-btn${q[k] === v ? ' on' : ''}`} aria-pressed={q[k] === v} onClick={() => set({ [k]: v })}>{pic}{name}</button>)}</div>;
  return <>
    <div className="rpg-menu-back" onClick={onClose} />
    <section className="shop solo-panel" role="dialog" aria-modal="true" aria-labelledby="solo-title">
      <Head title="솔로 아레나" sub="인공지능 상대와 2분 경기 · 테스트 서버" onClose={onClose} />
      <div className="shop-body">
        <h3 className="shop-h">경기</h3>
        {Row({ k: 'md', list: SOLO_MODES.map((m, i) => [i, m.name]) })}
        <p className="solo-note">{M.note} {M.win}.</p>
        <h3 className="shop-h">난이도 <small>{SOLO_LEVELS[q.lv].note}</small></h3>
        {Row({ k: 'lv', list: SOLO_LEVELS.map((m, i) => [i, m.name]) })}
        <h3 className="shop-h">전장 <small>{q.mp < 0 ? '셋 가운데 하나' : SOLO_MAPS[q.mp].note}</small></h3>
        {Row({ k: 'mp', list: [[-1, '무작위'], ...SOLO_MAPS.map((m, i) => [i, m.name, <img key="i" src={`${ART}/${m.id}.webp`} alt="" />])] })}
        <h3 className="shop-h">상대 <small>{q.fo < 0 ? '넷 가운데 하나' : SOLO_FOES[q.fo].note}</small></h3>
        {Row({ k: 'fo', list: [[-1, '무작위'], ...SOLO_FOES.map((m, i) => [i, m.name, <Face key="i" i={i} />])] })}
        <div className="duel-room-foot solo-foot">
          {why && <p className="shop-result no" role="status">{why}</p>}
          <span className="solo-note">참가 비용과 보상이 없습니다. 끝나면 체력과 자리가 그대로 돌아옵니다.</span>
          <button type="button" className="shop-btn main" disabled={!!why} onClick={() => { act('solo', { op: 'start', ...q }); onClose(); }}>경기 시작</button>
        </div>
      </div>
    </section>
  </>;
}

export function SoloMatch({ S, act, onSetup }) {
  const M = SOLO_MODES[S.md], F = SOLO_FOES[S.fo], map = SOLO_MAPS[S.mp], [me, foe] = S.sp;
  const tag = `${M.name} · ${SOLO_LEVELS[S.lv].name}`, leave = () => act('solo', { op: 'leave' });
  if (S.ph === 0) return <section className="shop solo-panel" role="dialog" aria-labelledby="solo-title">
    <Head title={map.name} sub={tag} right={<span className="rpg-vote-t">{Math.ceil(S.t)}</span>} />
    <div className="shop-body">
      <div className="solo-vs"><Face i={S.fo} /><span><b>{F.name}</b><small>{F.note}</small><small>약점 · {F.weak}</small></span></div>
      <p className="solo-note">{M.note} {M.win}.</p>
      <h3 className="shop-h">전술 <small>고르지 않으면 기본형으로 시작합니다</small></h3>
      <div className="solo-tac">{SOLO_TACTICS.map((t, i) => <button type="button" key={t.id} onClick={() => act('solo', { op: 'tac', tc: i })}><b>{t.name}</b><small>{t.note}</small></button>)}</div>
      <div className="solo-end"><button type="button" className="shop-btn" onClick={leave}>그만두기</button></div>
    </div>
  </section>;
  const bar = <div className="rpg-duelbar solo-bar" role="status">
    <span className="solo-score"><small>나</small><b>{me}</b><i>:</i><b className="foe">{foe}</b><small>상대</small></span>
    <span className="rpg-duelbar-t">{mmss(S.ph === 1 ? SOLO.time : S.t)}</span>
    <span className="solo-sub">{S.ft > 0 ? `상대 복귀 ${Math.ceil(S.ft)}초` : S.md === 1 ? (S.zw ? '곧 거점이 옮겨집니다' : ['거점이 비어 있습니다', '내가 점령 중', '상대가 점령 중', '겨루는 중'][S.zs]) : `목표 ${M.goal}점`}</span>
    {S.ph !== 3 && <button type="button" className="btn-ghost" onClick={leave}>나가기</button>}
  </div>;
  if (S.ph !== 3) return <>{bar}{S.ph === 1 && <div className="rpg-duel-count" key={Math.ceil(S.t)}>{Math.max(1, Math.ceil(S.t))}</div>}{S.down > 0 && <div className="solo-down">{Math.ceil(S.down)}초 뒤 돌아옵니다</div>}</>;
  return <section className="shop solo-panel solo-result" role="dialog" aria-labelledby="solo-title">
    <Head title={RESULT[S.rs] || '무효'} sub={`${tag} · ${map.name} · ${F.name}`} />
    <div className="shop-body">
      <div className="solo-final"><span><small>나</small><b>{me}</b></span><i>:</i><span><small>{F.name}</small><b>{foe}</b></span></div>
      <p className="solo-note">{WHY(S)}.</p>
      {S.ev.length > 0 && <><h3 className="shop-h">마지막 장면</h3><ul className="solo-ev">{S.ev.map(([t, k], i) => <li key={i}><span>{mmss(t)}</span>{EVENT[k]}</li>)}</ul></>}
      <div className="solo-end"><button type="button" className="shop-btn main" onClick={() => act('solo', { op: 'again' })}>같은 조건으로 다시</button>
        <button type="button" className="shop-btn" onClick={() => { leave(); onSetup(); }}>새 경기 고르기</button><button type="button" className="shop-btn" onClick={leave}>마을로 돌아가기</button></div>
    </div>
  </section>;
}
