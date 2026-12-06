import {useEffect, useRef, useState} from 'react';
import {CUT, VIDEO_CUTS, markVideoSeen} from './game/cutsceneData.js';
import sfx from './game/sfx.js';
import {TEST_MODE} from './net/testMode.js';

/* 렌더 영상 컷신 재생 — 게임 화면을 덮는 영상 + 단계 이름 + 자막. 끝나거나 건너뛰면 onDone.
   틀자마자 본 것으로 적는다(건너뛰어도 다시 틀지 않는다). 영상을 못 불러오면 바로 onDone.
   cut.dim(밀리초)이면 먼저 게임 화면이 서서히 어두워진 뒤 영상이 나온다. cut.skipTest 면 건너뛰기는 테스트 서버에서만 */
export default function VideoCut({id, onDone}) {
  const cut = VIDEO_CUTS[id], v = useRef(null), done = useRef(onDone), skipRef = useRef(null), born = useRef(0);
  done.current = onDone;
  const [t, setT] = useState(0);
  const [dark, setDark] = useState(!!cut?.dim);
  const canSkip = !cut?.skipTest || TEST_MODE;
  useEffect(() => {
    if (!dark) return undefined;
    const k = setTimeout(() => setDark(false), cut.dim);
    return () => clearTimeout(k);
  }, [dark, cut]);
  useEffect(() => {
    if (!cut) { done.current(); return undefined; }
    if (dark) return undefined;
    markVideoSeen(id); born.current = performance.now(); skipRef.current?.focus();
    const el = v.current, played = new Set();
    let raf = 0;
    const tick = () => {
      const s = el.currentTime; setT(s);
      for (const [sec, name] of cut.snd || []) if (s >= sec && !played.has(sec)) { played.add(sec); try { sfx.play(name); } catch { /* 무음 */ } }
      raf = requestAnimationFrame(tick);
    };
    el.play?.().catch(() => {});
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [id, cut, dark]);
  if (!cut) return null;
  if (dark) return <div className="cutscene video-cut video-cut-dim" style={{animationDuration: `${cut.dim}ms`}} aria-hidden="true"/>;
  const end = () => done.current();
  const skip = () => { if (canSkip && performance.now() - born.current > CUT.skipLock) end(); };
  const at = (list) => (list || []).find(([a, b]) => t >= a && t < b);
  const label = at(cut.label), text = at(cut.text);
  return (
    <div className="cutscene video-cut" role="dialog" aria-modal="true" aria-label="이야기 장면"
      onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); skip(); } }}>
      <video ref={v} src={cut.src} muted playsInline autoPlay preload="auto" onEnded={end} onError={end}/>
      {label && <div className="video-cut-label" key={label[2]}>{label[2]}</div>}
      {text && <p className="video-cut-text" key={text[2]}>{text[2]}</p>}
      {canSkip ? <button type="button" ref={skipRef} className="cutscene-skip" onClick={skip}>{cut.skipTest ? '장면 넘기기 ›' : '건너뛰기 ›'}</button> : <span ref={skipRef} tabIndex={-1}/>}
    </div>
  );
}
