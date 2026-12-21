import { kit } from "./game/specialist.js";

const paths = [
  "M5 12h23v5H16l-4 10H7l3-10H5z",
  "M16 2v9m0 10v9M2 16h9m10 0h9M16 6a10 10 0 1 0 .01 0",
  "M4 24L18 7m-8 19L24 9m-8 19L30 11",
  "M12 11l1-6h9l5 5m-15 1h8l5 8-3 8H10l-3-8zM8 19h16m-8-7v14",
  "M3 27L29 5 18 21zM5 15l6 6m9-10 6 6",
  "M5 15a11 11 0 1 1 4 10M3 7l2 9 9-3M12 19l9-7",
  "M4 26L14 4M4 26L24 7M4 26L29 16M4 26h24",
  "M17 2l2 10 10-3-8 8 6 8-10-4-4 9-1-10-10 2 8-7-5-8 9 5z",
  "M6 10l10-6 10 6v11l-10 7-10-7zM11 11l10 10m0-10L11 21",
  "M3 12V4h8m10 0h8v8m0 8v8h-8m-10 0H3v-8M16 7l6 9-6 9-6-9z",
];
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
            title={q.desc + " · " + q.range / 50 + "칸 · " + q.cd + "초"}
          >
            <span className="gm-ico" style={{ background: "linear-gradient(135deg,#193b66,#101426)", padding: 5 }}>
              <svg width="34" height="34" viewBox="0 0 32 32">
                <path
                  d={paths[q.s]}
                  stroke={[3, 6, 9].includes(q.s) ? "#ffc574" : "#8fe5ff"}
                  strokeWidth="2"
                  fill="none"
                />
              </svg>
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
          스페셜리스트 <em>총사 2차 · 특수부대</em>
        </span>
      </div>
      {skills}
    </div>
  );
}
