/* 산타 선물 상자 판정(크리스마스 이벤트, 테스트 서버 전용) — 놓기 · 1시간 새로 놓기 · 열기 · 하루 한도 · 누적 보상.
   상자 상태 g.gifts = { s 시간 칸, seq, l [{ id, m 맵, x, y, v 그림 0~2 }] } 는 판정하는 쪽(전용 서버)만 바꾸고 손님은 스냅샷(gb)으로 받는다.
   한 사람 기록은 가방 bag.xg = { d 한국 날짜, n 오늘 연 수, t 누적, m 받은 누적 보상 비트 }. 수치는 santaGiftData.js */
import { SANTA_GIFT as G, SANTA_GIFT_REWARDS as R } from "./santaGiftData.js";
import { xmasOn } from "./xmasLive.js";
import { cleanFs } from "./iceFishing.js";
import { todayKey } from "./shop.js";
import { addOx } from "./onyxSource.js";
import { POTION } from "./shopData.js";
import { XMAS_MAX, XMAS_ITEMS } from "./santaBossData.js";
import { worldBossIdentity } from "./worldBossData.js";
import { cleanXt, cleanPt, cleanXa, cleanXw, grantXmasAcc } from "./christmas.js";

export const giftSlot = (clock) => Math.floor(clock / G.every);
export const giftNextAt = (clock) => (giftSlot(clock) + 1) * G.every;

// 상자를 새로 놓는다 — places [{ M 맵, fix(o) 막힌 곳 밀어내기 }]
export function giftPlace(g, slot, places, rng = Math.random) {
  const l = [];
  if (places.length) for (let i = 0; i < G.count; i++) {
    let M, o;
    for (let k = 0; k < 8; k++) {                   // 막힌 곳이 겹치면 밀어낸 자리가 다른 곳 안일 수 있다 — 다시 뽑는다
      const p = places[Math.floor(rng() * places.length)];
      M = p.M; o = { x: G.edge + rng() * (M.w - G.edge * 2), y: M.top + G.edge * 0.6 + rng() * (M.h - M.top - G.edge * 1.6) };
      p.fix(o);
      if (!(M.blocks || []).some((b) => Math.hypot(o.x - b.x, (o.y - b.y) / 0.78) < b.r + 30)) break;
    }
    l.push({ id: slot * 1000 + i + 1, m: M.id, x: Math.round(o.x), y: Math.round(o.y), v: Math.floor(rng() * 3) });
  }
  g.gifts = { s: slot, l };
}
/* 매 틱(판정하는 쪽) — 테스트 서버에서만. 시간 칸이 바뀌면 남은 상자를 걷고 새로 놓는다.
   테스트 방은 캐릭터를 저장하지 않아 다시 들어오면 bag.xg 가 비므로, 방 메모리 g.giftLog[캐릭터 이름] 에서 되살린다
   shortcut: 방(DO)이 새로 뜨면 g.giftLog 도 사라진다 — 실제 게임에 넣을 때는 저장되는 bag.xg 만 쓰면 된다 */
export function giftTick(g, clock, places, rng) {
  if (!xmasOn(g)) { if (g.gifts) g.gifts = null; return; }
  const s = giftSlot(clock);
  if (!g.gifts || g.gifts.s !== s) giftPlace(g, s, places(), rng);
  if (g.giftLog) g.heroes.forEach((h) => {
    if (!h || !h.loaded || !h.bag || h.bag.xg) return;
    const x = g.giftLog[worldBossIdentity(g, h)];
    if (x) { h.bag.xg = { ...x }; h.bag.v += 1; }
  });
}
// 저장 — 가방 bag.xg 값 다듬기(shop.js cleanBag)
export function cleanXg(d) {
  if (!d || typeof d !== "object") return undefined;
  const int = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
  return { d: typeof d.d === "string" ? d.d.slice(0, 10) : "", n: int(d.n, G.dayMax), t: int(d.t, 1e9), m: int(d.m, (1 << G.marks.length) - 1) };
}
// 크리스마스 이벤트 가방 칸 — 양말 xs · 이벤트 보관함 xm · 선물 상자 기록 xg(shop.js cleanBag 이 부른다)
export function cleanXmas(d, b) {
  const xs = Math.max(0, Math.min(XMAS_MAX, Math.floor(Number(d.xs) || 0)));
  if (xs) b.xs = xs;
  if (d.xm && typeof d.xm === "object") {
    const xm = {};
    Object.keys(XMAS_ITEMS).filter((k) => k !== "acc").forEach((k) => { const n = Math.max(0, Math.min(XMAS_MAX, Math.floor(Number(d.xm[k]) || 0))); if (n) xm[k] = n; });
    if (Object.keys(xm).length) b.xm = xm;
  }
  const xg = cleanXg(d.xg);
  if (xg) b.xg = xg;
  const xa = cleanXa(d.xa, d.xm && d.xm.acc); if (xa) b.xa = xa;
  const xw = cleanXw(d.xw, xa); if (xw) b.xw = xw;   // 단 산타 장신구 비트   // 산타 장신구(옛 보관함 xm.acc 는 여기로 옮긴다)
  const xt = cleanXt(d.xt); if (xt) b.xt = xt;     // 트리 꾸미기(christmas.js)
  const pt = cleanPt(d.pt); if (pt) b.pt = pt;     // 크리스마스 펫
  const fs = cleanFs(d.fs); if (fs) b.fs = fs;     // 얼음 낚시 미끼 · 바구니 · 기부 수(iceFishing.js, 12월 13일 서버 판정)
}

// 화면 저장 · 계정 만들기로는 크리스마스 재화 · 진행을 만들 수 없다 — 장부에 있던 값 그대로 둔다(전용 서버만 적는다, protectKq 와 같은 꼴).
// 실제 게임에 열 때를 대비해 12월 13일에 미리 걸어 둠(xmasLive.js)
const XMAS_KEYS = ["xs", "xm", "xg", "xt", "pt", "xa", "xw", "fs"];
export function protectXmas(data, old) {
  if (!data || typeof data !== "object" || !data.bag || typeof data.bag !== "object") return data;
  const bag = { ...data.bag }, ob = (old && old.bag) || {};
  XMAS_KEYS.forEach((k) => { if (ob[k] !== undefined) bag[k] = ob[k]; else delete bag[k]; });
  return { ...data, bag };
}
// 한 사람 기록 — 날짜가 바뀌면 오늘 수만 0
export function giftView(bag, day = todayKey()) {
  const x = (bag && bag.xg) || {};
  return { n: x.d === day ? x.n || 0 : 0, t: x.t || 0, m: x.m || 0 };
}
const roll = (r, rng) => r.n[0] + Math.floor(Math.pow(rng(), r.skew || 1) * (r.n[1] - r.n[0] + 1));
// 상자 하나 보상 — { id, n, p 물약 id }
export function rollGift(rng = Math.random) {
  let w = rng() * R.reduce((a, r) => a + r.w, 0);
  const r = R.find((q) => (w -= q.w) < 0) || R[0];
  const out = { id: r.id, n: Math.min(r.n[1], roll(r, rng)) };
  if (r.pool) out.p = r.pool[Math.floor(rng() * r.pool.length)];
  return out;
}

/* 열기 — 돌려주는 값 { ok, msg, loot [보상 창 물품] }. server 가 아니면 오닉스는 주지 않는다(산타 보스와 같다) */
export function giftOpen(g, h, id, { server, now = Date.now(), rng = Math.random } = {}) {
  if (!xmasOn(g) || !g.gifts || !h || !h.bag || h.down > 0) return { ok: false, msg: "" };
  const q = g.gifts.l.find((b) => b.id === id);
  if (!q || q.m !== h.map) return { ok: false, msg: "이미 누군가 연 상자입니다" };
  if (Math.hypot(q.x - h.x, q.y - h.y) > G.reach + 20) return { ok: false, msg: "상자에 더 가까이 가세요" };
  const day = todayKey(now), log = g.giftLog && g.giftLog[worldBossIdentity(g, h)];
  const v = giftView(log && !(h.bag.xg && h.bag.xg.t >= log.t) ? { xg: log } : h.bag, day);   // 가방과 방 기록 중 많이 연 쪽
  if (v.n >= G.dayMax) return { ok: false, msg: `오늘은 상자를 ${G.dayMax}개까지 열 수 있습니다` };
  g.gifts.l = g.gifts.l.filter((b) => b !== q);   // 연 상자는 모두에게서 사라진다
  const b = h.bag, xm = b.xm || (b.xm = {}), loot = [];
  const r = rollGift(rng);
  if (r.id === "coin") { h.coins += r.n; loot.push({ k: "coin", n: r.n }); }
  else if (r.id === "onyx") { const n = server ? addOx(b, r.n) : 0; if (n) loot.push({ k: "onyx", n }); }
  else if (r.id === "potion") { b.p = b.p || {}; b.p[r.p] = Math.min(POTION.stackMax, (b.p[r.p] || 0) + r.n); loot.push({ k: "potion", id: r.p, n: r.n }); }
  else if (r.id === "acc") loot.push(...grantXmasAcc(b, [{ k: "xmas", id: "acc", n: r.n }], rng));   // 산타 장신구 — 다섯 가운데 하나(christmas.js)
  else { xm[r.id] = Math.min(XMAS_MAX, (xm[r.id] || 0) + r.n); loot.push({ k: "xmas", id: r.id, n: r.n }); }
  const x = { d: day, n: v.n + 1, t: v.t + 1, m: v.m };
  let bonus = 0;
  G.marks.forEach((need, i) => {                  // 누적 25 · 50 · 100 · 200 · 400 — 구간마다 한 번
    if (x.t >= need && !(x.m & (1 << i))) { x.m |= 1 << i; bonus += server ? addOx(b, G.markOnyx) : 0; }
  });
  if (bonus) loot.push({ k: "onyx", n: bonus });
  b.xg = x; b.v += 1;
  (g.giftLog || (g.giftLog = {}))[worldBossIdentity(g, h)] = { ...x };   // 테스트 방 — 다시 들어와도 하루 한도 · 누적을 잇는다
  return { ok: true, msg: `선물 상자를 열었습니다 · 오늘 ${x.n}/${G.dayMax}`, loot, q, bonus, total: x.t };
}
