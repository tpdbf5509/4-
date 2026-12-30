/* ── 히든 직업 WUKONG 013(제천대성) 그리기(12월 30일 — 격자 연습장) ─────────────
   여의봉은 rod(손에 든 것) · big(커진 것) 조각을 이어 붙여 어떤 길이로든 그린다. 나머지는 작은 도트 시트(wukongPxData.js)다.
   - 한 번짜리(휘두름 · 충격 · 폭발)는 연출 fx sk_wk_*. 이어지는 모습(늘어나는 봉 · 회전 · 구름 · 분신 · 기둥 · 커진 봉)은 h.wk 상태에서 읽는다.
   - 이펙트는 판정 크기를 넘지 않게 작게 쓴다(사용자 「너무 크지않게」). 그림을 못 불러오면 그 조각만 빠진다. */
import { wukongSeen, cloneAt, ultSweep } from "./wukongJob.js";
import { WK_SRC, WK_PX, WK_ICONS } from "./wukongPxData.js";
import { WK_FORMS, WK_POLE as PO, WK_COMBO as CO, WK_SLAB as SL, WK_WHIRL as WH, WK_PILLAR as PI, WK_HEAVY as HV, WK_SKY as SK, WK_ULT as UL, WK_COUNTER as CT, wkTier } from "./wukongData.js";

const TAU = Math.PI * 2, HAND = 26;               // HAND — 손 높이(발밑에서)
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), out = (u) => 1 - (1 - clamp(u)) ** 3, inn = (u) => clamp(u) ** 3, mix = (a, b, u) => a + (b - a) * u;
const rnd = (a, b = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
let SQ = 0.78, DETAIL = 1;
const nq = (n) => Math.max(1, Math.round(n * DETAIL));

const imgs = {};
function load(name) {
  if (typeof Image === "undefined") return null;
  let im = imgs[name];
  if (im === undefined) { im = imgs[name] = new Image(); im.onerror = () => { imgs[name] = null; }; im.src = `${WK_SRC}${WK_PX[name].px ? "px/" : ""}${name}.webp`; }
  return im && im.complete && im.naturalWidth ? im : null;
}
let warmed = 0;
const warm = () => { if (!warmed) { warmed = 1; Object.keys(WK_PX).forEach(load); } };

/* 이펙트 크기(12월 30일 사용자 「스킬 이팩트도 좀 크게 해줘」) — 터지고 번지는 그림을 한꺼번에 키운다. 숫자는 여기 하나만 고친다.
   KEEP 은 몸에 붙거나(천 자락 · 기류 · 구름) 판정 길이 · 범위에 맞춘 그림, 손 자리와 묶인 거신이라 그대로 둔다 */
const BIG = 1.6, MORPH = { hawk: 1.45, tiger: 1.45, ape: 1.45, mount: 1.4, ruin: 1.4, asura: 1.45, surge: 1.5, ruyi: 1.45, hit: 1.4, crack: 1.4, puff: 1.4 }, KEEP = new Set(["sash", "aura", "bolt", "cloud", "nimbus", "gates", "vortex", "dragon", "coil", "titan", "orbit", "flurry", "halo", "wyrm"]);
// 한 칸 — (x, y) 에 기준점, k 배. row 색 줄 · up 땅에서 솟은 몫
function spr(ctx, name, i, x, y, k = 1, { a = 1, rot = 0, sx = 1, sy = 1, row = 0, up = 1 } = {}) {
  const S = WK_PX[name], im = load(name);
  if (!im || a <= 0 || k <= 0 || up <= 0) return;
  if (!KEEP.has(name)) k *= MORPH[name] || BIG;
  const f = Math.floor(clamp(i, 0, S.n - 1)), h = up < 1 ? Math.max(1, Math.round(S.cy * up)) : S.h;
  ctx.save(); if (a < 1) ctx.globalAlpha *= a;
  ctx.imageSmoothingEnabled = false; ctx.translate(Math.round(x), Math.round(y)); if (rot) ctx.rotate(rot); ctx.scale(sx * k, sy * k);
  ctx.drawImage(im, f * S.w, row * S.h, S.w, h, -S.cx, up < 1 ? -h : -S.cy, S.w, h);
  ctx.restore();
}
// 시트를 시간으로 튼다. dur 를 주면 그 시간에 맞춰 늘인다
function anim(ctx, name, t, x, y, k, o = {}) {
  const S = WK_PX[name]; if (t < 0) return;
  let i = Math.floor(o.dur ? (t / o.dur) * S.n : t * S.fps);
  if (S.loop) i %= S.n; else if (i >= S.n) return;
  spr(ctx, name, i, x, y, k, o);
}
/* 전용 pixelfx 이펙트 — 터지는 첫 두세 칸은 빛 더하기로 한 번 더 얹어 번쩍이게 한다. tier 가 100 이면 진홍 줄. skip 앞 칸을 건너뛴다 */
const GLOW = 0.1;                                  // 번쩍이는 시간(초)
const HEAD = { ruyi: 0.05, lance: 0.05, lotus: 0.08, heaven: 0.14, sunder: 0.08, bloom: 0.08 };   // 첫 흰 칸을 건너뛴다 — 맞는 순간 멈칫(halt)할 때 활짝 벌어진 칸이 보이게
function pfx(ctx, name, t, x, y, k, tier = 0, o = {}) {
  if (t < 0) return;
  const S = WK_PX[name], q = { ...o, row: o.row ?? (S.one ? 0 : crim(tier)) };
  if (HEAD[name] && !o.dur) t += HEAD[name];
  anim(ctx, name, t, x, y, k, q);
  if (!S.loop && t < GLOW + (HEAD[name] || 0) && DETAIL > 0.5) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= 0.45 * (1 - t / (GLOW + (HEAD[name] || 0))); anim(ctx, name, t, x, y, k, q); ctx.restore(); }
}
const crim = (tier) => (tier >= 4 ? 1 : 0);        // 분노 100 — 붉은 기운이 밴 궤적(1~3단계는 금빛)
const rodRow = (tier) => (tier >= 2 ? 2 : tier >= 1 ? 1 : 0);

/* 여의봉 — 두 화면 점을 잇는다. w 두께. 양 끝 장식, 가운데는 몸통을 되풀이한다 */
function rod(ctx, x0, y0, x1, y1, w, tier = 0) {
  const len = Math.hypot(x1 - x0, y1 - y0), big = w > 26, S = WK_PX[big ? "big" : "rod"], im = load(big ? "big" : "rod");
  if (!im || len < 4 || w < 2) return;
  const k = w / S.h, W = S.w * k, cap = Math.min(W, len / 2), oy = rodRow(tier) * S.h;
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(x0, y0); ctx.rotate(Math.atan2(y1 - y0, x1 - x0));
  for (let d = cap; d < len - cap - 0.1; d += W) { const p = Math.min(1, (len - cap - d) / W); ctx.drawImage(im, S.w, oy, S.w * p, S.h, d - 0.4, -w / 2, W * p + 0.8, w); }
  const s = cap / W; ctx.drawImage(im, 0, oy, S.w * s, S.h, 0, -w / 2, cap, w);
  ctx.translate(len, 0); ctx.scale(-1, 1); ctx.drawImage(im, 0, oy, S.w * s, S.h, 0, -w / 2, cap, w);
  ctx.restore();
}
// 도트 자취 — 점을 이어 네모 도트로 찍는다. 뒤로 갈수록 작고 어둡다
const TRAIL = [["#8c6226", "#d6a64c", "#f3d88c", "#fff5d0"], ["#842530", "#c1484a", "#f0a07c", "#ffe2c6"]];
function trail(ctx, pts, s, row = 0) {
  const C = TRAIL[row], n = pts.length;
  pts.forEach(([x, y], i) => { const u = (i + 1) / n, q = Math.max(2, Math.round(s * u / 2) * 2); ctx.fillStyle = C[Math.min(3, Math.floor(u * 4))]; ctx.fillRect(Math.round((x - q / 2) / 2) * 2, Math.round((y - q / 2) / 2) * 2, q, q); });
}
// 돌 조각 — 튀었다 떨어져 멈춘다
function rocks(ctx, t, x, y, n, { R = 70, up = 90, k = 1.2, life = 0.7, seed = 1 } = {}) {
  if (t < 0 || t > life) return;
  for (let i = 0; i < nq(n); i++) {
    const a = rnd(i, seed) * TAU, d = R * (0.3 + rnd(i, seed + 1) * 0.8) * out(t / life), z = Math.max(0, up * (0.4 + rnd(i, seed + 2)) * t * 4 - 520 * t * t);
    spr(ctx, "rocks", (i + seed) % 8, x + Math.cos(a) * d, y + Math.sin(a) * d * SQ - z, k * (0.7 + rnd(i, seed + 3) * 0.7) * (1 - clamp((t / life - 0.7) / 0.3)), { rot: t * 6 * (rnd(i, 9) - 0.5) });
  }
}
const at = (x, y, ax, ay, d, s = 0) => [x + ax * d - ay * s, y + (ay * d + ax * s) * SQ];
// 땅에 눌린 자리 — 도트 그림자
function shade(ctx, x, y, r, a = 0.32) { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = "#100c0e"; for (let i = -3; i <= 3; i++) { const w = r * Math.sqrt(1 - (i / 3.6) ** 2); ctx.fillRect(Math.round(x - w), Math.round(y + i * r * 0.1), Math.round(w * 2), Math.ceil(r * 0.1)); } ctx.restore(); }
// 균열 띠 — 길이만큼 이어 붙인다
function crackLine(ctx, x, y, ax, ay, len, w, u, a) {
  const S = WK_PX.linecrack, im = load("linecrack"); if (!im || a <= 0) return;
  const L = len * clamp(u), W = S.w * w, dx = ax, dy = ay * SQ, n = Math.hypot(dx, dy);
  ctx.save(); ctx.globalAlpha *= a; ctx.imageSmoothingEnabled = false; ctx.translate(x, y); ctx.rotate(Math.atan2(dy, dx));
  for (let d = 0; d < L * n; d += W) { const p = Math.min(1, (L * n - d) / W); ctx.drawImage(im, 0, 0, S.w * p, S.h, d, -S.h * w / 2, W * p + 0.5, S.h * w); }
  ctx.restore();
}

/* 반 바퀴 자취 — 봉 끝을 따라가는 큰 초승달. dir 도는 방향 · sy 두께 */
function orbit(ctx, x, y, ang, k, dir, i, row, sy) { ctx.save(); ctx.translate(x, y); ctx.scale(1, SQ); ctx.rotate(ang); ctx.scale(k, k * dir); spr(ctx, "orbit", i, 0, 0, 1, { row, sy }); ctx.restore(); }
/* 휘두름 — 봉이 초승달 앞머리를 끈다. step 0 옆으로 밀어치기 · 1 반대편으로 되받아치기 */
const SWEEP = 1.35;
function swing(ctx, x, y, ax, ay, r, w, step, u, tier, row = crim(tier), a = 1) {
  const s = step % 2 ? -1 : 1, e = Math.min(1, u * 1.55), th = (-SWEEP + 2 * SWEEP * e) * s, base = Math.atan2(ay, ax);
  const S = WK_PX.arc, im = load("arc"), i = Math.floor(u * S.n), hy = y - HAND;
  if (im && i < S.n) { ctx.save(); if (a < 1) ctx.globalAlpha *= a; ctx.imageSmoothingEnabled = false; ctx.translate(x, hy); ctx.scale(1, SQ); ctx.rotate(base); ctx.scale(r / 72, r / 72 * s); ctx.drawImage(im, i * S.w, row * S.h, S.w, S.h, -76, -76, S.w, S.h); ctx.restore(); }
  if (a >= 1 && row < 2) { ctx.save(); ctx.translate(x, hy); ctx.scale(1, SQ); ctx.rotate(base); ctx.scale(1, s); pfx(ctx, "flurry", u * 0.42, 0, 0, r / 86, tier); ctx.restore(); }
  if (a >= 1 && row < 2 && u < 0.86) orbit(ctx, x, hy, base + th, r / 200, s, Math.floor(u * 18) % 4, crim(tier), 0.6 * Math.min(1, u * 3) * (1 - clamp((u - 0.55) / 0.31) * 0.7));
  const c = Math.cos(base + th), q = Math.sin(base + th) * SQ, L = r * 0.94 * (u > 0.8 ? mix(1, 0.5, (u - 0.8) / 0.2) : 1);
  if (a >= 1) rod(ctx, x - c * 12, hy - q * 12, x + c * L, hy + q * L, w, tier);
}
/* 내려찍기 — 등 뒤에서 머리 위를 지나 앞 땅까지. hit 가 닿는 때(0~1 넘으면 땅에 댄 채 거둔다) */
const chopTip = (x, y, ax, ay, len, u) => { const ph = 2.3 * (1 - inn(u)); return [x + ax * len * Math.cos(ph), y - HAND * (1 - inn(u)) + ay * len * SQ * Math.cos(ph) - Math.sin(ph) * len * 0.85]; };
function chop(ctx, x, y, ax, ay, len, w, t, hit, left, tier) {
  const u = clamp(t / hit), p = chopTip(x, y, ax, ay, len, u);
  if (u > 0.45 && t < hit + 0.08) { const pts = []; for (let i = 0; i < 16; i++) { const v = u - (1 - i / 15) * 0.5; if (v > 0) pts.push(chopTip(x, y, ax, ay, len, v)); } trail(ctx, pts, Math.max(8, w), crim(tier)); }
  const k = t > hit ? clamp(left / 0.12) : 1;
  if (k > 0.05) rod(ctx, x, y - HAND * 0.9, mix(x, p[0], k), mix(y - HAND, p[1], k), w, tier);
}

/* 갈라진 바닥 — 균열과 녹은 금맥은 몸보다 먼저 그려 사람 · 기둥을 덮지 않는다 */
const FLOOR = {
  smash(ctx, f, T) { if (!f.small) pfx(ctx, "ripple", T, f.x, f.y, f.r / 175, f.tier); if (!f.small) pfx(ctx, "vein", T, f.x, f.y, f.r / 86, f.tier); spr(ctx, "crack", T < 0.04 ? 0 : T < 0.08 ? 1 : 2, f.x, f.y, f.r / 78, { a: clamp((f.life - T) / 0.25) }); },
  ruin(ctx, f, T) { pfx(ctx, "ripple", T, f.x, f.y, f.r / 220, f.tier); pfx(ctx, "vein", T, f.x, f.y, f.r / 80, f.tier); spr(ctx, "crack", 2, f.x, f.y, f.r / 66, { a: clamp((f.life - T) / 0.25) }); },
  roar: (ctx, f, T) => pfx(ctx, "ripple", T, f.x, f.y, f.r / 260, f.tier),
  crack(ctx, f, T) { pfx(ctx, "ripple", T, f.x, f.y, f.r / 160, f.tier); pfx(ctx, "vein", T, f.x, f.y, f.r / 88, f.tier); spr(ctx, "crack", T < 0.05 ? 1 : 2, f.x, f.y, f.r / 60, { a: clamp((f.life - T) / 0.3) }); },
  quake(ctx, f, T) { pfx(ctx, "ripple", T, f.x, f.y, f.r / 400, f.tier); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; pfx(ctx, "vein", T, f.x + Math.cos(a) * f.r * 0.62, f.y + Math.sin(a) * f.r * 0.62 * SQ, 1.2, f.tier); spr(ctx, "crack", 2, f.x + Math.cos(a) * f.r * 0.62, f.y + Math.sin(a) * f.r * 0.62 * SQ, 1.25, { a: clamp((f.life - T) / 0.25) }); } },
};
const smash = (ctx, f, T) => {                     // 충격 — 낮은 먼지 고리 · 돌 몇 개 · 짧은 금빛 솟음
  const { x, y, r } = f, k = r / 62;
  anim(ctx, "dust", T, x, y, k * 0.78);
  if (!f.small) { rocks(ctx, T, x, y, f.fist ? 12 : 8, { R: r * 0.8, seed: Math.round(x) % 17 }); anim(ctx, "spurt", T, x, y + 4, f.fist ? 1.9 : 1.4, { row: crim(f.tier) }); }
  if (f.fist) for (const s of [-1, 1]) anim(ctx, "spurt", T - 0.04, x + s * r * 0.4, y + 6, 1.2, { row: crim(f.tier) });
  if (!f.small) pfx(ctx, "bloom", T, x, y, r / 230, f.tier);
  if (f.sea) pfx(ctx, "tide", T, x, y, r / 96); else if (f.big) pfx(ctx, "heaven", T, x, y, Math.min(1, r / 116), f.tier); else pfx(ctx, "lotus", T, x, y, f.small ? r / 130 : r / 122, f.tier);
};

const MOUNT = 0.95;                                // 오행산 크기 배율
const FX = {
  hit: (ctx, f, T) => { anim(ctx, "hit", T, f.x, f.y - 24, 1.15, { row: crim(f.tier), dur: f.life }); pfx(ctx, "ruyi", T, f.x, f.y - 26, 0.9, f.tier, { rot: rnd(f.x, f.y) * TAU }); },
  swing: (ctx, f, T, x, y) => { const u = T / f.life; if (f.tier >= 4 && u > 0.12) swing(ctx, x, y, f.ax, f.ay, f.r * 0.9, f.w, f.step, u - 0.12, 0, 0, 0.45); else if (!f.pale && u > 0.1) swing(ctx, x, y, f.ax, f.ay, f.r * 0.8, f.w, f.step, u - 0.1, 0, 1, 0.8);   // 평상시 — 금빛 자취 안쪽을 진홍 자취가 뒤따른다
    swing(ctx, x, y, f.ax, f.ay, f.r, f.w, f.step, f.slow ? Math.max(0, (u - 0.25) / 0.75) : u, f.tier, f.pale ? 2 : crim(f.tier)); },
  chop: (ctx, f, T, x, y) => chop(ctx, x, y, f.ax, f.ay, f.len, f.w, T, f.at, f.life - T, f.tier),
  stab(ctx, f, T) {
    const u = inn(T / f.at), z = f.from * (1 - u), k = clamp((f.life - T) / 0.1), L = 78 * k; if (L < 6) return;
    if (T < f.at + 0.05) trail(ctx, Array.from({ length: 9 }, (_, i) => [f.x, f.y - z - L - (8 - i) * 12]), 10, crim(f.tier));
    rod(ctx, f.x, f.y - z - L, f.x, f.y - z + 4, f.w, f.tier);
  },
  thrust(ctx, f, T) {
    const u = T / f.life, L = f.len * (u < 0.35 ? out(u / 0.35) : 1 - inn((u - 0.55) / 0.45)), hy = f.y - HAND; if (L < 8) return;
    const [x1, y1] = at(f.x, hy, f.ax, f.ay, L), [x0, y0] = at(f.x, hy, f.ax, f.ay, 8);
    if (u < 0.5) for (const s of [-1, 1]) trail(ctx, Array.from({ length: 8 }, (_, i) => at(f.x, hy, f.ax, f.ay, L * (0.35 + i * 0.075), s * (f.w * 0.5 + 6))), 6, crim(f.tier));
    rod(ctx, x0, y0, x1, y1, f.w, f.tier); if (u > 0.25 && u < 0.6) spr(ctx, "hit", (u - 0.25) * 14, x1, y1, 1.3, { row: crim(f.tier) });
    pfx(ctx, "lance", T - f.life * 0.25, x1, y1, 0.55 + f.w / 90, f.tier, { rot: Math.atan2(f.ay * SQ, f.ax) });
  },
  lash(ctx, f, T) { const L = f.len * (1 - out(T / f.life)), hy = f.y - HAND; if (L < 10) return; const [x1, y1] = at(f.x, hy, f.ax, f.ay, L); trail(ctx, Array.from({ length: 12 }, (_, i) => at(f.x, hy, f.ax, f.ay, Math.min(f.len, L + (11 - i) * 14))), 10, crim(f.tier)); rod(ctx, f.x, hy, x1, y1, 10, f.tier); },
  dashcut(ctx, f, T) { pfx(ctx, "step", T, f.x, f.y, 0.75, f.tier); pfx(ctx, "ruyi", T - 0.12, ...at(f.x, f.y - HAND, f.ax, f.ay, f.len * 0.5), 1.1, f.tier); const u = T / f.life, a = out(u * 1.4), b = clamp(u * 1.6 - 0.6), n = 26; const pts = []; for (let i = 0; i <= n; i++) { const v = mix(b, a, i / n); if (v < a || i === n) pts.push(at(f.x, f.y - HAND - 6, f.ax, f.ay, f.len * v, Math.sin(v * Math.PI) * 10)); } trail(ctx, pts, 14, crim(f.tier)); },
  smash,
  crack: (ctx, f, T) => { rocks(ctx, T, f.x, f.y, 7, { R: f.r * 0.7, seed: 5 }); },
  shards: (ctx, f, T) => { rocks(ctx, T, f.x, f.y, 20, { R: f.r, up: 120, k: 1.7, life: f.life, seed: 3 }); anim(ctx, "dust", T, f.x, f.y, f.r / 90); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.4; pfx(ctx, "lotus", T - i * 0.02, f.x + Math.cos(a) * f.r * 0.6, f.y + Math.sin(a) * f.r * 0.6 * SQ, 0.6, f.tier); } },
  dragon(ctx, f, T) {                              // 여의만봉 — 모인 봉이 뻗고 용이 감아 돈다(봉 뒤로 도는 몫 → 봉 → 앞몫)
    const n = Math.hypot(f.ax, f.ay * SQ), rot = Math.atan2(f.ay * SQ, f.ax), sy = f.ax < 0 ? -1 : 1, k = f.len / 330 * n, hy = f.y - HAND, L = f.len * (T < 0.1 ? 0.2 + 0.8 * inn(T / 0.1) : 1 - inn((T - 0.34) / 0.16)), w = mix(16, 48, out(T / 0.1)) * (1 - 0.5 * clamp((T - 0.34) / 0.16));
    const o = { rot, sy: sy * Math.max(1.55, 1.15 / k), row: crim(f.tier) }; anim(ctx, "coil", T, f.x, hy, k, o);
    if (L > 24) { const [x0, y0] = at(f.x, hy, f.ax, f.ay, 14), [x1, y1] = at(f.x, hy, f.ax, f.ay, L); rod(ctx, x0, y0, x1, y1, w, f.tier); }
    pfx(ctx, "lance", T - 0.1, ...at(f.x, hy, f.ax, f.ay, f.len * 0.94), 0.95, f.tier, { rot }); pfx(ctx, "bloom", T - 0.12, ...at(f.x, f.y, f.ax, f.ay, f.len * 0.94), 0.5, f.tier);
    anim(ctx, "dragon", T, f.x, hy, k, o);
    for (let i = 1; i < 5; i++) pfx(ctx, "ruyi", T - 0.03 - i * 0.03, ...at(f.x, hy, f.ax, f.ay, f.len * i / 4.4, i % 2 ? 14 : -14), 0.55, f.tier, { rot: i * 2 });
  },
  morph: (ctx, f, T) => { const k = f.big ? 1.5 : 1; pfx(ctx, "step", T, f.x, f.y, 0.7, f.tier); anim(ctx, "puff", T, f.x - 14 * k, f.y - 6, k); anim(ctx, "puff", T - 0.03, f.x + 14 * k, f.y - 2, k); pfx(ctx, "hairs", T, f.x, f.y, k * 0.75); },
  claw(ctx, f, T) {                                // 호랑이 — 비스듬한 발톱 자국 넷
    const u = out(T / 0.12), b = clamp((T - 0.12) / 0.2), s = f.ax < 0 ? -1 : 1;
    for (let i = 0; i < 4; i++) { const pts = []; for (let j = 0; j <= 12; j++) { const v = j / 12; if (v < b || v > u) continue; pts.push([f.x + s * (-30 + v * 62 + i * 9 - Math.sin(v * Math.PI) * -10), f.y - 74 + v * 66 + i * 11 - 14]); } if (pts.length > 1) trail(ctx, pts, 10 - Math.abs(i - 1.5) * 2, i % 2 ? 1 - crim(f.tier) : crim(f.tier)); }
    pfx(ctx, "ruyi", T, f.x, f.y - 30, 1.2, f.tier);
  },
  roar: (ctx, f, T) => { pfx(ctx, "hoop", T, f.x, f.y - 30, f.r / 72, f.tier, { sy: 0.8 }); pfx(ctx, "lotus", T, f.x, f.y, f.r / 125, f.tier); anim(ctx, "dust", T, f.x, f.y, f.r / 80); },
  sixjab(ctx, f, T) {                              // 여섯 팔의 찌르기 — 팔마다 다른 높이와 각
    const a = Math.atan2(f.ay, f.ax) + [-0.3, 0.32, 0, -0.55, 0.55, 0.12][f.i], u = T / f.life, L = f.r * (u < 0.35 ? out(u / 0.35) : 1), hy = f.y - 36 - [30, 4, 18, 40, 0, 12][f.i], c = Math.cos(a), s = Math.sin(a);
    if (u < 0.7) trail(ctx, Array.from({ length: 9 }, (_, j) => at(f.x, hy, c, s, Math.max(30, L - (8 - j) * 13))), 11 * (1 - u), f.i % 2 ? 1 - crim(f.tier) : crim(f.tier));
    pfx(ctx, "ruyi", T, ...at(f.x, hy, c, s, L * 0.92), 0.8, f.tier, { rot: f.i });
  },
  six(ctx, f, T) {                                 // 여섯 자루를 한꺼번에 내지른다
    const u = T / f.life, L = f.len * (u < 0.3 ? out(u / 0.3) : 1 - inn((u - 0.55) / 0.45)), hy = f.y - 34, rot = Math.atan2(f.ay * SQ, f.ax); if (L < 20) return;
    for (let i = 0; i < 6; i++) { const q = (i - 2.5) * f.w / 6, l = L * (1 - Math.abs(i - 2.5) * 0.045), [x0, y0] = at(f.x, hy, f.ax, f.ay, Math.max(16, l - 150), q * 0.5), [x1, y1] = at(f.x, hy, f.ax, f.ay, l, q); if (u < 0.6) trail(ctx, Array.from({ length: 6 }, (_, j) => at(f.x, hy, f.ax, f.ay, Math.max(16, l - 30 - (5 - j) * 16), q)), 8, i % 2 ? 1 : crim(f.tier)); rod(ctx, x0, y0, x1, y1, 15, Math.max(1, f.tier)); }
    pfx(ctx, "lance", T - 0.08, ...at(f.x, hy, f.ax, f.ay, f.len * 0.9), 1.5, f.tier, { rot }); pfx(ctx, "bloom", T - 0.1, ...at(f.x, f.y, f.ax, f.ay, f.len * 0.88), 0.58, f.tier); for (const q of [-1, 1]) pfx(ctx, "ruyi", T - 0.1, ...at(f.x, hy, f.ax, f.ay, f.len * 0.8, q * f.w * 0.35), 0.9, f.tier);
  },
  surge(ctx, f, T) {                               // 해일 — 쓰러지는 기둥을 따라 큰 물마루 하나와 곁물결 둘이 달린다
    const sx = f.ax < 0 ? -1 : 1, rot = clamp(Math.atan2(f.ay * SQ, Math.abs(f.ax)), -0.3, 0.3) * sx;
    for (const [q, b, k] of [[-0.36, 46, 0.7], [0, 0, 1.08], [0.36, 60, 0.62]].sort((a, c) => a[0] * f.ax - c[0] * f.ax)) anim(ctx, "surge", T, ...at(f.x, f.y + 8, f.ax, f.ay, Math.max(0, f.len * 0.86 * clamp(T / 0.52) - b), q * f.w), k, { sx, rot });
  },
  ruin(ctx, f, T) { anim(ctx, "dust", T, f.x, f.y, f.r / 75); pfx(ctx, "heaven", T - 0.06, f.x, f.y, 1.05, f.tier); pfx(ctx, "bloom", T - 0.08, f.x, f.y, 0.75, f.tier); anim(ctx, "ruin", T, f.x, f.y, MOUNT, { row: crim(f.tier) }); rocks(ctx, T - 0.06, f.x, f.y, 16, { R: f.r, up: 130, k: 1.6, life: 0.7, seed: 4 }); },
  dust: (ctx, f, T) => anim(ctx, "dust", T, f.x, f.y, f.r / 62),
  puff: (ctx, f, T) => anim(ctx, "puff", T, f.x, f.y + 4, f.small ? 0.9 : 1.6, { dur: f.life }) || (f.small || pfx(ctx, f.hair ? "hairs" : "step", T, f.x, f.y, f.hair ? 0.95 : 0.85)),
  spurt: (ctx, f, T) => { anim(ctx, "spurt", T, f.x, f.y + 6, 1.35, { row: crim(f.tier) }); spr(ctx, "crack", 1, f.x, f.y, 0.55, { a: clamp((f.life - T) / 0.2), rot: (f.i || 0) * 1.3 }); if (!((f.i || 0) % 3)) pfx(ctx, "lotus", T, f.x, f.y, 0.5, f.tier); },
  fan: (ctx, f, T) => { const S = WK_PX.fan, im = load("fan"), i = Math.floor(T / f.life * S.n); pfx(ctx, "lance", T, f.x, f.y - HAND, f.r / 135, f.tier, { rot: Math.atan2(f.ay * SQ, f.ax) }); if (!im || i >= S.n) return; const k = f.r / 88; ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(f.x, f.y - HAND); ctx.scale(1, SQ); ctx.rotate(Math.atan2(f.ay, f.ax)); ctx.scale(k * 1.15, k * 1.15); ctx.drawImage(im, i * S.w, crim(f.tier) * S.h, S.w, S.h, -S.cx, -S.cy, S.w, S.h); ctx.restore(); },
  wave(ctx, f, T) {
    const u = T / f.fly, S = WK_PX.wave, im = load("wave"); if (!im) return;
    const [x, y] = at(f.x, f.y - 14, f.ax, f.ay, 40 + (f.len - 40) * Math.min(1, u)), k = f.w / 124, s = u > 1 ? 1 - (T - f.fly) / Math.max(0.01, f.life - f.fly) : Math.min(1, 0.6 + u * 2); if (s <= 0.05) return;
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(x, y); ctx.scale(1, SQ); ctx.rotate(Math.atan2(f.ay, f.ax)); ctx.scale(k * s * (f.pale ? 0.8 : 1), k * (0.4 + s * 0.6)); ctx.drawImage(im, (Math.floor(T * 16) % 4) * S.w, (f.pale ? 1 : 0) * S.h, S.w, S.h, -S.cx, -S.cy, S.w, S.h); ctx.restore();
  },
  gale: (ctx, f, T) => { const u = clamp(T / (f.life * 0.75)), [x, y] = at(f.x, f.y, f.ax, f.ay, 60 + (f.len - 60) * u); anim(ctx, "gale", T, x, y + 6, 1.7 * Math.min(1, (f.life - T) / 0.2, 0.4 + T * 5)); pfx(ctx, "cyclone", T, x, y + 4, 0.8 * Math.min(1, (f.life - T) / 0.2, 0.4 + T * 5)); },
  parry: (ctx, f, T) => anim(ctx, "parry", T, f.x, f.y, f.big ? 1.5 : 1.05, { dur: f.life }) || pfx(ctx, "hoop", T, f.x, f.y, f.big ? 1.05 : 0.72, f.tier, { dur: f.life }),
  longcrack(ctx, f, T) {
    crackLine(ctx, f.x, f.y, f.ax, f.ay, f.len, f.w, T / 0.14, clamp((f.life - T) / 0.3));
    const n = Math.round(f.len / 62); for (let i = 1; i <= n; i++) { const d = f.len * i / (n + 0.3), t0 = d / f.len * 0.14, [x, y] = at(f.x, f.y, f.ax, f.ay, d, (i % 2 ? 1 : -1) * 12 * f.w); if (i % 2) anim(ctx, "dust", T - t0, x, y, 0.6); rocks(ctx, T - t0, x, y, 3, { R: 40 * f.w, seed: i }); }
    pfx(ctx, "bloom", T - 0.12, ...at(f.x, f.y, f.ax, f.ay, f.len * 0.92), 0.4 * f.w, f.tier); pfx(ctx, "lotus", T - 0.12, ...at(f.x, f.y, f.ax, f.ay, f.len * 0.92), 0.7 * f.w, f.tier);
  },
  spike(ctx, f, T) { const n = Math.max(1, Math.round(f.len / 60)); crackLine(ctx, f.x, f.y, f.ax, f.ay, f.len, 0.7, T / 0.15, clamp((f.life - T) / 0.25)); for (let i = 1; i <= n; i++) { const t0 = i / n * 0.15, [x, y] = at(f.x, f.y, f.ax, f.ay, f.len * i / n), q = T - t0, up = q < 0 ? 0 : Math.min(1, q / 0.06) * clamp((f.life - T) / 0.15); if (up > 0.1) rod(ctx, x, y + 2, x + f.ax * 10, y - 46 * up, 10, f.tier); anim(ctx, "spurt", q, x, y + 5, 1.1, { row: crim(f.tier) }); pfx(ctx, "sunder", q, x, y + 2, 0.45, f.tier); } },
  quake(ctx, f, T) {                               // 일봉멸천 — 한 바퀴를 마치면 둘레의 땅이 솟는다. 마지막 바퀴는 가운데서 크게 터지고 화룡이 하늘로 오른다(ultWyrm)
    const n = nq(12), P = Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return [f.x + Math.cos(a) * f.r * 0.8, f.y + Math.sin(a) * f.r * 0.8 * SQ, i]; }).sort((a, b) => a[1] - b[1]);
    for (const [x, y, i] of P) { const t = T - (i % 3) * 0.03, z = t > 0 ? Math.max(0, 300 * t - 480 * t * t) : 0; if (t < 0) continue; if (i % 2) { if (t < 0.6) spr(ctx, "slab", i % 4 > 1 ? 1 : 0, x, y - z, 0.6, { rot: t * (i % 4 - 1.5), sy: 0.8 }); else rocks(ctx, t - 0.6, x, y, 4, { R: 40, life: 0.3, seed: i }); } pfx(ctx, "sunder", t, x, y, 0.8, f.tier); }
    if (f.fin) pfx(ctx, "bloom", T, f.x, f.y, 0.9, f.tier);
  },
  turn: (ctx, f, T) => anim(ctx, "hit", T, f.x + 12, f.y - 30, 0.9, { dur: f.life }) || pfx(ctx, "hoop", T, f.x, f.y - 32, 0.5, f.tier, { dur: f.life }),
};
export function drawWukongFx(ctx, f, p, sq, g, time, q) {
  if (!f.kind.startsWith("sk_wk_")) return false;
  const fn = FX[f.kind.slice(6)]; if (!fn) return true;
  SQ = sq; DETAIL = q ?? 1; warm();
  const h = f.follow ? g?.heroes?.[f.pi] : null;
  ctx.save(); fn(ctx, f, p * f.life, h ? h.x : f.x, h ? h.y - (h.wk?.air || 0) : f.y); ctx.restore();
  return true;
}

/* ── 바닥 — 기술이 갈 자리를 얇은 도트 선으로 미리 알린다 ── */
function dash(ctx, pts, color, s = 3, gap = 12) { ctx.fillStyle = color; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / gap)); for (let k = 0; k < n; k++) ctx.fillRect(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), s, s); } }
const box = (x, y, ax, ay, len, w) => [at(x, y, ax, ay, 0, -w / 2), at(x, y, ax, ay, len, -w / 2), at(x, y, ax, ay, len, w / 2), at(x, y, ax, ay, 0, w / 2), at(x, y, ax, ay, 0, -w / 2)];
const ring = (x, y, r, a0 = 0, a1 = TAU, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + Math.cos(a) * r, y + Math.sin(a) * r * SQ]; });
const LINE = "rgba(236,204,132,.85)", RED = "rgba(206,92,84,.8)";
export function drawWukongGround(ctx, g, M, sq) {
  SQ = sq;
  for (const f of g.fx || []) { const fn = f.map === M.id && f.kind?.startsWith("sk_wk_") && FLOOR[f.kind.slice(6)]; if (fn) fn(ctx, f, f.life - f.t); }
  for (const h of g.heroes) {
    const s = h && h.map === M.id && !(h.down > 0) && wukongSeen(h), A = s && s.act; if (!A) continue;
    ctx.save();
    if (A.t < 0.55 && A.k !== "form") pfx(ctx, "ripple", A.t, h.x, h.y, 0.38, A.src?.tier || 0);   // 시전하는 발밑의 불꽃 고리
    if (A.k === "heavy" && A.T === undefined) { const b = Math.atan2(A.ay, A.ax); dash(ctx, [[h.x, h.y], ...ring(h.x, h.y, HV.r, b - HV.half, b + HV.half, 16), [h.x, h.y]], A.c >= 1 ? LINE : "rgba(236,204,132,.5)"); if (A.c >= 1) dash(ctx, ring(...at(h.x, h.y, A.ax, A.ay, HV.r * 0.7), HV.second.r), RED); }
    if (A.k === "whirl" && !A.T) { anim(ctx, "dust", A.t % 0.45, h.x, h.y, 1.1); pfx(ctx, "cyclone", A.t, h.x, h.y + 10, 1.3, A.src.tier); }
    if (A.k === "heavy" && A.T === undefined && A.c > 0.3) anim(ctx, "dust", A.t % 0.47, h.x, h.y, 0.6 + A.c * 0.3);
    if (A.k === "ult") {                            // 봉이 닿을 둥근 자리. 기다리는 동안 넓어진다
      const Z = A.spins[A.spins.length - 1]; if (!Z.done || A.T === undefined) dash(ctx, ring(h.x, h.y, A.T !== undefined ? Z.r : A.t < UL.up + UL.turn ? UL.r : mix(UL.second.r[0], UL.second.r[1], clamp((A.t - UL.up - UL.turn) / UL.wait)), 0, TAU, 48), A.src.tier >= 4 ? RED : LINE);
    }
    if (A.k === "pillar") { if (!A.on.drop) { shade(ctx, A.x, A.y, 20 + 30 * clamp(A.t / PI.drop.at)); dash(ctx, ring(A.x, A.y, PI.drop.r), LINE); } else if (!A.on.fall) dash(ctx, box(A.x, A.y, A.ax, A.ay, A.len || PI.len, PI.w), LINE); }
    if (A.k === "pillar" && A.on.drop && !A.on.fall) pfx(ctx, "vortex", A.t, A.x, A.y, PI.swirl.r / 146 * out((A.t - PI.drop.at) / 0.25) * (A.T === undefined ? 1 : 1 - inn((A.t - A.T) / (PI.kick + PI.fall))));
    if (A.k === "sky") {
      pfx(ctx, "gates", A.t, A.x, A.y, SK.r / 152 * out(A.t / 0.3));
      if (!A.on.drop) { dash(ctx, ring(A.x, A.y, SK.r, 0, TAU, 40), LINE); for (let i = 0; i < SK.n; i++) { const a = i / SK.n * TAU; shade(ctx, A.x + Math.cos(a) * SK.r, A.y + Math.sin(a) * SK.r * SQ, 8 + 14 * clamp(A.t / SK.drop.at)); } }
      for (const [x0, y0, x1, y1] of A.cracks) { const dx = x1 - x0, dy = (y1 - y0) / SQ, l = Math.hypot(dx, dy) || 1; crackLine(ctx, x0, y0, dx / l, dy / l, l, 0.5, 1, 0.9); }
    }
    if (A.k === "slab" && !A.on.drop) { shade(ctx, A.x, A.y, 30 + 60 * clamp(A.t / SL.drop.at)); dash(ctx, ring(A.x, A.y, SL.drop.r), LINE); }
    if (A.k === "cloud" && A.ride) for (let i = 1; i < A.pts.length; i++) if (i % 2) { const [x, y] = A.pts[i]; spr(ctx, "crack", 0, x, y, 0.8, { rot: i }); }
    ctx.restore();
  }
}

/* ── 몸과 함께 줄 서는 것 — 분신 · 기둥 · 암반 ── */
export function wukongBodies(h) {
  const s = wukongSeen(h), A = s && !(h.down > 0) && s.act; if (!A) return [];
  const o = [], tier = A.src.tier, add = (x, y, k, more) => o.push({ x, y, k, h, A, tier, ...more });
  if (A.k === "clone" && !A.gone) for (let i = 0; i < 4; i++) { const [x, y] = cloneAt({ squash: SQ }, A, i); add(x, y, "clone", { i }); }
  if (A.k === "pillar" && A.t > PI.drop.at - 0.2) add(A.x, A.y + (A.on.fall ? 0 : 1), "pillar");
  if (A.k === "slab" && A.t > SL.drop.at - 0.2 && !A.on.smash) add(A.x, A.y + 12, "mount");
  if (A.k === "combo") {
    if (A.t < 0.46) add(h.x, h.y, "hawk"); if (A.t >= CO.tiger.from - 0.02 && !A.on.grow) add(h.x, h.y, "tiger"); if (A.on.grow) add(A.x, A.y + 2, "ape");
  }
  if (A.k === "counter" || A.k === "ult") add(h.x, h.y - 3, A.k === "ult" ? "titan" : "asura");
  if (A.k === "ult") add(h.x, h.y - 6, "wyrm");   // 화룡의 등 뒤로 도는 몫 — 거신보다 먼저 그린다
  if (A.k === "sky" && A.t > SK.drop.at - 0.22) for (let i = 0; i < SK.n; i++) { const a = i / SK.n * TAU; add(A.x + Math.cos(a) * SK.r, A.y + Math.sin(a) * SK.r * SQ, "post", { i, a }); }
  return o;
}
export function drawWukongBody(ctx, q, time, sq, art) {
  SQ = sq; warm();
  const { A, h, x, y, tier } = q;
  if (q.k === "clone") {                           // 금빛 털로 빚은 분신 — 내 몸 그림을 금빛 하나로 눌러 비춘다
    const t = A.t - A.hitT[q.i], hit = t < 0.3, d = Math.hypot(A.x - x, (A.y - y) / SQ) || 1, jump = hit ? Math.sin(Math.min(1, t / 0.3) * Math.PI) * 26 : 0, X = x + (A.x - x) / d * jump, Y = y + (A.y - y) / d * jump, flip = A.x < x, v = Math.abs(A.y - y) > Math.abs(A.x - x) * 1.3 ? (A.y < y ? "back" : "front") : "side";
    const im = art?.(h, v), W = im && goldBody(im); shade(ctx, X, Y + 2, 14);
    if (W) { const hh = 66, ww = hh * W.width / W.height; ctx.save(); ctx.translate(X, Y); if (flip) ctx.scale(-1, 1); ctx.imageSmoothingEnabled = false; ctx.drawImage(W, -ww / 2, -hh + 3, ww, hh); ctx.restore(); }
    if (!hit) rod(ctx, X + (flip ? 9 : -9) - 6, Y - 6, X + (flip ? 9 : -9) + 6, Y - 60, 7, 2);
  } else if (q.k === "pillar") {
    const fall = A.T === undefined ? 0 : inn((A.t - A.T - PI.kick) / PI.fall), T2 = A.T === undefined ? Infinity : A.T + PI.kick + PI.fall, fade = A.k === "pillar" && A.on.fall ? clamp((T2 + (A.src.rage >= PI.roll.rage ? PI.roll.at + 0.1 : 0) + PI.end - A.t) / 0.2) : 1;
    const drop = (1 - clamp((A.t - PI.drop.at + 0.2) / 0.2)) * 420, L = mix(236, A.len || PI.len, fall), ph = (1 - fall) * Math.PI / 2, roll = A.src.rage >= PI.roll.rage && A.t > T2 ? out((A.t - T2) / PI.roll.at) * PI.roll.d * (A.side || 1) : 0, [bx, by] = at(x, y, A.ax, A.ay, 0, roll);
    shade(ctx, bx, by, 34); rod(ctx, bx, by + 6 - drop, bx + A.ax * L * Math.cos(ph), by + 6 - drop + A.ay * L * SQ * Math.cos(ph) - Math.sin(ph) * L - fall * 16, 60 * fade, Math.max(1, tier));
  } else if (q.k === "post") {
    const T = A.T === undefined ? 0 : A.t - A.T, fall = inn(T / SK.fall.at), gone = clamp((T - SK.fall.at) / 0.25), drop = (1 - clamp((A.t - SK.drop.at + 0.22) / 0.22)) * 380, ph = Math.PI / 2 * (1 - fall), L = 118 + 40 * fall, c = -Math.cos(q.a) * Math.cos(ph), s = -Math.sin(q.a) * SQ * Math.cos(ph) - Math.sin(ph);
    if (gone < 0.7) { shade(ctx, x, y, 18); rod(ctx, x, y + 4 - drop, x + c * L, y + 4 - drop + s * L, 22 * (1 - gone), Math.max(1, tier)); }
  } else if (q.k === "mount") {                     // 오행산 — 하늘에서 떨어져 눌러앉는다. 부적이 빛난다
    const u = clamp((A.t - SL.drop.at + 0.2) / 0.2), t = A.t - SL.drop.at, Y = y - 12 - 430 * (1 - u * u) + (t > 0 && t < 0.1 ? Math.round(Math.sin(t * 90) * 4) : 0);
    shade(ctx, x, y - 10, 90 * u); pfx(ctx, "mount", A.t, x, Y, MOUNT, tier); if (t > 0) { rocks(ctx, t, x, y, 14, { R: 120, up: 70, k: 1.4, seed: 6 }); anim(ctx, "dust", t, x - 60, y, 0.9); anim(ctx, "dust", t - 0.03, x + 60, y, 0.9); }
  } else if (q.k === "asura") {                     // 삼두육비 — 막는 동안 여섯 봉을 돌리고, 반격이 시작되면 몰아친다
    const p = A.t - A.T, i = A.T === undefined ? (A.t < 0.15 ? A.t / 0.05 : 3 + Math.floor(A.t * 12) % 4) : p < CT.push.at - 0.06 ? 7 + Math.min(5, Math.max(0, p - 0.05) / CT.flurry.gap) : p < CT.push.at + 0.14 ? (p < CT.push.at ? 13 : 14) : 15 + (p - CT.push.at - 0.14) / 0.06;
    if (i < 18) spr(ctx, "asura", i, x, y, 0.95, { sx: A.ax < 0 ? -1 : 1, row: crim(tier) });
  } else if (q.k === "titan") { const p = titanAt(A); if (p) { shade(ctx, x, y, 90); spr(ctx, "titan", p.i, x, y + 6, TITAN, { sx: p.sx * p.thin, row: crim(tier) }); } }
  else if (q.k === "wyrm") ultWyrm(ctx, A, x, h.y - h.wk.air, tier, true, time);
  else if (q.k === "hawk") { const a = Math.atan2(A.ay * SQ, Math.abs(A.ax)); shade(ctx, x, y, 26); pfx(ctx, "hawk", A.t, x, y - 34 - h.wk.air, 0.8, tier, { sx: A.ax < 0 ? -1 : 1, rot: clamp(a, -0.7, 0.7) * (A.ax < 0 ? -1 : 1) }); }
  else if (q.k === "tiger") { const a = Math.atan2(A.ay * SQ, Math.abs(A.ax)); shade(ctx, x, y, 40); pfx(ctx, "tiger", A.t - CO.tiger.from, x, y + 2 - h.wk.air, 0.95, tier, { sx: A.ax < 0 ? -1 : 1, rot: clamp(a, -0.35, 0.35) * (A.ax < 0 ? -1 : 1) }); }
  else if (q.k === "ape") { shade(ctx, x - A.sx * 88, y, 56); pfx(ctx, "ape", A.t - CO.ape.at + 0.42, x, y, 0.95, tier, { sx: A.sx }); }
}
// 분신 몸 — 원래 그림의 밝기만 남겨 금빛 네 단계로(그림마다 한 번)
const golds = new WeakMap(), G4 = [[74, 46, 18], [150, 102, 40], [222, 176, 88], [252, 236, 176]];
function goldBody(im) {
  let c = golds.get(im); if (c !== undefined) return c;
  c = null; const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height; if (!w || typeof document === "undefined") return null;
  try { c = document.createElement("canvas"); c.height = 66; c.width = Math.max(1, Math.round(66 * w / h)); const x = c.getContext("2d"); x.drawImage(im, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) { const l = p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11, q = G4[Math.min(3, Math.floor((l + (((i / 4) % 2) + Math.floor(i / 4 / c.width) % 2) * 10) / 62))]; p[i] = q[0]; p[i + 1] = q[1]; p[i + 2] = q[2]; p[i + 3] = p[i + 3] > 110 ? 255 : 0; } x.putImageData(d, 0, 0); } catch { c = null; }
  golds.set(im, c); return c;
}

/* ── 사람 — 등 뒤 붉은 기류 · 손에 든 봉 · 몸 앞 번개. drawHero 안(발밑 기준, 떠오른 높이 · 좌우 뒤집힘이 걸린 자리)에서 부른다 ── */
const FX_HOLD = ["swing", "chop", "stab", "thrust", "lash", "dashcut"].map((k) => `sk_wk_${k}`);
const busy = (h, s, g) => { const A = s.act; if (A && !(A.k === "clone" && A.T === undefined) && !(A.k === "pillar" && A.T === undefined) && !(A.k === "slab" && A.T === undefined) && A.k !== "chase" && A.k !== "form" && A.k !== "combo") return true; return !!g?.fx?.some((f) => f.own && f.pi === h.pi && FX_HOLD.includes(f.kind)); };
const SASH = [0.62, 0.66, 0.7, 0.78, 0.85];         // 천 자락 크기 — 분노 단계(0 · 25 · 50 · 75 · 100)마다 조금씩 커진다. 색은 25 부터 진한 붉은색과 황금색
export function drawWukongHero(ctx, h, back, time, g, view) {
  const s = wukongSeen(h) || null, tier = s ? wkTier(s.rage) : 0; warm();
  if (back && s?.act && s.act.k !== "form" && s.act.t < 0.7) pfx(ctx, "halo", s.act.t, 0, -36, 0.72, tier);   // 시전 섬광 — 등 뒤 광배
  if (back) { if (s) pfx(ctx, "sash", time, 0, 2, SASH[tier], 0, { row: tier >= 3 ? 2 : tier ? 1 : 0 }); if (s) anim(ctx, "aura", time, 0, 4, tier >= 3 ? 1.05 : 0.8); }
  const behind = view === "back";
  if (back === (behind || WK_FORMS[s?.form]?.id === "giant") && s && !busy(h, s, g)) {     // 손에 든 봉 — 장봉은 비스듬히, 거대봉은 어깨에, 단봉은 짧게
    const f = WK_FORMS[s.form].id, sw = Math.sin(time * 2.2) * 0.8;
    if (f === "giant") rod(ctx, 12, -14 + sw, -22, -76 + sw, 17, tier); else if (f === "short") rod(ctx, 6, -16 + sw, 17, -42 + sw, 8, tier); else rod(ctx, 4, 0 + sw, 18, -74 + sw, 7.5, tier);
  }
  if (!back && tier >= 4 && Math.floor(time * 11) % 5 < 3) anim(ctx, "bolt", time, 0, 4, 1);
}
/* 상태에서 읽는 큰 봉 — 연출 층(사람 위)에서 그린다 */
export function drawWukongOver(ctx, g, M, time, sq) {
  SQ = sq;
  for (const h of g.heroes) {
    const s = h && h.map === M.id && !(h.down > 0) && wukongSeen(h), A = s && s.act; if (!A) continue;
    const x = h.x, y = h.y - s.air, hy = y - HAND, tier = A.src.tier;
    ctx.save();
    if (A.k === "pole") {                           // 봉 그림자 — 부챗살로 번갈아 찌르다가 한 자루로 모인다
      const P = A.T === undefined ? 0 : clamp((A.t - A.T) / 0.1), b = Math.atan2(A.ay, A.ax);
      if (P < 1) for (let i = 0; i < 8; i++) {
        const q = [0, 5, 2, 7, 1, 6, 3, 4][i], a = b + (q - 3.5) * 0.155 * (1 - P), u = (A.t - 0.02 - (i % 4) * 0.09 - (i > 3 ? 0.035 : 0)) / 0.17, L2 = P ? mix(150, 60, P) : u < 0 ? 0 : PO.jab.r * (u < 0.4 ? out(u / 0.4) : u < 1 ? 1 - 0.55 * (u - 0.4) / 0.6 : 0.45); if (L2 < 20) continue;
        const [x1, y1] = at(x, hy, Math.cos(a), Math.sin(a), L2), [x0, y0] = at(x, hy, Math.cos(a), Math.sin(a), Math.max(12, L2 - 128));
        if (u > 0 && u < 0.7) trail(ctx, Array.from({ length: 7 }, (_, j) => at(x, hy, Math.cos(a), Math.sin(a), Math.max(12, L2 - (6 - j) * 16), 7)), 6, i % 2 ? 1 : crim(tier));
        rod(ctx, x0, y0, x1, y1, u > 0 && u < 0.6 ? 15 : 10, u > 0 && u < 0.6 ? 2 : tier); if (!P) pfx(ctx, "ruyi", (u - 0.3) * 0.17, x1, y1, 0.5, tier, { rot: i });
      }
    }
    if (A.k === "whirl" && !A.T) {                  // 두 바퀴 회전 — 봉과 초승달이 함께 돈다
      const a = Math.atan2(A.ay, A.ax) + A.t / WH.turn * TAU, S = WK_PX.arc, im = load("arc");
      for (const o of [0, Math.PI]) orbit(ctx, x, hy, a + o, WH.r / 180, 1, Math.floor(A.t * 20) % 4, o ? 1 - crim(tier) : crim(tier), 0.95 * Math.min(1, A.t * 6));
      if (im) for (const o of [0, Math.PI]) { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(x, hy); ctx.scale(1, SQ); ctx.rotate(a + o - 0.35); ctx.scale(WH.r / 76, WH.r / 76); ctx.drawImage(im, 2 * S.w, (o ? 1 : crim(tier)) * S.h, S.w, S.h, -76, -76, S.w, S.h); ctx.restore(); }
      const c = Math.cos(a), q = Math.sin(a) * SQ, L = WH.r * 0.92; rod(ctx, x - c * L, hy - q * L, x + c * L, hy + q * L, 11, tier);
    }
    if (A.k === "whirl" && A.T && !A.on.wave) { const [x1, y1] = at(x, hy, -A.ax, -A.ay, 86); rod(ctx, x, hy, x1, y1, 11, tier); }
    if (A.k === "counter" && A.T === undefined) { const a = time * 26, c = Math.cos(a) * 34, q = Math.sin(a) * 34, [cx, cy] = at(x, hy, A.ax, A.ay, 20); rod(ctx, cx - c, cy - q, cx + c, cy + q, 9, tier); if (A.t <= CT.perfect) spr(ctx, "hit", 1, cx, cy, 0.9); spr(ctx, "hoop", 2, cx, cy, 1.05, { rot: time * 5, row: crim(tier) }); }
    if (A.k === "cloud" && A.ride && !A.on.land) { spr(ctx, "cloud", Math.floor(time * 7) % 4, x, h.y - Math.min(s.air, 46) + 15, 1.2); { const v = s.mv[0] < 0 ? -1 : 1; pfx(ctx, "nimbus", time, x - v * 6, h.y - Math.min(s.air, 46) + 24, 1, 0, { sx: v }); } if (A.T === undefined) { const [vx] = s.mv; rod(ctx, x, hy + 4, x - (vx >= 0 ? 1 : -1) * 62, h.y + 2, 11, tier); if (h.anim?.walk > 0.05 || (h.hold || []).length) rocks(ctx, (time * 1.6) % 0.4, x - (vx >= 0 ? 62 : -62), h.y, 4, { R: 22, up: 30, k: 0.8, life: 0.4, seed: Math.floor(time * 4) }); } }
    if (A.k === "cloud" && !A.ride) rod(ctx, x, h.y + 4, x + 4, h.y - 84, 11, tier);
    if (A.k === "heavy" && A.T === undefined) {     // 모을수록 굵고 길어진다. 다 모으면 금빛 불꽃 한 번
      const L = 70 + 56 * A.c, w = 9 + 21 * A.c, j = A.c >= 1 ? Math.round(Math.sin(time * 40)) : 0, [x1, y1] = at(x, hy - 6, -A.ax, -A.ay, L); rod(ctx, ...at(x, hy - 10, -A.ax, -A.ay, 6 + 8 * A.c), x1 + j, y1 - 14, w, Math.max(tier, A.c >= 1 ? 2 : A.c > 0.5 ? 1 : 0)); if (A.t > A.full && A.t < A.full + 0.3) anim(ctx, "parry", A.t - A.full, x1, y1 - 14, 1.1);
      pfx(ctx, "gather", A.t, x1, y1 - 14, 0.6 + 0.5 * A.c, tier); if (A.t > A.full) pfx(ctx, "hoop", A.t - A.full, x1, y1 - 14, 0.8, tier);
    }
    if (A.k === "sky" && A.T !== undefined && !A.on.fall) rod(ctx, x - 26, hy - 20, x + 26, hy - 44, 9, tier);
    if (A.k === "ult") ultWyrm(ctx, A, x, h.y - s.air, tier, false, time);
    ctx.restore();
  }
}
/* 법천상지 — 지금 칸과 바라보는 쪽 */
const TITAN = 1.18;
const ultNow = (A) => { let q = A.spins[0]; for (const o of A.spins) if (A.t >= o.t0) q = o; return q; };
const ultRodAng = (A) => ultSweep(A, ultNow(A)).ang;
const ultEnd = (A) => { const Z = A.spins[A.spins.length - 1]; return A.T === undefined ? -1 : A.t - Z.t0 - Z.dur; };   // 마지막 바퀴 뒤 흐른 시간
function titanAt(A) {
  const rise = UL.up - 0.2, t = A.t, e = ultEnd(A), c = Math.cos(ultRodAng(A)), now = ultSweep(A, ultNow(A)); let i;
  if (t < UL.up) i = t < rise ? Math.min(5, t / 0.07) : 6 + Math.min(3, (t - rise) / 0.05); else if (e > 0.12) i = 15 + (e - 0.12) / 0.11; else i = 10 + Math.floor(t * (now.u < 1 ? 14 : 5)) % 2;
  i = Math.floor(i); if (i > 18) return null;
  const sx = c < 0 ? -1 : 1, spin = t >= UL.up, thin = spin && now.u > 0 && now.u < 1 ? Math.max(0.55, Math.min(1, Math.abs(c) * 1.5)) : 1;   // thin — 돌아설 때 옆으로 좁아져 몸을 튼 것처럼 보인다
  return { i, sx, thin };
}
/* 일봉멸천의 화룡 — 여의봉이 용으로 변해 거신을 감고 올랐다 앞 땅에 내리꽂히고, 몸을 휘며 한 바퀴씩 휩쓴 뒤 하늘로 오른다.
   머리가 늘 판정 각(ultSweep)과 반지름 위에 있다. 조각은 fx/wyrm.js, back 은 거신 등 뒤로 도는 몫만 */
const WYRM = { k: 1.5, gap: 17, lag: 2.5 };        // 크기 · 조각 사이(px) · 꼬리가 머리에 뒤처지는 각(라디안)
function wyrmPath(A, x, y, time) {                 // 꼬리 → 머리 점 [x, y, 앞쪽이면 1]
  const t = A.t, aim = Math.atan2(A.ay, A.ax), rise = UL.up - 0.2, N = 48, P = [], ease = (u) => u * u * (3 - 2 * u);
  const spot = (a, r, z) => [x + Math.cos(a) * r, y - 26 + Math.sin(a) * r * SQ - z, Math.sin(a) >= -0.05 ? 1 : 0];
  const climb = (s) => {                           // 0~0.7 감고 오르기 · 0.7~1 내리꽂기
    const u = clamp(s / 0.7), p = spot(aim - (1 - u) * 1.4 * TAU, mix(165, 105, u), 300 * u); if (s <= 0.7) return p;
    const v = (s - 0.7) / 0.3, e = spot(aim, UL.r - 30, 0); return [mix(p[0], e[0], v), mix(p[1], e[1], v * v) - Math.sin(v * Math.PI) * 46, 1];
  };
  const head = t < rise ? 0.7 * ease(clamp(t / rise)) : 0.7 + 0.3 * inn((t - rise) / 0.2);
  const q = ultNow(A), w = ultSweep(A, q), i = A.spins.indexOf(q), e = Math.max(0, ultEnd(A)), wait = A.T === undefined && w.u >= 1 ? clamp((t - UL.up - UL.turn) / UL.wait) : 0;
  const lag = WYRM.lag * (i > 0 ? mix(A.spins[i - 1].dir, q.dir, ease(clamp(w.u / 0.35))) : q.dir), into = out((t - UL.up) / 0.2);
  for (let n = 0; n <= N; n++) {
    const u = n / N, c = climb(Math.max(0, head - (1 - u) * 0.62)); if (t < UL.up) { P.push(c); continue; }
    const fly = inn(clamp((e - 0.04 - (1 - u) * 0.2) / 0.36)), R = mix(80, q.r - 30 + wait * 26, 1 - (1 - u) ** 1.6) + Math.sin(u * 11 - time * 9) * 13 * (1 - u * 0.6);
    const p = spot(w.ang - lag * (1 - u) + q.dir * fly * 3, mix(R, 120, Math.min(1, fly * 3)), fly * 950);
    P.push([mix(c[0], p[0], into), mix(c[1], p[1], into), into < 0.5 ? c[2] : p[2]]);
  }
  return P;
}
function ultWyrm(ctx, A, x, y, tier, back, time) {
  const t = A.t, row = crim(tier), w = ultSweep(A, ultNow(A)), q = ultNow(A);
  if (t >= UL.up && back === Math.sin(w.ang) < -0.05) { const fade = w.u < 1 ? clamp((w.u - 0.1) / 0.25) : 1 - clamp((t - q.t0 - q.dur) / 0.16); if (fade > 0.05) orbit(ctx, x, y - 30, w.ang - q.dir * 0.3, q.r / 215, q.dir, Math.floor(t * 20) % 4, row, 0.2 + 0.4 * fade); }
  const P = wyrmPath(A, x, y, time), S = []; let left = 0;   // 머리에서 꼬리 쪽으로 같은 간격으로 다시 찍는다
  for (let n = P.length - 1; n > 0; n--) { const [x1, y1, f] = P[n], [x0, y0] = P[n - 1], d = Math.hypot(x1 - x0, y1 - y0); if (d < 0.5) continue; for (; left <= d; left += WYRM.gap) { const v = left / d; S.push([mix(x1, x0, v), mix(y1, y0, v), f, Math.atan2(y1 - y0, x1 - x0)]); } left -= d; }
  const M = S.length, grow = clamp(t / 0.12);
  for (let n = M - 1; n >= 0; n--) {
    const [px, py, f, a] = S[n], u = n / Math.max(1, M - 1), k = WYRM.k * grow * (n ? mix(1, 0.3, clamp((u - 0.45) / 0.55)) : 1), o = { rot: a, sy: Math.cos(a) < 0 ? -1 : 1, row }, fr = Math.floor(time * 14 + n) % 4; if (!!f === back) continue;
    if (!n) { spr(ctx, "wyrm", fr, px, py, k, o); continue; }
    if (n === M - 1) spr(ctx, "wyrm", 14 + (fr >> 1), px, py, WYRM.k * grow * 0.7, o);
    if (n === 6 || n === Math.round(M * 0.45)) spr(ctx, "wyrm", 12 + (fr >> 1), px, py, k * 0.9, o);
    spr(ctx, "wyrm", (n % 3 ? 4 : 8) + fr, px, py, k, { ...o, sx: Math.max(1, WYRM.gap * 1.2 / (19 * k)) });   // 가는 꼬리는 늘여 틈을 메운다
  }
}

export function wukongIconStyle(s, size = 48) {
  const i = Math.max(0, WK_ICONS.indexOf(s));
  return { width: size, height: size, backgroundImage: `url(${WK_SRC}icons.webp)`, backgroundSize: `${WK_ICONS.length * size}px ${size}px`, backgroundPosition: `${-i * size}px 0`, backgroundRepeat: "no-repeat", imageRendering: "pixelated", borderRadius: 4 };
}
