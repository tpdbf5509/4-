import { useEffect, useRef, useState } from 'react';
import { wmqSpotById, wmqSpotIndex, wmqHas, wmqView, wmqThird, lessonPair } from './game/wmQuest.js';
import { WMQ_LINES as L, WMQ_WEAPONS, WMQ_WNAME, WMQ_FIGHT, WMQ_SPOTS, WMQ_LESSON, WMQ_LESSON_PAIR, WMQ_MOVES } from './game/wmQuestData.js';
import { hiddenTakenMsg } from './game/hiddenUnique.js';
import TalkFace, { talkFace } from './TalkFace.jsx';
import { wmqCueLine, wmqCue, warmWmqScene } from './game/wmQuestScene.js';
import { WA_LINES, WA_TRIALS } from './game/wmAwakenData.js';   // 전설 무기 각성 시험(12월 13일)
import { waCandidates } from './game/wmAwaken.js';
import { weaponName } from './game/shop.js';   // 훈련장 수호자 장면 연출 — 보이는 대사를 알려 준다

/* Weapon Master 008 획득 루트 「산에 남은 검」 조사 창 — 다른 획득 루트와 같은 마을 대화 틀(.shop.village-panel).
   대사를 보여 주고 자리마다 입력(무기 고르기 · 철문 조작 · 계승)을 서버에 보낸다(onAct → 입력 kind "wmq").
   결과는 영웅 줄 72(wmqView R = [자리 차례, 결과, 번호, 덧붙인 수]). 1 됨 · 2 틀림 · 3 잠김 · 4 이미 다른 사람 · 5 서버 계정 없음 · 6 이미 함 · 7 장부 오류.
   spotId "amb" 는 훈련장 습격 장면(자리가 아니라 장면 — 다 읽고 닫으면 서버가 구한 것으로 저장한다). "bye" 는 계승 뒤 배웅 장면(닫으면 숲으로).
   12월 12일 v7: 오두막 · 함께 걷는 산길 · 그림자 흔적 · 키 눈금 · 옛이야기 · 대련 세 판 · 고른 말 · 배웅. */
let REC = [];   // 대련 마지막 판에 고른 두 자루 — 계승 고르기에 추천으로 띄운다. shortcut: 새로 고치면 사라진다(추천일 뿐이라 저장하지 않음)
const split = (l) => { const i = l.indexOf('|'); return i >= 0 && i < 14 ? [l.slice(0, i), l.slice(i + 1)] : ['', l]; };
const FAIL = { 4: [`|${hiddenTakenMsg('weaponmaster')}`], 5: [`|${L.pickNoAcct.slice(1)}`], 7: [L.pickFail] };

export default function WmQuestPanel({ spotId, getHero, onAct, onClose }) {
  const amb = spotId === 'amb' || spotId === 'bye';
  const s = amb ? { id: spotId, name: '안쪽 훈련장', act: { k: spotId } } : wmqSpotById(spotId);
  const k = s.act.k, si = amb ? -1 : wmqSpotIndex(spotId);
  const box = useRef(null);
  const [lines, setLines] = useState([]);
  const [at, setAt] = useState(0);
  const [mode, setMode] = useState('read');            // read · input · wait
  const [after, setAfter] = useState(null);
  const [note, setNote] = useState('');
  const [sel, setSel] = useState(() => REC.slice());
  const [moves, setMoves] = useState([]);
  const waitN = useRef(-1), pend = useRef(null), did = useRef(false), endAct = useRef(false);   // endAct — 대사를 끝까지 읽으면 그때 서버에 알린다(노인이 대사 도중 사라지거나 걸어가지 않게)
  const h0 = () => getHero();
  const has = (n) => wmqHas(h0(), n);
  const view = () => wmqView(h0());
  const read = (ls, next) => { setNote(''); setLines(ls); setAt(0); setMode(ls.length ? 'read' : next ? 'input' : 'read'); setAfter(() => next || null); if (!ls.length && !next) onClose(); };
  const send = (val, then) => { waitN.current = (view()?.R?.[2] ?? -1); setMode('wait'); pend.current = then || null; onAct(spotId, val); };
  const again = (name, n = '') => { setNote(n); setMode('input'); setAfter(() => name); };

  useEffect(() => {
    if (did.current) return; did.current = true;
    const h = h0();
    if (spotId === 'amb') return read([...L.ambush, ...L.reveal]);
    if (spotId === 'bye') return read(L.bye.map((l, i) => (i === 1 ? L.byeSay[has('say_a') ? 0 : has('say_b') ? 1 : 2] : l)));
    if (k === 'elder') { const first = !has('met'); endAct.current = true; return read(first ? L.elderFirst : L.elderAgain); }
    if (k === 'hutelder') { if (has('hut')) return read(L.hutAgain); endAct.current = true; return read(L.hut); }
    if (k === 'look') return read(L.look[s.id] || []);
    if (k === 'walk') { endAct.current = true; return read(L.walk[s.act.i]); }
    if (k === 'elderdoor') return read(has('desk') ? L.elderDoor.hall : has('pass_ok') ? L.elderDoor.pass : has('rack') ? L.elderDoor.trial : L.elderDoor.pin);
    if (k === 'watch') {
      const pairs = [['t_sword', 'sh_sword'], ['t_bow', 'sh_bow'], ['t_staff', 'sh_staff']];
      const news = pairs.filter(([t, f]) => has(t) && !has(f)).map(([, f]) => L.watch[f]);
      if (!news.length) return read(L.watch.none);
      onAct(spotId);
      return read([...news, ...(pairs.every(([t, f]) => has(f) || has(t)) ? [L.watch.all] : [])]);
    }
    if (k === 'mark') { onAct(spotId); return read(L.mark); }
    if (k === 'relic') return read(L.relic);
    if (k === 'door') { onAct(spotId); return onClose(); }
    if (k === 'rack') { if (has('rack')) return read(L.rack.done); onAct(spotId); return read([...L.rack.find, ...L.rack.insert]); }
    if (k === 'device') {
      if (has(s.act.flag)) return read([L.device.done]);
      return read(L.device[s.id], 'dev');
    }
    if (k === 'pass') {
      if (has('t_sword') && has('t_bow') && has('t_staff')) { onAct(spotId); return onClose(); }
      return read(L.yardPass.closed);
    }
    if (k === 'panel') return read(has('gate_fixed') ? L.panel.done : L.panel.intro, has('gate_fixed') ? null : 'panel');
    if (k === 'desk') { if (has('desk')) return read(L.deskDone); onAct(spotId); return read(L.desk); }
    if (k === 'rodern') {
      if (!has('g3')) return read(has('g1') || has('g2') ? L.rodernBusy : L.guardIntro);
      if (!has('tale')) { onAct(spotId, 'tale'); return read([...L.tale, ...(has('mark') ? L.taleMark : L.taleNoMark), ...L.taleEnd, ...WMQ_LESSON[0].clue], 'lesson'); }
      const li = WMQ_LESSON.findIndex((q) => !has(q.flag));
      if (!has('lesson') && li >= 0) return read(WMQ_LESSON[li].clue, 'lesson');
      if (!has('picked')) return read(L.rodernAfter);
      if (!has('ask')) return read(L.sayAsk, 'say');
      if (!has('bye')) { onAct(spotId); return onClose(); }   // 배웅을 보다 나갔다 — 다시 보여 준다
      return read(L.rodernDone);
    }
    if (k === 'guard') { onAct(spotId); const i = WMQ_FIGHT.findIndex((f) => !has(f.flag)); return read(i < 0 ? L.fightDone : WMQ_FIGHT[i].clue, 'fight'); }
    if (k === 'pick') { if (has('picked')) return read(L.pickDone); return read(L.pickIntro, 'pick'); }
    // ── 12월 13일 전설 무기 각성 — 대장장이 도윤(옛 화로) · 시험장 화로 ──
    if (k === 'smith') {
      if (!has('aw_met')) { onAct(spotId); return read(WA_LINES.first, 'awpick'); }
      return read([WA_LINES.pick], 'awpick');
    }
    if (k === 'fire') {
      const a = view()?.aw;
      if (!a || !a.sp) return read(WA_LINES.fireIdle);
      if (a.ok) return read(WA_LINES.fireDone);
      const T = WA_TRIALS[a.sp];
      return read([`대장장이 도윤|${T.hint}`, `|할 일 — ${T.goal}.`, '|슬롯 키는 가져온 무기의 원래 기술, 평타는 평타 동작이다. 포인터 쪽을 노린다.', WA_LINES.fireAsk], 'fire');
    }
    void h; onClose();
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
  // 지금 보이는 대사에 맞춰 맵에서 수호자 · 로데른이 움직인다(그림만 — wmQuestScene.js)
  useEffect(() => { warmWmqScene(); if (mode === 'read' && lines[at]) wmqCueLine(lines[at]); }, [mode, lines, at]);

  const next = () => {
    if (mode !== 'read') return;
    if (at + 1 < lines.length) return setAt(at + 1);
    if (after) { setNote(''); setMode('input'); return; }
    if (endAct.current) { endAct.current = false; onAct(spotId); }
    onClose();
  };
  const line = lines[at] ? split(lines[at]) : null;
  const input = mode === 'input' ? after : null;
  const who = mode === 'read' && line ? line[0] : '';
  const choice = (items) => <div className="story-picks" role="group" aria-label={s.name}>
    {items.map(([t, fn]) => <button type="button" key={t} className="story-pick" onClick={fn}>{t}</button>)}
  </div>;
  const weapons = (fn) => choice(WMQ_WEAPONS.map(([id, nm]) => [nm, () => fn(id)]));
  const fightI = WMQ_FIGHT.findIndex((f) => !has(f.flag));
  void wmqThird; void WMQ_SPOTS;

  const panelPick = (v) => send(v, (c, x) => {
    if (c === 1) return read(x === 1 ? [L.panel.hand] : x === 2 ? [L.panel.up] : [L.panel.fixed, ...L.panel.done], x === 3 ? null : 'panel');
    again('panel', x === 10 ? L.panel.needHand.slice(1) : x === 11 ? L.panel.noUp.slice(1) : '');
  });
  const doPick = () => send(sel.join(','), (c) => {
    if (c === 1) return read([...L.pickDone, ...L.sayAsk], 'say');
    if (c === 6) return read(L.pickDone);
    read(FAIL[c] || [L.pickFail]);
  });
  // 대련 — 동작 두 개를 차례로 골라 맞선다
  const lessonI = WMQ_LESSON.findIndex((q) => !has(q.flag));
  const doLesson = () => { const m = moves.slice(); setMoves([]); send(`les:${m.join(',')}`, (c, x) => {
    if (c === 1 && x === 4) { const pr = lessonPair(m); REC = pr.split(','); setSel(REC.slice()); return read([WMQ_LESSON_PAIR[pr], ...L.lessonDone, ...L.rodernAfter]); }
    if (c === 1) return read([...WMQ_LESSON[x - 1].ok, ...WMQ_LESSON[x].clue], 'lesson');
    if (c === 6) return read(L.rodernAfter);
    read(L.lessonWrong, 'lesson');
  }); };
  const moveName = (id) => (WMQ_MOVES.find(([v]) => v === id) || [id, id])[1];
  return <>
    <div className="rpg-menu-back" onClick={onClose}/>
    <section className={`shop village-panel eq-panel nq-panel wmq-panel talk`} role="dialog" aria-modal="true" aria-labelledby="wmq-dialog-title" ref={box} tabIndex={-1}
      onKeyDown={(e) => { if (e.key === 'Escape') onClose(); else if ((e.key === 'Enter' || e.key === ' ') && mode === 'read') { e.preventDefault(); next(); } }}>
      <TalkFace face={talkFace(who, s.name)}/>
      <header className="shop-top">
        <div className="shop-title"><b id="wmq-dialog-title">{who || s.name}</b><span>조사</span></div>
        <button type="button" className="shop-x" aria-label="창 닫기" onClick={onClose}>×</button>
      </header>
      {mode === 'read' && line && (
        <button type="button" className={`village-dialogue-line${line[0] ? '' : ' nar'}`} onClick={next} aria-label="대사 넘기기">
          {line[0] && <b className="eq-who">{line[0]}</b>}{line[1]}<span className="village-dialogue-cue" aria-hidden="true">▾</span>
        </button>
      )}
      {mode === 'wait' && <div className="village-dialogue-line nar" aria-live="polite">…</div>}

      {input === 'dev' && <>{weapons((id) => send(id, (c) => (c === 1 ? read([L.device.ok[id]]) : c === 6 ? read([L.device.done]) : (setNote(L.device.wrong.slice(1)), again('dev', L.device.wrong.slice(1))))))}{note && <p className="eq-note">{note}</p>}</>}
      {input === 'panel' && <>{choice([['검을 든다', () => panelPick('hand')], ['지팡이 명령', () => panelPick('staff')], ['활 명령', () => panelPick('bow')]])}{note && <p className="eq-note">{note}</p>}</>}
      {input === 'fight' && fightI >= 0 && <>{weapons((id) => send(id, (c, x) => {
        if (c === 1) return read([WMQ_FIGHT[Math.min(x, 3) - 1].ok, ...(x === 4 ? L.fightDone : [])], null);
        wmqCue('wrong');
        again('fight', L.fightWrong.slice(1));
      }))}{note && <p className="eq-note">{note}</p>}</>}
      {input === 'lesson' && lessonI >= 0 && <div className="eq-contract" role="group" aria-label="대련 동작 고르기">
        <b>{`대련 ${lessonI + 1}판 — 동작 두 개를 차례로`}</b>
        <div className="story-picks">{WMQ_MOVES.map(([id, nm]) => <button type="button" key={id} className="story-pick" disabled={moves.length >= 2}
          onClick={() => setMoves([...moves, id])}>{nm}</button>)}</div>
        <p className="eq-note">{moves.length ? moves.map(moveName).join(' → ') : '손에 쥘 무기와 명령할 무기를 고른다.'}</p>
        <div className="eq-row"><button type="button" className="shop-btn main" disabled={moves.length !== 2} onClick={doLesson}>맞선다</button>
          <button type="button" className="shop-btn" disabled={!moves.length} onClick={() => setMoves([])}>다시 고르기</button></div>
      </div>}
      {input === 'awpick' && (() => { const list = waCandidates(h0());   // 각성할 무기 고르기 — 가방의 상점 전설 무기(각성 전 · 장착 레벨)
        if (!list.length) return <p className="eq-note">{WA_LINES.none[0].split('|')[1]}</p>;
        return choice([...list.map((w) => [weaponName(w), () => send(`aw:${w.u}`, (c) => (c === 1 ? onClose() : read(c === 3 ? WA_LINES.locked : WA_LINES.bad)))]), ['나중에', onClose]]); })()}
      {input === 'fire' && choice([['처음부터 다시', () => send('retry', () => read([WA_LINES.retry]))], ['그만두고 올라가기', () => send('leave', () => onClose())], ['계속하기', onClose]])}
      {input === 'say' && choice(L.say.map(([t, ls], n) => [t, () => send(`say:${n}`, () => read([...ls, L.saySmith]))]))}
      {input === 'pick' && <div className="eq-contract" role="group" aria-label="계승 무기 고르기">
        <b>두 자루를 고른다</b>
        <div className="eq-row">{WMQ_WEAPONS.map(([id]) => <button key={id} type="button" className={`shop-btn${sel.includes(id) ? ' main' : ''}`}
          onClick={() => setSel(sel.includes(id) ? sel.filter((x) => x !== id) : sel.length < 2 ? [...sel, id] : sel)}>{WMQ_WNAME[id]}{REC.includes(id) ? ' · 손을 맞춘 무기' : ''}</button>)}</div>
        <p className="eq-note">{L.pickLeft.slice(1)}</p>
        <div className="eq-row"><button type="button" className="shop-btn main" disabled={sel.length !== 2} onClick={doPick}>가져간다</button>
          <button type="button" className="shop-btn" onClick={onClose}>나중에</button></div>
      </div>}
    </section>
  </>;
}
