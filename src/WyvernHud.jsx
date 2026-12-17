import { SLASH, WYVERN, WYVERN_NAME, WYVERN_TITLE, WY_SLOTS, WY_SKILLS, WY_CLAW, WY_BLOOD, wyCost } from "./game/wyvernData.js";
import { wyLock } from "./game/wyvernJob.js";
import { wyvernIconStyle } from "./game/wyvernArt.js";
import { WYVERN_ICON } from "./game/wyvernPxData.js";

/* 11월 24일 — 격자 연습장(Sandbox.jsx)에서 옮겼다. 실제 게임(RpgView.jsx)도 같은 칸을 쓴다 */
/* Wyvern Knight 006 칸 — 용혈 줄 · 스킬 아홉(누르면 쓴다) · 상태. 그림은 직접 그린 도트 시트(wy_icons) */
export function WyvernBar({ v, keyOf: key, onUse, onFire, part, children, hint }) {   // part: "stat"(용혈 · 메모) · "skills"(스킬 칸만) · 없으면 둘 다(연습장)
  const full = v.blood >= v.max;
  const notes = [
    v.u ? `와이번 ${Math.ceil(v.u.left)}초` : "와이번 없음",
    v.aw > 0 && `역린 해방 ${v.aw.toFixed(1)}초`,
    v.sc && `용린 ${v.sc.left.toFixed(1)}초 · 반격 ${v.sc.n}`,
    v.sync ? "진룡 동조" : v.wing ? "해방 날개 잔상" : v.tint === "line" && "붉은 비늘",
  ].filter(Boolean);
  const skills = (
    <div className="gm-skills">
      <button type="button" className="gm-skill" onPointerDown={(e) => { e.preventDefault(); onFire(); }} title={`${WY_CLAW.name} — 근접 기본 공격 · 맞히면 용혈 +${WY_BLOOD.claw}`}>
        <span className="gm-ico" style={wyvernIconStyle(WYVERN_ICON.claw, 48)} />
        <span className="gm-label">{WY_CLAW.name}</span>
        {key("fire") && <kbd>{key("fire")}</kbd>}
      </button>
      {WY_SLOTS.map((q) => {
        const S = WY_SKILLS[q.s], lock = wyLock({ lv: v.lv }, q.s), cd = v.cd[q.s] || 0, cost = wyCost(q.s, v.lv, v.aw > 0), need = v.blood < cost;
        return (
          <button key={q.s} type="button" className={`gm-skill ${lock ? "lock" : ""} ${!lock && (cd > 0 || need) ? "wait" : ""}`} disabled={!!lock} onPointerDown={(e) => { e.preventDefault(); onUse(q.s); }}
            title={lock || `${S.name} — 용혈 ${cost}`}>
            <span className="gm-ico" style={wyvernIconStyle(WYVERN_ICON[q.s], 48)}>{!lock && cd > 0 && <b>{cd >= 10 ? Math.ceil(cd) : cd.toFixed(1)}</b>}
              {/* 역린 해방 중 천공강습 남은 횟수(WY_ASSAULT.awake) — 해방 중 대기 없으면 2, 두 번째 기회가 열려 있으면 1 */}
              {!lock && q.s === "assault" && (v.as2 > 0 || (v.aw > 0 && cd <= 0)) && <i className="wy-charge">{v.as2 > 0 ? 1 : 2}</i>}</span>
            <span className="gm-label">{lock ? `레벨 ${WYVERN.unlock[q.s]}` : S.short || S.name}</span>
            {key(q.act) && <kbd>{key(q.act)}</kbd>}
          </button>
        );
      })}
      {children}
    </div>
  );
  if (part === "skills") return <div className="gm-bar side">{skills}</div>;
  return (
    <div className="gm-bar">
      <div className="gm-top">
        <span className="gm-name">{WYVERN_NAME} <em>{WYVERN_TITLE} · 직업 레벨 {v.lv}</em></span>
        <span className="nc-soul wy-blood" aria-label={`용혈 ${v.blood}/${v.max}`}>
          <i><span style={{ width: `${(v.blood / v.max) * 100}%` }} /></i>
          <b className={full ? "full" : ""}>용혈 {Math.floor(v.blood)}</b>
        </span>
      </div>
      {part !== "stat" && skills}
      <p className="gm-notes">{notes.join(" · ")}{hint && <> · {hint}</>}</p>
    </div>
  );
}

// 염룡일섬 24칸 도트 아이콘. 스킬판과 설명 창에서 같이 쓴다.
// 한 칸이 한 픽셀. 불꽃이 검등 쪽으로만 뻗도록 칼날과 불씨를 따로 찍는다.
const slashPixels = [
  "........................",
  "........................",
  "...................rrw..",
  ".............r....roww..",
  ".......o....ro...royw...",
  "......r....ro...royw....",
  "..........roo..roywwr...",
  "....r.....ryo.roywwr..r.",
  "....ro...royoroywwr..o..",
  "....ro..royooywwwr.rr...",
  "...roo.royooywwwrroo....",
  "...ryoroyooywwwroyy.....",
  "...roooygoywwwroyor..o..",
  "....rgggywwwrooyor......",
  "..r..bgggwwrooyrr...r...",
  ".....dbgggrooorr..ro....",
  ".....sdbggggrrr.........",
  "....sgs.dbggg..r........",
  "...sgs...dbgg...o.......",
  "..rgs......db...........",
  "..ggr...................",
  "..rb....................",
  "........................",
  "........................",
];
const slashColors = { r: "#ab2931", o: "#f25521", y: "#ffa83b", w: "#fff2b5", g: "#e9b269", b: "#944535", d: "#160d17", s: "#713640" };
const slashIcon = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" shape-rendering="crispEdges">
  <defs><pattern id="p" width="4" height="4" patternUnits="userSpaceOnUse"><path fill="#2d131a" d="M0 0h4v4H0z"/><path fill="#491c25" d="M0 0h2v2H0zM2 2h2v2H2z"/></pattern></defs>
  <rect width="24" height="24" fill="#5a202a"/><rect x="1" y="1" width="22" height="22" fill="url(#p)"/>
  ${Object.entries(slashColors).map(([id, color]) => {
    const path = slashPixels.map((row, y) => [...row].map((ch, x) => ch === id ? `M${x} ${y}h1v1h-1z` : "").join("")).join("");
    return `<path fill="${color}" d="${path}"/>`;
  }).join("")}
</svg>`);
export const wySkillIcon = (s, size) => s === "slash"
  ? { width: size, height: size, backgroundImage: `url("data:image/svg+xml,${slashIcon}")`, backgroundSize: "cover", imageRendering: "pixelated" }
  : wyvernIconStyle(WYVERN_ICON[s], size);

export function SlashButton({ v, hotkey, onSlash }) {
  const cd = v.cd.slash || 0;
  const wait = !v.charge && (cd > 0 || (v.aw <= 0 && v.blood < SLASH.cost));
  const name = v.aw > 0 ? "진·염룡일섬" : SLASH.name;
  return (
    <button type="button" className={`gm-skill ${!v.sync ? "lock" : wait ? "wait" : ""}`}
      aria-label={name} title={v.sync ? `${name} · 길게 눌렀다 떼기` : "총 연마 150 필요"} disabled={!v.sync}
      style={{ touchAction: "none", userSelect: "none", WebkitTouchCallout: "none", borderColor: v.charge ? "#ffad48" : undefined }}
      onContextMenu={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        onSlash("start", e.pointerId);
      }}
      onPointerUp={(e) => onSlash("release", e.pointerId)}
      onLostPointerCapture={(e) => onSlash("cancel", e.pointerId)}>
      <span className="gm-ico" style={wySkillIcon("slash", 48)}>
        {cd > 0 && <b>{cd >= 10 ? Math.ceil(cd) : cd.toFixed(1)}</b>}
      </span>
      <span className="gm-label">{v.charge || name}</span>
      {hotkey && <kbd>{hotkey}</kbd>}
    </button>
  );
}
