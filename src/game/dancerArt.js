/* ── 히든 직업 010 화염의 무희 · 011 설화의 무희 그림(12월 18일 — 격자 연습장에만) ─────────────
   판정은 dancerJob.js. 여기서는 그림만 그린다(피해 · 꽃 생성 없음). 좌표는 맵 좌표(rpgArt 가 카메라를 이미 옮겼다).
   - drawDancerGround: 바닥의 피안화(봉오리 · 피는 중 · 만개 · 시듦) — 몸보다 먼저
   - drawDancerOver: 나비 · 서리거울 · 얼어붙은 적 — 몸 위
   - drawDancerHero: 손의 홍연 · 허리의 월백 · 체온 기운 · 변신 후광
   - drawDancerFx: 기술 연출(sk_dc_*). 코드 도형(판정 자리 · 꽃잎) 위에 pixelfx 시트(dancerPxData.js)를 크게 겹친다(12월 18일 사용자 「엄청난 화려함, pixelfx 로」) */
import { dancerView } from "./dancerJob.js";
import { FL_FLOWER as FF, FR_TIERS as TI, FLAME_ID, FROST_ID, FL_SKILLS, FR_SKILLS } from "./dancerData.js";
import { DC_SRC, DC_PFX as PFX } from "./dancerPxData.js";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => 1 - (1 - clamp(u)) ** 3;
const RED = "#B81731", FIRE = "#FF592E", GOLD = "#FFD27A", BLADE = "#F5FCFF", ICE = "#99E0FF", CRACK = "#4585BB";
const SRC = "/assets/game/dancer/";
const IMG = {};
function img(n) {
  if (typeof Image === "undefined") return null;
  let im = IMG[n];
  if (!im) { im = IMG[n] = new Image(); im.src = `${SRC}${n}.webp`; }
  return im.complete && im.naturalWidth ? im : null;
}
const heroOf = (g, f) => g?.heroes?.[f.pi];

/* ── 입자 — 모두 불투명 정사각 도트. 시간 NOW 는 그리기 함수가 맞춘다 ── */
const TAU = Math.PI * 2;
const FP = ["#fff2d8", "#ffe2a0", "#ffd27a", "#ffb35a", "#ff7a3c", "#e2452e", "#b81731", "#8a1426", "#5a0e18"];   // 불 — 뜨거운 속 → 식은 진홍
const IP = ["#ffffff", "#f5fcff", "#e8f8ff", "#cdeeff", "#99e0ff", "#7cc6ee", "#4585bb", "#2a5f94", "#1f4a78"];   // 얼음 — 흰 속 → 짙은 남
let NOW = 0;
// 010 모양(12월 18일 사용자 「꽃 느낌이 없다, 가로로 길고 세로로 짧게」) — 불 입자 · 불 시트를 가로로 늘리고 세로로 누른다. petal 은 입자 중 피안화 꽃잎 몫
const FLAT = { x: 1.45, y: 0.5, rise: 0.3, petal: 0.45, head: 0.07, sheetX: 1.45, sheetY: 0.55 };
const hr = (a, b = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
const dot = (ctx, x, y, s, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s); };
function spark(ctx, x, y, s, c) {   // 얼음 반짝임 — 십자 도트
  ctx.fillStyle = c; const X = Math.round(x), Y = Math.round(y), L = Math.max(1, Math.round(s));
  ctx.fillRect(X - L, Y, L * 2 + 1, 1); ctx.fillRect(X, Y - L, 1, L * 2 + 1);
}
/* 피안화 꽃잎 — 뒤로 말리는 가늘고 긴 꽃잎(도트를 이어 찍는다) · 끝에 금빛 꽃술. 가로로 눕혀 그린다 */
const PETAL = ["#b81731", "#d42a3f", "#e2452e", "#8a1426", "#ff5a4a"];
function lilyPetal(ctx, x, y, len, a, seed, w = 2, curlK = 1) {
  let px = x, py = y, q = a;
  const curl = ((hr(seed, 1) - 0.5) * 0.5 + (hr(seed, 2) < 0.5 ? 0.22 : -0.22)) * curlK, c = PETAL[Math.floor(hr(seed, 3) * PETAL.length)];
  for (let k = 0; k < len; k++) {
    dot(ctx, px, py, k < len * 0.6 ? w : Math.max(1, w - 1), c);
    q += curl; px += Math.cos(q) * 1.7; py += Math.sin(q) * 0.8;
  }
  if (hr(seed, 4) < 0.6) dot(ctx, px + Math.cos(q) * 2, py, 2, hr(seed, 5) < 0.5 ? "#ffd27a" : "#fff2d8");
}
/* 피안화 한 송이 — 여섯 꽃잎이 뒤로 말리고 긴 금빛 꽃술이 뻗는다. 세로는 눌러 그린다(가로로 넓게) */
function lilyHead(ctx, x, y, s, seed) {
  const base = hr(seed, 7) * TAU, n = 6;
  for (let k = 0; k < n; k++) {
    const a = base + (k / n) * TAU + (hr(seed, k) - 0.5) * 0.4, ca = Math.cos(a), sa = Math.sin(a) * 0.55;
    // 꽃술 — 꽃잎보다 길게, 끝에 금빛 점
    let fx = x, fy = y;
    const L = s * (1.5 + hr(k, seed) * 0.6);
    for (let j = 0; j < L; j += 2) { fx += ca * 2; fy += sa * 2 - (j / L) * 0.8; dot(ctx, fx, fy, 1, "#ff8a5a"); }
    dot(ctx, fx, fy, 2, "#ffd27a");
    lilyPetal(ctx, x, y, Math.round(s), Math.atan2(sa, ca), seed * 7 + k, 3, 1.6);
  }
  dot(ctx, x, y, 3, "#8a1426");
}
/* 터짐 — u 초 지난 입자 n 개. dir 이 있으면 그쪽으로 spread 폭만큼(한쪽으로 쏠려 비대칭), rise 는 불씨가 떠오르는 정도.
   입자마다 수명 · 속도 · 크기가 달라 덩어리가 고르지 않다 */
function burst(ctx, x, y, R, u, n, seed, { pal = FP, dir = null, spread = 1.2, rise = 0.7, smax = 6, life = 0.9, sq = 0.6, sparkle = 0 } = {}) {
  if (u < 0 || n <= 0) return;
  const fire = pal === FP, fx_ = fire ? FLAT.x : 1, fy_ = fire ? FLAT.y : 1;   // 010 — 가로로 길고 세로로 짧게(12월 18일 사용자)
  if (fire) rise *= FLAT.rise;
  for (let i = 0; i < n; i++) {
    const r1 = hr(i, seed), r2 = hr(seed, i + 0.5), r3 = hr(i * 1.7, seed + 3), r4 = hr(i + seed * 0.3, 9.1);
    const L = life * (0.35 + 0.65 * r1), age = u / L;
    if (age >= 1) continue;
    const ang = dir == null ? r2 * TAU : dir + (r2 - 0.5) * spread * (0.6 + r3 * 0.8);
    const dist = R * (0.2 + 0.95 * r3) * (1 - (1 - age) ** 3);
    const px = x + (Math.cos(ang) * dist + (r4 - 0.5) * R * 0.15) * fx_, py = y + Math.sin(ang) * dist * sq * fy_ - rise * R * age * age * (0.3 + r4);
    const sz = Math.max(1, Math.round(smax * (1 - age * 0.8) * (0.4 + r1 * 0.9)));
    const c = pal[Math.min(pal.length - 1, Math.floor(age * (pal.length - 1) + r4 * 1.5))];
    if (fire && r4 < FLAT.head && age < 0.85) lilyHead(ctx, px, py, 7 + 9 * (1 - age) * (0.6 + r1), i + seed);
    else if (fire && r4 < FLAT.petal) lilyPetal(ctx, px, py, Math.round(5 + 9 * (1 - age) * r1 + 2), ang + Math.PI * (r3 < 0.5 ? 0 : 1) + age * 1.2, i + seed, 3);
    else if (sparkle && r2 < sparkle) spark(ctx, px, py, sz, c); else dot(ctx, px, py, sz, c);
  }
}
/* 흐르는 줄기 — (x0,y0) → (x1,y1) 길을 따라 u 초 동안 뿌려진 입자. head 0~1 은 지금까지 지나간 몫 */
function stream(ctx, x0, y0, x1, y1, u, n, seed, { pal = FP, w = 20, head = 1, rise = 0.5, smax = 5, life = 0.5, sparkle = 0 } = {}) {
  const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
  for (let i = 0; i < n; i++) {
    const k = hr(i, seed) * head, born = k * Math.max(0.05, u / Math.max(0.01, head)), age = (u - born) / (life * (0.4 + 0.6 * hr(seed, i)));
    if (age < 0 || age >= 1) continue;
    const fire = pal === FP, off = (hr(i * 3.1, seed) - 0.5) * w * (1 + age), px = x0 + dx * k + nx * off * (fire ? FLAT.x : 1), py = y0 + dy * k + ny * off * (fire ? FLAT.y : 1) - rise * (fire ? FLAT.rise : 1) * 40 * age * hr(i, 7);
    const sz = Math.max(1, Math.round(smax * (1 - age) * (0.5 + hr(i, seed + 2))));
    const c = pal[Math.min(pal.length - 1, Math.floor(age * (pal.length - 1) + hr(i, 5) * 1.5))];
    if (fire && hr(i, 13) < FLAT.petal) lilyPetal(ctx, px, py, Math.round(4 + 6 * (1 - age)), Math.atan2(dy, dx) + Math.PI + (hr(i, 14) - 0.5) * 1.6, i + seed);
    else if (sparkle && hr(i, 11) < sparkle) spark(ctx, px, py, sz, c); else dot(ctx, px, py, sz, c);
  }
}
// 맴도는 입자 — 몸 둘레를 고르지 않게 도는 불씨 · 눈송이(반지름 · 높이 · 빠르기가 입자마다 다르다)
function orbit(ctx, x, y, R, time, n, seed, { pal = FP, sq = 0.6, h = 80, spin = 3, smax = 4, sparkle = 0 } = {}) {
  const fire = pal === FP;
  if (fire) { R *= FLAT.x; sq *= FLAT.y; h *= FLAT.rise; }
  for (let i = 0; i < n; i++) {
    const r1 = hr(i, seed), r2 = hr(seed, i), r3 = hr(i * 2.3, seed);
    const cyc = (time * (0.6 + r2) + r1) % 1, a = r3 * TAU + time * spin * (0.5 + r1) * (i % 3 ? 1 : -0.6), rr = R * (0.35 + 0.75 * r2) * (1 + (i % 5 === 0 ? 0.4 : 0));
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * sq - h * cyc * (0.4 + r3);
    const sz = Math.max(1, Math.round(smax * (1 - cyc) * (0.5 + r1)));
    const c = pal[Math.min(pal.length - 1, Math.floor(cyc * (pal.length - 1) + r2))];
    if (fire && r3 < FLAT.petal) lilyPetal(ctx, px, py, Math.round(4 + 6 * (1 - cyc)), a + Math.PI / 2, i + seed);
    else if (sparkle && r1 < sparkle) spark(ctx, px, py, sz, c); else dot(ctx, px, py, sz, c);
  }
}
// 구름 — 한 자리에 일렁이는 입자 덩어리(빛 번짐 대신). 가운데일수록 밝은 색
function cloud(ctx, x, y, r, n, seed, pal) {
  const fl = Math.floor(NOW * 16);
  for (let i = 0; i < n; i++) {
    const a = hr(i, seed) * TAU + hr(i, fl) * 0.6, k = Math.sqrt(hr(seed, i)) * (0.85 + hr(i, fl + 1) * 0.3);
    const fire = pal === FP, px = x + Math.cos(a) * r * k * (fire ? FLAT.x : 1), py = y + Math.sin(a) * r * k * (fire ? 0.8 * FLAT.y : 0.8) - hr(i, fl + 2) * r * 0.25 * (fire ? FLAT.rise : 1);
    dot(ctx, px, py, Math.max(1, Math.round((1 - k) * 5 + hr(i, fl) * 2)), pal[Math.min(pal.length - 1, Math.floor(k * (pal.length - 2) + hr(i, fl + 3)))]);
  }
}

/* pixelfx 한 칸 — 지난 시간 t 로 칸을 고른다(한 번짜리는 끝에서 사라진다). (x, y) 에 기준점(mid 면 그림 한가운데), k 배, rot 회전.
   fx 는 좌우 뒤집기(왼쪽을 볼 때 그림이 거꾸로 서지 않게). 못 불러오면 그리지 않는다(코드 도형만 남는다) */
const PIMG = {};
function pimg(n) {
  if (typeof Image === "undefined") return null;
  let im = PIMG[n];
  if (im === undefined) { im = PIMG[n] = new Image(); im.onerror = () => { PIMG[n] = null; }; im.src = `${DC_SRC}${n}.webp`; }
  return im && im.complete && im.naturalWidth ? im : null;
}
const PX_BIG = 1.7, PX_KMAX = 5.5;   // 12월 18일 사용자 「스킬이 너무 작다」 — 모든 시트를 1.7배, 그래도 5.5배까지만
let warmed = 0;
export function warmDancer() { if (warmed) return; warmed = 1; Object.keys(PFX).forEach(pimg); }
// 시트 한 장 + 비대칭 잔상(echo 장) — 잔상은 자리 · 크기 · 기울기 · 시간이 조금씩 어긋나 한쪽으로 쏠린다
function pfx(ctx, name, t, x, y, k = 1, o = {}) {
  const T = PFX[name];
  if (!T) return;
  pfx1(ctx, name, t, x, y, k, o);
  const n = o.echo ?? 2, sd = name.length * 3.7 + (o.seed || 0);
  for (let j = 1; j <= n; j++) {
    const kk = k * (0.55 + 0.25 * hr(j, sd)), ox = (hr(sd, j) - 0.3) * T.w * k * 0.35, oy = (hr(j * 2, sd) - 0.6) * T.h * k * 0.3;
    pfx1(ctx, name, t - 0.04 * j - hr(j, sd + 1) * 0.06, x + ox, y + oy, kk, { ...o, rot: (o.rot || 0) + (hr(j, sd + 2) - 0.35) * 0.7, fy: j % 2 ? !o.fy : o.fy });
  }
}
function pfx1(ctx, name, t, x, y, k = 1, { a = 1, rot = 0, fy = false, fx = false, sx = 1, sy = 1, mid = false, op = "lighter" } = {}) {
  const T = PFX[name], im = pimg(name);
  if (!im || a <= 0.01 || k <= 0 || t < 0) return;
  k = Math.min(k * PX_BIG, PX_KMAX);
  let i = Math.floor(t * T.fps);
  if (T.loop) i %= T.n; else if (i >= T.n) return;
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  if (op) ctx.globalCompositeOperation = op;
  ctx.imageSmoothingEnabled = false;
  ctx.translate(x, y); if (name[1] === "l") ctx.scale(FLAT.sheetX, FLAT.sheetY);   // fl_* — 가로로 길게
  if (fx) ctx.scale(-1, 1); if (rot) ctx.rotate(rot); if (fy || sx !== 1 || sy !== 1) ctx.scale(sx, (fy ? -1 : 1) * sy);
  const px = mid ? T.mx : T.cx, py = mid ? T.my : T.cy;
  ctx.drawImage(im, (i % T.cols) * T.w, Math.floor(i / T.cols) * T.h, T.w, T.h, -px * k, -py * k, T.w * k, T.h * k);
  ctx.restore();
}
// 조준 방향으로 눕힌 그림 — 왼쪽이면 좌우를 뒤집어 그림의 위가 늘 위를 본다
const aimOpt = (ax, ay, sq) => (ax < 0 ? { fx: true, rot: Math.atan2(ay * sq, -ax) } : { rot: Math.atan2(ay * sq, ax) });

/* 빛 자리 — 반투명 번짐 대신 불투명 도트 입자를 겹친다(12월 18일 사용자 「불투명도 말고 입자를 겹쳐」).
   색이 푸르거나 흰빛이면 얼음 팔레트, 아니면 불 팔레트. a 는 입자 수 비율 */
function glow(ctx, x, y, r, c, a) {
  if (a <= 0.02 || r <= 2) return;
  const ice = /153,224|200,240|220,246|230,24|255,255,255|224,248|230,246/.test(c);
  cloud(ctx, x, y, r, Math.round(Math.min(90, r * 0.9) * clamp(a)), x * 7 + y, ice ? IP : FP);
}
function ring(ctx, x, y, r, sq, c, w, a) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.strokeStyle = c; ctx.lineWidth = w;
  ctx.beginPath(); ctx.ellipse(x, y, r, r * sq, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
}
// 꽃잎 하나 — 끝이 휜 가는 잎(피안화) 또는 둥근 잎(매화)
function petal(ctx, x, y, len, wid, ang, c, round) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = c;
  ctx.beginPath();
  if (round) ctx.ellipse(len * 0.5, 0, len * 0.5, wid, 0, 0, Math.PI * 2);
  else { ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.5, -wid, len, -wid * 0.6); ctx.quadraticCurveTo(len * 0.55, wid * 0.4, 0, 0); }
  ctx.fill(); ctx.restore();
}
/* 피안화 — stage 0 봉오리 · 0~1 피는 중 · 1 만개(가운데 금빛) · wilt 0~1 시듦(바깥 잎이 떨어진다) */
function lily(ctx, x, y, s, stage, wilt, time, sq = 0.6) {
  const open = clamp(stage);
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = GOLD; ctx.globalAlpha = 0.55 * (1 - wilt); ctx.lineWidth = 1.2;   // 땅의 금빛 줄기
  for (let i = 0; i < 4; i++) { const a = i * 1.6 + 0.4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.cos(a) * s * 0.5, Math.sin(a) * s * 0.2, Math.cos(a) * s * 0.9, Math.sin(a) * s * 0.9 * sq); ctx.stroke(); }
  ctx.globalAlpha = 1 - wilt * 0.6;
  if (open <= 0.02) { ctx.fillStyle = RED; ctx.beginPath(); ctx.ellipse(0, -s * 0.3, s * 0.14, s * 0.26, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); return; }
  const n = 6, L = s * (0.25 + 0.6 * open);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.sin(time * 1.5 + i) * 0.05, fall = wilt > 0 && i % 2 ? wilt * s * 0.6 : 0;
    petal(ctx, Math.cos(a) * fall, -s * 0.25 + Math.sin(a) * fall * sq + fall * 0.4, L, s * 0.12, a - Math.PI / 2 * 0.15, i % 2 ? "#d42a3f" : RED);
    if (open > 0.6) { ctx.strokeStyle = "#ff7a6a"; ctx.globalAlpha = (1 - wilt) * (open - 0.6) * 2; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(0, -s * 0.25); ctx.quadraticCurveTo(Math.cos(a) * L * 1.1, -s * 0.25 + Math.sin(a) * L * 0.6 - 6, Math.cos(a) * L * 1.35, -s * 0.25 + Math.sin(a) * L * 0.8 - 10); ctx.stroke(); ctx.globalAlpha = 1 - wilt * 0.6; }
  }
  ctx.fillStyle = open >= 1 ? GOLD : "#7a1020";
  ctx.beginPath(); ctx.arc(0, -s * 0.25, s * (open >= 1 ? 0.13 : 0.08), 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (open >= 1) glow(ctx, x, y - s * 0.25, s * 0.9, "rgba(255,180,90,0.9)", 0.18 + Math.sin(time * 4 + x) * 0.05);
}
function plum(ctx, x, y, s, a = 1) {   // 백매화 — 둥근 잎 다섯
  ctx.save(); ctx.globalAlpha = clamp(a);
  for (let i = 0; i < 5; i++) { const an = (i / 5) * Math.PI * 2 - Math.PI / 2; ctx.fillStyle = "#f7fbff"; ctx.beginPath(); ctx.arc(x + Math.cos(an) * s * 0.55, y + Math.sin(an) * s * 0.55, s * 0.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = "#cfe9ff"; ctx.beginPath(); ctx.arc(x, y, s * 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8c96a"; ctx.beginPath(); ctx.arc(x, y, s * 0.12, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function butterfly(ctx, x, y, t, s = 9, a = 1) {
  const flap = 0.35 + Math.abs(Math.sin(t * 22)) * 0.65;
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = clamp(a);
  for (const sd of [-1, 1]) {
    ctx.fillStyle = FIRE; ctx.beginPath(); ctx.ellipse(sd * s * 0.55 * flap, -s * 0.2, s * 0.6 * flap, s * 0.5, sd * 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.ellipse(sd * s * 0.4 * flap, s * 0.3, s * 0.35 * flap, s * 0.3, -sd * 0.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  glow(ctx, x, y, s * 2.4, "rgba(255,120,60,0.9)", 0.35 * a);
}
function sword(ctx, x, y, len, ang, a = 1) {   // 얼음 검
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = clamp(a);
  const gr = ctx.createLinearGradient(0, 0, len, 0); gr.addColorStop(0, "#dff4ff"); gr.addColorStop(1, ICE);
  ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(len, 0); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#cfe0ee"; ctx.fillRect(-8, -5, 4, 10); ctx.restore();
}

/* ── 바닥 — 피안화 ── */
export function drawDancerGround(ctx, g, M, time) {
  for (const h of g.heroes || []) {
    if (!h || h.map !== M.id) continue;
    const v = dancerView(h);
    if (!v || v.job !== FLAME_ID || !v.fl.length) continue;
    const mine = h.pi === g.mySeat;
    ctx.save(); ctx.globalAlpha = mine ? 1 : 0.75;
    for (const [, x, y, ms] of v.fl) {
      const age = ms / 1000, stage = age < FF.bud ? 0 : clamp((age - FF.bud) / (FF.mature - FF.bud)), left = FF.mature + FF.life - age;
      lily(ctx, x, y, 22, stage, left < FF.wilt ? 1 - left / FF.wilt : 0, time);
    }
    ctx.restore();
  }
}
/* ── 몸 위 — 나비 · 서리거울 · 얼어붙은 적 ── */
export function drawDancerOver(ctx, g, M, time) {
  for (const h of g.heroes || []) {
    if (!h || h.map !== M.id) continue;
    const v = dancerView(h);
    if (!v) continue;
    for (const [x, y, fly] of v.bf || []) butterfly(ctx, x, y, time + x * 0.01, fly ? 9 : 7, fly ? 1 : 0.8);
    if (v.mirror) {
      const M2 = v.mirror, a = 0.7 * (1 - clamp((M2.t - M2.win + 0.15) / 0.15)), base = Math.atan2(M2.ay, M2.ax), span = M2.all ? Math.PI : Math.PI / 3;
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = BLADE; ctx.lineWidth = 3; ctx.shadowColor = ICE; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.ellipse(h.x, h.y - 26, 46, 46 * 0.9, 0, base - span, base + span); ctx.stroke();
      ctx.globalAlpha = a * 0.25; ctx.fillStyle = ICE; ctx.beginPath(); ctx.moveTo(h.x, h.y - 26); ctx.ellipse(h.x, h.y - 26, 46, 41, 0, base - span, base + span); ctx.fill();
      ctx.restore();
    }
  }
  const now = g.t || 0;
  for (const o of g.mobs || []) {
    if (!o || o.map !== M.id || o.dead || !(o.dcIce > now)) continue;
    const r = (o.rad || 16) * 1.3;
    ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = "#bfe7ff"; ctx.strokeStyle = BLADE; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(o.x - r, o.y); ctx.lineTo(o.x - r * 0.7, o.y - r * 2.2); ctx.lineTo(o.x, o.y - r * 2.6); ctx.lineTo(o.x + r * 0.8, o.y - r * 2); ctx.lineTo(o.x + r, o.y); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}

/* ── 몸 — back 이면 몸 뒤, 아니면 몸 앞. ww · hh · top 은 캐릭터 그림 크기(rpgArt drawHero 와 같은 좌표, 발밑이 0) ── */
export function drawDancerHero(ctx, h, ww, hh, top, back, time, view) {
  const v = dancerView(h);
  if (!v) return;
  NOW = time;
  const sw = v.swing, su = sw ? clamp(sw.t / Math.max(0.1, sw.dur)) : 0, mid = top + hh * 0.5;
  if (v.job === FLAME_ID) {
    if (back && (v.ult > 0 || v.ultCast > 0)) {                       // 화신강림 — 등 뒤 큰 피안화(끝 2초 전부터 접힌다)
      const k = v.ultCast > 0 ? 1 - v.ultCast / 0.8 : clamp(v.ult / 2);
      glow(ctx, 0, top + hh * 0.35, 90 * k, "rgba(255,90,46,0.9)", 0.5 * k);
      lily(ctx, 0, top + hh * 0.42, 70 * k, 1, 0, time, 0.9);
      pfx(ctx, "fl_storm", time, 0, 4, (hh / 120) * k, { a: 0.45 * k, echo: 1 });   // 몸을 감아 오르는 홍련 불길
      orbit(ctx, 0, 0, ww * 0.9, time, Math.round(70 * k), 7, { h: hh * 1.2, spin: 2.5, smax: 5 });
    }
    if (!back && (v.ult > 0 || v.ultCast > 0)) pfx(ctx, "fl_leaf", time, 0, 6, (hh / 80) * (v.ultCast > 0 ? 1 - v.ultCast / 0.8 : clamp(v.ult / 2)), { a: 0.85 });   // 앞으로 도는 꽃잎
    if (back) return;
    const fan = img(view === "back" ? "fan-r" : "fan-l"), fan2 = img("fan-r");
    if (!fan || !fan2) return;
    const S = 30, open = sw ? 1 : 0.55;
    const pose = (side) => {                                         // 손 자리 — 앞 · 뒤는 양손, 옆은 앞손 하나
      const spin = sw ? Math.sin(su * Math.PI) * (side < 0 ? -1.4 : 1.4) * (sw.k === "basic" ? 0.6 : 1) : Math.sin(time * 2 + side) * 0.08;
      return { x: side * ww * 0.27, y: mid + hh * 0.06, a: spin + side * 0.3 };
    }
    const draw = (im, p) => { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(open, 1); ctx.drawImage(im, -S * 0.5, -S * 0.72, S, S * im.naturalHeight / im.naturalWidth); ctx.restore(); };
    if (view === "side") draw(fan, pose(-1));
    else { draw(fan, pose(-1)); draw(fan2, pose(1)); }
    if (sw) glow(ctx, 0, mid, 40, "rgba(255,120,60,0.9)", 0.25 * Math.sin(su * Math.PI));
    return;
  }
  // 011 — 체온 기운(발밑 서리 · 성에 · 흰 잔상) · 설화월백 꽃 고리
  const tier = v.tier || 0;
  if (back) {
    if (v.ult > 0 || v.ultCast > 0) {
      const k = v.ultCast > 0 ? 1 - v.ultCast / 0.8 : clamp(v.ult / 1.5);
      for (let i = 0; i < 6; i++) { const a = time * 0.6 + (i / 6) * Math.PI * 2; plum(ctx, Math.cos(a) * 34, top + hh * 0.33 + Math.sin(a) * 34, 6, 0.85 * k); }
    }
    if (tier >= 5) pfx(ctx, "fr_vortex", time, 0, 4, hh / 110, { a: 0.2 + (tier - 5) * 0.15, echo: 0 });
    if (tier >= 3) orbit(ctx, 0, 0, ww * 0.8, time, tier * 8, 9, { pal: IP, h: hh, spin: 1.2, smax: 3, sparkle: 0.5 });   // 체온이 낮을수록 눈송이가 는다   // −200℃ 부터 몸을 감는 눈보라
    if (tier >= 1) { ctx.save(); ctx.globalAlpha = 0.25 + tier * 0.05; ctx.fillStyle = "#e6f6ff"; ctx.beginPath(); ctx.ellipse(0, -2, 22 + tier * 3, 7 + tier, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    return;
  }
  if (tier >= 7) pfx(ctx, "fr_flake", time % 2.3, 0, -hh * 0.45, hh / 90, { mid: true, a: 0.7 });
  if (tier >= 4) glow(ctx, 0, mid, 30 + tier * 6, tier >= 7 ? "rgba(255,255,255,0.95)" : "rgba(153,224,255,0.9)", 0.12 + (tier - 4) * 0.06 + Math.sin(time * 3) * 0.03);
  if (tier >= 6) for (let i = 0; i < (tier >= 7 ? 7 : 4); i++) { const a = time * 1.3 + i * 1.7; ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = BLADE; ctx.fillRect(Math.cos(a) * ww * 0.4, mid - hh * 0.3 + ((time * 30 + i * 23) % (hh * 0.8)), 2, 2); ctx.restore(); }
  const kat = img("katana"), sh = img("sheath");
  if (!kat || !sh) return;
  const side = view === "side" ? -1 : 1, hx = side * ww * 0.18, hy = mid + hh * 0.1;
  ctx.save();                                                       // 허리의 검집(뒤를 볼 때는 몸이 가린다 — 그래도 끝은 보인다)
  ctx.translate(hx, hy); ctx.rotate(view === "side" ? 0.25 : 0.55);
  ctx.drawImage(sh, -6, -4, 62, 62 * sh.naturalHeight / sh.naturalWidth); ctx.restore();
  if (sw) {                                                         // 베는 동안 칼날을 뽑아 휘두른다
    const a = -2.2 + su * 3.2 * (sw.i % 2 ? -1 : 1) + (sw.i % 2 ? 2.2 : 0);
    ctx.save(); ctx.translate(side * ww * 0.22, mid); ctx.rotate(a); ctx.drawImage(kat, -6, -6, 70, 70 * kat.naturalHeight / kat.naturalWidth); ctx.restore();
    glow(ctx, side * ww * 0.22, mid, 34, "rgba(200,240,255,0.9)", 0.3 * Math.sin(su * Math.PI));
  }
}

/* ── 기술 연출 ── */
const KINDS = {
  sk_dc_ember(ctx, f, t) {
    const u = clamp(t / f.at), x = f.x + (f.tx - f.x) * u, y = f.y + (f.ty - f.y) * u - Math.sin(u * Math.PI) * 18;
    if (t < f.at) { glow(ctx, x, y, 16, "rgba(255,110,50,0.95)", 0.9); ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill(); }
    else { const k = (t - f.at) / 0.25; glow(ctx, f.tx, f.ty, 26 * (1 + k), "rgba(255,90,46,0.9)", 0.8 * (1 - k)); }
  },
  sk_dc_fan(ctx, f, t, sq) {
    const u = clamp((t - f.at * 0.3) / (f.at * 0.9)), fade = 1 - clamp((t - f.at) / 0.3), base = Math.atan2(f.ay, f.ax), span = (f.arc * Math.PI) / 360;
    ctx.save(); ctx.translate(f.x, f.y - 20); ctx.scale(1, sq);
    ctx.globalAlpha = 0.9 * fade; ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, f.r * ease(u), base - span, base + span); ctx.stroke();
    for (let i = -3; i <= 3; i++) { const a = base + (i / 3) * span; ctx.globalAlpha = 0.5 * fade; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * f.r * ease(u), Math.sin(a) * f.r * ease(u)); ctx.stroke(); }
    ctx.restore();
  },
  sk_dc_wave(ctx, f, t, sq) {
    const u = t - f.delay;
    if (u < 0) return;
    const d = Math.min(f.len, u * f.speed), done = u * f.speed >= f.len, fade = done ? 1 - clamp((u - f.len / f.speed) / 0.2) : 1;
    const x = f.x + f.ax * d, y = f.y + f.ay * d * sq - 24, base = Math.atan2(f.ay * sq, f.ax), ice = f.tone === "ice";
    ctx.save(); ctx.translate(x, y); ctx.rotate(base); ctx.globalAlpha = fade;
    ctx.shadowColor = ice ? ICE : FIRE; ctx.shadowBlur = 14;
    ctx.fillStyle = ice ? BLADE : f.side === 2 ? FIRE : RED;
    const w = f.w / 2;
    ctx.beginPath(); ctx.moveTo(-10, -w); ctx.quadraticCurveTo(16, 0, -10, w); ctx.quadraticCurveTo(4, 0, -10, -w); ctx.fill();
    ctx.strokeStyle = ice ? ICE : GOLD; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    if (!ice) for (let i = 0; i < 3; i++) petal(ctx, x - f.ax * (10 + i * 14), y - f.ay * (10 + i * 14) * sq + (i - 1) * 8, 8, 3, base + i, RED);
    if (ice && f.crys) {                                             // −200℃ 이하 — 지나간 자리에 0.25초 뒤 얼음 결정
      for (let c = 40; c <= d; c += 40) {
        const k = clamp((u - c / f.speed - 0.25) / 0.15), out = 1 - clamp((u - c / f.speed - 0.6) / 0.3);
        if (k <= 0 || out <= 0) continue;
        const cx = f.x + f.ax * c, cy = f.y + f.ay * c * sq;
        ctx.save(); ctx.globalAlpha = out; ctx.fillStyle = "#cfeeff"; ctx.strokeStyle = CRACK; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(cx - 7, cy); ctx.lineTo(cx, cy - 26 * k); ctx.lineTo(cx + 7, cy); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      }
    }
  },
  sk_dc_boom(ctx, f, t, sq) {
    const p = t / f.life, k = ease(p), fade = 1 - p, tone = f.tone;
    if (tone === "spark") { glow(ctx, f.x, f.y - 20, f.r * (0.6 + k), "rgba(255,180,90,0.9)", fade); return; }
    if (tone === "shatter") {
      ring(ctx, f.x, f.y, f.r * k, sq, BLADE, 3, fade);
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; ctx.save(); ctx.globalAlpha = fade; ctx.fillStyle = ICE; ctx.translate(f.x + Math.cos(a) * f.r * k, f.y - 20 + Math.sin(a) * f.r * k * sq); ctx.rotate(a); ctx.fillRect(-6, -2, 12, 4); ctx.restore(); }
      glow(ctx, f.x, f.y - 20, f.r, "rgba(200,240,255,0.95)", fade * 0.7); return;
    }
    const big = tone === "burn" ? 1 : tone === "burnLow" ? 0.6 : 0.8;
    glow(ctx, f.x, f.y - 14, f.r * (0.7 + k * 0.5), tone === "bloom" ? "rgba(255,70,70,0.9)" : "rgba(255,110,46,0.95)", fade * big);
    ring(ctx, f.x, f.y, f.r * k, sq, tone === "bloom" ? "#ff6a7a" : GOLD, 2.5, fade * big);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + f.x; petal(ctx, f.x + Math.cos(a) * f.r * k * 0.8, f.y - 10 + Math.sin(a) * f.r * k * 0.8 * sq - k * 12, 10 * fade + 2, 3, a, i % 2 ? RED : FIRE); }
  },
  sk_dc_pillar(ctx, f, t, sq) { const p = t / f.life; ring(ctx, f.x, f.y, f.r * ease(p * 2), sq, GOLD, 3, 1 - clamp((p - 0.4) / 0.6)); },
  sk_dc_cross(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f, p = t / f.life;
    for (const sd of [-1, 1]) { ctx.save(); ctx.globalAlpha = 1 - p; ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(h.x + sd * 10, h.y - 34, 26 * ease(p * 2), sd < 0 ? Math.PI * 0.6 : -Math.PI * 0.4, sd < 0 ? Math.PI * 1.4 : Math.PI * 0.4); ctx.stroke(); ctx.restore(); }
  },
  sk_dc_stem(ctx, f, t, sq) {
    const p = t / f.life;
    ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5; ctx.globalAlpha = 1 - clamp((p - 0.6) / 0.4);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + Math.cos(a) * f.r * ease(p * 1.6), f.y + Math.sin(a) * f.r * ease(p * 1.6) * sq); ctx.stroke(); }
    ctx.restore();
  },
  sk_dc_whirl(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f, fade = 1 - clamp((t - f.life + 0.25) / 0.25);
    ring(ctx, h.x, h.y - 6, f.r, sq, GOLD, 3, 0.8 * fade);                          // 바깥 테두리만 밝게 — 적의 예고가 보이게
    for (let i = 0; i < 14; i++) { const a = t * 9 + (i / 14) * Math.PI * 2, r = f.r * (0.55 + 0.4 * ((i * 7) % 5) / 5); petal(ctx, h.x + Math.cos(a) * r, h.y - 20 + Math.sin(a) * r * sq, 11, 4, a + Math.PI / 2, i % 2 ? RED : FIRE); }
  },
  sk_dc_close(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f, p = t / f.life;
    glow(ctx, h.x, h.y - 32, 40 * (1 - p) + 10, "rgba(255,210,122,0.95)", 1 - p);
  },
  sk_dc_phoenix(ctx, f, t, sq) {
    const u = t - f.delay;
    if (u < 0) { const k = clamp(t / f.delay); glow(ctx, f.x, f.y - 50, 60 * k, "rgba(255,90,46,0.9)", 0.6 * k); return; }
    const d = Math.min(f.len, u * f.speed), x = f.x + f.ax * d, y = f.y + f.ay * d * sq - 36, base = Math.atan2(f.ay * sq, f.ax), fade = d >= f.len ? 1 - clamp((u - f.len / f.speed) / 0.4) : 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(base); ctx.globalAlpha = fade;
    const flap = Math.sin(u * 16) * 0.3;
    for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) petal(ctx, -i * 4, 0, f.w * 0.5 - i * 3, 6, sd * (1.9 + flap - i * 0.12), i % 2 ? FIRE : RED);
    for (let i = 0; i < 5; i++) petal(ctx, -6, 0, 40 + i * 6, 4, Math.PI + (i - 2) * 0.12, i % 2 ? GOLD : FIRE);
    ctx.restore();
    glow(ctx, x, y, f.w * 0.7, "rgba(255,110,46,0.95)", 0.6 * fade);
  },
  sk_dc_petals(ctx, f, t) {
    const u = clamp(t / f.move);
    for (let i = 0; i < 16; i++) { const k = i / 16, x = f.x + (f.x1 - f.x) * Math.min(u, k), y = f.y + (f.y1 - f.y) * Math.min(u, k); petal(ctx, x + Math.sin(i * 3) * 12, y - 30 + Math.cos(i * 5) * 14, 9, 3, i + t * 6, i % 2 ? RED : FIRE); }
    if (t < f.boom) { ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = "#ff9b7a"; ctx.beginPath(); ctx.ellipse(f.x, f.y - 34, 13, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); if (f.emp) { ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = "#ff9b7a"; ctx.beginPath(); ctx.ellipse(f.x1, f.y1 - 34, 13, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); } }
  },
  sk_dc_fans(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f, fan = img("fan-l");
    if (t < f.wing - 0.3 && fan) {
      const out = t < f.from ? t / f.from : t < f.from + f.span ? 1 : 1 - clamp((t - f.from - f.span) / 0.5);
      for (const sd of [-1, 1]) {
        const a = t * 7 * sd + (sd < 0 ? Math.PI : 0), r = 170 * out;
        const x = h.x + Math.cos(a) * r, y = h.y - 30 + Math.sin(a) * r * sq;
        ctx.save(); ctx.translate(x, y); ctx.rotate(t * 18 * sd); ctx.drawImage(fan, -18, -14, 36, 27); ctx.restore();
        glow(ctx, x, y, 30, "rgba(255,120,60,0.9)", 0.4);
      }
    }
    if (t >= f.wing - 0.1) {
      const p = clamp((t - f.wing + 0.1) / 0.5), base = Math.atan2(f.ay, f.ax), span = (f.arc * Math.PI) / 360;
      ctx.save(); ctx.translate(h.x, h.y - 20); ctx.scale(1, sq); ctx.globalAlpha = 1 - p;
      for (const sd of [-1, 1]) for (let i = 0; i < 9; i++) petal(ctx, 0, 0, f.r * ease(p * 2) * (1 - i * 0.05), 10, base + sd * span * (i / 9), i % 2 ? GOLD : RED);
      ctx.restore();
    }
  },
  sk_dc_ring(ctx, f, t, sq) {
    const pre = f.at || 0, u = t - pre;
    if (u < 0) { const k = clamp(t / Math.max(0.1, pre)); ring(ctx, f.x, f.y, f.r * k, sq, f.tone === "ice" ? ICE : GOLD, 1, 0.4); return; }
    const p = clamp(u / Math.max(0.2, f.life - pre)), k = ease(p);
    if (f.tone === "ice") {
      ring(ctx, f.x, f.y, f.r * k, sq, BLADE, 4, 1 - p);
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; plum(ctx, f.x + Math.cos(a) * f.r * k, f.y + Math.sin(a) * f.r * k * sq, 7, 1 - p); }
      if ((f.tier || 0) >= 7) glow(ctx, f.x, f.y - 30, f.r * 1.6, "rgba(255,255,255,0.9)", 0.4 * (1 - p));
      return;
    }
    ring(ctx, f.x, f.y, f.r * k, sq, GOLD, 3, 1 - p);
    glow(ctx, f.x, f.y - 20, f.r * k, "rgba(255,90,46,0.9)", 0.5 * (1 - p));
  },
  sk_dc_cut(ctx, f, t, sq) {
    const u = clamp((t - f.at * 0.4) / (f.at * 0.8)), fade = 1 - clamp((t - f.at) / 0.25), base = Math.atan2(f.ay, f.ax), span = Math.min(Math.PI, (f.arc * Math.PI) / 360);
    const dir = f.side % 2 ? -1 : 1, a0 = base - span * dir, a1 = a0 + 2 * span * dir * ease(u);
    ctx.save(); ctx.translate(f.x, f.y - 24); ctx.scale(1, sq * 1.2);
    ctx.shadowColor = ICE; ctx.shadowBlur = 12; ctx.globalAlpha = fade; ctx.strokeStyle = BLADE; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, f.r * 0.85, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke();
    ctx.strokeStyle = ICE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, f.r * 0.7, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke();
    ctx.restore();
  },
  sk_dc_dance(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f;
    for (let i = 0; i < f.n; i++) {
      const at = (f.span * i) / f.n, k = (t - at) / 0.18;
      if (k < 0 || k > 1.4) continue;
      const a = i * 2.4;
      ctx.save(); ctx.translate(h.x, h.y - 24); ctx.scale(1, sq * 1.2); ctx.globalAlpha = 1 - clamp(k - 0.4); ctx.strokeStyle = BLADE; ctx.lineWidth = 4; ctx.shadowColor = ICE; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(0, 0, f.r * 0.85, a, a + 2.2 * ease(k)); ctx.stroke(); ctx.restore();
    }
    if (t >= f.moon - 0.1) { const p = clamp((t - f.moon + 0.1) / 0.4); ring(ctx, h.x, h.y - 10, f.mr * ease(p), sq, BLADE, 6, 1 - p); glow(ctx, h.x, h.y - 20, f.mr, "rgba(230,248,255,0.9)", 0.4 * (1 - p)); }
  },
  sk_dc_icebloom(ctx, f, t, sq) {
    if (t < f.at) {
      const k = clamp((t - 0.1) / (f.at - 0.1));
      ctx.save(); ctx.strokeStyle = ICE; ctx.lineWidth = 2; ctx.globalAlpha = 0.8;
      for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + Math.cos(a) * f.r * k, f.y + Math.sin(a) * f.r * k * sq); ctx.stroke(); }
      ctx.restore(); ring(ctx, f.x, f.y, f.r, sq, ICE, 1, 0.35 * k); return;
    }
    const p = clamp((t - f.at) / (f.life - f.at)), fade = 1 - p;
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; ctx.save(); ctx.globalAlpha = 0.3 * fade; ctx.fillStyle = "#eef8ff"; ctx.beginPath(); ctx.ellipse(f.x + Math.cos(a) * f.r * 0.55, f.y + Math.sin(a) * f.r * 0.55 * sq, f.r * 0.45, f.r * 0.45 * sq, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    ring(ctx, f.x, f.y, f.r, sq, BLADE, 4, fade);
    glow(ctx, f.x, f.y - 10, f.r, "rgba(200,240,255,0.9)", 0.5 * fade);
  },
  sk_dc_shard(ctx, f, t) {
    const u = clamp(t / f.life), x = f.x + (f.tx - f.x) * u, y = f.y + (f.ty - f.y) * u;
    for (let i = 0; i < 4; i++) sword(ctx, x - i * 6, y + (i - 1.5) * 6, 18, Math.atan2(f.ty - f.y, f.tx - f.x), 1 - u * 0.5);
  },
  sk_dc_rain(ctx, f, t, sq) {
    const fade = 1 - clamp((t - f.boom) / 0.6);
    ring(ctx, f.x, f.y, f.r, sq, ICE, 1.5, 0.5 * fade);
    for (const s of f.sw) {
      const pre = clamp(t / 0.5);
      plum(ctx, s.x, s.y - 150, 8 * pre, 0.9 * fade * (t < s.at ? 1 : 0.5));
      if (t < s.at - 0.3) { ring(ctx, s.x, s.y, f.sr * pre, sq, BLADE, 1, 0.3); continue; }
      const k = clamp((t - s.at + 0.3) / 0.3);
      if (k < 1) sword(ctx, s.x, s.y - 150 + 150 * k, 46, Math.PI / 2, 1);
      else { ctx.save(); ctx.globalAlpha = fade; ctx.strokeStyle = BLADE; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x, s.y - 40); ctx.stroke(); ctx.restore(); }
      if (k >= 1 && t < s.at + 0.2) glow(ctx, s.x, s.y, f.sr, "rgba(200,240,255,0.9)", 0.6);
    }
    if (t >= f.boom) { const p = clamp((t - f.boom) / 0.6); ring(ctx, f.x, f.y, f.r * ease(p * 1.5), sq, BLADE, 5, 1 - p); glow(ctx, f.x, f.y - 20, f.r, "rgba(220,246,255,0.95)", 0.6 * (1 - p)); }
  },
  sk_dc_execute(ctx, f, t) {
    if (t < f.dash + 0.15) { ctx.save(); ctx.globalAlpha = 0.7; ctx.strokeStyle = BLADE; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(f.hx, f.hy - 30); ctx.lineTo(f.hx + (f.px - f.hx) * clamp(t / f.dash), f.hy - 30 + (f.py - f.hy) * clamp(t / f.dash)); ctx.stroke(); ctx.restore(); }
    if (t >= f.dash && t < f.at) {                                    // 상처를 따라 번지는 얼음
      const k = clamp((t - f.dash) / (f.at - f.dash));
      ctx.save(); ctx.strokeStyle = ICE; ctx.lineWidth = 2; ctx.globalAlpha = 0.9;
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(f.x, f.y - 24); ctx.lineTo(f.x + Math.cos(a) * 30 * k, f.y - 24 + Math.sin(a) * 30 * k); ctx.stroke(); }
      ctx.restore(); glow(ctx, f.x, f.y - 24, 30 * k + 10, "rgba(153,224,255,0.9)", 0.5);
    }
  },
  sk_dc_mist(ctx, f, t) {
    const u = clamp(t / f.move), fade = 1 - clamp((t - f.move) / f.trail);
    for (let i = 0; i < 10; i++) { const k = (i / 10) * u; glow(ctx, f.x + (f.x1 - f.x) * k, f.y - 26 + (f.y1 - f.y) * k, 22, "rgba(230,246,255,0.9)", 0.35 * fade); }
    if (t >= f.hit && t < f.hit + 0.25) { ctx.save(); ctx.globalAlpha = 1 - (t - f.hit) / 0.25; ctx.strokeStyle = BLADE; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(f.x, f.y - 26); ctx.lineTo(f.x1, f.y1 - 26); ctx.stroke(); ctx.restore(); }
  },
  sk_dc_iai(ctx, f, t, sq) {
    const tier = f.tier || 0;
    if (t >= f.from && t < f.to + 0.1) { ctx.save(); ctx.globalAlpha = 0.8; ctx.strokeStyle = BLADE; ctx.lineWidth = 5; ctx.shadowColor = ICE; ctx.shadowBlur = 14; ctx.beginPath(); ctx.moveTo(f.x, f.y - 26); ctx.lineTo(f.x + (f.x1 - f.x) * clamp((t - f.from) / (f.to - f.from)), f.y - 26 + (f.y1 - f.y) * clamp((t - f.from) / (f.to - f.from))); ctx.stroke(); ctx.restore(); }
    if (tier >= 1 && t >= f.to) { ctx.save(); ctx.globalAlpha = 0.25 * (1 - clamp((t - f.at) / 0.6)); ctx.fillStyle = "#e6f6ff"; ctx.lineWidth = f.w * sq; ctx.strokeStyle = "#e6f6ff"; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x1, f.y1); ctx.stroke(); ctx.restore(); }   // 0℃ 부터 길에 서리
    if (t >= f.to && t < f.at + 0.3) {                               // 흰 선 — 시전 온도 줄 수(판정은 경로 안만)
      const k = clamp((t - f.to) / (f.at - f.to)), px = -f.ay, py = f.ax, n = f.n, spread = n >= 24 ? f.w * 2.2 : f.w * 0.5, fade = t > f.at ? 1 - (t - f.at) / 0.3 : 1;
      for (let i = 0; i < n; i++) {
        const o = n === 1 ? 0 : (i / (n - 1) - 0.5) * spread, tilt = n === 1 ? 0 : ((i * 37) % 11 - 5) * 0.012, ex = f.x1 + f.ax * 40, ey = f.y1 + f.ay * 40 * sq;
        ctx.save(); ctx.globalAlpha = fade * (0.4 + 0.6 * clamp(k * n - i * 0.6)); ctx.strokeStyle = BLADE; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(f.x - f.ax * 40 + px * o, f.y - 26 - f.ay * 40 * sq + py * o * sq + tilt * 100); ctx.lineTo(ex + px * o, ey - 26 + py * o * sq - tilt * 100); ctx.stroke(); ctx.restore();
      }
    }
    if (t >= f.at) {                                                  // 납도 — 일제히 파쇄
      const p = clamp((t - f.at) / 0.6);
      for (let i = 0; i <= 6; i++) { const k = i / 6, x = f.x + (f.x1 - f.x) * k, y = f.y + (f.y1 - f.y) * k; glow(ctx, x, y - 20, f.w * 0.6, "rgba(220,246,255,0.95)", 0.6 * (1 - p)); }
      if (tier >= 5) { ctx.save(); ctx.globalAlpha = 1 - p; ctx.strokeStyle = CRACK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(f.x, f.y); for (let i = 1; i <= 8; i++) ctx.lineTo(f.x + (f.x1 - f.x) * (i / 8) + Math.sin(i * 7) * 10, f.y + (f.y1 - f.y) * (i / 8) + Math.cos(i * 5) * 6); ctx.stroke(); ctx.restore(); }
      if (tier >= 6) glow(ctx, f.x1, f.y1 - 20, 90, "rgba(230,248,255,0.95)", 0.8 * (1 - p));
    }
  },
};
/* ── pixelfx 겹 — 코드 도형 위에 크게 겹친다. 판정 시각(at · boom …)에 맞춘다 ── */
const pos = (f, d, sq) => [f.x + f.ax * d, f.y + f.ay * d * sq];
const LAYER = {
  sk_dc_ember(ctx, f, t) {
    const u = clamp(t / f.at), x = f.x + (f.tx - f.x) * u, y = f.y + (f.ty - f.y) * u - Math.sin(u * Math.PI) * 18;
    if (t < f.at) pfx(ctx, "fl_bolt", t, x, y, 0.75, { rot: Math.atan2(f.ty - f.y, f.tx - f.x), mid: true });
    else { pfx(ctx, "fl_cross", t - f.at, f.tx, f.ty, 0.75, { mid: true, fy: f.side === 1 }); pfx(ctx, "fl_slash", t - f.at, f.tx, f.ty, 0.6, { mid: true, fx: f.side === 1 }); }
  },
  sk_dc_fan(ctx, f, t, sq) {
    const [x, y] = pos(f, f.r * 0.45, sq), o = aimOpt(f.ax, f.ay, sq);
    pfx(ctx, "fl_slash", t - f.at * 0.3, x, y - 20, f.r / 260, { ...o, mid: true, echo: 0 });   // 평타 — 잔상 없이 조준 방향으로만(12월 19일 사용자 「평타가 이상해」)
    pfx(ctx, "fl_breath", t, f.x, f.y - 20, f.r / 190, { ...o, a: 1 - clamp((t - f.at) / 0.3), echo: 0 });
    pfx(ctx, "fl_cross", t - f.at, x, y - 20, f.r / 200, { mid: true, echo: 1 });
  },
  sk_dc_wave(ctx, f, t, sq) {
    const u = t - f.delay;
    if (u < 0) return;
    const d = Math.min(f.len, u * f.speed), [x, y0] = pos(f, d, sq), y = y0 - 24, o = aimOpt(f.ax, f.ay, sq), ice = f.tone === "ice";
    const fade = u * f.speed >= f.len ? 1 - clamp((u - f.len / f.speed) / 0.25) : 1;
    pfx(ctx, ice ? "fr_lance" : "fl_bolt", u, x, y, f.w / (ice ? 34 : 30), { rot: Math.atan2(f.ay * sq, f.ax), mid: true, a: fade });
    pfx(ctx, ice ? "fr_slash" : "fl_slash", (u * 0.6) % 0.4, x, y, f.w / 55, { ...o, mid: true, a: fade, fy: f.side === 1 });
    if (ice && f.crys) pfx(ctx, "fr_spikes", u - 0.2, f.x, f.y, Math.min(f.len, 260) / 230, { ...o, a: 0.9 });
  },
  sk_dc_boom(ctx, f, t, sq) {
    const tone = f.tone;
    if (tone === "spark") { pfx(ctx, "fl_cross", t, f.x, f.y - 20, 0.6, { mid: true, fx: f.x % 2 > 1 }); return; }
    if (tone === "shatter") { pfx(ctx, "fr_shatter", t, f.x - f.r * 0.3, f.y, f.r / 70); pfx(ctx, "fr_flake", t, f.x, f.y - 20, f.r / 50, { mid: true }); pfx(ctx, "fr_cross", t, f.x, f.y - 24, f.r / 60, { mid: true }); return; }
    if (tone === "bloom") { pfx(ctx, "fl_firework", t * 1.6, f.x, f.y - 30, f.r / 85, { mid: true }); pfx(ctx, "fl_bloom", 0.6 + t * 2, f.x, f.y, f.r / 70, { a: 0.9 }); return; }
    const big = tone === "burn" ? 1 : 0.7;
    pfx(ctx, "fl_firework", t * 1.8, f.x, f.y - 30, (f.r / 80) * big, { mid: true });
    pfx(ctx, "fl_ring", t * 1.5, f.x, f.y, (f.r / 100) * big, { sy: sq / 0.6, a: 0.9 });
    pfx(ctx, "fl_breath", t, f.x, f.y - 12, (f.r / 110) * big, { fx: f.x % 2 > 1, a: 1 - clamp(t / 0.5) });
  },
  sk_dc_pillar(ctx, f, t) {
    pfx(ctx, "fl_breath", t, f.x - 10, f.y - 14, f.r / 70, { a: 1 - clamp((t - 0.5) / 0.3) });                 // 오른쪽으로 길게
    pfx(ctx, "fl_breath", t - 0.05, f.x + 10, f.y - 8, f.r / 95, { fx: true, a: 1 - clamp((t - 0.45) / 0.3) });   // 왼쪽은 짧게(비대칭)
    pfx(ctx, "fl_ring", t * 1.4, f.x, f.y, f.r / 70);
  },
  sk_dc_cross(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f;
    pfx(ctx, "fl_cross", t, h.x, h.y - 34, 1.5, { mid: true });
    pfx(ctx, "fl_cross", t - 0.06, h.x, h.y - 34, 1.5, { mid: true, fx: true });
    pfx(ctx, "fl_leaf", t, h.x, h.y, 1.2, { a: 1 - t / f.life });
  },
  sk_dc_stem(ctx, f, t) { pfx(ctx, "fl_bloom", t * 1.4, f.x, f.y, 1.1); },
  sk_dc_whirl(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f, fade = 1 - clamp((t - f.life + 0.25) / 0.25);
    pfx(ctx, "fl_leaf", t, h.x, h.y + 4, f.r / 48, { a: fade, sy: 0.85 });
    pfx(ctx, "fl_storm", t, h.x, h.y, f.r / 95, { a: 0.55 * fade });
    pfx(ctx, "fl_spin", t % 0.35, h.x, h.y - 20, f.r / 88, { mid: true, a: fade, fx: Math.floor(t / 0.35) % 2 === 1 });
  },
  sk_dc_close(ctx, f, t, sq, g) { const h = heroOf(g, f) || f; pfx(ctx, "fl_out", t, h.x, h.y, 1.4); pfx(ctx, "fl_firework", t * 2 + 0.3, h.x, h.y - 40, 0.9, { mid: true }); },
  sk_dc_phoenix(ctx, f, t, sq, g) {
    const u = t - f.delay, h = heroOf(g, f) || f;
    if (u < 0) { pfx(ctx, "fl_storm", t, h.x, h.y, 1.4, { a: clamp(t / f.delay) }); pfx(ctx, "fl_leaf", t, h.x, h.y, 1.6); return; }
    const d = Math.min(f.len, u * f.speed), [x, y0] = pos(f, d, sq), y = y0 - 36, end = u - f.len / f.speed, fade = end > 0 ? 1 - clamp(end / 0.4) : 1;
    pfx(ctx, "fl_bolt", u, x, y, f.w / 30, { rot: Math.atan2(f.ay * sq, f.ax), mid: true, a: fade });
    pfx(ctx, "fl_breath", u, x, y, f.w / 60, { ...aimOpt(-f.ax, -f.ay, sq), a: 0.7 * fade });
    if (end > 0) pfx(ctx, "fl_firework", end * 1.6, x, y, f.w / 60, { mid: true });
  },
  sk_dc_petals(ctx, f, t) {
    pfx(ctx, "fl_out", t, f.x, f.y, 1.5);
    pfx(ctx, "fl_in", t - f.move * 0.6, f.x1, f.y1, 1.5);
    const u = clamp(t / f.move); pfx(ctx, "fl_leaf", t, f.x + (f.x1 - f.x) * u, f.y + (f.y1 - f.y) * u, 1.1, { a: 1 - clamp((t - f.move) / 0.3) });
    if (t >= f.boom) pfx(ctx, "fl_firework", (t - f.boom) * 2, f.x, f.y - 30, f.r / 80, { mid: true });
  },
  sk_dc_fans(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f;
    if (t < f.wing) { pfx(ctx, "fl_spin", t % 0.3, h.x, h.y - 24, 1.8, { mid: true, fx: Math.floor(t / 0.3) % 2 === 1 }); pfx(ctx, "fl_leaf", t, h.x, h.y, 2.2, { a: 0.8 }); }
    else {
      const o = aimOpt(f.ax, f.ay, sq), u = t - f.wing;
      pfx(ctx, "fl_breath", u, h.x, h.y - 24, f.r / 140, o);
      pfx(ctx, "fl_firework", u * 1.6, h.x + f.ax * f.r * 0.5, h.y - 30 + f.ay * f.r * 0.5 * sq, f.r / 110, { mid: true });
    }
  },
  sk_dc_ring(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f, pre = f.at || 0, u = t - pre;
    if (f.tone === "ice") {
      if (u < 0) { pfx(ctx, "fr_vortex", t, h.x, h.y, 1.4, { a: clamp(t / Math.max(0.1, pre)) }); return; }
      pfx(ctx, "fr_nova", u, f.x, f.y, f.r / 140, { sy: sq / 0.6, a: 0.85 });
      pfx(ctx, "fr_flake", u, f.x, f.y - 30, f.r / 110, { mid: true, a: 0.75 });
      if ((f.tier || 0) >= 7) pfx(ctx, "fr_vortex", u, f.x, f.y, f.r / 70, { a: 0.7 * (1 - clamp(u / 0.7)) });
      return;
    }
    pfx(ctx, "fl_ring", t * 1.4, f.x, f.y, f.r / 85, { sy: sq / 0.6 });
    pfx(ctx, "fl_storm", t, h.x, h.y, 1.8, { a: 0.8 * (1 - clamp(t / f.life)) });
    pfx(ctx, "fl_firework", t * 1.4, h.x, h.y - 60, f.r / 90, { mid: true });
  },
  sk_dc_cut(ctx, f, t, sq) {
    const [x, y] = pos(f, f.r * 0.4, sq), o = aimOpt(f.ax, f.ay, sq);
    if (f.arc >= 360) { pfx(ctx, "fr_spin", t - f.at * 0.5, f.x, f.y - 20, f.r / 105, { mid: true, echo: 0 }); return; }   // 3타 — 몸 둘레 한 바퀴
    pfx(ctx, "fr_slash", t - f.at * 0.4, x, y - 24, f.r / 120, { ...o, mid: true, fy: f.side % 2 === 1, echo: 0 });   // 평타 — 잔상 없이 조준 방향으로만
  },
  sk_dc_dance(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f;
    for (let i = 0; i < f.n; i++) {
      const at = (f.span * i) / f.n, a = i * 2.4;
      if (t < at || t > at + 0.5) continue;
      pfx(ctx, i % 2 ? "fr_slash" : "fr_flurry", t - at, h.x + Math.cos(a) * f.r * 0.45, h.y - 24 + Math.sin(a) * f.r * 0.45 * sq, f.r / 70, { mid: true, rot: a, fy: i % 2 === 1 });
    }
    if (t >= f.moon - 0.1) { const u = t - f.moon + 0.1; pfx(ctx, "fr_spin", u, h.x, h.y - 10, f.mr / 85, { mid: true }); pfx(ctx, "fr_nova", u, h.x, h.y, f.mr / 130, { sy: sq / 0.6 }); }
  },
  sk_dc_icebloom(ctx, f, t, sq) {
    if (t < f.at) { pfx(ctx, "fr_crystal", t, f.x, f.y, 1.3, { a: clamp(t / f.at) }); return; }
    const u = t - f.at;
    pfx(ctx, "fr_nova", u, f.x, f.y, f.r / 120, { sy: sq / 0.6, a: 0.85 });
    pfx(ctx, "fr_flake", u, f.x, f.y - 20, f.r / 85, { mid: true, a: 0.8 });
  },
  sk_dc_shard(ctx, f, t) {
    const u = clamp(t / f.life);
    pfx(ctx, "fr_lance", t, f.x + (f.tx - f.x) * u, f.y + (f.ty - f.y) * u, 0.7, { rot: Math.atan2(f.ty - f.y, f.tx - f.x), mid: true });
  },
  sk_dc_rain(ctx, f, t, sq) {
    if (t < f.boom) pfx(ctx, "fr_star", t % 2, f.x, f.y, f.r / 100, { a: 0.9 });
    for (const s of f.sw) { pfx(ctx, "fr_icicle", t - s.at + 0.5, s.x, s.y, f.sr / 45); pfx(ctx, "fr_shatter", t - s.at, s.x - f.sr * 0.3, s.y, f.sr / 70, { a: 0.9 }); }
    if (t >= f.boom) { pfx(ctx, "fr_nova", t - f.boom, f.x, f.y, f.r / 115, { sy: sq / 0.6 }); pfx(ctx, "fr_flake", t - f.boom, f.x, f.y - 30, f.r / 55, { mid: true }); }
  },
  sk_dc_execute(ctx, f, t, sq) {
    const ax = f.px - f.hx, ay = f.py - f.hy, d = Math.hypot(ax, ay) || 1;
    pfx(ctx, "fr_thrust", t, f.hx, f.hy - 30, Math.max(0.8, d / 150), { ...aimOpt(ax / d, ay / d / (sq || 1), sq) });
    if (t >= f.dash) pfx(ctx, "fr_crystal", t, f.x, f.y - 10, 1.2, { a: 1 - clamp((t - f.at) / 0.2) });
  },
  sk_dc_mist(ctx, f, t) {
    pfx(ctx, "fr_out", t, f.x, f.y, 1.6);
    pfx(ctx, "fr_in", t - f.move * 0.5, f.x1, f.y1, 1.6);
    if (t >= f.hit) { const dx = f.x1 - f.x, dy = f.y1 - f.y, d = Math.hypot(dx, dy) || 1; pfx(ctx, "fr_line", t - f.hit, (f.x + f.x1) / 2, (f.y + f.y1) / 2 - 26, Math.max(0.5, d / 300), { rot: Math.atan2(dy, dx), sy: 1.4, mid: true }); }
  },
  sk_dc_iai(ctx, f, t, sq) {
    const tier = f.tier || 0, dx = f.x1 - f.x, dy = f.y1 - f.y, d = Math.hypot(dx, dy) || 1, rot = Math.atan2(dy, dx), mx = (f.x + f.x1) / 2, my = (f.y + f.y1) / 2 - 26;
    if (t >= f.from && t < f.to + 0.3) { pfx(ctx, "fr_out", t - f.from, f.x, f.y, 1.5); pfx(ctx, "fr_in", t - f.to + 0.2, f.x1, f.y1, 1.5); }
    if (t >= f.to) {
      const lines = Math.min(3, 1 + Math.floor(f.n / 8));   // 시전 온도가 낮을수록 줄이 늘어난다(가는 흰 선은 코드가 따로 긋는다)
      for (let i = 0; i < lines; i++) pfx(ctx, "fr_line", t - f.to - i * 0.05, mx, my + (i - (lines - 1) / 2) * f.w * 0.3 * sq, d / 330, { rot: rot + (i - (lines - 1) / 2) * 0.03, sy: 0.7, mid: true, a: 0.75 });
    }
    if (t >= f.at) {
      const u = t - f.at;
      for (let i = 0; i <= 4; i++) { const k = i / 4; pfx(ctx, "fr_shatter", u - i * 0.03, f.x + dx * k - 20, f.y + dy * k, f.w / 110, { a: 0.85 }); }
      if (tier >= 5) pfx(ctx, "fr_nova", u, f.x1, f.y1, 1.2 + tier * 0.1, { sy: sq / 0.6 });
      if (tier >= 6) pfx(ctx, "fr_flake", u, f.x1, f.y1 - 30, 1.6, { mid: true, a: 0.8 });
    }
  },
};
/* ── 입자 겹 — 기술마다 불씨 · 꽃잎 조각 · 얼음 조각을 수십~수백 개 뿌린다. 쏠림 방향(dir)과 여러 덩이로 비대칭을 만든다 ── */
const ang = (ax, ay, sq) => Math.atan2(ay * sq, ax);
const PART = {
  sk_dc_ember(ctx, f, t) {
    const u = clamp(t / f.at), x = f.x + (f.tx - f.x) * u, y = f.y + (f.ty - f.y) * u - Math.sin(u * Math.PI) * 18;
    if (t < f.at) { stream(ctx, f.x, f.y, x, y, t, 46, f.side + 3, { w: 14, head: 1, life: 0.35 }); cloud(ctx, x, y, 12, 26, f.side, FP); }
    else { const d = Math.atan2(f.ty - f.y, f.tx - f.x); burst(ctx, f.tx, f.ty, 70, t - f.at, 90, f.tx, { dir: d, spread: 2.2, rise: 0.9 }); burst(ctx, f.tx + 10, f.ty - 8, 34, t - f.at - 0.04, 40, f.ty, { smax: 7 }); }
  },
  sk_dc_fan(ctx, f, t, sq) {
    const u = t - f.at * 0.3, d = ang(f.ax, f.ay, sq), span = (f.arc * Math.PI) / 360;
    for (let j = 0; j < 4; j++) {   // 부채 끝 — 조준선 둘레 네 덩이(가운데로 몰린다)
      const a = d + (j / 3 - 0.5) * span * 0.9, rr = f.r * (0.35 + 0.3 * hr(j, 8));
      burst(ctx, f.x + Math.cos(a) * rr, f.y - 20 + Math.sin(a) * rr * sq, f.r * 0.16, u - j * 0.03, 30, j * 17 + 5, { dir: d, spread: 1.2, rise: 0.6 });
    }
    stream(ctx, f.x, f.y - 20, f.x + Math.cos(d) * f.r, f.y - 20 + Math.sin(d) * f.r * sq, u, 70, 13, { w: f.r * 0.5, life: 0.45 });
  },
  sk_dc_wave(ctx, f, t, sq) {
    const u = t - f.delay;
    if (u < 0) return;
    const d = Math.min(f.len, u * f.speed), x = f.x + f.ax * d, y = f.y + f.ay * d * sq - 24, ice = f.tone === "ice", pal = ice ? IP : FP;
    stream(ctx, f.x, f.y - 24, x, y, u, ice ? 110 : 140, f.side * 7 + 1, { pal, w: f.w * 0.9, head: 1, life: ice ? 0.6 : 0.45, rise: ice ? 0.1 : 0.8, sparkle: ice ? 0.4 : 0 });
    if (d < f.len) burst(ctx, x, y, f.w * 0.9, (u * 3) % 0.3, 60, Math.floor(u * 10) + f.side, { pal, dir: ang(-f.ax, -f.ay, sq), spread: 1.4, rise: ice ? 0 : 0.6, life: 0.3, sparkle: ice ? 0.5 : 0 });
    else burst(ctx, x, y, f.w * 1.6, u - f.len / f.speed, 120, f.len, { pal, sparkle: ice ? 0.5 : 0 });
  },
  sk_dc_boom(ctx, f, t, sq) {
    const tone = f.tone, sd = f.x * 0.37 + f.y;
    if (tone === "spark") { burst(ctx, f.x, f.y - 20, 95, t, 95, sd, { dir: hr(sd) * TAU, spread: 3, smax: 7 }); burst(ctx, f.x + 12, f.y - 34, 45, t - 0.05, 40, sd + 1, { rise: 1.4 }); return; }
    if (tone === "shatter") {
      burst(ctx, f.x, f.y - 24, f.r * 1.5, t, 170, sd, { pal: IP, rise: -0.2, smax: 7, sparkle: 0.45, sq: 0.8 });
      burst(ctx, f.x + f.r * 0.3, f.y - 40, f.r * 0.8, t - 0.05, 70, sd + 1, { pal: IP, dir: -0.6, spread: 2, sparkle: 0.6 });
      return;
    }
    const big = tone === "burn" ? 1 : tone === "bloom" ? 0.9 : 0.65, R = f.r * 1.5 * big;
    burst(ctx, f.x, f.y - 16, R, t, Math.round(200 * big), sd, { rise: 1.2, smax: 8, sq });
    burst(ctx, f.x + R * 0.25, f.y - 30, R * 0.55, t - 0.06, Math.round(80 * big), sd + 2, { dir: -1.9, spread: 1.6, rise: 1.6 });   // 한쪽 위로 치솟는 덩이
    burst(ctx, f.x - R * 0.2, f.y - 6, R * 0.4, t - 0.1, Math.round(50 * big), sd + 4, { dir: 2.6, spread: 1.2 });
  },
  sk_dc_pillar(ctx, f, t) {
    const R = f.r;
    for (let j = 0; j < 4; j++) burst(ctx, f.x + (hr(j, 5) - 0.45) * R * 0.4, f.y - 10, R * (1.6 + 0.8 * hr(j, 3)) * (j % 2 ? 0.7 : 1), t - j * 0.05, 90, f.x + j * 11, { dir: j % 2 ? Math.PI - 0.1 : -0.12, spread: 0.7, rise: 0.4, smax: 8, sq: 1, life: 0.8 });   // 좌우로 뿜는다(오른쪽이 더 길다)
    burst(ctx, f.x, f.y, R * 1.3, t, 110, f.y, { rise: 0.2, sq: 0.6 });
  },
  sk_dc_cross(ctx, f, t, sq, g) { const h = heroOf(g, f) || f; burst(ctx, h.x, h.y - 34, 130, t, 160, h.x, { rise: 0.9, smax: 7 }); burst(ctx, h.x + 30, h.y - 50, 70, t - 0.08, 60, h.y, { dir: -0.7, spread: 1.4 }); },
  sk_dc_stem(ctx, f, t) { burst(ctx, f.x, f.y - 6, f.r * 1.2, t, 90, f.x, { rise: 0.5 }); },
  sk_dc_whirl(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f, fade = 1 - clamp((t - f.life + 0.25) / 0.25), n = Math.round(220 * fade);
    orbit(ctx, h.x, h.y - 10, f.r * 1.1, t, n, 31, { sq, h: 110, spin: 4.5, smax: 6 });
    burst(ctx, h.x, h.y - 20, f.r, t % 0.4, Math.round(70 * fade), Math.floor(t / 0.4), { dir: t * 9, spread: 2.4, rise: 0.8 });
  },
  sk_dc_close(ctx, f, t, sq, g) { const h = heroOf(g, f) || f; burst(ctx, h.x, h.y - 30, 160, t, 180, h.x + 5, { rise: 1.3, smax: 7 }); },
  sk_dc_phoenix(ctx, f, t, sq, g) {
    const u = t - f.delay, h = heroOf(g, f) || f;
    if (u < 0) { orbit(ctx, h.x, h.y, 90, t, 160, 41, { sq, h: 150, spin: 5, smax: 6 }); return; }
    const d = Math.min(f.len, u * f.speed), x = f.x + f.ax * d, y = f.y + f.ay * d * sq - 36, end = u - f.len / f.speed;
    stream(ctx, f.x, f.y - 36, x, y, u, 320, 51, { w: f.w * 1.6, life: 0.6, rise: 1.2, smax: 7 });
    if (end < 0) { const a = ang(f.ax, f.ay, sq); for (const sd of [-1, 1]) burst(ctx, x, y, f.w * (sd < 0 ? 1.3 : 0.9), (u * 4) % 0.25, 70, Math.floor(u * 8) + sd, { dir: a + Math.PI + sd * 1.1, spread: 0.9, life: 0.25, smax: 7 }); }   // 날개 — 좌우 길이가 다르다
    else burst(ctx, x, y, f.w * 2.6, end, 320, 77, { rise: 1.4, smax: 9 });
  },
  sk_dc_petals(ctx, f, t) {
    stream(ctx, f.x, f.y - 30, f.x1, f.y1 - 30, t, 160, 61, { w: 50, head: clamp(t / f.move), life: 0.7, rise: 0.8 });
    if (t >= f.boom) burst(ctx, f.x, f.y - 30, f.r * 1.5, t - f.boom, 200, 62, { rise: 1.2, smax: 8 });
  },
  sk_dc_fans(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f;
    if (t < f.wing) orbit(ctx, h.x, h.y - 10, 200, t, 240, 71, { sq, h: 120, spin: 6, smax: 6 });
    else { const u = t - f.wing, a = ang(f.ax, f.ay, sq), span = (f.arc * Math.PI) / 360; burst(ctx, h.x, h.y - 24, f.r * 1.2, u, 380, 72, { dir: a, spread: span * 2.2, rise: 0.8, smax: 8, life: 0.8 }); burst(ctx, h.x, h.y - 24, f.r * 0.5, u, 90, 73, { rise: 1.5 }); }
  },
  sk_dc_ring(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f, pre = f.at || 0, u = t - pre, ice = f.tone === "ice", pal = ice ? IP : FP;
    if (u < 0) { orbit(ctx, h.x, h.y, 120 * (1 - clamp(t / Math.max(0.1, pre))) + 40, t, 160, 81, { pal, sq, h: ice ? 40 : 120, spin: 7, sparkle: ice ? 0.5 : 0 }); return; }
    burst(ctx, f.x, f.y - 20, f.r * 1.3, u, ice ? 300 : 340, 82, { pal, rise: ice ? 0.1 : 1.3, smax: 8, sq, sparkle: ice ? 0.5 : 0, life: 1 });
    burst(ctx, f.x + f.r * 0.2, f.y - 60, f.r * 0.7, u - 0.08, 120, 83, { pal, dir: -1.6, spread: 1.8, rise: ice ? 0.2 : 1.8, sparkle: ice ? 0.6 : 0 });
    if (!ice) orbit(ctx, h.x, h.y, f.r * 0.7, t, Math.round(160 * (1 - clamp(u / 0.7))), 84, { sq, h: 200, spin: 4, smax: 7 });
  },
  sk_dc_cut(ctx, f, t, sq) {
    const u = t - f.at * 0.4, a = ang(f.ax, f.ay, sq);
    if (f.arc >= 360) { burst(ctx, f.x, f.y - 22, f.r * 1.1, u, 110, 95, { pal: IP, rise: -0.1, sparkle: 0.5, sq }); return; }
    burst(ctx, f.x + f.ax * f.r * 0.5, f.y - 24 + f.ay * f.r * 0.5 * sq, f.r * 0.8, u, 80, f.side + 90, { pal: IP, dir: a + (f.side % 2 ? 0.6 : -0.6), spread: 1.8, rise: -0.1, sparkle: 0.5 });
  },
  sk_dc_dance(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f;
    for (let i = 0; i < f.n; i++) { const at = (f.span * i) / f.n, a = i * 2.4; burst(ctx, h.x + Math.cos(a) * f.r * 0.6, h.y - 24 + Math.sin(a) * f.r * 0.6 * sq, f.r * 0.6, t - at, 46, i + 100, { pal: IP, dir: a + 1.4, spread: 1.4, rise: -0.1, sparkle: 0.5, life: 0.5 }); }
    if (t >= f.moon - 0.1) burst(ctx, h.x, h.y - 20, f.mr * 1.3, t - f.moon + 0.1, 300, 110, { pal: IP, rise: 0.1, smax: 8, sq, sparkle: 0.5, life: 1 });
  },
  sk_dc_icebloom(ctx, f, t, sq) {
    if (t < f.at) { orbit(ctx, f.x, f.y, f.r * (1.1 - clamp(t / f.at) * 0.7), t, 140, 120, { pal: IP, sq, h: 30, spin: -5, sparkle: 0.5 }); return; }
    burst(ctx, f.x, f.y - 16, f.r * 1.4, t - f.at, 280, 121, { pal: IP, rise: 0.2, smax: 8, sq, sparkle: 0.5, life: 1 });
    burst(ctx, f.x - f.r * 0.3, f.y - 50, f.r * 0.6, t - f.at - 0.05, 90, 122, { pal: IP, dir: -2, spread: 1.6, sparkle: 0.6 });
  },
  sk_dc_shard(ctx, f, t) { stream(ctx, f.x, f.y, f.tx, f.ty, t, 60, 130, { pal: IP, w: 18, head: clamp(t / f.life), life: 0.3, rise: 0, sparkle: 0.5 }); },
  sk_dc_rain(ctx, f, t, sq) {
    if (t < f.boom) orbit(ctx, f.x, f.y - 60, f.r, t, 120, 140, { pal: IP, sq, h: -90, spin: 0.6, sparkle: 0.7 });   // 내리는 눈
    f.sw.forEach((s, i) => burst(ctx, s.x, s.y - 10, f.sr * 1.6, t - s.at, 60, i + 141, { pal: IP, rise: -0.1, sparkle: 0.5, smax: 6 }));
    if (t >= f.boom) burst(ctx, f.x, f.y - 20, f.r * 1.4, t - f.boom, 320, 160, { pal: IP, rise: 0.15, smax: 9, sq, sparkle: 0.5, life: 1 });
  },
  sk_dc_execute(ctx, f, t) {
    stream(ctx, f.hx, f.hy - 30, f.px, f.py - 30, t, 90, 170, { pal: IP, w: 26, head: clamp(t / f.dash), life: 0.35, rise: 0, sparkle: 0.5 });
    if (t >= f.dash && t < f.at) orbit(ctx, f.x, f.y - 20, 50 * (1 - clamp((t - f.dash) / (f.at - f.dash))) + 10, t, 70, 171, { pal: IP, h: 10, spin: 9, sparkle: 0.6 });
  },
  sk_dc_mist(ctx, f, t) {
    stream(ctx, f.x, f.y - 26, f.x1, f.y1 - 26, t, 180, 180, { pal: IP, w: 60, head: clamp(t / f.move), life: 0.8, rise: 0.1, sparkle: 0.5 });
    if (t >= f.hit) for (let j = 0; j < 5; j++) { const k = hr(j, 3); burst(ctx, f.x + (f.x1 - f.x) * k, f.y - 26 + (f.y1 - f.y) * k, 60, t - f.hit - j * 0.02, 40, j + 181, { pal: IP, sparkle: 0.6, rise: 0 }); }
  },
  sk_dc_iai(ctx, f, t) {
    const tier = f.tier || 0;
    if (t >= f.from) stream(ctx, f.x, f.y - 26, f.x1, f.y1 - 26, t - f.from, 120 + tier * 20, 190, { pal: IP, w: f.w * 1.2, head: clamp((t - f.from) / (f.to - f.from)), life: 0.7, rise: 0, sparkle: 0.5 });
    if (t >= f.at) for (let j = 0; j < 7; j++) { const k = j / 6 + (hr(j, 2) - 0.5) * 0.1; burst(ctx, f.x + (f.x1 - f.x) * k, f.y - 22 + (f.y1 - f.y) * k, f.w * (0.8 + hr(j, 4)), t - f.at - j * 0.025, 50 + tier * 6, j + 191, { pal: IP, rise: 0.1, smax: 7, sparkle: 0.5 }); }
    if (t >= f.at && tier >= 5) burst(ctx, f.x1, f.y1 - 30, 140 + tier * 20, t - f.at, 200, 199, { pal: IP, sparkle: 0.5, smax: 8, life: 1 });
  },
};
export function drawDancerFx(ctx, f, p, sq, g) {
  const fn = KINDS[f.kind]; if (!fn) return false;
  warmDancer();
  const t = clamp(p) * f.life;
  NOW = g?.t ?? t;
  ctx.save();
  try { fn(ctx, f, t, sq, g); } finally { ctx.restore(); }
  const L = LAYER[f.kind];
  if (L) { ctx.save(); try { L(ctx, f, t, sq, g); } finally { ctx.restore(); } }
  const P = PART[f.kind];
  if (P) { ctx.save(); try { P(ctx, f, t, sq, g); } finally { ctx.restore(); } }
  return true;
}
// 땅에 깔리는 연출 — 몸보다 먼저
export const DANCER_GROUND = ["sk_dc_stem", "sk_dc_icebloom", "sk_dc_rain"];

/* ── 칸 아이콘 — 첫 시험용 코드 그림(기술 이름 첫 글자 · 직업 색). 그림 시트가 오면 바꾼다 ── */
const ICON_CACHE = {};
export function dancerIconStyle(job, s, size = 48) {
  const id = `${job}:${s}`;
  if (!ICON_CACHE[id] && typeof document !== "undefined") {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const x = c.getContext("2d"), fl = job === FLAME_ID;
    const gr = x.createLinearGradient(0, 0, 64, 64); gr.addColorStop(0, fl ? "#4a1418" : "#1c2d44"); gr.addColorStop(1, fl ? "#7a2a1c" : "#33557a");
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    x.strokeStyle = fl ? GOLD : ICE; x.globalAlpha = 0.7; x.lineWidth = 2; x.strokeRect(3, 3, 58, 58); x.globalAlpha = 1;
    const D = (fl ? FL_SKILLS : FR_SKILLS)[s], name = s === "fire" ? (fl ? "홍" : "월") : D ? D.name.slice(0, 2) : "?";
    x.fillStyle = fl ? "#ffe3cf" : BLADE; x.font = `bold ${name.length > 1 ? 22 : 30}px 'Do Hyeon', sans-serif`; x.textAlign = "center"; x.textBaseline = "middle";
    x.shadowColor = fl ? FIRE : ICE; x.shadowBlur = 8;
    x.fillText(name, 32, 34);
    ICON_CACHE[id] = c.toDataURL();
  }
  return { width: size, height: size, backgroundImage: ICON_CACHE[id] ? `url(${ICON_CACHE[id]})` : undefined, backgroundSize: "cover", borderRadius: 4 };
}
export const tierColor = (t) => (t >= 7 ? "#ffffff" : t >= 5 ? "#cfeeff" : t >= 2 ? ICE : t === 1 ? "#bfe0f0" : "#f0dcb4");
export { TI as DANCER_TIERS, FROST_ID as DANCER_FROST };
