import { CHECKMATER_NAME, CHECKMATER_TITLE, CK_SLOTS, CK_SKILLS, CK_TAP, CK_BLIND, CK_PIECE } from "./game/checkmaterData.js";
import { hjLock, hjShort } from "./game/hiddenLock.js";
import { checkmaterIconStyle } from "./game/checkmaterArt.js";

/* CHECKMATER 012 칸 — 흑백 차례 · 남은 기물 · 스킬(누르면 쓴다). 틀은 다른 히든 직업 칸(.gm-bar)과 같다.
   왕좌 교환 뒤에는 칸이 「교환」, 보이지 않는 수 중에는 「공개」로 바뀐다 */
export function CheckmaterBar({ v, keyOf: key, onUse, onFire, part }) {   // part: "stat"(이름 · 상태) · "skills"(스킬 칸만) · 없으면 둘 다(연습장) — 키츠네 칸과 같은 꼴
  // 상태 칸이 좁아 짧게 쓴다. 교환 · 자리 · 강요가 한꺼번에 떠도 한 줄에 들어간다
  const notes = [`다음 ${v.c ? "흑" : "백"}`, `기물 ${v.pcs}/${CK_PIECE.max}`, v.castle > 0 && `교환 ${v.castle.toFixed(1)}초`,
    v.blind && `자리 ${v.blind.n}/${CK_BLIND.max}`, v.zug > 0 && `강요 ${v.zug.toFixed(1)}초`].filter(Boolean);
  const skills = (
      <div className="gm-skills">
        <button type="button" className="gm-skill" onPointerDown={(e) => { e.preventDefault(); onFire(); }} title={`${CK_TAP.name} — 기본 공격`}>
          <span className="gm-ico" style={checkmaterIconStyle("fire", 48)} />
          <span className="gm-label">{CK_TAP.name}</span>
          {key("fire") && <kbd>{key("fire")}</kbd>}
        </button>
        {CK_SLOTS.map((q) => {
          const D = CK_SKILLS[q.s], again = q.s === "castle" && v.castle > 0 ? "교환" : q.s === "blind" && v.blind ? "공개" : "", cd = again ? 0 : v.cd[q.s] || 0;
          const lock = hjLock("checkmater", v, q.s);   // 직업 레벨 · 연마로 연다(12월 31일)
          return (
            <button key={q.s} type="button" disabled={!!lock} className={`gm-skill ${lock ? "lock" : cd > 0 ? "wait" : ""}`} onPointerDown={(e) => { e.preventDefault(); onUse(q.s); }} title={lock || (`${D.name} — ${D.en}`)}>
              <span className="gm-ico" style={checkmaterIconStyle(q.s, 48)}>{cd > 0 && <b>{cd >= 10 ? Math.ceil(cd) : cd.toFixed(1)}</b>}</span>
              <span className="gm-label">{lock ? hjShort("checkmater", v, q.s) : again || D.name}</span>
              {key(q.act) && <kbd>{key(q.act)}</kbd>}
            </button>
          );
        })}
      </div>
  );
  if (part === "skills") return <div className="gm-bar side">{skills}</div>;
  return (
    <div className="gm-bar">
      <div className="gm-top"><span className="gm-name">{CHECKMATER_NAME} <em>{CHECKMATER_TITLE}</em></span></div>
      {part !== "stat" && skills}
      <p className="gm-notes">{notes.join(" · ")}</p>
    </div>
  );
}
