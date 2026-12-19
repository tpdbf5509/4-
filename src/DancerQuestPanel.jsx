import { useEffect, useRef, useState } from 'react';
import { dqSpotById, dqSpotIndex, dqView, dqOtherHidden } from './game/dancerQuest.js';
import { DQ_LINES as L, FD } from './game/dancerQuestData.js';
import { hiddenName } from './game/hiddenUnique.js';
import TalkFace, { talkFace } from './TalkFace.jsx';

/* 무희 010 · 011 획득 루트 조사 창 — 다른 획득 루트와 같은 마을 대화 틀(.shop.village-panel).
   자리마다 입력을 서버에 보낸다(onAct → 입력 kind "dq"). 결과는 영웅 줄 77(dqView R = [자리 차례, 결과, 번호, 덧붙인 수]).
   계약은 「계약한다」를 눌러야만 서버가 유일 자리를 묻는다. 창을 닫거나 Esc 는 아무것도 보내지 않는다(계약하지 않음). */
const split = (l) => { const i = l.indexOf('|'); return i >= 0 && i < 14 ? [l.slice(0, i), l.slice(i + 1)] : ['', l]; };

export default function DancerQuestPanel({ spotId, getHero, onAct, onClose }) {
  const s = dqSpotById(spotId);
  const k = s.act.k, si = dqSpotIndex(spotId), fd = s.act.job === FD;
  const box = useRef(null);
  const [lines, setLines] = useState([]);
  const [at, setAt] = useState(0);
  const [mode, setMode] = useState('read');            // read · input · wait
  const [after, setAfter] = useState(null);
  const waitN = useRef(-1), pend = useRef(null), did = useRef(false);
  const view = () => dqView(getHero());
  const read = (ls, next) => { setLines(ls); setAt(0); setMode(ls.length ? 'read' : next ? 'input' : 'read'); setAfter(() => next || null); if (!ls.length && !next) onClose(); };
  const send = (val, then) => { waitN.current = (view()?.R?.[2] ?? -1); setMode('wait'); pend.current = then || null; onAct(spotId, val); };

  // 진입 의식 — 덧붙인 수(dancerQuest.js gateAct): 0 그냥 봄 · 2+n*16 지핌 · 3 붉은 원 / 서리 · 6 이어 가기 · 9 끝남
  const gateRes = (c, x) => {
    if (c !== 1) return read(L.fail);
    if (x === 9) return read(L.done);
    if (x === 6) return read(L.again);
    if ((x & 15) === 2) { const n = x >> 4; return read(n === 1 ? [...L.fdStill, ...L.fdStoke(n)] : L.fdStoke(n)); }
    if (x === 3) return read(fd ? L.fdRing : L.frStill);
    read(fd ? L.fdLook : L.frLook);
  };
  // 계약 — 1·0 아직 · 1·1 불이 붙음 · 1·2 거절 · 1·3 계약 · 1·8 다른 히든 직업 확인 · 4 이미 다른 사람 · 5 계정 없음 · 6 이미 함 · 7 장부 오류
  const npcRes = (c, x) => {
    if (c === 6) return read(fd ? L.fdDone : L.frDone);
    if (c === 4) return read(fd ? L.fdTaken : L.frTaken);
    if (c === 5) return read(L.noAcct);
    if (c !== 1) return read(L.fail);
    if (x === 0) return read(fd ? L.fdNpcCold : L.frNpcCold);
    if (x === 1) return read(fd ? L.fdLit : L.frLit, 'contract');
    if (x === 2) return read(fd ? L.fdNo : L.frNo);
    if (x === 3) return read(fd ? L.fdYes : L.frYes);
    if (x === 8) { setMode('input'); setAfter(() => 'swap'); return; }
    read(L.fail);
  };

  useEffect(() => {
    if (did.current) return; did.current = true;
    if (k === 'ask' || k === 'read') { onAct(spotId); return read(L[s.id]); }
    if (k === 'door') { onAct(spotId); return onClose(); }
    if (k === 'gate') return send(undefined, gateRes);
    if (k === 'npc') return send(undefined, npcRes);
    onClose();
  }, []);

  // 서버 결과를 기다린다
  useEffect(() => {
    if (mode !== 'wait') return;
    const R = view()?.R;
    if (!R || R[2] === waitN.current || R[0] !== si) return;
    const f = pend.current; pend.current = null;
    if (f) f(R[1], R[3]); else read([]);
  });
  useEffect(() => { box.current?.focus(); }, [mode, at]);

  const next = () => {
    if (mode !== 'read') return;
    if (at + 1 < lines.length) return setAt(at + 1);
    if (after) { setMode('input'); return; }
    onClose();
  };
  const line = lines[at] ? split(lines[at]) : null;
  const input = mode === 'input' ? after : null;
  const who = mode === 'read' && line ? line[0] : '';
  const face = talkFace(who, s.name);
  const other = input === 'swap' ? dqOtherHidden(getHero(), s.act.job) : '';

  return <>
    <div className="rpg-menu-back" onClick={onClose}/>
    <section className="shop village-panel eq-panel nq-panel dq-panel talk" role="dialog" aria-modal="true" aria-labelledby="dq-dialog-title" ref={box} tabIndex={-1}
      onKeyDown={(e) => { if (e.key === 'Escape') onClose(); else if ((e.key === 'Enter' || e.key === ' ') && mode === 'read') { e.preventDefault(); next(); } }}>
      <TalkFace face={face}/>
      <header className="shop-top">
        <div className="shop-title"><b id="dq-dialog-title">{who || s.name}</b><span>조사</span></div>
        <button type="button" className="shop-x" aria-label="창 닫기" onClick={onClose}>×</button>
      </header>
      {mode === 'read' && line && (
        <button type="button" className={`village-dialogue-line${line[0] ? '' : ' nar'}`} onClick={next} aria-label="대사 넘기기">
          {line[0] && <b className="eq-who">{line[0]}</b>}{line[1]}<span className="village-dialogue-cue" aria-hidden="true">▾</span>
        </button>
      )}
      {mode === 'wait' && <div className="village-dialogue-line nar" aria-live="polite">…</div>}
      {input === 'contract' && <div className="eq-contract" role="group" aria-label="계약">
        <b>{fd ? L.fdAsk : L.frAsk}</b>
        <p className="eq-note">{L.askNote}</p>
        <div className="eq-row"><button type="button" className="shop-btn main" onClick={() => send('yes', npcRes)}>{L.yes}</button>
          <button type="button" className="shop-btn" onClick={() => send('no', npcRes)}>{L.no}</button></div>
      </div>}
      {input === 'swap' && <div className="eq-contract" role="group" aria-label="계약 확인">
        <b>{L.swapNote(hiddenName(other))}</b>
        <div className="eq-row"><button type="button" className="shop-btn main" onClick={() => send('swap', npcRes)}>{L.swapYes}</button>
          <button type="button" className="shop-btn" onClick={() => send('no', npcRes)}>{L.no}</button></div>
      </div>}
    </section>
  </>;
}
