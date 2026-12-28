/* ── 히든 직업 CHECKMATER 012(체크메이터) 그리기(12월 28일 — 격자 연습장) ─────────────
   기물 · 판 같은 뼈대는 KINDS 가, 타격 · 폭발 · 문양은 이 직업 전용으로 새로 만든 이펙트 시트(BACK · FRONT, px/*.webp)가 그린다. 규격은 checkmaterPxData.js. 코드는 자리 · 크기 · 회전 · 부서짐만 맡는다.
   - 스킬 연출: 연출 하나(fx)가 값을 모두 싣고, 지난 시간 T 로 어디까지 왔는지 그린다. 판정 시각은 checkmaterData.js 의 같은 값을 읽는다.
   - 남은 기물 · 룩(캐슬링) · 체크 왕관은 상태(h.ckm · o.ckm)에서 읽는다.
   - 석상 · 성탑이 깨지는 모습은 그림을 격자로 쪼개 날린다(shatter).
   그림을 못 불러오면 그 조각만 빠지고 판정은 그대로다. */
import { CK_SRC, CK_PX, CK_KIND, CK_BIT as BIT, CK_ICONS } from "./checkmaterPxData.js";
import { CK_PIECE, CK_PAWN as PW, CK_BISHOP as BS, CK_ROOK as RK, CK_QUEEN as QN, CK_KING as KG, CK_PASSANT as PS, CK_PROMO as PR,
  CK_GAMBIT as GB, CK_DISC as DS, CK_BLIND as BL, CK_ULT as UL, CK_CASTLE as CS } from "./checkmaterData.js";
import { addSkillLight } from "./weaponmasterArt.js";
import { mobArtCanvas } from "./rpgArt.js";

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const out = (u) => 1 - (1 - clamp(u)) ** 3, inn = (u) => clamp(u) ** 2.4, mix = (a, b, u) => a + (b - a) * u;
const rnd = (a, b = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
let DETAIL = 1, SQ = 0.78;
const nq = (n) => Math.max(1, Math.round(n * DETAIL));
const C = (c) => (c ? "b" : "w");

const imgs = {};
function load(name) {
  if (typeof Image === "undefined") return null;
  let im = imgs[name];
  if (im === undefined) { im = imgs[name] = new Image(); im.onerror = () => { imgs[name] = null; }; im.src = `${CK_SRC}${name}.webp`; }
  return im && im.complete && im.naturalWidth ? im : null;
}
let warmed = 0;
export function warmCheckmater() { if (!warmed) { warmed = 1; Object.keys(CK_PX).forEach(load); } }

/* 한 칸 — (x, y) 에 기준점, k 배. fx 좌우 뒤집기 · rot 회전 · up 아래에서 위로 솟은 몫(0~1, 땅에 묻힌 만큼 잘린다) */
function spr(ctx, name, fr, x, y, k = 1, { a = 1, rot = 0, fx = false, sx = 1, sy = 1, up = 1, op } = {}) {
  const S = CK_PX[name], im = load(name);
  if (!im || a <= 0 || k <= 0 || up <= 0) return;
  ctx.save();
  if (a < 1) ctx.globalAlpha *= a;
  if (op) ctx.globalCompositeOperation = op;
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x), Math.round(y));
  if (rot) ctx.rotate(rot);
  ctx.scale((fx ? -1 : 1) * sx * k, sy * k);
  const i = Math.floor(clamp(fr, 0, S.n - 1)), h = up < 1 ? Math.max(1, Math.round(S.cy * up)) : S.h;
  ctx.drawImage(im, (i % S.cols) * S.w, Math.floor(i / S.cols) * S.h, S.w, h, -S.cx, up < 1 ? -h : -S.cy, S.w, h);
  ctx.restore();
}
// 연출 시트 — 시간으로 칸을 고른다(한 번짜리는 끝나면 사라진다)
function anim(ctx, name, t, x, y, k, o) {
  const S = CK_PX[name];
  if (t < 0) return;
  let i = Math.floor(t * S.fps * (o?.spd || 1));
  if (S.loop) i %= S.n; else if (i >= S.n) return;
  spr(ctx, name, i, x, y, k, o);
}
const piece = (ctx, kind, c, x, y, k, o) => spr(ctx, `pc_${c === 2 ? "g" : C(c)}`, CK_KIND[kind], x, y, k, o);
// 빛줄기 — 시트를 가로로 이어 붙인다(두께 w 게임 픽셀)
function ray(ctx, c, t, x0, y0, x1, y1, w, a = 1) {
  const S = CK_PX.beam_w, im = load(`beam_${C(c)}`), len = Math.hypot(x1 - x0, y1 - y0);
  if (!im || len < 2 || w < 2) return;
  const k = w / S.h, i = Math.floor(t * S.fps) % S.n, W = S.w * k;
  ctx.save(); ctx.globalAlpha *= a; ctx.imageSmoothingEnabled = false;
  ctx.translate(x0, y0); ctx.rotate(Math.atan2(y1 - y0, x1 - x0));
  for (let d = 0; d < len; d += W) { const p = Math.min(1, (len - d) / W); ctx.drawImage(im, i * S.w, 0, S.w * p, S.h, d, -w / 2, W * p + 0.5, w); }
  ctx.restore();
}
// 곧은 절단 — 두 자리를 잇는다
const cutLine = (ctx, c, t, x0, y0, x1, y1, th = 1.4, o = {}) => { const d = Math.hypot(x1 - x0, y1 - y0), n = `cut_${c}`; anim(ctx, n, t, (x0 + x1) / 2, (y0 + y1) / 2, th, { rot: Math.atan2(y1 - y0, x1 - x0), sx: (d * 1.12) / (CK_PX[n].w * th), ...o }); };
/* 조각 — 불투명 도트가 튀었다 떨어진다. row 는 조각 종류, 위로 up, 옆으로 R(앞쪽 ax · ay 로 치우치게 lean) */
function bits(ctx, row, t, x, y, n, { life = 0.8, R = 120, up = 160, k = 0.8, seed = 1, gy = 520, ax = 0, ay = 0, lean = 0, delay = 0 } = {}) {
  if (t < 0 || t > life + delay) return;
  for (let i = 0; i < nq(n); i++) {
    const a = rnd(i, seed) * TAU, d = R * (0.25 + rnd(i, seed + 1) * 0.9), T = t - rnd(i, seed + 2) * delay, L = life * (0.55 + rnd(i, seed + 3) * 0.45);
    if (T < 0 || T > L) continue;
    const u = out(T / L), z = Math.max(0, up * (0.35 + rnd(i, seed + 4)) * T * 2.2 - gy * T * T);
    spr(ctx, "bits", row * 8 + (Math.floor(T * 14 + i) % 8), x + (Math.cos(a) * d + ax * lean * d) * u, y + (Math.sin(a) * d + ay * lean * d) * u * SQ - z, k * (0.7 + rnd(i, seed + 5) * 0.8) * (1 - (T / L) ** 4));
  }
}
/* 부서짐 — 그림 한 칸을 격자로 쪼개 날린다(석상 · 성탑 · 왕관). t 는 깨진 뒤 지난 시간 */
function shatter(ctx, name, fr, x, y, k, t, { life = 0.7, seed = 1, gw = 5, gh = 7, pow = 1, fx = false } = {}) {
  const S = CK_PX[name], im = load(name);
  if (!im || t < 0 || t > life) return;
  const w = S.w / gw, h = S.h / gh, ox = (fr % S.cols) * S.w, oy = Math.floor(fr / S.cols) * S.h;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  for (let i = 0; i < gw; i++) for (let j = 0; j < gh; j++) {
    const q = i * 7 + j, px = (i + 0.5) * w - S.cx, py = (j + 0.5) * h - S.cy, sx = (fx ? -px : px) * k;
    const vx = (sx * 2.2 + (rnd(q, seed) - 0.5) * 160) * pow, vy = -(60 + rnd(q, seed + 1) * 220) * pow;
    const floor = -(py * k) + rnd(q, seed + 3) * 16, dy = Math.min(floor, vy * t + 620 * t * t);   // 땅에 닿으면 멈춘다
    const s = 1 - clamp((t / life - 0.6) / 0.4);
    if (s <= 0) continue;
    ctx.save(); ctx.translate(x + sx + vx * Math.min(t, 0.5), y + py * k + dy); ctx.rotate((rnd(q, seed + 2) - 0.5) * 9 * t); ctx.scale((fx ? -1 : 1) * s, s);
    ctx.drawImage(im, ox + i * w, oy + j * h, w, h, -w * k / 2, -h * k / 2, w * k + 0.6, h * k + 0.6);
    ctx.restore();
  }
  ctx.restore();
}
/* 체스판 — (x, y) 에서 앞(ax, ay)으로 rows 줄, 옆으로 cols 칸. cellOf(i 옆, j 앞) 가 { a 보임, z 높이, crack, drop } 를 돌려준다. null 이면 안 그린다 */
function board(ctx, x, y, ax, ay, cell, cols, rows, cellOf) {
  const im = load("tile");
  if (!im) return;
  const px = -ay, py = ax, S = CK_PX.tile.w;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const q = cellOf(i, j);
    if (!q || q.a <= 0) continue;
    const f = j * cell, s = (i - cols / 2) * cell, z = q.z || 0, n = (i + j) & 1, k = (q.k ?? 1);
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalAlpha *= clamp(q.a);
    // 칸 옆면 — 바닥에서 뜬 두께(6px). 높이 솟은 칸(tall)은 땅까지 기둥으로 잇는다
    const lay = [[6, 1], [0, n + (q.crack ? 2 : 0)]];
    if (q.tall) for (let h = 12; h < z; h += 7) lay.unshift([h, 1]);
    for (const [dy, fr] of lay) {
      ctx.save();
      ctx.transform(1, 0, 0, SQ, x, y - z + dy);
      ctx.transform(ax, ay, px, py, ax * (f + cell / 2) + px * (s + cell / 2), ay * (f + cell / 2) + py * (s + cell / 2));
      if (q.rot) ctx.rotate(q.rot);
      if (dy && !q.tall) ctx.globalAlpha *= 0.55;
      ctx.drawImage(im, fr * S, 0, S, S, -cell / 2 * k, -cell / 2 * k, cell * k + 0.7, cell * k + 0.7);
      ctx.restore();
    }
    ctx.restore();
  }
}
const light = (x, y, r, a, dim = 0, c = "236,206,140") => { if (a > 0.01) addSkillLight({ x, y, r, c, a, dim }); };
// 발밑 그림자 — 도트 결에 맞춰 각진 타원
function shade(ctx, x, y, r, a = 0.4) { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = "#0c0a12"; for (let i = -3; i <= 3; i++) { const w = r * Math.sqrt(1 - (i / 3.6) ** 2); ctx.fillRect(Math.round(x - w), Math.round(y + i * r * 0.1), Math.round(w * 2), Math.ceil(r * 0.1)); } ctx.restore(); }
// 1px 금빛 도트 길 — 두 점 사이를 점으로 잇는다(u 까지)
function dots(ctx, pts, u, color = "#e2b65a", s = 5, gap = 13) {
  let left = u * pts.reduce((v, p, i) => v + (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0), off = 0;
  ctx.fillStyle = color;
  for (let i = 1; i < pts.length && left > 0; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], d = Math.hypot(x1 - x0, y1 - y0) || 1;
    for (; off < Math.min(d, left); off += gap) ctx.fillRect(Math.round(x0 + (x1 - x0) * off / d - s / 2), Math.round(y0 + (y1 - y0) * off / d - s / 2), s, s);
    off -= d; left -= d; if (off < 0) off = 0;
  }
}
const at = (f, d, s = 0) => [f.x + (f.ax * d - f.ay * s), f.y + (f.ay * d + f.ax * s) * SQ];   // 앞으로 d · 옆으로 s

// 불멸의 진군의 마디 — tM 멈춤 · tP 승격 · tH 첫 공격 · tQ 거신의 일격(판정과 같은 값)
const pawnTimes = () => { const D = PW, tM = D.rise + D.step * D.rows, tP = tM + D.crack, tH = tP + D.hit; return { tM, tP, tH, tQ: tH + D.volley.queen }; };
const KINDS = {
  tap(ctx, f, T) {
    const u = T / f.at, k = f.pc ? 0.9 : 0.75, kind = f.pc ? "knight" : "pawn";
    if (u < 1) { shade(ctx, f.x, f.y, 34 * u); piece(ctx, kind, f.c, f.x, f.y - 320 * (1 - inn(u)), k); return; }
    anim(ctx, "burst_w", T - f.at, f.x, f.y, 0.62, { spd: 1.5 });
    shatter(ctx, `pc_${C(f.c)}`, CK_KIND[kind], f.x, f.y, k, T - f.at, { life: 0.4, seed: f.x, gw: 4, gh: 5 });
    bits(ctx, f.c, T - f.at, f.x, f.y, 14, { R: 90, up: 90, life: 0.4, k: 0.6, seed: f.y });
  },
  /* 01 불멸의 진군 — 군단이 걸음마다 땅을 울리며 나아간다 → 끝줄에서 멈춰 금이 간다 → 승격한 기물이 차례로 몰아친다 → 폰 거신의 일격.
     거신 · 후광 · 솟는 칸은 바닥 층(FLOOR · GROUNDS)에 있어 사람과 적을 가리지 않는다 */
  pawn(ctx, f, T) {
    const D = PW, { tM, tP, tH, tQ } = pawnTimes(), r = clamp((T - D.rise) / D.step, 0, D.rows - 0.001), row = Math.floor(r), fu = r - row, fade = clamp((T - f.life + 0.4) / 0.4);
    const go = out(fu / 0.55), d = (T < D.rise ? 0.5 : row ? row - 0.5 + go : 0.5) * D.cell;
    light(...at(f, D.cell * (row + 0.5)), 420, 0.34 * (1 - fade), 0.2);
    const list = D.promo.map((kind, i) => [kind, i, ...at(f, d - (i & 1) * D.cell, (i - 3.5) * D.cell)]).sort((a, b) => a[3] - b[3]);   // 두 줄로 엇갈려 서서 하나하나 보인다(판정은 한 줄) · 그리기는 y 차례
    for (const [kind, i, x, y] of list) {
      const name = `legion_${C((f.c + i) & 1)}`;
      if (T < tP) {
        const on = T > D.rise && T < tM, hop = on && row ? Math.sin(clamp(fu / 0.55) * Math.PI) * 26 : 0, q = clamp((T - tM) / D.crack);
        const fr = on ? (fu < 0.5 ? 1 : 2) : T >= tM && T < tM + 0.12 ? 2 : q > 0.3 ? 1 : 0;                                 // 1 창을 치켜듦 · 2 내려찍음
        shade(ctx, x, y, 40, 0.4);
        spr(ctx, name, fr, x + (q > 0.3 ? Math.sin(T * 90 + i) * 4 * q : 0), y - hop, 0.78, { up: out((T - Math.abs(i - 3.5) * 0.05) / 0.3) });
        if (q > 0.25) for (let j = 0; j < 7; j++) spr(ctx, "bits", BIT.gold * 8 + j, x + (rnd(i, j) - 0.5) * 48, y - 14 - rnd(j, i) * 105, 1.1 * q);   // 틈으로 새는 금빛
        if (on && fu > 0.55) bits(ctx, BIT.stone, (fu - 0.55) * D.step * 2.2, x, y, 7, { R: 74, up: 95, life: 0.3, k: 0.7, seed: i * 9 + row });
        continue;
      }
      const t = T - tP, g = out(t / 0.22), go = T - tH - D.volley[kind], A = D[kind];
      anim(ctx, "burst_g", t, x, y - 60, 0.8, { spd: 1.3 });
      const jump = go > 0 && kind === "knight" ? out(go / 0.16) : 0, dash = go > 0 && kind === "queen" ? out(go / 0.18) : 0, q = at(f, -jump * D.knight.far - dash * D.queen.far);
      const X = x + q[0] - f.x, Y = y + q[1] - f.y - (jump > 0 && jump < 1 ? Math.sin(jump * Math.PI) * 120 : 0);
      if (T > tQ + 0.06) shatter(ctx, "pc_g", CK_KIND[kind], X, Y, 1.4, T - tQ - 0.06, { seed: i, life: 0.55, gw: 5, gh: 7, fx: kind === "knight" && f.ax >= 0 });   // 거신의 일격에 금빛 조각으로 흩어진다
      else { shade(ctx, X, y + q[1] - f.y, 46, 0.4); piece(ctx, kind, 2, X, Y, 1.4 * (0.55 + 0.45 * g), { fx: kind === "knight" && f.ax >= 0 }); }
      shatter(ctx, name, 1, x, y, 0.78, t, { seed: i, life: 0.6, gw: 6, gh: 8 });
      if (go < 0) continue;
      const th = clamp(1 - go / 0.55), s = (i - 3.5) * D.cell, far = D.cell * (D.rows - 0.5), lift = 66;
      if (kind === "rook" && th) { const e = at(f, far - A.len * out(go / 0.12), s); ray(ctx, 0, T, x, y - lift, e[0], e[1] - lift * 0.4, 96 * th); }
      if (kind === "bishop" && th) for (const sd of [1, -1]) { const L = A.len * out(go / 0.12) * Math.SQRT1_2, e = at(f, far - L, s + L * sd); ray(ctx, 1, T, x, y - lift, e[0], e[1] - lift * 0.4, 60 * th); }
      if (kind === "knight") bits(ctx, BIT.stone, go - 0.14, X, Y, 18, { R: 170, up: 180, seed: i });
      if (kind === "queen") anim(ctx, "slash_g", go - 0.04, X, Y - 40, 1.6, { rot: Math.atan2(-f.ay * SQ, -f.ax) + (i % 2 ? 0.5 : -0.5), sy: i % 2 ? -0.8 : 0.8 });
    }
    if (T > tQ) { const m = at(f, D.cell * D.rows / 2); light(...m, 620, 0.8 * clamp(1 - (T - tQ) / 0.6), 0.3); bits(ctx, BIT.gold, T - tQ, ...m, 40, { R: 330, up: 330, life: 0.9, k: 1.1, seed: 5 }); bits(ctx, BIT.stone, T - tQ, ...m, 34, { R: 360, up: 260, life: 0.9, k: 1.2, seed: 8 }); }
  },
  pdash(ctx, f, T) {
    const u = out(T / 0.16), [x, y] = at(f, f.len * u);
    cutLine(ctx, C(f.c), T, f.x, f.y - 30, ...((q) => [q[0], q[1] - 30])(at(f, f.len)), 1.5);
    if (T < 0.3) piece(ctx, "pawn", f.c, x, y, 0.85, { rot: (f.ax < 0 ? -1 : 1) * 0.7 });
    bits(ctx, BIT.stone, T, x, y, 8, { R: 60, up: 60, life: 0.4, k: 0.6, seed: f.x, ax: f.ax, ay: f.ay, lean: 0.6 });
  },
  nfall(ctx, f, T) {
    const u = T / f.at;
    if (u < 1) { shade(ctx, f.x, f.y, 90 * u); spr(ctx, "rider", 1, f.x - 210 * (1 - inn(u)), f.y - 640 * (1 - inn(u)), 1.25, { rot: 0.35 }); return; }
    spr(ctx, "rider", 0, f.x, f.y, 1.25);
    anim(ctx, "burst_b", T - f.at, f.x, f.y, 1.35);
    bits(ctx, BIT.stone, T - f.at, f.x, f.y, 26, { R: 190, up: 180, seed: f.x });
  },
  nmove(ctx, f, T) {
    const pts = [[f.x, f.y], f.bend, [f.x1, f.y1]], up = 118;
    dots(ctx, pts.map(([x, y]) => [x, y - up]), clamp(T / 0.09), T > 0.4 ? "#8a6a34" : "#f0c868", 7, 17);
    for (const [x, y] of pts) if (T > 0.05) spr(ctx, "bits", BIT.gold * 8 + (Math.floor(T * 16) % 8), x, y - up, 1.1);
    const u = clamp(T / f.move), d1 = Math.hypot(f.bend[0] - f.x, f.bend[1] - f.y), d2 = Math.hypot(f.x1 - f.bend[0], f.y1 - f.bend[1]), d = u * (d1 + d2);
    const [x, y] = d < d1 ? [mix(f.x, f.bend[0], d / (d1 || 1)), mix(f.y, f.bend[1], d / (d1 || 1))] : [mix(f.bend[0], f.x1, (d - d1) / (d2 || 1)), mix(f.bend[1], f.y1, (d - d1) / (d2 || 1))];
    // 말발굽 — 검은 불꽃
    pts.concat([[mix(f.x, f.bend[0], 0.5), mix(f.y, f.bend[1], 0.5)], [mix(f.bend[0], f.x1, 0.5), mix(f.bend[1], f.y1, 0.5)]]).forEach(([a, b], i) => anim(ctx, "flame", T + i * 0.13, a, b + 4, 0.9 * clamp((0.55 - T) / 0.2), {}));
    cutLine(ctx, f.i % 3 === 2 ? "g" : C(f.c), T - f.move * 0.5, f.x, f.y - 40, f.x1, f.y1 - 40, 1.9, { spd: 0.9 });
    if (T <= f.move + 0.02) spr(ctx, "rider", Math.floor(T * 30 + f.i) % 6, x, y, 1.15, { fx: f.x1 < f.x });
    else if (T < f.move + 0.16) spr(ctx, "rider", f.i % 6, x, y, 1.15, { fx: f.x1 < f.x, a: 0.35 });
    light(f.cx, f.cy, 260, 0.22, 0.25, "210,190,240");
  },
  nend(ctx, f, T) {
    const up = clamp(T / 0.12);
    if (T < f.rush + 0.06) f.from.forEach(([x, y], i) => { const u = inn((T - 0.06) / (f.rush - 0.06)); spr(ctx, "rider", (i + Math.floor(T * 24)) % 6, mix(x, f.x, u * 0.92), mix(y, f.y, u * 0.92), 1.1, { a: 0.7 * up, fx: x > f.x }); anim(ctx, "flame", T + i * 0.1, mix(x, f.x, u), mix(y, f.y, u), 0.9); });
    f.from.forEach(([x, y], i) => cutLine(ctx, C(i & 1), T - f.rush + 0.04, x, y - 40, 2 * f.x - x, 2 * f.y - y - 40, 1.5));
    const t = T - f.stab;
    if (T > f.rush && t < 0) { const u = (T - f.rush) / (f.stab - f.rush); spr(ctx, "rider", 6, f.x, f.y - 420 * (1 - inn(u)), 1.7); }
    if (t < 0) return;
    if (t < 0.45) spr(ctx, "rider", 6, f.x, f.y, 1.7);
    else shatter(ctx, "rider", 6, f.x, f.y, 1.7, t - 0.45, { life: 0.3, gw: 8, gh: 7, seed: 3 });
    anim(ctx, "burst_b", t, f.x, f.y, 2.0); anim(ctx, "burst_w", t - 0.1, f.x + 60, f.y - 30, 1.1);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.3, d = f.r * (0.5 + 0.5 * rnd(i, 2)); anim(ctx, "flame", t + i * 0.2, f.x + Math.cos(a) * d * out(t / 0.2), f.y + Math.sin(a) * d * SQ * out(t / 0.2), (1.2 + rnd(i, 4)) * clamp((0.75 - t) / 0.3)); }
    bits(ctx, BIT.stone, t, f.x, f.y, 34, { R: 270, up: 240, k: 1, seed: 7, life: 0.8 }); bits(ctx, BIT.gold, t, f.x, f.y, 12, { R: 220, up: 260, seed: 9 });
    light(f.x, f.y, 420, 0.7 * clamp(1 - t / 0.5), 0.3);
  },
  bishop(ctx, f, T) {
    const D = BS, S = D.half, P = ([a, b]) => [f.x + a, f.y + b * SQ], fade = clamp((T - (f.life - 0.45)) / 0.45), g = out(T / 0.3);
    // 스테인드글라스 마법진 + 판 경계
    dots(ctx, [P([-S, -S]), P([S, -S]), P([S, S]), P([-S, S]), P([-S, -S])], g, "#d9b566", 6, 16);
    light(f.x, f.y, 420, 0.35 * (1 - fade), 0.4);
    const u = (T - D.start) / D.dur, foc = T - D.focus.at, thin = clamp((D.focus.at + 0.05 - T) / 0.12);
    if (u > 0 && thin > 0) f.lines.forEach((L, n) => { for (let i = 1; i < L.length; i++) { const v = clamp((u - L[i - 1][2]) / (L[i][2] - L[i - 1][2])); if (v <= 0) break; const a = P(L[i - 1]), b = P(L[i]); ray(ctx, n, T, a[0], a[1] - 34, mix(a[0], b[0], v), mix(a[1], b[1], v) - 34, 44 * thin); if (v >= 1) spr(ctx, "bits", BIT.gold * 8 + (Math.floor(T * 14) % 8), b[0], b[1] - 34, 1.8); } });
    f.X.forEach((q) => { const p = P(q); anim(ctx, "cross", T - D.start - q[2] * D.dur, p[0], p[1] - 34, 1.35); });
    if (foc > -0.16 && foc < 0.4) [...f.lines[0], ...f.lines[1]].forEach((q, i) => { const a = P(q), v = clamp((foc + 0.16) / 0.14); ray(ctx, i & 1, T, a[0], a[1] - 34, mix(a[0], f.x, v), mix(a[1], f.y, v) - 34, 52 * clamp((0.4 - foc) / 0.25)); });
    if (foc > 0) { anim(ctx, "burst_w", foc, f.x, f.y, 1.7); anim(ctx, "cross", foc, f.x, f.y - 60, 2.6, { spd: 0.8 }); bits(ctx, 0, foc, f.x, f.y, 26, { R: 240, up: 220, seed: 5 }); bits(ctx, 1, foc, f.x, f.y, 18, { R: 260, up: 200, seed: 8 }); }
    D.from.forEach(([a, b], n) => { const p = P([a * S, b * S]), up = out((T - n * 0.06) / 0.28); shade(ctx, p[0], p[1], 66 * up); spr(ctx, `pc_${C(n)}`, CK_KIND.bishop, p[0], p[1], 1.75, { up: up * (1 - fade) }); if (up < 1) bits(ctx, BIT.stone, T, p[0], p[1], 10, { R: 80, up: 90, life: 0.4, seed: n }); if (u > 0 && thin > 0) spr(ctx, "bits", BIT.gold * 8 + (Math.floor(T * 20) % 8), p[0], p[1] - 210, 2); });
  },
  rook(ctx, f, T) {
    const D = RK, dirs = [[0, -1], [-1, 0], [1, 0], [0, 1]], u = T < D.go ? 0 : inn((T - D.go) / (D.hit - D.go)), t = T - D.hit, near = [58, 78, 78, 58], brk = T - D.debris.at[0];
    for (const [i, [ax, ay]] of dirs.entries()) {                         // 지면을 긁은 자국
      const a = D.far, b = mix(D.far, near[i], u);
      if (u > 0) for (let d = b; d < a; d += 24) spr(ctx, "tile", 3 - (i & 1), f.x + ax * d - 18 + rnd(d, i) * 8, f.y + ay * d * SQ - 12, 0.75, { a: 0.7 * clamp((f.life - T) / 0.5), sy: SQ });
    }
    const list = dirs.map(([ax, ay], i) => { const d = mix(D.far, near[i], u); return [i, f.x + ax * d, f.y + ay * d * SQ, ax, ay]; });
    if (t > 0 && t < 0.5) anim(ctx, "burst_w", t, f.x, f.y, 1.5);
    for (const [i, x, y, ax, ay] of list) {
      const c = (f.c + i) & 1, up = out((T - i * 0.04) / 0.32), n = `tower_${C(c)}`;
      if (brk < 0) {
        shade(ctx, x, y, 74 * up);
        if (u > 0 && ay === 0) spr(ctx, `wall_${C(c)}`, 0, x + ax * 100, y + 4, 0.8, { up });
        if (u > 0 && ay !== 0) for (const sd of [-1, 1]) spr(ctx, `wall_${C(c)}`, 0, x + sd * 84, y + 2, 0.55, { up });
        spr(ctx, n, 0, x + (t > 0 ? Math.sin(T * 80 + i) * 4 : 0), y, 1.35, { up });
        if (T < 0.5) bits(ctx, BIT.stone, T - i * 0.04, x, y, 12, { R: 110, up: 150, life: 0.5, seed: i });
        if (u > 0 && u < 1) bits(ctx, BIT.stone, (T * 3 + i * 0.1) % 0.35, x + ax * 40, y + ay * 30, 10, { R: 80, up: 120, life: 0.35, seed: Math.floor(T * 3) + i, ax, ay, lean: 1 });
      } else {
        shatter(ctx, n, 0, x, y, 1.35, brk - i * 0.07, { life: 0.85, seed: i + 3, gw: 6, gh: 9, pow: 1.5 });
        if (brk - i * 0.07 < 0) spr(ctx, n, 0, x, y, 1.35, { rot: (i & 1 ? 1 : -1) * 0.05 });
      }
    }
    if (t > 0) { anim(ctx, "cross", t, f.x, f.y - 60, 2.4); anim(ctx, "burst_g", t, f.x, f.y - 30, 1.2, { spd: 1.3 }); light(f.x, f.y, 420, 0.8 * clamp(1 - t / 0.35), 0.3); }
    D.debris.at.forEach((a, i) => { const q = T - a; if (q < 0) return; anim(ctx, i === 1 ? "burst_b" : "burst_w", q, f.x + [-90, 100, 10][i], f.y + [30, -10, 50][i], 1.45); bits(ctx, BIT.stone, q, f.x, f.y, 30, { R: 330, up: 260, k: 1.25, life: 0.7, seed: i + 20 }); });
  },
  queen(ctx, f, T) {
    const D = QN, R = D.r, fade = clamp((T - (f.life - 0.4)) / 0.4);
    light(f.x, f.y, 440, 0.3 * (1 - fade), 0.35, "226,210,240");
    const P = (deg, d) => { const a = deg * Math.PI / 180; return [f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * SQ]; };
    D.dirs.forEach((deg, i) => {
      const t = T - D.start - D.gap * i, c = (f.c + i) & 1;
      if (t < -0.02) return;
      const a = P(deg, -R), b = P(deg, R), u = clamp(t / (D.gap * 1.25));
      if (t < 0.85) cutLine(ctx, t < 0.12 ? "g" : C(c), t, a[0], a[1] - 44, b[0], b[1] - 44, 2.4, { spd: 0.7 });
      bits(ctx, c ? BIT.petalB : BIT.petalW, t, ...P(deg, mix(-R, R, 0.5)), 16, { R: 230, up: 120, life: 1.1, gy: 160, k: 1.05, seed: i * 3, delay: 0.1 });
      if (t >= 0 && t < D.gap * 1.6) { const p = P(deg, mix(-R, R, out(u))), v = Math.cos(deg * Math.PI / 180); spr(ctx, `queen_${C(c)}`, i % 2 ? 2 : 3, p[0], p[1], 1.05, { fx: v < -0.01 }); }
    });
    if (T < D.start) for (const sd of [-1, 1]) { const p = [f.x + sd * R * 0.55, f.y]; spr(ctx, `queen_${sd < 0 ? "w" : "b"}`, T > 0.18 ? 1 : 0, p[0], p[1], 1.1, { fx: sd > 0, up: out(T / 0.16) }); }
    const t = T - D.last.at, L = D.last.len / 2;
    if (t > -0.24 && t < 0.42) for (const sd of [-1, 1]) { const u = inn((t + 0.24) / 0.24), x = t < 0 ? f.x + sd * mix(L, 40, u) : f.x - sd * mix(40, L * 0.8, out(t / 0.12)); spr(ctx, `queen_${sd < 0 ? "w" : "b"}`, t < -0.12 ? 1 : 3, x, f.y + sd * 14, 1.35, { fx: sd > 0 }); }
    if (t > -0.04) for (const sd of [-1, 1]) { cutLine(ctx, sd < 0 ? "w" : "b", t + 0.04, f.x - L, f.y - 50 - sd * 46, f.x + L, f.y - 50 + sd * 46, 4.2, { spd: 0.75 }); anim(ctx, `slash_${sd < 0 ? "w" : "b"}`, t + 0.04, f.x - sd * 70, f.y - 40, 2.3, { fx: sd > 0, sy: 0.75 }); }
    const s = T - D.shatter.at;                                            // 공간이 유리처럼 깨진다
    if (s > -0.3 && s < 0) glass(ctx, f.x, f.y - 60, R * 1.15, clamp((s + 0.3) / 0.12), 0);
    if (s >= 0) { if (s < 0.7) glass(ctx, f.x, f.y - 60, R * 1.15, 1, s); anim(ctx, "burst_w", s, f.x, f.y, 1.6); for (const [r, n] of [[0, 34], [1, 26]]) bits(ctx, r, s, f.x, f.y - 60, n, { R: 400, up: 220, k: 1.7, life: 0.75, seed: r + 40 }); }
  },
  king(ctx, f, T) {
    const D = KG, beats = [D.lift.at, D.slam.at, D.fall.at], fade = clamp((T - (f.life - 0.5)) / 0.5), c = D.cell;
    // 3×3 판 — 세 번째에 둘레 여덟 칸이 꺼진다
    const stand = T < 0.35 ? 0 : T < 0.6 ? 1 : 0;
    let fr = stand;
    if (T >= 0.6) { const next = beats.find((b) => T < b + 0.22); fr = next === undefined ? 1 : T < next - 0.02 ? 2 : 3; }
    const up = out(T / 0.3) * (1 - fade), mx = f.hx, my = f.hy - 26;
    shade(ctx, mx, my, 120 * up, 0.5);
    spr(ctx, "monarch", fr, mx, my, 1.75, { up });
    if (up < 1 && T < 0.5) bits(ctx, BIT.stone, T, mx, my, 16, { R: 170, up: 140, life: 0.5, seed: 2 });
    beats.forEach((b, i) => {
      const t = T - b;
      if (t < 0) return;
      anim(ctx, "cross", t, mx + 100, my - 6, 1.4); anim(ctx, "burst_g", t, mx + 100, my, 0.7);   // 지팡이가 땅을 친 자리
      if (i === 0) { for (let q = 0; q < nq(26); q++) { const a = rnd(q, 3) * TAU, d = D.r * Math.sqrt(rnd(q, 5)), s = clamp((t - rnd(q, 6) * 0.2) / 0.5); if (s > 0 && s < 1) spr(ctx, "bits", (q % 3 ? BIT.stone : BIT.gold) * 8 + (Math.floor(t * 12 + q) % 8), f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * SQ - out(s) * 190, 1.3 * (1 - s ** 3)); } }
      if (i === 1) { anim(ctx, "burst_b", t, f.x, f.y, 1.9); bits(ctx, BIT.stone, t, f.x, f.y, 34, { R: 340, up: 150, k: 1.1, seed: 12 }); }
      if (i === 2) for (let p = 0; p < 9; p++) if (p !== 4) { const x = f.x + (p % 3 - 1) * c, y = f.y + (Math.floor(p / 3) - 1) * c * SQ, s = t - rnd(p, 1) * 0.1; anim(ctx, p & 1 ? "burst_b" : "burst_w", s, x, y, 0.95); bits(ctx, BIT.stone, s, x, y, 8, { R: 110, up: 200, k: 1, seed: p }); }
    });
    const t = T - D.crown.at;
    if (t > -0.5 && t < 0) { const u = inn((t + 0.5) / 0.5); shade(ctx, f.x, f.y, 150 * u, 0.6); spr(ctx, "crown", 0, f.x, f.y - 760 * (1 - u), 2.3, { rot: (1 - u) * 0.25 }); }
    if (t >= 0) { anim(ctx, "burst_g", t, f.x, f.y, 2.1); anim(ctx, "burst_w", t - 0.08, f.x - 90, f.y + 10, 1.2); if (t < 0.35) spr(ctx, "crown", 0, f.x, f.y + 4, 2.3, { sy: 1 - 0.12 * clamp(1 - t / 0.1) }); else shatter(ctx, "crown", 0, f.x, f.y, 2.3, t - 0.35, { life: 0.5, gw: 8, gh: 6, seed: 6 }); bits(ctx, BIT.gold, t, f.x, f.y, 34, { R: 330, up: 300, k: 1.3, seed: 31 }); light(f.x, f.y, 480, 0.9 * clamp(1 - t / 0.5)); }
  },
  cdrop(ctx, f, T) {
    const u = T / f.at, t = T - f.at;
    if (t < 0) { shade(ctx, f.x, f.y, 74 * u); piece(ctx, "rook", f.c, f.x, f.y - 640 * (1 - inn(u)), 1.35); return; }
    anim(ctx, "burst_w", t, f.x, f.y, 1.35); bits(ctx, BIT.stone, t, f.x, f.y, 24, { R: 200, up: 160, seed: f.x, life: 0.6 });
    light(f.x, f.y, 300, 0.5 * clamp(1 - t / 0.3));
  },
  cswap(ctx, f, T) {
    const u = clamp(T / f.move), t = T - f.move, w = T - f.wall;
    piece(ctx, "rook", f.c, mix(f.x1, f.x, out(u)), mix(f.y1, f.y, out(u)), 1.35, { a: t > 0 ? clamp(1 - t / 0.12) : 1 });
    for (let i = 0; i < 5; i++) { const v = clamp(u - i * 0.12); if (t < 0.1) piece(ctx, "king", 1 - f.c, mix(f.x, f.x1, v), mix(f.y, f.y1, v), 0.55, { a: 0.55 - i * 0.1 }); }
    if (T > f.move * 0.6) { cutLine(ctx, "g", T - f.move * 0.6, f.x, f.y - 40, f.x1, f.y1 - 40, 3.2, { spd: 0.7 }); cutLine(ctx, "b", T - f.move * 0.6 - 0.08, f.x, f.y - 62, f.x1, f.y1 - 18, 2.4, { spd: 0.8 }); }
    for (let i = 0; i < 5; i++) bits(ctx, f.c, t, mix(f.x, f.x1, i / 4), mix(f.y, f.y1, i / 4) - 30, 8, { R: 90, up: 90, k: 1.1, seed: i, life: 0.55 });
    if (w < -0.06) return;
    const up = out((w + 0.06) / 0.14), brk = w - 0.5, X = f.x1, Y = f.y1, R = CS.wall.r;                                // 도착 지점 — 성벽이 둘러 솟는다
    const put = (dx, dy, k, q) => { const n = `wall_${C((f.c + q) & 1)}`; if (brk < 0) spr(ctx, n, 0, X + dx, Y + dy, k, { up }); else shatter(ctx, n, 0, X + dx, Y + dy, k, brk, { life: 0.4, gw: 8, gh: 5, seed: q }); };
    put(0, -R * 0.62 * SQ, 0.95, 0); put(-R * 0.92, 0, 0.62, 1); put(R * 0.92, 0, 0.62, 2); put(0, R * 0.8 * SQ, 0.95, 3);
    for (const [dx, dy] of [[-R, -30], [R, -30], [-R, R * 0.66], [R, R * 0.66]]) { if (brk < 0) spr(ctx, `tower_${C(f.c)}`, 0, X + dx * 0.72, Y + dy, 0.7, { up }); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; anim(ctx, i & 1 ? "burst_w" : "burst_b", w - i * 0.02, X + Math.cos(a) * R * 0.8, Y + Math.sin(a) * R * 0.8 * SQ, 0.8); }
    bits(ctx, BIT.stone, w, X, Y, 28, { R: 250, up: 260, k: 1, seed: 17 });
  },
  passant(ctx, f, T) {
    const D = PS, tc = D.start + D.gap * D.ghosts, tail = T - tc - D.wait;
    f.ghosts.forEach((G, n) => {
      dots(ctx, G.map(([x, y]) => [x, y - 8]), clamp(T / D.start), "#8f86b0", 5, 14);
      G.forEach(([x, y, still], i) => {
        const a = clamp((T - i * 0.04) / 0.12), t = T - D.start - D.gap * i;
        if (t < 0.08 && tail < 0) ghost(ctx, f.type[n], x, y, 0.55 * a, still ? 1 : 0);
        if (t < 0) return;
        const s = (i + n) & 1;
        anim(ctx, `slash_${s ? "b" : "w"}`, t, x + (s ? 34 : -34), y - 46, 1.35, { fx: !!s, sy: i % 3 ? 0.9 : -0.9, rot: (rnd(i, n) - 0.5) * 0.9 });
        bits(ctx, s, t, x, y - 40, 9, { R: 90, up: 70, k: 0.95, life: 0.6, seed: i * 5 + n });
      });
    });
    // 흑의 분신 — 잔상에서 잔상으로 미끄러지며 벤다
    const i = Math.floor((T - D.start) / D.gap), u = ((T - D.start) / D.gap) % 1, G = f.ghosts[0];
    if (T < D.start) { spr(ctx, "queen_b", 0, f.hx + 40, f.hy, 0.7, { up: out(T / 0.2) }); return; }
    if (i < D.ghosts) { const a = G[Math.max(0, i - 1)], b = G[i]; f.ghosts.forEach((q, n) => { const p = q[Math.max(0, i - 1)], r = q[i]; if (n) cutLine(ctx, "b", u * D.gap, p[0], p[1] - 40, r[0], r[1] - 40, 0.9); }); spr(ctx, "queen_b", i % 2 ? 2 : 3, mix(a[0], b[0], out(u)) - (i % 2 ? -60 : 60), mix(a[1], b[1], out(u)), 0.85, { fx: !!(i % 2) }); }
    // 끊긴 시간의 조각이 지금 몸으로 모여든다
    const w = (T - tc) / D.wait;
    if (w > 0 && w < 1) f.ghosts.forEach((q) => { const e = q[q.length - 1]; q.forEach(([x, y], j) => { for (let m = 0; m < nq(4); m++) spr(ctx, "bits", ((j + m) & 1) * 8 + ((j + m) % 8), mix(x + (rnd(j, m) - 0.5) * 60, e[0], inn(w)), mix(y - 40 - rnd(m, j) * 50, e[1] - 40, inn(w)), 1.2); }); });
  },
  burst(ctx, f, T) { anim(ctx, "burst_b", T, f.x, f.y, 1.35); anim(ctx, "cross", T, f.x, f.y - 44, 1.7); for (const a of [-0.6, 0.5]) anim(ctx, `slash_${a < 0 ? "w" : "b"}`, T, f.x, f.y - 44, 1.8, { rot: a, fx: a > 0 }); bits(ctx, 0, T, f.x, f.y - 30, 20, { R: 190, up: 150, k: 1.2, seed: f.x }); },
  promo(ctx, f, T) {
    const D = PR, dir = f.ax < 0, L = (u, a, b) => [mix(a[0], b[0], u), mix(a[1], b[1], u)], p0 = [f.x0, f.y0], p1 = f.p1, p2 = [f.x, f.y], Q = D.queen;
    const evo = (t, x, y) => { if (t > -0.05 && t < 0.4) { anim(ctx, "burst_g", t + 0.05, x, y - 30, 0.75, { spd: 1.4 }); anim(ctx, "cross", t + 0.05, x, y - 60, 1.1); } };
    light(...(T < D.push.to ? p1 : p2), 360, 0.35, T > Q.rise ? 0.35 : 0.15);
    if (T < D.push.to) {                                                    // 폰 — 방패를 앞세워 민다
      const u = inn((T - D.push.from) / (D.push.to - D.push.from)), p = L(u, p0, p1);
      for (let i = 1; i < 4; i++) piece(ctx, "pawn", f.c, ...L(clamp(u - i * 0.12), p0, p1), 0.8, { a: 0.35 - i * 0.08 });
      piece(ctx, "pawn", f.c, p[0], p[1], 0.85, { rot: (dir ? -1 : 1) * 0.18 });
      spr(ctx, `wall_${C(f.c)}`, 0, p[0] + f.ax * 44, p[1] + f.ay * 34 + 6, 0.5, { sx: 0.45 });   // 방패 — 성벽 조각
      bits(ctx, BIT.stone, (T * 2.5) % 0.35, p[0], p[1], 8, { R: 70, up: 80, life: 0.35, seed: Math.floor(T * 2.5), ax: -f.ax, ay: -f.ay, lean: 1 });
      return;
    }
    evo(T - D.push.to, ...p1); anim(ctx, "slash_g", T - D.push.to, p1[0], p1[1] - 40, 1.4, { rot: Math.atan2(f.ay * SQ, f.ax) });
    if (T < D.leap.at) { const u = (T - D.push.to) / (D.leap.at - D.push.to), p = L(u, p1, p2); shade(ctx, ...p, 40); piece(ctx, "knight", 1 - f.c, p[0], p[1] - Math.sin(u ** 1.4 * Math.PI) * 230, 1.2, { fx: dir, rot: (dir ? -1 : 1) * (u - 0.5) * 0.9 }); return; }
    const t = T - D.leap.at;
    anim(ctx, "burst_w", t, ...p2, 1.45); bits(ctx, BIT.stone, t, ...p2, 22, { R: 190, seed: 4 }); evo(t - 0.08, ...p2);
    const tb = T - D.beam.at + 0.22, tr = T - D.crush.at + 0.3, tq = T - Q.rise;
    if (tb > 0 && tq < 0 && tr < 0.3) {                                     // 비숍 — 여덟 갈래 심판
      piece(ctx, "bishop", f.c, ...p2, 1.35 * Math.min(1, 0.6 + tb * 2.5));
      const g = out((tb - 0.12) / 0.12), th = clamp((0.62 - tb) / 0.2);
      if (g > 0 && th > 0) for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + tb * 0.5; ray(ctx, i & 1, T, f.x, f.y - 60, f.x + Math.cos(a) * D.beam.r * g, f.y - 40 + Math.sin(a) * D.beam.r * SQ * g, 40 * th); }
      if (tb > 0.2) anim(ctx, "cross", tb - 0.2, f.x, f.y - 70, 2);
    }
    if (tr > 0 && tq < 0.3) {                                               // 룩 — 거대 성탑이 짓누른다
      const u = inn(tr / 0.3);
      if (tr < 0.3) { shade(ctx, ...p2, 110 * u, 0.6); spr(ctx, `tower_${C(1 - f.c)}`, 0, f.x, f.y - 700 * (1 - u), 1.9); }
      else if (tq < -0.02) spr(ctx, `tower_${C(1 - f.c)}`, 0, f.x, f.y, 1.9);
      else shatter(ctx, `tower_${C(1 - f.c)}`, 0, f.x, f.y, 1.9, tq + 0.02, { life: 0.6, gw: 6, gh: 9, pow: 1.6 });
      anim(ctx, "burst_b", tr - 0.3, ...p2, 1.8); bits(ctx, BIT.stone, tr - 0.3, ...p2, 28, { R: 240, up: 200, k: 1.1, seed: 9 });
    }
    if (tq < 0) return;
    evo(tq, ...p2);                                                         // 퀸 — 인간형 여왕이 전장을 가른다
    const R = Q.r, tl = T - Q.last, end = clamp((T - (f.life - 0.3)) / 0.3), sw = Q.at.findIndex((a) => T < a + 0.02);
    Q.at.forEach((a, i) => { const s = T - a + 0.03, q = [-0.35, 0.9, 0.3, -0.95][i]; if (s > 0) { cutLine(ctx, i === 3 ? "g" : C((f.c + i) & 1), s, f.x - Math.cos(q) * R, f.y - 50 - Math.sin(q) * R * SQ, f.x + Math.cos(q) * R, f.y - 50 + Math.sin(q) * R * SQ, 3, { spd: 0.75 }); bits(ctx, i & 1 ? BIT.petalB : BIT.petalW, s, f.x, f.y - 30, 16, { R: 300, up: 130, gy: 170, life: 0.9, seed: i }); } });
    spr(ctx, `queen_${C(f.c)}`, tl > -0.12 ? (tl > 0 ? 2 : 1) : sw < 0 ? 1 : 2 + (sw & 1), f.x, f.y, 1.5, { fx: dir !== !!(sw & 1), up: out(tq / 0.2) * (1 - end) });
    if (tl > -0.03) { anim(ctx, "slash_g", tl + 0.03, f.x, f.y - 50, 3.3, { sy: 0.7, fx: dir }); anim(ctx, "slash_w", tl - 0.03, f.x, f.y - 50, 3.6, { sy: -0.62, fx: !dir }); anim(ctx, "burst_g", tl, ...p2, 1.7); bits(ctx, BIT.gold, tl, ...p2, 26, { R: 380, up: 230, k: 1.3, seed: 60 }); }
  },
  gambit(ctx, f, T) {
    const D = GB, n = f.list.length, oy = f.y - 210, tT = T - f.T, done = clamp((T - D.start) / D.gap, 0, n), grow = 0.35 + 0.085 * done;
    f.list.forEach(([x, y, kind, c, old], i) => {
      const t = T - D.start - D.gap * i, k = old ? 0.62 : 0.85;
      if (t < 0) { shade(ctx, x, y, 26); spr(ctx, `pc_${C(c)}`, CK_KIND[kind], x + (t > -0.12 ? Math.sin(T * 90) * 3 : 0), y, k, { up: old ? 1 : out((T - i * 0.03) / 0.2) }); return; }
      shatter(ctx, `pc_${C(c)}`, CK_KIND[kind], x, y, k, t, { life: 0.4, gw: 4, gh: 6, seed: i }); anim(ctx, "burst_b", t, x, y - 20, 0.55, { spd: 1.6 });
      if (tT < 0) for (let m = 0; m < nq(7); m++) { const u = clamp((t - m * 0.035) / 0.42); if (u > 0 && u < 1) { const a = u * 3 + m, r = (1 - u) * 60; spr(ctx, "bits", c * 8 + ((m + Math.floor(t * 14)) % 8), mix(x, f.x, inn(u)) + Math.cos(a) * r, mix(y - 40, oy, out(u)) + Math.sin(a) * r * 0.6, 1.1); } }   // 에너지가 구체로
    });
    if (T > D.start && tT < 0) { const u = clamp((T - (f.T - 0.22)) / 0.22), k = grow * (1.1 - 0.25 * u + Math.sin(T * 9) * 0.03); shade(ctx, f.x, f.y, 90 * grow, 0.55); anim(ctx, "hole", T, f.x, mix(oy, f.y - 30, inn(u)), k * 1.9); light(f.x, f.y, 380, 0.3 * grow, 0.45, "180,160,220"); }
    if (tT < 0) return;
    const k = f.r / 96, g = tT < 0.14 ? out(tT / 0.14) : 1 - inn((tT - 0.34) / 0.25);     // 삼킨 뒤 한 점으로 꺼진다
    if (g > 0 && tT < 0.6) anim(ctx, "hole", T * 1.6, f.x, f.y - 40, k * 1.55 * g, { sy: 0.86 });
    for (let i = 0; i < nq(44); i++) { const a = rnd(i, 1) * TAU, u = (tT * 2.2 + rnd(i, 2)) % 1, d = f.r * 1.5 * (1 - u); if (tT < 0.5) spr(ctx, "bits", (i % 5 === 0 ? BIT.gold : (i & 1) * 2 + (i & 1 ? 0 : 1)) * 8 + (i % 8), f.x + Math.cos(a + u * 2) * d, f.y - 30 + Math.sin(a + u * 2) * d * SQ, 1.4 * (0.4 + 0.6 * (1 - u))); }
    anim(ctx, "burst_b", tT - 0.38, f.x, f.y, f.r / 105); anim(ctx, "burst_g", tT - 0.42, f.x + 30, f.y - 20, f.r / 200); bits(ctx, BIT.gold, tT - 0.4, f.x, f.y, 24, { R: f.r * 1.3, up: 240, k: 1.2, life: 0.5, seed: 3 });
  },
  shard(ctx, f, T) { const u = inn(T / 0.14), t = T - 0.14; if (t < 0) { for (let i = 0; i < nq(9); i++) { const v = clamp(u - i * 0.06); spr(ctx, "bits", f.c * 8 + (i % 8), mix(f.x, f.x1, v) + (rnd(i, f.x) - 0.5) * 26, mix(f.y, f.y1, v) - 44 + (rnd(i, f.y) - 0.5) * 26, 1.5 - i * 0.07, { rot: T * 20 }); } } else anim(ctx, "burst_w", t, f.x1, f.y1 - 24, 0.65, { spd: 1.6 }); cutLine(ctx, C(f.c), T, f.x, f.y - 44, f.x1, f.y1 - 44, 0.9); },
  zug(ctx, f, T) {
    const g = out(T / 0.25), a = clamp((f.life - T) / 0.4);
    ["rook", "knight", "bishop", "queen", "pawn"].forEach((k, i) => { const q = (i / 5) * TAU - Math.PI / 2 + T * 0.6; piece(ctx, k, (f.c + i) & 1, f.x + Math.cos(q) * f.r * g, f.y + Math.sin(q) * f.r * SQ * g, 0.8, { up: g * a }); });
    light(f.x, f.y, 340, 0.4 * a, 0.35, "214,196,240");
  },
  zhit(ctx, f, T) {
    const t = T - f.at, u = clamp(T / f.at), k = 1.15;
    if (f.pc === "rook") { const a = [f.x - f.ax * f.len * 0.6, f.y - f.ay * f.len * 0.6 * SQ], b = [f.x + f.ax * f.len * 0.4, f.y + f.ay * f.len * 0.4 * SQ], v = inn(T / (f.at + 0.1)); if (t < 0.2) { bits(ctx, BIT.stone, (T * 3) % 0.35, mix(a[0], b[0], v), mix(a[1], b[1], v), 9, { R: 70, life: 0.35, ax: -f.ax, ay: -f.ay, lean: 1 }); piece(ctx, "rook", f.c, mix(a[0], b[0], v), mix(a[1], b[1], v), k); } cutLine(ctx, C(f.c), t + 0.05, a[0], a[1] - 34, b[0], b[1] - 34, 2.2); anim(ctx, "burst_w", t, f.x, f.y, 0.9); return; }
    if (f.pc === "pawn") { if (t > -0.08) { piece(ctx, "pawn", f.c, f.x, f.y + 6, 0.95, { up: out((t + 0.08) / 0.09) * clamp((0.45 - t) / 0.15) }); bits(ctx, BIT.stone, t, f.x, f.y, 14, { R: 90, up: 170, life: 0.5, seed: f.life * 99 + f.x }); anim(ctx, "burst_w", t, f.x, f.y, 0.6, { spd: 1.4 }); } return; }
    if (f.pc === "bishop") { const X = f.x, Y = f.y; for (const [i, sd] of [-1, 1].entries()) { piece(ctx, "bishop", (f.c + i) & 1, X + sd * 150, Y - 60, 0.95, { up: out(T / 0.14) * clamp((0.7 - t) / 0.2) }); if (t > -0.04) { const th = clamp((0.4 - t) / 0.25); ray(ctx, i, T, X + sd * 150, Y - 170, X - sd * 120 * out((t + 0.04) / 0.08), Y + 30, 44 * th); } } anim(ctx, "cross", t, X, Y - 40, 1.7); anim(ctx, "burst_w", t, X, Y, 0.9); return; }
    if (f.pc === "queen") { spr(ctx, `queen_${C(f.c)}`, t < -0.08 ? 1 : 2, f.x - 70, f.y, 1.0, { up: out(T / 0.1) * clamp((0.6 - t) / 0.2) }); anim(ctx, `slash_${C(f.c)}`, t + 0.08, f.x, f.y - 40, 1.9, { sy: 0.8 }); anim(ctx, "slash_g", t, f.x, f.y - 40, 1.7, { sy: -0.8 }); bits(ctx, f.c ? BIT.petalB : BIT.petalW, t, f.x, f.y - 30, 14, { R: 180, gy: 170, life: 0.7 }); return; }
    if (t < 0) { shade(ctx, f.x, f.y, 60 * u); piece(ctx, "knight", f.c, f.x - 90 * (1 - u), f.y - 420 * (1 - inn(u)), 1.35, { rot: 0.4 * (1 - u) }); return; }
    if (t < 0.12) piece(ctx, "knight", f.c, f.x, f.y, 1.35); else shatter(ctx, `pc_${C(f.c)}`, 1, f.x, f.y, 1.35, t - 0.12, { life: 0.5 });
    anim(ctx, "burst_b", t, f.x, f.y, 1.15); bits(ctx, BIT.stone, t, f.x, f.y, 14, { R: 150 });
  },
  zend(ctx, f, T) {
    const t = T - f.at, n = f.kinds.length;
    f.kinds.forEach((k, i) => { const a = (i / n) * TAU - Math.PI / 2, d = 210 * (1 - inn(T / f.at)) + 20, x = f.x + Math.cos(a) * d, y = f.y + Math.sin(a) * d * SQ; if (t < 0) { piece(ctx, k, (f.c + i) & 1, x, y, 1.15, { up: out(T / 0.1) }); return; } cutLine(ctx, i & 1 ? "b" : "g", t, f.x + Math.cos(a) * 260, f.y + Math.sin(a) * 260 * SQ - 40, f.x - Math.cos(a) * 260, f.y - Math.sin(a) * 260 * SQ - 40, 2.2); shatter(ctx, `pc_${C((f.c + i) & 1)}`, CK_KIND[k], x, y, 1.15, t, { life: 0.5, seed: i }); });
    anim(ctx, "burst_b", t, f.x, f.y, 1.6); anim(ctx, "cross", t, f.x, f.y - 50, 2.1); bits(ctx, 0, t, f.x, f.y, 22, { R: 240, k: 1.2 });
  },
  disc(ctx, f, T) {
    const D = DS, dir = f.ax < 0, sd = f.ay * (dir ? -1 : 1) > 0.3 ? -1 : 1, stop = Math.max(60, f.far - 90), t = T - D.fire, ts = T - D.slam.at, tx = T - D.cross.at, lift = 78, fade = clamp((T - (f.life - 0.35)) / 0.35);
    const rk = out((T - D.jump + 0.2) / 0.2);                                // 가려져 있던 룩
    if (T > D.jump - 0.2) { shade(ctx, f.x, f.y, 62); spr(ctx, `tower_${C(0)}`, 0, f.x - f.ax * 46 - (t > 0 && t < 0.2 ? f.ax * 16 : 0), f.y - f.ay * 40 + 6, 1.15, { up: rk * (1 - fade) }); }
    light(f.x1, f.y1, 380, 0.35, 0.3);
    if (t > -0.16 && t < 0) { const m = at(f, 20); for (let i = 0; i < 12; i++) { const a = rnd(i, 2) * TAU, d = 100 * (-t / 0.16); spr(ctx, "bits", BIT.gold * 8 + (i % 8), m[0] + Math.cos(a) * d, m[1] - lift + Math.sin(a) * d, 1.3); } }
    if (t > 0 && t < 0.6) { const th = clamp((0.6 - t) / 0.35), a = at(f, 10), b = at(f, f.len * out(t / 0.1)); ray(ctx, 1, T, a[0], a[1] - lift, b[0], b[1] - lift * 0.55, 205 * th); ray(ctx, 0, T * 1.3, a[0], a[1] - lift, b[0], b[1] - lift * 0.55, 120 * th); anim(ctx, "burst_g", t, a[0], a[1] - lift + 40, 0.95); for (let i = 1; i < 5; i++) { const q = at(f, (f.len * i) / 5); bits(ctx, BIT.stone, t - i * 0.02, q[0], q[1], 9, { R: 120, up: 160, seed: i }); anim(ctx, i & 1 ? "burst_w" : "burst_b", t - i * 0.03, q[0], q[1] - 16, 0.75); } }
    for (const [i, s] of [1, -1].entries()) {                                // 양옆 비숍 — 교차 사격
      const q = [f.x1 + (-f.ay * s - f.ax * 0.6) * D.side, f.y1 + (f.ax * s - f.ay * 0.6) * D.side * SQ], up = out((tx + 0.24) / 0.16) * (1 - clamp((tx - 0.5) / 0.2));
      if (up > 0 && tx > -0.24) piece(ctx, "bishop", i, q[0], q[1], 1.3, { up });
      if (tx > 0 && tx < 0.4) { const g = out(tx / 0.09) * 1.9; ray(ctx, i, T, q[0], q[1] - 130, mix(q[0], f.x1, g), mix(q[1] - 130, f.y1 - 30, g), 56 * clamp((0.4 - tx) / 0.22)); }
    }
    if (tx > 0) anim(ctx, "cross", tx, f.x1, f.y1 - 40, 1.9);
    // 흑기사 말 — 돌진 → 옆으로 도약 → 하늘에서 내려찍기
    if (T < D.jump) { const u = inn((T - D.charge) / (D.jump - D.charge)), p = at(f, mix(-30, stop, u)); for (let i = 1; i < 4; i++) { const q = at(f, mix(-30, stop, clamp(u - i * 0.1))); piece(ctx, "knight", 1, q[0], q[1], 1.9, { fx: dir, a: 0.32 - i * 0.07 }); } shade(ctx, ...p, 80); piece(ctx, "knight", 1, p[0], p[1] - Math.abs(Math.sin(T * 26)) * 14, 1.9, { fx: dir, rot: (dir ? -1 : 1) * 0.12, up: out(T / 0.1) }); bits(ctx, BIT.stone, (T * 3) % 0.33, ...p, 12, { R: 90, life: 0.33, ax: -f.ax, ay: -f.ay, lean: 1, seed: Math.floor(T * 3) }); anim(ctx, "flame", T, p[0] - f.ax * 40, p[1], 1.3); }
    else if (ts < 0) { const u = (T - D.jump) / (D.slam.at - D.jump), a = at(f, stop, 0), side = at(f, stop, sd * 210), p = u < 0.55 ? [mix(a[0], side[0], out(u / 0.4)), mix(a[1], side[1], out(u / 0.4)), Math.sin(clamp(u / 0.55) * Math.PI / 2) * 330] : [mix(side[0], f.x1, inn((u - 0.55) / 0.45)), mix(side[1], f.y1, inn((u - 0.55) / 0.45)), 330 * (1 - inn((u - 0.55) / 0.45))]; shade(ctx, p[0], p[1], 70); piece(ctx, "knight", 1, p[0], p[1] - p[2], 1.9, { fx: dir, rot: (dir ? 1 : -1) * 0.25 * Math.sin(u * TAU) }); }
    else { if (ts < 0.2) piece(ctx, "knight", 1, f.x1, f.y1, 1.9, { fx: dir, sy: 0.94 }); else shatter(ctx, "pc_b", 1, f.x1, f.y1, 1.9, ts - 0.2, { life: 0.4, gw: 6, gh: 8, fx: dir }); anim(ctx, "burst_b", ts, f.x1, f.y1, 1.9); anim(ctx, "burst_w", ts - 0.06, f.x1 + 80, f.y1 + 14, 1); bits(ctx, BIT.stone, ts, f.x1, f.y1, 30, { R: 260, up: 220, k: 1.1, seed: 4 }); }
  },
  veil(ctx, f, T) { bits(ctx, BIT.petalB, T, f.x, f.y - 50, 34, { R: 240, up: 140, gy: 140, life: 0.8, k: 1.4 }); anim(ctx, "cut_b", T, f.x, f.y - 74, 1.5, {}); },
  place(ctx, f, T) { const a = clamp((f.life - T) / 0.2); piece(ctx, f.pc, f.c, f.x, f.y - 60 * (1 - out(T / 0.15)), 0.8, { a: 0.8 * a }); anim(ctx, "cross", T, f.x, f.y, 0.7); },
  blind(ctx, f, T, g) {
    const D = BL, foe = f.pi !== g.mySeat;
    f.spots.forEach(([x, y, k], i) => {
      const t = T - f.T - D.gap * i, c = (f.c + i) & 1, big = 1.5;
      if (t < 0) { if (f.warn && foe) { ctx.save(); ctx.globalAlpha *= 0.55 + 0.25 * Math.sin(T * 24); ctx.translate(x, y); ctx.scale(1, SQ); ctx.strokeStyle = "#d0555c"; ctx.fillStyle = "rgba(190,58,66,0.22)"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, D.r, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); } if (t > -0.12) { shade(ctx, x, y, 60); piece(ctx, k, c, x, y - 300 * (1 - inn(1 + t / 0.12)), big); } return; }
      const th = clamp((0.45 - t) / 0.25), deg = ARMS[k];
      deg.forEach((d, j) => { const a = d * Math.PI / 180, L = D.arm * out(t / 0.1); if (th > 0) ray(ctx, (c + j) & 1, T, x, y - 40, x + Math.cos(a) * L, y - 40 + Math.sin(a) * L * SQ, 42 * th); });
      anim(ctx, i & 1 ? "burst_b" : "burst_w", t, x, y, 1.4); if (k === "queen") anim(ctx, "slash_g", t, x, y - 40, 2.1, { sy: 0.8 });
      if (t < 0.35) piece(ctx, k, c, x, y, big); else shatter(ctx, `pc_${C(c)}`, CK_KIND[k], x, y, big, t - 0.35, { life: 0.5, seed: i });
      bits(ctx, c, t, x, y, 18, { R: 200, up: 180, k: 1.2, seed: i + 1 });
    });
    const s = T - f.T - D.gap * (f.spots.length - 1) - D.collapse.at;         // 길이 엇갈린 곳 — 공간 붕괴
    f.X.forEach(([x, y], i) => { if (s < -0.3 || s > 0.7) return; if (s < 0.12) anim(ctx, "hole", T + i, x, y - 36, 1.1 * out((s + 0.3) / 0.3)); else anim(ctx, "hole", T, x, y - 36, 1.1 * clamp(1 - (s - 0.12) / 0.2)); if (s > 0) { glass(ctx, x, y - 36, 130, 1, s); anim(ctx, "burst_b", s, x, y, 1.05); bits(ctx, 0, s, x, y - 30, 12, { R: 170, k: 1.2, seed: i }); } });
  },
  qcut(ctx, f, T) { const a = [f.x - Math.cos(f.a) * f.len / 2, f.y - Math.sin(f.a) * f.len / 2 * SQ], b = [f.x + Math.cos(f.a) * f.len / 2, f.y + Math.sin(f.a) * f.len / 2 * SQ], u = out(T / 0.16); cutLine(ctx, C(f.c), T, a[0], a[1] - 44, b[0], b[1] - 44, 2.8, { spd: 0.8 }); if (T < 0.24) spr(ctx, `queen_${C(f.c)}`, 3, mix(a[0], b[0], u), mix(a[1], b[1], u), 1.0, { fx: Math.cos(f.a) < 0 }); bits(ctx, f.c ? BIT.petalB : BIT.petalW, T, f.x, f.y - 20, 12, { R: 260, gy: 170, life: 0.5, seed: f.a * 9 }); },
  mate(ctx, f, T) {
    const D = UL, N = D.n, cell = D.cell, S = N * cell / 2, y0 = f.y - S * SQ, tK = T - D.king.at, dead = clamp(tK / 0.75);
    light(f.x, f.y, 560, 0.3 * (1 - dead), 0);
    const P = (i, j) => [f.x + (i - 3.5) * cell, y0 + (j + 0.5) * cell * SQ], frozen = Math.min(T, D.still);
    if (tK < 0.7) {
      // 아군 기물 16 — 앞줄(j 6) 폰 여덟 진군, 뒷줄(j 7) 장수들. 룩 · 비숍은 도주로로 자리를 옮긴다
      const back = ["rook", "knight", "bishop", "queen", "king", "bishop", "knight", "rook"], list = [];
      for (let i = 0; i < 8; i++) {
        const step = clamp((frozen - D.march.from) / D.march.gap, 0, D.march.n), s = Math.floor(step) + out((step % 1) / 0.6);
        list.push(["pawn", ...P(i, 6 - Math.min(5, s) * 0.7), i, T > D.march.from && T < D.march.from + D.march.gap * D.march.n ? Math.sin(clamp((step % 1) / 0.6) * Math.PI) * 26 : 0]);
        const k = back[i], m = out((frozen - D.block.at[0] + 0.35) / 0.3);
        const to = k === "rook" ? (i ? [7, 0] : [0, 0]) : k === "bishop" ? (i < 4 ? [0, 4] : [7, 4]) : k === "knight" ? (i < 4 ? [2, 2] : [5, 2]) : [i, 7];
        const p = P(mix(i, to[0], m), mix(7, to[1], m));
        list.push([k, ...p, i + 1, k === "knight" && m > 0 && m < 1 ? Math.sin(m * Math.PI) * 120 : 0]);
      }
      list.sort((a, b) => a[2] - b[2]);
      for (const [k, x, y, i, z] of list) {
        const up = out((T - D.army - (i % 8) * 0.04) / 0.25);
        if (T < D.army + (i % 8) * 0.04) continue;
        const c = (f.c + i) & 1;
        if (tK > 0) { shatter(ctx, `pc_${C(c)}`, CK_KIND[k], x, y, 0.95, tK, { life: 0.65, gw: 4, gh: 6, seed: i, pow: 1.7 }); continue; }
        shade(ctx, x, y, 32, 0.35); piece(ctx, k, c, x, y - z, 0.95, { up, fx: k === "knight" && x > f.x });
        if (up < 1) bits(ctx, BIT.stone, T - D.army - (i % 8) * 0.04, x, y, 5, { R: 50, life: 0.3, seed: i });
      }
      D.block.at.forEach((b, n) => { const t = T - b; if (t < 0 || t > 0.45) return; const th = 46 * clamp((0.45 - t) / 0.25); for (const d of [-S + cell / 2, 0, S - cell / 2]) if (n) ray(ctx, 1, T, f.x + d, y0 - 34, f.x + d, y0 + S * 2 * SQ - 34, th); else ray(ctx, 0, T, f.x - S, f.y + d * SQ - 34, f.x + S, f.y + d * SQ - 34, th); });
      for (let i = 0; i < D.march.n; i++) { const t = T - D.march.from - D.march.gap * (i + 0.6); if (t > 0 && t < 0.4) for (let q = 0; q < 8; q += 2) { const p = P(q + (i & 1), 6 - (i + 1) * 0.7); bits(ctx, BIT.stone, t, ...p, 5, { R: 60, up: 70, life: 0.35, k: 0.7, seed: q + i }); } }
    }
    for (let k = 0; k < 3; k++) { const t = T - (D.fall.from + D.fall.gap * k); if (t > 0 && t < 0.6) for (let i = 0; i < 12; i++) { const e = S - (k + 0.5) * cell, s = (i % 6) / 5 * 2 - 1, v = i < 6 ? [s * e, e] : [i & 1 ? e : -e, s * e]; bits(ctx, BIT.stone, t, f.x + v[0], f.y + v[1] * SQ, 5, { R: 70, up: 130, k: 1, life: 0.55, seed: i + k * 20 }); } }
    if (tK > 0) { anim(ctx, "burst_g", tK, f.x - 210, f.y + 60, 1.6); anim(ctx, "burst_w", tK - 0.06, f.x + 230, f.y - 40, 1.7); anim(ctx, "burst_b", tK - 0.12, f.x + 60, f.y + 130, 1.7); for (const [r, n] of [[0, 40], [1, 40], [5, 30], [2, 30]]) bits(ctx, r, tK, f.x, f.y, n, { R: 620, up: 420, k: 1.7, life: 1.2, seed: r + 70 }); }
  },
  kfall(ctx, f, T) {
    const t = T - f.at, push = 0.5;                                          // 손가락이 마지막 기물을 민다
    if (T < push + 0.2) { const u = inn(T / push), x = f.x - 250 + 130 * u, a = clamp((push + 0.2 - T) / 0.2); spr(ctx, "hand", 0, x, f.y - 70, 1.5, { a: Math.min(a, out(T / 0.12)) }); piece(ctx, "pawn", 0, x + 34, f.y, 0.95, { rot: clamp((u - 0.8) / 0.2) * 1.2, a }); }
    if (t < 0) { const u = clamp((T - 0.28) / (f.at - 0.28)); shade(ctx, f.x, f.y, 230 * u, 0.7); if (u > 0) piece(ctx, "king", 1, f.x, f.y - 1150 * (1 - inn(u)), 4.2); return; }
    if (t < 0.3) piece(ctx, "king", 1, f.x, f.y + 8, 4.2, { sy: 1 - 0.08 * clamp(1 - t / 0.1) }); else shatter(ctx, "pc_b", 5, f.x, f.y, 4.2, t - 0.3, { life: 0.9, gw: 8, gh: 12, pow: 2 });
    anim(ctx, "burst_b", t, f.x, f.y + 10, 3.0, { spd: 0.8 }); anim(ctx, "burst_g", t - 0.1, f.x, f.y - 40, 2.1, { spd: 0.8 }); anim(ctx, "cross", t, f.x, f.y - 120, 4.2, { spd: 0.7 });
    light(f.x, f.y, 700, clamp(1 - t / 0.7));
  },
  check(ctx, f, T) {
    f.from.forEach(([x, y, c]) => dots(ctx, [[x, y - 24], [f.x, f.y - 24]], clamp(T / 0.12), T > 0.5 ? "#7d3b42" : c ? "#8c82b4" : "#f3e6c8", 6, 15));
    anim(ctx, "cross", T - 0.08, f.x, f.y - 44, 1.25); for (const a of [0.7, -0.7]) anim(ctx, a > 0 ? "cut_w" : "cut_b", T - 0.08, f.x, f.y - 44, 0.9, { rot: a, sx: 0.8 });
    if (T < 0.8) label(ctx, "CHECK", f.x, f.y - 142 - 14 * out(T / 0.2), 3, "#d8646c", "#3a1218", clamp((0.8 - T) / 0.2));
  },
  exec(ctx, f, T) {
    const t = T - 0.32;
    if (t < 0) { const u = clamp(T / 0.32); shade(ctx, f.x, f.y, 90 * u, 0.6); piece(ctx, "king", 2, f.x, f.y - 620 * (1 - inn(u)), 1.9); return; }
    if (t < 0.12) piece(ctx, "king", 2, f.x, f.y + 4, 1.9); else shatter(ctx, "pc_g", 5, f.x, f.y, 1.9, t - 0.12, { life: 0.5, gw: 5, gh: 8, pow: 1.4 });
    anim(ctx, "burst_g", t, f.x, f.y, 1.7); anim(ctx, "cross", t, f.x, f.y - 60, 2.4); bits(ctx, BIT.gold, t, f.x, f.y, 28, { R: 240, up: 240, k: 1.2 });
    label(ctx, "CHECKMATE", f.x, f.y - 210, 3, "#eac877", "#3a2a10", clamp((0.65 - t) / 0.2)); light(f.x, f.y, 340, 0.8 * clamp(1 - t / 0.4));
  },
};
const ARMS = { rook: [0, 90, 180, 270], bishop: [45, 135, 225, 315], queen: [0, 45, 90, 135, 180, 225, 270, 315], knight: [], pawn: [225, 315] };

/* 땅에 까는 판 · 문양 — 사람 · 몹보다 먼저 그린다(위로 덮으면 적이 가려진다) */
const GROUNDS = {
  pawn(ctx, f, T) {
    const D = PW, { tM, tQ } = pawnTimes(), r = clamp((T - D.rise) / D.step, 0, D.rows - 0.001), row = Math.floor(r), fu = r - row, on = T > D.rise && T < tM, fade = clamp((T - (f.life - 0.45)) / 0.45);
    board(ctx, f.x, f.y, f.ax, f.ay, D.cell, D.cols, D.rows, (i, j) => {
      const a = out((T - j * 0.03 - Math.abs(i - 3.5) * 0.02) / 0.22), gone = fade > 0 ? clamp(fade * 1.8 - rnd(i, j) * 0.8) : 0, hi = 0.65 + rnd(i, j + 3) * 0.7;
      // 군단 앞의 칸이 파도처럼 솟았다가 발밑에서 눌린다. 끝에는 대검이 박힌 가운데에서 바깥으로 판 전체가 물결친다
      const ahead = j - row, bow = on && ahead > 0 && ahead < 4 ? [0, 66, 44, 20][ahead] * hi * (0.55 + 0.45 * Math.sin(fu * Math.PI)) * (1 + row * 0.07) : 0;
      const w = (T - tQ - Math.hypot(i - 3.5, j - 3.5) * 0.06) / 0.42, heave = w > 0 && w < 1 ? Math.sin(w * Math.PI) * 78 * hi : 0, z = bow + heave;
      return { a: a * (1 - gone), z: (1 - a) * -26 + z - gone * 26, tall: z > 8, crack: j < row || (j === row && fu > 0.6), rot: gone * (rnd(i + 9, j) - 0.5) };
    });
  },
  bishop(ctx, f, T) {
    const S = BS.half, fade = clamp((T - (f.life - 0.45)) / 0.45), g = out(T / 0.3);
    ctx.save(); ctx.globalAlpha *= (0.85 - fade * 0.85) * g; spr2(ctx, "rose", f.x, f.y, (S * 2 / 288) * (0.7 + 0.3 * g), T * 0.25); ctx.restore();
  },
  queen(ctx, f, T) {
    const R = QN.r, fade = clamp((T - (f.life - 0.4)) / 0.4);
    ctx.save(); ctx.globalAlpha *= 0.5 * out(T / 0.3) * (1 - fade); spr2(ctx, "rose", f.x, f.y, (R * 2 / 288), -T * 0.4); ctx.restore();
  },
  king(ctx, f, T) {
    const D = KG, c = D.cell;
    board(ctx, f.x, f.y - c * 1.5 * SQ, 0, 1, c, 3, 3, (i, j) => {
      const mid = i === 1 && j === 1, t = T - D.fall.at - (mid ? 9 : rnd(i, j) * 0.1), a = out((T - 0.25 - (i + j) * 0.03) / 0.2), t4 = T - D.crown.at;
      const gone = mid ? (t4 > 0 ? clamp(t4 / 0.4) : 0) : t > 0 ? clamp(t / 0.5) : 0;
      return { a: a * (1 - gone) * 0.92, z: gone * -70 + (T > D.slam.at && T < D.slam.at + 0.15 ? Math.sin((T - D.slam.at) * 40) * 8 : 0), crack: T > D.slam.at, rot: gone * (rnd(i, j + 5) - 0.5) * 1.6, k: 1 - gone * 0.4 };
    });
  },
  zug(ctx, f, T) {
    const g = out(T / 0.25), a = clamp((f.life - T) / 0.4);
    ctx.save(); ctx.globalAlpha *= 0.8 * a; spr2(ctx, "rose", f.x, f.y, (f.r * 2.2 / 288) * g, -T); ctx.restore();
  },
  mate(ctx, f, T) {
    const D = UL, N = D.n, cell = D.cell, x0 = f.x, y0 = f.y - N * cell / 2 * SQ, tK = T - D.king.at;
    const lineT = (k) => T - (D.fall.from + D.fall.gap * k);                  // 바깥 줄부터 무너진다
    board(ctx, x0, y0, 0, 1, cell, N, N, (i, j) => {
      const ring = Math.min(i, j, N - 1 - i, N - 1 - j), a = out((T - 0.15 - (Math.abs(i - 3.5) + Math.abs(j - 3.5)) * 0.05) / 0.35);
      const q = tK > 0 ? clamp(tK / 0.6 - rnd(i, j) * 0.25) : ring < 3 ? clamp((lineT(ring) - rnd(i, j) * 0.16) / 0.5) : 0;
      if (tK > 0 && ring < 3 && lineT(ring) > 0.7) return null;
      return { a: a * (1 - q), z: (1 - a) * -60 + (tK > 0 ? Math.sin(q * Math.PI) * 110 * rnd(j, i) - q * 40 : -q * 120), crack: T > D.fall.from - 0.3 && (ring < 3 || tK > 0), rot: q * (rnd(i, j + 3) - 0.5) * 3, k: 1 - q * 0.35 };
    });
  },
};

// 땅에 눕힌 둥근 문양(회전)
function spr2(ctx, name, x, y, k, rot) { ctx.save(); ctx.translate(x, y); ctx.scale(1, SQ); spr(ctx, name, 0, 0, 0, k, { rot }); ctx.restore(); }
// 유리 — 금이 간 판(g 자란 몫)이 t 초 뒤 조각으로 벌어진다. 각진 면을 옅은 상아 · 자주 두 톤으로 채운다
function glass(ctx, x, y, R, g, t) {
  const n = 11, rot = rnd(R, x) * 3, p = (i, d) => { const a = rot + (i / n) * TAU + rnd(i, 7) * 0.35; return [Math.cos(a) * d, Math.sin(a) * d * 0.8]; };
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.globalAlpha *= clamp(1 - t / 0.55);
  for (let i = 0; i < n; i++) for (const [a, b, q] of [[0, 0.5, 0], [0.5, 1, 1]]) {
    const m = p(i + 0.5, R * (a + b) / 2), s = out(t / 0.5) * (0.5 + rnd(i, q)), dx = m[0] * s, dy = m[1] * s + t * t * 260;
    const A = p(i, R * a * g), B = p(i, R * b * g * (0.8 + rnd(i, 3) * 0.3)), D = p(i + 1, R * b * g * (0.8 + rnd(i + 1, 3) * 0.3)), E = p(i + 1, R * a * g);
    ctx.beginPath(); for (const v of [A, B, D, E]) ctx.lineTo(Math.round((v[0] + dx) / 3) * 3, Math.round((v[1] + dy) / 3) * 3); ctx.closePath();
    ctx.fillStyle = (i + q) & 1 ? "rgba(236,228,208,0.20)" : "rgba(64,54,92,0.26)"; ctx.fill(); ctx.strokeStyle = "rgba(246,238,216,0.85)"; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.restore();
}
// 잔상 — 몹 그림을 반투명하게. 그림이 아직 없으면 흑백 폰
const mobs = {};
function ghost(ctx, type, x, y, a) {
  const im = type ? (mobs[type] ||= mobArtCanvas(type)) : null;
  if (im) { const w = im.width, h = im.height; ctx.save(); ctx.globalAlpha *= a; ctx.imageSmoothingEnabled = false; ctx.drawImage(im, Math.round(x - w / 2), Math.round(y - h + 10), w, h); ctx.restore(); } else piece(ctx, "pawn", 1, x, y, 0.75, { a });
  spr(ctx, "bits", 8 + (Math.floor(x) & 7), x, y - 60, 0.9, { a });
}
/* 도트 글자 — 작은 판에 그려 정수 배로 키운다 */
const words = {};
function label(ctx, text, x, y, k, color, edge, a = 1) {
  if (a <= 0 || typeof document === "undefined") return;
  const key = text + color;
  let c = words[key];
  if (!c) {
    c = words[key] = document.createElement("canvas"); c.width = text.length * 11 + 8; c.height = 20;
    const q = c.getContext("2d"); q.font = "bold 14px monospace"; q.textAlign = "center"; q.textBaseline = "middle";
    q.fillStyle = "#fff"; [...text].forEach((ch, i) => q.fillText(ch, 9.5 + i * 11, 10));
    const D = q.getImageData(0, 0, c.width, c.height), P = D.data, W = c.width, on = new Uint8Array(W * c.height), hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
    for (let i = 0; i < on.length; i++) on[i] = P[i * 4 + 3] > 110 ? 1 : 0;
    const hi = hex(color), lo = hex(edge);
    for (let i = 0; i < on.length; i++) { const row = Math.floor(i / W), near = !on[i] && (on[i - 1] || on[i + 1] || on[i - W] || on[i + W]), col = on[i] ? hi.map((v) => Math.round(row < 9 ? Math.min(255, v + 34) : row > 12 ? v * 0.72 : v)) : lo; P.set([...col, on[i] || near ? 255 : 0], i * 4); }
    q.putImageData(D, 0, 0);
  }
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.imageSmoothingEnabled = false; ctx.drawImage(c, Math.round(x - c.width * k / 2), Math.round(y - c.height * k / 2), c.width * k, c.height * k); ctx.restore();
}

/* 전용 이펙트 층(12월 28일) — 위 KINDS 앞 · 뒤에 겹친다. back 은 기물 뒤 · 바닥 문양, front 는 타격 순간.
   Q(이름, 지난 시간, x, y, 배수, 옵션). 시트의 타격 칸이 첫 칸이 아니면 그만큼 당겨 부른다(edict 0.13 · orb 0.2 · 나머지 0) */
const HEAD = 46;                                                              // 서 있는 적의 가슴 높이
const WZ = ["waltz_b", "waltz_w"], ER = ["erase_w", "erase_b"];
const FLOOR = {                                                               // 바닥 문양 — 사람 · 몹 발밑에 깔린다
  pawn(Q, f, T, ctx) {
    const D = PW, { tM, tP, tQ } = pawnTimes(), k = 1.25, mid = D.cell * D.rows / 2, x = f.x + f.ax * mid, y = lordY(f);
    for (let r = 0; r < D.rows; r++) for (const s of [-2.6, 0, 2.6]) Q("quake", T - D.rise - D.step * (r + 0.6), ...at(f, D.cell * (r + 0.5), s * D.cell), 0.7, { spd: 1.7, fx: s > 0 });
    const t = T - tM + 0.1, up = out(t / 0.5), end = f.life - 0.5, hit = T - tQ, fr = hit > -0.04 ? 2 : T > tP ? 1 : 0;
    if (t < 0) return;
    ctx.save(); ctx.globalAlpha *= 0.55 * clamp(t / 0.3) * clamp((end - T) / 0.3); ctx.fillStyle = "#0a0811"; ctx.fillRect(x - 1500, y - 1100, 3000, 2200); ctx.restore();   // 땅만 어둡게 — 거신과 사람은 밝게 남는다
    if (T < end) Q("glory", T, x, y - 230, 1.2 * out((T - tM - 0.1) / 0.35));
    spires(Q, f, T, y, false);
    Q("rampart", t, x, y + 10, 1.25);
    if (T >= end) { shatter(ctx, "colossus", 2, x, y, k, T - end, { life: 0.5, gw: 12, gh: 16, seed: 4 }); return; }
    Q("mate", hit, x, y + 40, 1.25, { spd: 1.2 });
    spr(ctx, "colossus", fr, x, y, k, { up });
    if (hit > -0.04 && hit < 0.14) cutLine(ctx, "g", hit + 0.04, x + 30, y - 470, x + 14, y + 70, 3.4);          // 대검이 떨어진 자취
  },
  bishop(Q, f, T) { Q("mitre", T, f.x, f.y, 4.6 * out(T / 0.4), { sy: SQ, a: clamp((BS.focus.at + 0.1 - T) / 0.15) }); },
  gambit(Q, f, T) { const t = T - GB.start + 0.3; Q("offering", t, f.x, f.y + 10, 2.1 * out(t / 0.35), { a: clamp((f.T + 0.05 - T) / 0.1) }); },
  zug(Q, f, T) { Q("zug", T, f.x, f.y, 2.2 * out(T / 0.3), { sy: 1.1, a: clamp((f.life - T) / 0.25) }); },
  mate(Q, f, T) { Q("seal", T, f.x, f.y, 2.6 * out((T - 0.15) / 0.5), { a: 0.9 * clamp((UL.rise.at + 0.3 - T) / 0.3) }); },
};
// 거신의 일격 — 판 둘레로 첨탑이 터져 나온다. 거신(발 높이 y)보다 위쪽 것은 거신 뒤에, 아래쪽 것은 앞에 그린다
const lordY = (f) => f.y + clamp(f.ay * PW.cell * PW.rows / 2 * SQ, -30, 120) + 40;   // 거신의 발 높이 — 위 · 아래를 겨눠도 머리와 대검이 화면에 남게 묶는다
function spires(Q, f, T, y, front) {
  const D = PW, L = [[4, -3.7], [4, 3.7], [0.8, -3.4], [7.2, 3.4], [0.8, 3.4], [7.2, -3.4]].map(([d, s], i) => [i, ...at(f, D.cell * d, D.cell * s)]).filter((q) => (q[2] > y) === front).sort((a, b) => a[2] - b[2]);
  for (const [i, X, Y] of L) Q("geyser", T - pawnTimes().tQ - 0.04 - Math.floor(i / 2) * 0.07, X, Y, i < 2 ? 0.85 : 0.72, { fx: !!(i & 1) });
}
const BACK = {
  pawn(Q, f, T) {
    const D = PW, t = T - pawnTimes().tP, W = D.cell * 4.55, L = D.cell * D.rows;
    for (const [d, s, w] of [[46, -W, 0], [46, W, 0.06], [L - 20, -W, 0.14], [L - 20, W, 0.2]].map(([d, s, w]) => [...at(f, d, s), w]).sort((a, b) => a[1] - b[1])) Q("banner", T + w * 3, d, s, 0.82, { sy: out((T - w) / 0.25) * (1 - clamp((T - f.life + 0.35) / 0.3)) });   // 판 네 귀퉁이의 군기
    for (let i = 0; i < D.cols; i++) Q("ascend", t + 0.08 - (i % 4) * 0.04, ...at(f, D.cell * (D.rows - 0.5), (i - 3.5) * D.cell), i & 1 ? 1.35 : 1.6, { spd: 1.35 });
  },
  rook(Q, f, T) { Q("rampart", T - RK.hit, f.x, f.y + 20, 2.1); },
  king(Q, f, T) { Q("sun", T, f.hx, f.hy - 330, 1.75 * out((T - 0.35) / 0.35), { a: clamp((f.life - T) / 0.4) }); },
  cswap(Q, f, T) { Q("quake", T - f.wall, f.x1, f.y1 + 10, 1.5, { spd: 1.3 }); },
  promo(Q, f, T) { Q("ascend", T - PR.push.to, ...f.p1, 1.5, { spd: 1.5 }); Q("ascend", T - PR.queen.rise + 0.3, f.x, f.y + 6, 2.5, { spd: 1.3 }); const t = T - PR.queen.rise; Q("sun", T, f.x, f.y - 190, 1.5 * out(t / 0.25), { a: t > 0 ? clamp((f.life - T) / 0.3) : 0 }); },
  mate(Q, f, T) { const y = f.y - UL.n * UL.cell / 2 * SQ, a = clamp((T - 0.1) / 0.3) * clamp((UL.king.at - T) / 0.15); Q("sun", T, f.x, y - 150, 2.6 * out(T / 0.6), { a }); },
  kfall(Q, f, T) { Q("mate", T - f.at, f.x, f.y + 20, 2.2, { spd: 1.05 }); },
};
const FRONT = {
  tap(Q, f, T) { Q("hit", T - f.at, f.x, f.y + 4, 1.15); },
  pawn(Q, f, T) {
    const D = PW, { tH } = pawnTimes(), back = Math.atan2(-f.ay * SQ, -f.ax);
    D.promo.forEach((k, i) => {
      const t = T - tH - D.volley[k], p = at(f, D.cell * (D.rows - 0.5), (i - 3.5) * D.cell), q = at(f, D.cell * (D.rows - 0.5) - (D[k].far || 0), (i - 3.5) * D.cell);
      if (k === "rook") Q("cannon", t, p[0], p[1] - 66, 2.1, { rot: back });
      if (k === "knight") Q("night", t - 0.12, q[0], q[1], 0.8, { fx: f.ax > 0, spd: 1.9 });
      if (k === "bishop") Q("prism", t, p[0], p[1] - 66, 1.7);
    });
    spires(Q, f, T, lordY(f), true);
  },
  pdash(Q, f, T) { Q("hit", T - 0.1, ...at(f, f.len), 1.4, { fx: f.ax < 0 }); },
  nfall(Q, f, T) { Q("quake", T - f.at, f.x, f.y + 8, 1.4, { spd: 1.3 }); },
  nmove(Q, f, T) { const a = clamp((f.life - T) / 0.15); Q("hoof", T, f.x, f.y + 6, 1.35, { a }); Q("hoof", T + 0.4, f.bend[0], f.bend[1] + 6, 1.1, { a }); Q(WZ[f.i & 1], T - f.move * 0.5, f.cx, f.cy, 1.05, { fx: f.x1 < f.x, spd: 1.3, rot: (rnd(f.i, 3) - 0.5) * 1.2 }); },
  nend(Q, f, T) { const t = T - f.stab; Q("night", t, f.x, f.y + 24, 1.75); for (const [i, [a, b]] of [[-190, 30], [185, 50], [-60, 110]].entries()) Q("lances", t - 0.05 - i * 0.05, f.x + a, f.y + b, 1.15 - i * 0.12, { spd: 1.3, fx: a < 0 }); },
  bishop(Q, f, T) {
    const D = BS, S = D.half, on = clamp((T - D.start) / 0.15) * clamp((D.focus.at + 0.1 - T) / 0.15);
    D.from.forEach(([a, b], n) => Q("mitre", T + n, f.x + a * S, f.y + b * S * SQ - 205, 1, { a: on }));
    f.X.forEach(([a, b, u]) => Q("prism", T - D.start - u * D.dur, f.x + a, f.y + b * SQ - 14, 1.5));
    Q("glass", T - D.focus.at, f.x, f.y + 10, 1.9);
  },
  rook(Q, f, T) { RK.debris.at.forEach((a, i) => Q("quake", T - a, f.x + [-130, 140, 0][i], f.y + [30, 0, 70][i], 0.95, { spd: 1.5 })); },
  queen(Q, f, T) {
    const D = QN;
    D.dirs.forEach((_, i) => { const w = i & 1; Q(WZ[w], T - D.start - D.gap * i, f.x + (rnd(i, 1) - 0.5) * 130, f.y - 10 - (i % 3) * 32, 1.75, { fx: !!w, rot: (rnd(i, 4) - 0.5) * 1.1 }); });
    Q("rose", T - D.start, f.x, f.y + 20, 1.9); Q("compass", T - D.last.at, f.x, f.y + 6, 2); Q("prism", T - D.shatter.at, f.x, f.y - 60, 3, { spd: 0.9 }); Q("rose", T - D.shatter.at + 0.12, f.x, f.y, 2.4, { spd: 1.6, fx: true });
  },
  king(Q, f, T) {
    const D = KG, c = D.cell;
    for (const b of [D.lift.at, D.slam.at, D.fall.at]) Q("hit", T - b, f.hx + 100, f.hy - 20, 1.7);
    for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) Q("ascend", T - D.lift.at, f.x + a * c, f.y + b * c * SQ, 0.9, { spd: 1.7 });
    Q("quake", T - D.slam.at, f.x, f.y + 20, 2);
    for (let p = 0; p < 9; p++) if (p !== 4) Q("lances", T - D.fall.at - rnd(p, 1) * 0.1, f.x + (p % 3 - 1) * c, f.y + (Math.floor(p / 3) - 1) * c * SQ + 20, 0.95, { spd: 1.9, fx: !!(p & 1) });
    Q("edict", T - D.crown.at + 0.13, f.x, f.y + 20, 1.9);
  },
  cdrop(Q, f, T) { Q("quake", T - f.at, f.x, f.y + 6, 1.35, { spd: 1.3 }); },
  cswap(Q, f, T) { Q("swap_out", T, f.x, f.y + 8, 1.35, { spd: 1.3 }); Q("swap_in", T, f.x1, f.y1 + 8, 1.35, { spd: 1.5 }); Q("hit", T - f.move, (f.x + f.x1) / 2, (f.y + f.y1) / 2, 2, { fx: f.x1 < f.x }); },
  passant(Q, f, T) { f.ghosts.forEach((G, n) => G.forEach(([x, y], i) => { const s = (i + n) & 1; Q(ER[s], T - PS.start - PS.gap * i, x, y + 6, 1.15, { fx: !!s }); })); },
  burst(Q, f, T) { Q("edict", T + 0.13, f.x, f.y + 8, 1.15, { spd: 1.2 }); Q("prism", T, f.x, f.y - 50, 1.8); },
  promo(Q, f, T) {
    const D = PR, R = D.queen;
    Q("hit", T - D.push.to, f.p1[0], f.p1[1] + 10, 1.9, { fx: f.ax < 0 }); Q("night", T - D.leap.at, f.x, f.y + 14, 1.1, { spd: 1.4, fx: f.ax < 0 }); Q("glass", T - D.beam.at, f.x, f.y + 10, 1.5, { spd: 1.3 }); Q("rampart", T - D.crush.at, f.x, f.y + 20, 1.5, { spd: 1.5 });
    Q("rose", T - R.rise, f.x, f.y, 1.9); R.at.forEach((a, i) => Q(WZ[i & 1], T - a, f.x + (i & 1 ? 40 : -40), f.y - 20, 2, { fx: !!(i & 1), rot: (i - 1.5) * 0.3 })); Q("compass", T - R.last, f.x, f.y + 6, 2.2);
  },
  gambit(Q, f, T) { f.list.forEach(([x, y], i) => Q(ER[i & 1], T - GB.start - GB.gap * i, x, y + 6, 0.95, { fx: !!(i & 1) })); Q("orb", T - f.T + 0.2, f.x, f.y + 10, (f.r / 100) * 0.92); },
  shard(Q, f, T) { Q("hit", T - 0.14, f.x1, f.y1 + 4, 1, { fx: f.x1 < f.x }); },
  zhit(Q, f, T) { const [n, k, y] = f.pc === "pawn" ? ["hit", 0.95, 4] : f.pc === "knight" ? ["quake", 0.85, 8] : ["prism", 1.15, -30]; Q(n, T - f.at, f.x, f.y + y, k, { spd: f.pc === "knight" ? 1.6 : 1 }); },
  zend(Q, f, T) { Q("rift", T - f.at + 0.4, f.x, f.y - 30, 1.7); Q("lances", T - f.at, f.x, f.y + 26, 1.7, { spd: 1.3 }); },
  disc(Q, f, T) {
    const D = DS, m = at(f, 30), rot = Math.atan2(f.ay * SQ, f.ax);
    Q("cannon", T - D.fire, m[0], m[1] - 78, 2.6, { rot }); for (let i = 1; i < 4; i++) Q("quake", T - D.fire - i * 0.04, ...at(f, (f.len * i) / 4), 0.75, { spd: 1.8 });
    Q("glass", T - D.cross.at, f.x1, f.y1 + 6, 1.15, { spd: 1.7 }); Q("rampart", T - D.slam.at, f.x1, f.y1 + 14, 1.45);
  },
  veil(Q, f, T) { Q("eye", T, f.x, f.y - 170, 1.5, { spd: 1.2 }); },
  place(Q, f, T) { Q("hit", T, f.x, f.y + 4, 0.85); },
  blind(Q, f, T) { f.spots.forEach(([x, y], i) => { const t = T - f.T - BL.gap * i; Q(["rampart", "glass", "night", "compass", "quake"][i % 5], t, x, y + 8, [0.95, 0.85, 0.95, 0.8, 1.2][i % 5], { spd: 1.3 }); }); const s = T - f.T - BL.gap * (f.spots.length - 1) - BL.collapse.at; f.X.forEach(([x, y]) => Q("rift", s + 0.4, x, y - 36, 1.15)); },
  qcut(Q, f, T) { Q(WZ[f.c ? 0 : 1], T, f.x, f.y - 24, 1.45, { fx: Math.cos(f.a) < 0, rot: Math.sin(f.a * 2) * 0.7 }); },
  mate(Q, f, T) {
    const D = UL, S = D.n * D.cell / 2;
    for (let r = 0; r < D.march.n; r++) for (const x of [-2, 1.5]) Q("quake", T - D.march.from - D.march.gap * (r + 0.6), f.x + (x + (r & 1)) * D.cell, f.y + S * SQ - (2.2 + (r + 1) * 0.7) * D.cell * SQ + D.cell, 0.7, { spd: 1.7 });
    D.knight.at.forEach((a, i) => Q("night", T - a, f.x + (i ? 150 : -150), f.y + 20, 0.9, { spd: 1.3, fx: !!i }));
    for (let i = 0; i < D.cuts.n; i++) Q(WZ[i & 1], T - D.cuts.from - D.cuts.gap * i, f.x + (rnd(i, 6) - 0.5) * 120, f.y - 30, 1.9, { fx: !!(i & 1), rot: (rnd(i, 7) - 0.5) * 1.2 });
    for (let k = 0; k < 3; k++) { const e = S - (k + 0.5) * D.cell, t = T - D.fall.from - D.fall.gap * k; Q("quake", t, f.x - e, f.y + (k - 1) * 90, 1.1, { spd: 1.5 }); Q("quake", t - 0.08, f.x + e, f.y - (k - 1) * 90, 1.1, { spd: 1.5 }); }
  },
  kfall(Q, f, T) { const t = T - f.at; Q("compass", t - 0.05, f.x, f.y + 20, 2.5, { spd: 0.8 }); Q("rose", t - 0.25, f.x, f.y + 20, 2.8); },
  check(Q, f, T) { Q("prism", T - 0.08, f.x, f.y - HEAD, 1.7); },
  exec(Q, f, T) { Q("edict", T - 0.17, f.x, f.y + 8, 1.5, { spd: 1.1 }); },
};

export const CHECKMATER_CAP = { sk_ck_tap: 6, sk_ck_check: 8, sk_ck_exec: 6, sk_ck_zhit: 10, sk_ck_shard: 8 };
export function drawCheckmaterFx(ctx, f, p, sq, g, _time, quality = 1) {
  if (!f.kind.startsWith("sk_ck_")) return false;
  const draw = KINDS[f.kind.slice(6)];
  if (!draw) return true;
  warmCheckmater(); SQ = sq; DETAIL = quality;
  const T = f.life - f.t, k = f.kind.slice(6), Q = qOf(ctx);
  ctx.save(); BACK[k]?.(Q, f, T); draw(ctx, f, T, g); FRONT[k]?.(Q, f, T); ctx.restore();
  return true;
}

/* ── 상태에서 그리는 것 ── */
// 남은 기물 · 교환을 기다리는 룩 — 사람 · 몹과 발 높이로 줄을 선다
export function checkmaterBodies(h) {
  const s = h && h.ckm;
  if (!s) return [];
  return s.castle && s.castle.down ? [...s.pcs, { ...s.castle, k: "rook", big: 1, age: 9 }] : s.pcs;
}
export function drawCheckmaterBody(ctx, p, time, sq) {
  SQ = sq;
  const up = out(p.age / 0.25) * clamp(p.t / 0.35), k = p.big ? 1.35 : 0.66;
  shade(ctx, p.x, p.y, p.big ? 60 : 26);
  piece(ctx, p.k, p.c, p.x, p.y, k, { up });
  if (p.big) spr(ctx, "bits", BIT.gold * 8 + (Math.floor(time * 10) % 8), p.x, p.y - 200 + Math.sin(time * 4) * 6, 1.3);   // 교환할 수 있다는 표시
}
// 이펙트 시트 한 장을 부르는 손잡이
const qOf = (ctx) => (n, t, x, y, m, o) => anim(ctx, `px/${n}`, t, x, y, m, o);
// 땅 — 스킬 판 · 문양 · 내 기물이 노리는 칸(작은 도트)
export function drawCheckmaterGround(ctx, g, M, sq) {
  SQ = sq;
  for (const f of g.fx) if (f.map === M.id && f.kind.startsWith("sk_ck_")) { const k = f.kind.slice(6), T = f.life - f.t; warmCheckmater(); GROUNDS[k]?.(ctx, f, T); if (FLOOR[k]) { ctx.save(); FLOOR[k](qOf(ctx), f, T, ctx); ctx.restore(); } }
  const h = g.heroes[g.mySeat];
  if (!h?.ckm || h.map !== M.id) return;
  warmCheckmater();
  const { cell, span } = CK_PIECE, line = (v) => v.flatMap(([a, b]) => Array.from({ length: span }, (_, i) => [a * (i + 1), b * (i + 1)])), ro = [[1, 0], [-1, 0], [0, 1], [0, -1]], bi = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const at = { rook: line(ro), bishop: line(bi), queen: line([...ro, ...bi]), king: [...ro, ...bi], pawn: bi, knight: [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]] };
  for (const p of h.ckm.pcs) {
    ctx.save(); ctx.globalAlpha = 0.34 * clamp(p.t / 0.5) * clamp(p.age / 0.3); ctx.fillStyle = p.c ? "#8b80b8" : "#e6d6ae";
    for (const [a, b] of at[p.k]) { const x = Math.round(p.x + a * cell), y = Math.round(p.y + b * cell * SQ); ctx.fillRect(x - 5, y - 2, 10, 4); ctx.fillRect(x - 2, y - 4, 4, 8); }
    ctx.restore();
  }
  const B = h.ckm.blind;
  if (B && !B.go) B.spots.forEach(([x, y, k], i) => { ctx.save(); ctx.globalAlpha = 0.45; dots(ctx, Array.from({ length: 13 }, (_, j) => [x + Math.cos(j / 12 * TAU) * BL.r, y + Math.sin(j / 12 * TAU) * BL.r * SQ]), 1, "#cbbbe6", 4, 16); piece(ctx, k, (B.c + i + 1) & 1, x, y, 0.7); ctx.restore(); });
}
// 체크에 걸린 적 — 머리 위 붉은 왕관 · 킹으로 지정된 적은 발밑에
export function drawCheckmaterMarks(ctx, g, M, time) {
  const me = g.mySeat, each = (o) => {
    const m = o && o.map === M.id && !o.dead && o.ckm?.[me];
    if (!m) return;
    warmCheckmater();
    const top = Math.max(84, (o.rad || 20) * 2.6 + 44), fr = Math.floor(time * 4) & 1;
    if (m.king > 0) spr(ctx, "mark", fr, o.x, o.y + 14, 2.8, { sy: SQ });
    else if (m.t > 0) spr(ctx, "mark", fr, o.x, o.y - top - Math.sin(time * 5) * 3, 1.8);
  };
  if (me >= 0) { g.mobs.forEach(each); g.heroes.forEach(each); }
}
// 몸 — 흑백 작은 킹 둘이 돈다 · 왕좌 · 블라인드폴드 검은 천
export function drawCheckmaterHero(ctx, h, ww, hh, back, time, view) {
  if (!h.ckm) return;
  warmCheckmater();
  const s = h.ckm;
  if (back && s.throne > 0) spr(ctx, "throne", 0, 0, 6, (hh * 1.55) / 200, { up: out((UL.busy - s.throne) / 0.3) * clamp(s.throne / 0.25) });
  [0, 1].forEach((c) => { const a = time * 1.7 + c * Math.PI, z = Math.sin(a); if ((z < 0) === back) piece(ctx, "king", c, Math.cos(a) * ww * 0.85, -hh * 0.42 + z * 8 + Math.sin(time * 3 + c) * 3, hh / 330); });
  if (!back && s.blind && view !== "back") {
    const y = -Math.round(hh * 0.735), w = Math.round(ww * (view === "side" ? 0.3 : 0.42)), x = view === "side" ? -Math.round(ww * 0.05) : 0, th = Math.max(5, Math.round(hh * 0.07));
    ctx.fillStyle = "#17131f"; ctx.fillRect(x - w / 2, y, w, th); ctx.fillStyle = "#3a3350"; ctx.fillRect(x - w / 2, y, w, 2);
    ctx.fillStyle = "#17131f"; for (let i = 0; i < 6; i++) ctx.fillRect(x + w / 2 + i * 5, y + 2 + Math.round(Math.sin(time * 7 - i * 0.8) * i * 0.9) + i, 6, Math.max(3, th - i));
  }
}
/* 세계의 색 — 군주가 일어서면 색이 빠지고, 블라인드폴드 · 체크메이트는 어두워진다. 사람 · 몹 위, 스킬 연출 아래 */
export function drawCheckmaterShade(ctx, g, M, x, y, w, h) {
  const full = (a, color, op) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a; if (op) ctx.globalCompositeOperation = op; ctx.fillStyle = color; ctx.fillRect(x, y, w, h); ctx.restore(); };
  for (const f of g.fx) {
    if (f.map !== M.id) continue;
    const T = f.life - f.t, env = (a, b) => clamp((T - a) / 0.3) * clamp((f.life - b - T) / 0.4);
    if (f.kind === "sk_ck_king") { full(env(0.3, 0.2), "#808080", "saturation"); full(0.28 * env(0.3, 0.2), "#0d0b13"); }
    else if (f.kind === "sk_ck_pawn") { const { tQ } = pawnTimes(); full(T > tQ ? 0.62 * clamp(1 - (T - tQ) / 0.12) : 0, "#f6edd6"); }   // 거신이 내려치는 순간 번쩍인다
    else if (f.kind === "sk_ck_mate") full(0.42 * env(0, 0.4), "#0d0a16");
    else if (f.kind === "sk_ck_blind") full(0.5 * clamp((f.life - T) / 0.5), "#0b0912");
  }
  const me = g.heroes[g.mySeat], B = me && me.map === M.id && me.ckm?.blind;
  if (!B || B.go) return;
  ctx.save(); ctx.globalAlpha = 0.7 * clamp((BL.dur - B.t) / 0.3);          // 내 둘레만 조금 보인다
  const gr = ctx.createRadialGradient(me.x, me.y - 40, 90, me.x, me.y - 40, 520);
  gr.addColorStop(0, "rgba(11,9,18,0.15)"); gr.addColorStop(1, "rgba(11,9,18,1)"); ctx.fillStyle = gr; ctx.fillRect(x, y, w, h); ctx.restore();
}
// 화면 한가운데 금빛 CHECKMATE
export function drawCheckmaterScreen(ctx, g, W, H) {
  const me = g.heroes[g.mySeat], f = me && g.fx.findLast((q) => q.kind === "sk_ck_mate" && q.map === me.map);
  if (!f) return;
  const t = f.life - f.t - UL.king.at;
  if (t > 0 && t < 0.08) { ctx.save(); ctx.globalAlpha = 0.8 * (1 - t / 0.08); ctx.fillStyle = "#f6edd6"; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (t > 0.18) label(ctx, "CHECKMATE", W / 2, H * 0.4, t < 0.26 ? 9 : 8, "#eac877", "#3a2a10", clamp((f.t - 0.05) / 0.3));
}

// 스킬 아이콘 — 직접 찍은 도트 48×48 한 줄. 칸 차례는 CK_ICONS
export function checkmaterIconStyle(s, size = 48) {
  const i = Math.max(0, CK_ICONS.indexOf(s));
  return { width: size, height: size, backgroundImage: `url(${CK_SRC}icons.webp)`, backgroundSize: `${CK_ICONS.length * size}px ${size}px`, backgroundPosition: `${-i * size}px 0`, backgroundRepeat: "no-repeat", imageRendering: "pixelated", borderRadius: 4 };
}
