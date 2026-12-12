import { KITSUNE_NAME, KITSUNE_TITLE, KS_SLOTS, KS_SKILLS, KS_CLAW, KS_FOX, ksLock } from "./game/kitsuneData.js";
import { kitsuneIconStyle } from "./game/kitsuneArt.js";

/* Kitsune 009 칸(12월 7일 — 격자 연습장에만) — 요력 줄 · 꼬리 단계 · 스킬(누르면 쓴다). 틀은 다른 히든 직업 칸(.gm-bar)과 같다.
   쌍월귀환을 쓰고 3초 동안은 SHIFT 칸이 「귀환」으로 바뀐다 */
export function KitsuneFox({ v }) {
  const aw = v.aw > 0 || v.awCast > 0;
  return (
    <span className={`ks-fox ${aw ? "aw" : ""}`} aria-label={`요력 ${Math.floor(v.fox)}/${KS_FOX.max}`}>
      <i><span style={{ width: `${(v.fox / KS_FOX.max) * 100}%` }} />{[25, 50, 75].map((n) => <u key={n} style={{ left: `${n}%` }} />)}</i>
      <b>요력 {Math.floor(v.fox)}<small>/{KS_FOX.max}</small></b>
    </span>
  );
}

export function KitsuneBar({ v, keyOf: key, onUse, onFire, part }) {   // part: "stat"(요력 · 메모) · "skills"(스킬 칸만) · 없으면 둘 다(연습장) — 레비아탄 칸과 같은 꼴
  const notes = [v.aw > 0 ? `구미현신 ${v.aw.toFixed(1)}초` : v.awCast > 0 ? "현신 발동 중" : `꼬리 ${v.tails}`,
    !(v.aw > 0) && v.tier.atk > 0 && `공격 +${Math.round(v.tier.atk * 100)}%`, !(v.aw > 0) && v.tier.spd > 0 && `이동 +${Math.round(v.tier.spd * 100)}%`,
    `${KS_CLAW.name} ${v.combo + 1}타`, v.ctr && (v.ctr.ok ? "반격" : "반격 자세"), v.low > 0 && `요력 획득 절반 ${v.low.toFixed(1)}초`].filter(Boolean);
  const skills = (
      <div className="gm-skills">
        <button type="button" className="gm-skill" onPointerDown={(e) => { e.preventDefault(); onFire(); }} title={`${KS_CLAW.name} — 기본 공격 3연타(현신 5연타)`}>
          <span className="gm-ico" style={kitsuneIconStyle("fire", 48)} />
          <span className="gm-label">{KS_CLAW.name}</span>
          {key("fire") && <kbd>{key("fire")}</kbd>}
        </button>
        {KS_SLOTS.map((q) => {
          const re = q.s === "moon" && v.moon > 0, D = KS_SKILLS[q.s], lock = ksLock(v.lv, q.s);
          const cd = re ? 0 : v.cd[q.s] || 0, cost = re ? 0 : v.cost[q.s] || 0, need = !re && v.fox < cost;
          return (
            <button key={q.s} type="button" className={`gm-skill ${lock ? "lock" : ""} ${!lock && (cd > 0 || need) ? "wait" : ""}`} disabled={!!lock}
              onPointerDown={(e) => { e.preventDefault(); onUse(q.s); }} title={lock || `${D.name} — 요력 ${cost}`}>
              <span className="gm-ico" style={kitsuneIconStyle(q.s, 48)}>{!lock && (re ? <b>{v.moon.toFixed(1)}</b> : cd > 0 && <b>{cd >= 10 ? Math.ceil(cd) : cd.toFixed(1)}</b>)}</span>
              <span className="gm-label">{lock ? `레벨 ${D.lv}` : re ? "귀환" : D.name}</span>
              {key(q.act) && <kbd>{key(q.act)}</kbd>}
            </button>
          );
        })}
      </div>
  );
  if (part === "skills") return <div className="gm-bar side">{skills}</div>;
  return (
    <div className="gm-bar ks-bar">
      <div className="gm-top">
        <span className="gm-name">{KITSUNE_NAME} <em>{KITSUNE_TITLE}</em></span>
        <KitsuneFox v={v} />
      </div>
      {part !== "stat" && skills}
      <p className="gm-notes">{notes.join(" · ")}</p>
    </div>
  );
}
