/* 솔로 아레나 창(1월 2일 v4, 테스트 서버) — 경기 고르기 · 상대 소개 · 점수판 · 수호전 보조 기술 · 결과. 규칙은 game/soloArena.js · soloGuard.js, 수치는 game/soloData.js.
   틀은 상점 창(.shop)과 결투 점수판(.rpg-duelbar)을 그대로 쓴다 */
import { useEffect, useRef, useState } from 'react';
import { SOLO_MODES, SOLO_MAPS, SOLO_FOES, SOLO_LEVELS, SOLO_GUARD } from './game/soloData.js';
import { GUARD_MSG, stoneWhy } from './game/soloGuard.js';
import { soloFoeArt, setStonePreview } from './game/soloArt.js';

const mmss = (t) => { const s = Math.max(0, Math.ceil(t)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const EVENT = { k: '상대를 쓰러뜨렸습니다', d: '쓰러졌습니다', z: '거점이 옮겨졌습니다', r: '거점을 탈환했습니다', l: '거점을 빼앗겼습니다', e: '정예를 잡아 3점을 얻었습니다', f: '상대가 정예를 잡아 3점을 얻었습니다', g: '정예 피해가 같아 점수가 없었습니다', a: '수호병 하나가 전사했습니다', b: '군단장을 쓰러뜨렸습니다' };
const RESULT = ['패배', '승리', '무승부', '무효'];
const WHY = (S) => ['', S.rs === 2 ? '같은 순간에 함께 목표 점수에 닿았습니다' : `${S.rs === 1 ? '내가' : '상대가'} 먼저 목표 점수에 닿았습니다`, S.rs === 2 ? '시간이 끝났고 점수가 같습니다' : `시간이 끝났고 ${S.rs === 1 ? '내' : '상대'} 점수가 높습니다`, '수호병 2기가 전사했습니다', '내가 쓰러졌습니다', '수호병을 3기 이상 지켜 냈습니다'][S.why] || '경기가 끝났습니다';
// 경기마다 남는 장면 — 서버가 센 값만 보인다
const RECORD = (S) => { const r = S.rc || {}, n = S.g?.n || {}; return [
  [['격파', r.ko, '번'], ['쓰러짐', r.dn, '번'], ['빈틈 공격', r.br, '번'], ['큰 공격 회피', r.dg, '번']],
  [['점령한 시간', r.hold, '초'], ['탈환', r.tk, '번'], ['격파', r.ko, '번'], ['큰 공격 회피', r.dg, '번']],
  [['일반 처치 점수', r.mob, '점'], ['정예 처치 점수', (r.elite || 0) * 3, '점'], ['상대 격파', r.ko, '번'], ['큰 공격 회피', r.dg, '번']],
  [['남은 수호병', S.sp[0], '기'], ['결계로 막음', n.block, '번'], ['공명석 유인', n.lure, '마리'], ['적 처치', n.kill, '마리']],
][S.md]; };
let last = { md: 0, lv: 1 };                       // 마지막으로 고른 조건 — 창을 다시 열어도 남는다

// 상대 얼굴 — 캐릭터 그림의 윗몸
const Face = ({ i }) => <img className="solo-face" src={soloFoeArt(SOLO_FOES[i], 'turn')} alt="" />;
const Head = ({ title, sub, onClose, right }) => <header className="shop-top"><div className="shop-title"><b id="solo-title">{title}</b><span>{sub}</span></div>{right}{onClose && <button type="button" className="shop-x" aria-label="솔로 아레나 창 닫기" onClick={onClose}>×</button>}</header>;

export function SoloSetup({ act, why, onClose }) {
  const [q, setQ] = useState(last), set = (v) => setQ((o) => (last = { ...o, ...v }));
  return <>
    <div className="rpg-menu-back" onClick={onClose} />
    <section className="shop solo-panel" role="dialog" aria-modal="true" aria-labelledby="solo-title">
      <Head title="솔로 아레나" sub="혼자 하는 짧은 경기 · 테스트 서버" onClose={onClose} />
      <div className="shop-body">
        <h3 className="shop-h">경기 <small>상대와 전장은 시작할 때마다 새로 뽑습니다</small></h3>
        <div className="solo-modes">{SOLO_MODES.map((m, i) => <button type="button" key={m.id} className={q.md === i ? 'on' : ''} aria-pressed={q.md === i} onClick={() => set({ md: i })}><b>{m.name}<i>{m.min}</i></b><small>{m.note}</small><small>{m.win}</small></button>)}</div>
        <h3 className="shop-h">난이도 <small>{SOLO_LEVELS[q.lv].note}</small></h3>
        <div className="solo-row">{SOLO_LEVELS.map((m, i) => <button type="button" key={m.id} className={`shop-btn${q.lv === i ? ' on' : ''}`} aria-pressed={q.lv === i} onClick={() => set({ lv: i })}>{m.name}</button>)}</div>
        <div className="duel-room-foot solo-foot">
          {why && <p className="shop-result no" role="status">{why}</p>}
          <span className="solo-note">참가 비용과 보상이 없습니다. 끝나면 체력과 자리가 그대로 돌아옵니다.</span>
          <button type="button" className="shop-btn main" disabled={!!why} onClick={() => { act('solo', { op: 'start', ...q }); onClose(); }}>경기 시작</button>
        </div>
      </div>
    </section>
  </>;
}

/* 수호전 보조 기술 — 직업 스킬 칸과 따로 둔다. PC 는 ` 와 Tab, 휴대폰은 버튼(공명석은 끌어서 놓는다).
   view() 는 RpgView 가 넘기는 { h 내 영웅, pt 포인터가 가리킨 땅, E 맵과 거리 함수 } */
const TAP = 12, DRAG = 2.4;                        // 이보다 적게 끌면 누른 것으로 본다 · 끈 거리를 땅 거리로 늘리는 배수
function GuardAids({ G, act, view }) {
  const cd = useRef(G), aim = useRef(null), aimStart = useRef(null); useEffect(() => { cd.current = G; });
  useEffect(() => {
    let raf = 0;
    const R = SOLO_GUARD.stone.reach - 4;
    const place = () => {                          // 지금 놓일 자리 — 너무 멀면 닿는 끝까지 당긴다
      const { h, pt, E } = view(), a = aim.current; if (!h || !a) return null;
      let dx, dy; if (a.key) { if (!pt) return null; dx = pt[0] - h.x; dy = pt[1] - h.y; } else if (Math.hypot(a.dx, a.dy) < TAP) { dx = (h.dir || 1) * 130; dy = 0; } else { dx = a.dx * DRAG; dy = a.dy * DRAG; }
      const k = Math.min(1, R / (E.dist(0, 0, dx, dy) || 1)), x = Math.round(h.x + dx * k), y = Math.round(h.y + dy * k); return { x, y, why: stoneWhy(E, h, x, y) };
    };
    const loop = () => { setStonePreview(place()); if (aim.current) raf = requestAnimationFrame(loop); };
    const begin = (a) => { if (aim.current || cd.current.sc > 0) return; aim.current = a; cancelAnimationFrame(raf); loop(); };
    const finish = (put) => { const p = put && place(); aim.current = null; cancelAnimationFrame(raf); setStonePreview(null); if (p) act('solo', { op: 'stone', x: p.x, y: p.y }); };
    const typing = (e) => e.target?.closest?.('input, textarea, [contenteditable]');
    const down = (e) => { if (typing(e) || (e.code !== 'Backquote' && e.code !== 'Tab')) return; e.preventDefault(); e.stopPropagation(); if (e.repeat) return; if (e.code === 'Backquote') act('solo', { op: 'ward' }); else begin({ key: 1 }); };
    const up = (e) => { if (e.code === 'Tab' && aim.current?.key) { e.preventDefault(); finish(true); } };
    const move = (e) => { const a = aim.current; if (a && !a.key && a.id === e.pointerId) { a.dx = e.clientX - a.x; a.dy = e.clientY - a.y; } };
    const drop = (e) => { const a = aim.current; if (a && !a.key && a.id === e.pointerId) finish(e.type === 'pointerup'); };
    const blur = () => finish(false); aimStart.current = begin;
    window.addEventListener('keydown', down, true); window.addEventListener('keyup', up, true); window.addEventListener('pointermove', move); window.addEventListener('pointerup', drop); window.addEventListener('pointercancel', drop); window.addEventListener('blur', blur);
    return () => { cancelAnimationFrame(raf); setStonePreview(null); window.removeEventListener('keydown', down, true); window.removeEventListener('keyup', up, true); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', drop); window.removeEventListener('pointercancel', drop); window.removeEventListener('blur', blur); };
  }, [act, view]);
  const Cd = ({ t }) => (t > 0 ? <em>{Math.ceil(t)}</em> : null);
  return <div className="solo-aids" role="group" aria-label="수호전 보조 기술">
    <button type="button" className={G.wc > 0 ? 'wait' : ''} onPointerDown={(e) => { e.preventDefault(); act('solo', { op: 'ward' }); }}><b>결계</b><kbd>`</kbd><Cd t={G.wc} /></button>
    <button type="button" className={G.sc > 0 ? 'wait' : ''} onPointerDown={(e) => { e.preventDefault(); aimStart.current?.({ id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }); }}><b>공명석</b><kbd>Tab</kbd><Cd t={G.sc} /></button>
  </div>;
}

export function SoloMatch({ S, act, view }) {
  const M = SOLO_MODES[S.md], F = SOLO_FOES[S.fo], map = SOLO_MAPS[S.mp], [me, foe] = S.sp, G = S.g;
  const tag = `${M.name} · ${SOLO_LEVELS[S.lv].name}`, leave = () => act('solo', { op: 'leave' });
  if (S.ph === 0) return <section className="shop solo-panel solo-intro" role="dialog" aria-labelledby="solo-title">
    <Head title={G ? map.name : `${F.who} · ${F.name}`} sub={`${tag} · ${G ? SOLO_GUARD.need + '기 이상 지키기' : map.name}`} right={<span className="rpg-vote-t">{Math.ceil(S.t)}</span>} />
    <div className="shop-body">
      {G ? <ul className="solo-tips"><li><b>수호 결계</b>둘레 수호병이 다음 피해 한 번을 막습니다</li><li><b>공명석</b>가까운 적을 {SOLO_GUARD.stone.t}초 동안 끌어들입니다</li><li><b>군단장</b>마지막 30초에 나타납니다. 쓰러뜨리지 않아도 됩니다</li></ul>
        : <div className="solo-vs"><Face i={S.fo} /><span><b>{F.note}</b><small>궁극기 · {F.skills.ult.name}</small><small>약점 · {F.weak}</small></span></div>}
      <p className="solo-note">{M.win}.</p>
    </div>
  </section>;
  if (S.ph !== 3) return <>
    <div className={`rpg-duelbar solo-bar${G ? ' guard' : ''}`} role="status">
      {G ? <span className="solo-score"><small>수호병</small><b>{me}</b><i>/</i><b>4</b></span> : <span className="solo-score"><small>나</small><b>{me}</b><i>:</i><b className="foe">{foe}</b><small>{F.who}</small></span>}
      <span className="rpg-duelbar-t">{mmss(S.ph === 1 ? M.time : S.t)}</span>
      {G ? <span className="solo-allies" aria-label="수호병 체력">{G.al.map((a) => <i key={a.i} className={a.w ? 'w' : ''}><u style={{ width: `${a.hp}%` }} /></i>)}</span>
        : <span className="solo-sub">{S.ft > 0 ? `상대 복귀 ${Math.ceil(S.ft)}초` : S.md === 1 ? (S.zw ? '곧 거점이 옮겨집니다' : ['거점이 비어 있습니다', '내가 점령 중', '상대가 점령 중', '겨루는 중'][S.zs]) : `목표 ${M.goal}점`}</span>}
      <button type="button" className="btn-ghost" onClick={leave}>나가기</button>
    </div>
    {S.ph === 1 && <div className="rpg-duel-count" key={Math.ceil(S.t)}>{Math.max(1, Math.ceil(S.t))}</div>}
    {S.down > 0 && !G && <div className="solo-down">{Math.ceil(S.down)}초 뒤 돌아옵니다</div>}
    {G?.ms > 0 && <div className="solo-down alert" role="alert">{GUARD_MSG[G.ms]}</div>}
    {G && S.ph === 2 && <GuardAids G={G} act={act} view={view} />}
  </>;
  return <section className="shop solo-panel solo-result" role="dialog" aria-labelledby="solo-title">
    <Head title={RESULT[S.rs] || '무효'} sub={`${tag} · ${map.name}${G ? '' : ` · ${F.who}`}`} />
    <div className="shop-body">
      <div className="solo-final">{G ? <span><small>남은 수호병</small><b>{me}</b></span> : <><span><small>나</small><b>{me}</b></span><i>:</i><span><small>{F.who}</small><b>{foe}</b></span></>}</div>
      <p className="solo-note">{WHY(S)}.</p>
      <dl className="solo-rec">{RECORD(S).map(([k, v, u]) => <div key={k}><dt>{k}</dt><dd>{v || 0}<small>{u}</small></dd></div>)}</dl>
      {S.ev.length > 0 && <ul className="solo-ev">{S.ev.map(([t, k], i) => <li key={i}><span>{mmss(t)}</span>{EVENT[k]}</li>)}</ul>}
      <div className="solo-end"><button type="button" className="shop-btn" onClick={() => act('solo', { op: 'again' })}>재경기</button><button type="button" className="shop-btn" onClick={leave}>나가기</button></div>
      <p className="solo-note">재경기는 같은 경기와 난이도로 시작하고 {G ? '적 배치를' : '상대와 전장을'} 새로 뽑습니다.</p>
    </div>
  </section>;
}
