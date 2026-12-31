import { BLACKDRAGON_NAME, BLACKDRAGON_TITLE, BD_SLOTS, BD_SKILLS, BD_BASIC, BD_SCALE, BD_AWAKE } from "./game/blackdragonData.js";
import { hjLock, hjShort } from "./game/hiddenLock.js";
import { blackdragonIconStyle } from "./game/blackdragonArt.js";

/* BLACK DRAGON 014 칸 — 체력 줄(역린개방 중이면 남은 시간) · 스킬(누르면 쓴다). 틀은 다른 히든 직업 칸(.gm-bar)과 같다. 참천멸룡은 뗌(onUp)도 보낸다 */
export function BlackdragonBar({ v, keyOf: key, onUse, onUp, onFire, part }) {   // part — "stat"(이름 · 상태) · "skills"(스킬 칸만) · 없으면 둘 다(연습장)
  const on = v.awake > 0;
  const skills = part !== "stat" && (
      <div className="gm-skills">
        <button type="button" className="gm-skill" onPointerDown={(e) => { e.preventDefault(); onFire(); }} title={`${BD_BASIC.name} — 기본 공격`}>
          <span className="gm-ico" style={blackdragonIconStyle("fire", 48)} />
          <span className="gm-label">{BD_BASIC.name}</span>
          {key("fire") && <kbd>{key("fire")}</kbd>}
        </button>
        {BD_SLOTS.map((q) => {
          const D = BD_SKILLS[q.s], more = v.act === q.s && v.more, cd = v.act === q.s ? 0 : v.cd[q.s] || 0, up = q.s === "heaven" ? () => onUp(q.s) : undefined, shut = q.s === "awake" && !v.open && !on;
          const lock = hjLock("blackdragon", v, q.s);   // 직업 레벨 · 연마로 연다(12월 31일)
          return (
            <button key={q.s} type="button" disabled={!!lock} className={`gm-skill ${lock ? "lock" : cd > 0 || shut ? "wait" : ""} ${more || (q.s === "awake" && v.open) ? "wk-more" : ""}`} onPointerDown={(e) => { e.preventDefault(); if (up) e.currentTarget.setPointerCapture(e.pointerId); onUse(q.s); }} onPointerUp={up} onPointerCancel={up} title={lock || (D.name)}>
              <span className="gm-ico" style={blackdragonIconStyle(q.s, 48)}>{cd > 0 ? <b>{cd >= 10 ? Math.ceil(cd) : cd.toFixed(1)}</b> : more && q.s === "heaven" ? <b>{Math.round(v.charge * 100)}</b> : null}</span>
              <span className="gm-label">{lock ? hjShort("blackdragon", v, q.s) : D.name}</span>
              {key(q.act) && <kbd>{key(q.act)}</kbd>}
            </button>
          );
        })}
      </div>
  );
  if (part === "skills") return <div className="gm-bar side hr-bar">{skills}</div>;
  return (
    <div className="gm-bar hr-bar">
      <div className="gm-top">
        <span className="gm-name">{BLACKDRAGON_NAME} <em>{BLACKDRAGON_TITLE}</em></span>
        <span className={`wk-rage ${on ? "on" : ""}`} role="img" aria-label={on ? `역린개방 ${Math.ceil(v.awake)}초` : `체력 ${Math.round(v.hp * 100)}%`}><i style={{ width: `${(on ? v.awake / BD_AWAKE.life : v.hp) * 100}%` }} /></span>
      </div>
      {skills}
      <p className="gm-notes">{[`체력 ${Math.round(v.hp * 100)}%`, v.tier > 0 && `공격력 +${Math.round(BD_SCALE[v.tier][1] * 100)}%`, on ? `역린개방 ${v.awake.toFixed(1)}초` : v.open && "역린개방 준비"].filter(Boolean).join(" · ")}</p>
    </div>
  );
}
