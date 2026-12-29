import { useEffect, useRef, useState } from "react";
import { GUIDE_ORDER, MATE } from "./game/guideData.js";

/* 첫 모험 동행 안내 화면 — 옆 칸(GuideCard) · 창 안 한마디(GuideTip) · 대화(GuideTalk, 마을 대화 틀 .village-panel.talk 를 쓴다) */
export function GuideCard({ view, at, onAsk, onOpen, onQuit, onEnd }) {
  return (
    <div className="rpg-guide" role="status">
      <img className="rpg-guide-face" src={MATE.face} alt={MATE.name} />
      <div className="rpg-guide-txt">
        <span className="rpg-guide-n">{MATE.name}과 첫 모험 · {view.n}/{GUIDE_ORDER.length}</span>
        <b>{view.title}</b>
        <span className="rpg-guide-line">{view.line}</span>
      </div>
      <div className="rpg-guide-acts">
        {view.btn && <button type="button" className="rpg-win-btn guide-hot" onClick={() => onOpen(view.btn)}>{view.btn === "stat" ? "스탯 창 열기" : "의뢰 창 열기"}</button>}
        {at === "end" && <button type="button" className="rpg-win-btn guide-hot" onClick={onEnd}>안내 마치기</button>}
        {at !== "hello" && <button type="button" className="rpg-win-btn ghost" onClick={onAsk}>물어보기</button>}
        {at !== "end" && at !== "hello" && <button type="button" className="rpg-guide-x" onClick={onQuit}>그만 듣기</button>}
      </div>
    </div>
  );
}

export const GuideTip = ({ children }) => <p className="guide-tip"><img src={MATE.face} alt="" /><span><b>{MATE.name}</b>{children}</span></p>;

export function GuideTalk({ seq: first, myName, onEnd }) {
  const [seq, setSeq] = useState(first);
  const [i, setI] = useState(0);
  const [to, setTo] = useState(null);                // 고른 대답이 시키는 일 — 대화가 끝나면 한다
  const box = useRef(null);
  useEffect(() => { box.current?.focus(); }, [i, seq]);
  const line = seq[i], pick = line.pick, cur = pick ? seq[i - 1] : line;
  const next = () => { if (pick) return; if (i + 1 < seq.length) setI(i + 1); else onEnd(to); };
  const choose = (p) => {
    if (!p.then) return onEnd(p.go || null);
    // 할 일이 정해진 대답은 거기서 대화를 맺고, 아니면 남은 대사로 이어진다
    setSeq([...seq.slice(0, i), { me: 1, t: p.t }, ...p.then, ...(p.go ? [] : seq.slice(i + 1))]);
    setTo(p.go || null);
  };
  const onKey = (e) => {
    e.stopPropagation();                             // 대화 중에는 이동 · 공격 키가 듣지 않는다
    if (e.key === "Escape") { e.preventDefault(); onEnd(to); }
    else if (pick && pick[+e.key - 1]) { e.preventDefault(); if (!e.repeat) choose(pick[+e.key - 1]); }
    else if ((e.key === "Enter" || e.key === " ") && e.target === box.current) { e.preventDefault(); if (!e.repeat) next(); }
  };
  return (
    <>
      <div className="rpg-menu-back" onClick={next} />
      <section className="shop village-panel talk guide-talk" role="dialog" aria-modal="true" aria-label={`${MATE.name}과 대화`} ref={box} tabIndex={-1} onKeyDown={onKey}>
        <img className="village-portrait" src={MATE.face} alt="" />
        <header className="shop-top">
          <div className="shop-title"><b>{cur.me ? myName : MATE.name}</b><span>{cur.me ? "나" : MATE.role}</span></div>
          <button type="button" className="shop-x" aria-label="대화 닫기" onClick={() => onEnd(to)}>×</button>
        </header>
        {pick && (
          <div className="story-picks" role="group" aria-label="대답 고르기">
            {pick.map((p, k) => <button type="button" key={p.t} className="story-pick" onClick={() => choose(p)}><em>{k + 1}</em>{p.t}</button>)}
          </div>
        )}
        {pick ? <p className="village-dialogue-line ask">{cur.t}</p> : (
          <button type="button" className={`village-dialogue-line${line.me ? " me" : ""}`} onClick={next} aria-label="대사 넘기기">
            <span aria-live="polite">{line.t}</span><span className="village-dialogue-cue" aria-hidden="true">▾</span>
          </button>
        )}
        <footer className="village-dialogue-actions">
          <span>{pick ? "대답을 고르세요" : ""}</span>
          {!pick && <button type="button" className="shop-btn main" onClick={next}>다음</button>}
        </footer>
      </section>
    </>
  );
}
