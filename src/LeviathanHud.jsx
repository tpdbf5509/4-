import { LEVIATHAN_NAME, LEVIATHAN_TITLE, LV_SLOTS, LV_SKILLS, LV_SLASH, LV_UNLOCK, LV_TRAIN_NAMES, lvLock } from "./game/leviathanData.js";
import { leviathanIconStyle } from "./game/leviathanArt.js";

/* Leviathan 007 칸(11월 30일 — 격자 연습장에만) — 심해의 파쇄격 연계 차례 · 전용 스킬(누르면 쓴다). 틀은 다른 히든 직업 칸(.gm-bar)과 같다 */
/* 수압 줄(12월 5일) — 상태마다 모습이 다르다: 높으면 물결이 빠르고, 절반쯤이면 잔잔하고, 1/4 아래면 어두워지며 테두리가 깜빡이고,
   0 이면 빈 줄만, 심해 역류면 안에 소용돌이 */
function pressState(v) {
  if (v.fl > 0) return "flood";
  const r = v.p / v.max;
  return v.p <= 0 ? "empty" : r <= 0.25 ? "low" : r <= 0.5 ? "calm" : r <= 0.75 ? "mid" : "high";
}
export function LeviathanPressure({ v }) {
  return (
    <span className={`lv-press ${pressState(v)}`} aria-label={`수압 ${Math.floor(v.p)}/${v.max}`}>
      <i><span style={{ width: `${(v.p / v.max) * 100}%` }}><em /><s /></span></i>
      <b>수압 {Math.floor(v.p)}<small>/{v.max}</small></b>
    </span>
  );
}

const lockShort = (v, sk) => {
  const U = LV_UNLOCK[sk];
  if ((v.lv || 1) < U.lv) return `레벨 ${U.lv}`;
  if (U.tr) return `${LV_TRAIN_NAMES[U.tr[0]].replace(" 연마", "")} ${U.tr[1]}`;
  return `연마 ${U.all}`;
};

export function LeviathanBar({ v, keyOf: key, onUse, onFire, part }) {   // part: "stat"(수압 · 메모) · "skills"(스킬 칸만) · 없으면 둘 다(연습장)
  const notes = [v.fl > 0 ? `심해 역류 ${v.fl.toFixed(1)}초` : v.tier + (v.pk && v.pk !== 1 ? ` 스킬 피해 ${v.pk > 1 ? "+" : "−"}${Math.round(Math.abs(v.pk - 1) * 100)}%` : ""),
    `${LV_SLASH.name} ${v.combo + 1}타`, v.dodge && "회피"].filter(Boolean);
  const skills = (
    <div className="gm-skills">
        <button type="button" className="gm-skill" onPointerDown={(e) => { e.preventDefault(); onFire(); }} title={`${LV_SLASH.name} — 기본 공격 3연타 · 맞히면 수압 회복`}>
          <span className="gm-ico" style={leviathanIconStyle("fire", 48)} />
          <span className="gm-label">{LV_SLASH.name}</span>
          {key("fire") && <kbd>{key("fire")}</kbd>}
        </button>
        {LV_SLOTS.map((q) => {
          // 잠금(12월 7일) — 직업 레벨 · 연마로 연다. 칸 글자는 모자란 조건 하나만 짧게(와이번 나이트 칸과 같은 꼴)
          const D = LV_SKILLS[q.s], lock = lvLock(v, q.s), cd = v.cd[q.s] || 0, cost = v.cost[q.s] || 0, need = v.p <= 0 || v.p < cost;
          return (
            <button key={q.s} type="button" className={`gm-skill ${lock ? "lock" : ""} ${!lock && (cd > 0 || need) ? "wait" : ""}`} disabled={!!lock} onPointerDown={(e) => { e.preventDefault(); onUse(q.s); }} title={lock || `${D.name} — 수압 ${cost}`}>
              <span className="gm-ico" style={leviathanIconStyle(q.s, 48)}>{!lock && cd > 0 && <b>{cd >= 10 ? Math.ceil(cd) : cd.toFixed(1)}</b>}</span>
              <span className="gm-label">{lock ? lockShort(v, q.s) : D.name}</span>
              {key(q.act) && <kbd>{key(q.act)}</kbd>}
            </button>
          );
        })}
      </div>
  );
  if (part === "skills") return <div className="gm-bar side">{skills}</div>;
  return (
    <div className="gm-bar lv-bar">
      <div className="gm-top">
        <span className="gm-name">{LEVIATHAN_NAME} <em>{LEVIATHAN_TITLE}</em></span>
        <LeviathanPressure v={v} />
      </div>
      {part !== "stat" && skills}
      <p className="gm-notes">{notes.join(" · ")}</p>
    </div>
  );
}
