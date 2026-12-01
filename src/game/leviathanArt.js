/* ── 히든 직업 Leviathan 007(레비아탄) 그리기(11월 30일, 연출서 기준) ─────────────
   판정은 하지 않는다. 시각 · 크기는 연출에 실려 온 판정 수치(leviathanData.js)로 맞춘다 — 보이는 범위와 실제 판정이 같다.
   - 고래 · 상어 · 레비아탄 머리: Codex 로 뽑은 그림 시트(LEVIATHAN_ART).
   - 물보라 · 소용돌이 · 파도 · 잔물결: pixelfx(MIT) 물 이펙트 시트(LEVIATHAN_PFX).
   - 빛: 번개 대신 하이라이터처럼 부드럽게 번지는 빛(lv_pf_glow)을 lighter 로 더한다 — 수면 테두리 · 고래 림라이트 · 눈빛 · 타격 순간.
   수면과 해일의 물막은 곡선으로 그린다. 시트가 없을 때도 범위 선과 물막은 보인다. */
import { LEVIATHAN_COLORS as C } from "./leviathanData.js";
import { LEVIATHAN_SRC, LEVIATHAN_ART as ART, LEVIATHAN_PFX as PFX } from "./leviathanPxData.js";
import { huntLines } from "./leviathanJob.js";

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => 1 - (1 - clamp(u)) ** 3;
let DETAIL = 1;
const nq = (n) => Math.max(1, Math.round(n * DETAIL));
const rnd = (a, b = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };

const imgs = {};
function sheet(name) {
  if (typeof Image === "undefined") return null;
  let im = imgs[name];
  if (im === undefined) { im = imgs[name] = new Image(); im.onerror = () => { imgs[name] = null; }; im.src = `${LEVIATHAN_SRC}${PFX[name] ? "px/" : ""}${name}.webp`; }
  return im && im.complete && im.naturalWidth ? im : null;
}
let warmed = 0;
export function warmLeviathan() { if (warmed) return; warmed = 1; [...Object.keys(ART), ...Object.keys(PFX)].forEach(sheet); }

/* 한 칸 그리기 — T 규격, i 칸, (x, y) 기준점, k 배율, rot 회전, flipX · flipY, op 섞기 방식, smooth 부드럽게(Codex 그림) */
function cell(ctx, name, i, x, y, k = 1, { a = 1, rot = 0, fx = false, fy = false, op = null, smooth = false, cy = null } = {}) {
  const T = ART[name] || PFX[name], im = sheet(name);
  if (!im || a <= 0) return false;
  const j = clamp(i | 0, 0, T.n - 1);
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  if (op) ctx.globalCompositeOperation = op;
  ctx.imageSmoothingEnabled = smooth;
  ctx.translate(x, y); if (rot) ctx.rotate(rot); if (fx || fy) ctx.scale(fx ? -1 : 1, fy ? -1 : 1);
  ctx.drawImage(im, (j % T.cols) * T.w, Math.floor(j / T.cols) * T.h, T.w, T.h, -T.cx * k, -(cy ?? T.cy) * k, T.w * k, T.h * k);
  ctx.restore();
  return true;
}
// pixelfx 시트 — 지난 시간 t 로 칸을 고른다(한 번짜리는 끝에서 사라진다). 정수 배는 아니어도 가장 가까운 이웃으로 키운다
const BIG = new Set(["lv_pf_splash", "lv_pf_geyser"]);
function pfx(ctx, name, t, x, y, k, o = {}) {
  const T = PFX[name]; if (t < 0) return;
  if (BIG.has(name)) k *= LV_FX.splash;
  let i = Math.floor(t * T.fps);
  if (T.loop) i %= T.n; else if (i >= T.n) return;
  cell(ctx, name, i, x, y, k, o);
}
/* 부드러운 빛(하이라이터) — 색마다 한 번 물들인 캔버스를 둔다. kind 0 둥근 빛 · 1 가로 띠 · 2 세로 기둥 */
const tinted = {};
function glowSheet(color) {
  if (tinted[color]) return tinted[color];
  const im = sheet("lv_pf_glow"); if (!im || typeof document === "undefined") return null;
  const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
  const x = c.getContext("2d"); x.drawImage(im, 0, 0);
  x.globalCompositeOperation = "source-atop"; x.globalAlpha = 0.72; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
  return (tinted[color] = c);
}
/* 연출 크기 · 빛 세기(11월 30일 사용자 "이펙트 크고 웅장하게 좀 더 화려하게") — 판정과 상관없는 보이는 값만 */
export const LV_FX = {
  glowR: 1.35, glowA: 1.35,      // 빛 번짐 크기 · 세기
  bloom: 2.4, bloomA: 0.22,      // 바깥 넓은 번짐(한 겹 더) — 크기 배수 · 세기
  splash: 1.55,                  // 물보라 · 물기둥 시트 배율
  whale: 1.35, shark: 1.45, head: 1.35, part: 1.4,   // 고래 도약 · 상어 · 레비아탄 머리 · 고래 꼬리와 등
};
function glow(ctx, x, y, rx, ry, color, a, kind = 0, rot = 0) {
  if (a <= 0.01 || rx < 1) return;
  const c = glowSheet(color); if (!c) return;
  const S = PFX.lv_pf_glow.w;
  rx *= LV_FX.glowR; ry *= LV_FX.glowR;
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.imageSmoothingEnabled = true;
  ctx.translate(x, y); if (rot) ctx.rotate(rot);
  const base = ctx.globalAlpha;
  ctx.globalAlpha = base * clamp(a * LV_FX.glowA);
  ctx.drawImage(c, kind * S, 0, S, S, -rx, -ry, rx * 2, ry * 2);
  if (DETAIL > 0.4) { const B = LV_FX.bloom; ctx.globalAlpha = base * clamp(a * LV_FX.bloomA); ctx.drawImage(c, kind * S, 0, S, S, -rx * B, -ry * B, rx * B * 2, ry * B * 2); }
  ctx.restore();
}
// 퍼지는 충격 물결 — 두 겹 고리 + 번짐(e 0~1)
function shock(ctx, x, y, r, sq, e, color = C.foam) {
  if (e <= 0 || e >= 1) return;
  const q = ease(e);
  ring(ctx, x, y, r * q, sq, color, (1 - e) * 0.95, 0, 4 * (1 - e) + 1);
  ring(ctx, x, y, r * q * 0.82, sq, C.wave, (1 - e) * 0.7, 0, 2);
  glow(ctx, x, y, r * q, r * q * sq, C.wave, 0.35 * (1 - e));
}
// 튀는 물방울 — 중심에서 바깥 위로 던져져 떨어진다(e 지난 시간)
function droplets(ctx, x, y, n, v0, up, e, seed, life = 0.9) {
  if (e <= 0 || e >= life) return;
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  n = nq(n);
  for (let j = 0; j < n; j++) {
    const q = rnd(j, seed) * TAU, v = v0 * (0.4 + rnd(j, seed + 1) * 0.8), sz = 2 + (rnd(j, seed + 2) * 3 | 0);
    const X = x + Math.cos(q) * v * e, Y = y - (up * (0.5 + rnd(j, seed + 3)) * e - 620 * e * e) + Math.sin(q) * v * e * 0.4;
    if (Y > y + 24) continue;
    ctx.globalAlpha = (1 - e / life) * 0.9; ctx.fillStyle = j % 4 ? C.foam : C.eye; ctx.fillRect(X, Y, sz, sz);
  }
  ctx.restore();
}
function ring(ctx, x, y, r, sq, color, a, dash = 0, lw = 1) {
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.strokeStyle = color; ctx.lineWidth = lw; if (dash) ctx.setLineDash([dash, dash]);
  ctx.beginPath(); ctx.ellipse(Math.round(x) + 0.5, Math.round(y) + 0.5, r, r * sq, 0, 0, TAU); ctx.stroke(); ctx.restore();
}
// 수면 테두리 — 발광 원 대신 굵기가 다른 짧은 물결 · 거품 조각(연출서 "수면")
function foamEdge(ctx, x, y, r, sq, seed, t, a, n = 26) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.lineCap = "round";
  n = Math.max(8, Math.round(n * DETAIL));
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * TAU + rnd(seed, i) * 0.3 + t * (0.25 + rnd(seed, i + 9) * 0.4), span = 0.08 + rnd(seed, i + 3) * 0.16;
    const rr = r * (0.97 + 0.05 * Math.sin(t * 4 + i));
    ctx.strokeStyle = i % 3 ? C.wave : C.foam; ctx.lineWidth = 1 + (rnd(seed, i + 5) * 2.5 | 0);
    ctx.beginPath(); ctx.ellipse(x, y, rr, rr * sq, 0, a0, a0 + span); ctx.stroke();
  }
  ctx.restore();
}
// 사각형 띠 꼭짓점(땅 좌표 → 화면)
function bandPath(ctx, x0, y0, ax, ay, len, w, sq, from = 0) {
  const px = -ay, py = ax, hw = w / 2;
  const P = (a, s) => [x0 + ax * a + px * s, y0 + (ay * a + py * s) * sq];
  ctx.beginPath();
  [[from, -hw], [len, -hw], [len, hw], [from, hw]].forEach(([a, s], i) => { const [X, Y] = P(a, s); if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); });
  ctx.closePath();
}
const ang = (ax, ay, sq) => Math.atan2(ay * sq, ax);

/* ── 땅: 수면 · 그림자 (사람 · 몹 아래) ── */
function pool(ctx, f, t, sq) {
  const u = t / f.life, open = ease(t / 0.15), close = 1 - clamp((u - 0.82) / 0.18);
  const a = open * close, seed = (f.x * 7 + f.y * 3) | 0;
  if (f.r) {                                            // 원 — R · 3 · 4
    const r = f.r;
    ctx.save();
    ctx.beginPath(); ctx.ellipse(f.x, f.y, r, r * sq, 0, 0, TAU); ctx.clip();
    const gr = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
    gr.addColorStop(0, f.deep ? "rgba(8,26,34,0.78)" : "rgba(18,57,66,0.42)"); gr.addColorStop(0.8, f.deep ? "rgba(18,57,66,0.62)" : "rgba(29,90,99,0.3)"); gr.addColorStop(1, "rgba(58,173,169,0.35)");
    ctx.globalAlpha = a; ctx.fillStyle = gr; ctx.fillRect(f.x - r, f.y - r, r * 2, r * 2);
    // 바닥이 물 아래로 비치듯 — 잔물결 시트를 원 안에 깔고 흔든다
    const k = (r * 2) / PFX.lv_pf_ripple.w;
    pfx(ctx, "lv_pf_ripple", t, f.x, f.y + 2, k, { a: a * 0.85, op: "lighter" });
    // 바닥을 타고 안으로 들어오는 청록색 물결.
    for (let i = 0; i < 3; i++) {
      const u = (i / 3 + t * 0.95) % 1;
      ring(ctx, f.x, f.y, r * (1 - 0.82 * u), sq, C.eye, Math.sin(u * Math.PI) * 0.34, 0, 1.5);
    }
    if (f.deep) {                                       // 수중 그림자 — R 0.25 에 원 한쪽에서 가운데로 지나간다
      const s = clamp((t - 0.2) / 0.4), sx = f.x + (1 - s) * r * 0.9 * (seed % 2 ? 1 : -1);
      ctx.globalAlpha = a * (0.55 * Math.sin(Math.PI * clamp((t - 0.15) / 0.6)));
      ctx.fillStyle = C.shadow; ctx.beginPath(); ctx.ellipse(sx, f.y + 4, r * 0.62, r * 0.24 * sq, 0, 0, TAU); ctx.fill();
    }
    ctx.restore();
    glow(ctx, f.x, f.y, r * 1.08, r * sq * 1.08, C.wave, a * 0.28);   // 원 전체에 은은한 물빛
    foamEdge(ctx, f.x, f.y, r, sq, seed, t, a);
    if (f.deep && t < 0.65) ring(ctx, f.x, f.y, r, sq, C.foam, a * clamp((t - 0.35) / 0.25) * 0.9);   // 솟기 직전까지 판정 테두리가 선명해진다
    return;
  }
  // 띠 — Z 그림자(shade) · F 물길(deep)
  const len = f.len * (f.shade ? ease(t / 0.18) : ease(t / 0.22));
  ctx.save(); ctx.globalAlpha = a;
  bandPath(ctx, f.x, f.y, f.ax, f.ay, len, f.w, sq);
  ctx.fillStyle = f.shade ? "rgba(16,27,43,0.62)" : "rgba(10,34,44,0.6)"; ctx.fill();
  ctx.clip();
  if (!f.shade) {                                       // F 물길 — 잔물결을 길이 따라 깐다
    const k = (f.w * 0.9) / PFX.lv_pf_ripple.w, step = PFX.lv_pf_ripple.w * k * 0.8;
    for (let d = step / 2; d < len; d += step) pfx(ctx, "lv_pf_ripple", t + d * 0.003, f.x + f.ax * d, f.y + f.ay * d * sq, k, { a: 0.7, op: "lighter" });
  }
  ctx.restore();
  if (f.shade && len >= f.len - f.tip) {                 // 물길이 턱 끝에 닿으면 강화 구간이 드러난다
    ctx.save(); ctx.globalAlpha = a * (t < 0.45 ? 1 : 0.4);
    bandPath(ctx, f.x, f.y, f.ax, f.ay, Math.min(len, f.len), f.w, sq, f.len - f.tip);
    ctx.fillStyle = "rgba(58,173,169,0.28)"; ctx.fill(); ctx.strokeStyle = C.wave; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
    const tx = f.x + f.ax * (f.len - f.tip / 2), ty = f.y + f.ay * (f.len - f.tip / 2) * sq;
    glow(ctx, tx, ty, f.tip * 0.9, f.w * sq * 0.7, C.wave, a * (0.25 + 0.5 * clamp((t - 0.3) / 0.15)) * (t < 0.5 ? 1 : 0.3), 0, ang(f.ax, f.ay, sq));
  }
  ctx.save(); ctx.globalAlpha = a * 0.8; bandPath(ctx, f.x, f.y, f.ax, f.ay, len, f.w, sq);
  ctx.strokeStyle = f.shade ? "rgba(114,229,239,0.55)" : C.wave; ctx.setLineDash([4, 3]); ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
}

/* ── SPACE 물살 베기(11월 30일 사용자 "평타 모션 너무 밋밋해"로 다시 그림) ──
   1타 아래에서 위로 · 2타 위에서 아래로 몸 둘레를 크게 휘감는 초승달 물날(잔상 둘 · 몸을 감는 물띠 · 튀는 물방울),
   3타는 상어가 물길을 타고 튀어나가 판정 끝에서 턱을 닫는다. 판정 띠(길이 · 폭)는 1px 점선으로 함께 보인다 */
function slashBand(ctx, f, sq, a) {
  ctx.save(); ctx.globalAlpha = a; bandPath(ctx, f.x, f.y, f.ax, f.ay, f.len, f.w, sq); ctx.strokeStyle = C.wave; ctx.lineWidth = 1; ctx.setLineDash([4, 3]); ctx.stroke(); ctx.restore();
}
// 초승달 — 땅 각도 th0 둘레로 꼬리 φ0 → 머리 φ1. 머리 쪽이 두껍고 꼬리로 가늘어진다
function crescent(ctx, cx, cy, th0, R, sq, f0, f1, thick, tilt, fill) {
  const N = 22, P = (phi, r, fr) => [cx + Math.cos(th0 + phi) * r, cy + Math.sin(th0 + phi) * r * sq + tilt * (fr - 0.5)];
  ctx.beginPath();
  for (let k = 0; k <= N; k++) { const fr = k / N, [X, Y] = P(f0 + (f1 - f0) * fr, R, fr); if (k) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }
  for (let k = N; k >= 0; k--) { const fr = k / N, w = Math.sin(Math.PI * Math.min(1, fr ** 2.5)) * thick + 2, [X, Y] = P(f0 + (f1 - f0) * fr, R - w, fr); ctx.lineTo(X, Y); }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function slash(ctx, f, t, sq) {
  const th0 = Math.atan2(f.ay, f.ax), len = f.len, hx = f.x, hy = f.y - 26;
  const fade = 1 - clamp((t - f.d - 0.08) / 0.3);
  if (fade <= 0) return;
  const seed = (f.x * 3 + f.y * 7 + f.i * 13) | 0;
  if (f.i < 2) {
    const s = f.i ? -1 : 1, p = ease((t - (f.d - 0.13)) / 0.16);
    if (p <= 0) return;
    const SW = 2.3, head = s * (-1.25 + SW * p), span = s * Math.min(1.5, SW * p), tail = head - span;
    const R = len * 0.95, thick = 52, tilt = -s * 34;
    slashBand(ctx, f, sq, 0.35 * fade);
    ctx.save(); ctx.globalAlpha = fade;
    // 잔상 둘 — 지난 자리에 옅게
    for (const [back, al] of [[0.55, 0.22], [0.3, 0.36]]) crescent(ctx, hx, hy, th0, R * 0.97, sq, tail - s * back, head - s * back, thick * 0.8, tilt, `rgba(58,173,169,${al})`);
    crescent(ctx, hx, hy, th0, R * 1.04, sq, tail, head, thick * 1.35, tilt, "rgba(18,57,66,0.6)");
    crescent(ctx, hx, hy, th0, R, sq, tail, head, thick, tilt, "rgba(58,173,169,0.85)");
    ctx.globalCompositeOperation = "lighter";
    crescent(ctx, hx, hy, th0, R, sq, tail + span * 0.25, head, thick * 0.32, tilt, "rgba(224,244,238,0.95)");
    ctx.restore();
    // 몸을 감는 물띠 — 휘두르는 방향으로 몸 둘레를 한 바퀴 반 돈다
    ctx.save(); ctx.globalAlpha = 0.8 * fade; ctx.lineCap = "round";
    for (const [lw, col] of [[7, "rgba(29,90,99,0.7)"], [3, C.wave], [1.5, C.foam]]) {
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
      for (let k = 0; k <= 18; k++) { const fr = k / 18, phi = tail + span * fr, r = 30 + 10 * fr, X = hx + Math.cos(th0 + phi) * r, Y = f.y - 10 - 30 * fr + Math.sin(th0 + phi) * r * sq * 0.8; if (k) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }
      ctx.stroke();
    }
    ctx.restore();
    // 물날 끝의 빛 · 튀는 물방울
    const ex = hx + Math.cos(th0 + head) * R, ey = hy + Math.sin(th0 + head) * R * sq + tilt * 0.5;
    glow(ctx, ex, ey, 60, 40, C.foam, 0.6 * fade);
    glow(ctx, hx + Math.cos(th0) * R * 0.6, hy + Math.sin(th0) * R * 0.6 * sq, R * 0.8, R * 0.5 * sq + 20, C.wave, 0.5 * fade);
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = C.foam;
    for (let j = 0; j < Math.round(18 * DETAIL); j++) {
      const fr = rnd(j, seed), phi = tail + span * fr, born = (f.d - 0.13) + 0.16 * fr, e = t - born;
      if (e <= 0 || e > 0.45) continue;
      const tx = -Math.sin(th0 + phi) * s, ty = Math.cos(th0 + phi) * s, v = 160 + rnd(j, seed + 1) * 220, r0 = R * (0.8 + rnd(j, seed + 2) * 0.3);
      const X = hx + Math.cos(th0 + phi) * r0 + (tx + Math.cos(th0 + phi) * 0.6) * v * e, Y = hy + Math.sin(th0 + phi) * r0 * sq + tilt * (fr - 0.5) + ty * v * e * sq - 140 * e + 500 * e * e;
      ctx.globalAlpha = (1 - e / 0.45) * fade; const z = 2 + (j % 3); ctx.fillRect(X, Y, z, z);
    }
    ctx.restore();
    // 맞는 순간 — 판정 끝 쪽 물보라 · 고리
    if (t >= f.d) {
      const e = t - f.d, bx = f.x + f.ax * len * 0.75, by = f.y + f.ay * len * 0.75 * sq;
      pfx(ctx, "lv_pf_splash", e * 1.5 + 0.3, bx, by + 4, 0.65, { fx: s < 0 });
      shock(ctx, bx, by, 55, sq, e / 0.3);
    }
    return;
  }
  // 3타 — 상어 턱
  const st0 = f.d - 0.15, p = ease((t - st0) / 0.15), dirX = f.ax, dirY = f.ay * sq;
  if (t < st0) return;
  slashBand(ctx, f, sq, 0.4 * fade);
  const d = len * (0.1 + 0.7 * p), sx = f.x + f.ax * d, sy = f.y + f.ay * d * sq;
  // 상어가 지나온 물길 — 굵은 물 관
  ctx.save(); ctx.globalAlpha = 0.85 * fade; ctx.lineCap = "round";
  for (const [lw, col] of [[34, "rgba(16,27,43,0.5)"], [18, "rgba(29,90,99,0.75)"], [7, C.wave], [2, C.foam]]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(f.x + f.ax * 14, f.y + f.ay * 14 * sq - 6);
    ctx.quadraticCurveTo((f.x + sx) / 2, (f.y + sy) / 2 - 34, sx, sy - 22); ctx.stroke();
  }
  ctx.restore();
  // 턱 모양 물살 — 위아래 두 줄이 판정 끝에서 닫힌다
  const ex = f.x + f.ax * len, ey = f.y + f.ay * len * sq - 24, th = ang(f.ax, f.ay, sq);
  const gap = (f.w * 0.42) * (1 - ease((t - st0) / 0.18));
  ctx.save(); ctx.translate(ex, ey); ctx.rotate(th); ctx.globalAlpha = fade; ctx.lineCap = "round";
  for (const sgn of [-1, 1]) {
    const yy = sgn * (gap + 8);
    for (const [lw, col] of [[14, "rgba(29,90,99,0.65)"], [6, C.wave], [2, C.foam]]) {
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-len * 0.7, yy * 1.3); ctx.quadraticCurveTo(-len * 0.3, yy * 1.5, 14, sgn * 5); ctx.stroke();
    }
    ctx.fillStyle = C.foam;
    for (let k = 0; k < 6; k++) { const px = -len * 0.6 + k * len * 0.12, py = yy * (1.4 - k * 0.18); ctx.beginPath(); ctx.moveTo(px - 5, py); ctx.lineTo(px, py - sgn * 13); ctx.lineTo(px + 5, py); ctx.fill(); }
  }
  ctx.restore();
  // 상어 — 입을 벌리고 달려 나가 닫는다
  const shk = t < f.d ? 2 : 3, hop = Math.sin(Math.PI * clamp((t - st0) / 0.3)) * 22;
  glow(ctx, sx, sy - 30 - hop, 90, 50, C.rim, 0.55 * fade);
  shark(ctx, shk, sx, sy - 26 - hop, dirX, dirY, 0.42 * LV_FX.shark, { a: fade });
  if (t >= f.d) {
    const e = t - f.d, bx = f.x + f.ax * len * 0.9, by = f.y + f.ay * len * 0.9 * sq;
    pfx(ctx, "lv_pf_splash", e * 1.3 + 0.3, bx, by + 6, 1.05);
    pfx(ctx, "lv_pf_splash", e * 1.3 + 0.34, bx, by + 6, 0.8, { fx: true });
    shock(ctx, bx, by, 110, sq, e / 0.35);
    shock(ctx, bx, by, 70, sq, (e - 0.06) / 0.3, C.wave);
    glow(ctx, bx, by - 30, 140, 90, C.foam, 0.8 * clamp(1 - e / 0.25));
    glow(ctx, bx, by - 30, 110, 70, C.rim, 0.45 * clamp(1 - e / 0.3));
    droplets(ctx, bx, by - 20, 34, 260, 320, e, seed);
  }
}

/* ── 상어 한 마리 — 진행 방향(dx, dy 화면)으로 몸을 돌린다. 왼쪽으로 가면 위아래를 뒤집지 않게 좌우로 뒤집는다 ── */
function shark(ctx, i, x, y, dx, dy, k, o = {}) {
  const left = dx < 0, th = Math.atan2(dy, Math.abs(dx)) * (left ? -1 : 1);
  cell(ctx, "shark", i, x, y, k, { ...o, rot: th, fx: left, smooth: true });
}
// 1 등지느러미 추격 — V 자 물살과 등지느러미가 달린다. 0.35 에 상어가 대상 앞에서 비틀어 문다(bite 연출)
function chase(ctx, f, t, sq, h, g) {
  const o = f.ref && g ? (f.ref[0] === "m" ? g.mobs.find((m) => String(m.id) === f.ref.slice(1)) : g.heroes[Number(f.ref.slice(1))]) : null;
  const x1 = o && Number.isFinite(o.x) ? o.x : f.x1, y1 = o && Number.isFinite(o.y) ? o.y : f.y1;
  const u = clamp((t - 0.06) / (f.hit - 0.06)), x = f.x + (x1 - f.x) * u, y = f.y + (y1 - f.y) * u;
  if (t > f.hit + 0.05) return;
  const dx = x1 - f.x, dy = y1 - f.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  ctx.save(); ctx.lineCap = "round";
  for (let k = 0; k < 2; k++) {                       // V 자 물살 — 뒤로 벌어진다
    const s = k ? 1 : -1, bx = x - ux * 70, by = y - uy * 70, px = -uy * s * 26, py = ux * s * 26 * sq;
    ctx.strokeStyle = C.foam; ctx.globalAlpha = 0.85; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - ux * 30 + px * 0.4, y - uy * 30 + py * 0.4, bx + px, by + py); ctx.stroke();
    ctx.strokeStyle = C.wave; ctx.lineWidth = 3; ctx.globalAlpha = 0.5; ctx.stroke();
  }
  ctx.restore();
  for (let k = 0; k < 5; k++) { const q = rnd(k, f.x) * 60; ring(ctx, x - ux * (18 + q), y - uy * (18 + q), 3 + k, sq, C.foam, 0.5 * (1 - k / 5)); }
  cell(ctx, "shark", 4, x - (dx < 0 ? -8 : 8), y + 2, 0.32 * LV_FX.shark, { smooth: true, fx: dx < 0 });   // 등지느러미(그림 바닥이 수면)
  glow(ctx, x, y - 8, 44, 22, C.rim, 0.45);
  glow(ctx, x, y, 60, 22, C.wave, 0.35, 1);
}
// 물기 — 상어 머리가 대각선으로 나와 턱을 닫는다(대상 위치)
function bite(ctx, f, t) {
  const u = t / f.life, k = (f.big ? 0.62 : 0.5) * LV_FX.shark, dir = f.dir || 1;
  const rise = Math.sin(Math.PI * clamp(u * 1.1)) * 30;
  shark(ctx, u < 0.35 ? 2 : 3, f.x - dir * 10, f.y - 24 - rise, dir, -0.35, k, { a: 1 - clamp((u - 0.7) / 0.3) });
  glow(ctx, f.x + dir * 30, f.y - 34 - rise, 50, 40, C.rim, 0.5 * (1 - u));
  pfx(ctx, "lv_pf_splash", t * 1.3 + 0.25, f.x, f.y + 6, f.big ? 1.1 : 0.9, { a: 0.95 });
  glow(ctx, f.x, f.y - 10, 70, 40, C.wave, 0.55 * (1 - u));
  shock(ctx, f.x, f.y, f.big ? 90 : 65, 0.55, u * 1.4);
  droplets(ctx, f.x, f.y - 20, f.big ? 26 : 16, 200, 260, t, (f.x | 0) + 5);
}
function sink(ctx, f, t) { const u = t / f.life; cell(ctx, "shark", 4, f.x, f.y + 2 + u * 20, 0.32 * LV_FX.shark, { smooth: true, a: 1 - u }); ring(ctx, f.x, f.y, 10 + u * 30, 0.78, C.foam, 0.6 * (1 - u)); }

/* ── 2 고래의 꼬리 — 옆 수면에서 꼬리가 올라와 앞 110° 를 쓴다 ── */
const TAIL_AT = 0.6;   // 꼬리가 내려치는 자리 = 겨눈 방향 앞 길이의 60%(부채꼴 한가운데)
function tail(ctx, f, t, sq) {
  const half = (f.arc / 2) * Math.PI / 180, th = Math.atan2(f.ay, f.ax), u = t / f.life;
  const a = 1 - clamp((u - 0.75) / 0.25);
  // 판정 부채꼴(1px)
  ctx.save(); ctx.globalAlpha = 0.7 * a; ctx.strokeStyle = C.wave; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(f.x, f.y);
  for (let i = 0; i <= 20; i++) { const q = th - half + (2 * half * i) / 20; ctx.lineTo(f.x + Math.cos(q) * f.len, f.y + Math.sin(q) * f.len * sq); }
  ctx.closePath(); ctx.stroke(); ctx.restore();
  // 꼬리 — 부채꼴 안쪽(겨눈 방향 앞, 길이의 60%)에서 솟아 그 자리를 내려친다. 예전엔 시전자 뒤쪽 어깨 옆이라 판정과 어긋나 보였다
  const bx = f.x + Math.cos(th) * f.len * TAIL_AT, by = f.y + Math.sin(th) * f.len * TAIL_AT * sq;
  const fi = t < 0.12 ? 0 : t < f.hit ? 1 : t < f.hit + 0.15 ? 2 : 3;
  ring(ctx, bx, by, 44, sq, C.foam, 0.8 * a, 0, 2);
  cell(ctx, "whale-parts", fi, bx, by + 4, 0.62 * LV_FX.part, { smooth: true, a, fx: f.ax < 0 });
  glow(ctx, bx, by - 100, 80, 130, C.wave, 0.55 * a, 2);
  glow(ctx, bx, by - 60, 70, 50, C.rim, 0.25 * a);
  // 0.30 — 부채꼴 끝에 낮은 물의 벽 · 물보라
  const w = clamp((t - f.hit + 0.05) / 0.3);
  if (w > 0) {
    const R = f.len * (0.55 + 0.45 * w);
    ctx.save(); ctx.globalAlpha = (1 - w) * 0.95; ctx.lineCap = "round";
    for (const [lw, col] of [[10, "rgba(29,90,99,0.6)"], [4, C.wave], [1.5, C.foam]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(f.x, f.y, R, R * sq, 0, th - half, th + half); ctx.stroke(); }
    ctx.restore();
    for (let i = -2; i <= 2; i++) { const q = th + (i / 2) * half * 0.9; pfx(ctx, "lv_pf_splash", (t - f.hit) * 1.4 + 0.2, f.x + Math.cos(q) * R, f.y + Math.sin(q) * R * sq, 0.75, { a: 0.9 }); }
    glow(ctx, f.x + Math.cos(th) * R * 0.7, f.y + Math.sin(th) * R * 0.7 * sq, R * 0.8, R * 0.5 * sq, C.wave, 0.5 * (1 - w));
    droplets(ctx, f.x + Math.cos(th) * R, f.y + Math.sin(th) * R * sq - 10, 30, 240, 300, t - f.hit, (f.x | 0) + 11);
  }
}

/* ── 3 이빨의 포위 — 두 등지느러미가 원 양쪽에서 반대로 돈다. 물기는 판정이 bite 로 보낸다 ── */
function siege(ctx, f, t, sq) {
  const r = f.r, a = 1 - clamp((t - f.hits[1] - 0.05) / 0.25);
  for (let k = 0; k < 2; k++) {
    if (t > f.hits[k] + 0.02) continue;
    const q = (k ? Math.PI : 0) + (k ? -1 : 1) * t * 3.4, x = f.x + Math.cos(q) * r * 0.92, y = f.y + Math.sin(q) * r * 0.92 * sq;
    const vx = -Math.sin(q) * (k ? -1 : 1), vy = Math.cos(q) * (k ? -1 : 1);
    cell(ctx, "shark", 4, x, y + 2, 0.3 * LV_FX.shark, { smooth: true, fx: vx < 0, a });
    glow(ctx, x, y - 8, 40, 20, C.rim, 0.45 * a);
    for (let j = 1; j < 6; j++) { const qq = q - (k ? -1 : 1) * j * 0.09; ring(ctx, f.x + Math.cos(qq) * r * 0.92, f.y + Math.sin(qq) * r * 0.92 * sq, 2 + j, sq, C.foam, 0.4 * (1 - j / 6) * a); }
    void vy;
  }
  ring(ctx, f.x, f.y, r, sq, C.wave, 0.7 * a, 3);
}
// 둔화 — 발목의 낮은 회전 물살(대상을 따라간다)
function slowMark(ctx, f, t, sq, _h, g) {
  const o = f.ref && g ? g.mobs.find((m) => String(m.id) === f.ref.slice(1)) : null;
  if (!o || o.dead) return;
  const r = (o.rad || 18) + 8, a = 0.8 * (1 - clamp((t - f.life + 0.2) / 0.2));
  ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = 2; ctx.strokeStyle = C.wave;
  for (let i = 0; i < 3; i++) { const s = t * 5 + (i * TAU) / 3; ctx.beginPath(); ctx.ellipse(o.x, o.y, r, r * sq * 0.6, 0, s, s + 1.4); ctx.stroke(); }
  ctx.restore();
}

/* ── 4 심해의 부름 — 소용돌이가 감기고 0.50 납작한 파문 ── */
function callFx(ctx, f, t, sq) {
  const r = f.r, a = 1 - clamp((t - f.hit - 0.05) / 0.25), pull = clamp(t / f.pull);
  const k = (r * 2 * (1.05 - 0.35 * pull)) / PFX.lv_pf_whirl.w;
  pfx(ctx, "lv_pf_whirl", t * 2.5, f.x, f.y, k, { a: 0.9 * a, op: "lighter" });
  // 소용돌이의 넓은 물줄기 위를 흰 거품이 따라가다가 중심으로 빨려 든다.
  ctx.save();
  ctx.lineCap = "round";
  const arms = nq(4);
  for (let i = 0; i < arms; i++) {
    const q0 = i * TAU / arms - t * (3 + pull * 2);
    ctx.beginPath();
    for (let j = 0; j <= 20; j++) {
      const u = j / 20, q = q0 + u * 2.2, R = r * (0.16 + 0.82 * u ** 1.5);
      const x = f.x + Math.cos(q) * R, y = f.y + Math.sin(q) * R * sq;
      if (j) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.globalAlpha = 0.42 * a; ctx.strokeStyle = C.wave; ctx.lineWidth = 9;
    ctx.stroke();
    ctx.globalAlpha = 0.82 * a; ctx.strokeStyle = C.foam; ctx.lineWidth = 2;
    ctx.setLineDash([24, 9, 9, 20]); ctx.lineDashOffset = t * 155;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
  glow(ctx, f.x, f.y, r * 0.6 * (1.2 - pull * 0.5), r * 0.6 * sq, C.eye, 0.35 + 0.35 * pull * (t < f.hit ? 1 : 0));
  const e = t - f.hit, w = e / (f.life - f.hit);
  if (e >= 0) {
    shock(ctx, f.x, f.y, r * 1.16, sq, w);
    shock(ctx, f.x, f.y, r, sq, w - 0.22, C.eye);
    pfx(ctx, "lv_pf_geyser", e * 1.8 + 0.2, f.x, f.y + 6, 0.9, { a: 1 - w });
    droplets(ctx, f.x, f.y - 30, 14, 220, 380, e, (f.x | 0) + 21);
    foamEdge(ctx, f.x, f.y, r * ease(w), sq, f.x, t, 1 - w, 16);
    glow(ctx, f.x, f.y, r * (0.35 + w), r * (0.35 + w) * sq, C.foam, 0.65 * (1 - w) ** 2);
  }
}

// 물막 꼭대기를 가로로 이은 뒤 발밑 수면까지 내린다. 진행 방향과 관계없이 물막은 위로 솟는다.
function waterFront(ctx, f, sq, at, height, t, alpha) {
  if (height <= 0 || alpha <= 0) return;
  const x = f.x + f.ax * at, y = f.y + f.ay * at * sq;
  const vx = -f.ay * f.w / 2, vy = f.ax * f.w / 2 * sq;
  const n = 12;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const s = i / n * 2 - 1;
    const crown = Math.cos(s * Math.PI / 2);
    const crest = height * (0.38 + 0.62 * crown) * (0.88 + 0.12 * Math.sin(i * 1.7 + t * 19));
    const curl = (crown - 0.75) * height * 0.65;
    const px = x + vx * s + f.ax * curl, py = y + vy * s + f.ay * curl * sq - crest;
    if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
  }
  ctx.lineJoin = "round";
  ctx.strokeStyle = C.foam; ctx.lineWidth = 3;
  ctx.stroke();
  ctx.lineTo(x + vx, y + vy);
  ctx.quadraticCurveTo(x - f.ax * 52, y - f.ay * 52 * sq + 12, x - vx, y - vy);
  ctx.closePath();
  const grad = ctx.createLinearGradient(x, y - height - Math.abs(vy), x, y + Math.abs(vy) + 12);
  grad.addColorStop(0, C.foam);
  grad.addColorStop(0.32, C.eye);
  grad.addColorStop(0.58, "rgba(23,156,162,0.86)");
  grad.addColorStop(1, "rgba(10,49,74,0.08)");
  ctx.fillStyle = grad; ctx.fill();
  ctx.restore();
}

/* H — 원 안으로 물이 빨려 들고 마지막에 넓은 물기둥이 솟는다. */
function geyserGround(ctx, f, t, sq) {
  const next = f.hits.find(({ at }) => t < at);
  const r = f.hits.at(-1).r;
  const fade = ease(t / 0.18) * (1 - clamp((t - f.hits.at(-1).at) / (f.life - f.hits.at(-1).at)));
  pool(ctx, { ...f, r, deep: true }, t, sq);
  if (!next) return;
  const charge = 1 - clamp((next.at - t) / 0.36);
  const arms = nq(6);
  ctx.save();
  ctx.lineCap = "round";
  for (let i = 0; i < arms; i++) {
    const angle = t * 3.8 + (i / arms) * TAU;
    const edge = angle + 1.25, mid = angle + 0.95;
    const point = (a, k) => [f.x + Math.cos(a) * next.r * k, f.y + Math.sin(a) * next.r * k * sq];
    ctx.beginPath();
    ctx.moveTo(...point(edge, 1));
    ctx.bezierCurveTo(...point(mid, 0.92), ...point(angle, 0.67), ...point(angle - 0.55, 0.18));
    ctx.globalAlpha = fade * charge * 0.55; ctx.strokeStyle = C.wave; ctx.lineWidth = 7;
    ctx.stroke();
    ctx.globalAlpha *= 1.4; ctx.strokeStyle = C.eye; ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
  ring(ctx, f.x, f.y, next.r, sq, C.foam, fade * (0.45 + charge * 0.5), 0, 1.8);
  glow(ctx, f.x, f.y, next.r * 0.42, next.r * sq * 0.35, C.eye, charge * fade * 0.6);
}

// 넓은 짙은 물기둥 양옆으로 속도가 다른 밝은 물줄기가 휘어진다.
function waterColumn(ctx, x, y, height, width, bend, alpha) {
  if (height < 1 || alpha < 0.02) return;
  const top = y - height, crest = x + bend;
  const body = ctx.createLinearGradient(x - width, y, x + width, top);
  body.addColorStop(0, "rgba(8,35,54,0.2)");
  body.addColorStop(0.38, "#12566c");
  body.addColorStop(0.73, "#269cae");
  body.addColorStop(1, C.eye);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = body; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - width, y);
  ctx.bezierCurveTo(x - width * 0.68, y - height * 0.27, crest - width * 0.2, top + height * 0.44, crest - width * 0.7, top);
  ctx.quadraticCurveTo(crest, top + height * 0.15, crest + width * 0.72, top + height * 0.06);
  ctx.bezierCurveTo(crest + width * 0.34, top + height * 0.47, x + width * 0.76, y - height * 0.25, x + width, y);
  ctx.fill();
  for (let j = -1; j <= 1; j++) {
    const side = j * width * 0.48;
    ctx.beginPath();
    ctx.moveTo(x + side * 1.45, y - height * 0.08);
    ctx.bezierCurveTo(x - side * 0.25, y - height * 0.28, crest + side * 0.32, top + height * 0.42, crest + side, top + height * (0.04 + Math.abs(j) * 0.1));
    ctx.strokeStyle = j ? C.eye : C.foam;
    ctx.lineWidth = j ? 2.5 : Math.max(3, width * 0.1);
    ctx.stroke();
  }
  ctx.restore();
}

// 분출의 크기는 판정 반경과 별개다. 세 번째에만 중앙 물기둥과 옆 물기둥을 함께 올린다.
const GEYSER_PLUMES = [
  [[0, 0, 96, 19, -12]],
  [[-0.34, -0.14, 172, 34, -40], [0.36, 0.19, 136, 26, 38]],
  [[-0.62, -0.24, 230, 37, -110], [0, 0, 348, 61, 16], [0.61, 0.24, 244, 42, 108]],
];
function geyser(ctx, f, t, sq) {
  const last = f.hits.length - 1;
  f.hits.forEach(({ at, r }, i) => {
    const e = t - at, final = i === last;
    const linger = final ? f.life - at : 0.42;
    if (e < 0 || e >= linger) return;
    const rise = ease(e / (final ? 0.22 : 0.13));
    const fall = clamp((e - (final ? 0.34 : 0.13)) / (linger - (final ? 0.34 : 0.13)));
    const alpha = 1 - fall;
    const height = rise * (1 - fall ** 2);
    shock(ctx, f.x, f.y, r * 1.16, sq, e / (final ? 0.62 : 0.32));
    if (final) shock(ctx, f.x, f.y, r, sq, (e - 0.12) / 0.62, C.eye);
    ring(ctx, f.x, f.y, r, sq, C.foam, 0.84 * (1 - clamp(e / 0.25)), 0, 2);
    for (const [side, depth, h, w, bend] of GEYSER_PLUMES[i]) {
      const x = f.x + side * r, y = f.y + depth * r * sq, top = h * height;
      glow(ctx, x + bend * 0.4, y - top * 0.53, w * 1.4, top * 0.6, C.wave, alpha * rise * 0.58, 2);
      waterColumn(ctx, x, y, top, w * rise, bend * height, alpha);
      pfx(ctx, "lv_pf_geyser", 0.28 + e * 1.05, x, y, top / 182, { a: alpha * 0.82, rot: Math.atan2(bend, h) });
      pfx(ctx, "lv_pf_splash", 0.28 + e * 1.9, x, y + 5, w / 36, { a: alpha, fx: side > 0 });
      droplets(ctx, x + bend * height, y - top * 0.94, final ? 19 : 9, 140 + i * 60, 115 + i * 50,
        e, f.x + side * 15 + i * 7, linger);
    }
    if (final) {
      glow(ctx, f.x, f.y - 7, r * 0.72, r * sq * 0.42, C.foam, 0.75 * (1 - clamp(e / 0.24)));
      foamEdge(ctx, f.x, f.y, r * (0.73 + ease(e / linger) * 0.36), sq, f.y, t, alpha, 36);
    }
  });
}

// 굽은 마루의 단면을 뒤에서 앞으로 겹쳐 파도 폭과 말려 들어간 안쪽을 드러낸다.
function rollingWave(ctx, f, sq, d, height, t, alpha) {
  if (height < 1 || alpha < 0.02) return;
  const root = Math.min(d, f.len + 22 - height * 0.44);
  // 위아래를 향하면 단면이 좁아지므로 마루를 옆으로 이은 물벽이 앞에 보인다.
  waterFront(ctx, f, sq, root + height * 0.12, height * 0.9, t, alpha * Math.abs(f.ay) * 0.94);
  const profileAlpha = alpha * clamp(Math.abs(f.ax) * 2.2);
  if (profileAlpha < 0.03) return;
  const layers = [
    [-0.46, 0.54, 0.66], [-0.25, 0.82, 0.77], [0, 1, 0.94], [0.24, 0.78, 0.82], [0.46, 0.49, 0.72],
  ];
  if (f.ax < 0) layers.reverse();
  for (const [side, size, opacity] of layers) {
    const h = height * size * (0.97 + 0.045 * Math.sin(t * 16 + side * 12));
    const x = f.x + f.ax * root - f.ay * side * f.w, y = f.y + (f.ay * root + f.ax * side * f.w) * sq;
    const point = (along, up) => [x + f.ax * along * h, y + f.ay * along * h * sq - up * h];
    const [tx, ty] = point(0, 1);
    const water = ctx.createLinearGradient(tx, ty, x, y);
    water.addColorStop(0, "#78dfe7"); water.addColorStop(0.35, "#2e9fb4"); water.addColorStop(0.76, "#154f69");
    water.addColorStop(1, "rgba(12,47,68,0.35)");
    ctx.save();
    ctx.globalAlpha *= profileAlpha * opacity;
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(...point(-0.95, 0));
    ctx.bezierCurveTo(...point(-0.52, 0.02), ...point(-0.41, 0.76), ...point(-0.12, 0.96));
    ctx.bezierCurveTo(...point(0.18, 1.16), ...point(0.51, 0.96), ...point(0.43, 0.66));
    ctx.bezierCurveTo(...point(0.22, 0.87), ...point(0.04, 0.71), ...point(0.09, 0.47));
    ctx.quadraticCurveTo(...point(0.14, 0.17), ...point(0.43, 0));
    ctx.closePath();
    ctx.fillStyle = water; ctx.fill();

    const channels = nq(5);
    for (let j = 0; j < channels; j++) {
      const u = 0.22 + ((rnd(j, side * 13) + t * 1.65) % 1) * 0.6;
      const a = -0.06 - j / channels * 0.25;
      ctx.beginPath(); ctx.moveTo(...point(a, u));
      ctx.quadraticCurveTo(...point(a - 0.09, u * 0.76), ...point(a - 0.24, u * 0.58));
      ctx.strokeStyle = j % 2 ? C.wave : "rgba(136,231,231,0.63)";
      ctx.lineWidth = j % 2 ? 3 : 1.3; ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(...point(-0.56, 0.29));
    ctx.bezierCurveTo(...point(-0.36, 0.57), ...point(-0.34, 0.84), ...point(-0.12, 0.96));
    ctx.bezierCurveTo(...point(0.18, 1.16), ...point(0.51, 0.96), ...point(0.43, 0.66));
    ctx.strokeStyle = "rgba(149,236,237,0.68)"; ctx.lineWidth = 10 * size; ctx.stroke();
    ctx.strokeStyle = C.foam; ctx.lineWidth = 3.6 * size; ctx.stroke();
    ctx.setLineDash([11, 9, 3, 13]); ctx.lineDashOffset = -t * 94 + side * 65;
    ctx.strokeStyle = C.foam; ctx.lineWidth = 7 * size; ctx.stroke();
    ctx.restore();

    // 포말은 꼭대기에서 앞쪽으로 떨어진다. 각 층을 건너도 물방울의 흐름은 이어진다.
    const spray = nq(10);
    ctx.save();
    ctx.fillStyle = C.foam;
    for (let j = 0; j < spray; j++) {
      const u = (t * (1.35 + 0.7 * rnd(j, 21)) + rnd(j, 32 + side)) % 1;
      const [px, py] = point(0.35 + u * (0.31 + 0.18 * rnd(j, 36)), 0.78 + u * 0.38 - u * u * 0.76);
      const size = 1.8 + 2.9 * rnd(j, 53);
      ctx.globalAlpha = profileAlpha * opacity * (1 - u) * 0.84;
      ctx.fillRect(px, py, size, size);
    }
    ctx.restore();
  }
}

/* J — 마루가 가까운 구간부터 밀고 지나가며 타격이 지난 자리에 낙수와 포말이 남는다. */
function tide(ctx, f, t, sq) {
  const depth = f.len / f.hits.length, end = f.hits.at(-1);
  const next = f.hits.findIndex((at) => t < at);
  let front, height, alpha = 1;
  if (next >= 0) {
    const at = f.hits[next], prev = next ? f.hits[next - 1] : at - 0.34;
    const rise = clamp((t - prev) / (at - prev));
    front = depth * (next + rise);
    height = next ? 194 + 32 * (next - 1 + rise) : 194 * ease(rise);
    ctx.save();
    bandPath(ctx, f.x, f.y, f.ax, f.ay, depth * (next + 1), f.w, sq, depth * next);
    ctx.strokeStyle = C.eye; ctx.globalAlpha = 0.42; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
  } else {
    const breakUp = clamp((t - end) / 0.57);
    front = f.len; height = 258 * (1 - breakUp ** 1.45); alpha = 1 - breakUp;
  }
  for (const [i, at] of f.hits.entries()) {
    const e = t - at;
    if (e < 0 || e >= 0.76) continue;
    const d = depth * (i + 1), x = f.x + f.ax * d, y = f.y + f.ay * d * sq;
    const fade = 1 - e / 0.76;
    const spread = nq(4);
    for (let j = 0; j < spread; j++) {
      const side = (spread === 1 ? 0 : j / (spread - 1) - 0.5) * f.w * 0.88;
      const px = x - f.ay * side, py = y + f.ax * side * sq;
      pfx(ctx, "lv_pf_splash", 0.38 + e * 1.9 + j * 0.07, px, py + 2, 0.89 + i * 0.13, { a: fade * 0.94, fx: j % 2 === 1 });
      droplets(ctx, px, py - 30, 6 + i * 2, 260, 275 + i * 55, e, i * 9 + j + f.x, 0.65);
    }
    glow(ctx, x, y, f.w * 0.53, f.w * sq * 0.27, C.eye, fade * 0.35, 1, ang(f.ax, f.ay, sq));
  }
  rollingWave(ctx, f, sq, front, height, t, alpha);
}

/* ── R 고래의 도약 — 0.65 머리가 수면을 뚫는다 → 정점에서 옆모습 → 1.30~1.60 잠긴다 ── */
// 시간 → 자세 칸 · 수면 위로 나온 몫(0~1)
function breachPose(t) {
  if (t < 0.65) return null;
  if (t < 0.75) return [0, (t - 0.55) / 0.2];
  if (t < 0.95) return [1, 1];
  if (t < 1.1) return [2, 1];
  if (t < 1.3) return [3, 1];
  if (t < 1.45) return [4, 1 - (t - 1.3) / 0.3];
  return [5, 1 - (t - 1.45) / 0.15];
}
function breach(ctx, f, t, sq) {
  const r = f.r, H = 345 * LV_FX.whale;                              // 정점 높이 — 캐릭터 그림의 약 4배
  const e = t - f.hit;
  if (t < f.hit) {
    const u = clamp(t / f.hit);
    foamEdge(ctx, f.x, f.y, r * (1 - 0.72 * u), sq, f.y, -t * 2, Math.sin(u * Math.PI) * 0.9, 30);
    ring(ctx, f.x, f.y, r, sq, C.foam, ease(u) * 0.86, 0, 2);
  }
  // 0.50 — 가운데 수면이 볼록 · 꼭대기에 가는 흰 선
  if (t >= 0.45 && t < 0.67) {
    const b = clamp((t - 0.45) / 0.2);
    glow(ctx, f.x, f.y - 6 * b, r * 0.55, r * 0.3 * sq, C.foam, 0.45 * b);
    ring(ctx, f.x, f.y - 4 * b, r * 0.32 * b, sq, C.foam, 0.9, 0, 1.5);
  }
  // 높은 분출은 고래 몸 뒤로 보내고, 양옆 물보라만 앞에 남긴다.
  if (e >= 0) pfx(ctx, "lv_pf_geyser", e * 1.5 + 0.2, f.x - (f.dir || 1) * r * 0.25, f.y + 6, 1.32, { a: 0.6 });
  const pose = breachPose(t);
  if (pose) {
    const [i, out] = pose, k = H / ART["whale-breach"].h, dir = f.dir || 1;
    const sink = (1 - clamp(out)) * H * 0.6;
    // 수면선 아래는 그리지 않는다 — 몸과 수면이 만나는 선에서 가린다
    ctx.save(); ctx.beginPath(); ctx.rect(f.x - H * 1.5, f.y - H * 1.5, H * 3, H * 1.5 + 4); ctx.clip();
    glow(ctx, f.x, f.y - H * 0.5 + sink, H * 0.42, H * 0.62, C.wave, 0.55, 2);    // 몸 뒤 물빛(림라이트처럼 번진다)
    cell(ctx, "whale-breach", i, f.x, f.y + 4 + sink, k, { smooth: true, fx: dir < 0 });
    cell(ctx, "whale-breach", i, f.x, f.y + 4 + sink, k, { smooth: true, fx: dir < 0, op: "lighter", a: 0.18 });   // 젖은 몸의 반짝임
    // 몸을 타고 아래로 떨어지는 물줄기
    ctx.globalAlpha = 0.7; ctx.strokeStyle = C.foam; ctx.lineWidth = 2;
    for (let j = 0; j < Math.round(8 * DETAIL); j++) {
      const xx = f.x + (rnd(j, 3) - 0.5) * 120, y0 = f.y - H * (0.3 + rnd(j, 4) * 0.5) + sink, fall = ((t * 1.6 + rnd(j, 5)) % 1) * 90;
      ctx.beginPath(); ctx.moveTo(xx, y0 + fall); ctx.lineTo(xx, y0 + fall + 14); ctx.stroke();
    }
    ctx.restore();
    // 접촉선 거품
    ring(ctx, f.x, f.y + 2, 70 * (0.6 + 0.4 * out), sq, C.foam, 0.95 * out, 0, 3);
    glow(ctx, f.x, f.y, 100, 34, C.foam, 0.5 * out, 1);
  }
  // 0.65 — 두 갈래 물보라가 양옆으로 터진다(고래와 따로 그린 pixelfx)
  if (t >= f.hit - 0.02) {
    pfx(ctx, "lv_pf_splash", e * 1.1 + 0.3, f.x - r * 0.45, f.y + 8, 2.3);
    pfx(ctx, "lv_pf_splash", e * 1.1 + 0.32, f.x + r * 0.45, f.y + 8, 2.3, { fx: true });
    const fl = clamp(1 - e / 0.35);
    glow(ctx, f.x, f.y - 37, r * 1.36, r * 0.78, C.foam, 0.52 * fl);                 // 타격 순간 수면이 먼저 밝아진다
    glow(ctx, f.x, f.y, r * 1.4, r * sq * 1.1, C.wave, 0.6 * fl);
    shock(ctx, f.x, f.y, r * 1.24, sq, e / 0.55);
    shock(ctx, f.x, f.y, r, sq, (e - 0.1) / 0.65, C.wave);
    if (e >= 0 && e < 0.62) foamEdge(ctx, f.x, f.y, r * (0.6 + 0.43 * ease(e / 0.48)), sq, f.x, t, 1 - e / 0.62, 42);
    for (let j = -2; j <= 2; j++) glow(ctx, f.x + j * r * 0.35, f.y - H * 0.55, 34, H * 0.7, j % 2 ? C.wave : C.foam, 0.4 * fl * (1 - Math.abs(j) * 0.2), 2);   // 솟는 빛 기둥
    droplets(ctx, f.x, f.y - 40, 50, 330, 520, e, (f.x | 0) + 31, 1.1);
    // 원 밖까지 튀는 작은 물방울
    ctx.save(); ctx.fillStyle = C.foam;
    for (let j = 0; j < Math.round(28 * DETAIL); j++) {
      const q = rnd(j, 7) * TAU, v = 160 + rnd(j, 8) * 260, tt = e;
      const X = f.x + Math.cos(q) * v * tt, Y = f.y - 30 - (Math.abs(Math.sin(q)) * 380 * tt - 520 * tt * tt);
      if (tt > 0 && tt < 1 && Y < f.y + 20) { ctx.globalAlpha = 1 - tt; ctx.fillRect(X, Y, 3, 3); }
    }
    ctx.restore();
  }
}

const EYE = [-100, -40];   // 레비아탄 머리 시트의 눈 — 기준점(턱 끝)에서 시트 픽셀
/* ── Z 레비아탄의 현신 — 그림자 위로 푸른 눈 · 턱 → 0.45 닫힘 → 가라앉음 ── */
function avatar(ctx, f, t, sq) {
  const th = ang(f.ax, f.ay, sq), left = f.ax < 0;
  const i = t < 0.18 ? 0 : t < 0.3 ? 1 : t < 0.38 ? 2 : t < 0.45 ? 3 : t < 0.6 ? 4 : 5;
  const a = t < 0.18 ? 0.45 + 0.55 * (t / 0.18) : 1 - clamp((t - 0.6) / (f.life - 0.6));
  const T = ART["leviathan-head"], k = (f.len * 0.95 * LV_FX.head) / T.w;
  const tx = f.x + f.ax * f.len, ty = f.y + f.ay * f.len * sq - 12;
  // 머리 뒤에 깊은 물빛 · 림라이트
  glow(ctx, (f.x + tx) / 2, (f.y + ty) / 2, f.len * 0.6, f.w * sq * 0.9, C.wave, 0.35 * a, 1, th);
  cell(ctx, "leviathan-head", i, tx, ty, k, { smooth: true, rot: left ? th + Math.PI : th, fx: left, a });
  // 그림자에서 막 떠오를 때는 검게 덮는다
  if (t < 0.18) cell(ctx, "leviathan-head", i, tx, ty, k, { smooth: true, rot: left ? th + Math.PI : th, fx: left, a: 0.7 * (1 - t / 0.18), op: "multiply" });
  // 눈빛 — 0.18 에 켜지고 0.75 에 마지막으로 꺼진다(머리 그림 속 눈 자리)
  // 머리 그림 속 눈 자리(기준점에서) — 그림과 같이 돌린다(왼쪽이면 좌우를 뒤집고 반 바퀴 더 돈다 = 세로만 뒤집힌 꼴)
  const ex = EYE[0] * k, ey = EYE[1] * k * (left ? -1 : 1), c = Math.cos(th), s = Math.sin(th);
  const eX = tx + ex * c - ey * s, eY = ty + ex * s + ey * c;
  const eyeA = clamp((t - 0.12) / 0.08) * (1 - clamp((t - 0.62) / 0.13));
  glow(ctx, eX, eY, 34, 22, C.eye, 0.9 * eyeA);
  glow(ctx, eX, eY, 90, 50, C.eye, 0.3 * eyeA);
  // 0.35 — 열린 턱 사이로 물살이 빨려 든다
  if (t >= 0.3 && t < 0.47) {
    const u = clamp((t - 0.3) / 0.15);
    ctx.save(); ctx.lineCap = "round"; ctx.strokeStyle = C.foam;
    for (let j = 0; j < Math.round(10 * DETAIL); j++) {
      const q = (rnd(j, 11) - 0.5) * 2.4, d0 = 140 * (1 - u) + 30, x0 = tx + Math.cos(th + q) * d0, y0 = ty + Math.sin(th + q) * d0 * sq;
      ctx.globalAlpha = 0.7 * u; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + (tx - x0) * 0.3, y0 + (ty - y0) * 0.3); ctx.stroke();
    }
    ctx.restore();
    glow(ctx, tx, ty + 10, 60 * u + 20, 40 * u + 14, C.foam, 0.6 * u);
  }
  // 0.45 — 턱이 닫히고 양옆 물보라
  if (t >= f.hit) {
    const e = t - f.hit, px = -f.ay, py = f.ax;
    pfx(ctx, "lv_pf_splash", e * 1.4 + 0.28, tx + px * 40, ty + py * 40 * sq + 12, 1.5);
    pfx(ctx, "lv_pf_splash", e * 1.4 + 0.3, tx - px * 40, ty - py * 40 * sq + 12, 1.5, { fx: true });
    glow(ctx, tx, ty, 140, 90, C.foam, 0.7 * clamp(1 - e / 0.25));
    shock(ctx, tx, ty + 12, f.w * 1.3, sq, e / 0.35);
    const wash = clamp(e / 0.34);
    waterFront(ctx, { ...f, ax: -f.ax, ay: -f.ay, x: tx, y: ty + 12, w: f.w * (0.62 + wash * 0.38) },
      sq, f.len * 0.84 * wash, 77 * (1 - wash), t, 0.82 * (1 - wash));
    droplets(ctx, tx, ty - 10, 40, 300, 380, e, (f.x | 0) + 41);
  }
}
// 맞은 자리 물보라 — Z 기본 · 턱 끝(big) · 수면 잠행 착지(land)
function splash(ctx, f, t) {
  pfx(ctx, "lv_pf_splash", t * 1.3 + 0.25, f.x, f.y + 6, f.big ? 1.4 : f.land ? 0.8 : 0.95);
  shock(ctx, f.x, f.y, f.big ? 110 : 60, 0.55, t / 0.35);
  glow(ctx, f.x, f.y - 10, f.big ? 90 : 50, f.big ? 60 : 30, C.wave, 0.6 * (1 - t / f.life));
}

/* ── SHIFT 수면 잠행 — 검푸른 물길 · 잔물결이 따라온다(시전자 그림은 그대로 보인다) ── */
function dive(ctx, f, t, sq, h) {
  const u = clamp(t / f.dur), a = 1 - clamp((t - f.dur) / 0.2);
  const x = h && t < f.dur + 0.05 ? h.x : f.x + (f.x1 - f.x) * u, y = h && t < f.dur + 0.05 ? h.y : f.y + (f.y1 - f.y) * u;
  ctx.save(); ctx.lineCap = "round";
  for (const [lw, col, al] of [[18, "rgba(16,27,43,0.55)", 1], [8, "rgba(29,90,99,0.7)", 1], [2, C.foam, 0.8]]) {
    ctx.globalAlpha = a * al; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(x, y); ctx.stroke();
  }
  ctx.restore();
  ring(ctx, x, y, 26, sq, C.foam, a * 0.9, 0, 2);
  glow(ctx, x, y - 6, 70, 30, C.wave, 0.55 * a, 1, Math.atan2(f.y1 - f.y, f.x1 - f.x));
}

/* ── F 심해의 사냥 — 고래 등이 물길을 가르고 0.55 파도 → 상어 셋이 왼쪽 · 오른쪽 · 정면에서 ── */
function hunt(ctx, f, t, sq) {
  const th = ang(f.ax, f.ay, sq), left = f.ax < 0;
  // 고래 등 — 0.22~0.60 물길을 따라 전진
  const b = clamp((t - 0.18) / 0.42);
  if (b > 0 && b < 1) {
    const d = f.len * (0.1 + 0.85 * b), x = f.x + f.ax * d, y = f.y + f.ay * d * sq;
    const bi = b < 0.25 ? 4 : b < 0.55 ? 5 : b < 0.8 ? 6 : 7;
    glow(ctx, x, y - 20, 160, 60, C.wave, 0.5, 1, th);
    cell(ctx, "whale-parts", bi, x, y + 6, 0.95 * LV_FX.part, { smooth: true, rot: left ? th + Math.PI : th, fx: left, cy: ART["whale-parts"].backCy, a: Math.sin(Math.PI * b) * 1.2 });
  }
  // 먼저 넓은 물벽이 전진하고, 한 박자 뒤에 양쪽으로 부서진 수면이 따라간다.
  if (t >= f.wave - 0.27 && t < f.wave + 0.66) {
    const e = t - f.wave;
    const advance = clamp((e + 0.27) / 0.52), d = f.len * (0.12 + advance * 0.88);
    const fade = 1 - clamp(Math.max(0, e - 0.12) / 0.54);
    const x = f.x + f.ax * d, y = f.y + f.ay * d * sq;
    if (e >= 0) {
      const sides = nq(3);
      for (let i = 0; i < sides; i++) {
        const side = (i - (sides - 1) / 2) * f.w * 0.32;
        pfx(ctx, "lv_pf_splash", 0.34 + e * 1.75 + i * 0.08, x - f.ay * side, y + f.ax * side * sq, 1.3, { a: fade, fx: i % 2 === 1 });
      }
      const swell = 1 - clamp(e / 0.34);
      glow(ctx, f.x + f.ax * f.len / 2, f.y + f.ay * f.len / 2 * sq,
        f.len * 0.5, f.w * sq * 0.46, C.eye, swell * 0.48, 1, th);
      droplets(ctx, x, y - 25, 35, 285, 440, e, f.x, 0.58);
    }
    rollingWave(ctx, f, sq, d, (90 + 200 * ease(advance)) * fade, t, fade);
  }
  // 상어 셋 — 뛰어들기 직전 공격선이 물살로 드러나고(warn) 상어가 선을 따라 가로지른다
  const lines = huntLines(f.x, f.y, f.ax, f.ay, sq);
  f.sharks.forEach((s, i) => {
    const L = lines[i], w0 = s - f.warn;
    if (t < w0 || t > s + 0.35) return;
    const ex = L.x0 + L.bx * L.len, ey = L.y0 + L.by * L.len * sq;
    if (t < s + 0.10) {                                  // 상어가 들어오기 전 공격선의 실제 폭을 보인다
      const u = clamp((t - w0) / f.warn);
      ctx.save();
      bandPath(ctx, L.x0, L.y0, L.bx, L.by, L.len * u, f.lw, sq);
      ctx.globalAlpha = 0.19 * u; ctx.fillStyle = C.eye; ctx.fill();
      ctx.globalAlpha = 0.78; ctx.strokeStyle = C.foam; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4]); ctx.stroke();
      ctx.restore();
      glow(ctx, (L.x0 + ex) / 2, (L.y0 + ey) / 2, L.len * 0.5, f.lw * 0.35, C.wave, 0.4 * u, 1, Math.atan2(ey - L.y0, ex - L.x0));
    }
    const m = clamp((t - (s - 0.19)) / 0.38);              // 타격 순간 공격선 가운데를 지난다
    if (m > 0 && m < 1) {
      const x = L.x0 + (ex - L.x0) * m, y = L.y0 + (ey - L.y0) * m, hop = Math.sin(Math.PI * m) * (i === 2 ? 92 : 64);
      pfx(ctx, "lv_pf_splash", 0.3 + m * 0.7, x, y + 8, 1.25, { a: Math.sin(Math.PI * m) });
      shark(ctx, m < 0.45 ? 5 : m < 0.6 ? 3 : 6, x, y - hop, ex - L.x0, ey - L.y0, (i === 2 ? 0.96 : 0.74) * LV_FX.shark);
      glow(ctx, x, y - hop, 70, 40, C.rim, 0.35);
      if (Math.abs(t - s) < 0.12) { pfx(ctx, "lv_pf_splash", (t - s) * 1.5 + 0.3, x, y + 6, 1.1); glow(ctx, x, y, 90, 50, C.foam, 0.5); }
      if (t >= s) { shock(ctx, x, y, 100, sq, (t - s) / 0.3); droplets(ctx, x, y - 20, 22, 240, 300, t - s, i * 7 + 51); }
    }
  });
}

const KINDS = { sk_lv_pool: pool, sk_lv_slash: slash, sk_lv_chase: chase, sk_lv_bite: bite, sk_lv_sink: sink, sk_lv_tail: tail, sk_lv_siege: siege, sk_lv_slow: slowMark,
  sk_lv_call_pool: pool, sk_lv_call: callFx, sk_lv_breach: breach, sk_lv_avatar: avatar, sk_lv_splash: splash, sk_lv_dive: dive, sk_lv_hunt: hunt, sk_lv_geyser_pool: geyserGround, sk_lv_geyser: geyser, sk_lv_tide: tide };
// 같은 종류는 최근 몇 개만 그린다(rpgArt FX_LOD.cap) — 큰 물보라가 보스 예고선을 가리지 않게
export const LEVIATHAN_CAP = { sk_lv_pool: 6, sk_lv_slash: 4, sk_lv_chase: 3, sk_lv_bite: 6, sk_lv_sink: 3, sk_lv_tail: 2, sk_lv_siege: 2, sk_lv_slow: 8,
  sk_lv_call_pool: 2, sk_lv_call: 2, sk_lv_breach: 2, sk_lv_avatar: 2, sk_lv_splash: 8, sk_lv_dive: 2, sk_lv_hunt: 2, sk_lv_geyser_pool: 2, sk_lv_geyser: 2, sk_lv_tide: 2 };
// 땅에 깔리는 연출 — 사람 · 몹 아래에 그린다(skillArt GROUND_FX)
export const LEVIATHAN_GROUND = new Set(["sk_lv_pool", "sk_lv_call_pool", "sk_lv_geyser_pool", "sk_lv_slow"]);
const FOLLOW = new Set(["sk_lv_dive"]);

export function drawLeviathanFx(ctx, f, p, sq, g, time, quality = 1) {
  const fn = KINDS[f.kind]; if (!fn) return false;
  DETAIL = clamp(quality, .15, 1);
  warmLeviathan();
  const h = g && Number.isInteger(f.pi) ? g.heroes && g.heroes[f.pi] : null;
  ctx.save();
  try {
    const t = clamp(p) * f.life;
    if (f.centers) for (const center of f.centers) fn(ctx, { ...f, ...center }, t, sq);
    else fn(ctx, f, t, sq, FOLLOW.has(f.kind) && h && h.map === f.map ? h : null, g);
  } finally { ctx.restore(); }
  return true;
}

/* 스킬 아이콘 — 그림 시트의 한 부분을 잘라 보인다(CSS background). 아이콘 전용 시트는 아직 없다 */
const ICON = { fire: ["shark", 3], chase: ["shark", 4], tail: ["whale-parts", 1], siege: ["shark", 2], call: ["lv_pf_whirl", 3], breach: ["whale-breach", 2], avatar: ["leviathan-head", 3], dive: ["lv_pf_ripple", 2], hunt: ["shark", 5],
  geyser: ["lv_pf_geyser", 8], tide: ["lv_pf_wave", 12] };
export function leviathanIconStyle(s, size = 48) {
  const [name, i] = ICON[s] || ICON.fire, T = ART[name] || PFX[name], k = size / Math.max(T.w, T.h);
  return { width: size, height: size, backgroundImage: `url(${LEVIATHAN_SRC}${PFX[name] ? "px/" : ""}${name}.webp)`, backgroundSize: `${T.w * T.cols * k}px ${T.h * Math.ceil(T.n / T.cols) * k}px`,
    backgroundPosition: `${-(i % T.cols) * T.w * k}px ${-Math.floor(i / T.cols) * T.h * k + (size - T.h * k) / 2}px`, backgroundRepeat: "no-repeat", backgroundColor: "#0e2530", borderRadius: 4 };
}
