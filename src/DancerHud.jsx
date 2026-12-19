import { FLAME_ID, FLAME_NAME, FLAME_TITLE, FROST_NAME, FROST_TITLE, FL_SLOTS, FR_SLOTS, FL_SKILLS, FR_SKILLS, FL_BASIC, FR_BASIC, FL_FLOWER, FR_TIERS, FR_TEMP_ACTS, FR_REM } from "./game/dancerData.js";
import { dcReOn } from "./game/dancerJob.js";
import { dancerIconStyle, tierColor } from "./game/dancerArt.js";

/* 히든 직업 010 · 011 칸(12월 18일 — 격자 연습장에만). 틀은 다른 히든 직업 칸(.gm-bar)과 같다.
   010 — 이름 줄 아래 피안화 12칸(빈 윤곽 봉오리 · 채운 꽃 만개 · 옅은 꽃 시듦 임박), R 칸에 지금 태울 수 있는 꽃 수.
   011 — 지금 온도 · 초당 소모 · 예약 온도, 남은 생존 3초 미만이면 숫자가 깜박인다(회복 · 외부 피해를 뺀 예상). 온도 8칸은 눌러도 고른다 */
function Flowers({ v }) {
  const fl = v.fl || [];
  return (
    <span className="dc-flowers" aria-label={`피안화 ${fl.length}/${FL_FLOWER.max}`}>
      {Array.from({ length: FL_FLOWER.max }, (_, i) => {
        const f = fl[i], age = f ? f[3] / 1000 : 0, left = FL_FLOWER.mature + FL_FLOWER.life - age;
        const cls = !f ? "" : left < FL_FLOWER.wilt ? "wilt" : age >= FL_FLOWER.mature ? "full" : "bud";
        return <i key={i} className={cls} />;
      })}
      <b>피안화 {fl.length}<small>/{FL_FLOWER.max}</small></b>
    </span>
  );
}
function Temp({ v, keyOf: key, onTemp }) {
  const T = FR_TIERS[v.tier] || FR_TIERS[0], warn = v.surv > 0 && v.surv < 3;
  return (
    <span className="dc-temp">
      <span className="dc-now">
        <b style={{ color: tierColor(v.tier) }}>{T.c}</b>
        <small>{T.drain ? `초당 −${(T.drain / 100).toFixed(1)}%` : v.tier === 0 ? "쉬면 회복" : "소모 없음"} · ×{T.mul} · 사람 ×{T.pvp}</small>
        {v.pend >= 0 && <small className="dc-pend">예약 {FR_TIERS[v.pend].c}</small>}
        {v.surv > 0 && <small className={warn ? "dc-warn" : ""} title="회복과 다른 피해를 뺀 예상입니다">생존 {v.surv.toFixed(1)}초</small>}
        <small title="얼음꽃 — 낙화귀원이 거두고 만화동천 종화가 피해에 더합니다">얼음꽃 {v.rem || 0}/{FR_REM.max}</small>
      </span>
      <span className="dc-tiers">
        {FR_TIERS.map((q, i) => (
          <button key={i} type="button" className={`${i === v.tier ? "on" : ""} ${i === v.pend ? "pend" : ""}`}
            onPointerDown={(e) => { e.preventDefault(); onTemp(i); }} title={`${q.c} — 피해 ×${q.mul} · 사람에게 ×${q.pvp}${q.drain ? ` · 초당 최대 체력 ${(q.drain / 100).toFixed(1)}%` : ""}`}>
            {q.c.replace("℃", "")}{key && <kbd>숫자판 {i + 1}{key(FR_TEMP_ACTS[i]) ? ` · ${key(FR_TEMP_ACTS[i])}` : ""}</kbd>}
          </button>
        ))}
      </span>
    </span>
  );
}

export function DancerBar({ v, keyOf: key, onUse, onFire, onTemp, part }) {   // part: "stat"(상태) · "skills"(기술 칸만) · 없으면 둘 다(연습장)
  const fl = v.job === FLAME_ID, slots = fl ? FL_SLOTS : FR_SLOTS, SK = fl ? FL_SKILLS : FR_SKILLS, basic = fl ? FL_BASIC : FR_BASIC;
  const notes = [v.ultCast > 0 ? (fl ? "변신 중" : "만화동천 개방") : v.ult > 0 ? (fl ? `화신강림 ${v.ult.toFixed(1)}초` : v.ultEnd > 0 ? "종화 — 납도 중" : `만화동천 ${v.ult.toFixed(1)}초 · 꽃 ${v.bloom || 0} · G 로 종화`) : "",
    `${basic.name} ${v.combo + 1}타`, v.lockK === "frRebirthFail" ? "반격 실패 — 빈틈" : v.lock > 0 && "시전 중", v.mirror && "화경전생"].filter(Boolean);
  const skills = (
    <div className="gm-skills">
      <button type="button" className="gm-skill" onPointerDown={(e) => { e.preventDefault(); onFire(); }} title={`${basic.name} — 기본 공격 3연타`}>
        <span className="gm-ico" style={dancerIconStyle(v.job, "fire", 48)} />
        <span className="gm-label">{basic.name}</span>
        {key("fire") && <kbd>{key("fire")}</kbd>}
      </button>
      {slots.map((q) => {
        const D = SK[q.s], cd = v.cd[q.s] || 0, burn = q.s === "flBurn", re = !fl && dcReOn(v, q.s);   // 011 다시 누르기 창이 열린 칸은 대기 중이어도 밝게
        const empty = burn && !(v.fl || []).length;
        return (
          <button key={q.s} type="button" className={`gm-skill ${(cd > 0 || empty) && !re ? "wait" : ""} ${re ? "dc-re" : ""} ${q.s.endsWith("Weapon") ? "dc-wpn" : ""}`}
            onPointerDown={(e) => { e.preventDefault(); onUse(q.s); }} title={re ? `${D.name} — 다시 누르기` : D.name}>
            <span className="gm-ico" style={dancerIconStyle(v.job, q.s, 48)}>{re ? <b>▶</b> : cd > 0 ? <b>{cd >= 10 ? Math.ceil(cd) : cd.toFixed(1)}</b> : burn ? <b>{(v.fl || []).length}</b> : q.s === "frRecall" && v.rem ? <b>{v.rem}</b> : null}</span>
            <span className="gm-label">{D.name}</span>
            {key(q.act) && <kbd>{key(q.act)}</kbd>}
          </button>
        );
      })}
    </div>
  );
  if (part === "skills") return <div className="gm-bar side">{skills}</div>;
  return (
    <div className={`gm-bar dc-bar ${fl ? "dc-flame" : "dc-frost"}`}>
      <div className="gm-top">
        <span className="gm-name">{fl ? FLAME_NAME : FROST_NAME} <em>{fl ? FLAME_TITLE : FROST_TITLE}</em></span>
        {fl ? <Flowers v={v} /> : <Temp v={v} keyOf={key} onTemp={onTemp} />}
      </div>
      {part !== "stat" && skills}
      <p className="gm-notes">{notes.join(" · ")}</p>
    </div>
  );
}
