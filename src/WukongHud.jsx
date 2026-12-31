import { WUKONG_NAME, WUKONG_TITLE, WK_SLOTS, WK_SKILLS, WK_BASIC, WK_FORMS, WK_FORM, WK_RAGE } from "./game/wukongData.js";
import { hjLock, hjShort } from "./game/hiddenLock.js";
import { wukongIconStyle } from "./game/wukongArt.js";

/* WUKONG 013 칸 — 분노 줄(100 이면 남은 시간) · 봉 형태 · 스킬(누르면 쓴다). 틀은 다른 히든 직업 칸(.gm-bar)과 같다.
   천근추와 대소여의는 누르고 있는 칸이라 뗌(onUp)도 보낸다. 대소여의 칸의 숫자는 전용 공격 대기다 */
const HOLD = { heavy: 1, form: 1 };
export function WukongBar({ v, keyOf: key, onUse, onUp, onFire, part }) {   // part: "stat"(이름 · 분노) · "skills"(스킬 칸만) · 없으면 둘 다(연습장) — 체크메이터 칸과 같은 꼴
  const full = v.maxT > 0, bonus = Math.round(WK_RAGE.tiers[v.tier][1] * 100), F = WK_FORMS[v.form];
  const skills = (
      <div className="gm-skills">
        <button type="button" className="gm-skill" onPointerDown={(e) => { e.preventDefault(); onFire(); }} title={`${WK_BASIC.name} — 기본 공격`}>
          <span className="gm-ico" style={wukongIconStyle("fire", 48)} />
          <span className="gm-label">{WK_BASIC.name}</span>
          {key("fire") && <kbd>{key("fire")}</kbd>}
        </button>
        {WK_SLOTS.map((q) => {
          const D = WK_SKILLS[q.s], now = v.act === q.s, more = now && v.more, cd = now ? 0 : q.s === "form" ? v.cd.atk : v.cd[q.s] || 0, up = HOLD[q.s] ? () => onUp(q.s) : undefined;
          const lock = hjLock("wukong", v, q.s);   // 직업 레벨 · 연마로 연다(12월 31일)
          return (
            <button key={q.s} type="button" disabled={!!lock} className={`gm-skill ${lock ? "lock" : cd > 0 ? "wait" : ""} ${more ? "wk-more" : ""}`} onPointerDown={(e) => { e.preventDefault(); onUse(q.s); }} onPointerUp={up} onPointerLeave={up} onPointerCancel={up} title={lock || (D.name)}>
              <span className="gm-ico" style={wukongIconStyle(q.s, 48)}>{cd > 0 ? <b>{cd >= 10 ? Math.ceil(cd) : cd.toFixed(1)}</b> : more && q.s === "heavy" ? <b>{Math.round(v.charge * 100)}</b> : null}</span>
              <span className="gm-label">{lock ? hjShort("wukong", v, q.s) : q.s === "form" ? WK_FORM[F.id].name : D.name}</span>
              {key(q.act) && <kbd>{key(q.act)}</kbd>}
            </button>
          );
        })}
      </div>
  );
  if (part === "skills") return <div className="gm-bar side wk-bar">{skills}</div>;
  return (
    <div className="gm-bar wk-bar">
      <div className="gm-top">
        <span className="gm-name">{WUKONG_NAME} <em>{WUKONG_TITLE}</em></span>
        <span className={`wk-rage ${full ? "on" : ""}`} role="img" aria-label={`분노 ${Math.floor(v.rage)}`}><i style={{ width: `${full ? (v.maxT / WK_RAGE.hold) * 100 : v.rage}%` }} /></span>
      </div>
      {part !== "stat" && skills}
      <p className="gm-notes">{[full ? `분노 100 · ${v.maxT.toFixed(1)}초` : `분노 ${Math.floor(v.rage)}`, bonus > 0 && `공격력 +${bonus}%`, F.name, v.cd.form > 0 && `전환 ${v.cd.form.toFixed(1)}초`].filter(Boolean).join(" · ")}</p>
    </div>
  );
}
