import { useEffect, useState } from "react";
import { SKINS, skinWornIdx, skinArtPath } from "./game/skinData.js";
import { advArtPath, heroArtPath, jobOf } from "./game/rpg.js";

/* 황금 진열장 「스킨」 · 「옷장」 탭 오른쪽 캐릭터 미리보기(12월 4일 사용자).
   고른 스킨(없으면 입은 스킨)을 크게 세워 놓고 방향 · 서기 / 걷기 · 크기 · 배경 밝기를 바꿔 본다.
   이 기기 화면만 바꾸고 아무것도 저장하지 않는다. 걷기 그림이 없는 일반 스킨은 위아래로만 흔든다.
   // shortcut: 휴대폰 너비(900px 아래)에서는 창이 좁아 미리보기를 숨긴다, 필요하면 위쪽 한 줄로 넣는다 */

const DIRS = [["front", "앞"], ["back", "뒤"], ["left", "왼쪽"], ["right", "오른쪽"]];
const BGS = [["dark", "어둡게"], ["mid", "보통"], ["light", "밝게"]];
const ZOOMS = [0.8, 1, 1.2, 1.4];          // 크기 단계 — 사진 속 정도(1)가 처음
const WALK_MS = 140;                         // 걷기 그림 한 장 시간(게임 속 걸음과 비슷하게)

// 그림 길 — s 가 null 이면 스킨을 벗은 기본 모습(직업 · 전직 · 히든 직업 · 관리자 외형은 그대로)
const art = (h, s, name) => (s ? skinArtPath(s, h, name, jobOf(h).id) : advArtPath({ ...h, skv: 0 }, name) || heroArtPath({ ...h, skv: 0 }, name));

export default function SkinPreview({ h, pick }) {
  const [dir, setDir] = useState("front");
  const [walk, setWalk] = useState(false);
  const [zi, setZi] = useState(1);
  const [bg, setBg] = useState("dark");
  const [base, setBase] = useState(false);       // 기본 모습과 견주기
  const [k, setK] = useState(0);
  const [bad, setBad] = useState({});            // 불러오지 못한 그림 — 걷기 그림이 없으면 정지 그림으로 돌린다
  useEffect(() => {
    if (!walk) return undefined;
    const t = setInterval(() => setK((v) => (v + 1) % 4), WALK_MS);
    return () => clearInterval(t);
  }, [walk]);

  const worn = skinWornIdx(h);
  const s = base ? null : SKINS.find((x) => x.id === pick) || (worn ? SKINS[worn - 1] : null);
  const view = dir === "back" ? "back" : dir === "front" ? "front" : "side";
  const still = art(h, s, view);
  const step = art(h, s, `walk-${view}-${k}`);
  const useStep = walk && !bad[step];
  const src = useStep ? step : still;
  const bob = walk && !useStep;
  const title = s ? s.name : "기본 모습";
  const sub = base ? "스킨을 벗은 모습" : pick ? (pick === (SKINS[worn - 1] || {}).id ? "입고 있는 스킨" : "미리보기") : s ? "입고 있는 스킨" : "입고 있는 모습";

  return (
    <aside className="shop skin-pv" aria-label="캐릭터 미리보기">
      <div className="shop-top skin-pv-top">
        <div className="shop-title"><b>{title}</b><span>{sub}</span></div>
      </div>
      <div className={`skin-pv-stage bg-${bg}`}>
        <img key={src} className={`skin-pv-img ${bob ? "bob" : ""}`} src={src} alt={title} draggable={false}
          style={{ "--z": ZOOMS[zi], transform: `scale(${ZOOMS[zi]}) ${dir === "right" ? "scaleX(-1)" : ""}` }}
          onError={() => (useStep ? setBad((b) => ({ ...b, [step]: 1 })) : null)} />
        <i className="skin-pv-ground" />
      </div>
      <div className="skin-pv-bar">
        <div className="skin-pv-row" role="group" aria-label="보는 방향">
          {DIRS.map(([id, label]) => <button key={id} type="button" className={dir === id ? "on" : ""} onClick={() => setDir(id)}>{label}</button>)}
        </div>
        <div className="skin-pv-row" role="group" aria-label="자세">
          <button type="button" className={!walk ? "on" : ""} onClick={() => setWalk(false)}>서기</button>
          <button type="button" className={walk ? "on" : ""} onClick={() => setWalk(true)}>걷기</button>
          <button type="button" className={base ? "on" : ""} onClick={() => setBase((v) => !v)} aria-pressed={base}>기본 모습</button>
        </div>
        <div className="skin-pv-row" role="group" aria-label="크기">
          <button type="button" disabled={zi === 0} onClick={() => setZi((v) => Math.max(0, v - 1))} aria-label="작게">−</button>
          <span className="skin-pv-zoom">{Math.round(ZOOMS[zi] * 100)}%</span>
          <button type="button" disabled={zi === ZOOMS.length - 1} onClick={() => setZi((v) => Math.min(ZOOMS.length - 1, v + 1))} aria-label="크게">＋</button>
        </div>
        <div className="skin-pv-row" role="group" aria-label="배경 밝기">
          {BGS.map(([id, label]) => <button key={id} type="button" className={bg === id ? "on" : ""} onClick={() => setBg(id)}>{label}</button>)}
        </div>
      </div>
    </aside>
  );
}
