/* ── 히든 직업 Leviathan 007(레비아탄) 그리기(11월 30일, 연출서 기준) ─────────────
   전달받은 좌표와 크기로 그린다. 평타 1·2타는 원형 타격과 별도로 물살 연출 치수를 받는다.
   - 고래 · 상어 · 레비아탄 머리: Codex 로 뽑은 그림 시트(LEVIATHAN_ART).
   - 물보라 · 소용돌이 · 파도 · 잔물결: pixelfx(MIT) 물 이펙트 시트(LEVIATHAN_PFX).
   - 12월 2일 스킬마다 pixelfx 를 골라 입혔다(사용자 "스킬 바꿨어 이팩트 작업 부탁해"). 고른 표는 아래 LV_PICK.
   - 빛: 번개 대신 하이라이터처럼 부드럽게 번지는 빛(lv_pf_glow)을 lighter 로 더한다 — 수면 테두리 · 고래 림라이트 · 눈빛 · 타격 순간.
   수면과 해일의 물막은 곡선으로 그린다. 시트가 없을 때도 범위 선과 물막은 보인다. */
import { LEVIATHAN_COLORS as C, leviathanWaveWidth } from "./leviathanData.js";
import { LEVIATHAN_SRC, LEVIATHAN_ART as ART, LEVIATHAN_PFX as PFX, LEVIATHAN_WASH as WASH, LEVIATHAN_FILL as FILL } from "./leviathanPxData.js";


const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => 1 - (1 - clamp(u)) ** 3;
let DETAIL = 1;
let outerBloom = true;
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
function cell(ctx, name, i, x, y, k = 1, { a = 1, rot = 0, fx = false, fy = false, op = null, smooth = false, cy = null, sy = 1 } = {}) {
  const T = ART[name] || PFX[name], im = sheet(name);
  if (!im || a <= 0) return false;
  if (CAP && PFX[name]) k = Math.min(k, LV_FIT.maxK);   // pixelfx 한 개는 이 배 넘게 키우지 않는다(R 고래의 도약은 예전 그대로)
  const j = clamp(i | 0, 0, T.n - 1);
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  if (op) ctx.globalCompositeOperation = op;
  ctx.imageSmoothingEnabled = smooth;
  ctx.translate(x, y); if (rot) ctx.rotate(rot); if (fx || fy || sy !== 1) ctx.scale(fx ? -1 : 1, (fy ? -1 : 1) * sy);
  ctx.drawImage(im, (j % T.cols) * T.w, Math.floor(j / T.cols) * T.h, T.w, T.h, -T.cx * k, -(cy ?? T.cy) * k, T.w * k, T.h * k);
  ctx.restore();
  return true;
}
// pixelfx 시트 — 지난 시간 t 로 칸을 고른다(한 번짜리는 끝에서 사라진다). 정수 배는 아니어도 가장 가까운 이웃으로 키운다
const BIG = new Set(["lv_pf_splash", "lv_pf_geyser"]);
function pfx(ctx, name, t, x, y, k, o = {}) {
  const T = PFX[name]; if (t < 0) return;
  if (BIG.has(name) && !o.fit) k *= LV_FX.splash;   // fit — 유효 크기로 이미 맞춘 배율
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
/* 스킬마다 고른 pixelfx(12월 2일) — 보이는 값만, 판정과 상관없다.
   평타 1 · 2타 spin-slash(몸 둘레 물 고리) / 1 wave-crash / 2 사용자 시트(구체가 빨아들였다 터짐)
   3 water-jet(양쪽 턱의 수압 줄기) / 4 water-orb(소용돌이 위 수압 구체) / R rain-splash(떨어지는 물) / Z wave-crash
   Shift water-orb(잠수 중 물방울) + geyser(솟구침) / F wave-crash + rain-splash / H rain-splash / J water-jet(관통 수압포) */
export const LV_PICK = {
  spinHitFrame: 6,     // 고리가 다 닫힌 가장 밝은 칸을 타격 순간에 맞춘다(0 칸부터 누른 순간에 보인다)
  spinRingW: 115,      // 6 칸 고리의 가로 폭(시트 픽셀) — 고리 지름을 평타 원 지름에 맞춘다
  spinRingMx: 4.5,     // 6 칸 고리 가운데가 기준점에서 오른쪽으로 떨어진 거리(시트 픽셀)
  spinSweep: 0.12,     // 누른 순간부터 이 시간(초) 안에 0 → 6 칸을 휘감는다(본래 속도의 약 1.7배). 타격까지는 닫힌 고리를 유지
  spinHold: 0.6,       // 고리를 유지하는 동안 다음 칸으로 한 번 부풀었다 돌아오는 양(칸)
  spinAfter: 1.6,      // 타격 뒤 흩어지는 속도 — 본래 속도의 이 배
  crash: 1.1,          // wave-crash 시트가 부서지는 때(초) — 타격 순간에 맞춘다
  crashDx: 28,         // 부서지는 자리가 기준점에서 앞으로 떨어진 거리(시트 픽셀)
  coreR: 66,           // 사용자 시트에서 다 펼쳐진 고리 반지름(시트 픽셀) — 판정 반경에 맞춘다
  coreCharge: 0.68,    // 모으는 동안 구체 크기(터질 때 크기 대비)
  coreEnd: 37,         // 터짐은 고리가 다 펼쳐진 이 칸까지만 — 뒤 칸은 고리가 조각나 잘려 보인다(12월 2일 사용자)
  corePlay: 0.3,       // 터짐 칸을 다 보여 주는 시간(초), 남은 시간은 그 칸을 조금 키우며 흐린다
  orbK: 2.2,           // 4 · Shift 수압 구체 배율
  jetK: 2, jetLen: 118, // J 수압 줄기 배율 · 시트 줄기 길이(시트 픽셀)
  pillarR: 86,         // K 물기둥 시트의 수면 고리 반지름(시트 픽셀) — 판정 원 반경에 맞춘다
};
/* ── 판정 범위에 맞추기(12월 4일 사용자 "판정 범위와 시각 이펙트 크기를 정확히 동기화") ──
   pixelfx 한 개를 maxK 배 넘게 키우지 않는다. 원은 가운데 하나 + 판정 원 안을 채우는 여러 개(씨앗 자리 · 시간차),
   직선은 길이 · 폭 끝까지 구간을 이어 붙인다. 크기는 유효 크기(LEVIATHAN_FILL · ART fill)로 맞춰 바깥 그림의 외곽이 판정 선에 닿는다.
   F · Z · 3 의 큰 실루엣은 Codex 본체 시트(hunt-wall · avatar-crest · siege-jaws)가 맡고 pixelfx 는 둘레 물보라만 맡는다. */
export const LV_FIT = {
  maxK: 2.75,                    // pixelfx 한 개 최대 배율(도트가 뭉개지지 않는 선)
  outer: [0.6, 0.78],            // 바깥 무리가 놓이는 반경 비율 — 여기서 가장자리까지 남은 폭으로 키운다
  inner: [0.18, 0.4],            // 안쪽 무리 반경 비율
  spread: 0.24,                  // 무리의 시간차(초) — 씨앗으로 정해 프레임마다 같다
  min: 0.4,                      // 이보다 작게 줄어야 하는 자리는 그리지 않는다
};
let CAP = true;
// 유효 상자 — 폭 · 높이와 기준점에서 상자 가운데까지(시트 픽셀)
function vis(name) {
  const T = PFX[name] || ART[name], [x0, y0, x1, y1] = FILL[name] || T.fill || [0, 0, T.w, T.h];
  return { w: x1 - x0, h: y1 - y0, mx: (x0 + x1) / 2 - T.cx, my: (y0 + y1) / 2 - T.cy };
}
// (dx, dy) 땅 오프셋에서 판정 원(반경 r) 안에 남는 가로 반폭
const roomIn = (r, dx, dy) => Math.max(0, r * Math.sqrt(Math.max(0, 1 - (dy / r) ** 2)) - Math.abs(dx));
// 원 안 자리 n 개 — 앞 inner 개는 가운데 둘레, 나머지는 가장자리 쪽. 씨앗이 같으면 같은 자리
function circleSpots(r, n, seed, inner = Math.round(n / 3)) {
  const out = [], [o0, o1] = LV_FIT.outer, [i0, i1] = LV_FIT.inner;
  for (let i = 0; i < n; i++) {
    const outer = i >= inner, m = outer ? n - inner : inner;
    const th = ((outer ? i - inner : i) / Math.max(1, m)) * TAU + (rnd(seed, i) - 0.5) * 0.8 + (outer ? 0 : 0.7);
    const d = r * (outer ? o0 + (o1 - o0) * rnd(seed, i + 40) : i0 + (i1 - i0) * rnd(seed, i + 40));
    out.push({ dx: Math.cos(th) * d, dy: Math.sin(th) * d, i, outer, delay: rnd(seed, i + 80) * LV_FIT.spread });
  }
  return out.sort((a, b) => a.dy - b.dy);   // 뒤(위)부터
}
/* 원 안 한 자리에 시트 하나 — 외곽(유효 폭)이 판정 원을 넘지 않는 가장 큰 배율로. flat 은 바닥에 누운 시트(위아래도 원 안) */
function burstIn(ctx, name, x, y, r, sq, s, t, o = {}) {
  const V = vis(name), hw = roomIn(r, s.dx, s.dy);
  let k = Math.min(o.k ?? LV_FIT.maxK, (2 * hw) / V.w);
  if (o.flat) k = Math.min(k, (2 * roomIn(r, s.dy, s.dx) * sq) / V.h);
  if (k < LV_FIT.min) return;
  const sx = o.fx ? -1 : 1;
  pfx(ctx, name, t, x + s.dx - V.mx * k * sx, y + s.dy * sq - (o.flat ? V.my * k : 0), k, { ...o, fit: true });
}
/* 띠를 길이 cols × 폭 rows 칸으로 나눈 자리 — 칸 하나에 시트 하나. 배율은 칸의 화면 가로 폭에 유효 폭을 맞춘다 */
function bandSpots(f, sq, name, cols, rows, { from = 0, len = f.len, w = f.w, maxK = LV_FIT.maxK } = {}) {
  const V = vis(name), step = (len - from) / cols, out = [];
  const k = Math.min(maxK, (step * Math.abs(f.ax) + (w / rows) * Math.abs(f.ay)) / V.w), sx = f.ax < 0 ? -1 : 1;
  for (let j = 0; j < cols; j++) for (let r = 0; r < rows; r++) {
    const d = from + (j + 0.5) * step, s = ((r + 0.5) / rows - 0.5) * w;
    out.push({ x: f.x + f.ax * d - f.ay * s - V.mx * k * sx, y: f.y + (f.ay * d + f.ax * s) * sq, k, j, r, u: (j + 0.5) / cols, d });
  }
  return out.sort((a, b) => a.y - b.y);
}
// 길이를 채우는 칸 수 — 한 칸의 유효 폭이 maxK 배를 넘지 않게
const colsFor = (name, len, maxK = LV_FIT.maxK) => Math.max(1, Math.ceil(len / (vis(name).w * maxK)));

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
  if (outerBloom) { const B = LV_FX.bloom; ctx.globalAlpha = base * clamp(a * LV_FX.bloomA); ctx.drawImage(c, kind * S, 0, S, S, -rx * B, -ry * B, rx * B * 2, ry * B * 2); }
  ctx.restore();
}
// 어두운 물은 일반 합성, 흰 포말만 가산 합성한다. 부드러운 수면 음영은 한 번만 만든다.
let depthTile;
function depth(ctx, x, y, rx, ry, alpha) {
  if (alpha <= 0 || rx <= 0) return;
  if (!depthTile) {
    depthTile = document.createElement("canvas"); depthTile.width = depthTile.height = 96;
    const ink = depthTile.getContext("2d"), g = ink.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, C.shadow); g.addColorStop(0.51, C.deep); g.addColorStop(1, "rgba(18,57,66,0)");
    ink.fillStyle = g; ink.fillRect(0, 0, 96, 96);
  }
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.drawImage(depthTile, x - rx, y - ry, rx * 2, ry * 2); ctx.restore();
}

function whitecap(ctx, x, y, size, elapsed) {
  if (elapsed < 0 || elapsed >= 0.12) return;
  const u = elapsed / 0.12, r = size * (0.72 + 0.28 * ease(u));
  glow(ctx, x, y, r, r * 0.64, "#FFFFFF", (1 - u) ** 1.5);
  cell(ctx, "lv_pf_splash", 6 + u * 5, x, y, r / 62, { a: 1 - u, op: "lighter" });
}

// 작고 젖은 포말 조각. 같은 물방울이 중심으로 휘어들거나 수면 바깥으로 쪼개져 흩어진다.
function foamDrift(ctx, x, y, r, sq, u, alpha, inward) {
  const count = nq(15), travel = inward ? 1 - u * u : 0.22 + 0.78 * ease(u);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const th = i * 2.4 + travel * 1.36, d = r * travel * (0.73 + 0.24 * Math.sin(i * 8.1));
    const px = x + Math.cos(th) * d, py = y + Math.sin(th) * d * sq;
    const w = (2.8 + i % 3) * (inward ? 0.7 + u : 1 - 0.65 * u);
    ctx.globalAlpha = alpha * (0.67 + 0.3 * Math.sin(i + u * 2));
    ctx.fillStyle = i === 2 ? (inward ? C.warn : C.rim) : i % 3 ? C.foam : C.wave;
    ctx.fillRect(px, py, w * 1.45, w);
    if (!inward && u > 0.38 && i % 2 === 0) ctx.fillRect(px + Math.cos(th) * u * 12, py + Math.sin(th) * u * 7, w * 0.7, w * 0.6);
  }
  ctx.restore();
}

function compress(ctx, x, y, r, sq, elapsed) {
  if (elapsed < -0.2 || elapsed >= 0) return;
  const u = 1 + elapsed / 0.2, radius = r * (1 - 0.84 * u * u);
  depth(ctx, x, y, r, r * sq, 0.68 * ease(u));
  pfx(ctx, "lv_pf_whirl", 0.4 + u * 1.35, x, y, radius * 2 / PFX.lv_pf_whirl.w, { a: ease(u) * 0.85 });
  foamDrift(ctx, x, y, r, sq, u, ease(u), true);
  glow(ctx, x, y, radius * 0.55, radius * sq * 0.38, C.eye, u * 0.72);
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
/* 12월 2일 사용자 "어색한 도형같이 생긴 선들 다 빼줘" — 코드로 긋는 고리 · 테두리 · 금 · 소용돌이 팔 · 물결 선을 끈다.
   물 그림(pixelfx 시트) · 빛 번짐 · 물방울 · 물기둥과 파도 면은 그대로. true 로 되돌리면 선이 다시 보인다 */
export const LV_LINES = false;
function ring(ctx, x, y, r, sq, color, a, dash = 0, lw = 1) {
  if (!LV_LINES || a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.strokeStyle = color; ctx.lineWidth = lw; if (dash) ctx.setLineDash([dash, dash]);
  ctx.beginPath(); ctx.ellipse(Math.round(x) + 0.5, Math.round(y) + 0.5, r, r * sq, 0, 0, TAU); ctx.stroke(); ctx.restore();
}
// 수면 테두리 — 발광 원 대신 굵기가 다른 짧은 물결 · 거품 조각(연출서 "수면")
function foamEdge(ctx, x, y, r, sq, seed, t, a, n = 26) {
  if (!LV_LINES || a <= 0) return;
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
    // 넓은 원은 잔물결을 여러 장 깔면 고리가 겹쳐 조잡하다(12월 4일 사용자) — 한 장이 맞을 때만 깐다
    if (!CAP || k <= LV_FIT.maxK) pfx(ctx, "lv_pf_ripple", t, f.x, f.y + 2, k, { a: a * 0.85, op: "lighter" });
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
    ctx.fillStyle = "rgba(58,173,169,0.28)"; ctx.fill(); if (LV_LINES) { ctx.strokeStyle = C.wave; ctx.lineWidth = 1; ctx.stroke(); } ctx.restore();
    const tx = f.x + f.ax * (f.len - f.tip / 2), ty = f.y + f.ay * (f.len - f.tip / 2) * sq;
    glow(ctx, tx, ty, f.tip * 0.9, f.w * sq * 0.7, C.wave, a * (0.25 + 0.5 * clamp((t - 0.3) / 0.15)) * (t < 0.5 ? 1 : 0.3), 0, ang(f.ax, f.ay, sq));
  }
  if (!LV_LINES) return;
  ctx.save(); ctx.globalAlpha = a * 0.8; bandPath(ctx, f.x, f.y, f.ax, f.ay, len, f.w, sq);
  ctx.strokeStyle = f.shade ? "rgba(114,229,239,0.55)" : C.wave; ctx.setLineDash([4, 3]); ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
}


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
  if (LV_LINES) { ctx.strokeStyle = C.foam; ctx.lineWidth = 3; ctx.stroke(); }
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
  const arms = LV_LINES ? nq(6) : 0;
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
  for (let j = -1; j <= 1 && LV_LINES; j++) {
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

function geyser(ctx, f, t) {
  const fin = f.hits.at(-1), last = f.hits.length - 1, end = fin.at;
  // 바닥 — 다음 분출 원을 채우는 큰 소용돌이가 물을 빨아들이며 커진다. 마지막 분출 뒤 흩어진다
  const ni = f.hits.findIndex(({ at }) => t < at), nx = ni < 0 ? last : ni, prev = nx ? f.hits[nx - 1] : { at: 0, r: fin.r * 0.2 };
  const r = prev.r + (f.hits[nx].r - prev.r) * ease(clamp((t - prev.at) / Math.max(0.01, f.hits[nx].at - prev.at) * 2.2));
  flow(ctx, f.x, f.y, r, t * 1.6, ease(t / 0.2) * (1 - clamp((t - end) / 0.6)) * 0.9);
  // 분출마다 — 그 원만 한 물기둥(핵)과 발밑 물보라(충격)
  f.hits.forEach(({ at, r }, i) => {
    const e = t - at, final = i === last, linger = final ? f.life - at : 0.5;
    if (e < 0 || e >= linger) return;
    const a = 1 - clamp((e - linger * 0.6) / (linger * 0.4));
    glow(ctx, f.x, f.y - r * 0.4, r * 0.5, r * 0.6, C.wave, 0.5 * a * (1 - clamp(e / 0.5)), 2);
    pfx(ctx, "lv_pf_geyser", 0.28 + e * (final ? 0.9 : 1.6), f.x, f.y, fitH("lv_pf_geyser", r * 1.1), { a, fit: true });
    pfx(ctx, "lv_pf_splash", 0.25 + e * 1.8, f.x, f.y + 4, fitW("lv_pf_splash", r * 1.4), { a, fit: true });
    whitecap(ctx, f.x, f.y, 42 + 27 * i, e);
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

    const channels = LV_LINES ? nq(5) : 0;
    for (let j = 0; j < channels; j++) {
      const u = 0.22 + ((rnd(j, side * 13) + t * 1.65) % 1) * 0.6;
      const a = -0.06 - j / channels * 0.25;
      ctx.beginPath(); ctx.moveTo(...point(a, u));
      ctx.quadraticCurveTo(...point(a - 0.09, u * 0.76), ...point(a - 0.24, u * 0.58));
      ctx.strokeStyle = j % 2 ? C.wave : "rgba(136,231,231,0.63)";
      ctx.lineWidth = j % 2 ? 3 : 1.3; ctx.stroke();
    }
    if (LV_LINES) {
    ctx.beginPath();
    ctx.moveTo(...point(-0.56, 0.29));
    ctx.bezierCurveTo(...point(-0.36, 0.57), ...point(-0.34, 0.84), ...point(-0.12, 0.96));
    ctx.bezierCurveTo(...point(0.18, 1.16), ...point(0.51, 0.96), ...point(0.43, 0.66));
    ctx.strokeStyle = "rgba(149,236,237,0.68)"; ctx.lineWidth = 10 * size; ctx.stroke();
    ctx.strokeStyle = C.foam; ctx.lineWidth = 3.6 * size; ctx.stroke();
    ctx.setLineDash([11, 9, 3, 13]); ctx.lineDashOffset = -t * 94 + side * 65;
    ctx.strokeStyle = C.foam; ctx.lineWidth = 7 * size; ctx.stroke();
    }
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

/* Z — 물마루 폭이 하나로 이어진 바닥 범위를 따라 달라진다. */
function tide(ctx, f, t, sq) {
  const hits = f.hits.map(({ at }) => at), from = f.profile[0].d;
  const depth = (f.len - from) / hits.length, end = hits.at(-1);
  const scale = 0.73;
  const next = hits.findIndex((at) => t < at);
  let front, height, alpha = 1;
  if (next >= 0) {
    const at = hits[next], prev = next ? hits[next - 1] : at - 0.34;
    const rise = clamp((t - prev) / (at - prev));
    front = from + depth * (next + rise);
    height = next ? 194 + 32 * (next - 1 + rise) : 194 * ease(rise);
  } else {
    const breakUp = clamp((t - end) / 0.57);
    front = f.len; height = 258 * (1 - breakUp ** 1.45); alpha = 1 - breakUp;
  }
  for (const [i, at] of hits.entries()) {
    const e = t - at;
    if (e < 0 || e >= 0.76) continue;
    const d = from + depth * (i + 1), x = f.x + f.ax * d, y = f.y + f.ay * d * sq;
    const w = leviathanWaveWidth(f.profile, d);
    whitecap(ctx, x, y, w * 0.12, e);
    const fade = 1 - e / 0.76;
    const spread = nq(5);
    for (let j = 0; j < spread; j++) {
      const side = (spread === 1 ? 0 : j / (spread - 1) - 0.5) * w * 0.88;
      const px = x - f.ay * side, py = y + f.ax * side * sq;
      pfx(ctx, "lv_pf_splash", 0.38 + e * 1.9 + j * 0.07, px, py + 2, (0.89 + i * 0.13) * scale, { a: fade * 0.94, fx: j % 2 === 1 });
      droplets(ctx, px, py - 30, 6 + i * 2, 260, 275 + i * 55, e, i * 9 + j + f.x, 0.65);
    }
    glow(ctx, x, y, w * 0.53, w * sq * 0.27, C.eye, fade * 0.35, 1, ang(f.ax, f.ay, sq));
  }
  for (const [i, at] of hits.entries()) {
    const d = from + depth * (i + 0.85), w = leviathanWaveWidth(f.profile, d);
    crashAlong(ctx, { ...f, w }, sq, [d / f.len], t - at, 2.3 * scale, clamp((f.life - t) / 0.5), 5);
  }
  // 본체 — 지금 구간(앞쪽 끝 front) 폭을 세 줄의 말린 마루(avatar-crest, 12월 4일)가 채운다. 없으면 예전 곡선 파도
  const cf = next < 0 ? 3 : next > 0 && t - hits[next - 1] < 0.22 ? 2 : next === 0 && height < 120 ? 0 : 1;
  const sec = { ...f, x: f.x + f.ax * (front - depth), y: f.y + f.ay * (front - depth) * sq, len: depth, w: leviathanWaveWidth(f.profile, front - depth / 2) };
  if (!bodyBand(ctx, sec, sq, "avatar-crest", cf, alpha * ease((t - hits[0] + 0.34) / 0.2), { rows: 3 }))
    rollingWave(ctx, { ...f, w: leviathanWaveWidth(f.profile, front) }, sq, front, height * scale, t, alpha);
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
    for (let j = 0; j < (LV_LINES ? Math.round(8 * DETAIL) : 0); j++) {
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
    // 솟았던 물이 원 안으로 떨어진다(rain-splash)
    if (e > 0.35) pfx(ctx, "lv_pf_rain", e - 0.35, f.x, f.y, (r * 2) / PFX.lv_pf_rain.w, { a: clamp((e - 0.35) / 0.2) * clamp((f.life - t) / 0.4), op: "lighter" });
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

// 해일의 판정 윤곽을 따라가되 표시의 모서리만 둥글린다.
function tideWarnPath(ctx, f, sq) {
  const corners = [
    ...f.profile.map(({ d, w }) => [d, -w / 2]),
    ...f.profile.slice().reverse().map(({ d, w }) => [d, w / 2]),
  ];
  const point = ([d, side]) => [f.x + f.ax * d - f.ay * side, f.y + (f.ay * d + f.ax * side) * sq];
  const inset = ([d, side], [nextD, nextSide]) => {
    const dx = nextD - d, dy = nextSide - side;
    // 벽에 막혀 짧아진 변에서도 이웃한 모서리의 곡선과 겹치지 않게 한다.
    const ratio = Math.min(0.5, 80 / Math.hypot(dx, dy));
    return point([d + dx * ratio, side + dy * ratio]);
  };

  ctx.beginPath();
  ctx.moveTo(...inset(corners.at(-1), corners[0]));
  for (const [i, corner] of corners.entries()) {
    ctx.lineTo(...inset(corner, corners.at(i - 1)));
    ctx.quadraticCurveTo(...point(corner), ...inset(corner, corners[(i + 1) % corners.length]));
  }
  ctx.closePath();
}

// 바닥 연출은 스킬에 실려 온 범위를 그린다.
function warn(ctx, f, t, sq) {
  const charge = clamp(t / f.hit), fade = clamp((f.life - t) / 0.45);
  if (f.skill === "hunt") {
    for (const { at } of f.hits) {
      const age = t - at;
      if (age < -0.16 || age > 0.22) continue;
      ctx.save(); ctx.resetTransform();
      ctx.fillStyle = C.shadow; ctx.globalAlpha = 0.39 * (age < 0 ? ease(1 + age / 0.16) : 1 - ease(age / 0.22));
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore();
    }
  }
  if (f.skill === "geyser") return geyserGround(ctx, f, t, sq);
  if (f.profile) {
    tideWarnPath(ctx, f, sq);
  } else if (f.r) {
    pool(ctx, f, t, sq);
    ring(ctx, f.x, f.y, f.r, sq, C.rim, (0.2 + 0.6 * charge) * fade, 9, 2);
    return;
  } else if (!LV_LINES) {
    // 직선 전조의 양끝과 옆면이 심해 음영 속으로 스며든다.
    ctx.translate(f.x, f.y); ctx.scale(1, sq); ctx.rotate(Math.atan2(f.ay, f.ax));
    depth(ctx, f.len / 2, 0, f.len / 2, f.w / 2, fade * 0.88);
    if (t < f.hit) glow(ctx, f.len * charge * 0.85, 0, Math.min(f.len * 0.18, 72), f.w * 0.12, C.warn, 0.09 * charge, 1);
    return;
  } else bandPath(ctx, f.x, f.y, f.ax, f.ay, f.len, f.w, sq);
  ctx.globalAlpha = fade * 0.48; ctx.fillStyle = C.deep; ctx.fill();
  if (LV_LINES) { ctx.globalAlpha = fade * (0.28 + charge * 0.58); ctx.lineWidth = 2;
    ctx.strokeStyle = t < f.hit ? C.rim : C.wave; ctx.stroke(); }
}

// 평타 1·2타를 좌우로 휘도는 물살로 그린다.
// 누른 순간 바로 물살이 감기 시작해 spinSweep 초 안에 닫힌 고리(6 칸)가 되고, 타격까지 그 고리를 살짝 부풀리며 유지한다.
// 타격 순간부터 본래 속도의 spinAfter 배로 흩어진다(12월 4일 사용자 "평타 누르면 바로 이펙트 뜨게"). 판정 · 타격 시각 그대로.
function fracture(ctx, f, t, sq) {
  const e = t - f.hit, fade = clamp((f.life - t) / (f.life - f.hit)) * clamp(t / 0.03);
  const { spinHitFrame: H, spinRingW, spinRingMx, spinSweep, spinHold, spinAfter } = LV_PICK, fps = PFX.lv_pf_spin.fps;
  const sw = Math.min(spinSweep, f.hit);
  const spin = e >= 0 ? H + e * fps * spinAfter : t < sw ? H * t / sw : H + spinHold * Math.sin(Math.PI * (t - sw) / (f.hit - sw));
  const frame = Math.floor(spin), blend = spin - frame;
  const side = f.combo ? -1 : 1, a = Math.atan2(f.ay, f.ax);
  const half = f.arc * Math.PI / 360, sweep = ease(t / sw);
  const tip = side * half * (2 * sweep - 1);
  // 두 칸의 밝기 합을 유지하며 이어 그려 칸이 바뀔 때 튀지 않는다. 고리 지름을 평타 원 지름에 맞추고 몸 가운데에 둔다.
  const k = Math.min(LV_FIT.maxK, (f.len * 2) / spinRingW), sx = f.x - spinRingMx * k * side;
  cell(ctx, "lv_pf_spin", frame, sx, f.y + 8, k, { a: fade * (1 - blend), fx: side < 0, op: "lighter" });
  if (blend > 0) cell(ctx, "lv_pf_spin", frame + 1, sx, f.y + 8, k, { a: fade * blend, fx: side < 0, op: "lighter" });
  const x = f.x + Math.cos(a + tip) * f.len, y = f.y + Math.sin(a + tip) * f.len * sq;
  droplets(ctx, x, y, 12, 155 * spinAfter, 195 * spinAfter, e * spinAfter, f.y);
}

// wave-crash 시트를 띠를 따라 놓는다 — 부서지는 칸이 e = 0(타격)에 오도록. at 은 길이 비율
function crashAlong(ctx, f, sq, at, e, k, a = 1, spread = 0) {
  const dir = f.ax < 0 ? -1 : 1, n = spread ? nq(spread) : 1;
  for (const u of at) for (let j = 0; j < n; j++) {
    const side = n === 1 ? 0 : (j / (n - 1) - 0.5) * f.w * 0.8;
    const x = f.x + f.ax * f.len * u - f.ay * side, y = f.y + (f.ay * f.len * u + f.ax * side) * sq;
    pfx(ctx, "lv_pf_wave", e * 1.4 + LV_PICK.crash + j * 0.06, x - dir * LV_PICK.crashDx * k, y + 4, k, { a, fx: dir < 0 });
  }
}
// wave-crash 를 띠 칸마다 이어 붙인다 — 앞쪽 칸일수록 늦게 부서져 물살이 끝까지 밀려간다(12월 4일)
function crashBand(ctx, f, sq, e, cols, rows, a = 1, travel = 0.15) {
  for (const s of bandSpots(f, sq, "lv_pf_wave", cols, rows))
    pfx(ctx, "lv_pf_wave", (e - s.u * travel) * 1.4 + LV_PICK.crash + s.r * 0.06, s.x, s.y + 4, s.k, { a, fx: f.ax < 0 });
}
/* Codex 본체 시트를 띠에 맞춰 그린다 — 유효 폭이 칸의 화면 가로 폭(길이/cols × |ax| + 폭/rows × |ay|)에 닿게, rows 줄을 폭 방향으로 겹친다.
   at · span 은 길이 비율(본체가 차지하는 구간). 시트가 없으면 false */
function bodyBand(ctx, f, sq, name, frame, a, { rows = 1, at = 0, span = 1, cols = 1 + Math.round(2 * Math.abs(f.ay)) } = {}) {
  if (!sheet(name) || a <= 0) return false;
  const g = { ...f, x: f.x + f.ax * f.len * at, y: f.y + f.ay * f.len * at * sq };
  // 위아래로 놓인 띠는 옆모습 하나로 길이를 못 채워 길이 방향으로도 나눈다(cols)
  for (const s of bandSpots(g, sq, name, cols, rows, { len: f.len * span, maxK: Infinity }))
    cell(ctx, name, frame, s.x, s.y, s.k, { smooth: true, fx: f.ax < 0, a: a * (rows > 1 && s.r < rows - 1 ? 0.8 : 1) });
  return true;
}
/* 원형 스킬(2 · 4 · H) — 12월 4일 사용자 "pixelfx 여러 효과를 조합해 잘 어우러지게". 작은 무리 대신 역할이 다른 몇 장만 겹친다:
   바닥 흐름(큰 소용돌이 lv_pf_mael, 판정 원 지름에 맞춤) · 가운데 핵(구체 · 물기둥) · 순간 충격(물보라 · ground-slam). 한 장 배율은 LV_FIT.maxK 안 */
const fitW = (name, w) => w / vis(name).w;          // 그림 상자 폭이 w 가 되는 배율
const fitH = (name, h) => h / vis(name).h;
function flow(ctx, x, y, r, t, a) {                    // 판정 원을 채우는 바닥 소용돌이(납작함은 시트에 들어 있다)
  const V = vis("lv_pf_mael"), k = fitW("lv_pf_mael", r * 2);
  pfx(ctx, "lv_pf_mael", t, x - V.mx * k, y - V.my * k, k, { a });
}
function tailSlam(ctx, f, t, sq) {
  const e = t - f.hit, u = clamp(t / f.hit);
  const x = f.x + f.ax * f.len * 0.56, y = f.y + f.ay * f.len * sq * 0.56;
  cell(ctx, "whale-parts", e < -0.2 ? 0 : e < 0 ? 1 : 2, x, y - 92 * Math.sin(u * Math.PI),
    1.2, { smooth: true, fx: f.ax < 0, a: clamp((f.life - t) / 0.45) });
  if (e > -0.45) crashBand(ctx, f, sq, e, Math.max(2, colsFor("lv_pf_wave", f.len)), DETAIL > 0.5 ? 2 : 1, clamp((f.life - t) / 0.45));
  if (e >= 0) {
    waterFront(ctx, f, sq, f.len * ease(e / 0.26), 84 * (1 - clamp(e / 0.5)), t, 0.9);
    whitecap(ctx, x, y, 68, e);
    const drift = Math.min(f.len * 0.38, e * 310);
    const px = x + f.ax * drift, py = y + f.ay * drift * sq;
    pfx(ctx, "lv_pf_jet", e + 0.18, x, y, drift / LV_PICK.jetLen, { rot: ang(f.ax, f.ay, sq), a: clamp(1 - e / 0.55) });
    droplets(ctx, px, py, 20, 155, 310, e, f.x);
  }
}

// 해저의 갈라진 틈 사이로 눈빛 색의 수압이 비친다.
function fault(ctx, f, t, sq) {
  const first = f.hits[0].at, last = f.hits[1].at;
  const u = ease(t / last), fade = clamp((f.life - t) / 0.45);
  ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1, sq); ctx.globalAlpha = fade;
  const n = LV_LINES ? nq(8) : 0;
  for (let i = 0; i < n; i++) {
    ctx.save(); ctx.rotate(TAU * i / n + 0.2);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(f.r * 0.32 * u, -14);
    ctx.lineTo(f.r * 0.61 * u, 17); ctx.lineTo(f.r * u, -6);
    ctx.lineWidth = 11; ctx.strokeStyle = C.shadow; ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = C.eye; ctx.stroke(); ctx.restore();
  }
  ctx.restore();
  // 사용자 시트 — 모으는 동안 떠 있는 구체가 빨아들이다가 붕괴 순간 한 점으로 꺼지고 바닥에서 터진다
  // 바닥 — 큰 소용돌이가 원을 채우고 붕괴 쪽으로 조여 들다 무너지는 순간 사라진다
  const b0 = t - last;
  flow(ctx, f.x, f.y, f.r * (1 - 0.12 * ease(clamp((t - first) / (last - first)))), t * 1.4, ease(t / 0.2) * (b0 < 0 ? 0.85 : 1 - clamp(b0 / 0.25)));
  const T = PFX.lv_pf_core, P = LV_PICK, burst = t >= last, ck = f.r / P.coreR;
  if (burst) {
    const b = t - last, u = clamp(b / P.corePlay), rest = clamp((b - P.corePlay) / Math.max(0.01, f.life - last - P.corePlay));
    const i = T.burst + u * (P.coreEnd - T.burst);
    cell(ctx, "lv_pf_core", Math.min(i, P.coreEnd), f.x, f.y, ck * (1 + 0.04 * rest), { a: 1 - rest, sy: sq });   // 바닥 원과 같은 납작함 — 고리가 판정 원을 넘어 화면 밖으로 잘리지 않게
  } else cell(ctx, "lv_pf_core", (t / last) * T.burst, f.x, f.y - 40, ck * P.coreCharge, { a: fade });
  ring(ctx, f.x, f.y, f.r * (1 - ease((t - first) / (last - first))), sq, C.eye, fade, 0, 5);
  shock(ctx, f.x, f.y, f.r, sq, (t - last) / 0.6);
  whitecap(ctx, f.x, f.y, 52, t - first);
  whitecap(ctx, f.x, f.y, 96, t - last);
  droplets(ctx, f.x, f.y, 24, 310, 420, t - last, f.x);
  // 무너지는 순간 — 원 끝까지 퍼지는 충격(ground-slam)과 가운데 물기둥
  if (b0 >= 0) {
    pfx(ctx, "lv_pf_slam", b0, f.x, f.y, fitW("lv_pf_slam", f.r * 2), { a: fade, fit: true });
    pfx(ctx, "lv_pf_geyser", 0.28 + b0 * 1.2, f.x, f.y, fitH("lv_pf_geyser", f.r * 0.9), { a: fade, fit: true });
  }
}

function jaw(ctx, f, t, sq) {
  const u = clamp(t / f.hit), e = t - f.hit, fade = clamp((f.life - t) / 0.4);
  const x = f.x + f.ax * f.len, y = f.y + f.ay * f.len * sq;
  // 본체 — 긴 턱(siege-jaws)이 판정 띠 길이만큼 솟았다 닫힌다(12월 4일). 없으면 예전 머리 그림
  const jf = e >= 0.32 ? 3 : e >= 0 ? 2 : u < 0.45 ? 0 : 1;
  if (!bodyBand(ctx, f, sq, "siege-jaws", jf, fade * ease(t / 0.22))) {
    const frame = e >= 0 ? 4 : Math.min(3, Math.floor(u * 4));
    cell(ctx, "leviathan-head", frame, x, y - 12, f.len / ART["leviathan-head"].w,
      { rot: ang(f.ax, f.ay, sq) + (f.ax < 0 ? Math.PI : 0), fx: f.ax < 0, smooth: true, a: fade * ease(t / 0.22) });
  }
  glow(ctx, x - f.ax * f.len * 0.32, y - 48, 40, 16, C.eye, u * fade);
  const cx = f.x + f.ax * f.len * 0.5, cy = f.y + f.ay * f.len * sq * 0.5;
  // 서로 맞은편에서 접근해 같은 지점을 가위처럼 교차한 뒤 부서진다.
  if (e >= -0.22 && e < 0.36) {
    const squeeze = ease((e + 0.22) / 0.22), push = ease(e / 0.18);
    for (const sign of [-1, 1]) {
      const side = f.w * sign * (0.78 - 0.42 * squeeze);
      const dx = f.ax * f.len * 0.20 + f.ay * side, dy = (f.ay * f.len * 0.20 - f.ax * side) * sq;
      const length = Math.hypot(dx, dy), lift = 12 + push * 26;
      pfx(ctx, "lv_pf_jet", t + sign * 0.12, cx - dx, cy - dy, length / LV_PICK.jetLen * (0.45 + 0.55 * squeeze + 0.7 * push),
        { rot: Math.atan2(dy - lift, dx), a: (0.4 + 0.6 * squeeze) * (1 - clamp(e / 0.36)) });
    }
  }
  if (e >= 0) {
    for (const s of bandSpots(f, sq, "lv_pf_splash", Math.max(3, colsFor("lv_pf_splash", f.len)), 1))   // 닫힌 턱 길이 끝까지 물보라(12월 4일)
      pfx(ctx, "lv_pf_splash", (e - s.u * 0.08) * 1.7 + 0.3, s.x, s.y, s.k, { a: fade, fx: s.j % 2 === 1, fit: true });
    whitecap(ctx, cx, cy - 12, 78, e);
    droplets(ctx, cx, cy, 16, 180, 275, e, f.x);
  }
}

function columnLanding(ctx, f, t, sq) {
  const e = t - f.hit, u = ease(t / f.hit);
  const x = f.fromX + (f.x - f.fromX) * u, y = f.fromY + (f.y - f.fromY) * u;
  if (e < 0) {
    ring(ctx, x, y, 36, sq, C.eye, 0.8);
    pfx(ctx, "lv_pf_whirl", t * 2, x, y, 0.75, { a: 0.8 });
    pfx(ctx, "lv_pf_orb", t, x, y + 4, LV_PICK.orbK * 0.7, { a: 0.9 * ease(t / 0.15) });   // 잠긴 몸을 감싼 물방울
    return;
  }
  pfx(ctx, "lv_pf_geyser", e * 1.5 + 0.2, f.x, f.y + 6, 1.25, { a: 0.75 });
  for (const s of [-1, 1]) pfx(ctx, "lv_pf_splash", e * 1.6 + 0.3, f.x + s * f.r * 0.4, f.y + 6, 1.6, { a: 1 - clamp(e / (f.life - f.hit)), fx: s > 0 });
  whitecap(ctx, f.x, f.y, 56, e);
  const plume = Math.sin(Math.PI * clamp(e / (f.life - f.hit)));
  waterColumn(ctx, f.x, f.y, 230 * plume, 53 * plume, -16, plume);
  shock(ctx, f.x, f.y, f.r, sq, e / 0.58);
  droplets(ctx, f.x, f.y, 20, 205, 380, e, f.y);
  for (const s of circleSpots(f.r, nq(6), (f.x + f.y) | 0, 1)) burstIn(ctx, "lv_pf_splash", f.x, f.y, f.r, sq, s, (e - s.delay * 0.6) * 1.7 + 0.3, { a: 1 - clamp(e / (f.life - f.hit)), fx: s.dx > 0 });   // 판정 원 끝까지(12월 4일)
}

function beam(ctx, f, t, sq) {
  const e = t - f.hit, power = e < 0 ? 0.12 * ease(t / f.hit) : clamp(1 - e / (f.life - f.hit));
  const tx = f.x + f.ax * f.len, ty = f.y + f.ay * f.len * sq;
  ctx.save(); bandPath(ctx, f.x, f.y, f.ax, f.ay, f.len, f.w, sq); ctx.clip();
  for (const [k, col] of LV_LINES ? [[1, C.whale], [0.64, C.wave], [0.27, C.eye], [0.09, C.foam]] : []) {
    ctx.globalAlpha = power; ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(1, f.w * k * power);
    ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(tx, ty); ctx.stroke();
  }
  // 수압 줄기(water-jet)를 판정 띠 안에 이어 붙인다 — 예고 동안은 입구에 가는 줄기 하나만
  // 줄기 칸 수는 유효 길이로 정해 마지막 줄기 끝이 판정 길이 끝에 닿는다(12월 4일)
  const A = ang(f.ax, f.ay, sq), k = LV_PICK.jetK, [jx0, , jx1] = FILL.lv_pf_jet, jcx = PFX.lv_pf_jet.cx;
  const n = Math.ceil(f.len / ((jx1 - jx0) * k * 0.9)), seg = n > 1 ? (f.len - (jx1 - jx0) * k) / (n - 1) : 0;
  if (e >= 0) {
    const rows = DETAIL > 0.5 ? [0, -0.27, 0.27] : [0];
    for (const [r, side] of rows.entries()) for (let j = 0; j < n; j++) {
      const s = side * f.w, kk = r ? k * 0.7 : k, d = j * seg + (jcx - jx0) * kk;
      pfx(ctx, "lv_pf_jet", t + j * 0.13 + r * 0.3, f.x + f.ax * d - f.ay * s, f.y + (f.ay * d + f.ax * s) * sq - 12, kk, { rot: A, a: power * (r ? 0.6 : 1) });
    }
  }
  ctx.restore();
  const muzzle = Math.min(44, f.len * 0.22);
  compress(ctx, f.x + f.ax * muzzle, f.y + f.ay * muzzle * sq - 12, f.w * 0.65, sq, e);
  if (e >= 0) {
    whitecap(ctx, f.x + f.ax * muzzle, f.y + f.ay * muzzle * sq - 12, 44, e);
    whitecap(ctx, tx, ty, 64, e);
    glow(ctx, (f.x + tx) / 2, (f.y + ty) / 2, f.len / 2, f.w * 0.38, C.eye, power, 1, ang(f.ax, f.ay, sq));
    droplets(ctx, tx, ty, 18, 245, 330, e, f.y);
  }
}

// 본체와 이어지는 목 절단면만 부드럽게 지우고 심해색을 입힌다. 시트 칸마다 한 번만 계산한다.
const abyssHeads = [];
function abyssHead(ctx, frame) {
  const im = sheet("leviathan-head");
  if (!im) return;
  const { w, h, cols, cx, cy } = ART["leviathan-head"];
  let tile = abyssHeads[frame];
  if (!tile) {
    tile = document.createElement("canvas"); tile.width = w; tile.height = h;
    const ink = tile.getContext("2d");
    ink.drawImage(im, frame % cols * w, Math.floor(frame / cols) * h, w, h, 0, 0, w, h);
    ink.globalCompositeOperation = "source-atop"; ink.globalAlpha = 0.58;
    ink.fillStyle = C.deep; ink.fillRect(0, 0, w, h);
    const neck = ink.createLinearGradient(0, 0, w * 0.36, 0);
    neck.addColorStop(0, "transparent"); neck.addColorStop(1, "#fff");
    ink.globalAlpha = 1; ink.globalCompositeOperation = "destination-in";
    ink.fillStyle = neck; ink.fillRect(0, 0, w, h);
    abyssHeads[frame] = tile;
  }
  ctx.drawImage(tile, 282 - cx * 0.89, -3 - cy * 0.89, w * 0.89, h * 0.89);
}

function abyssOpening(ctx, f, t, sq) {
  const [wave, eye, slam] = f.hits.map(p => p.at);
  const x = f.x + f.ax * f.len / 2, y = f.y + f.ay * f.len * sq / 2;
  for (const phase of f.hits) compress(ctx, x, y, f.w * 0.48, sq, t - phase.at);
  const waveU = clamp((t - wave + 0.34) / 0.68);
  // 본체 — 판정 띠 길이만큼 긴 해일 벽(hunt-wall, 12월 4일)이 두 줄로 솟았다 부서진다. 없으면 예전 곡선 파도
  const we = t - wave, wallF = we < -0.12 ? 0 : we < 0.08 ? 1 : we < 0.36 ? 2 : 3;
  const wallA = ease((we + 0.34) / 0.2) * clamp((eye - 0.1 - t) / 0.35);
  if (!bodyBand(ctx, f, sq, "hunt-wall", wallF, wallA, { rows: 2 }) && waveU > 0 && waveU < 1)
    rollingWave(ctx, f, sq, f.len * waveU, 245 * Math.sin(Math.PI * waveU), t, 0.95);
  crashBand(ctx, f, sq, t - wave, Math.max(4, colsFor("lv_pf_wave", f.len)), DETAIL > 0.5 ? 3 : 2, clamp((eye + 0.5 - t) / 0.4), 0.2);   // 전조 해일이 띠 끝까지 부서진다
  const opening = ease((t - wave) / (eye - wave)), fade = clamp((slam - t) / 0.3);
  if (opening * fade > 0) {
    ctx.save(); ctx.translate(x, y - 62); ctx.scale(1, opening);
    // 물 아래 거대한 눈꺼풀이 벌어지고 홍채 둘레의 주름이 안으로 말린다.
    glow(ctx, 0, 0, 172, 75, C.wave, opening * fade * 0.5);
    for (let j = 1; j <= 3; j++) {
      ctx.beginPath(); ctx.ellipse(0, 0, 120 + j * 15, 39 + j * 7, -0.05, Math.PI + 0.16, TAU - 0.18);
      ctx.strokeStyle = j === 1 ? C.wave : C.whale; ctx.globalAlpha = fade * (1 - j / 5);
      ctx.lineWidth = 4 - j * 0.6; ctx.stroke();
    }
    ctx.globalAlpha = fade; ctx.fillStyle = C.shadow; ctx.strokeStyle = C.rim; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-119, 0); ctx.quadraticCurveTo(0, -85, 119, 0);
    ctx.quadraticCurveTo(0, 85, -119, 0); ctx.fill(); ctx.stroke();
    glow(ctx, 0, 0, 84, 48, C.eye, opening);
    ctx.fillStyle = C.eye; ctx.beginPath(); ctx.arc(0, 0, 27, 0, TAU); ctx.fill();
    ctx.fillStyle = C.shadow; ctx.beginPath(); ctx.ellipse(0, 0, 5, 24, 0, 0, TAU); ctx.fill(); ctx.restore();
  }
  shock(ctx, x, y, f.w * 0.5, sq, (t - eye) / 0.6, C.eye);
  // 긴 몸통에서 꼬리와 등지느러미가 한 실루엣으로 이어진다.
  const rise = ease((t - eye) / (slam - eye)), e = t - slam;
  if (rise > 0) {
    const alpha = clamp((f.life - t) / 0.65);
    // 본체 — 등 가시 · 왕관 뿔이 있는 긴 바다뱀(hunt-serpent, 12월 4일 사용자 "레비아탄 느낌")이 솟아 울부짖고 머리를 내리꽂는다. 없으면 예전 코드 몸
    const sf = e < 0 ? (rise < 0.5 ? 0 : 1) : e < 0.35 ? 2 : 3;
    if (!bodyBand(ctx, f, sq, "hunt-serpent", sf, alpha * rise, { rows: 1, cols: 1 })) {
    ctx.save(); ctx.translate(x, y - Math.sin(rise * Math.PI) * 132);
    ctx.rotate(ang(f.ax, f.ay, sq)); ctx.scale(f.len / 600, f.len / 600 * (f.ax < 0 ? -1 : 1));
    ctx.globalAlpha = alpha * rise;
    const hide = ctx.createLinearGradient(0, -70, 0, 65);
    hide.addColorStop(0, C.whale); hide.addColorStop(0.35, C.deep); hide.addColorStop(0.82, C.shadow); hide.addColorStop(1, C.wet);
    ctx.fillStyle = hide; ctx.strokeStyle = C.wave; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-285, -69); ctx.quadraticCurveTo(-246, -23, -194, -18);
    ctx.bezierCurveTo(-143, -35, -80, -54, -48, -54);
    ctx.lineTo(-84, -119); ctx.quadraticCurveTo(-19, -100, 5, -58);
    ctx.bezierCurveTo(127, -83, 200, -44, 236, -10);
    ctx.quadraticCurveTo(167, 55, 33, 43); ctx.lineTo(-46, 91); ctx.lineTo(-33, 37);
    ctx.quadraticCurveTo(-148, 36, -205, 4); ctx.lineTo(-281, 58); ctx.lineTo(-253, -4); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // 겹비늘은 꼬리에서 어깨로 갈수록 커지고 목의 가시 능선으로 이어진다.
    for (let j = 0; j < nq(12); j++) {
      const u = j / nq(12), px = -201 + u * 315, py = -16 - Math.sin(u * 2) * 40;
      const size = 11 + u * 25;
      ctx.fillStyle = j % 2 ? C.deep : C.whale; ctx.strokeStyle = C.wet; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(px + size, py + 10);
      ctx.quadraticCurveTo(px + 2, py - 6, px - size * 0.8, py - size * 0.65);
      ctx.lineTo(px - size * 0.34, py + 3); ctx.quadraticCurveTo(px + 3, py + size, px - 4, py + size * 1.5);
      ctx.quadraticCurveTo(px + size * 0.84, py + size, px + size, py + 10); ctx.fill(); ctx.stroke();
    }
    abyssHead(ctx, e < -0.35 ? 1 : e < 0 ? 3 : 4);
    ctx.restore();
    }
    if (e >= 0 && e < 0.74) {
      const swell = Math.sin(Math.PI * e / 0.74);
      for (const sign of [-1, 1]) {
        const side = sign * f.w * 0.31;
        const px = x - f.ay * side, py = y + f.ax * side * sq;
        waterColumn(ctx, px, py, swell * 169, swell * 37, sign * 54, alpha * 0.85);
      }
    }
    shock(ctx, x, y, f.w * 0.68, sq, e / 0.7);
    droplets(ctx, x, y, 32, 370, 500, e, f.x);
    // 강타 뒤 물웅덩이 고리(splash 끝 칸 · rain-splash)는 뺐다 — 원이 겹쳐 조잡해 보였다(12월 4일 사용자)
  }
  for (const [i, at] of [wave, eye, slam].entries()) {
    const age = t - at;
    if (age < 0 || age > 0.46) continue;
    const lift = i === 1 ? 62 : 12;
    const fans = i === 2 ? 0 : DETAIL > 0.55 ? 5 : 3;   // 강타는 바다뱀 그림의 물보라가 맡는다(12월 4일 사용자 "원이 너무 많아")
    for (let j = 0; j < fans; j++) {
      const side = (j / (fans - 1) - 0.5) * f.w * (0.64 + i * 0.17);
      const spread = 0.28 + 0.72 * ease(age / 0.22);
      const front = (ease(age / 0.28) - 0.36) * f.len * 0.24;
      const px = x - f.ay * side * spread + f.ax * front;
      const py = y + (f.ax * side * spread + f.ay * front) * sq;
      pfx(ctx, "lv_pf_splash", 0.22 + age * 2 + j * 0.046, px, py,
        1.15 + i * 0.49, { a: (1 - (age / 0.46) ** 2) * 0.92, rot: (j / (fans - 1) - 0.5) * 0.64, fx: j % 2 === 1 });
    }
    whitecap(ctx, x, y - lift, 89 + 30 * i, age);
    foamDrift(ctx, x, y - lift, f.w * (0.37 + i * 0.09), sq, age / 0.46, 1 - age / 0.46, false);
  }
}

function vortex(ctx, f, t, sq) {
  const last = f.hits.at(-1).at, e = t - last, weight = ease(t / 0.25) * clamp((f.life - t) / 0.5);
  const tight = clamp(t / last);
  // 바닥 — 큰 소용돌이가 원을 채우고 압착마다 빨라지며 조금씩 조여 든다. 마지막 압착 뒤 풀리며 사라진다
  flow(ctx, f.x, f.y, f.r * (1 - 0.08 * tight), t * (1 + tight), weight * (e < 0 ? 0.95 : 1 - clamp(e / 0.5)));
  glow(ctx, f.x, f.y, f.r * 0.32, f.r * sq * 0.32, C.eye, weight * (0.2 + 0.3 * tight) * (e < 0 ? 1 : 1 - clamp(e / 0.4)));
  // 핵 — 가운데 수압 구체가 눌릴 때마다 부풀고, 마지막 압착에 꺼지며 물기둥이 솟는다
  const pulse = f.hits.reduce((m, p) => t >= p.at ? Math.max(m, Math.exp(-(t - p.at) * 9)) : m, 0);
  if (e < 0) pfx(ctx, "lv_pf_orb", t, f.x, f.y + 6, LV_PICK.orbK * (0.45 + 0.14 * ease(t / 0.4)) * (1 + 0.22 * pulse), { a: ease(t / 0.25) * 0.95 });
  for (const { at } of f.hits) whitecap(ctx, f.x, f.y, at === last ? 74 : 30, t - at);
  if (e >= 0) {
    pfx(ctx, "lv_pf_geyser", 0.28 + e * 1.05, f.x, f.y, fitH("lv_pf_geyser", f.r * 0.95), { a: 1 - clamp((e - 0.6) / 0.4), fit: true });
    pfx(ctx, "lv_pf_splash", 0.25 + e * 1.6, f.x, f.y + 4, fitW("lv_pf_splash", f.r * 1.3), { a: 1 - clamp(e / 0.6), fit: true });
  }
}

/* ── K 해일의 심판(12월 5일 다시 만듦 — 쿠키런 킹덤 바다요정 「솟아오르는 동정심」 흐름)
   물줄기를 쏘아 보내고 → 맞은 자리 아래에 보름달 모양 물웅덩이가 번지고 → 시간 차를 두고 웅덩이가 솟구친다.
   물기둥마다 0.2초씩 늦게 같은 순서를 되풀이한다. 판정 시각(rise 0.35)은 그대로 — 물줄기 0~0.16 · 보름달 웅덩이 0.08~0.35 · 솟구침 0.35~.
   물기둥 시트(tide-pillar)의 수면 고리 반지름이 판정 원(f.r)에 닿게 키우는 것도 그대로. ── */
const JUDGE_VAR = [[1, 1], [0.95, 1.08], [0.98, 0.93], [0.93, 1.04]];   // [굵기, 높이] 배 — 물기둥마다
const MOON = { stream: 0.16, pool: 0.08, color: "#FFF4D2" };            // 물줄기가 닿는 시간 · 웅덩이 번지기 시작 · 보름달 빛
// 시전자 손에서 웅덩이 자리까지 뻗는 물줄기 — water-jet 칸을 이어 붙이고 머리에 수압 구체
function jetStream(ctx, f, c, e, fade) {
  const u = e / MOON.stream; if (u <= 0 || e > 0.42) return;
  const x0 = f.x, y0 = f.y - 34, dx = c.x - x0, dy = c.y - y0, len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
  const reach = len * ease(u), step = vis("lv_pf_jet").w * 2.2, a = fade * (1 - clamp((e - 0.2) / 0.22));
  for (let s = 0, n = 0; s < reach && n < 6; s += step, n++)
    pfx(ctx, "lv_pf_jet", 0.1 + e * 2.2 + n * 0.05, x0 + Math.cos(ang) * s, y0 + Math.sin(ang) * s, 2.2, { rot: ang, a, fit: true });
  if (u < 1.1) pfx(ctx, "lv_pf_orb", e * 1.5, x0 + dx * ease(u), y0 + dy * ease(u) + 10, 0.5, { a: a * 0.9, fit: true });
}
// 보름달 웅덩이 — 수면이 어두워지고 둥근 달빛이 번졌다가 솟구치는 순간 터진다
function moonPool(ctx, c, f, e, sq) {
  const u = clamp((e - MOON.pool) / (f.rise - MOON.pool)), out = clamp((e - f.rise) / 0.3);
  if (u <= 0 || out >= 1) return;
  const r = f.r * (0.55 + 0.45 * ease(u)) * (1 + 0.18 * out), a = 1 - out;
  depth(ctx, c.x, c.y, r * 1.05, r * 1.05 * sq, 0.62 * ease(u) * a);
  pfx(ctx, "lv_pf_whirl", 0.4 + e * 1.1, c.x, c.y, r * 2 / PFX.lv_pf_whirl.w, { a: ease(u) * 0.7 * a });
  glow(ctx, c.x, c.y, r * 0.92, r * 0.92 * sq, MOON.color, (0.35 + 0.45 * u) * a);          // 보름달 — 둥글고 은은한 흰 달빛
  glow(ctx, c.x, c.y, r * 0.5, r * 0.5 * sq, "#FFFFFF", 0.28 * u * a);
}
function judge(ctx, f, t, sq) {
  const k0 = f.r / LV_PICK.pillarR, fade = clamp((f.life - t) / 0.4);
  const order = f.cols.map((c, i) => ({ c, i })).sort((a, b) => a.c.y - b.c.y);   // 뒤(위)부터 그린다
  for (const { c, i } of order) moonPool(ctx, c, f, t - i * f.gap, sq);
  for (const { c, i } of order) jetStream(ctx, f, c, t - i * f.gap, fade);
  for (const { c, i } of order) {
    const e = t - i * f.gap, [wk, hk] = JUDGE_VAR[i % JUDGE_VAR.length];
    if (e < 0) continue;
    const k = k0 * wk;
    glow(ctx, c.x, c.y - 150 * hk, f.r * 0.55, 190 * hk, C.wave, 0.32 * clamp((e - f.rise) / 0.15) * clamp((2 - e) / 0.4), 2);   // 물기둥 둘레 은은한 물빛
    pfx(ctx, "lv_pf_pillar", e, c.x, c.y, k, { sy: hk / wk, fx: i % 2 === 1, a: fade, fit: true });
    whitecap(ctx, c.x, c.y - 12, f.r * 0.6, e - f.rise);
    droplets(ctx, c.x, c.y - 300 * hk, 14, 150, 60, e - 1.2, (c.x | 0) + i, 0.8);   // 1.2초 — 꼭대기에서 넘친 물이 떨어진다
  }
}

/* ── Y 심해룡의 강림(12월 4일) — 레비아탄 본체(drake-parts)가 발밑에서 나선으로 감아 오르고, 하늘에서 몸을 틀어 지점으로 내리꽂힌다.
   머리가 지나간 길을 몸 마디 · 꼬리가 같은 거리 간격으로 따라온다. 높이 z 는 화면에서 위로만 올린다(그림자는 땅 자리).
   땅 층(sk_lv_drake_back)은 발밑 수면 · 그림자 · 캐릭터 뒤로 감기는 마디, 위 층(sk_lv_drake)은 나머지와 착지 연출 ── */
export const LV_DRAKE = {
  scale: 0.62,         // 원본 그림 1 픽셀의 화면 크기(몸 굵기 약 70)
  len: 720,            // 머리에서 꼬리까지 길이(화면 거리)
  step: 34,            // 마디 간격
  coil: 150,           // 나선 반지름(캐릭터 둘레)
  turns: 1.15,         // 0.40~0.90 감아 오르는 바퀴 수
  rise: 190,           // 0.90 나선 끝 높이
  top: 310, apex: 360, // 1.40 솟은 높이 · 1.60 몸을 트는 꼭대기 — 캐릭터가 가운데일 때 화면 위 끝 안쪽
  twist: 1.9,          // 나선 물살 배율(fire-tornado 를 물빛으로)
};
const drakePaths = new WeakMap();
function drakePath(f, sq) {
  let P = drakePaths.get(f);
  if (P) return P;
  const D = LV_DRAKE, dx = f.tx - f.x, dy = f.ty - f.y, key = [];
  const at = (u, gx, gy, z) => key.push({ u, gx, gy, z });
  // 0.40~0.90 — 캐릭터 둘레를 감아 오른다(물속에서 시작)
  for (let i = 0; i <= 10; i++) {
    const v = i / 10, th = v * D.turns * TAU;
    at(0.4 + v * 0.5, f.x + Math.cos(th) * D.coil, f.y + Math.sin(th) * D.coil * sq, -80 + (D.rise + 80) * v ** 1.15);
  }
  at(1.15, f.x + dx * 0.06, f.y + dy * 0.06, D.top * 0.72);   // 0.90~1.40 몸을 펴고 솟구친다
  at(1.4, f.x + dx * 0.2, f.y + dy * 0.2, D.top);
  at(1.6, f.x + dx * 0.45, f.y + dy * 0.45, D.apex);          // 1.40~1.80 크게 휘어 머리가 땅을 향한다
  at(1.8, f.x + dx * 0.78, f.y + dy * 0.78, D.top * 0.7);
  at(2.1, f.tx, f.ty, 0);                                     // 2.10 수면을 뚫는다
  at(2.45, f.tx, f.ty, -360);
  at(3.0, f.tx, f.ty, -1000);
  // Catmull-Rom 으로 촘촘히 · 길이 누적
  const pts = [];
  for (let i = 0; i < key.length - 1; i++) {
    const p0 = key[Math.max(0, i - 1)], p1 = key[i], p2 = key[i + 1], p3 = key[Math.min(key.length - 1, i + 2)];
    for (let j = 0; j < 12; j++) {
      const w = j / 12, w2 = w * w, w3 = w2 * w, cr = (a, b, c, d) => 0.5 * (2 * b + (c - a) * w + (2 * a - 5 * b + 4 * c - d) * w2 + (3 * b - a - 3 * c + d) * w3);
      pts.push({ u: p1.u + (p2.u - p1.u) * w, gx: cr(p0.gx, p1.gx, p2.gx, p3.gx), gy: cr(p0.gy, p1.gy, p2.gy, p3.gy), z: cr(p0.z, p1.z, p2.z, p3.z) });
    }
  }
  pts.push({ ...key.at(-1) });
  let s = 0;
  pts.forEach((p, i) => { if (i) s += Math.hypot(p.gx - pts[i - 1].gx, (p.gy - p.z) - (pts[i - 1].gy - pts[i - 1].z)); p.s = s; });
  P = { pts, spiralEnd: 0.95 };
  drakePaths.set(f, P);
  return P;
}
// 길 위 한 점 — by 'u'(시간) 또는 's'(길이)
function onPath(P, v, by) {
  const a = P.pts;
  if (v <= a[0][by]) return { ...a[0] };
  let lo = 0, hi = a.length - 1;
  if (v >= a[hi][by]) return { ...a[hi] };
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m][by] <= v) lo = m; else hi = m; }
  const p = a[lo], q = a[hi], w = (v - p[by]) / ((q[by] - p[by]) || 1), L = (x, y) => x + (y - x) * w;
  return { u: L(p.u, q.u), gx: L(p.gx, q.gx), gy: L(p.gy, q.gy), z: L(p.z, q.z), s: L(p.s, q.s) };
}
// 지금 보이는 마디들 — 꼬리 → 머리 차례. back 은 나선 중 캐릭터 뒤(땅 층)
function drakeBones(f, t, sq) {
  const P = drakePath(f, sq), D = LV_DRAKE, head = onPath(P, Math.min(t, 3), "u").s, out = [];
  const n = Math.ceil(D.len / D.step);
  for (let i = n; i >= 0; i--) {
    const s = head - i * D.step;
    if (s < 0) continue;
    const p = onPath(P, s, "s"), q = onPath(P, s + 6, "s");
    const sx = p.gx, sy = p.gy - p.z, ang2 = Math.atan2((q.gy - q.z) - sy, q.gx - sx);
    out.push({ i, n, p, sx, sy, a: ang2, back: p.u < P.spiralEnd && p.gy < f.y - 2, spiral: p.u < P.spiralEnd });
  }
  return out;
}
function drakePiece(ctx, b, f, a) {
  const T = ART["drake-parts"], D = LV_DRAKE, im = sheet("drake-parts");
  if (!im || b.p.z < -6) return;
  const left = b.spiral ? Math.cos(b.a) < 0 : f.tx < f.x;     // 왼쪽으로 나아가면 등 가시가 위로 오게 뒤집는다
  const part = b.i === 0 ? 0 : b.i === b.n ? 2 : 1, P = part === 0 ? T.head : part === 2 ? T.tail : T.body;
  const k = D.scale / P.k;
  ctx.save(); ctx.globalAlpha *= a; ctx.imageSmoothingEnabled = true;
  ctx.translate(b.sx, b.sy); ctx.rotate(b.a); if (left) ctx.scale(1, -1);
  let px, py;
  if (part === 0) { ctx.rotate(-Math.atan2(P.snout[1] - P.neck[1], P.snout[0] - P.neck[0])); [px, py] = P.neck; }
  else if (part === 2) { ctx.rotate(Math.PI - Math.atan2(P.tip[1] - P.stem[1], P.tip[0] - P.stem[0]) - 0.5); [px, py] = P.stem; }
  else [px, py] = P.mid;
  ctx.drawImage(im, part * T.w, 0, T.w, T.h, -px * k, -py * k, T.w * k, T.h * k);
  ctx.restore();
}
function drakeBack(ctx, f, t, sq) {
  const fade = clamp((f.life - t) / 0.4);
  // 0.00~0.40 — 발밑에 깊고 어두운 수면이 열린다(부드러운 음영 + 큰 소용돌이). 꼬리가 다 빠져나가면 닫힌다
  const open = ease(t / 0.4) * (1 - clamp((t - 1.3) / 0.4));
  if (open > 0) {
    depth(ctx, f.x, f.y, LV_DRAKE.coil * 1.5, LV_DRAKE.coil * 1.5 * sq, 0.95 * open);
    flow(ctx, f.x, f.y, LV_DRAKE.coil * 1.25, t * 1.8, 0.9 * open);
  }
  // 착지 지점 — 내리꽂기 전에 수면이 열린다
  const land = ease((t - 1.5) / 0.5) * (1 - clamp((t - f.hit - 0.5) / 0.4));
  if (land > 0) { depth(ctx, f.tx, f.ty, f.r * 0.7, f.r * 0.7 * sq, 0.7 * land); flow(ctx, f.tx, f.ty, f.r, t * 1.4, 0.75 * land); }
  // 공중에 뜬 몸의 큰 그림자 — 마디마다 땅 자리에 부드러운 음영
  const bones = drakeBones(f, t, sq);
  for (const b of bones) {
    if (b.p.z < 30 || b.i % 2) continue;
    const h = clamp(b.p.z / 700), w = 64 * (1 - 0.35 * h) * (b.i === 0 ? 1.4 : 1);
    depth(ctx, b.p.gx, b.p.gy, w, w * 0.42, 0.55 * (1 - 0.6 * h) * fade);
  }
  for (const b of bones) if (b.back) drakePiece(ctx, b, f, fade);
}
function drake(ctx, f, t, sq) {
  const fade = clamp((f.life - t) / 0.4), e = t - f.hit;
  // 0.30~1.40 — 캐릭터 둘레를 감싸는 나선 물살(fire-tornado 를 물빛으로)
  const tw = ease((t - 0.3) / 0.2) * (1 - clamp((t - 1.2) / 0.3));
  if (tw > 0) {
    glow(ctx, f.x, f.y - 120, LV_DRAKE.coil, 160, C.wave, 0.35 * tw, 2);
    pfx(ctx, "lv_pf_twist", t, f.x, f.y + 8, LV_DRAKE.twist, { a: tw * 0.9 });
  }
  if (t >= 0.4 && t < 1.2) whitecap(ctx, f.x + LV_DRAKE.coil, f.y, 70, t - 0.4);   // 수면을 뚫고 나오는 순간
  if (t >= 0.38) pfx(ctx, "lv_pf_splash", (t - 0.38) * 1.6 + 0.3, f.x + LV_DRAKE.coil * 0.6, f.y + 6, 1.8, { a: fade });
  // 몸 — 꼬리부터 머리까지
  const bones = drakeBones(f, t, sq);
  for (const b of bones) if (!b.back) drakePiece(ctx, b, f, fade);
  // 1.80~2.10 — 내리꽂는 머리를 감싸는 청백색 물줄기와 빛
  const head = bones.find((b) => b.i === 0);
  if (head && t > 1.7 && e < 0.05 && head.p.z > 0) {
    const w = clamp((t - 1.7) / 0.15);
    glow(ctx, head.sx, head.sy, 90, 60, C.foam, 0.45 * w, 0, head.a);
    pfx(ctx, "lv_pf_jet", t * 1.5, head.sx, head.sy, 1.6, { rot: head.a + Math.PI, a: 0.85 * w });
    for (const b of bones) if (b.i > 0 && b.i < 7 && b.p.z > 0) glow(ctx, b.sx, b.sy, 50, 34, C.eye, 0.22 * w, 0, b.a);
  }
  // 2.10 — 수면을 뚫고 내리꽂히며 거대한 물 폭발 · 바깥으로 퍼지는 큰 파도
  if (e >= 0) {
    const a = 1 - clamp((e - 0.5) / 0.4);
    pfx(ctx, "lv_pf_slam2", e, f.tx, f.ty, fitW("lv_pf_slam2", f.r * 2), { a, fit: true });
    pfx(ctx, "lv_pf_pillar", 0.35 + e * 1.3, f.tx, f.ty, (f.r * 0.42) / LV_PICK.pillarR, { a: a * 0.85, fit: true });
    const fl = clamp(1 - e / 0.35);
    glow(ctx, f.tx, f.ty - 40, f.r * 0.9, f.r * 0.5, C.foam, 0.55 * fl);
    glow(ctx, f.tx, f.ty, f.r * 1.05, f.r * sq * 1.05, C.wave, 0.5 * fl);
    whitecap(ctx, f.tx, f.ty, 150, e);
    droplets(ctx, f.tx, f.ty - 60, 60, 420, 620, e, (f.tx | 0) + 7, 1.1);
  }
}

// 전투 이벤트의 수명은 그대로 두고, 바닥 잔향 하나만 연습장의 그림 목록에 붙인다.
const scheduled = new WeakSet();
function queueWash(g, f, t, sq) {
  if (!g || f.map !== "sandbox" || f.kind !== "sk_lv_warn" || scheduled.has(f)) return;
  const skill = f.skill, spec = WASH[skill];
  if (!spec) return;
  scheduled.add(f);
  const distance = (f.len || 0) * (spec.along || 0);
  const life = f.hits.at(-1).at + spec.life;
  g.fx.push({ kind: "sk_lv_wash", map: f.map, pi: f.pi, by: f.by, skill,
    x: f.x + (f.ax || 0) * distance, y: f.y + (f.ay || 0) * distance * sq,
    ax: f.ax, ay: f.ay, len: f.len, life, t: life - t });
}

function wash(ctx, f, _t, sq) {
  const spec = WASH[f.skill];
  const elapsed = spec.life - f.t;
  if (elapsed < 0) return;
  const u = clamp(elapsed / spec.life), r = spec.radius * (0.7 + ease(u) * 0.5);
  const a = (1 - u) ** 1.3, trail = f.skill === "tide";
  const patches = trail ? (DETAIL > 0.55 ? 5 : 3) : 1;
  for (let j = 0; j < patches; j++) {
    const offset = trail ? (j / (patches - 1) - 0.5) * f.len * 0.82 : 0;
    const x = f.x + (f.ax || 0) * offset, y = f.y + (f.ay || 0) * offset * sq;
    depth(ctx, x, y, r * 1.12, r * sq, a * 0.85);
    pfx(ctx, "lv_pf_ripple", 0.36 + elapsed * 0.72 + j * 0.15, x, y, r * 2 / PFX.lv_pf_ripple.w, { a: a * 0.85 });
    foamDrift(ctx, x, y, r, sq, u, a, false);
  }
}

const KINDS = { sk_lv_pool: pool, sk_lv_breach: breach, sk_lv_warn: warn, sk_lv_wash: wash, sk_lv_slash: fracture,
  sk_lv_chase: tailSlam, sk_lv_tail: fault, sk_lv_siege: jaw, sk_lv_call: vortex, sk_lv_dive: columnLanding,
  sk_lv_avatar: tide,
  sk_lv_hunt: abyssOpening, sk_lv_geyser: geyser, sk_lv_tide: beam,
  sk_lv_judge: judge, sk_lv_drake: drake, sk_lv_drake_back: drakeBack,
  sk_lv_impact: (ctx, f, t, sq) => ring(ctx, f.x, f.y, 12 + t * 80, sq, C.foam, 0.5 * (1 - t / f.life)) };
export const LEVIATHAN_CAP = Object.fromEntries(Object.keys(KINDS).map(k => [k, k === "sk_lv_warn" || k === "sk_lv_wash" ? 8 : k === "sk_lv_pool" ? 6 : 2]));
export const LEVIATHAN_GROUND = new Set(["sk_lv_pool", "sk_lv_warn", "sk_lv_wash", "sk_lv_drake_back"]);

export function drawLeviathanFx(ctx, f, p, sq, g, _time, quality = 1) {
  const fn = KINDS[f.kind]; if (!fn) return false;
  DETAIL = clamp(quality, .15, 1);
  CAP = f.kind !== "sk_lv_breach" && f.kind !== "sk_lv_pool";   // R 고래의 도약은 예전 크기 그대로(12월 4일 사용자)
  // R과 R 수면은 기존 품질별 블룸을 그대로 사용한다.
  outerBloom = DETAIL > (f.kind === "sk_lv_breach" || f.kind === "sk_lv_pool" ? 0.4 : 0.6);
  warmLeviathan();

  ctx.save();
  const t = clamp(p) * f.life;
  queueWash(g, f, t, sq);
  try { fn(ctx, f, t, sq); } finally { ctx.restore(); }
  return true;
}

/* 스킬 아이콘 — 그림 시트의 한 부분을 잘라 보인다(CSS background). 아이콘 전용 시트는 아직 없다 */
const ICON = { fire: ["whale-parts", 4], chase: ["whale-parts", 1], tail: ["lv_pf_core", 18], siege: ["leviathan-head", 3], call: ["lv_pf_orb", 3], breach: ["whale-breach", 2], avatar: ["lv_pf_wave", 12], dive: ["lv_pf_ripple", 2], hunt: ["leviathan-head", 4],
  geyser: ["lv_pf_geyser", 8], tide: ["lv_pf_jet", 4], judge: ["lv_pf_pillar", 14], drake: ["drake-parts", 0] };
export function leviathanIconStyle(s, size = 48) {
  const [name, i] = ICON[s] || ICON.fire, T = ART[name] || PFX[name], k = size / Math.max(T.w, T.h);
  return { width: size, height: size, backgroundImage: `url(${LEVIATHAN_SRC}${PFX[name] ? "px/" : ""}${name}.webp)`, backgroundSize: `${T.w * T.cols * k}px ${T.h * Math.ceil(T.n / T.cols) * k}px`,
    backgroundPosition: `${-(i % T.cols) * T.w * k}px ${-Math.floor(i / T.cols) * T.h * k + (size - T.h * k) / 2}px`, backgroundRepeat: "no-repeat", backgroundColor: "#0e2530", borderRadius: 4 };
}
