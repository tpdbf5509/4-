import { LEVIATHAN_NAME, LEVIATHAN_TITLE, LV_SLOTS, LV_SKILLS, LV_SLASH } from "./game/leviathanData.js";
import { leviathanIconStyle } from "./game/leviathanArt.js";

/* Leviathan 007 칸(11월 30일 — 격자 연습장에만) — 심해의 파쇄격 연계 차례 · 전용 스킬(누르면 쓴다). 틀은 다른 히든 직업 칸(.gm-bar)과 같다 */
export function LeviathanBar({ v, keyOf: key, onUse, onFire }) {
  return (
    <div className="gm-bar lv-bar">
      <div className="gm-top">
        <span className="gm-name">{LEVIATHAN_NAME} <em>{LEVIATHAN_TITLE}</em></span>
        <span className="gm-notes">{LV_SLASH.name} {v.combo + 1}타{v.dodge ? " · 회피" : ""}</span>
      </div>
      <div className="gm-skills">
        <button type="button" className="gm-skill" onPointerDown={(e) => { e.preventDefault(); onFire(); }} title={`${LV_SLASH.name} — 기본 공격 3연타`}>
          <span className="gm-ico" style={leviathanIconStyle("fire", 48)} />
          <span className="gm-label">{LV_SLASH.name}</span>
          {key("fire") && <kbd>{key("fire")}</kbd>}
        </button>
        {LV_SLOTS.map((q) => {
          const D = LV_SKILLS[q.s], cd = v.cd[q.s] || 0;
          return (
            <button key={q.s} type="button" className={`gm-skill ${cd > 0 ? "wait" : ""}`} onPointerDown={(e) => { e.preventDefault(); onUse(q.s); }} title={D.name}>
              <span className="gm-ico" style={leviathanIconStyle(q.s, 48)}>{cd > 0 && <b>{cd >= 10 ? Math.ceil(cd) : cd.toFixed(1)}</b>}</span>
              <span className="gm-label">{D.name}</span>
              {key(q.act) && <kbd>{key(q.act)}</kbd>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
