import { kit } from "./game/specialist.js";

// 스킬 아이콘 — 직접 찍은 도트 24칸 × 10(design/effects/specialist/make-icons.py, 12월 22일). 칸 번호 = kit 의 s
const ICON = "/assets/game/rpg/effects/specialist/sp_icons.webp", CELL = 24, SIZE = 48;
const iconStyle = (s) => ({ width: SIZE, height: SIZE, backgroundImage: `url(${ICON})`, backgroundSize: `${CELL * kit.length * (SIZE / CELL)}px ${SIZE}px`,
  backgroundPosition: `${-s * SIZE}px 0`, backgroundRepeat: "no-repeat", imageRendering: "pixelated" });
// part — "skills"(실제 게임 스킬 판 칸만) · 없으면 머리줄과 함께(연습장). allow — 쓸 수 있는 기술 비트(각성 시험에서 빌린 기술만 밝다)
export function SpecialistBar({ cd, keyOf, use, fire, part, allow = 1023 }) {
  const skills = (
      <div className="gm-skills">
        {kit.map((q) => (
          <button
            key={q.s}
            type="button"
            className={"gm-skill " + (!(allow & (1 << q.s)) ? "lock" : cd[q.s] ? "wait" : "")}
            disabled={!(allow & (1 << q.s))}
            onPointerDown={(e) => { e.preventDefault(); if (q.s) use(q.s); else fire(); }}
            title={`${q.name} — ${q.desc} · ${q.range / 50}칸 · ${q.cd}초`}
          >
            <span className="gm-ico" style={iconStyle(q.s)}>
              {cd[q.s] > 0 && <b>{cd[q.s].toFixed(1)}</b>}
            </span>
            <span className="gm-label">{q.name}</span>
            {keyOf(q.act) && <kbd>{keyOf(q.act)}</kbd>}
          </button>
        ))}
      </div>
  );
  if (part === "skills") return <div className="gm-bar side">{skills}</div>;
  return (
    <div className="gm-bar">
      <div className="gm-top">
        <span className="gm-name">
          섬멸자 <em>총사 2차 · 특수부대</em>
        </span>
      </div>
      {skills}
    </div>
  );
}
