import { useEffect, useRef, useState } from 'react';
import { rtSpotById, rtView, rtWhy, rtOtherHidden, rtNow, rtSkills, rtSpots } from './game/rtQuest.js';
import { RT_BOARDS, RT_HEIRS, RT_ROUTES, RT_SHARD, RT_TEXT as TX, rtMapOf } from './game/rtData.js';
import { danger, patrolAt, rtMoves, rtBoardStart, at as cellAt } from './game/rtBoard.js';
import { CK_SLOTS, CK_SKILLS } from './game/checkmaterData.js';
import { WK_SLOTS, WK_SKILLS } from './game/wukongData.js';
import { BD_SLOTS, BD_SKILLS } from './game/blackdragonData.js';
import { hiddenName } from './game/hiddenUnique.js';
import TalkFace, { talkFace } from './TalkFace.jsx';

/* 히든 직업 012 · 013 · 014 획득 루트 창(12월 31일) — 조사 · 대사 · 고르기 · 체스판 · 계승. 다른 획득 루트와 같은 마을 대화 틀(.shop.village-panel).
   입력은 종류 "rt" 로 보내고, 결과는 영웅 줄 83(rtView R = [번호, 코드, 덧붙인 수])으로 받는다.
   spotId 가 "scene" 이면 막 끝낸 시험의 뒷이야기를 보여 주고 닫을 때 ack 를 보낸다. 계승은 「받아들인다」를 눌러야만 서버가 유일 자리를 묻는다. */
const split = (l) => { const i = l.indexOf('|'); return i >= 0 && i < 14 ? [l.slice(0, i), l.slice(i + 1)] : ['', l]; };

/* ── 체스판 ── 칸을 눌러 기물을 고르고 갈 칸을 누른다. 붉은 칸은 상대가 다음 턴에 노리는 칸 */
const PC = '/assets/game/rpg/effects/hidden-jobs/checkmater/pc_', ORDER = 'pnbrqk';
const Piece = ({ ch }) => {
  const low = ch.toLowerCase(), ally = ch === 'A', aim = ch === 'x', i = ally ? 0 : aim ? 3 : ORDER.indexOf(low);
  return i < 0 ? null : <i className={`rt-piece${ally ? ' ally' : ''}`} style={{ backgroundImage: `url(${PC}${aim || ch === low ? 'b' : 'w'}.webp)`, backgroundPositionX: `${i * 20}%` }}/>;
};
const NAME = { p: '폰', n: '나이트', b: '비숍', r: '룩', q: '퀸', k: '킹' };
function Board({ B, S, note, onPlay }) {
  const [sel, setSel] = useState(-1);
  const pat = patrolAt(B, S.t), D = B.mode === 'solo' && (B.patrol || B.bait) ? danger(B, S.c, S.t + (B.patrol ? 1 : 0)) : new Set();
  const can = sel >= 0 && ['solo', 'mate'].includes(B.mode) ? new Set(rtMoves(B, S, sel)) : new Set();
  const goal = new Map((B.goals || []).map(([x, y], i) => [cellAt(B, x, y), i]));
  const mine = (ch) => ch >= 'A' && ch <= 'Z';
  const click = (i) => {
    if (B.mode === 'place') return onPlay({ op: 'mv', a: -1, b: i });
    if (mine(S.c[i]) && i !== sel) return setSel(i);
    if (sel < 0 || i === sel) return setSel(-1);
    onPlay({ op: 'mv', a: sel, b: i }); setSel(-1);
  };
  return <div className="rt-board-wrap">
    <div className="rt-board" role="group" aria-label={B.name} style={{ gridTemplateColumns: `repeat(${B.w}, 1fr)`, aspectRatio: `${B.w} / ${B.h}`, maxWidth: `${B.w * 48}px` }}>
      {[...S.c].map((ch, i) => {
        const x = i % B.w, y = Math.floor(i / B.w), p = pat.find((q) => q.i === i), g = goal.get(i), done = g != null && (B.mode === 'solo' ? S.g & (1 << g) : 0);
        const cls = ['rt-cell', (x + y) % 2 ? 'dark' : '', ch === '#' ? 'wall' : '', D.has(i) && ch !== '#' ? 'hot' : '', i === sel ? 'sel' : '', can.has(i) ? 'can' : '', g != null ? 'goal' : '', done ? 'done' : ''].filter(Boolean).join(' ');
        const what = ch === '#' ? '막힌 칸' : p ? `순찰하는 ${NAME[p.k]}` : ch === '.' ? '빈칸' : ch === 'A' ? '아군' : ch === 'x' ? '공성대' : `${mine(ch) ? '내' : '상대'} ${NAME[ch.toLowerCase()]}`;
        return <button key={i} type="button" className={cls} disabled={ch === '#'} onClick={() => click(i)} aria-label={`${'abcdefgh'[x]}${B.h - y} ${what}${D.has(i) ? ' 위험' : ''}`}>
          {g != null && <em>{B.order ? g + 1 : B.mode === 'place' ? '종' : '●'}</em>}
          {p ? <Piece ch={p.k}/> : ch !== '.' && ch !== '#' && <Piece ch={ch}/>}
        </button>;
      })}
    </div>
    <p className="eq-note">{B.note}</p>
    {note && <p className="eq-note rt-warn" role="status">{note}</p>}
    <div className="eq-row">
      {B.off && <button type="button" className="shop-btn main" disabled={sel < 0} onClick={() => { onPlay({ op: 'mv', a: sel, b: -1 }); setSel(-1); }}>판 밖으로 옮긴다</button>}
      <button type="button" className="shop-btn" onClick={() => { onPlay({ op: 'undo' }); setSel(-1); }}>직전 수 취소</button>
      <button type="button" className="shop-btn" onClick={() => { onPlay({ op: 'reset' }); setSel(-1); }}>처음부터</button>
    </div>
  </div>;
}

export default function RouteQuestPanel({ spotId, getHero, onAct, onAck, onClose }) {
  const [s] = useState(() => (spotId === 'scene' ? null : rtSpotById(getHero(), spotId)));   // 자리는 연 순간의 것 — 시험이 끝나 자리가 사라져도 대사를 마저 읽는다
  const [end] = useState(() => { if (s) return null; const h = getHero(), v = rtView(h), m = rtMapOf(h?.map), T = m && v && v.sc >= 0 ? RT_ROUTES[m.route].trials[v.sc] : null; return T ? { name: T.name || m.name, lines: T.end || [] } : null; });
  const box = useRef(null), did = useRef(false), wait = useRef(null);
  const [lines, setLines] = useState([]);
  const [at, setAt] = useState(0);
  const [mode, setMode] = useState('read');            // read 대사 · wait 답 기다림 · board · choice · heir · swap
  const [after, setAfter] = useState('');
  const [note, setNote] = useState('');
  const T = s?.T, B = s?.board ? RT_BOARDS[s.board] : null, H = s?.k === 'heir' ? RT_HEIRS[s.route] : null, V = rtView(getHero());
  const close = () => { if (!s) onAck(); onClose(); };
  const read = (ls, next = '') => { if (!ls || !ls.length) { if (next) setMode(next); else close(); return; } setLines(ls); setAt(0); setAfter(next); setMode('read'); };
  const send = (v, then) => { wait.current = { n: V?.R?.[0] ?? -1, then }; setMode((m) => (m === 'board' ? m : 'wait')); onAct(s.id, v); };

  const onGate = (c, x) => { if (c === 6) return read(TX.done); if (x === 6 || x === 2) return onClose(); read(s.lines, 'go'); };
  const onBoard = (c, x) => {
    if (c === 6) return read(TX.done);
    if (c === 1 && x === 6) return onClose();
    if (c === 1 && x === 1) return s.clue ? read(s.lines, 'go') : onClose();
    setNote(c === 2 ? rtWhy(x) : ''); setMode('board');
  };
  const onChoice = (c, x) => { if (c === 1 && x === 1) return onClose(); if (c === 2) return read(T.bad[x] ? [T.bad[x]] : T.bad.slice(0, 1), 'choice'); setMode('choice'); };
  const onHeir = (c, x) => {
    if (c === 6) return read(TX.done); if (c === 4) return read(H.taken); if (c === 5) return read(TX.noAcct); if (c !== 1) return read(TX.fail);
    if (x === 1) return read(H.talk, 'heir'); if (x === 2) return read(H.no); if (x === 3) return read(H.yes); if (x === 8) return setMode('swap');
    read(TX.fail);
  };

  useEffect(() => {
    if (did.current) return; did.current = true;
    if (!s) return read(end ? end.lines : []);
    if (s.k === 'clue' || s.k === 'say') { onAct(s.id); return read(s.lines); }
    if (s.k === 'gate') return send(undefined, onGate);
    if (s.k === 'board') return send(undefined, onBoard);
    if (s.k === 'choice') return setMode('choice');
    if (s.k === 'heir') return send(undefined, onHeir);
    onAct(s.id); onClose();
  }, []);
  // 서버 결과를 기다린다
  useEffect(() => { const q = wait.current, R = rtView(getHero())?.R; if (!q || !R || R[0] === q.n) return; wait.current = null; q.then(R[1], R[2]); });
  useEffect(() => { if (mode === 'go') { onAct(s.id, 'go'); onClose(); } }, [mode]);
  useEffect(() => { box.current?.focus(); }, [mode === 'board' ? 0 : at, mode]);

  const next = () => { if (mode !== 'read') return; if (at + 1 < lines.length) setAt(at + 1); else if (after) setMode(after); else close(); };
  const line = lines[at] && mode === 'read' ? split(lines[at]) : null, name = s ? s.name : end?.name || '';
  const who = line ? line[0] : '', bs = B && (V?.b || rtBoardStart(B));
  if (!s && !end) return null;
  return <>
    <div className="rpg-menu-back" onClick={close}/>
    <section className={`shop village-panel eq-panel nq-panel rt-panel${mode === 'board' ? ' rt-wide' : ' talk'}`} role="dialog" aria-modal="true" aria-labelledby="rt-dialog-title" ref={box} tabIndex={-1}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } else if ((e.key === 'Enter' || e.key === ' ') && mode === 'read') { e.preventDefault(); next(); } }}>
      {mode !== 'board' && <TalkFace face={talkFace(who, name)}/>}
      <header className="shop-top">
        <div className="shop-title"><b id="rt-dialog-title">{mode === 'board' ? B.name : who || name}</b><span>{mode === 'board' ? '퍼즐' : '조사'}</span></div>
        <button type="button" className="shop-x" aria-label="창 닫기" onClick={close}>×</button>
      </header>
      {line && <button type="button" className={`village-dialogue-line${line[0] ? '' : ' nar'}`} onClick={next} aria-label="대사 넘기기">
        {line[0] && <b className="eq-who">{line[0]}</b>}{line[1]}<span className="village-dialogue-cue" aria-hidden="true">▾</span>
      </button>}
      {mode === 'wait' && <div className="village-dialogue-line nar" aria-live="polite">…</div>}
      {mode === 'board' && <Board B={B} S={bs} note={note} onPlay={(v) => send(v, onBoard)}/>}
      {mode === 'choice' && <div className="eq-contract" role="group" aria-label="고르기">
        <b>{T.q}</b>
        <div className="rt-opts">{T.opts.map((o, i) => <button key={o} type="button" className="shop-btn" onClick={() => send(i, onChoice)}>{o}</button>)}</div>
      </div>}
      {mode === 'heir' && <div className="eq-contract" role="group" aria-label="계승">
        <b>{H.ask}</b>
        <p className="eq-note">{TX.askNote}</p>
        <div className="eq-row"><button type="button" className="shop-btn main" onClick={() => send('yes', onHeir)}>{TX.yes}</button>
          <button type="button" className="shop-btn" onClick={() => send('no', onHeir)}>{TX.no}</button></div>
      </div>}
      {mode === 'swap' && <div className="eq-contract" role="group" aria-label="계승 확인">
        <b>{TX.swapNote(hiddenName(rtOtherHidden(getHero(), RT_ROUTES[s.route].job)))}</b>
        <div className="eq-row"><button type="button" className="shop-btn main" onClick={() => send('swap', onHeir)}>{TX.swapYes}</button>
          <button type="button" className="shop-btn" onClick={() => send('no', onHeir)}>{TX.no}</button></div>
      </div>}
    </section>
  </>;
}

/* ── 전용 맵 안내 — 할 일 · 진행 · 빌린 기술과 키 · 단서 ── */
const JOBS = { ck: [CK_SLOTS, CK_SKILLS], wk: [WK_SLOTS, WK_SKILLS], bd: [BD_SLOTS, BD_SKILLS] };
const full = (a, need) => a.v.filter((q) => q >= need).length;
function progress(h, T, a, skill) {                      // [글, 막대 0~1]
  const s = Math.ceil(a.k), n = `${a.n}/${T.n || T.hits}`;
  switch (T.k) {
    case 'collect': return [`${rtSpots(h).filter((q) => q.seen).length}/${T.items.length}`];
    case 'seq': return [`${a.n}/${T.order.length}`];
    case 'pose': return [`봉인 ${full(a, 1)}/${T.seals.length}`];
    case 'target': return T.once ? [`한 번에 꿰뚫은 표적 ${a.k}/${T.once}`] : [`${a.v.reduce((x, q) => x + q, 0)}/${T.at.length * (T.hits || 1)}${T.within && a.k > 0 ? ` · 남은 시간 ${s}초` : ''}`];
    case 'fight': return [`무리 ${Math.min(a.n + 1, T.waves.length)}/${T.waves.length}`];
    case 'defend': return [`공격 ${Math.min(a.n + 1, T.rounds.length)}/${T.rounds.length} · 내구 ${a.v.join(' · ')}`];
    case 'follow': return [`${a.n}/${T.groups.length}`];
    case 'path': return [`갈림길 ${a.n}/${T.forks}`];
    case 'cross': return [`맞은 포격 ${a.k}/${T.hits}`];
    case 'lure': return [`북쪽 ${Math.ceil(a.v[0] || 0)}초 · 남쪽 ${Math.ceil(a.v[1] || 0)}초`];
    case 'flee': return [`쓰러뜨린 차사 ${a.n}/${T.foes.length}`];
    case 'guard': case 'cue': case 'dodge': return [n];
    case 'clones': return [`찾은 본체 ${n}`];
    case 'break': return [`${s}초 뒤 봉이 떨어진다`, a.x];
    case 'survive': return [`${s}초`, 1 - a.k / T.sec];
    case 'combo': return [`${n}${a.v.length ? ` · 이어진 기술 ${a.v.map((i) => skill(T.sk[i])).join(' · ')}` : ''}`];
    case 'scale': return [`비늘 ${n}`];
    case 'boss': return T.shield ? [`방패 ${a.k}/${T.shield}${a.k >= T.shield ? ` · ${skill('mate')}로 끝낸다` : a.x > 0 ? ' · 체크 — 서로 다른 기술 둘' : ''}`]
      : T.open ? [a.x > 0 ? '지금 — 목 아래가 드러났다' : '피하면 목 아래가 드러난다'] : T.stance ? [a.x >= 0 ? `읽힌 기술 ${skill(T.sk[a.x])}` : '같은 기술을 거푸 쓰면 읽힌다']
      : T.shard ? [`파편 — 빈손 ${a.n}번 · ${RT_SHARD.sure}번이면 다음은 확정`] : [];
    default: return [];
  }
}
export function RouteQuestHud({ h, keyOf, onHint }) {
  const m = rtMapOf(h?.map); if (!m) return null;
  const T = rtNow(h), v = rtView(h), a = v?.a && T && v.a.id === T.id ? v.a : null, [slots, info] = JOBS[m.route], nx = RT_ROUTES[m.route].maps[m.act + 1];
  const skill = (k) => info[k]?.name || k, [text, bar] = T && a ? progress(h, T, a, skill) : [];
  const sk = (rtSkills(h) || []).filter((k) => info[k]);
  return <div className="eq-hud nq-hud lq-hud rt-hud" role="status" aria-live="polite">
    <b>{m.act + 1}. {m.name}</b>
    <span>{T ? T.goal : nx ? `길이 열렸다. 「${nx.name}」 쪽으로 간다` : `${RT_HEIRS[m.route].name}에게 말을 건다`}</span>
    {T?.note && <span className="rt-dim">{T.note}</span>}
    {text && <span className="rt-num">{text}</span>}
    {bar != null && <span className="eq-meter nq-bar"><i style={{ width: `${Math.max(0, Math.min(1, bar)) * 100}%` }}/></span>}
    {T && sk.length > 0 && <span className="rt-skills">{sk.map((k) => { const key = keyOf(slots.find((q) => q.s === k)?.act); return <span key={k} title={skill(k)}>{key && <kbd>{key}</kbd>}{(sk.length < 6 || !key) && skill(k)}</span>;   /* 여섯 개부터는 키만 — 싸움터를 가리지 않게 */ })}</span>}
    {T && a?.tk > 0 && <span className="rt-dim">{TX.taken}</span>}
    {T && (v?.hint ? <span className="rt-hint">{T.hint}</span> : <button type="button" className="btn-ghost" onClick={onHint}>단서 보기</button>)}
  </div>;
}
