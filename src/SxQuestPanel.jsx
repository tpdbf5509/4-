import { useEffect, useRef, useState } from 'react';
import { sxSpotById, sxSpotIndex, sxqView, sxClues, sxCluesDone, sxWhy, sxStep } from './game/sxQuest.js';
import { SX, SX_CLUES, SX_LINES as L } from './game/sxQuestData.js';
import { sxHas } from './game/sxJob.js';
import { kit } from './game/specialist.js';
import TalkFace, { talkFace } from './TalkFace.jsx';

/* 총사 2차 각성 「사라진 부대」 — 기지 조사 창(무희 루트와 같은 마을 대화 틀 .shop.village-panel)과 전직 교관 「2차 각성」 탭.
   자리마다 입력을 서버에 보낸다(onAct → 입력 kind "sx"). 결과는 영웅 줄 79(sxqView R = [자리 차례, 결과, 번호, 덧붙인 수]). */
const split = (l) => { const i = l.indexOf('|'); return i >= 0 && i < 14 ? [l.slice(0, i), l.slice(i + 1)] : ['', l]; };

// 각성 전후 — 확정 전에 보여 준다(기획서 3장 「각성 전후 변경 사항」)
export function SxAwakenInfo() {
  return (
    <dl className="adv-skills">
      <dt>그대로</dt><dd>캐릭터 레벨 · 능력치 · 가진 장비 · 1차 전직 총사</dd>
      <dt>바뀜</dt><dd>전용 스킬 바 — 기본 권총과 주력기 9종. 일반 스킬 · 무기 스킬 · 총사 전직 스킬 칸 대신 씁니다</dd>
      <dt>주력기</dt><dd>{kit.slice(1).map((q) => q.name).join(' · ')}</dd>
      <dt>받음</dt><dd>전술복 외형 · 전용 무장 · 칭호 「{SX.title}」 · 직업 Lv.1 · 연마 3종 Lv.0</dd>
    </dl>
  );
}

export default function SxQuestPanel({ spotId, getHero, onAct, onAwaken, onClose }) {
  const s = sxSpotById(spotId);
  const k = s.act.k, si = sxSpotIndex(spotId);
  const box = useRef(null);
  const [lines, setLines] = useState([]);
  const [at, setAt] = useState(0);
  const [mode, setMode] = useState('read');            // read · wait · awaken
  const [after, setAfter] = useState(null);
  const waitN = useRef(-1), pend = useRef(null), did = useRef(false);
  const view = () => sxqView(getHero());
  const read = (ls, next) => { setLines(ls); setAt(0); setAfter(() => next || null); setMode(ls.length ? 'read' : next || 'read'); if (!ls.length && !next) onClose(); };
  const send = (then) => { waitN.current = (view()?.R?.[2] ?? -1); setMode('wait'); pend.current = then; onAct(spotId); };
  // 레이븐 — 처음이면 긴 소개, 아니면 지금 할 일. 그레이브를 쓰러뜨렸으면 각성 확정
  const ravenRes = (c, x) => {
    const h = getHero();
    if (x === 1) return read(L.raven1);
    if (sxHas(h, 'aw')) return read(L.raven.aw);
    if (sxHas(h, 'boss')) return read(L.raven.boss, 'awaken');
    read(L.raven[sxHas(h, 't3') ? 't3' : sxHas(h, 't2') ? 't2' : sxHas(h, 't1') ? 't1' : 't0']);
  };

  useEffect(() => {
    if (did.current) return; did.current = true;
    if (k === 'npc') return send(ravenRes);
    onAct(spotId);
    if (k === 'power') return read(L.powerOk);
    onClose();
  }, []);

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
    if (after) { setMode(after); return; }
    onClose();
  };
  const line = lines[at] ? split(lines[at]) : null;
  const who = mode === 'read' && line ? line[0] : '';
  const face = talkFace(who, s.name);

  return <>
    <div className="rpg-menu-back" onClick={onClose}/>
    <section className="shop village-panel eq-panel nq-panel dq-panel talk" role="dialog" aria-modal="true" aria-labelledby="sx-dialog-title" ref={box} tabIndex={-1}
      onKeyDown={(e) => { if (e.key === 'Escape') onClose(); else if ((e.key === 'Enter' || e.key === ' ') && mode === 'read') { e.preventDefault(); next(); } }}>
      <TalkFace face={face}/>
      <header className="shop-top">
        <div className="shop-title"><b id="sx-dialog-title">{who || s.name}</b><span>사라진 부대</span></div>
        <button type="button" className="shop-x" aria-label="창 닫기" onClick={onClose}>×</button>
      </header>
      {mode === 'read' && line && (
        <button type="button" className={`village-dialogue-line${line[0] ? '' : ' nar'}`} onClick={next} aria-label="대사 넘기기">
          {line[0] && <b className="eq-who">{line[0]}</b>}{line[1]}<span className="village-dialogue-cue" aria-hidden="true">▾</span>
        </button>
      )}
      {mode === 'wait' && <div className="village-dialogue-line nar" aria-live="polite">…</div>}
      {mode === 'awaken' && <div className="eq-contract" role="group" aria-label="각성 확정">
        <b>{SX.name}(으)로 각성할까요?</b>
        <SxAwakenInfo />
        <div className="eq-row"><button type="button" className="shop-btn main" onClick={() => { onAwaken(); read(L.awaken); }}>각성 확정</button>
          <button type="button" className="shop-btn" onClick={onClose}>나중에</button></div>
      </div>}
    </section>
  </>;
}

/* 전직 교관 「2차 각성」 탭 — 현재 전직과 레벨 · 모자란 조건 · 단서 진행 · 이동 · 확정(기획서 1장) */
export function SxAdvTab({ self, act }) {
  const [ask, setAsk] = useState(false);
  if (!self) return null;
  const why = sxWhy(self), step = sxStep(self), clues = sxClues(self), ready = sxCluesDone(self);
  return (
    <div className="adv-list sx-tab">
      <article className="adv-card">
        <div className="adv-head"><div><h3 className="shop-h">사라진 부대</h3><span className="adv-line">총사 2차 각성 · {SX.name}</span></div></div>
        <p className="adv-note">조건 — 캐릭터 Lv.{SX.lv} 이상 · 1차 전직 총사. 지금 Lv.{self.lv} · {self.advClass === SX.adv ? '총사' : self.advClass ? '다른 전직' : '전직 전'}</p>
        {step === 0 && <>
          <p className="adv-note">{L.offer.map((l) => split(l)[1]).join(' ')}</p>
          {why.length > 0 && <p className="adv-why">{why.join(' · ')}</p>}
          <div className="adv-acts"><button type="button" className="shop-btn main" disabled={why.length > 0} onClick={() => act('sx', { op: 'accept' })}>임무 받기</button></div>
        </>}
        {step === 1 && <>
          <ul className="adv-tlist">
            {SX_CLUES.map((q, i) => <li key={q.id} className={clues[i] >= q.need ? 'ok' : ''}>{q.name} {clues[i]}/{q.need} <small>{q.where}</small></li>)}
          </ul>
          <div className="adv-acts"><button type="button" className="shop-btn main" disabled={!ready} onClick={() => act('sx', { op: 'report' })}>교관에게 보고</button></div>
        </>}
        {step === 2 && <>
          <p className="adv-note">{L.report.map((l) => split(l)[1]).join(' ')}</p>
          <p className="adv-note">마지막으로 끝낸 자리에서 이어 갑니다.{sxHas(self, 't3') ? ' 남은 것 — 그레이브 결전' : sxHas(self, 't2') ? ' 남은 것 — 전술 침투' : sxHas(self, 't1') ? ' 남은 것 — 돌격 및 섬멸' : sxHas(self, 'raven') ? ' 남은 것 — 정밀 사격' : ''}</p>
          <div className="adv-acts"><button type="button" className="shop-btn main" disabled={why.length > 0} onClick={() => act('sx', { op: 'go' })}>군사기지로 이동</button></div>
        </>}
        {step === 3 && <>
          <SxAwakenInfo />
          <div className="adv-acts"><button type="button" className="shop-btn main" disabled={why.length > 0} onClick={() => setAsk(true)}>각성 확정</button></div>
        </>}
        {step === 4 && <p className="adv-note">{SX.name} 각성을 마쳤습니다. 직업 레벨과 연마는 스탯 창에서 봅니다.</p>}
      </article>
      {ask && (
        <div className="shop-confirm" role="alertdialog" aria-modal="true" aria-label="각성 확정">
          <div className="shop-confirm-box">
            <b className="shop-confirm-title">{SX.name}(으)로 각성할까요?</b>
            <p>캐릭터 레벨 · 능력치 · 장비는 그대로입니다. 스킬 바가 스페셜리스트 전용으로 바뀝니다.</p>
            <div className="shop-confirm-acts">
              <button type="button" className="shop-btn" onClick={() => setAsk(false)}>취소</button>
              <button type="button" className="shop-btn main" onClick={() => { act('sx', { op: 'awaken' }); setAsk(false); }}>각성하기</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
