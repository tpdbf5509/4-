/* ── Gambler 002 화려한 연출 「하이롤러 쇼」(12월 23일 사용자 — 격자 연습장에서 확인한 뒤 같은 날 "실제 게임에 적용해줘") ─────────────
   연습장(Sandbox.jsx)과 게임 화면(RpgView.jsx)이 setGamblerShow 로 끼우고, 연출을 처음 볼 때 gamblerShowOn 이 f.show 와 잔광 시간을 단다.
   화면에서만 하는 일이라 판정 · 수치 · 서버 코드는 그대로다(서버가 다시 배포되지 않는다). 시각과 크기는 연출에 실려 온 판정 값(r · d · gap · hit …)을 그대로 쓴다.
   한 연출을 두 겹으로 그린다 — 땅(f.under, 사람 · 몹 아래: 고리 · 룰렛 · 빛살)과 위(코인 · 카드 · 섬광).
   빛 · 고리는 반 크기 판(pix)에 그려 2배로 키운다 — 기존 도트 시트(K = 2)와 알갱이 크기가 같다. 외부 이펙트 라이브러리는 쓰지 않는다.
   붓(pix · glow · rays · trail · mark · pillar …)은 마술사 연출(illusionShowArt.js)도 같이 쓴다.
   느린 기기 · 남의 연출은 알갱이(nq)와 판 크기(COARSE)를 줄인다. 무대가 어두워지는 것은 시전한 사람 화면에만(dim). */
import { GM_DOPA, GAMBLER } from "./gamblerData.js";
import { cell } from "./gamblerArt.js";
import { GAMBLER_PX as SH } from "./gamblerPxData.js";

const TAU = Math.PI * 2, K = 2;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const out = (u) => 1 - (1 - clamp(u)) ** 3;                         // 빠르게 나가 천천히 선다
export const inn = (u) => clamp(u) ** 2;
export const rnd = (a, b = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
// 켜졌다 꺼지는 정도 — a 초에 다 켜지고 b 초부터 c 초까지 꺼진다
export const env = (t, a, b, c) => (t < 0 || t >= c ? 0 : t < a ? t / a : t < b ? 1 : 1 - (t - b) / (c - b));

const GOLD = "#E8BE5C", LIGHT = "#F9E9B4", CREAM = "#FFF8E2", PLUM = "#A25A92", PINK = "#E9BEDF", DARK = "#241A0C", BRONZE = "#8A6534", RED = "#C95F58", FELT = "#3E6B56", DULLC = "#94805C";
const PAL = { gold: [GOLD, LIGHT, PLUM], plum: [PLUM, PINK, GOLD], pale: [PINK, CREAM, LIGHT], dull: [BRONZE, DULLC, "#5E4A34"], red: [RED, "#F3B9A6", GOLD] };

/* 연출이 끝난 뒤 남는 코인 · 잔광 시간(초) — 화면이 연출을 처음 볼 때 한 번 더한다(판정과 무관) */
export const GM_SHOW_TAIL = { sk_gm_hit: 0.3, sk_gm_full: 0.4, sk_gm_bet: 0.6, sk_gm_veilend: 0.35, sk_gm_block: 0.2, sk_gm_dicehit: 0.75, sk_gm_rain: 0.5, sk_gm_dd: 0.6,
  sk_gm_tabletick: 0.35, sk_gm_tableend: 0.9, sk_gm_edgeend: 0.35, sk_gm_shock: 0.25, sk_gm_777end: 1.2, sk_gm_dopahit: 0.8 };
export function gamblerShowOn(f) {
  if (!KINDS[f.kind] || f.show) return;                    // 해금 시험 예고(warn) · 소리만(hush)은 예전 그림
  f.show = 1;
  const add = GM_SHOW_TAIL[f.kind] || 0;
  f.t += add; f.life += add;
}

/* ── 붓 ───────────────────────────────────────── */
let NOW = 0, Q = 1;
const nq = (n) => Math.max(1, Math.round(n * Q));
const make = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
/* 판은 크기별로 하나씩 — 옮길 크기에 맞는 가장 작은 판을 골라 통째로 비운다.
   640 한 장을 같이 쓰면 옮길 때마다 브라우저가 640 × 640 을 다시 베껴 여럿이 싸울 때 느려졌다(12월 28일 결투 렉) */
const BUFS = [64, 128, 256, 640].map((n) => ({ n }));
/* 반 크기 판 — (x, y) 가운데로 좌우 hw · 위 up · 아래 dn(게임 거리)만큼 그려 2배로 옮긴다. fn 안의 좌표는 (x, y) 기준 게임 거리 그대로 */
const BW = 640, BH = 640;   // 가장 큰 판(BUFS 의 끝)
let S = K;   // 한 점 크기 — 기기가 느리거나 붐비는 화면의 남 연출이면 COARSE 로 굵게 찍어 칠하는 넓이를 1/4 로 줄인다
const COARSE = { q: 0.6, s: 4 };
export function pix(ctx, x, y, hw, up, dn, fn, mode = "source-over", alpha = 1) {
  const w = Math.min(BW, Math.ceil(hw * 2 / S)), h = Math.min(BH, Math.ceil((up + dn) / S)), x0 = Math.round((x - hw) / S) * S, y0 = Math.round((y - up) / S) * S;
  const B = BUFS.find((b) => b.n >= Math.max(w, h)), bx = (B.c ||= make(B.n, B.n)).getContext("2d");
  bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalAlpha = 1; bx.globalCompositeOperation = "source-over"; bx.setLineDash([]); bx.lineCap = "butt";
  bx.clearRect(0, 0, B.n, B.n);
  bx.setTransform(1 / S, 0, 0, 1 / S, (x - x0) / S, (y - y0) / S);
  fn(bx);
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalCompositeOperation = mode; ctx.globalAlpha *= alpha;
  ctx.drawImage(B.c, 0, 0, w, h, x0, y0, w * S, h * S); ctx.restore();
}
// 둥근 빛 — 색마다 한 번 그려 둔 계단식 번짐(더하기 섞기로 찍는다)
const glows = {};
function glowImg(c) {
  if (glows[c]) return glows[c];
  const im = make(32, 32), g = im.getContext("2d");
  for (let i = 7; i > 0; i--) { g.globalAlpha = 0.05 + 0.032 * (8 - i); g.fillStyle = c; g.beginPath(); g.arc(16, 16, i * 2.25, 0, TAU); g.fill(); }
  return (glows[c] = im);
}
export function glow(c, x, y, rx, ry, color, a = 1, soft = false) {
  if (a <= 0 || rx <= 0) return;
  c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha *= clamp(a); c.imageSmoothingEnabled = soft;
  c.drawImage(glowImg(color), x - rx, y - ry, rx * 2, ry * 2); c.restore();
}
// 빛살 — 가운데에서 뻗는 세모 n 줄(sq 로 눌러 바닥에 눕히거나 1 로 세운다)
export function rays(c, x, y, r0, r1, n, rot, sq, color, a, wide = 0.5, alt = 0.62) {
  if (a <= 0) return;
  c.save(); c.translate(x, y); c.scale(1, sq); c.globalCompositeOperation = "lighter"; c.globalAlpha *= clamp(a); c.fillStyle = color; c.beginPath();
  for (let i = 0; i < n; i++) {
    const p = rot + i * TAU / n, w = TAU / n * wide / 2, L = i % 2 ? r1 * alt : r1;
    c.moveTo(Math.cos(p - w) * r0, Math.sin(p - w) * r0); c.lineTo(Math.cos(p) * L, Math.sin(p) * L); c.lineTo(Math.cos(p + w) * r0, Math.sin(p + w) * r0);
  }
  c.fill(); c.restore();
}
// 포커 칩 테두리 고리 — 두 색이 번갈아 도는 굵은 띠 + 안팎 얇은 선. 이 직업의 모든 바닥 고리가 이 꼴이다
function chipRing(c, r, w, sq, A, B, rot, a, n = 16) {
  if (a <= 0 || r <= w) return;
  c.save(); c.scale(1, sq); c.rotate(rot); c.globalAlpha *= clamp(a);
  c.lineWidth = w; c.strokeStyle = A; c.beginPath(); c.arc(0, 0, r - w / 2, 0, TAU); c.stroke();
  c.strokeStyle = B; c.beginPath();
  for (let i = 0; i < n; i++) { const p = i * TAU / n, q = p + TAU / n * 0.38; c.moveTo(Math.cos(p) * (r - w / 2), Math.sin(p) * (r - w / 2)); c.arc(0, 0, r - w / 2, p, q); }
  c.stroke();
  c.lineWidth = 3; c.strokeStyle = CREAM; c.beginPath(); c.arc(0, 0, r - 1.5, 0, TAU); c.stroke();
  c.lineWidth = 2; c.strokeStyle = DARK; c.beginPath(); c.arc(0, 0, Math.max(1, r - w), 0, TAU); c.stroke();
  c.restore();
}
// 전구 — 간판처럼 번갈아 깜박인다. 자리 목록 [x, y]
function bulbs(c, pts, a = 1, speed = 8, A = LIGHT, B = PLUM) {
  const s = Math.floor(NOW * speed);
  pts.forEach(([x, y], i) => {
    const on = (i + s) % 3 === 0;
    c.globalAlpha = a; c.fillStyle = on ? CREAM : (i + s) % 3 === 1 ? A : B; c.fillRect(x - 3, y - 3, 6, 6);
    if (on) glow(c, x, y, 13, 13, A, 0.8 * a);
  });
  c.globalAlpha = 1;
}
const ringPts = (r, sq, n, rot = 0) => Array.from({ length: n }, (_, i) => [Math.cos(rot + i * TAU / n) * r, Math.sin(rot + i * TAU / n) * r * sq]);
// 꼬리 — 앞은 굵고 뒤는 가는 빛줄기
export function trail(c, x0, y0, x1, y1, w, color, a = 1) {
  const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy); if (d < 1 || a <= 0) return;
  const nx = -dy / d * w / 2, ny = dx / d * w / 2;
  c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = color;
  for (const [k, q] of [[1, 0.35], [0.6, 0.45], [0.25, 0.8]]) { c.globalAlpha = a * q; c.beginPath(); c.moveTo(x1 - dx * (0.5 + k * 0.5), y1 - dy * (0.5 + k * 0.5)); c.lineTo(x1 + nx * k, y1 + ny * k); c.lineTo(x1 - nx * k, y1 - ny * k); c.fill(); }
  c.restore();
}

/* 무늬 · 글자 — 점으로 찍은 그림. 한 번 구워 정수 배로 찍는다 */
export const BITS = {
  heart: ["01100110", "11111111", "11111111", "11111111", "01111110", "00111100", "00011000"],
  dia: ["00010000", "00111000", "01111100", "11111110", "01111100", "00111000", "00010000"],
  spade: ["00010000", "00111000", "01111100", "11111110", "11111110", "01010100", "00111000"],
  club: ["00111000", "00111000", "11111110", "11111110", "11010110", "00010000", "00111000"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"], A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"], C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"], P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"], O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"], W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"], I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  N: ["10001", "11001", "11101", "10111", "10011", "10001", "10001"], L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"], S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"], B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"], x: ["00000", "11011", "01110", "00100", "01110", "11011", "00000"],
  2: ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
};
const SUITS = ["heart", "spade", "dia", "club"];
const bits = {};
function bit(name, color) {
  const key = name + color; if (bits[key]) return bits[key];
  const R = BITS[name], w = R[0].length, im = make(w + 2, R.length + 2), g = im.getContext("2d");
  const put = (ox, oy, col) => { g.fillStyle = col; R.forEach((r, y) => { for (let x = 0; x < w; x++) if (r[x] === "1") g.fillRect(x + 1 + ox, y + 1 + oy, 1, 1); }); };
  for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) put(ox, oy, DARK);
  put(0, 0, color);
  g.fillStyle = "rgba(255,255,255,.55)"; R.forEach((r, y) => { if (y < 2) for (let x = 0; x < w; x++) if (r[x] === "1") g.fillRect(x + 1, y + 1, 1, 1); });
  return (bits[key] = im);
}
export function mark(ctx, name, color, x, y, k = K, a = 1, flip = 1) {
  if (a <= 0) return;
  const im = bit(name, color), w = Math.max(1, Math.round(im.width * k * Math.abs(flip)));
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(im, Math.round(x - w / 2), Math.round(y - im.height * k / 2), w, im.height * k); ctx.restore();
}
const suit = (ctx, i, x, y, k, a, flip) => { const s = SUITS[((i % 4) + 4) % 4]; mark(ctx, s, i % 2 ? PINK : RED, x, y, k, a, flip); };
// 글자 간판 — 한 자씩 튀어 오르며 켜진다
function word(ctx, text, x, y, k, t, color, a = 1) {
  const st = 6 * k, x0 = x - (text.length - 1) * st / 2;
  [...text].forEach((ch, i) => { const u = clamp((t - i * 0.035) / 0.16); if (u > 0) mark(ctx, ch, (Math.floor(NOW * 9) + i) % 5 === 0 ? CREAM : color, x0 + i * st, y - Math.sin(u * Math.PI) * 14, k, a); });
}
// 트럼프 카드 앞면(22×30) — i 무늬
const cards = {};
function cardImg(i, gold) {
  const key = i + (gold ? "g" : ""); if (cards[key]) return cards[key];
  const im = make(24, 32), g = im.getContext("2d"), s = SUITS[i % 4], col = i % 2 ? "#5B2C50" : "#B84A44";
  g.fillStyle = DARK; g.fillRect(1, 0, 22, 32); g.fillRect(0, 1, 24, 30);
  g.fillStyle = GOLD; g.fillRect(1, 1, 22, 30); g.fillStyle = gold ? "#F6E0A0" : "#F7EFD9"; g.fillRect(2, 2, 20, 28);
  const put = (x, y) => { g.fillStyle = col; BITS[s].forEach((r, j) => { for (let q = 0; q < r.length; q++) if (r[q] === "1") g.fillRect(x + q, y + j, 1, 1); }); };
  put(8, 12); g.fillStyle = col; g.fillRect(4, 4, 3, 1); g.fillRect(4, 5, 1, 4); g.fillRect(6, 5, 1, 4); g.fillRect(4, 6, 3, 1); g.fillRect(17, 23, 1, 5); g.fillRect(19, 23, 1, 5); g.fillRect(17, 25, 3, 1); g.fillRect(17, 23, 3, 1);
  return (cards[key] = im);
}
// 카드 한 장 — rot 기울기, turn(라디안) 앞뒤로 도는 정도
function card(ctx, i, x, y, k, rot = 0, turn = 0, a = 1, gold = 0) {
  if (a <= 0) return;
  const im = cardImg(((i % 4) + 4) % 4, gold), c = Math.cos(turn);
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.imageSmoothingEnabled = false; ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(rot); ctx.scale(Math.max(0.12, Math.abs(c)), 1);
  if (c >= 0) ctx.drawImage(im, -12 * k, -16 * k, 24 * k, 32 * k);
  else { ctx.fillStyle = DARK; ctx.fillRect(-12 * k, -16 * k, 24 * k, 32 * k); ctx.fillStyle = GOLD; ctx.fillRect(-11 * k, -15 * k, 22 * k, 30 * k); ctx.fillStyle = "#5B2C50"; ctx.fillRect(-9 * k, -13 * k, 18 * k, 26 * k); ctx.fillStyle = PINK; ctx.fillRect(-2 * k, -4 * k, 4 * k, 8 * k); ctx.fillRect(-4 * k, -2 * k, 8 * k, 4 * k); }
  ctx.restore();
}
const coin = (ctx, x, y, i, k = K, a = 1, row = 0) => cell(ctx, "gm_coin", ((i % 6) + 6) % 6, x, y, k, a, row);
const chipAt = (ctx, x, y, i, k = K, a = 1, row = 0) => cell(ctx, "gm_chip", ((i % 8) + 8) % 8, x, y, k, a, row);
const twinkle = (ctx, x, y, u, k = K) => { if (u >= 0 && u < 1) cell(ctx, "gm_glint", Math.floor(u * 5), x, y, k); };

/* 튀어 오르는 코인 · 무늬 · 네모 불티 — 포물선으로 솟았다 바닥에서 한 번 튀고 옅어진다. R: 퍼지는 반지름, h: 솟는 높이 */
function spray(ctx, x, y, t, sq, { n, R, h, dur, seed, row = 0, suits = 0, chips = 0, sparks = 0, colors = PAL.gold }) {
  const total = nq(n + suits + chips + sparks), kn = (n + suits + chips + sparks) / total;
  for (let q = 0; q < total; q++) {
    const i = Math.floor(q * kn), life = dur * (0.6 + 0.4 * rnd(seed, i)); if (t > life) continue;
    const a = (i * 0.618 + rnd(seed, i + 40) * 0.15) * TAU, d = R * (0.25 + 0.8 * rnd(seed, i + 80)), up = h * (0.45 + 0.65 * rnd(seed, i + 120)), fall = life * 0.68;
    const u = t / fall, z = u < 1 ? up * 4 * u * (1 - u) : up * 0.22 * Math.sin(clamp((t - fall) / (life - fall)) * Math.PI);
    const px = x + Math.cos(a) * d * out(t / life), py = y + Math.sin(a) * d * sq * out(t / life) - z, al = t > life - 0.18 ? (life - t) / 0.18 : 1, spin = Math.floor(t * (12 + 8 * rnd(seed, i + 7))) + i;
    if (i < n) coin(ctx, px, py, spin, K, al, row);
    else if (i < n + chips) chipAt(ctx, px, py, spin, K, al, row);
    else if (i < n + chips + suits) suit(ctx, i, px, py, K, al, Math.cos(t * 9 + i));
    else { const s = t < life * 0.4 ? 6 : t < life * 0.75 ? 4 : 2; ctx.globalAlpha = al; ctx.fillStyle = t < life * 0.25 ? CREAM : colors[i % 3]; ctx.fillRect(Math.round(px / 2) * 2, Math.round(py / 2) * 2, s, s); ctx.globalAlpha = 1; }
  }
}

/* 큰 폭발 — 땅: 칩 테두리 충격파 셋 · 빛살 · 식는 잔광 / 위: 섬광 · 십자 빛 · 코인 분수. 바깥 고리는 판정 반지름 R 에서 멎는다 */
function boom(ctx, under, x, y, R, t, sq, o) {
  const [A, B, C2] = PAL[o.pal || "gold"], big = o.big || 1, seed = o.seed || Math.round(x + y);
  if (under) {
    pix(ctx, x, y, R * 1.12 + 8, R * sq * 1.12 + 8, R * sq * 1.12 + 8, (c) => {
      glow(c, 0, 0, R * 1.1, R * 1.1 * sq, A, env(t, 0.05, 0.2, 1) * 0.7);
      rays(c, 0, 0, R * 0.12, R * (0.5 + 0.6 * out(t / 0.22)), o.rays || 14, seed + t * 0.7, sq, B, env(t, 0.04, 0.12, 0.6) * 0.75);
      rays(c, 0, 0, R * 0.12, R * 0.8 * out(t / 0.3), (o.rays || 14) - 4, seed - t * 0.9, sq, C2, env(t, 0.04, 0.15, 0.7) * 0.7);
      for (let i = 0; i < (o.rings || 2); i++) {
        const tt = t - i * 0.09, u = out(tt / 0.42), w = Math.max(5, R * (0.17 - i * 0.03) * (1 - u * 0.6));
        chipRing(c, R * u * (1 - i * 0.2), w, sq, i % 2 ? C2 : A, i % 2 ? B : C2, (i % 2 ? -1 : 1) * (0.4 + t * 1.4), env(tt, 0.02, 0.34, 0.75), 16 + i * 4);
      }
    });
    return;
  }
  const f = env(t, 0.02, 0.08, 0.34);
  if (f > 0) pix(ctx, x, y - 14, R * 1.05, R * 0.85, R * 0.7, (c) => {
    const r = R * (0.32 + 0.4 * out(t / 0.12));
    glow(c, 0, 0, r * 1.25, r, A, f); glow(c, 0, 0, r * 0.6, r * 0.5, CREAM, f * 0.75);
    rays(c, 0, 0, r * 0.12, R * (0.6 + 0.4 * out(t / 0.1)), 4, 0, 0.72, CREAM, f, 0.34, 1);   // 십자 섬광
    rays(c, 0, 0, r * 0.12, R * 0.62, 8, 0.39, 0.8, B, f * 0.8, 0.3);
  }, "lighter");
  spray(ctx, x, y, t, sq, { n: o.coins ?? 14, R: R * 0.95, h: 70 + R * 0.55 * big, dur: o.dur || 1, seed, row: o.row, suits: o.suits ?? 6, chips: o.chips || 0, sparks: o.sparks ?? 16, colors: PAL[o.pal || "gold"] });
}
// 빛기둥 — 아래에서 솟아 가늘어지며 사라진다. 안에서 무늬가 떠오른다
export function pillar(ctx, x, y, w, h, t, dur, A, B, seed = 1, suits = 4) {
  const a = env(t, 0.06, dur * 0.55, dur); if (a <= 0) return;
  const k = w * (0.35 + 0.65 * out(t / 0.12)) * (1 - 0.7 * inn(t / dur));
  pix(ctx, x, y, w * 1.7, h, 40, (c) => {
    c.globalCompositeOperation = "lighter";
    for (const [q, col, al] of [[1.5, A, 0.2], [1, A, 0.34], [0.55, B, 0.34], [0.2, CREAM, 0.7]]) { c.globalAlpha = al * a; c.fillStyle = col; c.beginPath(); c.moveTo(-k * q, -h); c.lineTo(k * q, -h); c.lineTo(k * q * 0.8, 0); c.ellipse(0, 0, k * q * 0.8, k * q * 0.36, 0, 0, Math.PI); c.fill(); }
    c.globalAlpha = a; c.fillStyle = CREAM;
    for (let i = 0; i < 12; i++) { const v = (rnd(seed, i) + t * (1.2 + rnd(seed, i + 9))) % 1; c.fillRect((rnd(seed, i + 20) - 0.5) * k * 2.4, -h * v, 4, 14); }
    // 위 끝이 잘린 것처럼 보이지 않게 지운다
    const m = c.createLinearGradient(0, -h, 0, -h * 0.35); m.addColorStop(0, "rgba(0,0,0,0)"); m.addColorStop(1, "#000");
    c.globalCompositeOperation = "destination-in"; c.globalAlpha = 1; c.fillStyle = m; c.fillRect(-w * 2, -h, w * 4, h + 60);
    const k2 = c.createLinearGradient(0, -h, 0, -h * 0.3); k2.addColorStop(0, A); k2.addColorStop(1, "rgba(0,0,0,0)");   // 옅어지는 위쪽이 회색으로 뜨지 않게 색을 입힌다
    c.globalCompositeOperation = "source-atop"; c.fillStyle = k2; c.fillRect(-w * 2, -h, w * 4, h);
  }, "lighter");
  for (let i = 0; i < suits; i++) { const v = (i / 4 + t * 0.9) % 1; suit(ctx, i, x + Math.sin(v * 7 + i * 2) * k * 1.3, y - v * h * 0.75, K, a * (1 - v), Math.cos(NOW * 5 + i)); }
}

/* ── 황금 칩(평타) ─────────────────────────────── */
function chip(ctx, f, t, sq) {
  if (f.under) return;
  const ax = f.ax || 1, ay = (f.ay || 0) * sq, hx = f.x0 + ax * 18, hy = f.y0 + ay * 18, pal = f.e ? PAL.plum : PAL.gold;
  const m = env(t, 0.03, f.d, f.d + 0.12);
  if (m > 0) pix(ctx, hx, hy, 44, 44, 44, (c) => { glow(c, 0, 0, 34, 34, pal[0], m); rays(c, 0, 0, 3, 40, 6, t * 8, 1, CREAM, m, 0.3); }, "lighter");
  if (t < f.d) return;
  const d = Math.min(f.len, f.v * (t - f.d)), x = f.x0 + ax * d, y = f.y0 + ay * d, L = Math.min(d, 130);
  pix(ctx, x, y, 146, 146, 146, (c) => {
    trail(c, -ax * L, -ay * L, 0, 0, 24, pal[0], 0.9); trail(c, -ax * L * 0.7, -ay * L * 0.7, 0, 0, 10, CREAM, 0.8); glow(c, 0, 0, 28, 28, pal[1], 0.7);
  }, "lighter");
  for (let i = 1; i <= 4; i++) { const b = d - i * 24; if (b > 0) { const w = Math.sin(t * 40 + i * 1.6) * 9; if (i % 2) suit(ctx, i >> 1, x - ax * i * 24 - ay * w, y - ay * i * 24 + ax * w, 1, 1 - i * 0.18); else twinkle(ctx, x - ax * i * 24 - ay * w, y - ay * i * 24 + ax * w, (t * 5 + i * 0.3) % 1); } }
  if (f.e) for (const s of [-1, 1]) coin(ctx, x - ax * 20 - ay * s * 14, y - ay * 20 + ax * s * 14, Math.floor(t * 20), K, 1, f.row);
  chipAt(ctx, x, y, Math.floor(t * 26), K, 1, f.row);
}
function hit(ctx, f, t, sq) {
  const y = f.y - 26, k = f.sm ? 0.75 : 1, s = Math.round(f.x * 3 + (f.y || 0) * 5);
  if (f.under) return void pix(ctx, f.x, f.y, 64, 50, 50, (c) => chipRing(c, 56 * k * out(t / 0.28), 11 * (1 - clamp(t / 0.4)) + 3, sq, GOLD, PLUM, t * 3, env(t, 0.02, 0.14, 0.4), 10));
  const a = env(t, 0.02, 0.06, 0.24);
  if (a > 0) pix(ctx, f.x, y, 74, 74, 74, (c) => { glow(c, 0, 0, 44 * k, 44 * k, GOLD, a); glow(c, 0, 0, 22 * k, 22 * k, CREAM, a); rays(c, 0, 0, 5, 70 * k * out(t / 0.08), 8, s, 1, CREAM, a, 0.32); }, "lighter");
  spray(ctx, f.x, f.y - 14, t, sq, { n: f.sm ? 2 : 3, R: 52, h: 52, dur: 0.58, seed: s, row: f.row, suits: 1, sparks: f.sm ? 3 : 6 });
}

/* ── 풀 베팅 — 준비: 칩 일곱이 돌며 모여 왕관처럼 서고 발밑 칩 고리가 터진다 / 발동: 불꽃 꼬리를 단 금화 일곱이 부채꼴로 휘어 꽂힌다 ── */
function full(ctx, f, t, sq) {
  if (f.under) return void pix(ctx, f.x, f.y, 130, 105, 105, (c) => { const u = out(t / 0.4); glow(c, 0, 0, 105 * u, 80 * u, GOLD, env(t, 0.05, 0.4, 0.95)); chipRing(c, 105 * u, 18 * (1 - u * 0.6), sq, GOLD, PLUM, t * 3, env(t, 0.03, 0.35, 0.8)); rays(c, 0, 0, 12, 115 * u, 14, t, sq, LIGHT, env(t, 0.03, 0.2, 0.7) * 0.7); });
  pillar(ctx, f.x, f.y, 34, 210, t, 0.75, GOLD, LIGHT, 3);
  for (let i = 0; i < GAMBLER.chips; i++) {
    const at = i * 0.035, u = out((t - at) / 0.3); if (t < at) continue;
    const a = Math.PI + (i + 0.5) / GAMBLER.chips * Math.PI + (1 - u) * 5, r = 52 + (1 - u) * 70;
    const x = f.x + Math.cos(a) * r, y = f.y - 74 + Math.sin(a) * r * 0.72, al = env(t, 0.02, 0.8, 1);
    chipAt(ctx, x, y, Math.floor(t * 14) + i, K, al, f.row); if (u > 0.9) twinkle(ctx, x + 6, y - 6, (t - at - 0.2) / 0.25);
  }
}
function bet(ctx, f, t, sq) {
  const row = f.top ? 2 : f.row, P = f.top ? PAL.plum : PAL.gold, x0 = f.x, y0 = f.y - GAMBLER.lift, x1 = f.x1, y1 = f.y1 - 24, end = f.d + f.gap * (f.n - 1);
  if (f.under) { if (t > end) boom(ctx, 1, f.x1, f.y1, 90, t - end, sq, { pal: f.top ? "plum" : "gold", rays: 10 }); return; }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = Math.min(620, Math.abs(x1 - x0) / 2 + 130), hh = Math.min(600, Math.abs(y1 - y0) / 2 + 170);
  const at = (i, u) => { const s = (i - (f.n - 1) / 2) / f.n, b = Math.sin(clamp(u) * Math.PI), dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1; return [x0 + dx * u - dy / L * s * 170 * b, y0 + dy * u + dx / L * s * 170 * b - 40 * b]; };
  pix(ctx, cx, cy, hw, hh, hh, (c) => {
    for (let i = 0; i < f.n; i++) {
      const u = (t - i * f.gap) / f.d; if (u < 0 || u > 1.7) continue;
      for (let j = 0; j < 6; j++) { const b = u - j * 0.09, e = b - 0.09; if (b < 0 || e > 1) continue; const p = at(i, Math.min(1, b)), q = at(i, clamp(e)); trail(c, q[0] * 2 - p[0] - cx, q[1] * 2 - p[1] - cy, p[0] - cx, p[1] - cy, 18 - j * 2.4, i % 2 ? P[2] : P[0], 1 - j * 0.15); }
      if (u >= 1) { const v = (u - 1) / 0.7; glow(c, x1 - cx, y1 - cy, 46 * (1 - v * 0.4), 46 * (1 - v * 0.4), P[1], 1 - v); rays(c, x1 - cx, y1 - cy, 4, 78, 6, i * 0.9, 1, CREAM, 1 - v, 0.26); }
    }
  }, "lighter");
  for (let i = 0; i < f.n; i++) { const u = (t - i * f.gap) / f.d; if (u >= 0 && u < 1) { const p = at(i, u); chipAt(ctx, p[0], p[1], Math.floor(t * 30) + i, K, 1, row); } }
  if (t > end) boom(ctx, 0, f.x1, f.y1, 90, t - end, sq, { pal: f.top ? "plum" : "gold", coins: 8, suits: 4, sparks: 10, dur: 0.75, row });
}

/* ── 칩 장막 — 발밑 칩 문양이 돌고, 육각 유리 돔이 빛을 훑으며, 카드 넷과 칩 넷이 앞뒤로 돈다 ── */
const HEX = [];
for (let r = -4; r <= 0; r++) for (let q = -3; q <= 3; q++) { const x = q * 32 + (r % 2 ? 16 : 0), y = r * 28; HEX.push([x, y]); }
function dome(ctx, x, y, a, start, k, crack = 0) {
  const R = 72 * (start < 0.25 ? 0.4 + 0.6 * out(start / 0.25) : 1), H = 118 * (R / 72);
  pix(ctx, x, y, 100, 140, 40, (c) => {
    c.save(); c.beginPath(); c.moveTo(-R, 0); c.ellipse(0, -8, R, H, 0, Math.PI, TAU); c.ellipse(0, -8, R, R * 0.42, 0, 0, Math.PI); c.closePath();
    c.globalAlpha = 0.18 * a; c.fillStyle = GOLD; c.fill(); c.save(); c.clip();
    const band = ((NOW * 0.75) % 1.5) * 260 - 170;
    HEX.forEach(([hx, hy], i) => {
      const lit = Math.max(0, 1 - Math.abs(hx + hy * 0.6 - band + 40) / 46), flash = start < 0.4 ? 1 - start / 0.4 : 0;
      if (crack && rnd(i, 5) < crack) return;
      c.beginPath(); for (let j = 0; j < 6; j++) c.lineTo(hx + Math.cos(j * TAU / 6 + TAU / 12) * 18, hy + Math.sin(j * TAU / 6 + TAU / 12) * 18); c.closePath();
      c.globalAlpha = a * (0.42 + 0.58 * Math.max(lit, flash)); c.lineWidth = 2; c.strokeStyle = LIGHT; c.stroke();
      if (lit > 0.35 || flash) { c.globalAlpha = a * 0.32 * Math.max(lit, flash); c.fillStyle = CREAM; c.fill(); }
    });
    c.restore(); c.globalAlpha = a * (0.5 + 0.4 * k); c.lineWidth = 4; c.strokeStyle = LIGHT; c.stroke(); c.restore();
  });
}
function veil(ctx, f, t, sq) {
  const st = f.start ? t : 9, k = clamp(f.k ?? 1), n = Math.max(1, Math.round(4 * k));
  if (f.under) {
    pix(ctx, f.x, f.y, 170, 135, 135, (c) => {
      glow(c, 0, 0, 100, 78, GOLD, 0.55); chipRing(c, 82, 13, sq, GOLD, PLUM, NOW * 0.9, 0.95, 12);
      c.save(); c.scale(1, sq); c.rotate(-NOW * 0.6); c.lineWidth = 3; c.strokeStyle = LIGHT; c.globalAlpha = 0.8; for (const o of [0, Math.PI / 4]) { c.beginPath(); for (let i = 0; i < 4; i++) c.lineTo(Math.cos(o + i * TAU / 4) * 62, Math.sin(o + i * TAU / 4) * 62); c.closePath(); c.stroke(); } c.restore();
      if (st < 0.6) { chipRing(c, 82 + 80 * out(st / 0.45), 14 * (1 - st / 0.6) + 2, sq, LIGHT, PLUM, st * 4, 1 - st / 0.6); rays(c, 0, 0, 20, 160 * out(st / 0.2), 16, st, sq, LIGHT, 0.8 * (1 - st / 0.6)); }
    });
  } else dome(ctx, f.x, f.y, 1, st, k);
  for (let i = 0; i < n * 2; i++) {       // 도는 카드 · 칩 — 뒤쪽 반 바퀴는 몸 아래 겹에서
    const a = NOW * 2.1 + i * TAU / (n * 2), back = Math.sin(a) < 0; if (back !== !!f.under) continue;
    const r = 90 * (st < 0.25 ? out(st / 0.25) : 1), x = f.x + Math.cos(a) * r, y = f.y - 38 + Math.sin(a) * r * 0.4 + Math.sin(NOW * 3 + i) * 4;
    if (i % 2) chipAt(ctx, x, y, Math.floor(NOW * 10) + i, K, 1, f.row); else card(ctx, i >> 1, x, y, 1, Math.cos(a) * 0.18, a, 1);
  }
}
function veilAlly(ctx, f, t, sq) {
  const a = env(t, 0.08, 0.5, 0.8);
  if (f.under) return void pix(ctx, f.x, f.y, 90, 70, 70, (c) => { glow(c, 0, 0, 78, 60, GOLD, a * 0.6); chipRing(c, 78 * out(t / 0.3), 10, sq, GOLD, PLUM, t * 2, a, 12); });
  dome(ctx, f.x, f.y, a, t, 1);
}
function veilEnd(ctx, f, t, sq) {
  const u = clamp(t / 0.6);
  if (f.under) return void pix(ctx, f.x, f.y, 160, 125, 125, (c) => { chipRing(c, 82 + (f.br ? 70 : -60) * out(u), 13 * (1 - u) + 2, sq, GOLD, PLUM, NOW * 0.9, 1 - u, 12); if (f.br) rays(c, 0, 0, 20, 150 * out(u), 14, 1, sq, LIGHT, 0.8 * (1 - u)); });
  dome(ctx, f.x, f.y, clamp(1 - t / 0.35), 9, 0, clamp(t / 0.3));
  if (f.br) for (let i = 0; i < 16; i++) {   // 유리 조각
    const a = i / 16 * TAU + rnd(i, 3), d = 60 + 110 * out(t / 0.7) * rnd(i, 4), x = f.x + Math.cos(a) * d, y = f.y - 50 + Math.sin(a) * d * 0.7 + 160 * t * t, s = 6 + 8 * rnd(i, 6);
    ctx.save(); ctx.globalAlpha = clamp(1 - t / 0.75); ctx.translate(x, y); ctx.rotate(a + t * 7); ctx.fillStyle = i % 3 ? LIGHT : PINK; ctx.beginPath(); ctx.moveTo(-s, s * 0.6); ctx.lineTo(s, 0); ctx.lineTo(0, -s); ctx.fill(); ctx.restore();
  }
}
function block(ctx, f, t, sq) {
  if (f.under) return;
  const a = f.a || 0, x = f.x + Math.cos(a) * 66, y = f.y - 46 + Math.sin(a) * 50, e = env(t, 0.02, 0.1, 0.4);
  pix(ctx, x, y, 76, 76, 76, (c) => { glow(c, 0, 0, 46, 46, GOLD, e); rays(c, 0, 0, 4, 72 * out(t / 0.1), 8, 0.2, 1, CREAM, e, 0.3); c.globalAlpha = e; c.strokeStyle = LIGHT; c.lineWidth = 4; for (const r of [20, 38]) { c.beginPath(); for (let j = 0; j < 6; j++) c.lineTo(Math.cos(j * TAU / 6) * r * (0.6 + out(t / 0.3) * 0.6), Math.sin(j * TAU / 6) * r * (0.6 + out(t / 0.3) * 0.6)); c.closePath(); c.stroke(); } }, "lighter");
  spray(ctx, x, y, t, sq, { n: 2, R: 50, h: 30, dur: 0.5, seed: Math.round(f.x), row: f.row, suits: 1, sparks: 5 });
}

/* ── 운명의 눈 — 빛 꼬리를 끌며 커지는 주사위. 눈이 클수록 폭발이 커진다: 1·2 탁한 연기 · 3~5 금빛 · 6 자주빛 기둥 ── */
const LEAD = [0, 0.7, 0.75, 0.95, 1, 1.05, 1.3];
function dice(ctx, f, t, sq) {
  const x0 = f.x, y0 = f.y - GAMBLER.lift, x1 = f.x1, y1 = f.y1 - 34;
  if (f.under) {
    const a = t < f.hit ? 0.35 + 0.65 * t / f.hit : 1 - (t - f.hit) / 0.12; if (a <= 0) return;
    pix(ctx, x1, f.y1, f.r + 12, f.r, f.r, (c) => { glow(c, 0, 0, f.r, f.r * sq, PLUM, a * 0.6); chipRing(c, f.r, 9, sq, GOLD, PLUM, t * 7, a, 18); c.save(); c.scale(1, sq); c.rotate(-t * 6); c.globalAlpha = a; c.lineWidth = 3; c.strokeStyle = LIGHT; c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(Math.cos(i * TAU / 6) * f.r * 0.72, Math.sin(i * TAU / 6) * f.r * 0.72); c.closePath(); c.stroke(); c.restore(); });
    return;
  }
  if (t < f.d) {
    const at = (u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 90], u = t / f.d, p = at(u);
    pix(ctx, p[0], p[1], 180, 140, 140, (c) => { for (let j = 0; j < 5; j++) { const b = at(clamp(u - j * 0.08)), e = at(clamp(u - j * 0.08 - 0.1)); trail(c, e[0] - p[0], e[1] - p[1], b[0] - p[0], b[1] - p[1], 34 - j * 5, j % 2 ? PLUM : GOLD, 0.9 - j * 0.14); } glow(c, 0, 0, 54, 54, LIGHT, 0.8); }, "lighter");
    return void cell(ctx, "gm_dice", Math.floor(t / 0.03) % 4, p[0], p[1], u > 0.5 ? 3 : 2);
  }
  const dt = t - f.d, th = t - f.hit, n = clamp(f.n | 0, 1, 6), a = clamp((f.life - t) / 0.2);
  const up = th > 0 ? 62 * out(th / 0.25) : 0, squash = dt < 0.08 ? 8 * Math.sin(dt / 0.08 * Math.PI) : 0;
  if (th > 0) pix(ctx, x1, y1 - up, 100, 100, 100, (c) => { rays(c, 0, 0, 30, 96, n === 6 ? 16 : 10, NOW * 2, 1, n === 6 ? PINK : n <= 2 ? DULLC : LIGHT, a * 0.75); glow(c, 0, 0, 62, 62, n === 6 ? PLUM : GOLD, n <= 2 ? a * 0.3 : a * 0.8); }, "lighter");
  cell(ctx, "gm_dice", 3 + n, x1, y1 - up + squash, 3, a);
  if (th > 0) for (let i = 0; i < n; i++) { const q = NOW * 3.4 + i * TAU / n, r = 58 * out(th / 0.25); suit(ctx, i, x1 + Math.cos(q) * r, y1 - up + Math.sin(q) * r * 0.5, K, a, Math.cos(q)); }
  if (f.lucky && dt < 0.4) for (let i = 0; i < 3; i++) twinkle(ctx, x1 + (i - 1) * 34, y1 - up - 34, dt / 0.3 - i * 0.15, 3);
}
function diceHit(ctx, f, t, sq) {
  const n = f.n | 0, low = n <= 2;
  boom(ctx, f.under, f.x, f.y, f.r, t, sq, { pal: n === 6 ? "plum" : low ? "dull" : "gold", rays: 8 + n * 2, rings: n === 6 ? 3 : low ? 1 : 2, coins: low ? 3 : 6 + n * 2, suits: n, sparks: 8 + n * 3, big: LEAD[n] || 1, dur: 0.75 + n * 0.07, row: f.row, seed: Math.round(f.x * 3 + n) });
  if (f.under && n >= 5) pillar(ctx, f.x, f.y, n === 6 ? 48 : 28, n === 6 ? 380 : 260, t, n === 6 ? 0.9 : 0.6, n === 6 ? PLUM : GOLD, n === 6 ? PINK : LIGHT, n);
}

/* ── 코인 폭우 — 하늘에 금빛 소용돌이가 열리고 빛줄기를 단 금화가 쏟아진다. 땅에는 칩 고리와 쌓이는 빛 ── */
const RAIN = { h: 300, fall: 0.2, drop: 7 };
function rain(ctx, f, t, sq) {
  const end = f.d + f.gap * (f.n - 1), a = env(t, 0.12, end + 0.15, end + 0.5), seed = Math.round(f.x * 7 + f.y * 13), top = f.y - RAIN.h, last = t - end;
  if (f.under) {
    pix(ctx, f.x, f.y, f.r * 1.15, f.r * sq * 1.15, f.r * sq * 1.15, (c) => {
      glow(c, 0, 0, f.r * 1.1, f.r * sq * 1.1, GOLD, a * (0.35 + 0.5 * clamp(t / end))); chipRing(c, f.r, 14, sq, GOLD, PLUM, t * 1.4, a, 24);
      rays(c, 0, 0, 20, f.r * 0.95, 12, t * 0.9, sq, LIGHT, a * 0.35);
      for (let i = 0; i < f.n; i++) { const dt = t - f.d - i * f.gap; if (dt < 0 || dt > 0.4) continue; for (let j = 0; j < 3; j++) { const q = rnd(seed + i, j) * TAU, d = Math.sqrt(rnd(seed + i, j + 9)) * f.r * 0.85; c.save(); c.translate(Math.cos(q) * d, Math.sin(q) * d * sq); chipRing(c, 44 * out(dt / 0.35), 8 * (1 - dt / 0.4) + 2, sq, LIGHT, PLUM, i, 1 - dt / 0.4, 8); c.restore(); } }
      bulbs(c, ringPts(f.r * 0.9, sq, 20, t * 0.4), a, 12);
    });
    if (last > 0) boom(ctx, 1, f.x, f.y, f.r, last, sq, { rays: 16 });
    return;
  }
  // 소용돌이 · 내리꽂는 빛
  pix(ctx, f.x, top + 20, f.r * 1.05, 80, 80, (c) => {
    glow(c, 0, 0, f.r, 62, GOLD, a);
    c.globalCompositeOperation = "lighter"; c.lineCap = "round";
    for (let i = 0; i < 5; i++) { c.save(); c.scale(1, 0.36); c.rotate(NOW * 5 + i * TAU / 5); c.globalAlpha = a * 0.85; c.strokeStyle = i % 2 ? PINK : LIGHT; c.beginPath(); for (let j = 0; j <= 12; j++) { const r = 16 + j / 12 * f.r * 0.78 * out(t / 0.25), q = j * 0.24; c.lineTo(Math.cos(q) * r, Math.sin(q) * r); } c.lineWidth = 9; c.stroke(); c.restore(); }
    glow(c, 0, 0, 44, 22, CREAM, a);
  }, "lighter");
  pix(ctx, f.x, f.y, f.r, RAIN.h + 20, 40, (c) => {
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 5; i++) { const s = Math.sin(NOW * 1.7 + i * 1.9) * 0.6, x = s * f.r * 0.8; c.globalAlpha = a * 0.13; c.fillStyle = i % 2 ? PINK : LIGHT; c.beginPath(); c.moveTo(x * 0.3 - 8, -RAIN.h + 20); c.lineTo(x * 0.3 + 8, -RAIN.h + 20); c.lineTo(x + 34, 0); c.lineTo(x - 34, 0); c.fill(); }
    for (let i = 0; i < f.n; i++) {          // 떨어지는 금화의 빛줄기 · 꽂힌 자리 섬광
      const dt = t - f.d - i * f.gap; if (dt < -RAIN.fall || dt > 0.22) continue;
      for (let j = 0; j < nq(RAIN.drop); j++) { const q = rnd(seed + i, j) * TAU, d = Math.sqrt(rnd(seed + i, j + 9)) * f.r * 0.85, x = Math.cos(q) * d, y = Math.sin(q) * d * sq, u = 1 + dt / RAIN.fall;
        if (dt < 0) trail(c, x * (0.4 + 0.6 * u) - x * 0.15, y - 12 - (1 - u) * RAIN.h - 90, x * (0.4 + 0.6 * u), y - 12 - (1 - u) * RAIN.h, 12, j % 3 ? GOLD : PLUM, 1);
        else { glow(c, x, y - 6, 26, 26, LIGHT, 1 - dt / 0.22); rays(c, x, y - 6, 2, 36, 4, 0, 0.8, CREAM, 1 - dt / 0.22, 0.3, 1); } }
    }
  }, "lighter");
  for (let i = 0; i < f.n; i++) {
    const dt = t - f.d - i * f.gap; if (dt < -RAIN.fall || dt > 0.55) continue;
    for (let j = 0; j < nq(RAIN.drop); j++) {
      const q = rnd(seed + i, j) * TAU, d = Math.sqrt(rnd(seed + i, j + 9)) * f.r * 0.85, x = Math.cos(q) * d, y = Math.sin(q) * d * sq;
      if (dt < 0) { const u = 1 + dt / RAIN.fall; (j % 3 ? coin : chipAt)(ctx, f.x + x * (0.4 + 0.6 * u), f.y + y - 12 - (1 - u) * RAIN.h, Math.floor(t * 24) + j, K, 1, f.row); }
      else { const u = dt / 0.55, s = j % 2 ? 1 : -1; coin(ctx, f.x + x + s * 26 * u, f.y + y - 8 - Math.abs(Math.sin(u * Math.PI * 1.7)) * 34 * (1 - u), Math.floor(t * 20) + j, K, 1 - inn(u), f.row); }
    }
  }
  if (last > 0) boom(ctx, 0, f.x, f.y, f.r, last, sq, { coins: 14, suits: 8, sparks: 14, dur: 0.85, row: f.row });
}

/* ── 더블 다운 — 거대한 칩 두 닢이 양쪽에서 부딪혀 ×2 가 뜨고 직전 스킬이 거울처럼 한 번 더 터진다 ── */
function dd(ctx, f, t, sq) {
  const u = clamp(t / f.d), y = f.y - 56, b = t - f.d;
  if (f.under) {
    if (b < 0) return void pix(ctx, f.x, f.y, f.r + 10, f.r * sq + 10, f.r * sq + 10, (c) => { chipRing(c, f.r * (1.0 - 0.7 * inn(u)), 12, sq, PINK, GOLD, u * 4, u, 18); glow(c, 0, 0, f.r * u, f.r * sq * u, PLUM, u); });
    return void boom(ctx, 1, f.x, f.y, f.r, b, sq, { pal: "pale", rings: 3, rays: 18 });
  }
  if (b < 0) {
    pix(ctx, f.x, y, 190, 60, 60, (c) => { for (const s of [-1, 1]) { const x = s * 150 * (1 - inn(u)); trail(c, x + s * 60, 0, x, 0, 44, s < 0 ? GOLD : PLUM, 0.9); glow(c, x, 0, 50, 50, PINK, 0.6); } }, "lighter");
    for (const s of [-1, 1]) chipAt(ctx, f.x + s * 150 * (1 - inn(u)), y, Math.floor(t * 30), 4, 1, s < 0 ? 0 : 2);
    return;
  }
  boom(ctx, 0, f.x, f.y, f.r, b, sq, { pal: "pale", coins: 16, suits: 6, sparks: 18, dur: 1, row: f.row, seed: 77 });
  for (const s of [-1, 1]) if (b < 0.5) chipAt(ctx, f.x + s * 130 * out(b / 0.5), y - Math.sin(b / 0.5 * Math.PI) * 50, Math.floor(t * 30), 3, 1 - inn(b / 0.5), s < 0 ? 0 : 2);
  if (f.sk === "dice") for (const s of [-1, 1]) cell(ctx, "gm_dice", 3 + clamp(f.n | 0, 1, 6), f.x + s * 34, y - 20 - 34 * out(b / 0.3), K, clamp((0.75 - b) / 0.2));
  word(ctx, "x2", f.x, y - 74 - 20 * out(b / 0.4), 5, b, PINK, clamp((0.95 - b) / 0.25));
}

/* ── 황금 테이블 — 땅 전체가 도는 룰렛 판. 바퀴는 한 번 구워 두고 돌려 찍는다. 1초마다 당첨 칸이 번쩍이고 칩이 부딪힌다 ── */
let wheelIm = null;
const POCKET = 24;
function wheel() {
  if (wheelIm) return wheelIm;
  const S = 280, m = S / 2; wheelIm = make(S, S); const c = wheelIm.getContext("2d");
  const disc = (r, col) => { c.fillStyle = col; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); };
  c.translate(m, m); disc(139, DARK); disc(137, GOLD); disc(133, "#6E4B24"); disc(124, LIGHT); disc(122, DARK);
  for (let i = 0; i < POCKET; i++) {       // 칸 — 붉은색 · 자주색 번갈아, 초록 둘
    const a = i * TAU / POCKET; c.fillStyle = i % 12 === 0 ? FELT : i % 2 ? "#9A4741" : "#3B2036"; c.beginPath(); c.moveTo(Math.cos(a) * 82, Math.sin(a) * 82); c.arc(0, 0, 121, a, a + TAU / POCKET); c.arc(0, 0, 82, a + TAU / POCKET, a, true); c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 1.5; c.beginPath(); c.moveTo(Math.cos(a) * 82, Math.sin(a) * 82); c.lineTo(Math.cos(a) * 121, Math.sin(a) * 121); c.stroke();
    c.save(); c.rotate(a + TAU / POCKET / 2); c.translate(104, 0); c.rotate(Math.PI / 2); c.drawImage(bit(SUITS[i % 4], i % 2 ? LIGHT : PINK), -5, -5); c.restore();
  }
  disc(82, GOLD); disc(79, FELT); disc(60, "#355C4A"); c.strokeStyle = GOLD; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 60, 0, TAU); c.stroke();
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8; c.fillStyle = i % 2 ? GOLD : LIGHT; c.beginPath(); c.moveTo(Math.cos(a) * 54, Math.sin(a) * 54); c.lineTo(Math.cos(a + 0.22) * 18, Math.sin(a + 0.22) * 18); c.lineTo(Math.cos(a - 0.22) * 18, Math.sin(a - 0.22) * 18); c.fill(); }
  disc(18, DARK); disc(16, GOLD); disc(10, LIGHT); disc(5, PLUM);
  return wheelIm;
}
function drawWheel(ctx, x, y, r, sq, rot, a, extra) {
  pix(ctx, x, y, r * 1.12, r * sq * 1.12, r * sq * 1.12, (c) => {
    c.save(); c.scale(1, sq); c.rotate(rot); c.globalAlpha = a; c.imageSmoothingEnabled = true; const q = r * 1.0; c.drawImage(wheel(), -q, -q, q * 2, q * 2); c.restore();
    if (extra) extra(c);
  });
}
const WSPIN = 0.55;   // 바퀴 도는 빠르기(라디안/초)
function table(ctx, f, t, sq) {
  const u = out(t / f.d), left = clamp((f.dur - t) / 0.8), hurry = 1 + (1 - left) * 5, rot = t * WSPIN + (1 - u) * 5, a = Math.min(1, t / 0.12);
  if (f.under) {
    drawWheel(ctx, f.x, f.y, Math.max(8, f.r * u), sq, rot, a * 0.8, (c) => {
      const tick = t % 1, on = t > 1 ? env(tick, 0.02, 0.2, 0.55) : 0;
      if (on > 0) { const i = Math.floor(rnd(Math.floor(t), 2) * POCKET); c.save(); c.scale(1, sq); c.rotate(rot); c.globalCompositeOperation = "lighter"; c.globalAlpha = on * 0.8; c.fillStyle = LIGHT; for (const q of [0, 8, 16]) { const p = (i + q) * TAU / POCKET; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, f.r * 0.88, p, p + TAU / POCKET); c.fill(); } c.restore(); }
      rays(c, 0, 0, 20, f.r * 0.86, 8, -t * 0.8, sq, LIGHT, 0.16 * u);
      bulbs(c, ringPts(f.r * 0.965 * u, sq, 36), a, 7 * hurry);
      const b = -t * 3.1 * hurry, br = f.r * 0.82 * u;       // 반대로 도는 구슬과 꼬리
      for (let i = 7; i >= 0; i--) { c.globalAlpha = 1 - i * 0.12; c.fillStyle = CREAM; const s = 12 - i; c.fillRect(Math.cos(b + i * 0.07) * br - s / 2, Math.sin(b + i * 0.07) * br * sq - s / 2, s, s); }
      glow(c, Math.cos(b) * br, Math.sin(b) * br * sq, 28, 28, LIGHT, 1);
    });
    return;
  }
  // 가장자리에서 올라오는 빛 커튼 · 떠다니는 무늬
  pix(ctx, f.x, f.y, f.r + 20, f.r * sq + 110, f.r * sq + 10, (c) => { c.globalCompositeOperation = "lighter"; ringPts(f.r * u, sq, 28, t * 0.3).forEach(([x, y], i) => { const h = 34 + 26 * Math.sin(NOW * 4 + i * 1.7); c.fillStyle = i % 3 ? GOLD : PLUM; for (const [w, q] of [[14, 0.12], [6, 0.25]]) { c.globalAlpha = q * a; c.fillRect(x - w / 2, y - h, w, h); } }); }, "lighter");
  for (let i = 0; i < nq(10); i++) { const v = (rnd(i, 1) + t * 0.32) % 1, q = rnd(i, 2) * TAU, d = f.r * Math.sqrt(rnd(i, 3)) * 0.9; suit(ctx, i, f.x + Math.cos(q) * d, f.y + Math.sin(q) * d * sq - v * 80, K, Math.sin(v * Math.PI) * a, Math.cos(NOW * 3 + i)); }
}
function tableTick(ctx, f, t, sq) {
  if (f.under) return void pix(ctx, f.x, f.y, f.r * 1.05, f.r * sq * 1.05, f.r * sq * 1.05, (c) => { const u = out(t / 0.5); chipRing(c, f.r * u, 20 * (1 - u) + 4, sq, LIGHT, PLUM, u * 2, 1 - clamp(t / 0.65), 24); glow(c, 0, 0, 90, 70, LIGHT, env(t, 0.03, 0.12, 0.4)); });
  const n = 8, m = 0.18;                     // 칩 여덟이 테두리에서 미끄러져 가운데서 부딪힌다
  if (t < m) { pix(ctx, f.x, f.y - 12, f.r * 0.9, f.r * sq * 0.9, f.r * sq * 0.9, (c) => { for (let i = 0; i < n; i++) { const a = i * TAU / n + f.i, d = f.r * 0.8 * (1 - inn(t / m)), x = Math.cos(a) * d, y = Math.sin(a) * d * sq; trail(c, x * 1.0 + Math.cos(a) * 80, y + Math.sin(a) * 80 * sq, x, y, 20, i % 2 ? PLUM : GOLD, 1); } }, "lighter");
    for (let i = 0; i < n; i++) { const a = i * TAU / n + f.i, d = f.r * 0.8 * (1 - inn(t / m)); chipAt(ctx, f.x + Math.cos(a) * d, f.y - 12 + Math.sin(a) * d * sq, Math.floor(t * 30) + i, K, 1, f.row); } return; }
  boom(ctx, 0, f.x, f.y, 110, t - m, sq, { coins: 5, chips: 5, suits: 3, sparks: 8, dur: 0.55, seed: f.i * 5, row: f.row });
}
function tableEnd(ctx, f, t, sq) {
  if (!f.boom) { if (f.under && t < 0.4) drawWheel(ctx, f.x, f.y, f.r * (1 - 0.8 * inn(t / 0.4)), sq, t * 8, 1 - t / 0.4); return; }
  if (f.under) { if (t < 0.45) drawWheel(ctx, f.x, f.y, f.r, sq, 4.4 + 9 * t, 0.85 * (1 - inn(t / 0.45))); boom(ctx, 1, f.x, f.y, f.r, t, sq, { rings: 3, rays: 20 }); return void pillar(ctx, f.x, f.y, 60, 420, t, 0.9, GOLD, LIGHT, 5); }
  boom(ctx, 0, f.x, f.y, f.r, t, sq, { coins: 34, chips: 12, suits: 14, sparks: 26, dur: 1.4, row: f.row, big: 1.1 });
}

/* ── 하우스 엣지 — 금빛 불길 오라 · 도는 카드 여섯 · 머리 위 왕관 ── */
const CROWN = ["1000100001", "1100110011", "1111111111", "1222112221", "1111111111"];
function crown(ctx, x, y, a) {
  const k = 3, w = 10; ctx.save(); ctx.globalAlpha = a; const X = Math.round(x - w * k / 2), Y = Math.round(y);
  for (const [o, col] of [[1, DARK], [0, null]]) CROWN.forEach((r, j) => { for (let i = 0; i < w; i++) if (r[i] !== "0") { ctx.fillStyle = col || (r[i] === "2" ? PLUM : j < 2 ? CREAM : GOLD); ctx.fillRect(X + i * k - o * k, Y + j * k - o * k, k + o * k * 2, k + o * k * 2); } });
  ctx.restore();
}
function edge(ctx, f, t, sq, a = 1) {
  const st = f.start ? t : 9, open = st < 0.35 ? out(st / 0.35) : 1;
  if (f.under) {
    pix(ctx, f.x, f.y, 180, 170, 145, (c) => {
      glow(c, 0, 0, 84, 62, PLUM, 0.8 * a); chipRing(c, 62 * open, 9, sq, PLUM, GOLD, -NOW * 1.3, a, 14);
      rays(c, 0, -46, 24, 100 + 10 * Math.sin(NOW * 5), 12, NOW * 0.7, 1, GOLD, 0.4 * a);
      c.globalCompositeOperation = "lighter";         // 불길 — 몸 뒤로 타오른다
      for (let i = 0; i < 9; i++) {
        const x = (i - 4) * 12, y = -20 * Math.sqrt(1 - (x / 62) ** 2), h = (92 - Math.abs(i - 4) * 13) * (0.75 + 0.35 * Math.sin(NOW * 11 + i * 2.1)) * open;
        for (const [q, col] of [[1, PLUM], [0.6, GOLD]]) { c.globalAlpha = 0.42 * a; c.fillStyle = col; c.beginPath(); c.moveTo(x, y + 6); c.quadraticCurveTo(x - 14 * q, y - h * q * 0.35, x + Math.sin(NOW * 7 + i) * 7, y - h * q); c.quadraticCurveTo(x + 14 * q, y - h * q * 0.35, x, y + 6); c.fill(); }
      }
      c.globalCompositeOperation = "source-over";
      if (st < 0.6) { rays(c, 0, 0, 16, 170 * out(st / 0.25), 18, 0, sq, LIGHT, 1 - st / 0.6); chipRing(c, 170 * out(st / 0.45), 15 * (1 - st / 0.6) + 2, sq, GOLD, PLUM, st * 3, 1 - st / 0.6, 20); }
    });
  } else {
    for (let i = 0; i < nq(8); i++) { const v = (rnd(i, 8) + NOW * 0.8) % 1; ctx.globalAlpha = a * (1 - v); ctx.fillStyle = i % 2 ? PINK : LIGHT; ctx.fillRect(Math.round((f.x + (rnd(i, 9) - 0.5) * 90) / 2) * 2, Math.round((f.y - v * 130) / 2) * 2, 4, 4); } ctx.globalAlpha = 1;
    if (st < 0.5) pillar(ctx, f.x, f.y, 40, 260, st, 0.5, PLUM, LIGHT, 4);
    crown(ctx, f.x, f.y - 122 + Math.round(Math.sin(NOW * 3) * 2) - (1 - open) * 40, open * a); twinkle(ctx, f.x + 14, f.y - 124, (NOW * 0.9) % 1);
  }
  for (let i = 0; i < 6; i++) { const q = NOW * 1.7 + i * TAU / 6 + (1 - open) * 4, back = Math.sin(q) < 0; if (back !== !!f.under) continue; card(ctx, i, f.x + Math.cos(q) * 78 * open, f.y - 48 + Math.sin(q) * 26 * open + Math.sin(NOW * 2.6 + i) * 5, 1, Math.cos(q) * 0.25, q * 1.0, a, 1); }
}
function edgeEnd(ctx, f, t) {
  if (f.under) return;
  const u = clamp(t / 0.7); for (let i = 0; i < 6; i++) { const q = i * TAU / 6 + u, d = 78 + 80 * out(u); card(ctx, i, f.x + Math.cos(q) * d, f.y - 48 + Math.sin(q) * d * 0.4 + 50 * u * u, 1, q + u * 4, u * 9, 1 - u, 1); }
}

/* ── 777 종결식 — 무대가 어두워지고 조명 넷이 훑는다. 커다란 슬롯머신이 내려와 릴이 돌고, 불붙은 칩이 쏟아지고, 결과 간판이 켜진다 ── */
function machine(ctx, x, y, t, f) {
  const inT = out(t / 0.22), tail = f.life - t, a = Math.min(1, t / 0.1) * clamp(tail / 0.25), Y = y - (1 - inT) * 160, win = t >= f.show && f.res > 0, stops = [f.d + (f.show - f.d) * 0.3, f.d + (f.show - f.d) * 0.65, f.show];
  const jit = t < f.show && t > 0.2 ? Math.round(Math.sin(t * 90)) * 2 : 0, col = f.res === 2 ? PINK : LIGHT;
  if (win) pix(ctx, x, Y, 260, 170, 170, (c) => { const e = clamp((t - f.show) / 0.1) * a; rays(c, 0, 0, 60, 250, 18, NOW * 1.3, 0.66, f.res === 2 ? PINK : GOLD, e * 0.8); glow(c, 0, 0, 210, 140, f.res === 2 ? PLUM : GOLD, e); }, "lighter");
  pix(ctx, x + jit, Y, 166, 112, 92, (c) => {
    c.globalAlpha = a; const box = (w, h, q, yy = 0) => { c.fillStyle = q; c.fillRect(-w / 2, -h / 2 + yy, w, h); };
    box(300, 150, DARK); box(292, 158, DARK); box(292, 146, GOLD); box(280, 134, "#6B3560"); box(272, 126, "#4A2242");
    box(180, 34, DARK, -86); box(172, 28, GOLD, -86); box(164, 20, "#4A2242", -86);
    for (const s of [-1, 0, 1]) { c.fillStyle = GOLD; c.fillRect(s * 88 - 45, -60, 90, 120); }
    c.fillStyle = BRONZE; c.fillRect(146, -20, 10, 14); const lev = t < 0.4 ? Math.sin(clamp(t / 0.4) * Math.PI) * 34 : 0; c.fillStyle = LIGHT; c.fillRect(152, -52 + lev, 6, 44 - Math.min(40, lev)); c.fillStyle = RED; c.fillRect(148, -64 + lev, 14, 14);
    const P = []; for (let i = 0; i <= 13; i++) P.push([-140 + i * 21.5, -68], [-140 + i * 21.5, 68]); for (let i = 1; i < 6; i++) P.push([-140, -68 + i * 22.6], [140, -68 + i * 22.6]);
    bulbs(c, P, a, win ? 20 : 9, LIGHT, RED);
  });
  for (let i = 0; i < 3; i++) {
    let fr = Math.floor((t + i * 0.03) / 0.04) % 4; const on = t >= stops[i];
    if (on) fr = f.res === 2 && t >= f.show ? 6 : i === 2 && f.res === 0 ? 5 : 4;
    const rx = x + jit + (i - 1) * 88, ry = Y + (on && t - stops[i] < 0.1 ? 6 : 0);
    cell(ctx, "gm_slot", fr, rx, ry, 3, a);
    const e = on ? 1 - (t - stops[i]) / 0.3 : 0; if (e > 0) pix(ctx, rx, ry, 70, 80, 80, (c) => { glow(c, 0, 0, 66, 76, col, e); rays(c, 0, 0, 10, 70, 8, i, 1, CREAM, e * 0.8, 0.3); }, "lighter");
  }
  const lit = Math.floor(NOW * (win ? 12 : 4)) % 2; for (let i = 0; i < 3; i++) suit(ctx, i * 2 + lit, x + jit + (i - 1) * 40, Y - 86, K, a, 1);
  return a;
}
// 무대 어둡게 — 시전한 사람 화면에만. 남의 싸움 화면을 가리지 않는다
function dim(ctx, x, y, a, g, f) {
  if (g && f.pi !== g.mySeat) return;
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = "#0E0812"; ctx.fillRect(x - 2200, y - 1500, 4400, 3000); ctx.restore();
}
function jack(ctx, f, t, sq, g) {
  const seed = Math.round(f.x * 3 + f.y * 5), a = env(t, 0.2, f.life - 0.4, f.life);
  if (f.under) {
    dim(ctx, f.x, f.y, 0.55 * a, g, f);
    pix(ctx, f.x, f.y, f.r * 1.08, f.r * sq * 1.08, f.r * sq * 1.08, (c) => {
      const ch = clamp(t / f.show); glow(c, 0, 0, f.r, f.r * sq, ch > 0.99 && f.res === 2 ? PLUM : GOLD, a * (0.3 + 0.5 * ch)); const u = out(t / 0.35);
      chipRing(c, f.r * u, 22, sq, GOLD, PLUM, t * (0.8 + ch), a, 28); chipRing(c, f.r * 0.62 * u, 12, sq, PLUM, GOLD, -t * (1 + ch * 2), a * 0.9, 20);
      rays(c, 0, 0, 30, f.r * 0.6 * u, 14, t * 1.5, sq, LIGHT, a * 0.45); bulbs(c, ringPts(f.r * 0.8 * u, sq, 28, -t * 0.5), a, 10 + 10 * ch);
      for (let i = 0; i < f.n; i++) { const p = fall(f, seed, i), dt = t - p.at; if (dt > 0 && dt < 0.5) { c.save(); c.translate(p.x, p.y * sq); chipRing(c, 86 * out(dt / 0.4), 15 * (1 - dt / 0.5) + 2, sq, LIGHT, PLUM, i, 1 - dt / 0.5, 12); c.restore(); } }
    });
    return;
  }
  pix(ctx, f.x, f.y, 420, 520, f.r * sq, (c) => {        // 훑는 무대 조명 넷
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 4; i++) { const hx = (i - 1.5) * 190, k = clamp((t - f.show + 0.25) / 0.25), tx = Math.sin(NOW * 2.2 + i * 1.7) * f.r * 0.8 * (1 - k), ty = Math.cos(NOW * 1.7 + i) * f.r * 0.4 * sq * (1 - k); c.fillStyle = i % 2 ? PLUM : GOLD; for (const [w, q] of [[70, 0.1], [40, 0.12]]) { c.globalAlpha = q * a; c.beginPath(); c.moveTo(hx - 6, -520); c.lineTo(hx + 6, -520); c.lineTo(tx + w, ty); c.lineTo(tx - w, ty); c.fill(); c.beginPath(); c.ellipse(tx, ty, w, w * 0.45, 0, 0, TAU); c.fill(); } }
    for (let i = 0; i < f.n; i++) { const p = fall(f, seed, i), dt = t - p.at; if (dt < -0.22 || dt > 0) continue; const u = 1 + dt / 0.22; trail(c, p.x - 60, p.y * sq - (1 - u) * 460 - 170, p.x, p.y * sq - 14 - (1 - u) * 460, 40, i % 2 ? PLUM : GOLD, 1); }
  }, "lighter");
  for (let i = 0; i < f.n; i++) {
    const p = fall(f, seed, i), dt = t - p.at; if (dt < -0.22) continue;
    if (dt < 0) chipAt(ctx, f.x + p.x, f.y + p.y * sq - 14 - (1 + -(1 + dt / 0.22)) * 460, Math.floor(t * 30) + i, 3, 1, f.row);
    else if (dt < 0.7) boom(ctx, 0, f.x + p.x, f.y + p.y * sq, 80, dt, sq, { coins: 5, suits: 2, sparks: 6, dur: 0.6, seed: seed + i, row: f.row });
  }
  machine(ctx, f.x, f.y - 214, t, f);
}
const fall = (f, seed, i) => { const a = (i / f.n + rnd(seed, i) * 0.1) * TAU, d = f.r * (0.25 + 0.5 * rnd(seed, i + 7)); return { at: f.d + i * f.gap, x: Math.cos(a) * d, y: Math.sin(a) * d }; };
function shock(ctx, f, t, sq) { if (f.under) pix(ctx, f.x, f.y, f.r * 1.05, f.r * sq * 1.05, f.r * sq * 1.05, (c) => { const u = out(t / 0.4); chipRing(c, f.r * u, 40 * (1 - u) + 6, sq, PINK, PLUM, u, 1 - clamp(t / 0.6), 24); rays(c, 0, 0, 20, f.r * u, 24, 0, sq, PINK, 1 - clamp(t / 0.5)); }); }
function jackEnd(ctx, f, t, sq) {
  const R = f.res | 0;
  boom(ctx, f.under, f.x, f.y, f.r, t, sq, [{ pal: "dull", rings: 2, coins: 14, suits: 6, sparks: 20, dur: 1.1, big: 0.8, row: f.row }, { pal: "gold", rings: 3, rays: 20, coins: 40, chips: 8, suits: 16, sparks: 26, dur: 1.7, row: f.row }, { pal: "plum", rings: 4, rays: 24, coins: 64, chips: 16, suits: 26, sparks: 36, dur: 2, big: 1.25, row: f.row }][R]);
  if (f.under) { if (R > 0) { pillar(ctx, f.x, f.y, R === 2 ? 110 : 64, 560, t, R === 2 ? 1.3 : 0.9, R === 2 ? PLUM : GOLD, R === 2 ? PINK : LIGHT, 7); if (R === 2) for (const s of [-1, 1]) pillar(ctx, f.x + s * 170, f.y + 20, 34, 420, t - 0.12, 0.9, GOLD, LIGHT, 8 + s); } return; }
  if (R === 2) for (let i = 0; i < 14; i++) { const v = t / 1.7 - rnd(i, 1) * 0.25; if (v > 0 && v < 1) card(ctx, i, f.x + (rnd(i, 2) - 0.5) * f.r * 2 + Math.sin(v * 9 + i) * 24, f.y - 420 + v * 440, 1, Math.sin(v * 8 + i), t * 7 + i, clamp((1 - v) * 4), i % 2); }   // 흩날리는 카드
  word(ctx, ["LOSE", "WIN", "JACKPOT"][R], f.x, f.y - 336, R === 2 ? 6 : 5, t, [DULLC, GOLD, PINK][R], clamp((R === 2 ? 1.9 : 1.4) - t) * 1);
}

/* ── 도파민 — 커진 릴 셋이 전구 틀 안에서 돌고, 금빛 꼬리를 단 카드가 날아가 결과대로 터진다 ── */
const REEL = { x: ["gm_dreel", 0], coin: ["gm_dreel", 1], red: ["gm_dreel", 2], crown: ["gm_dreel", 3], seven: ["gm_slot", 4], top: ["gm_slot", 6] };
const DTONE = { miss: "dull", even: "gold", hit: "red", seven: "gold", can: "dull", big: "gold", jack: "plum" };
function dopa(ctx, f, t, sq, g) {
  const R = GM_DOPA.res[f.res | 0] || GM_DOPA.res[1], L = R.lock, h = g && g.heroes && g.heroes[f.pi], here = h && h.map === f.map && Number.isFinite(h.x), hx = here ? h.x : f.x, hy = here ? h.y : f.y;
  const P = PAL[DTONE[R.id]], done = t >= L[2], ry = hy - 168, tail = f.life - t, a = t < 0.1 ? t / 0.1 : t > R.hit + 0.4 ? clamp(tail / (f.life - R.hit - 0.4)) : 1, good = done && R.id !== "miss" && R.id !== "can";
  if (f.under) {
    if (R.hush && done && t < R.hit + 0.3) dim(ctx, f.x1, f.y1, 0.6 * env(t - L[2], 0.12, R.hit - L[2], R.hit - L[2] + 0.3), g, f);
    if (t < R.hit + 0.1) pix(ctx, f.x1, f.y1, 70, 56, 56, (c) => { const u = clamp(t / R.hit), r = 64 - 26 * u; glow(c, 0, 0, 60, 46, done ? P[0] : GOLD, 0.7); chipRing(c, r, 8, sq, GOLD, done ? P[2] : PLUM, t * 6, 1, 8); rays(c, 0, 0, r * 0.2, r * 0.8, 4, -t * 5, sq, CREAM, 0.7, 0.4, 1); });   // 조여드는 조준 고리
    return;
  }
  pix(ctx, hx, ry, 160, 100, 100, (c) => {
    if (good) { rays(c, 0, 0, 40, 156, 16, NOW * 1.6, 0.62, P[1], a * 0.7); glow(c, 0, 0, 130, 84, P[0], a * 0.9); }
    c.globalAlpha = a; const box = (w, hh, q) => { c.fillStyle = q; c.fillRect(-w / 2, -hh / 2, w, hh); };
    box(204, 102, DARK); box(198, 98, done ? P[0] : GOLD); box(188, 88, "#4A2242");
    const B = []; for (let i = 0; i <= 9; i++) B.push([-95 + i * 21.1, -45], [-95 + i * 21.1, 45]); for (const y of [-22, 0, 22]) B.push([-95, y], [95, y]);
    bulbs(c, B, a, good ? 18 : 8, LIGHT, RED);
  });
  for (let i = 0; i < 3; i++) {
    const x = hx + (i - 1) * 60, sym = R.reel[i], st = L[i]; let name = "gm_slot", fr = Math.floor((t + i * 0.03) / 0.04) % 4;
    if (sym === "slip" && t >= st - 0.2) { const u = (t - (st - 0.2)) / 0.2; [name, fr] = u < 0.35 ? ["gm_slot", 4] : u < 1 ? ["gm_dreel", 4 + Math.min(2, Math.floor((u - 0.35) / 0.65 * 3))] : ["gm_dreel", 7]; }
    else if (t >= st && REEL[sym]) [name, fr] = REEL[sym];
    cell(ctx, name, fr, x, ry + (t >= st && t - st < 0.08 ? 5 : 0), K, a);
    const e = t >= st && R.id !== "miss" && sym !== "slip" ? 1 - (t - st) / 0.25 : 0; if (e > 0) pix(ctx, x, ry, 50, 56, 56, (c) => { glow(c, 0, 0, 46, 52, P[1], e); rays(c, 0, 0, 8, 50, 8, i, 1, CREAM, e, 0.3); }, "lighter");
  }
  const col = R.id === "hit" ? 0 : R.id === "jack" ? 1 : 2, gold = good && R.id !== "hit" ? 1 : 0;
  if (done && t < R.hit) {
    const at = (u) => [hx + (f.x1 - hx) * u, hy - GAMBLER.lift + (f.y1 - 28 - hy + GAMBLER.lift) * u - Math.sin(u * Math.PI) * 80], u = (t - L[2]) / (R.hit - L[2]), p = at(u);
    pix(ctx, p[0], p[1], 200, 160, 160, (c) => { for (let j = 0; j < 7; j++) { const b = at(clamp(u - j * 0.06)), e = at(clamp(u - j * 0.06 - 0.08)); trail(c, e[0] - p[0], e[1] - p[1], b[0] - p[0], b[1] - p[1], 36 - j * 4, j % 2 ? P[2] : P[0], 0.9 - j * 0.1); } glow(c, 0, 0, 56, 56, P[1], 0.9); }, "lighter");
    card(ctx, col, p[0], p[1], 2, t * 16, t * 12, 1, gold);
  } else if (t >= R.hit && R.id !== "miss") card(ctx, col, f.x1, f.y1 - 34, 2, 0.25, 0, 1 - (t - R.hit) / 0.45, gold);
  else if (t >= R.hit) { const u = (t - R.hit) / 0.6; for (let i = 0; i < 10; i++) { ctx.globalAlpha = clamp(1 - u); ctx.fillStyle = i % 3 ? DULLC : RED; ctx.fillRect(Math.round((f.x1 + (rnd(i, 1) - 0.5) * (30 + 60 * u)) / 2) * 2, Math.round((f.y1 - 34 + (rnd(i, 2) - 0.5) * 40 + 50 * u * u) / 2) * 2, 8, 6); } ctx.globalAlpha = 1; }
}
const DHIT = {
  even: { R: 70, coins: 6, suits: 2, sparks: 6, dur: 0.8, rings: 1 }, hit: { R: 100, pal: "red", coins: 4, suits: 12, sparks: 16, dur: 0.9 }, can: { R: 80, pal: "dull", coins: 3, suits: 2, sparks: 14, dur: 0.8, rings: 1 },
  seven: { R: 140, coins: 24, suits: 7, sparks: 20, dur: 1.2, rings: 3, pil: [48, 380] }, big: { R: 170, coins: 44, chips: 8, suits: 8, sparks: 22, dur: 1.4, rings: 3, big: 1.2, pil: [60, 420] },
  jack: { R: 240, pal: "plum", coins: 60, chips: 16, suits: 24, sparks: 34, dur: 1.5, rings: 4, rays: 24, big: 1.4, pil: [110, 560], say: "JACKPOT" },
};
function dopaHit(ctx, f, t, sq) {
  const o = DHIT[(GM_DOPA.res[f.res | 0] || {}).id]; if (!o) return;
  boom(ctx, f.under, f.x, f.y, o.R, t, sq, { ...o, row: f.row });
  if (f.under) { if (o.pil) pillar(ctx, f.x, f.y, o.pil[0], o.pil[1], t, 1, o.pal ? PLUM : GOLD, o.pal ? PINK : LIGHT, 6); return; }
  if (o.say) word(ctx, o.say, f.x, f.y - 230, 6, t, PINK, clamp((1.4 - t) * 3));
}

const KINDS = { sk_gm_chip: chip, sk_gm_hit: hit, sk_gm_full: full, sk_gm_bet: bet, sk_gm_veil: veil, sk_gm_veilally: veilAlly, sk_gm_veilend: veilEnd, sk_gm_block: block, sk_gm_dice: dice, sk_gm_dicehit: diceHit, sk_gm_rain: rain, sk_gm_dd: dd,
  sk_gm_table: table, sk_gm_tabletick: tableTick, sk_gm_tableend: tableEnd, sk_gm_edge: edge, sk_gm_edgeend: edgeEnd, sk_gm_777: jack, sk_gm_shock: shock, sk_gm_777end: jackEnd, sk_gm_dopa: dopa, sk_gm_dopahit: dopaHit };
const HOLD = new Set(["sk_gm_veil", "sk_gm_edge"]);   // 0.25~0.3초마다 새로 오는 유지 장
/* gamblerArt.js drawGamblerFx 가 f.show 인 연출을 넘긴다. t — 지난 초. q — 연출 품질(알갱이 수 · 점 크기) */
export function drawGamblerShow(ctx, f, t, sq, g, now, q = 1) {
  const fn = KINDS[f.kind]; if (!fn) return false;
  NOW = now; Q = q; S = q < COARSE.q ? COARSE.s : K;
  try { return paint(ctx, f, t, sq, g, fn); } finally { S = K; }   // pix 는 마술사 연출도 쓴다 — 굵기를 되돌린다
}
function paint(ctx, f, t, sq, g, fn) {
  let s = f;
  if (HOLD.has(f.kind) && g) {               // 겹친 유지 장은 가장 새 것 하나만 — 두 번 겹쳐 밝아지지 않게. 시작 연출은 이어 준다
    let first = t;
    for (const o of g.fx) if (o.kind === f.kind && o.pi === f.pi && o.map === f.map) { const e = o.life - o.t; if (e < t - 1e-6) return true; if (o.start) first = e; }
    if (!f.start && first > t) s = { ...f, start: 1 };
    if (s.start) return fn(ctx, s, first, sq), true;
  }
  fn(ctx, s, t, sq, g);
  return true;
}
