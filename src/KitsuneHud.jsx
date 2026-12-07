import { KITSUNE_NAME, KITSUNE_TITLE, KS_SLOTS, KS_SKILLS, KS_CLAW, KS_FINISH, KS_FOX, ksLock } from "./game/kitsuneData.js";
import { kitsuneIconStyle } from "./game/kitsuneArt.js";

/* Kitsune 009 칸(12월 7일 — 격자 연습장에만) — 요력 줄 · 꼬리 단계 · 스킬(누르면 쓴다). 틀은 다른 히든 직업 칸(.gm-bar)과 같다.
   현신 중에는 F 칸이 천호멸살로 바뀌고 남은 시간을 보인다 */
export function KitsuneFox({ v }) {
  const aw = v.aw > 0 || v.fin || v.awCast > 0;
  return (
    <span className={`ks-fox ${aw ? "aw" : ""}`} aria-label={`요력 ${Math.floor(v.fox)}/${KS_FOX.max}`}>
      <i><span style={{ width: `${(v.fox / KS_FOX.max) * 100}%` }} />{[25, 50, 75].map((n) => <u key={n} style={{ left: `${n}%` }} />)}</i>
      <b>요력 {Math.floor(v.fox)}<small>/{KS_FOX.max}</small></b>
    </span>
  );
}

export function KitsuneBar({ v, keyOf: key, onUse, onFire }) {
  const notes = [v.aw > 0 ? `구미현신 ${v.aw.toFixed(1)}초` : v.awCast > 0 ? "현신 발동 중" : `꼬리 ${v.tails}`,
    !(v.aw > 0) && v.tier.atk > 0 && `공격 +${Math.round(v.tier.atk * 100)}%`, !(v.aw > 0) && v.tier.spd > 0 && `이동 +${Math.round(v.tier.spd * 100)}%`,
    `${KS_CLAW.name} ${v.combo + 1}타`, v.chain > 0 && `연계 ${v.chain.toFixed(1)}초`, v.dodge && "회피", v.low > 0 && `요력 획득 절반 ${v.low.toFixed(1)}초`].filter(Boolean);
  return (
    <div className="gm-bar ks-bar">
      <div className="gm-top">
        <span className="gm-name">{KITSUNE_NAME} <em>{KITSUNE_TITLE}</em></span>
        <KitsuneFox v={v} />
      </div>
      <div className="gm-skills">
        <button type="button" className="gm-skill" onPointerDown={(e) => { e.preventDefault(); onFire(); }} title={`${KS_CLAW.name} — 기본 공격 3연타`}>
          <span className="gm-ico" style={kitsuneIconStyle("fire", 48)} />
          <span className="gm-label">{KS_CLAW.name}</span>
          {key("fire") && <kbd>{key("fire")}</kbd>}
        </button>
        {KS_SLOTS.map((q) => {
          const fin = q.s === "awaken" && v.aw > 0, D = KS_SKILLS[q.s], lock = ksLock(v.lv, q.s);
          const cd = fin ? 0 : q.s === "dash" && v.aw > 0 ? (v.dch > 0 ? 0 : 1) : v.cd[q.s] || 0, cost = fin ? 0 : v.cost[q.s] || 0;
          const need = fin ? v.aw < KS_FINISH.need : v.fox < cost && !(q.s === "ambush" && v.chain > 0);
          return (
            <button key={q.s} type="button" className={`gm-skill ${lock ? "lock" : ""} ${!lock && (cd > 0 || need) ? "wait" : ""}`} disabled={!!lock}
              onPointerDown={(e) => { e.preventDefault(); onUse(q.s); }} title={lock || `${fin ? KS_FINISH.name : D.name} — 요력 ${cost}`}>
              <span className="gm-ico" style={kitsuneIconStyle(fin ? "finish" : q.s, 48)}>{!lock && cd > 0 && !(q.s === "dash" && v.aw > 0) && <b>{cd >= 10 ? Math.ceil(cd) : cd.toFixed(1)}</b>}</span>
              <span className="gm-label">{lock ? `레벨 ${D.lv}` : fin ? KS_FINISH.name : q.s === "dash" && v.aw > 0 ? `${D.name} ${v.dch}` : D.name}</span>
              {key(q.act) && <kbd>{key(q.act)}</kbd>}
            </button>
          );
        })}
      </div>
      <p className="gm-notes">{notes.join(" · ")}</p>
    </div>
  );
}
