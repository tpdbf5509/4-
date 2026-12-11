/* 룬 탭 — 스탯 창 안(12월 11일 사용자 그림). 왼쪽 룬 목록 · 오른쪽 둥근 판(마름모 네 칸 + 가운데 핵).
   끼우기 전에는 칸 · 선이 회색, 끼우면 칸이 룬 색이 되고 선은 양 끝 룬 색으로 반씩 칠한다.
   판정은 하지 않는다 — 바꾸기는 모두 act("rune", {op, u, slot, line}) 로 보낸다(rune.js runeInput) */
import { useState } from "react";
import { RUNES, RUNE_SUBS, RUNE, RUNE_SLOTS, RUNE_LINKS, runeVal, runeCost, interText } from "./game/runeData.js";
import { MAT_BY_ID } from "./game/itemData.js";

const won = (n) => n.toLocaleString("ko-KR");
const pct = (v, p) => `${Math.round(v * 10) / 10}${p ? "%p" : "%"}`;
const mainText = (q) => { const R = RUNES[q.k]; return `${R.stat} ${pct(runeVal(q.k, q.l), R.p)}`; };
const subText = (s) => { const S = RUNE_SUBS[s[0]]; return `${S.name} ${pct(s[1] / 10, S.p)}`; };
const GRAY = "#6d6150";

// 팔각형 룬 그림 — 빗금 셋(사용자 그림)
export function RuneIcon({ k, size = 34, lv }) {
  const c = k == null ? GRAY : RUNES[k].col;
  const o = [];
  for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + (i * Math.PI) / 4; o.push(`${18 + 15 * Math.cos(a)},${18 + 15 * Math.sin(a)}`); }
  return (
    <span className="rune-ic" style={{ width: size, height: size }}>
      <svg viewBox="0 0 36 36" width={size} height={size} aria-hidden="true">
        <polygon points={o.join(" ")} fill={k == null ? "none" : c} stroke={k == null ? GRAY : "#2b2014"} strokeWidth="1.6" />
        {k != null && [-6, 0, 6].map((d) => <line key={d} x1={13 + d} y1="25" x2={20 + d} y2="11" stroke="rgba(255,250,235,0.55)" strokeWidth="2" strokeLinecap="round" />)}
      </svg>
      {lv != null && <small>{lv}</small>}
    </span>
  );
}

// 칸 자리 — 0 위 · 1 왼쪽 · 2 오른쪽 · 3 아래, 가운데 (150, 150)
const POS = [[150, 52], [52, 150], [248, 150], [150, 248]];
const C = 150;

function Board({ slots, pick, onSlot }) {
  const col = (i) => (slots[i] ? RUNES[slots[i].k].col : GRAY);
  const half = (a, b, i) => {   // a→b 선의 앞 반(i=0) · 뒤 반(i=1)
    const [x1, y1] = POS[a], [x2, y2] = POS[b], mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return i ? [mx, my, x2, y2] : [x1, y1, mx, my];
  };
  return (
    <svg className="rune-board" viewBox="0 0 300 300" role="group" aria-label="룬 판">
      <circle cx={C} cy={C} r="142" fill="rgba(20,14,8,0.35)" stroke="rgba(214,186,140,0.45)" strokeWidth="1" />
      <rect x="40" y="40" width="220" height="220" fill="none" stroke="rgba(214,186,140,0.22)" strokeWidth="1" />
      {RUNE_LINKS.map(([a, b]) => [0, 1].map((i) => {
        const [x1, y1, x2, y2] = half(a, b, i), on = slots[a] && slots[b];
        return <line key={`${a}${b}${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={on ? col(i ? b : a) : GRAY} strokeWidth={on ? 6 : 4} strokeOpacity={on ? 0.85 : 0.6} />;
      }))}
      {POS.map(([x, y], i) => <line key={`s${i}`} x1={x} y1={y} x2={C} y2={C} stroke={col(i)} strokeWidth={slots[i] ? 5 : 3} strokeOpacity={slots[i] ? 0.8 : 0.5} />)}
      <rect x={C - 17} y={C - 17} width="34" height="34" transform={`rotate(45 ${C} ${C})`} fill="#3a2a19" stroke="#d6ba8c" strokeWidth="1" />
      <rect x={C - 9} y={C - 9} width="18" height="18" transform={`rotate(45 ${C} ${C})`} fill="none" stroke="rgba(214,186,140,0.6)" strokeWidth="1" />
      {POS.map(([x, y], i) => {
        const q = slots[i];
        return (
          <g key={i} className={`rune-slot ${pick ? "can" : ""}`} onClick={() => onSlot(i)} role="button" aria-label={`${RUNE_SLOTS[i]} 칸${q ? ` ${RUNES[q.k].name} +${q.l}` : " 빈 칸"}`}>
            <circle cx={x} cy={y} r="34" fill="#2a1f13" stroke={q ? col(i) : "rgba(214,186,140,0.5)"} strokeWidth={q ? 2 : 1} />
            <foreignObject x={x - 21} y={y - 21} width="42" height="42"><RuneIcon k={q ? q.k : null} size={42} /></foreignObject>
            {q && <text x={x + 26} y={y + 30} className="rune-slot-lv">+{q.l}</text>}
          </g>
        );
      })}
    </svg>
  );
}

export default function RunePanel({ hero, act }) {
  const rn = hero.bag && hero.bag.rn ? hero.bag.rn : { l: [], e: [0, 0, 0, 0] };
  const [sel, setSel] = useState(0);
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
  const links = RUNE_LINKS.filter(([a, b]) => slots[a] && slots[b]).map(([a, b]) => ({ a, b, t: interText(slots[a].k, slots[b].k) }));
  const cost = q && q.l < RUNE.max ? runeCost(q.l + 1) : null;
  const mats = (hero.bag && hero.bag.m) || {};
  const at = q ? rn.e.indexOf(q.u) : -1;

  return (
    <div className="rune-tab">
      <div className="rune-list" role="listbox" aria-label="가진 룬">
        <p className="rune-count">가진 룬 <b>{rn.l.length}</b> / {cap}</p>
        {list.length === 0 && <p className="rpg-stat-rule">아직 룬이 없습니다. 던전 관리인의 룬 던전에서 얻습니다.</p>}
        {list.map((r) => (
          <button type="button" key={r.u} role="option" aria-selected={sel === r.u}
            className={`rune-row ${sel === r.u ? "on" : ""}`} onClick={() => setSel(sel === r.u ? 0 : r.u)}>
            <RuneIcon k={r.k} lv={r.l} />
            <span className="rune-row-txt">
              <b>{mainText(r)}{rn.e.includes(r.u) && <i>{RUNE_SLOTS[rn.e.indexOf(r.u)]}</i>}</b>
              {r.s.map((s, j) => <em key={j}>{subText(s)}</em>)}
            </span>
          </button>
        ))}
      </div>
      <div className="rune-side">
        <Board slots={slots} pick={!!q} onSlot={onSlot} />
        <p className="rpg-stat-rule">{q ? "끼울 칸을 누르세요." : "룬을 고른 뒤 칸을 누르면 끼웁니다."} 이웃한 두 룬은 서로 효과를 냅니다. 결투장에서는 꺼집니다.</p>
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
            {RUNE.subAt.map((need, j) => {
              const s = q.s[j];
              return (
                <div key={need} className="rune-sub">
                  {s ? <><span>{subText(s)}</span>
                    <button type="button" className="rpg-win-btn" disabled={!hero.admin && hero.coins < RUNE.reroll}
                      onClick={() => send("reroll", { line: j })}>다시 뽑기 {won(RUNE.reroll / 10000)}만</button></>
                    : <span className="rune-lock">+{need}에 열림</span>}
                </div>
              );
            })}
            <div className="rune-acts">
              {cost ? (
                <button type="button" className="btn-main" onClick={() => send("up")}
                  disabled={!hero.admin && (hero.coins < cost.coin || (mats[cost.mat] || 0) < cost.n)}>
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
