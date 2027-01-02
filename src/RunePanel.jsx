/* 룬 탭 — 스탯 창 안(12월 11일 사용자 그림). 왼쪽 룬 목록 · 오른쪽 마법진(마름모 네 칸 + 가운데 핵).
   끼우기 전에는 칸 · 홈이 어둡고, 끼우면 칸이 룬 색으로 빛나고 홈에 양 끝 룬 색 빛이 흐른다.
   판정은 하지 않는다 — 바꾸기는 모두 act("rune", {op, u, slot, line}) 로 보낸다(rune.js runeInput) */
import { useState, useEffect } from "react";
import { RUNES, RUNE_SUBS, RUNE, RUNE_SLOTS, RUNE_LINKS, RUNE_UNIQUE, runeVal, runeCost, interText } from "./game/runeData.js";
import { MAT_BY_ID } from "./game/itemData.js";

const won = (n) => n.toLocaleString("ko-KR");
const pct = (v, p) => `${Math.round(v * 10) / 10}${p ? "%p" : "%"}`;
const mainText = (q) => { const R = RUNES[q.k]; return `${R.stat} ${pct(runeVal(q.k, q.l), R.p)}`; };
const subText = (s) => { const S = RUNE_SUBS[s[0]]; return `${S.name} ${pct(s[1] / 10, S.p)}`; };
const GRAY = "#6d6150";
const ROLL = { min: 900, max: 3000, tick: 60, glow: 1400 };   // 다시 뽑기 연출 — 최소 · 최대 돌기(ms) · 글자 바뀌는 간격 · 빛 번지는 시간

/* 룬 그림 — 사용자 그림은 예시(12월 11일 사용자 「질감 신경써서」). 팔각으로 깎은 돌: 바깥 테 · 빛 받는 면(왼쪽 위 밝게) · 가운데 판에 새긴 문양.
   돌결은 feTurbulence 잡음을 판에 얹고, 새긴 문양은 어두운 홈 위로 룬 색 빛이 번진다. 그라디언트 · 필터는 RuneDefs 한 번만 둔다 */
const GLYPH = [
  "M11 25L25 11M11 11L25 25M15 9h6",                               // 전투 — 엇갈린 칼
  "M8 18Q18 8 28 18Q18 28 8 18M18 15v6",                            // 예리 — 눈
  "M20 7L13 19h6l-3 10 8-13h-6z",                                   // 일격 — 번개
  "M10 11l6 7-6 7M18 11l6 7-6 7",                                   // 속공 — 겹 화살촉
  "M18 7v22M11 13l7 5 7-5M12 24h12",                                // 집중 — 모이는 선
  "M18 7v21M12 14l6-7 6 7M13 22l5 3 5-3",                           // 사냥 — 화살
  "M18 29V12M18 19l-6-5M18 23l6-5M18 12l-4-5M18 12l4-5",            // 생명 — 나무
  "M11 9h14v9q0 7-7 11q-7-4-7-11zM18 13v11",                        // 수호 — 방패
  "M18 7Q26 17 26 21a8 8 0 01-16 0Q10 17 18 7M18 17v8M14 21h8",     // 재생 — 물방울
  "M8 13h12a3 3 0 10-3-3M8 19h17a3 3 0 11-3 3M8 25h9",              // 신속 — 바람
  "M10 15h16v12H10zM9 11h18v4H9zM18 11v16M18 11q-6-6-6 0M18 11q6-6 6 0",   // 장난꾸러기 — 선물 상자(크리스마스)
  "M18 6l3.5 7.5 8 1-6 5.5 1.6 8L18 24l-7.1 4 1.6-8-6-5.5 8-1z",      // 별 배달부 — 별(크리스마스)
];
const oct = (r, cx = 18, cy = 18) => Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + (i * Math.PI) / 4; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const pts = (a) => a.map((q) => q.join(",")).join(" ");
const mix = (hex, t, to = 0) => {   // t 만큼 검정(0) · 흰색(255) 쪽으로
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (to - v) * t));
  return `rgb(${c.join(",")})`;
};
const O = oct(16), I = oct(10);
// 면 밝기 — 빛은 왼쪽 위에서 온다
const FACE = Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + (i * Math.PI) / 4 + Math.PI / 8; return Math.cos(a - (-Math.PI * 3) / 4); });

export function RuneDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <filter id="rn-tex" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="7" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 1" />
        </filter>
        <filter id="rn-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.4" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="rn-soft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6" /></filter>
        <filter id="rn-aura" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="3.2" /></filter>
        <clipPath id="rn-clip"><polygon points={pts(I)} /></clipPath>
        <radialGradient id="rn-core" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff3d6" stopOpacity="0.95" /><stop offset="0.45" stopColor="#e3c48a" stopOpacity="0.55" /><stop offset="1" stopColor="#e3c48a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="rn-bg" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#3b2b18" /><stop offset="0.7" stopColor="#24190e" /><stop offset="1" stopColor="#170f08" />
        </radialGradient>
        {RUNES.map((R, k) => (
          <radialGradient key={k} id={`rn-g${k}`} cx="35%" cy="30%" r="80%">
            <stop offset="0" stopColor={mix(R.col, 0.35, 255)} /><stop offset="0.55" stopColor={R.col} /><stop offset="1" stopColor={mix(R.col, 0.55)} />
          </radialGradient>
        ))}
      </defs>
    </svg>
  );
}

// 돌 하나 — 36×36 칸 기준. glow 면 새긴 문양이 빛난다(낀 룬)
export function RuneGem({ k, glow }) {
  if (k == null) return <polygon points={pts(oct(13))} fill="rgba(20,14,8,0.6)" stroke={GRAY} strokeWidth="1.2" strokeDasharray="2 2" />;
  const R = RUNES[k];
  return (
    <g className={glow ? "rune-lit" : ""}>
      {glow && <polygon className="rune-aura" points={pts(oct(17))} fill={mix(R.col, 0.25, 255)} filter="url(#rn-aura)" />}
      <polygon points={pts(O)} fill={mix(R.col, 0.72)} stroke="#140d07" strokeWidth="1.2" />
      {O.map((q, i) => {
        const n = O[(i + 1) % 8], f = FACE[i];
        return <polygon key={i} points={pts([q, n, I[(i + 1) % 8], I[i]])} fill={f > 0 ? mix(R.col, 0.3 * f, 255) : mix(R.col, -0.45 * f)} />;
      })}
      <polygon points={pts(I)} fill={`url(#rn-g${k})`} />
      <rect x="6" y="6" width="24" height="24" filter="url(#rn-tex)" clipPath="url(#rn-clip)" opacity="0.38" style={{ mixBlendMode: "multiply" }} />
      <g transform="translate(18 18) scale(0.52) translate(-18 -18)" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={GLYPH[k]} stroke="rgba(20,10,4,0.75)" strokeWidth="3.6" transform="translate(0.8 1)" />
        <path d={GLYPH[k]} stroke={glow ? "#fff6dc" : mix(R.col, 0.5, 255)} strokeWidth="2" filter={glow ? "url(#rn-glow)" : undefined} />
      </g>
      <polyline points={pts([O[4], O[5], O[6]])} fill="none" stroke="rgba(255,250,235,0.55)" strokeWidth="0.8" />
      {glow && <polygon className="rune-inner" points={pts(I)} fill={mix(R.col, 0.6, 255)} style={{ mixBlendMode: "screen" }} />}
    </g>
  );
}

export function RuneIcon({ k, size = 34, lv, glow }) {
  return (
    <span className="rune-ic" style={{ width: size, height: size }}>
      <svg viewBox="0 0 36 36" width={size} height={size} aria-hidden="true" style={{ overflow: "visible" }}><RuneGem k={k} glow={glow} /></svg>
      {lv != null && <small>+{lv}</small>}
    </span>
  );
}

/* 마법진 판 — 바깥 이중 고리 사이에 룬 문양이 돌고(천천히), 안쪽 고리 · 팔각별이 반대로 돈다. 가운데 핵은 낀 룬 수만큼 밝아진다.
   칸과 칸 · 칸과 핵을 잇는 홈에, 낀 룬의 빛이 흐른다. 새로 낀 칸은 빛이 터지며 퍼진다(key 가 바뀌면 다시 그려 애니메이션이 돈다) */
const POS = [[150, 54], [54, 150], [246, 150], [150, 246]];
const C = 150;
const RING = Array.from({ length: 30 }, (_, i) => i);

function Board({ slots, pick, onSlot }) {
  const n = slots.filter(Boolean).length;
  const col = (i) => (slots[i] ? RUNES[slots[i].k].col : null);
  const half = (a, b, i) => {
    const [x1, y1] = POS[a], [x2, y2] = POS[b], mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return i ? [mx, my, x2, y2] : [x1, y1, mx, my];
  };
  const lit = n / 4;
  return (
    <svg className={`rune-board ${n === 4 ? "full" : ""}`} viewBox="0 0 300 300" role="group" aria-label="룬 마법진">
      <circle cx={C} cy={C} r="146" fill="url(#rn-bg)" />
      <circle cx={C} cy={C} r="146" fill="none" stroke="#e3c48a" strokeOpacity={0.15 + 0.25 * lit} strokeWidth="8" filter="url(#rn-soft)" />
      {/* 바깥 고리 — 두 줄 사이에 문양이 돈다 */}
      <g className="rune-spin">
        <circle cx={C} cy={C} r="142" fill="none" stroke="#d6ba8c" strokeOpacity="0.7" strokeWidth="1" />
        <circle cx={C} cy={C} r="126" fill="none" stroke="#d6ba8c" strokeOpacity="0.55" strokeWidth="1" />
        {RING.map((i) => (
          <g key={i} transform={`rotate(${i * 12} ${C} ${C}) translate(${C - 5.4} ${C - 139.5}) scale(0.3)`}>
            <path d={GLYPH[i % 10]} fill="none" stroke="#e3c48a" strokeOpacity={0.45 + 0.5 * lit} strokeWidth="3.4" strokeLinecap="round" />
          </g>
        ))}
      </g>
      {/* 안쪽 — 점선 고리 · 팔각별 · 눈금, 반대로 돈다 */}
      <g className="rune-spin-rev">
        <circle cx={C} cy={C} r="112" fill="none" stroke="#d6ba8c" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="1 5" />
        <rect x={C - 74} y={C - 74} width="148" height="148" fill="none" stroke="#d6ba8c" strokeOpacity="0.28" strokeWidth="1" />
        <rect x={C - 74} y={C - 74} width="148" height="148" fill="none" stroke="#d6ba8c" strokeOpacity="0.28" strokeWidth="1" transform={`rotate(45 ${C} ${C})`} />
        <circle cx={C} cy={C} r="58" fill="none" stroke="#d6ba8c" strokeOpacity="0.35" strokeWidth="1" />
        {Array.from({ length: 48 }, (_, i) => <line key={i} x1={C} y1={C - 120} x2={C} y2={C - (i % 4 ? 116 : 112)} stroke="#d6ba8c" strokeOpacity="0.45" strokeWidth="1" transform={`rotate(${i * 7.5} ${C} ${C})`} />)}
      </g>
      {/* 홈 — 어두운 바닥 줄, 낀 룬이면 빛줄이 흐른다 */}
      {RUNE_LINKS.map(([a, b]) => [0, 1].map((i) => {
        const [x1, y1, x2, y2] = half(a, b, i), on = slots[a] && slots[b], c = col(i ? b : a);
        return (
          <g key={`${a}${b}${i}`}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#120c06" strokeWidth="7" strokeLinecap="round" />
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#5a4c3a" strokeWidth="1" />
            {on && <line className="rune-flow" x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth="3" strokeLinecap="round" filter="url(#rn-glow)" />}
          </g>
        );
      }))}
      {POS.map(([x, y], i) => (
        <g key={`s${i}`}>
          <line x1={x} y1={y} x2={C} y2={C} stroke="#120c06" strokeWidth="6" strokeLinecap="round" />
          {slots[i] && <line className="rune-flow" x1={x} y1={y} x2={C} y2={C} stroke={col(i)} strokeWidth="2.4" strokeLinecap="round" filter="url(#rn-glow)" />}
        </g>
      ))}
      {/* 핵 */}
      <circle cx={C} cy={C} r={22 + 14 * lit} fill="url(#rn-core)" opacity={0.25 + 0.75 * lit} className={n ? "rune-core-on" : ""} />
      <rect x={C - 16} y={C - 16} width="32" height="32" transform={`rotate(45 ${C} ${C})`} fill="#2a1e11" stroke="#e3c48a" strokeWidth="1" />
      <rect x={C - 9} y={C - 9} width="18" height="18" transform={`rotate(45 ${C} ${C})`} fill={n ? "#e3c48a" : "none"} fillOpacity={0.25 + 0.5 * lit} stroke="#e3c48a" strokeOpacity="0.7" strokeWidth="1" />
      {/* 칸 */}
      {POS.map(([x, y], i) => {
        const q = slots[i], c = col(i);
        return (
          <g key={i} className={`rune-slot ${pick ? "can" : ""}`} onClick={() => onSlot(i)} role="button" aria-label={`${RUNE_SLOTS[i]} 칸${q ? ` ${RUNES[q.k].name} +${q.l}` : " 빈 칸"}`}>
            <circle cx={x} cy={y} r="34" fill="#1d140b" stroke="#120c06" strokeWidth="3" />
            <circle cx={x} cy={y} r="31" fill="none" stroke={c || "#d6ba8c"} strokeOpacity={q ? 0.9 : 0.4} strokeWidth="1" className="rune-slot-ring" />
            <circle cx={x} cy={y} r="27" fill="none" stroke="#d6ba8c" strokeOpacity="0.25" strokeWidth="1" strokeDasharray="2 3" />
            <g transform={`translate(${x - 23} ${y - 23}) scale(${46 / 36})`}><RuneGem k={q ? q.k : null} glow={!!q} /></g>
            {q && <g key={`b${q.u}`} className="rune-burst"><circle cx={x} cy={y} r="34" fill="none" stroke={c} strokeWidth="4" /><circle cx={x} cy={y} r="30" fill="#fff6dc" /></g>}
            {q && <text x={x + 24} y={y + 32} className="rune-slot-lv">+{q.l}</text>}
          </g>
        );
      })}
    </svg>
  );
}

export default function RunePanel({ hero, act, sheet }) {
  const rn = hero.bag && hero.bag.rn ? hero.bag.rn : { l: [], e: [0, 0, 0, 0] };
  const [sel, setSel] = useState(0);
  /* 다시 뽑기 연출(12월 11일 사용자) — 누르면 그 줄이 슬롯처럼 빠르게 바뀌다가, 서버가 정한 새 값이 가방에 오면(최소 ROLL.min 초 뒤) 멈추며 빛이 번진다.
     돌고 있는 동안은 모든 다시 뽑기 · 강화 단추를 막는다. 값을 정하는 것은 서버뿐 — 화면은 돌릴 글자만 고른다 */
  const [roll, setRoll] = useState(null);   // { u, line, was, at, face, done }
  useEffect(() => {
    if (!roll || roll.done) return undefined;
    const id = setInterval(() => setRoll((r) => {
      if (!r || r.done) return r;
      const q = rn.l.find((x) => x.u === r.u), cur = q && q.s[r.line] ? JSON.stringify(q.s[r.line]) : r.was;
      const age = performance.now() - r.at;
      if ((cur !== r.was && age >= ROLL.min) || age >= ROLL.max) return { ...r, done: true, ok: cur !== r.was };
      const i = Math.floor(Math.random() * RUNE_SUBS.length), S = RUNE_SUBS[i];
      return { ...r, face: `${S.name} ${pct(S.lo + (S.hi - S.lo) * Math.random(), S.p)}` };
    }), ROLL.tick);
    return () => clearInterval(id);
  }, [roll, rn.l]);
  useEffect(() => {   // 빛이 다 번지면 지운다
    if (!roll || !roll.done) return undefined;
    const id = setTimeout(() => setRoll(null), ROLL.glow);
    return () => clearTimeout(id);
  }, [roll]);
  const rolling = !!roll && !roll.done;
  const byU = (u) => rn.l.find((q) => q.u === u) || null;
  const slots = rn.e.map((u) => (u ? byU(u) : null));
  const q = byU(sel);
  const list = [...rn.l].sort((a, b) => (rn.e.includes(b.u) - rn.e.includes(a.u)) || b.l - a.l || a.k - b.k);
  const cap = hero.admin ? RUNE.adminBagMax : RUNE.bagMax;
  const send = (op, more) => act("rune", { op, u: q ? q.u : 0, ...more });
  const onSlot = (i) => {
    if (q && rn.e[i] !== q.u) return send("equip", { slot: i });
    if (slots[i]) setSel(slots[i].u);
  };
  const links = RUNE_LINKS.filter(([a, b]) => slots[a] && slots[b]).map(([a, b]) => ({ a, b, t: interText(slots[a].k, slots[b].k) })).filter((q) => q.t);   // 크리스마스 룬은 상호작용이 없다
  const cost = q && q.l < RUNE.max ? runeCost(q.l + 1) : null;
  const mats = (hero.bag && hero.bag.m) || {};
  const at = q ? rn.e.indexOf(q.u) : -1;

  return (
    <div className="rune-tab">
      <RuneDefs />
      {sheet && <section className="rune-total" aria-label="총 능력치">
        <p><b>총 능력치</b>스탯 · 장비 · 룬 · 칭호 · 펫 · 물약을 모두 더한 값입니다. 밝은 글자는 룬 · 펫 · 칭호의 % 몫입니다.</p>
        <dl>{sheet.main.map(([name, v, r]) => <div key={name}><dt>{name}</dt><dd>{v}{r && <i>{r}</i>}</dd></div>)}</dl>
        {sheet.cond.length > 0 && <>
          <h4>심연 카드 · 조건부</h4>
          <dl className="cond">{sheet.cond.map(([name, v]) => <div key={name}><dt>{name}</dt><dd>{v}</dd></div>)}</dl>
        </>}
        {sheet.more.length > 0 && <dl className="more">{sheet.more.map(([name, v]) => <div key={name}><dt>{name}</dt><dd>{v}</dd></div>)}</dl>}
      </section>}
      <div className="rune-list" role="listbox" aria-label="가진 룬">
        <p className="rune-count">가진 룬 <b>{rn.l.length}</b> / {cap}</p>
        {list.length === 0 && <p className="rpg-stat-rule">아직 룬이 없습니다. 던전 관리인의 룬 던전에서 얻습니다.</p>}
        {list.map((r) => (
          <button type="button" key={r.u} role="option" aria-selected={sel === r.u}
            className={`rune-row ${sel === r.u ? "on" : ""}`} onClick={() => setSel(sel === r.u ? 0 : r.u)}>
            <RuneIcon k={r.k} lv={r.l} glow={rn.e.includes(r.u)} />
            <span className="rune-row-txt">
              <b>{mainText(r)}{rn.e.includes(r.u) && <i>{RUNE_SLOTS[rn.e.indexOf(r.u)]}</i>}</b>
              {r.s.map((s, j) => <em key={j}>{subText(s)}</em>)}
            </span>
          </button>
        ))}
      </div>
      <div className="rune-side">
        <Board slots={slots} pick={!!q} onSlot={onSlot} />
        <p className="rpg-stat-rule">{q ? "끼울 칸을 누르세요." : "룬을 고른 뒤 칸을 누르면 끼웁니다."} 이웃한 두 룬은 서로 효과를 냅니다. 결투장에서도 적용됩니다.</p>
        {links.length > 0 && (
          <div className="rune-links">
            {links.map(({ a, b, t }) => (
              <p key={`${a}${b}`}><span style={{ color: RUNES[slots[a].k].col }}>{RUNES[slots[a].k].short}</span>
                <span style={{ color: RUNES[slots[b].k].col }}>{RUNES[slots[b].k].short}</span>{t}</p>
            ))}
          </div>
        )}
        {q && (
          <div className="rune-detail">
            <div className="rune-detail-head"><RuneIcon k={q.k} size={30} /><b>{RUNES[q.k].name} +{q.l}</b><span>{mainText(q)}</span></div>
            {RUNE_UNIQUE[RUNES[q.k].id] && <p className="rpg-stat-rule">고유 효과 · {RUNE_UNIQUE[RUNES[q.k].id].text}</p>}
            {RUNE.subAt.map((need, j) => {
              const s = q.s[j];
              const mine = roll && roll.u === q.u && roll.line === j;
              return (
                <div key={need} className={`rune-sub ${mine ? (roll.done ? (roll.ok ? "got" : "") : "spin") : ""}`}>
                  {s ? <><span>{mine && !roll.done ? roll.face : subText(s)}</span>
                    <button type="button" className="rpg-win-btn" disabled={rolling || (!hero.admin && hero.coins < RUNE.reroll)}
                      onClick={() => { setRoll({ u: q.u, line: j, was: JSON.stringify(s), at: performance.now(), face: subText(s), done: false }); send("reroll", { line: j }); }}>
                      {mine && !roll.done ? "뽑는 중" : `다시 뽑기 ${won(RUNE.reroll / 10000)}만`}</button></>
                    : <span className="rune-lock">+{need}에 열림</span>}
                </div>
              );
            })}
            <div className="rune-acts">
              {cost ? (
                <button type="button" className="btn-main" onClick={() => send("up")}
                  disabled={rolling || !hero.admin && (hero.coins < cost.coin || (mats[cost.mat] || 0) < cost.n)}>
                  강화 +{q.l + 1} · {won(cost.coin)}코인 · {MAT_BY_ID[cost.mat].name} {cost.n}개
                </button>
              ) : <span className="rune-lock">최대 강화입니다</span>}
              {at >= 0
                ? <button type="button" className="btn-ghost" onClick={() => send("off", { slot: at })}>빼기</button>
                : <button type="button" className="btn-ghost" onClick={() => send("drop")}>버리기</button>}
            </div>
            <p className="rpg-stat-rule">강화는 실패하지 않습니다. 가진 재료 {MAT_BY_ID[(cost || RUNE_COST_LAST).mat].name} {won(mats[(cost || RUNE_COST_LAST).mat] || 0)}개</p>
          </div>
        )}
      </div>
    </div>
  );
}
const RUNE_COST_LAST = { mat: "heart" };
