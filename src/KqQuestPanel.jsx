import { useEffect, useRef, useState } from 'react';
import { kqSpotById, kqSpotIndex, kqHas, kqView } from './game/kqQuest.js';
import { KQ_LINES as L, KQ_PILLARS } from './game/kqQuestData.js';
import { KQ_FACE, kqCueLine, kqCueEnd } from './game/kqQuestArt.js';
import { hiddenTakenMsg } from './game/hiddenUnique.js';
import TalkFace, { talkFace } from './TalkFace.jsx';

/* Kitsune 009 획득 루트 「꺼진 청월의 아홉 번째 문」 조사 창 — 다른 획득 루트와 같은 마을 대화 틀(.shop.village-panel).
   대사를 보여 주고 자리마다 입력(석등 의식 · 실 풀기 · 제단 · 계승)을 서버에 보낸다(onAct → 입력 kind "kq").
   결과는 영웅 줄 75(kqView R = [자리 차례, 결과, 번호, 덧붙인 수]). 1 됨 · 2 틀림 · 3 잠김 · 4 이미 다른 사람 · 5 서버 계정 없음 · 6 이미 함 · 7 장부 오류.
   spotId "ghost"(다리 위 청하의 잔영) · "won"(제단 승리)은 자리가 아니라 장면 — 다 읽고 닫으면 서버에 알린다(onClose). */
const split = (l) => { const i = l.indexOf('|'); return i >= 0 && i < 14 ? [l.slice(0, i), l.slice(i + 1)] : ['', l]; };
const SCENE = { ghost: ['여우불 다리', L.bridgeGhost], won: ['청월의 제단', L.won] };

export default function KqQuestPanel({ spotId, getHero, onAct, onClose }) {
  const scene = SCENE[spotId];
  const s = scene ? { id: spotId, name: scene[0], act: { k: spotId } } : kqSpotById(spotId);
  const k = s.act.k, si = scene ? -1 : kqSpotIndex(spotId);
  const box = useRef(null);
  const [lines, setLines] = useState([]);
  const [at, setAt] = useState(0);
  const [mode, setMode] = useState('read');            // read · input · wait
  const [after, setAfter] = useState(null);
  const [note, setNote] = useState('');
  const waitN = useRef(-1), pend = useRef(null), did = useRef(false);
  const has = (n) => kqHas(getHero(), n);
  const view = () => kqView(getHero());
  const read = (ls, next) => { setNote(''); setLines(ls); setAt(0); setMode(ls.length ? 'read' : next ? 'input' : 'read'); setAfter(() => next || null); if (!ls.length && !next) onClose(); };
  const send = (val, then) => { waitN.current = (view()?.R?.[2] ?? -1); setMode('wait'); pend.current = then || null; onAct(spotId, val); };
  const FAIL = { 4: [`|${hiddenTakenMsg('kitsune')}`], 5: [L.noAcct], 7: [L.fail] };

  // 석등 — 결과 덧붙인 수(kqQuest.js rite): 0 앞 · 1 등 뒤 · 2 아직 · 3 깜빡 · 4 첫 예 · 5 열림 · 6 돌아섬 · 7 보유자
  const riteRes = (c, x) => {
    if (c !== 1) return read(FAIL[c] || [L.fail]);
    if (x === 0) return read(L.stone);
    if (x === 1) return read(L.back);
    if (x === 2) return read(L.waitMore);
    if (x === 3) return read(L.ready, 'rite');
    if (x === 4) return read(L.bow1, 'rite');
    if (x === 5) return read(L.bow2);
    if (x === 6) return read(L.leave);
    read(L.stoneTaken);
  };

  useEffect(() => {
    if (did.current) return; did.current = true;
    if (scene) return read(scene[1]);
    if (k === 'ask') { onAct(spotId); return read(L[s.id]); }
    if (k === 'rite') { if (has('open')) return read(L.opened); return send(undefined, riteRes); }
    if (k === 'door') {
      if (s.act.need && !s.act.need.every(has)) return read(L.doorShut);
      onAct(spotId); return onClose();
    }
    if (k === 'pillar') { if (has('thread')) return onClose(); return read(L.pillarLook(KQ_PILLARS[s.act.i].n), 'pillar'); }
    if (k === 'half') { onAct(spotId); return read(L.half); }
    if (k === 'page') {
      const i = s.act.i;
      if (i > 0 && !has(`p${i}`)) return read(L.pageNeed);
      if (!has(`p${i + 1}`)) onAct(spotId);
      return read(L.pages[i]);
    }
    if (k === 'altar') return read(L.altar, 'altar');
    if (k === 'chungha') {
      if (has('claim')) return read(L.done);
      if (has('join')) return read(L.joinAgain, 'contract');
      return send(undefined, (c) => (c === 1 ? read([...L.chungha, ...L.join], 'contract') : c === 6 ? read(L.done) : read(L.chunghaNeed)));
    }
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
  // 지금 보이는 대사에 맞춰 내실에서 부적 · 꼬리 불빛이 움직인다(그림만 — kqQuestArt.js)
  useEffect(() => { if (mode === 'read' && lines[at]) kqCueLine(lines[at]); }, [mode, lines, at]);
  useEffect(() => () => kqCueEnd(), []);

  const next = () => {
    if (mode !== 'read') return;
    if (at + 1 < lines.length) return setAt(at + 1);
    if (after) { setNote(''); setMode('input'); return; }
    onClose();
  };
  const line = lines[at] ? split(lines[at]) : null;
  const input = mode === 'input' ? after : null;
  const who = mode === 'read' && line ? line[0] : '';
  const face = who === '청하' && has('join') ? KQ_FACE(true) : talkFace(who, k === 'chungha' ? '청하' : s.name);
  const choice = (items) => <div className="story-picks" role="group" aria-label={s.name}>
    {items.map(([t, fn]) => <button type="button" key={t} className="story-pick" onClick={fn}>{t}</button>)}
  </div>;
  const untie = () => send('untie', (c, x) => {
    if (c === 1 && x >= KQ_PILLARS.length) return read(L.threadDone);
    if (c === 1) return read([`|${L.pillarOk}. 남은 매듭 ${KQ_PILLARS.length - x}개.`]);
    if (c === 2) return read([`|${L.pillarBad}.`]);
    if (c === 6) return read(['|이 실은 이미 풀었다.']);
    read([L.fail]);
  });
  const trial = () => send(undefined, (c) => (c === 1 || c === 6 ? onClose() : c === 4 ? read(L.altarTaken) : read([L.fail])));
  const contract = (yes) => send(yes ? 'yes' : 'no', (c, x) => {
    if (c === 1 && x === 3) return read(L.claim);
    if (c === 1 && x === 2) return read(L.laterLine);
    if (c === 6) return read(L.done);
    read(FAIL[c] || [L.fail]);
  });

  return <>
    <div className="rpg-menu-back" onClick={onClose}/>
    <section className="shop village-panel eq-panel nq-panel kq-panel talk" role="dialog" aria-modal="true" aria-labelledby="kq-dialog-title" ref={box} tabIndex={-1}
      onKeyDown={(e) => { if (e.key === 'Escape') onClose(); else if ((e.key === 'Enter' || e.key === ' ') && mode === 'read') { e.preventDefault(); next(); } }}>
      <TalkFace face={face}/>
      <header className="shop-top">
        <div className="shop-title"><b id="kq-dialog-title">{who || s.name}</b><span>조사</span></div>
        <button type="button" className="shop-x" aria-label="창 닫기" onClick={onClose}>×</button>
      </header>
      {mode === 'read' && line && (
        <button type="button" className={`village-dialogue-line${line[0] ? '' : ' nar'}`} onClick={next} aria-label="대사 넘기기">
          {line[0] && <b className="eq-who">{line[0]}</b>}{line[1]}<span className="village-dialogue-cue" aria-hidden="true">▾</span>
        </button>
      )}
      {mode === 'wait' && <div className="village-dialogue-line nar" aria-live="polite">…</div>}
      {input === 'rite' && choice([['예를 갖춘다', () => send('bow', riteRes)], ['돌아선다', () => send('leave', riteRes)]])}
      {input === 'pillar' && choice([['실을 푼다', untie], ['그만둔다', onClose]])}
      {input === 'altar' && choice([['시험을 받는다', trial], ['아직은', onClose]])}
      {input === 'contract' && <div className="eq-contract" role="group" aria-label="계승">
        <b>{L.ask}</b>
        <div className="eq-row"><button type="button" className="shop-btn main" onClick={() => contract(true)}>{L.yes}</button>
          <button type="button" className="shop-btn" onClick={() => contract(false)}>{L.no}</button></div>
      </div>}
      {note && <p className="eq-note">{note}</p>}
    </section>
  </>;
}
