/* ── 히든 직업 BLACK DRAGON 014(흑룡) 그리기(12월 30일 사용자 「크고 화려하게 흑룡 분위기에 맞춰서, 도트로」 — 격자 연습장) ─────────────
   흑룡은 한 장짜리 그림이 아니다. 머리 · 몸 마디 · 앞발 · 꼬리를 각도 칸(-90 ~ 90도, 15도 간격)으로 찍어 두고 칼길을 따라 이어 붙인다(drake).
   - 한 번짜리는 연출 fx sk_hr_*. 용과 잔상 · 분신은 사람과 줄을 서야 해서 blackdragonBodies 로 내보낸다(둘러 감을 때 뒤쪽 절반은 몸 뒤).
   - 시트 규격은 blackdragonPxData.js(design/effects/pixelfx/blackdragon/pack.py 가 쓴다). 그림을 못 불러오면 그 조각만 빠진다. 크기는 판정 크기에서 셈한다. */
import { blackdragonSeen, blackdragonTier } from "./blackdragonJob.js";
import { BD_SWORD } from "./blackdragonData.js";
import { BD_SRC, BD_PX, BD_ICONS } from "./blackdragonPxData.js";

/* 이펙트 크기(12월 30일 사용자 「이팩트 좀 더 크고 화려하게」) — 그림만 키운다. 판정은 blackdragonData.js 그대로 */
const BIG = 1.35, WIDE = 1.18, DRAGON = 1.3;       // BIG 터지고 무는 것 · WIDE 거리에 맞춘 참격 · DRAGON 용의 굵기
const TAU = Math.PI * 2, HAND = 28;               // HAND — 칼이 지나는 높이(발밑에서)
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), out = (u) => 1 - (1 - clamp(u)) ** 3, inn = (u) => clamp(u) ** 3, soft = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
const rnd = (a, b = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
let SQ = 0.78;

const imgs = {};
function load(name) {
  if (typeof Image === "undefined") return null;
  let im = imgs[name];
  if (im === undefined) { im = imgs[name] = new Image(); im.onerror = () => { imgs[name] = null; }; im.src = `${BD_SRC}${name}.webp`; }
  return im && im.complete && im.naturalWidth ? im : null;
}
let warmed = 0;
const warm = () => { if (!warmed) { warmed = 1; Object.keys(BD_PX).forEach(load); } };
// 지금 좌표에 i 번째 칸을 찍는다. 줄이 넘치는 시트는 cols 칸마다 아래로 이어진다
function cell(ctx, name, i, row = 0) {
  const S = BD_PX[name], im = load(name); if (!im) return;
  const N = Math.round(S.n * (S.up || 1)), f = Math.floor(clamp((S.loop ? i % S.n : i) * (S.up || 1) + 1e-6, 0, N - 1)), lines = Math.ceil(N / S.cols);
  const q = S.q || 1; ctx.imageSmoothingEnabled = q > 1; if (q > 1) ctx.imageSmoothingQuality = "high";   // 사용자 그림(흑룡도)은 도트가 아니라 매끈하게 줄인다
  ctx.drawImage(im, (f % S.cols) * S.w, (row * lines + Math.floor(f / S.cols)) * S.h, S.w, S.h, -S.cx / q, -S.cy / q, S.w / q, S.h / q);
}
// (x, y) 에 기준점. flat 이면 바닥 비율로 눌러 그린다(방향이 있는 참격)
function spr(ctx, name, i, x, y, k = 1, { a = 1, rot = 0, sx = 1, sy = 1, row = 0, flat = 0 } = {}) {
  if (a <= 0 || k <= 0) return;
  ctx.save(); if (a < 1) ctx.globalAlpha *= a; ctx.translate(Math.round(x), Math.round(y)); if (flat) ctx.scale(1, SQ); if (rot) ctx.rotate(rot); ctx.scale(sx * k, sy * k); cell(ctx, name, i, row); ctx.restore();
}
function anim(ctx, name, t, x, y, k, o = {}) {     // dur 를 주면 그 시간에 맞춰 늘인다
  const S = BD_PX[name]; if (t < 0) return;
  const i = o.dur ? (t / o.dur) * S.n : t * S.fps;
  if (!S.loop && i >= S.n) return;
  spr(ctx, name, i, x, y, k, o);
}
const at = (x, y, ax, ay, d, s = 0) => [x + ax * d - ay * s, y + (ay * d + ax * s) * SQ];

/* ── 흑룡 — pts 는 꼬리부터 머리까지의 화면 길. k 1 이 머리 200px. head 0 이면 꼬리만, show(x, y, u) 가 거짓인 마디는 건너뛴다 ── */
// lean — 거의 위아래로 갈 때 어느 쪽을 볼지(용 전체가 가는 쪽). 없으면 곧게 오르내리는 용의 머리와 몸이 마디마다 좌우로 뒤집힌다
const facing = (dx, dy, lean = 0) => { const L = Math.abs(dx) < 0.22 * Math.abs(dy) ? lean < 0 : dx < 0; return [Math.round((Math.atan2(dy, Math.max(0, L ? -dx : dx)) / Math.PI * 180 + 90) / 15), L ? -1 : 1]; };
function drake(ctx, pts, { k = 1, open = 0, red = 0, head = 1, show, legs = 1, look }) {
  const step = 10 * k, P = []; let left = 0;
  for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], l = Math.hypot(x1 - x0, y1 - y0); let d = left; for (; d < l; d += step) P.push([x0 + (x1 - x0) * d / l, y0 + (y1 - y0) * d / l]); left = d - l; }
  const n = P.length; if (n < 3) return;
  const dir = (i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; return [b[0] - a[0], b[1] - a[1]]; };
  const lean = look ? look[0] : P[n - 1][0] - P[0][0];
  const ok = (i) => !show || show(P[i][0], P[i][1], i / (n - 1));
  if (ok(0)) { const [f, s] = facing(...dir(0), lean); spr(ctx, "tail", f, P[0][0], P[0][1], k * 0.95, { sx: s }); }
  const foot = legs && n > 22 ? [Math.round(n * 0.38), Math.round(n * 0.8)] : [];
  for (let i = 0; i < n; i++) {
    if (!ok(i)) continue;
    const u = i / (n - 1), th = k * 1.2 * mix(0.38, 1, soft(u / 0.55)) * (u > 0.9 ? mix(1, 0.86, (u - 0.9) / 0.1) : 1), [f, s] = facing(...dir(i), lean);
    if (foot.includes(i)) spr(ctx, "leg", f, P[i][0], P[i][1] + 5 * th, k * 0.95, { sx: s });
    spr(ctx, "body", f, P[i][0], P[i][1], th, { sx: s, row: (red ? 2 : 0) + (i % 3 === 1 ? 1 : 0) });
  }
  if (head && ok(n - 1)) { const H = P[Math.max(0, n - 6)], [f, s] = look ? facing(look[0], look[1], look[0]) : facing(P[n - 1][0] - H[0], P[n - 1][1] - H[1], lean), big = k > 0.62; spr(ctx, big ? "bighead" : "head", f, P[n - 1][0], P[n - 1][1], big ? k : k * 2, { sx: s, row: open ? 1 : 0 }); }
}
// 획득 루트의 흑룡(rtQuestArt.js)도 같은 용이다. 그림이 아직이면 false
export function drawBdDrake(ctx, pts, o, sq) { SQ = sq; warm(); if (!["body", "tail", "leg", "bighead"].every(load)) return false; ctx.save(); drake(ctx, pts, o); ctx.restore(); return true; }
const curve = (fn, a, b, n = 40) => { const o = []; for (let i = 0; i <= n; i++) o.push(fn(a + (b - a) * i / n)); return o; };

/* 기술마다 용이 지나는 길 — T 흐른 시간. 돌려주는 back 은 「몸 뒤로 도는 마디」의 판정 */
const SHAPE = {
  helix(f, T) {                                    // 발밑에서 나선으로 솟는다. 왼쪽을 보고 쓰면 거꾸로 감아 머리도 왼쪽을 본다
    const m = f.ax < 0 ? -1 : 1, s = 1.5 * out(T / f.life * 1.05), fn = (v) => { const a = v * 2.1 * TAU + 0.6, r = f.r * (1.05 - 0.3 * Math.min(1, v)); return [f.x + m * Math.cos(a) * r, f.y - 12 + Math.sin(a) * r * SQ * 0.8 - f.top * Math.max(0, v) ** 1.15]; };
    return { pts: curve(fn, Math.max(0, s - 0.62), s, 60), open: s > 0.8, k: f.k * clamp((f.life - T) / 0.12), turn: m };
  },
  ring(f, T) {                                     // 원을 닫고 안쪽으로 조인다
    const u = soft((T - f.squeeze + 0.22) / 0.22), r = f.r * mix(1.12, 0.62, u), h = f.a0 + T * 9;
    return { pts: curve((a) => [f.x + Math.cos(a) * r, f.y - 26 + Math.sin(a) * r * SQ], h - Math.min(5.2, T * 26), h, 60), open: u > 0.2, k: f.k * clamp((f.life - T) / 0.14) };
  },
  dive(f, T) {                                     // 하늘에서 같은 자리를 꿰뚫는다. 땅에 닿은 마디는 땅속으로 사라진다
    const v = T < f.hit ? 0.15 + 0.85 * inn(T / f.hit) ** 0.7 : 1 + (T - f.hit) / (f.life - f.hit) * 1.15, s = f.ax < 0 ? 1 : -1;   // 시전한 사람 쪽 하늘에서 공격한 쪽으로
    return { pts: curve((q) => [f.x + s * (230 * (1 - q) + Math.sin(q * 7) * 46 * (1 - q)), f.y - f.top * (1 - q) * 1.15], v - 1.1, Math.min(1, v), 50), head: v < 1, open: 1, k: f.k };
  },
  twin(f, T) {                                     // 검에서 좌우로 갈라져 나가 겨눈 자리에서 맞부딪친다
    const v = T / f.hit * 0.98, w = f.i ? -1 : 1, [sx, sy] = at(f.x, f.y, f.ax, f.ay, 10, w * 14), [cx, cy] = at(f.x, f.y, f.ax, f.ay, 190, w * 210), [ex, ey] = at(f.x1, f.y1, f.ax, f.ay, 0, w * 16);
    const fn = (q) => { const p = 1 - q; return [p * p * sx + 2 * p * q * cx + q * q * ex, p * p * (sy - 24) + 2 * p * q * (cy - 24) + q * q * (ey - 24)]; };
    return { pts: v - 0.85 < 1 ? curve(fn, Math.max(0, v - 0.85), Math.min(1, v), 40) : [], head: v < 1.02, open: v > 0.5, k: f.k * (1 - soft((T - f.hit) / 0.2)) };   // 부딪친 뒤 몸은 불길 속으로 스러진다
  },
  rush(f, T) {                                     // 아홉 칼길에서 쇄도한다
    const R = 380, v = 0.2 + 0.8 * inn(T / f.hit) ** 0.8, q0 = T > f.hit ? (T - f.hit) / (f.life - f.hit) : 0, c = Math.cos(f.a), s = Math.sin(f.a);
    return { pts: curve((q) => { const d = -R * (1 - q), w = Math.sin(q * 9 + f.i) * 24 * (1 - q); return [f.x + c * d - s * w, f.y - 26 + (s * d + c * w) * SQ]; }, mix(v - 0.8, 1, q0), v, 26), head: !q0, open: v > 0.45, k: f.k * (1 - soft(q0 * 1.1)) };
  },
  end(f, T) {                                      // 공격한 쪽으로 나가 세 검로를 돌다가 나선으로 승천한다. 끝은 하늘로 빠져나간다
    const a0 = Math.atan2(f.ay, f.ax) - Math.PI / 2, fn = (t) => { const z = soft((t - 0.85) / 1.25), a = a0 + 6.6 * t, r = f.r * mix(1.12, 0.42, z); return [f.x + Math.cos(a) * r, f.y - 34 + Math.sin(a) * r * SQ - 620 * z ** 1.25]; };
    return { pts: curve(fn, Math.max(0, T - 0.95), T, 80), open: T > 0.9, k: f.k * clamp(T / 0.1) * clamp((f.life - T) / 0.15) };
  },
};
function drawDrake(ctx, f, T, part) {
  const S = SHAPE[f.shape]?.(f, T); if (!S || S.pts.length < 2 || S.k < 0.1) return;
  const { pts } = S, dirs = pts.map((p, i) => pts[Math.min(pts.length - 1, i + 1)][0] - pts[Math.max(0, i - 1)][0]);
  // 화면 시계 방향으로 도는 길에서는 오른쪽으로 가는 마디가 뒤쪽이다(turn −1 은 거꾸로 돈다)
  const grow = mix(0.35, 1, soft(T / 0.13));       // 불쑥 나타나지 않고 자라며 나온다
  drake(ctx, pts, { ...S, k: S.k * DRAGON * grow, red: f.red, show: part ? (x, y, u) => (dirs[Math.round(u * (pts.length - 1))] * (S.turn || 1) > 0 ? -1 : 1) === part : null });
}
Object.assign(SHAPE, {
  dash(f, T) {                                     // 검에서 나와 칼길을 따라 뚫고 나간다
    const dx = f.x1 - f.x, dy = f.y1 - f.y, v = 1.25 * soft(T / f.life * 1.15) ** 0.8, l = Math.hypot(dx, dy) || 1, fn = (q) => { const w = Math.sin(q * 6) * 9; return [f.x + dx * q - dy / l * w, f.y + dy * q + dx / l * w - HAND]; };
    return { pts: curve(fn, Math.max(0, v - 0.95), v, 30), open: 1, k: f.k * soft((f.life - T) / 0.16) };   // 머리가 먼저 사라지지 않는다
  },
  arc(f, T) {                                      // 초승달을 따라 휘감아 문다
    const s = f.step % 2 ? -1 : 1, b = Math.atan2(f.ay, f.ax), v = soft(T / f.life * 1.2), fn = (q) => { const a = b + s * (-1.7 + 3.4 * q); return [f.x + Math.cos(a) * f.r, f.y - HAND + Math.sin(a) * f.r * SQ]; };
    return { pts: curve(fn, Math.max(0, v - 0.75), v, 36), open: 1, k: f.k * soft((f.life - T) / 0.14) };
  },
});
const ROUND = { helix: 1, ring: 1, end: 1 };       // 둘러 감는 길 — 앞뒤로 나눠 그린다

/* ── 연출 ── */
const cut = (ctx, f, i, len = f.len, w = f.w, x = f.x, y = f.y, ax = f.ax, ay = f.ay) => { const dy = ay * SQ, n = Math.hypot(ax, dy) || 1; ctx.save(); ctx.translate(x, y - HAND); ctx.rotate(Math.atan2(dy, ax)); ctx.scale(len * n / 300, w * (ax < 0 ? -1.2 : 1.2)); cell(ctx, "line", i); ctx.restore(); };
const holdLine = (T, end) => (T > end - 0.3 ? 5 + (T - end + 0.3) * 24 : Math.min(5, T * 24));   // 벌어진 채 버티다가 흩어진다
const crescent = (ctx, f, x, y, t, dur, k, o = {}) => { const s = (f.step % 2 ? -1 : 1) * (f.ax < 0 ? -1 : 1), i = t / dur * BD_PX.slash.n; if (i < 0 || i >= BD_PX.slash.n) return; spr(ctx, "slash", i, x, y - HAND, k, { rot: Math.atan2(f.ay, f.ax) + (f.tilt ? s * 0.42 : 0), sy: s, flat: !f.tilt, ...o }); };
// 자리 하나를 휘며 스치는 검기 — (dx, dy) 벤 방향, r 반길이, side 볼록한 쪽
const moon = (ctx, x, y, dx, dy, r, i, side = 1) => { if (i < 0 || i >= BD_PX.slash.n) return; const a = Math.atan2(dy, dx) - Math.PI / 2 * side, k = r / 138, d = 118 * k; spr(ctx, "slash", i, x - Math.cos(a) * d, y - Math.sin(a) * d, k, { rot: a, sy: side }); };
const around = (f, n) => Array.from({ length: n }, (_, i) => { const a = i * 7 % n / n * TAU; return [f.x + Math.cos(a) * f.r * 0.85, f.y + Math.sin(a) * f.r * 0.85 * SQ]; }).sort((a, b) => a[1] - b[1]);
// 칼길을 따라 줄지어 솟는 불길
const flames = (ctx, T, pts, k = 1) => [0, 2].forEach((core) => pts.forEach(([x, y], i) => anim(ctx, "flame", T - i / pts.length * 0.12, x, y + 4, k * (0.8 + 0.4 * rnd(i, 3)), { sx: i % 2 ? -1 : 1, row: core + (i % 3 === 1 ? 1 : 0) })));   // 테두리를 다 그린 뒤 속을 덮어 한 덩어리로 잇는다
const FX = {
  hit: (ctx, f, T) => anim(ctx, "hit", T, f.x, f.y - HAND, (f.sm ? 0.62 : 1.05) * BIG, { rot: f.ax !== undefined ? Math.atan2(f.ay * SQ, f.ax) + 0.35 : rnd(f.x, f.y) * TAU, dur: f.life }),
  line(ctx, f, T) { const t = T - (f.wait || 0); cut(ctx, f, t < 0 ? 0 : f.keep ? holdLine(t, f.life) : t / Math.max(0.1, f.life - (f.wait || 0)) * BD_PX.line.n, f.len, t < 0 ? 0.7 : f.w * BIG); },
  blaze(ctx, f, T) { flames(ctx, T - (f.wait || 0) - 0.05, Array.from({ length: Math.round(f.len / 46) }, (_, i) => at(f.x, f.y, f.ax, f.ay, 34 + i * 46, (i % 2 ? 10 : -10))), 0.75 * f.w); },
  jaws(ctx, f, T) { const L = f.ax < 0, rot = Math.atan2(f.ay * SQ, f.ax) - (L ? Math.PI : 0), t = T + 0.375 - (f.bite ?? 0.12);   // 공격한 쪽으로 물며 나간다
    anim(ctx, "bite", t, f.x, f.y - 34, f.r / 122 * 1.25 * (1 - soft((t - 0.52) / 0.17)), { rot, sx: L ? -1 : 1 }); },
  burst(ctx, f, T) { const k = f.r / 128 * BIG * (f.big ? 1.22 : 1); if (f.big === 2) for (const s of [-1, 1]) anim(ctx, "burst", T - 0.07, f.x + s * f.r * 0.72, f.y - 14, k * 0.66, { sx: s }); anim(ctx, "burst", T, f.x, f.y, k, { dur: Math.max(f.life, 0.6) }); },
  slash: (ctx, f, T) => crescent(ctx, f, f.x, f.y, f.thin ? T + 0.03 : T, f.life, f.r / 134 * WIDE),
  wound(ctx, f, T) { for (const s of [-1, 1]) moon(ctx, f.x, f.y - HAND, s * 0.8, 0.62, f.r * 1.1, T * 24); },
  petal(ctx, f, T) {                                // 흑룡난무 · 구룡연섬 — 벨 때마다 휜 검기 한 장이 남아 천천히 돌며 소용돌이 꽃이 된다
    const i = T > f.life - 0.2 ? 5 + (T - f.life + 0.2) * 24 : Math.min(4, T * 24), k = f.r / 250, a = Math.atan2(f.ay, f.ax) + (f.life - T) * -1.6, c = Math.cos(a), s = Math.sin(a);
    spr(ctx, "slash", i, f.x - (c * 22 + s * 138) * k, f.y - HAND - (s * 22 - c * 138) * k * SQ, k, { rot: a, flat: 1 });
  },
  guard(ctx, f, T) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + T * 4; spr(ctx, "scale", T * 14 + i, f.x + Math.cos(a) * 26, f.y - 32 + Math.sin(a) * 30, 0.5, { rot: a }); } },
  parry(ctx, f, T) { anim(ctx, "hit", T, f.x, f.y, 1.5, { dur: f.life }); anim(ctx, "hit", T - 0.03, f.x, f.y, 1.2, { rot: 1.5, dur: f.life }); },
  fang: (ctx, f, T) => anim(ctx, "fang", T, f.x, f.y - HAND, f.len / 205 * 1.4, { rot: Math.atan2(f.ay * SQ, f.ax), sy: f.ax < 0 ? -1 : 1 }),
  rift(ctx, f, T) { if (T < f.lead) spr(ctx, "rift", 1, f.x, f.y, 0.95, { sx: 0.6 }); else anim(ctx, "rift", T - f.lead, f.x, f.y, 0.78 + f.w * 0.14, { sx: 0.9 + f.w * 0.2, dur: f.life - f.lead }); },
  ring(ctx, f, T) { const u = out(T / (f.life * 0.72)), a = (f.a ?? Math.atan2(f.ay, f.ax)) + f.dir * u * (f.half ? Math.PI : TAU), up = f.up ? 50 * u : 0; for (const q of f.half ? [0] : [0, Math.PI]) spr(ctx, "ring", T * 20 % 4, f.x, f.y - HAND - up, f.r / 192 * 1.12, { rot: a + q, sy: f.dir, flat: 1, row: f.dark ? 1 : 0, a: clamp((f.life - T) / 0.1) }); },
  scales(ctx, f, T) {                               // 부채꼴로 펼쳐졌다가 칼끝 한 점에 포개지고 다시 튄다
    const n = 18, b = Math.atan2(f.ay, f.ax); for (let i = 0; i < n; i++) {
      const a = b + (i / (n - 1) - 0.5) * 2.5, r = f.r * (0.55 + 0.45 * rnd(i, 2)), [ox, oy] = at(f.x, f.y - 34, Math.cos(a), Math.sin(a), r * out(T / 0.16)), z = rnd(i, 3) * 40, q = inn((T - f.fold * 0.5) / (f.fold * 0.5)), w = out((T - f.pop) / 0.32), [tx, ty] = at(f.px, f.py - 30, Math.cos(a), Math.sin(a), w * f.r * 1.1 * (0.6 + rnd(i) * 0.6), (rnd(i, 5) - 0.5) * 60 * w);
      const x = mix(ox, tx + (1 - w) * Math.cos(i * 2.4) * 10, q), y = mix(oy - z, ty + (1 - w) * Math.sin(i * 2.4) * 10, q), rot = mix(a, T < f.pop ? i * 2.4 : a, q); if (T < f.life - 0.06) spr(ctx, "scale", q > 0.3 && T < f.pop ? 0 : T * 14 + i, x, y, (1.6 + rnd(i, 4) * 0.9) * (1 - 0.6 * clamp((T - f.pop) / 0.4)), { rot });
    }
  },
  bolt(ctx, f, T) { const dx = f.x1 - f.x, dy = f.y1 - f.y, d = Math.hypot(dx, dy), n = Math.max(1, Math.round(d / 130)); ctx.save(); ctx.translate(f.x, f.y - 22); ctx.rotate(Math.atan2(dy, dx)); for (let i = 0; i < n; i++) { ctx.save(); ctx.translate(d / n * i, 0); ctx.scale(d / n / 160, 1.5 + 0.7 * inn(T / f.life)); cell(ctx, "bolt", (Math.floor(T * 20) + i * 2) % 6); ctx.restore(); } ctx.restore(); },
  thunder: (ctx, f, T) => anim(ctx, "thunder", T, f.x, f.y, f.r / 118 * BIG),
  squeeze(ctx, f, T) { const u = out(T / 0.3), k = f.r / 192 * mix(1.15, 0.45, u); for (const q of [0, Math.PI]) spr(ctx, "ring", 0, f.x, f.y - HAND, k, { rot: T * 14 + q, flat: 1, a: clamp((f.life - T) / 0.12) }); anim(ctx, "hit", T, f.x, f.y - HAND, 1.8, { rot: 0.8, dur: f.life }); flames(ctx, T, around(f, 12), 0.9); },
  rise(ctx, f, T) { const u = out(T / f.life); spr(ctx, "slash", T / f.life * BD_PX.slash.n, f.x - f.dir * 40, f.y - 30 - 90 * u, f.r / 118 * WIDE, { rot: f.dir > 0 ? -0.75 : Math.PI + 0.75, sy: f.dir > 0 ? -1 : 1 }); anim(ctx, "burst", T, f.x, f.y, f.r / 210, { dur: 0.6 }); },
  mirror(ctx, f, T) { flames(ctx, T, around(f, 18), 1.15); anim(ctx, "mirror", T, f.x, f.y + 20, f.r / 205 * 1.2); },
  heaven(ctx, f, T) {                               // 겨눈 길을 따라 치켜 벤 검기 세 겹이 서고 그 한가운데서 용오름이 하늘로 감겨 오른다. 바닥에는 휜 칼길
    if (T < f.a) return; const t = T - f.a, hold = f.b - f.a, i = t < 0.15 ? t * 20 : t < hold ? 3 + (t * 20) % 6 : 9 + (t - hold) * 20;   // 3~8 칸은 도는 되풀이
     if (i >= BD_PX.rift.n) return;
    cut(ctx, f, t < hold ? Math.min(4, t * 24) : 5 + (t - hold) * 20, f.len * 1.04, f.w / 120, f.x, f.y + 14);
    const [mx, my] = at(f.x, f.y, f.ax, f.ay, f.len * 0.55), d = f.ax < 0 ? -1 : 1, v = t < hold ? Math.min(4, t * 24) : 4 + (t - hold) * 24;
    for (const [q, k] of [[0.22, 1], [0.48, 1.35], [0.78, 1.75]]) { const [x, y] = at(f.x, f.y, f.ax, f.ay, f.len * q - 90 * k); if (v - q * 2 > 0) spr(ctx, "slash", v - q * 2, x, y - 105 * k, k * (1 + 0.15 * f.c), { rot: d > 0 ? -0.25 : Math.PI + 0.25, sy: -d }); }   // 땅에서 하늘로 치켜 벤 검기 세 겹
    spr(ctx, "rift", i, mx, my, 0.95 + f.c * 0.25);
    if (t > hold) for (let j = 0; j < 3; j++) anim(ctx, "burst", t - hold - j * 0.05, ...at(f.x, f.y, f.ax, f.ay, f.len * (0.25 + j * 0.3)), 0.8 + 0.35 * f.c);
  },
  sever(ctx, f, T) {                                // 겨눈 쪽으로 검기 네 겹이 물결처럼 서 있다가 cut 에 밀려 나가며 터진다. 모으면 한 점을 감는 소용돌이가 된다
    const b = Math.atan2(f.ay, f.ax), n = 4, go = Math.max(0, T - f.cut), i = T < f.cut ? Math.min(3.5, T * 24) : 4 + go * 16; if (i >= BD_PX.slash.n) return;
    const u = f.ft === undefined ? 0 : out((T - f.ft) / 0.22);
    for (let j = 0; j < n; j++) {
      const r0 = f.len * (0.34 + 0.22 * j) * (1 + 0.07 * out(T / 0.9) + 0.5 * go), a = b + u * (j / n * TAU + (T - (f.ft || 0)) * 7), k = mix(r0 / 140, 1.1, u), c = Math.cos(a), s = Math.sin(a), q = i - j * 0.4; if (q < 0) continue;
      spr(ctx, "slash", q, mix(f.x, (f.fx ?? f.x) - (c * 22 + s * 138) * k, u), mix(f.y, (f.fy ?? f.y) - (s * 22 - c * 138) * k * SQ, u) - HAND, k, { rot: a, sy: j % 2 && !u ? -1 : 1, flat: 1 });
    }
  },
  fallcut(ctx, f, T) { const s = f.ax < 0 ? -1 : 1; anim(ctx, "slash", T, f.x - s * 46, f.y - f.top * 0.55, f.top / 175, { rot: s > 0 ? 0.35 : Math.PI - 0.35, sy: s, dur: f.life }); anim(ctx, "burst", T - 0.1, f.x, f.y, 0.9); },
  claw(ctx, f, T) { anim(ctx, "claw", T, f.x, f.y - HAND, f.r / 172 * WIDE, { rot: Math.atan2(f.ay, f.ax), sy: f.ax < 0 ? -1 : 1, flat: 1 }); },
  tail(ctx, f, T) { const d = Math.hypot(f.x1 - f.x, f.y1 - f.y) || 1, nx = -(f.y1 - f.y) / d, ny = (f.x1 - f.x) / d, u = out(T / 0.2), v = inn((T - 0.24) / 0.24), fn = (q) => { const b = Math.sin(q * Math.PI) * 80 * (1 - u * 0.6); return [mix(f.x, f.x1, q * 1.12) + nx * b, mix(f.y, f.y1, q * 1.12) + ny * b * SQ - 24]; }; if (u - v > 0.05) drake(ctx, curve(fn, u, v, 24), { k: 0.85, head: 0, legs: 0 }); anim(ctx, "burst", T - 0.12, f.x1, f.y1, 1.05); },
  awake(ctx, f, T) { flames(ctx, T - 0.1, around({ ...f, r: 170 }, 16), 1.1); anim(ctx, "burst", T, f.x, f.y, 2, { dur: 0.95 }); anim(ctx, "burst", T - 0.16, f.x, f.y, 1.1); anim(ctx, "aura", T, f.x, f.y, 1.7, { row: 2, a: clamp((f.life - T) / 0.2) }); },
  sheath: (ctx, f, T) => { const [x, y] = at(f.x, f.y - HAND, f.ax, f.ay, 14 + 26 * Math.sin(clamp(T / f.life) * Math.PI)); spr(ctx, "sword", 2, x, y, 0.72, { rot: Math.atan2(f.ay * SQ, f.ax) }); anim(ctx, "hit", T - 0.06, ...at(f.x, f.y - HAND, f.ax, f.ay, 78), 0.6); },
};
/* 그리는 차례(12월 30일 사용자 「불꽃이 용을 가려서 이상해」) — 불길(불붙은 칼길 · 용오름 포함)은 늘 모든 사람 뒤 · 용 뒤에 두고, 칼자취도 용이 나와 있는 동안에는 용 뒤로 간다 */
const FIRE = { burst: 1, rift: 1, squeeze: 1, mirror: 1, awake: 1, thunder: 1, rise: 1, blaze: 1, line: 1, fang: 1, heaven: 1 }, BLADE = { slash: 1, ring: 1, petal: 1, fallcut: 1, wound: 1, bolt: 1, sever: 1, scales: 1 };
const drakeY = (f) => (ROUND[f.shape] ? f.y - 3 : Math.max(f.y, f.y1 ?? f.y) + 6);
const dragonY = (g, f) => (g?.fx || []).reduce((y, q) => (q.kind === "sk_hr_drake" && q.pi === f.pi && q.map === f.map ? Math.min(y, drakeY(q)) : y), Infinity);
export function drawBlackdragonFx(ctx, f, p, sq, g) {
  if (!f.kind.startsWith("sk_hr_")) return false;
  const k = f.kind.slice(6), fn = FX[k]; if (!fn || FIRE[k] || (BLADE[k] && dragonY(g, f) < Infinity)) return true;   // 사람 · 용과 줄을 서는 것은 blackdragonBodies 가 그린다
  SQ = sq; warm(); ctx.save(); fn(ctx, f, p * f.life, g?.heroes?.[f.pi]); ctx.restore();
  return true;
}

/* ── 바닥 ── */
export function drawBlackdragonGround(ctx, g, M, sq, show) {   // show — 사람이 많을 때 덜어 낸 남의 연출은 거짓(rpgArt.js CROWD)
  SQ = sq;
  for (const f of g.fx || []) {
    if (f.map !== M.id || !f.kind?.startsWith("sk_hr_") || (show && !show(f))) continue; const T = f.life - f.t, k = f.kind.slice(6);
    if (k === "crack") anim(ctx, "crack", T, f.x, f.y, f.r / 118, { dur: f.life });
    if (k === "pool") { const s = out(T / 0.22) * (1 - inn((f.life - T < 0.25 ? 1 - (f.life - T) / 0.25 : 0))); anim(ctx, "pool", T, f.x, f.y, f.r / 206 * s); if (T > f.split - 0.26) spr(ctx, "crack", T < f.split ? 1 + (T - f.split + 0.26) * 8 : 4 + (T - f.split) * 10, f.x, f.y, f.r / 112 * s); }
  }
}

/* ── 사람과 줄 서는 것 — 용 · 잔상 · 물속의 분신 · 검집으로 빨려 드는 용 ── */
export function blackdragonBodies(g, M, show) {
  const o = [];
  for (const f of g.fx || []) {
    if (f.map !== M.id || !f.kind?.startsWith("sk_hr_") || (show && !show(f))) continue; const T = f.life - f.t, k = f.kind.slice(6), h = g.heroes[f.pi];
    if (k === "drake") { if (ROUND[f.shape]) o.push({ y: f.y - 3, k, f, T, part: -1 }, { y: f.y + 3, k, f, T, part: 1 }); else o.push({ y: drakeY(f), k, f, T, part: 0 }); }
    const top = Math.min(f.y - 5, dragonY(g, f) - 1, ...g.heroes.filter((q) => q && q.map === M.id).map((q) => q.y - 5));   // 불 위쪽에 선 사람도 가리지 않는다(12월 30일 사용자 「불이 캐릭터를 가리지 않게 해줘」)
    if (FIRE[k] || (BLADE[k] && dragonY(g, f) < Infinity)) o.push({ y: top, k: "fx", fn: k, f, T });
    if (k === "line" && !f.keep && f.w >= 1) o.push({ y: top - 0.5, k: "fx", fn: "blaze", f, T });
    if ((k === "burst" && f.big) || k === "awake" || k === "mirror") o.push({ y: top - 1, k: "nova", f, T });      // 큰 마무리 — 사람 뒤에서 솟는 흑염
    if (!h) continue;
    if (k === "ghost") for (let i = 0; i < 4; i++) { const u = (i + 0.5) / 4, x = mix(f.x, f.x1, u), y = mix(f.y, f.y1, u); if (T > u * 0.05 && f.t > (1 - u) * 0.2) o.push({ y: y - 1, k, h, x, z: mix(f.z0, f.z1, u), dir: f.dir, side: 1, crim: i > 2 }); }
    if (k === "pool") for (const [t, s] of f.clones) { const v = T - t + 0.16; if (v < 0 || v > 0.42) continue; const [x, y] = at(f.x, f.y, f.ax, f.ay, 0, s * f.r * 0.6); o.push({ y, k: "ghost", h, x, z: 0, dir: x > f.x ? -1 : 1, side: 1, crim: 1, rise: Math.min(clamp(v / 0.1), clamp((0.42 - v) / 0.1)), sword: 1 }); }
  }
  for (const h of g.heroes) { const s = h && h.map === M.id && !(h.down > 0) && blackdragonSeen(h), A = s?.act; if (A?.k === "heaven" && A.T === undefined) o.push({ y: h.y - 3, k: "charge", h, A, part: -1 }, { y: h.y + 3, k: "charge", h, A, part: 1 }); }
  return o;
}
export function drawBlackdragonBody(ctx, q, sq, art) {
  SQ = sq; warm(); ctx.save();
  if (q.k === "nova") { const r = q.f.r || 165; anim(ctx, "nova", q.T, q.f.x, q.f.y, r / 165 * 2 * (q.f.big === 2 ? 1.25 : 1), { dur: Math.max(0.85, q.f.life) }); }
  else if (q.k === "fx") FX[q.fn](ctx, q.f, q.T);
  else if (q.k === "drake") drawDrake(ctx, q.f, q.T, q.part);
  else if (q.k === "charge") {                     // 모을수록 좁게 감기며 검집으로 빨려 들어간다
    const { h, A, part } = q, a = -A.t * 9, r = mix(175, 46, A.c), fn = (v) => [h.x + Math.cos(a + v * 5.4) * r * (0.3 + 0.7 * v), h.y - 30 + Math.sin(a + v * 5.4) * r * (0.3 + 0.7 * v) * SQ];
    drake(ctx, curve(fn, 1, 0.12, 50), { k: mix(0.78, 0.42, A.c) * clamp(A.t / 0.12), open: 1, show: (x, y) => (y > h.y - 30 ? 1 : -1) === part });
  } else {
    const im = art?.(q.h, "side"), W = im && inkBody(im, q.crim); if (W) { const hh = /\/blackdragon-[mf]\//.test(im.src) ? 68 * OWN : 68, ww = hh * W.width / W.height, up = q.rise ?? 1; ctx.translate(q.x, q.y - q.z); if (q.dir > 0) ctx.scale(-1, 1); ctx.imageSmoothingEnabled = false;   /* 옆 그림은 왼쪽을 본다 */ ctx.drawImage(W, 0, 0, W.width, W.height * up, -ww / 2, -hh * up + 3, ww, hh * up); if (q.sword && up > 0.9) spr(ctx, "sword", 0, -10, -30, 0.7, { rot: 0.3, sx: -1, sy: -1 }); }
  }
  ctx.restore();
}
/* 먹빛 잔상 — 내 몸 그림을 검정 · 진홍 네 단계로 눌러 비춘다 */
const inks = [new WeakMap(), new WeakMap()], INK = [[[13, 10, 14], [28, 20, 26], [66, 18, 26], [150, 26, 34]], [[30, 8, 14], [110, 16, 26], [213, 25, 32], [255, 150, 110]]];
function inkBody(im, crim) {
  const m = inks[crim ? 1 : 0], G = INK[crim ? 1 : 0]; let c = m.get(im); if (c !== undefined) return c;
  c = null; const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height; if (!w || typeof document === "undefined") return null;
  try { c = document.createElement("canvas"); c.height = 68; c.width = Math.max(1, Math.round(68 * w / h)); const x = c.getContext("2d"); x.drawImage(im, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) { const l = p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11, q = G[Math.min(3, Math.floor(l / 62))]; p[i] = q[0]; p[i + 1] = q[1]; p[i + 2] = q[2]; p[i + 3] = p[i + 3] > 110 ? 255 : 0; } x.putImageData(d, 0, 0); } catch { c = null; }
  m.set(im, c); return c;
}

/* ── 몸 — 왼손의 검집 · 뽑은 검 · 역린 단계 · 반인반룡. 몸 그림은 보기마다 보는 쪽이 달라(front 오른쪽 · turn 과 side 왼쪽, heroView)
   먼저 +x 가 h.dir 쪽이 되게 맞춘다. 뽑은 검은 공격한 쪽(s.look)을 가리킨다 ── */
/* 뽑은 흑룡도의 자세 [x, y, 각도, 날 뒤집기] — 그림의 볼록한 쪽이 날이라 늘 그쪽이 베는 방향을 앞서게 뒤집는다(sy -1 이면 날이 아래)
   당기기 → 검기와 같은 쪽으로 베기 → 벤 끝에서 멈춤 → 앞으로 겨눔(GUARD) → 검집에 넣기 */
const GUARD = 0.42, PUT = 2.72, PULL = 1.9, OVER = 1.2;   // PUT 검집이 놓인 각 · PULL 당기는 각 · OVER 겨눈 쪽을 지나 베어 넘기는 각
const near = (a, b) => { const d = (b - a) % TAU; return a + (d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d); };   // a 에서 가까운 쪽으로 도는 b
function bladePose(h, s, time) {
  const c = s.cut, W = BD_SWORD, dir = h.dir || 1, [lx, ly] = s.look || [dir, 0], th = Math.atan2(ly * SQ, lx * dir), fl = (lx < 0 ? -1 : 1) * dir;
  const hand = (a, e) => [Math.cos(a) * 12, -30 + Math.sin(a) * 8, a, e];
  if (!s.act && s.out < W.put) {                    // 검집에 넣기 — 칼을 돌려 입구에 대고 밀어 넣는다
    const u = 1 - s.out / W.put, r = soft(u / 0.5), d = 46 * (1 - soft((u - 0.5) / 0.5)), a = mix(GUARD, PUT, r), [x, y] = hand(a);
    return [mix(x, -5 - Math.cos(PUT) * d, r), mix(y, -26 - Math.sin(PUT) * d, r), a, -1];
  }
  if (!c) return hand(GUARD, -1);
  const ls = c.sd * fl, end = th + ls * OVER, a0 = th - ls * PULL;
  if (c.t < 0) {
    const u = out(c.age / 0.12), from = c.p ? th + c.p * fl * OVER : c.fresh ? PUT : GUARD, to = s.act?.k === "cross" ? -1.35 : a0;   // 역린참은 칼을 세워 막으며 기다린다
    return hand(mix(from, near(from, to), u) + (s.act?.k === "heaven" ? 0.03 * Math.sin(time * 40) : 0), mix(c.p ? -c.p * fl : -1, -ls, u));
  }
  if (c.t < W.cut) return hand(mix(a0, end, soft(c.t / W.cut)), -ls);
  const v = s.act ? 0 : soft((c.t - W.hold) / 0.22);
  return hand(mix(end, near(end, GUARD), v) + v * 0.03 * Math.sin(time * 2.2), mix(-ls, -1, v));
}
const OWN = 1.28;                                  // 전용 그림(blackdragon-m · f)은 바탕 직업보다 이만큼 크다 — 검 · 뿔 · 잔상도 함께 키운다
export function drawBlackdragonHero(ctx, h, back, time, view, own) {
  const k = own ? OWN : 1; ctx.save(); ctx.scale((view === "front" ? 1 : view === "back" ? h.dir || 1 : -1) * k, k); hero(ctx, h, back, time, view, own); ctx.restore();
}
function hero(ctx, h, back, time, view, own) {
  warm(); const s = blackdragonSeen(h), tier = blackdragonTier(h), awake = s?.awake > 0, behind = view === "back", side = view === "side", sw = Math.sin(time * 2.2) * 0.7;
  if (back) {
    if (tier || awake) anim(ctx, "aura", time, -2, 5, awake ? 1.15 : 0.95, { row: awake ? 2 : tier - 1 });
    if (awake) drake(ctx, curve((v) => [-8 - v * 82, -14 + 14 * Math.sin(v * 2.4) + v * (6 + 16 * Math.sin(time * 3 - v * 3))], 1, 0, 24), { k: 0.4, head: 0, legs: 0 });
  }
  const drawn = s && (s.draw > 0 || s.act || s.out > 0), small = own ? 1 / OWN : 1;   // 검은 전용 그림에서도 같은 크기
  if (own ? back : back === behind) spr(ctx, "sword", drawn ? 2 : 1, (side ? 3 : -5) + (own ? 9 : 0), (own ? -28 : -25) + sw, (own ? 0.68 : 0.6) * small, { rot: 2.72, sy: -1 });   // 검집은 몸 앞(뒷모습이면 몸 뒤). 전용 그림은 옷이 가리지 않게 늘 몸 뒤
  if (back === behind) {                            // 뽑은 검은 몸 앞(뒷모습이면 몸 뒤)
    if (drawn) { const [x, y, a, e] = bladePose(h, s, time); spr(ctx, "sword", 0, x + (own ? 2 : 0), y, 0.68 * (own ? 1.12 / OWN : 1), { rot: a, sy: e }); }
  }
  if (back) return;
  if ((awake || tier >= 2) && !behind) { if (awake) spr(ctx, "horns", 2, side ? -7 : 11, -37, 0.62); else for (let i = 0; i < 4; i++) spr(ctx, "scale", 0, (side ? -5 : 11) + i, -35 + i * 4.5, 0.2, { rot: 1.4 }); }
  if (awake) spr(ctx, "horns", side ? 0 : 1, 0, own ? -61 : -59, 0.62);
  if ((awake || tier >= 3) && !behind) { const ey = own ? -52 : -41; ctx.fillStyle = "#ff3a34"; for (const x of side ? [own ? 3 : 7] : own ? [-5, 2] : [-6, 7]) { ctx.fillRect(x, ey, own ? 2 : 3, own ? 1.5 : 2); if (side) ctx.fillRect(x - 5 - Math.floor(time * 10) % 3, ey, 4, 1); } }
}

/* 화면의 빛 — 시전한 사람의 화면에만 짧게. 절룡은 0.3초 색이 빠지고, 종언은 어두워진다 */
export function drawBlackdragonShade(ctx, g, M, x, y, w, h, floor) {   // floor — 바닥만 어둡게 해 용과 사람은 또렷이 남긴다
  const full = (a, color, op) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a; if (op) ctx.globalCompositeOperation = op; ctx.fillStyle = color; ctx.fillRect(x, y, w, h); ctx.restore(); };
  for (const f of g.fx) {
    if (f.map !== M.id || f.pi !== g.mySeat) continue; const T = f.life - f.t;
    if (!floor && f.kind === "sk_hr_still") { full(clamp(f.t / 0.08), "#808080", "saturation"); full(0.3 * clamp(f.t / 0.08), "#0d0b10"); }
    if (floor && f.kind === "sk_hr_dim") full(0.55 * clamp(T / 0.25) * clamp(f.t / 0.4), "#0d0809");
    if (floor && f.kind === "sk_hr_heaven") full(0.4 * clamp((T - f.a) / 0.06) * clamp((f.b + 0.1 - T) / 0.4), "#0d0809");
  }
}

// 스킬 아이콘 — 48×48 한 줄. 칸 차례는 BD_ICONS
export function blackdragonIconStyle(s, size = 48) {
  const i = Math.max(0, BD_ICONS.indexOf(s));
  return { width: size, height: size, backgroundImage: `url(${BD_SRC}icons.webp)`, backgroundSize: `${BD_ICONS.length * size}px ${size}px`, backgroundPosition: `${-i * size}px 0`, backgroundRepeat: "no-repeat", imageRendering: "pixelated", borderRadius: 4 };
}
