/* ── Illusionist 005 스킬 연출 「거울 무대」(12월 23일 — 연습장 시안을 같은 날 사용자 "둘 다 실제 게임에 적용해줘"로 실제 게임에 열었다) ─────────────
   illusionArt.js drawIllusionFx 가 부른다. 잔광 시간은 화면이 연출을 처음 볼 때 illusionShowOn 이 더한다(RpgView.jsx · Sandbox.jsx) — 서버는 모른다.
   판정 · 수치 · 서버는 건드리지 않는다. 시각과 크기는 연출에 실려 온 판정 값(r · w · len · hits · end …)을 그대로 쓴다.
   한 연출을 두 겹으로 그린다 — 땅(f.under, 사람 · 몹 아래: 마법진 · 빛살 · 뒤쪽 카드)과 위(앞쪽 카드 · 절단선 · 유리 조각 · 나비).
   붓은 도박꾼 연출(gamblerShowArt.js)의 것을 같이 쓰고, 이 직업만의 것(트럼프 · 유리 조각 · 빛 나비 · 마법진 · 절단선)만 여기 있다.
   그리기가 밀리거나(LOD) 남의 연출을 줄일 때(Q < 1)는 알갱이와 함께 큰 판(곁 기둥 · 겹 고리 · 만화경)도 덜어 낸다. 무대 어둠은 시전자 본인 화면에만 깔린다. */
import { cell } from "./illusionArt.js";
import { ILLUSION_PX as SH } from "./illusionPxData.js";
import { BITS, clamp, env, glow, inn, mark, out, pillar, pix, rays, rnd, trail } from "./gamblerShowArt.js";

const TAU = Math.PI * 2, K = 2;
const DEEP = "#2A1C3A", VIO = "#8455B8", LAV = "#B7A9D8", CREAM = "#FFF4E6", BLUE = "#9CC3E8", ROSE = "#E3B7C8", NIGHT = "#0F0A18";
const PAL = { violet: [VIO, LAV, ROSE], cream: [LAV, CREAM, VIO], blue: ["#5F8FC4", BLUE, LAV] };
const idx = (i, n) => ((Math.floor(i) % n) + n) % n;             // 그림 번호 — 자리값(소수)이 들어와도 정수로
const SUITS = ["heart", "spade", "dia", "club"];

/* 연출이 끝난 뒤 남는 조각 · 잔광 시간(초) — 화면이 연출을 처음 볼 때 한 번 더한다(판정과 무관) */
export const IL_SHOW_TAIL = { sk_il_hit: 0.3, sk_il_ready: 0.2, sk_il_spend: 0.25, sk_il_shuffle: 0.65, sk_il_slash: 0.1, sk_il_cut: 0.4, sk_il_prison: 0.75, sk_il_blink: 0.55, sk_il_fist: 0.7, sk_il_ghost: 0.3, sk_il_final: 1.2, sk_il_rain: 0.3 };
export function illusionShowOn(f) {
  if (!f.kind.startsWith("sk_il_") || f.show) return;
  f.show = 1;
  const add = IL_SHOW_TAIL[f.kind] || 0;
  f.t += add; f.life += add;
}

/* ── 이 직업의 그림 조각 — 한 번 구워 정수 배로 찍는다 ─────────── */
let NOW = 0, Q = 1, ROW = 0;   // ROW — 연마 합계 색(0 기본 · 1 카드 테두리가 푸른빛 · 2 뒷면에 거울 무늬까지)
const nq = (n) => Math.max(1, Math.round(n * Q));
const baked = {};
const bake = (key, w, h, fn) => { if (!baked[key]) { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d")); baked[key] = c; } return baked[key]; };
// 트럼프(22×30) — 앞은 크림 바탕에 무늬, 뒤는 보랏빛 격자. 연마 합계 색(ROW)에 따라 테두리와 뒷면 무늬가 바뀐다
const face = (i) => bake(`f${i}${ROW ? 1 : 0}`, 22, 30, (g) => {
  const edge = ROW ? BLUE : LAV;
  g.fillStyle = DEEP; g.fillRect(1, 0, 20, 30); g.fillRect(0, 1, 22, 28);
  g.fillStyle = CREAM; g.fillRect(1, 1, 20, 28); g.fillStyle = edge; g.fillRect(1, 27, 20, 2); g.fillRect(19, 1, 2, 28); if (ROW) { g.fillRect(1, 1, 20, 1); g.fillRect(1, 1, 1, 28); }
  const col = i % 2 ? "#4A2F6E" : "#B5607F"; g.fillStyle = col;
  BITS[SUITS[i]].forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === "1") g.fillRect(7 + x, 11 + y, 1, 1); });
  for (const [x, y, d] of [[3, 3, 1], [17, 25, -1]]) ["010", "101", "111", "101", "101"].forEach((r, j) => { for (let q = 0; q < 3; q++) if (r[q] === "1") g.fillRect(x + q * d, y + j * d, 1, 1); });   // 귀퉁이 A
});
const back = () => bake(`b${ROW}`, 22, 30, (g) => {
  g.fillStyle = DEEP; g.fillRect(1, 0, 20, 30); g.fillRect(0, 1, 22, 28);
  g.fillStyle = ROW ? BLUE : LAV; g.fillRect(1, 1, 20, 28); g.fillStyle = "#5C3A86"; g.fillRect(3, 3, 16, 24);
  g.fillStyle = ROW === 2 ? ROSE : VIO; for (let y = 0; y < 24; y++) for (let x = 0; x < 16; x++) if ((x + y) % 6 === 0 || (x - y + 48) % 6 === 0) g.fillRect(3 + x, 3 + y, 1, 1);
  g.fillStyle = CREAM; for (let y = -4; y <= 4; y++) { const w = 4 - Math.abs(y); g.fillRect(11 - w, 15 + y, w * 2, 1); } g.fillStyle = BLUE; g.fillRect(10, 13, 2, 4);
});
// 카드 한 장 — rot 기울기, turn(라디안) 앞뒤로 도는 정도
function card(ctx, i, x, y, k = 1, rot = 0, turn = 0, a = 1) {
  if (a <= 0) return;
  const c = Math.cos(turn), im = c >= 0 ? face(idx(i, 4)) : back();
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.imageSmoothingEnabled = false; ctx.translate(Math.round(x), Math.round(y)); if (rot) ctx.rotate(rot); ctx.scale(Math.max(0.14, Math.abs(c)), 1);
  ctx.drawImage(im, -11 * k, -15 * k, 22 * k, 30 * k); ctx.restore();
}
// 유리 조각 셋 — 밝은 면 · 어두운 면
const GLASS = [[[1, 11], [6, 0], [12, 9]], [[0, 4], [11, 1], [8, 12]], [[3, 0], [9, 5], [4, 13]]];
function shard(ctx, i, x, y, k, rot, a, warm) {
  if (a <= 0) return;
  const j = idx(i, 3), im = bake(`g${j}${warm ? 1 : 0}`, 14, 14, (g) => {
    const p = GLASS[j], poly = (q, col) => { g.fillStyle = col; g.beginPath(); q.forEach(([X, Y]) => g.lineTo(X, Y)); g.fill(); };
    poly(p, warm ? LAV : BLUE); poly([p[0], p[1], [(p[1][0] + p[2][0]) / 2, (p[1][1] + p[2][1]) / 2]], "#FFFFFF");
    g.strokeStyle = warm ? VIO : "#5F8FC4"; g.beginPath(); p.forEach(([X, Y]) => g.lineTo(X, Y)); g.closePath(); g.stroke();
  });
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.imageSmoothingEnabled = false; ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(rot); ctx.drawImage(im, -7 * k, -7 * k, 14 * k, 14 * k); ctx.restore();
}
// 빛 나비 — 날개 한쪽을 접었다 편다
const WING = ["0111000", "1222100", "1232210", "0122210", "0012221", "0122210", "1232100", "0121000", "0010000"];
function fly(ctx, i, x, y, k, a) {
  if (a <= 0) return;
  const pal = [PAL.violet, PAL.blue, PAL.cream][idx(i, 3)], im = bake(`w${idx(i, 3)}`, 7, 9, (g) => WING.forEach((r, Y) => { for (let X = 0; X < 7; X++) if (r[X] !== "0") { g.fillStyle = [0, pal[0], pal[1], "#FFFFFF"][r[X]]; g.fillRect(6 - X, Y, 1, 1); } }));
  const w = Math.max(2, Math.round(7 * k * (0.3 + 0.7 * Math.abs(Math.sin(NOW * 13 + i * 1.7)))));
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.imageSmoothingEnabled = false; ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(Math.sin(NOW * 3 + i) * 0.35);
  ctx.drawImage(im, 0, -4 * k, w, 9 * k); ctx.scale(-1, 1); ctx.drawImage(im, 0, -4 * k, w, 9 * k); ctx.restore();
}
const twinkle = (ctx, x, y, u, k = K, row = 3) => { if (u >= 0 && u < 1) cell(ctx, "il_bits", Math.floor(u * 8), x, y, k, 1, row); };

/* 마법진 — 굵은 테 · 눈금 띠 · 엇갈린 별 · 안쪽 반대로 도는 별. 이 직업의 모든 바닥 무늬가 이 꼴이다(바깥 테 = 판정 반지름) */
function star(c, r, n, step, rot) { c.beginPath(); for (let i = 0; i < n; i++) { const p = rot + i * step * TAU / n; c.lineTo(Math.cos(p) * r, Math.sin(p) * r); } c.closePath(); c.stroke(); }
function sigil(c, r, sq, rot, a, P = PAL.violet, n = 8) {
  if (a <= 0 || r < 6) return;
  c.save(); c.scale(1, sq); c.globalAlpha *= clamp(a);
  const ring = (q, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.arc(0, 0, Math.max(1, q), 0, TAU); c.stroke(); };
  ring(r - 4, 8, P[0]); ring(r - 2, 3, CREAM); ring(r * 0.82, 3, P[1]);
  c.fillStyle = P[1]; for (let i = 0; i < n * 3; i++) { const p = -rot + i * TAU / (n * 3), q = r * 0.89, s = i % 3 ? 3 : 6; c.save(); c.rotate(p); c.translate(q, 0); c.rotate(Math.PI / 4); c.fillRect(-s / 2, -s / 2, s, s); c.restore(); }
  c.lineWidth = 3; c.strokeStyle = P[1]; star(c, r * 0.82, n, 3, rot); c.strokeStyle = P[2]; c.globalAlpha *= 0.8; star(c, r * 0.46, 5, 2, -rot * 1.6); ring(r * 0.46, 2, P[2]);
  c.restore();
}
// 퍼지는 얇은 고리
function wave(c, r, w, sq, col, a) { if (a <= 0 || r <= 1 || w <= 0) return; c.save(); c.scale(1, sq); c.globalAlpha *= clamp(a); c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.lineWidth = Math.max(2, w * 0.3); c.strokeStyle = CREAM; c.beginPath(); c.arc(0, 0, r + w * 0.4, 0, TAU); c.stroke(); c.restore(); }
// 절단선 — 가운데가 굵고 끝이 뾰족한 빛줄기. u 0~1: 빠르게 그어지고 천천히 가늘어진다
function slit(c, x, y, ang, len, w, u, A = VIO) {
  if (u <= 0 || u >= 1) return;
  const L = len * out(u / 0.22), k = w * (1 - inn((u - 0.15) / 0.85)), x0 = -len / 2;
  c.save(); c.translate(x, y); c.rotate(ang); c.globalCompositeOperation = "lighter";
  for (const [q, col, a] of [[1, A, 0.55], [0.6, LAV, 0.7], [0.28, CREAM, 1]]) { c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.moveTo(x0, 0); c.lineTo(x0 + L * 0.55, -k * q / 2); c.lineTo(x0 + L, 0); c.lineTo(x0 + L * 0.55, k * q / 2); c.fill(); }
  c.restore();
}
// 허공의 금 — 가운데에서 꺾이며 뻗는 유리 금
function cracks(c, R, n, u, seed, a) {
  if (u <= 0 || a <= 0) return;
  c.save(); c.globalAlpha *= clamp(a); c.lineJoin = "bevel";
  for (const [w, col] of [[7, VIO], [3, "#FFFFFF"]]) {
    c.lineWidth = w; c.strokeStyle = col; c.beginPath();
    for (let i = 0; i < n; i++) { let p = (i + rnd(seed, i) * 0.7) / n * TAU; c.moveTo(0, 0); let X = 0, Y = 0; const L = R * (0.6 + 0.4 * rnd(seed, i + 9)) * u; for (let j = 0; j < 4; j++) { p += (rnd(seed + i, j) - 0.5) * 0.9; X += Math.cos(p) * L / 4; Y += Math.sin(p) * L / 4; c.lineTo(X, Y); if (j === 1) { c.lineTo(X + Math.cos(p + 0.9) * L * 0.2, Y + Math.sin(p + 0.9) * L * 0.2); c.moveTo(X, Y); } } }
    c.stroke();
  }
  c.restore();
}

/* 흩어지는 카드 · 유리 · 나비 · 불티 — 카드와 유리는 솟았다 떨어지고 나비는 흔들리며 날아오른다. R: 퍼지는 반지름, h: 솟는 높이 */
function burst(ctx, x, y, t, sq, { cards = 0, glass = 0, flies = 0, sparks = 0, R, h, dur, seed, P = PAL.violet, k = 1 }) {
  const all = cards + glass + flies + sparks, total = nq(all), kn = all / total;
  for (let q = 0; q < total; q++) {
    const i = Math.floor(q * kn), life = dur * (0.6 + 0.4 * rnd(seed, i)); if (t < 0 || t > life) continue;
    const v = t / life, a = (i * 0.618 + rnd(seed, i + 40) * 0.15) * TAU, d = R * (0.3 + 0.75 * rnd(seed, i + 80)) * out(v), up = h * (0.45 + 0.65 * rnd(seed, i + 120)), al = v > 0.7 ? (1 - v) / 0.3 : 1;
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * sq, z = up * 4 * v * (1 - v) * (1 - v * 0.4), spin = t * (5 + 5 * rnd(seed, i + 7)) * (i % 2 ? 1 : -1) + i;
    if (i < cards) card(ctx, i, px, py - z, k, spin * 0.6, spin * 1.7, al);
    else if (i < cards + glass) shard(ctx, i, px, py - z, i % 4 ? 1 : 2, spin, al, i % 3 === 0);
    else if (i < cards + glass + flies) fly(ctx, i, px + Math.sin(t * 6 + i) * 12, py - up * 1.2 * out(v) - 10, K, al);
    else { const s = v < 0.4 ? 6 : v < 0.75 ? 4 : 2; ctx.globalAlpha = al; ctx.fillStyle = v < 0.25 ? CREAM : P[i % 3]; ctx.fillRect(Math.round(px / 2) * 2, Math.round((py - z) / 2) * 2, s, s); ctx.globalAlpha = 1; }
  }
}
/* 큰 폭발 — 땅: 마법진 · 충격파 · 빛살 / 위: 십자 섬광 · 꽃처럼 펼쳐지는 카드 · 조각들. 바깥 고리는 판정 반지름 R 에서 멎는다 */
function boom(ctx, under, x, y, R, t, sq, o = {}) {
  if (t < 0) return;
  const P = o.P || PAL.violet, rings = Q < 1 ? 1 : o.rings || 2, seed = Math.round(x * 3 + y) + (o.seed || 0);
  if (under) return void pix(ctx, x, y, R * 1.12 + 8, R * sq * 1.12 + 8, R * sq * 1.12 + 8, (c) => {
    glow(c, 0, 0, R * 1.1, R * 1.1 * sq, P[0], env(t, 0.04, 0.2, 0.95) * 0.8, R > 250);
    rays(c, 0, 0, R * 0.1, R * (0.4 + 0.7 * out(t / 0.22)), o.rays || 16, seed + t * 0.6, sq, P[1], env(t, 0.03, 0.14, 0.65) * 0.8);
    sigil(c, R * out(t / 0.25), sq, seed + t * 1.5, env(t, 0.02, 0.4, 0.95), P);
    for (let i = 0; i < rings; i++) { const tt = t - i * 0.1; if (tt > 0) wave(c, R * 0.98 * out(tt / 0.4), Math.max(3, Math.min(24, R * 0.14) * (1 - tt / 0.6)), sq, P[i % 3], env(tt, 0.02, 0.2, 0.6)); }
  });
  const f = env(t, 0.02, 0.08, 0.36) * (R > 250 ? 0.55 : 1), r = R * (0.3 + 0.4 * out(t / 0.12));
  if (f > 0) pix(ctx, x, y - 16, R * 1.1, R * 1.05, R * 0.9, (c) => {
    glow(c, 0, 0, r * 1.2, r, P[0], f, R > 250); glow(c, 0, 0, r * 0.55, r * 0.5, CREAM, f * 0.8, R > 250);
    rays(c, 0, 0, r * 0.1, R * (0.6 + 0.45 * out(t / 0.1)), 4, 0, 0.85, CREAM, f, 0.3, 1); rays(c, 0, 0, r * 0.1, R * 0.7, 8, 0.39, 0.85, P[1], f * 0.8, 0.26);
  }, "lighter");
  const n = nq(o.bloom || 0), u = t / 0.7;
  if (o.bloom && u < 1) for (let i = 0; i < n; i++) { const a = i * TAU / n + t * 2.4, d = R * 0.85 * out(u); card(ctx, i, x + Math.cos(a) * d, y - 20 + Math.sin(a) * d * sq, o.bk || 1, a + Math.PI / 2, u * 5, clamp((1 - u) * 3)); }
  burst(ctx, x, y - 10, t, sq, { cards: 6, glass: 8, flies: 4, sparks: 14, R: R * 0.95, h: 60 + R * 0.5, dur: 1, seed, P, ...o.b });
}

/* ── 절단 카드(평타) — 빛 꼬리를 끄는 카드와 잔상 셋 ── */
function throwCard(ctx, f, t, sq) {
  if (f.under) return;
  const ax = f.ax || 1, ay = (f.ay || 0) * sq, hx = f.x0 + ax * 16, hy = f.y0 + ay * 16, m = env(t, 0.03, f.d, f.d + 0.12);
  if (m > 0) pix(ctx, hx, hy, 46, 46, 46, (c) => { glow(c, 0, 0, 36, 36, VIO, m); rays(c, 0, 0, 3, 42, 4, t * 9, 1, CREAM, m, 0.3); }, "lighter");
  if (t < f.d) return void card(ctx, f.x, hx, hy, 1, t * 14, t * 20);
  const d = Math.min(f.len, f.v * (t - f.d)), x = f.x0 + ax * d, y = f.y0 + ay * d, L = Math.min(d, 150);
  pix(ctx, x, y, 166, 166, 166, (c) => { trail(c, -ax * L, -ay * L, 0, 0, 30, VIO, 1); trail(c, -ax * L * 0.8, -ay * L * 0.8, 0, 0, 16, LAV, 0.8); trail(c, -ax * L * 0.6, -ay * L * 0.6, 0, 0, 6, CREAM, 1); glow(c, 0, 0, 30, 30, LAV, 0.7); }, "lighter");
  for (let i = 3; i > 0; i--) if (d > i * 26) { card(ctx, f.x, x - ax * i * 26, y - ay * i * 26, 1, (t - i * 0.02) * 26, 0, 0.42 - i * 0.1); twinkle(ctx, x - ax * i * 34 - ay * 12 * (i % 2 ? 1 : -1), y - ay * i * 34 + ax * 12 * (i % 2 ? 1 : -1), (t * 5 + i * 0.3) % 1, 1, 2 + i % 2); }
  card(ctx, f.x, x, y, 1, t * 26, 0);
}
function hit(ctx, f, t, sq) {
  const y = f.y - 28, s = Math.round(f.x * 3 + f.y * 5), a = Math.atan2((f.ay || 0) * sq, f.ax || 1), e = env(t, 0.02, 0.06, 0.24);
  if (f.under) return void pix(ctx, f.x, f.y, 64, 52, 52, (c) => { wave(c, 54 * out(t / 0.28), 9 * (1 - t / 0.45), sq, VIO, 1 - t / 0.42); });
  if (t < 0.4) pix(ctx, f.x, y, 90, 90, 90, (c) => { glow(c, 0, 0, 46, 46, VIO, e); rays(c, 0, 0, 4, 56 * out(t / 0.08), 8, s, 1, LAV, e, 0.26); slit(c, 0, 0, a - 0.55, 160, 16, t / 0.3); slit(c, 0, 0, a + 0.75, 140, 13, (t - 0.05) / 0.3, BLUE); }, "lighter");
  burst(ctx, f.x, f.y - 16, t, sq, { cards: 2, glass: 4, flies: 1, sparks: 6, R: 58, h: 52, dur: 0.6, seed: s });
}

/* ── 트릭 — 셋 모이면 카드 셋이 돌며 발밑 별이 켜지고, 쓰면 바깥으로 터진다 ── */
function ready(ctx, f, t, sq) {
  const a = env(t, 0.08, f.life * 0.55, f.life);
  if (f.under) pix(ctx, f.x, f.y, 90, 74, 74, (c) => { glow(c, 0, 0, 78, 60, VIO, a * 0.7); sigil(c, 74 * out(t / 0.25), sq, t * 2.4, a, PAL.violet, 8); });
  for (let i = 0; i < 3; i++) { const p = i * TAU / 3 + t * 6; if (Math.sin(p) < 0 !== !!f.under) continue; card(ctx, i, f.x + Math.cos(p) * 52, f.y - 40 + Math.sin(p) * 20, 1, Math.cos(p) * 0.2, p - Math.PI / 2, a); }
  if (!f.under) burst(ctx, f.x, f.y - 20, t, sq, { flies: 3, sparks: 8, R: 54, h: 60, dur: f.life, seed: 5 });
}
function spend(ctx, f, t, sq) {
  const a = env(t, 0.02, 0.15, f.life);
  if (f.under) return void pix(ctx, f.x, f.y, 120, 100, 100, (c) => { wave(c, 84 * out(t / 0.35), 10 * (1 - t / 0.6), sq, VIO, a); rays(c, 0, 0, 14, 90 * out(t / 0.2), 12, t, sq, LAV, a * 0.8); });
  for (let i = 0; i < 3; i++) { const p = Math.PI / 2 + (i - 1) * 2.1, d = 34 + 76 * out(t / 0.3); card(ctx, i, f.x + Math.cos(p) * d, f.y - 24 + Math.sin(p) * d * sq, 1, p, t * 12, a); }   // 위쪽은 스킬 이름 자리라 비켜 난다
}

/* ── 폭렬 셔플 — 손 위에 큰 부채가 펼쳐지고 카드가 휘어 날아 꽂힌 뒤, 카드 꽃이 피며 터진다 ── */
function shuffle(ctx, f, t, sq) {
  const n = f.n || 5, gap = n > 1 ? (f.last - f.first) / (n - 1) : 0, R = f.r, seed = Math.round(f.x + f.y);
  const land = (i) => { const a = rnd(i, 5) * TAU, d = R * 0.5 * Math.sqrt(rnd(i, 9)); return [f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * sq]; };
  if (f.under) {
    if (t < f.end) pix(ctx, f.x, f.y, R * 1.05, R * sq * 1.05, R * sq * 1.05, (c) => { const u = t / f.end; glow(c, 0, 0, R, R * sq, VIO, 0.35 + 0.45 * u); sigil(c, R * (0.5 + 0.5 * out(t / 0.2)), sq, t * (1.5 + 4 * u), 0.5 + 0.5 * u); });
    boom(ctx, 1, f.x, f.y, R, t - f.end, sq, { rings: 3, rays: 20 });
    for (let i = 0; i < n; i++) { const v = t - f.first - i * gap - f.fly, p = land(i); if (v > 0 && v < 0.45) pix(ctx, p[0], p[1], 70, 58, 58, (c) => wave(c, 60 * out(v / 0.3), 10 * (1 - v / 0.45), sq, i % 2 ? ROSE : LAV, 1 - v / 0.45)); }
    return;
  }
  const hand = env(t, 0.06, f.last, f.last + 0.15);
  if (hand > 0) {
    pix(ctx, f.x0, f.y0 - 16, 90, 90, 70, (c) => { glow(c, 0, 0, 76, 62, VIO, hand * 0.8); rays(c, 0, 0, 20, 86, 12, NOW, 1, LAV, hand * 0.55, 0.3); }, "lighter");
    for (let i = 0; i < n; i++) if (t < f.first + i * gap) { const p = (i - (n - 1) / 2) * 0.34 * out(t / f.first); card(ctx, i, f.x0 + Math.sin(p) * 46, f.y0 + 20 - Math.cos(p) * 46, 1, p, 0, hand); }
  }
  for (let i = 0; i < n; i++) {
    const u = (t - f.first - i * gap) / f.fly, q = land(i), side = (i % 2 ? 1 : -1) * (40 + 20 * rnd(i, 2));
    if (u >= 0 && u < 1) {
      const at = (w) => { const b = Math.sin(clamp(w) * Math.PI); return [f.x0 + (q[0] - f.x0) * clamp(w), f.y0 + (q[1] - 14 - f.y0) * clamp(w) - b * (30 + side)]; }, p = at(u);
      pix(ctx, p[0], p[1], 260, 200, 200, (c) => { for (let j = 0; j < 4; j++) { const b = at(u - j * 0.14), e = at(u - j * 0.14 - 0.16); trail(c, e[0] - p[0], e[1] - p[1], b[0] - p[0], b[1] - p[1], 28 - j * 5, i % 2 ? ROSE : VIO, 0.95 - j * 0.18); } glow(c, 0, 0, 40, 40, LAV, 0.8); }, "lighter");
      card(ctx, i, p[0], p[1], 1, t * 24, 0);
    }
    const v = t - f.first - i * gap - f.fly;
    if (v >= 0 && v < 0.6) {
      if (v < 0.3) pix(ctx, q[0], q[1] - 14, 84, 84, 70, (c) => { const e = 1 - v / 0.3; glow(c, 0, 0, 50, 46, i % 2 ? ROSE : LAV, e); rays(c, 0, 0, 5, 78 * out(v / 0.08), 6, i, 1, CREAM, e, 0.26); }, "lighter");
      burst(ctx, q[0], q[1] - 10, v, sq, { cards: 2, glass: 2, sparks: 5, R: 52, h: 54, dur: 0.6, seed: seed + i });
    }
  }
  boom(ctx, 0, f.x, f.y, R, t - f.end, sq, { bloom: 12, bk: 1, b: { cards: 12, glass: 10, flies: 8, sparks: 20, dur: 1 } });
}

/* ── 덱 슬래시 — 카드 날개가 펼쳐지고 초승달 두 번. 지나간 길에는 절단선이 남아 한 박자 늦게 터진다 ── */
function crescent(c, r, a0, a1, thick, A, B) {
  for (const [q, col, al] of [[1, A, 0.35], [0.82, A, 0.5], [0.6, B, 0.75], [0.3, CREAM, 0.95]]) {
    c.globalAlpha = al; c.fillStyle = col; c.beginPath();
    for (let j = 0; j <= 20; j++) { const p = a0 + (a1 - a0) * j / 20; c.lineTo(Math.cos(p) * r, Math.sin(p) * r); }
    for (let j = 20; j >= 0; j--) { const p = a0 + (a1 - a0) * j / 20, w = r - thick * q * Math.sin(j / 20 * Math.PI) ** 0.8; c.lineTo(Math.cos(p) * w, Math.sin(p) * w); }
    c.fill();
  }
}
function slash(ctx, f, t, sq, h) {
  const hx = h ? h.x : f.x, hy = h ? h.y : f.y, ang = Math.atan2((f.ay || 0) * sq, f.ax || 1), R = f.w * 1.15, on = env(t, f.d, f.d + f.seg * 2, f.life);
  if (f.under) {
    pix(ctx, hx, hy, 90, 74, 74, (c) => { glow(c, 0, 0, 80, 62, VIO, on * 0.7); sigil(c, 66, sq, t * 6, on); });
    for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, j = i >> 1, p = ang + Math.PI + s * (0.3 + j * 0.42), d = (50 + j * 16) * out(t / f.d); card(ctx, i, hx + Math.cos(p) * d, hy - 36 + Math.sin(p) * d * 0.9, 1, p + Math.PI / 2, 0, on); }   // 등 뒤 카드 날개
    return;
  }
  for (let s = 0; s < 2; s++) {
    const u = (t - f.d - s * f.seg) / (f.seg + 0.16); if (u <= 0 || u >= 1) continue;
    const dir = s ? -1 : 1, a0 = -1.9 * dir, a1 = a0 + 3.8 * dir * out(u / 0.4), k = 1 - inn((u - 0.3) / 0.7);
    pix(ctx, hx, hy - 30, R * 1.25, R * 1.2, R * 1.2, (c) => {
      c.rotate(ang); c.scale(1, 0.8);
      crescent(c, R, a0, a1, R * 0.62 * k, s ? VIO : "#4F6FB0", s ? ROSE : BLUE); c.globalAlpha = 1;
      const e = Math.cos(a1) * R * 0.95, g = Math.sin(a1) * R * 0.95; glow(c, e, g, 34 * k, 34 * k, CREAM, k); rays(c, e, g, 2, 60 * k, 4, 0.3, 1, CREAM, k, 0.3);
    });   // 겹쳐도 하얗게 뭉개지지 않게 더하지 않고 얹는다
    for (let i = 0; i < 4; i++) { const p = ang + a0 + (a1 - a0) * (i + 0.5) / 4; card(ctx, i + s, hx + Math.cos(p) * R * 1.08, hy - 30 + Math.sin(p) * R * 0.86, 1, p + Math.PI / 2 * dir, t * 10 + i, k); }
  }
}
function cut(ctx, f, t, sq) {
  const ax = f.ax || 1, ay = (f.ay || 0) * sq, ang = Math.atan2(ay, ax), L = f.len * Math.hypot(ax, ay) + 60, nx = -Math.sin(ang), ny = Math.cos(ang), hw = Math.abs(ax) * L / 2 + 110, hh = Math.abs(ay) * L / 2 + 100, late = t - 0.24;
  if (f.under) return void pix(ctx, f.x, f.y, hw, hh, hh, (c) => { c.rotate(ang); const a = env(t, 0.02, 0.15, 0.6); glow(c, 0, 0, L * 0.6, f.w * 0.55 * sq, f.m ? VIO : "#6F6AA8", a); for (let i = 0; i < 5; i++) slit(c, (rnd(i, 3) - 0.5) * 40, (i - 2) * f.w * 0.2 * sq, 0, L * (0.7 + 0.3 * rnd(i, 4)), 6, t / 0.6, f.m ? VIO : BLUE); });
  pix(ctx, f.x, f.y - 30, hw, hh, hh, (c) => {
    for (let i = 0; i < 3; i++) slit(c, nx * (i - 1) * 24, ny * (i - 1) * 24, ang + (i - 1) * (f.m ? -0.12 : 0.12), L * (i === 1 ? 1.1 : 0.85), i === 1 ? 20 : 10, (t - i * 0.03) / 0.4, f.m ? VIO : BLUE);
    if (late > 0) for (let i = 0; i < 3; i++) { const e = 1 - (late - i * 0.05) / 0.22, d = (i - 1) * f.len * 0.33; if (e > 0 && e <= 1) { glow(c, Math.cos(ang) * d, Math.sin(ang) * d, 38, 34, f.m ? ROSE : BLUE, e); rays(c, Math.cos(ang) * d, Math.sin(ang) * d, 3, 62, 4, i * 0.5, 1, CREAM, e, 0.28); } }
  }, "lighter");
  for (let i = 0; i < 3; i++) burst(ctx, f.x + ax * f.len * (i - 1) * 0.33, f.y - 18 + ay * f.len * (i - 1) * 0.33, t, sq, { cards: 2, glass: 2, flies: 1, sparks: 4, R: f.w * 0.55, h: 60, dur: 0.7, seed: Math.round(f.x) + i * 7 });
}

/* ── 카드 프리즌 — 큰 카드 열두 장이 둘러서 우리가 된다. 안에서 교차 절단, 끝에 접히며 빛기둥 ── */
function prison(ctx, f, t, sq) {
  const R = f.r, n = 12, fold = clamp((t - f.end + 0.18) / 0.18), up = out(t / f.form), a = t < f.end ? 1 : 0, rr = R * 0.93 * (1 - fold * 0.9), spin = t * 0.5 + fold * 3, H = 104;
  if (f.under) {
    if (a) pix(ctx, f.x, f.y, R * 1.06, R * sq * 1.06, R * sq * 1.06, (c) => { glow(c, 0, 0, R, R * sq, VIO, 0.55); sigil(c, R * up, sq, t * 0.9, 0.95); for (const h0 of f.hits || []) { const v = t - h0; if (v > 0 && v < 0.35) { wave(c, R * 0.95 * out(v / 0.3), 16 * (1 - v / 0.35), sq, ROSE, 1 - v / 0.35); rays(c, 0, 0, 16, R * 0.9, 12, h0 * 9, sq, LAV, (1 - v / 0.35) * 0.6); } } });
    boom(ctx, 1, f.x, f.y, R, t - f.end, sq, { rings: 3, rays: 20 });
    if (t > f.end) pillar(ctx, f.x, f.y, 70, 420, t - f.end, 0.85, VIO, LAV, 4, 0);
  }
  if (a) {
    for (let i = 0; i < n; i++) {
      const p = spin + i * TAU / n, s = Math.sin(p); if (s < 0 !== !!f.under) continue;
      const x = f.x + Math.cos(p) * rr, y = f.y + s * rr * sq, drop = (1 - clamp((t - i * 0.012) / f.form)) * 160;
      card(ctx, i, x, y - H / 2 - drop, 3, 0, p - Math.PI / 2 + (1 - up) * 6, (s < 0 ? 0.95 : 0.5) * clamp(t / 0.1));
    }
    if (t > f.form * 0.8) pix(ctx, f.x, f.y - H, R * 1.05, R * sq * 1.05, R * sq * 1.05, (c) => { c.save(); c.beginPath(); if (f.under) c.rect(-R * 2, -R * 2, R * 4, R * 2); else c.rect(-R * 2, 0, R * 4, R * 2); c.clip(); wave(c, rr, 5, sq, LAV, 0.8); c.restore(); });   // 우리 윗테
  }
  if (f.under) return;
  (f.hits || []).forEach((h0, j) => {
    const v = t - h0; if (v < 0 || v > 0.7) return;
    const g = j % 2 ? -0.5 : 0.5;
    if (v < 0.36) pix(ctx, f.x, f.y - 34, R * 1.05, R * 0.9, R * 0.8, (c) => { slit(c, 0, 0, g, R * 1.9, 26, v / 0.36); slit(c, 0, 0, -g * 1.5, R * 1.6, 18, (v - 0.05) / 0.3, BLUE); const e = 1 - v / 0.25; glow(c, 0, 0, 60, 54, LAV, e); rays(c, 0, 0, 5, 96, 8, j, 1, CREAM, e, 0.22); }, "lighter");
    burst(ctx, f.x, f.y - 20, v, sq, { cards: 5, glass: 4, sparks: 6, R: R * 0.75, h: 70, dur: 0.7, seed: j * 9 + 1 });
  });
  boom(ctx, 0, f.x, f.y, R, t - f.end, sq, { bloom: 12, bk: K, b: { cards: 12, glass: 12, flies: 8, sparks: 22, dur: 1.05 } });
}

/* ── 카드 블링크 — 몸이 카드와 나비로 흩어져 길을 따라 흐르고, 새 자리에 빛의 문이 열린다. 남은 분신은 폭발 ── */
function blink(ctx, f, t, sq) {
  const R = f.r, dx = f.x1 - f.x, dy = f.y1 - f.y, D = Math.hypot(dx, dy), b = t - f.jump;
  if (f.under) {
    if (t < f.boom) pix(ctx, f.x, f.y, R * 1.05, R * sq * 1.05, R * sq * 1.05, (c) => { glow(c, 0, 0, R, R * sq, VIO, 0.6); sigil(c, R * out(t / 0.14), sq, t * 8, 0.95); });
    boom(ctx, 1, f.x, f.y, R, t - f.boom, sq);
    if (b > 0) { pix(ctx, f.x1, f.y1, 100, 82, 82, (c) => { const e = env(b, 0.04, 0.35, 0.75); glow(c, 0, 0, 88, 68, "#5F8FC4", e * 0.8); sigil(c, 84 * out(b / 0.2), sq, -b * 4, e, PAL.blue); }); pillar(ctx, f.x1, f.y1, 36, 260, b, 0.6, "#5F8FC4", BLUE, 2, 0); }
    return;
  }
  if (t < f.boom) {      // 카드 기둥이 몸을 감싼다
    pix(ctx, f.x, f.y - 34, 80, 90, 60, (c) => glow(c, 0, 0, 60, 76, LAV, 0.8), "lighter");
    for (let i = 0; i < 9; i++) { const p = i * 1.9 + t * 16; card(ctx, i, f.x + Math.cos(p) * 30, f.y - 6 - (i / 9) * 84, 1, Math.cos(p) * 0.3, p, 0.95); }
  }
  if (b > -0.04 && b < 0.6) {
    const u = clamp((b + 0.04) / 0.16), e = clamp(1 - b / 0.3);
    if (e > 0) pix(ctx, (f.x + f.x1) / 2, (f.y + f.y1) / 2 - 32, Math.min(620, Math.abs(dx) / 2 + 60), Math.abs(dy) / 2 + 60, Math.abs(dy) / 2 + 60, (c) => { trail(c, -dx / 2, -dy / 2, dx * (u - 0.5), dy * (u - 0.5), 46, VIO, e); trail(c, -dx / 2, -dy / 2, dx * (u - 0.5), dy * (u - 0.5), 14, CREAM, e); }, "lighter");
    const n = nq(Math.round(D / 24));
    for (let i = 0; i < n; i++) { const v = (i + 0.5) / n; if (v > u) continue; const s = b + 0.04 - v * 0.16, al = 1 - s / 0.55, wx = Math.sin(i * 2.4) * (12 + s * 60), x = f.x + dx * v - dy / D * wx, y = f.y - 34 + dy * v + dx / D * wx - s * 40; if (i % 2) fly(ctx, i, x, y, K, al); else card(ctx, i, x, y, 1, i + s * 5, s * 14 + i, al); }
    const m = env(b, 0.03, 0.08, 0.34); if (m > 0) pix(ctx, f.x1, f.y1 - 34, 110, 110, 90, (c) => { glow(c, 0, 0, 70, 84, BLUE, m); rays(c, 0, 0, 8, 106, 4, 0, 1, CREAM, m, 0.32, 1); rays(c, 0, 0, 8, 76, 8, 0.4, 1, BLUE, m, 0.25); }, "lighter");
    if (b > 0) burst(ctx, f.x1, f.y1 - 24, b, sq, { flies: 6, glass: 6, sparks: 8, R: 76, h: 70, dur: 0.6, seed: 3, P: PAL.blue });
  }
  boom(ctx, 0, f.x, f.y, R, t - f.boom, sq, { bloom: 9, b: { cards: 8, glass: 8, flies: 7, sparks: 16, dur: 0.95 } });
}

/* ── 팬텀 피스트 — 카드 소용돌이가 주먹으로 뭉쳐 혜성처럼 뻗고, 부딪힌 허공이 유리처럼 갈라진다 ── */
function fist(ctx, f, t, sq) {
  const ax = f.ax || 1, ay = f.ay || 0, ang = Math.atan2(ay * sq, ax), flip = ax < 0, rot = flip ? ang - Math.PI : ang, kk = Math.max(3, Math.round(f.w / 60));
  const at = (d) => [f.x0 + ax * d, f.y0 + ay * d * sq], u = clamp((t - f.form) / (f.hit - f.form)), go = t < f.form ? 40 : 40 + (f.len - 40) * inn(u), p = at(go), end = at(f.len), ht = t - f.hit, bd = f.len - f.w * 0.5, bx = f.x + ax * bd, by = f.y + ay * bd * sq, br = f.w * 0.56;   // 바닥 고리는 판정 띠 안에서 멎는다
  if (f.under) {
    const cx = f.x + ax * f.len / 2, cy = f.y + ay * f.len / 2 * sq, L = f.len * Math.hypot(ax, ay * sq), a = t < f.hit ? 0.4 + 0.6 * t / f.hit : 1 - ht / 0.5;
    if (a > 0) pix(ctx, cx, cy, Math.abs(ax) * L / 2 + f.w * 0.62, Math.abs(ay) * L / 2 + f.w * 0.62, Math.abs(ay) * L / 2 + f.w * 0.62, (c) => {
      c.rotate(ang); const w = f.w * (Math.abs(ax) * sq + Math.abs(ay) * (1 - sq * 0.4)) / Math.max(0.6, Math.hypot(ax, ay)); c.globalAlpha = a * 0.28; c.fillStyle = VIO; c.fillRect(-L / 2, -w / 2, L, w); c.globalAlpha = a; c.fillStyle = LAV; c.fillRect(-L / 2, -w / 2, L, 3); c.fillRect(-L / 2, w / 2 - 3, L, 3);
      for (let i = 0; i < 12; i++) { const v = (rnd(i, 1) + t * 2.4) % 1; c.globalAlpha = a * 0.8; c.fillStyle = i % 3 ? LAV : CREAM; c.fillRect(-L / 2 + v * L * 0.85, (rnd(i, 2) - 0.5) * w * 0.9, L * 0.14, 4); }
    });
    if (t < f.form + 0.2) pix(ctx, f.x, f.y, 110, 90, 90, (c) => { const e = env(t, 0.05, f.form, f.form + 0.2); glow(c, 0, 0, 96, 76, VIO, e); sigil(c, 96 * out(t / 0.15), sq, t * 7, e); });
    boom(ctx, 1, bx, by, br, ht, sq, { rings: 3, rays: 22 });
    return;
  }
  if (t < f.form) {
    const v = t / f.form;
    pix(ctx, p[0], p[1], 170, 150, 150, (c) => { rays(c, 0, 0, 40 * (1 - v), 160 * (1 - v * 0.4), 18, -t * 4, 1, LAV, v * 0.8, 0.25); glow(c, 0, 0, 70 + 50 * v, 60 + 46 * v, VIO, v); }, "lighter");
    for (let i = 0; i < 18; i++) { const q = i * 2.4 + v * 5, d = 150 * (1 - clamp(v * 1.25 - rnd(i, 4) * 0.25)); if (d > 8) card(ctx, i, p[0] + Math.cos(q) * d, p[1] + Math.sin(q) * d * 0.8, 1, q, v * 12 + i); }
    cell(ctx, "il_fist", Math.min(3, Math.floor(v * 4)), p[0], p[1], kk, 1, 0, flip, rot);
  } else if (ht < 0) {
    pix(ctx, p[0], p[1], 520, 480, 480, (c) => {
      const Lx = -ax * Math.min(go, 380), Ly = -ay * sq * Math.min(go, 380); trail(c, Lx, Ly, 0, 0, f.w * 0.8, VIO, 0.9); trail(c, Lx, Ly, 0, 0, f.w * 0.48, LAV, 0.8); trail(c, Lx * 0.8, Ly * 0.8, 0, 0, f.w * 0.22, CREAM, 0.9); glow(c, ax * 30, ay * 30, 130, 116, VIO, 0.9);
    }, "lighter");
    for (let i = 3; i > 0; i--) { const q = at(Math.max(30, go - i * 50)); cell(ctx, "il_fist", 4 + i, q[0], q[1], kk, 0.38 - i * 0.09, 0, flip, rot); }
    cell(ctx, "il_fist", 4 + Math.min(3, Math.floor(u * 4)), p[0], p[1], kk, 1, 0, flip, rot);
  }
  for (let i = 0; i < 3; i++) { const v = t - f.form - 0.1 - i * 0.06; if (v < 0 || v > 0.3) continue; const q = at(f.len * (0.35 + i * 0.25)); pix(ctx, q[0], q[1], 130, 130, 130, (c) => { c.rotate(ang); c.scale(0.38, 1); wave(c, 110 * out(v / 0.25), 12 * (1 - v / 0.3), 1, i % 2 ? ROSE : LAV, 1 - v / 0.3); }); }   // 뚫고 지나간 고리
  if (ht < 0) return;
  if (ht < 0.12) cell(ctx, "il_fist", 8, end[0], end[1], kk, 1 - ht / 0.12, 0, flip, rot);
  pix(ctx, bx, by - 40, 190, 170, 170, (c) => cracks(c, 170, 10, out(ht / 0.12), 7, env(ht, 0.02, 0.4, 0.75)));
  boom(ctx, 0, bx, by - 14, f.w * 0.75, ht, sq, { bloom: 10, bk: K, b: { cards: 14, glass: 18, flies: 6, sparks: 24, dur: 1, h: 150 } });
  for (let i = 0; i < 4; i++) burst(ctx, f.x + ax * f.len * (i + 0.5) / 5, f.y - 20 + ay * f.len * (i + 0.5) / 5 * sq, ht, sq, { cards: 3, glass: 2, sparks: 3, R: f.w * 0.45, h: 60, dur: 0.75, seed: i * 11 });
}

/* ── 미러 하우스 — 바닥에 만화경이 돌고 거울 여덟이 둘러선다. 거울 사이로 빛이 오간다 ── */
function mirror(ctx, f, t, sq) {
  const R = f.r, a = env(t, 0.1, f.life - 0.5, f.life), up = out(t / f.rise), n = 8, P = PAL.blue, pos = (i) => { const p = Math.PI / 8 + i * TAU / n; return [Math.cos(p) * R * 0.94, Math.sin(p) * R * 0.94 * sq, Math.sin(p)]; };
  if (f.under) {
    pix(ctx, f.x, f.y, R * 1.06, R * sq * 1.06, R * sq * 1.06, (c) => {
      glow(c, 0, 0, R, R * sq, VIO, a * 0.45);
      c.save(); c.scale(1, sq);
      for (let r = Q < 1 ? 2 : 0; r < 3; r++) for (let i = 0; i < 16; i++) {       // 만화경 — 세 겹의 세모가 엇갈려 돌며 차례로 밝아진다
        const w = TAU / 16, p = (r % 2 ? -1 : 1) * t * 0.22 + i * w, r0 = R * up * (0.22 + r * 0.25), r1 = R * up * (0.44 + r * 0.25), lit = 0.5 + 0.5 * Math.sin(t * 2.6 + i * 1.57 + r * 2.1);
        c.globalAlpha = a * (0.07 + 0.3 * lit ** 3); c.fillStyle = [BLUE, LAV, ROSE][(i + r) % 3]; c.beginPath(); c.moveTo(Math.cos(p) * r0, Math.sin(p) * r0); c.lineTo(Math.cos(p + w / 2) * r1, Math.sin(p + w / 2) * r1); c.lineTo(Math.cos(p + w) * r0, Math.sin(p + w) * r0); c.fill();
      }
      c.restore(); c.globalAlpha = 1;
      sigil(c, R * up, sq, t * 0.25, a * 0.85, P);
      for (let i = 0; i < n; i++) {          // 거울에서 거울로 오가는 빛
        const s = pos(i), e = pos((i + 3) % n), v = (t * 0.9 + i * 0.37) % 1; if (t < f.rise) continue;
        trail(c, s[0] + (e[0] - s[0]) * Math.max(0, v - 0.28), s[1] + (e[1] - s[1]) * Math.max(0, v - 0.28), s[0] + (e[0] - s[0]) * v, s[1] + (e[1] - s[1]) * v, 9, i % 2 ? BLUE : ROSE, a * 0.8); glow(c, s[0] + (e[0] - s[0]) * v, s[1] + (e[1] - s[1]) * v, 16, 14, CREAM, a * 0.8);
      }
      if (t < 0.8) { wave(c, R * out(t / 0.5), 26 * (1 - t / 0.8), sq, BLUE, 1 - t / 0.8); rays(c, 0, 0, 20, R * out(t / 0.3), 16, t, sq, LAV, 1 - t / 0.8); }
    });
  }
  for (let i = 0; i < n; i++) {
    const [px, py, s] = pos(i); if (s < 0 !== !!f.under) continue;
    const x = f.x + px, y = f.y + py, at = t - i * 0.025, al = a * (s < 0 ? 1 : 0.72);
    if (Q >= 1) pix(ctx, x, y, 70, 130, 26, (c) => { glow(c, 0, -56, 60, 76, i % 2 ? "#5F8FC4" : VIO, al * 0.75); glow(c, 0, 0, 52, 22, BLUE, al * 0.8); }, "lighter");
    cell(ctx, "il_mirror", at < f.rise ? clamp(at / f.rise * 4, 0, 3) : 4 + Math.floor(((t / 0.8 + i * 0.25) % 1) * 4), x, y, 3, al);
    twinkle(ctx, x + (i % 2 ? 20 : -20), y - 92, ((t * 0.7 + i * 0.31) % 1) * 2, K);
  }
  if (!f.under) {
    for (let i = 0, m = nq(12); i < m; i++) { const v = (t * 0.22 + rnd(i, 1)) % 1, p = rnd(i, 2) * TAU + t * 0.3, d = R * (0.25 + 0.65 * rnd(i, 3)), x = f.x + Math.cos(p) * d, y = f.y + Math.sin(p) * d * sq - v * 120, al = a * Math.sin(v * Math.PI); if (i % 3 === 0) fly(ctx, i, x, y, K, al); else if (i % 3 === 1) shard(ctx, i, x, y, 1, t + i, al * 0.85); else card(ctx, i, x, y, 1, Math.sin(t + i) * 0.5, t * 2 + i, al * 0.9); }
    if (t < 1) burst(ctx, f.x, f.y - 10, t, sq, { glass: 20, flies: 8, sparks: 18, R: R * 0.9, h: 130, dur: 1, seed: 8, P });
  }
}

/* ── 잔상 — 거울 속 분신이 X 자로 긋는다. 트릭은 보랏빛 · 거울은 푸른빛 ── */
function ghost(ctx, f, t, sq) {
  const k = f.big ? 1.3 : 1, P = f.m ? PAL.blue : PAL.violet, y = f.y - 30, e = env(t, 0.03, 0.1, 0.36);
  if (f.under) return void pix(ctx, f.x, f.y, 84 * k, 70 * k, 70 * k, (c) => { sigil(c, 74 * k * out(t / 0.2), sq, t * 5, env(t, 0.02, 0.2, 0.6), P); });
  if (t < 0.45) pix(ctx, f.x, y, 120 * k, 110 * k, 110 * k, (c) => { glow(c, 0, 0, 66 * k, 62 * k, P[0], e); rays(c, 0, 0, 5, 70 * k, 8, 0.4, 1, P[1], e * 0.8, 0.24); slit(c, 0, 0, 0.8, 220 * k, 24 * k, t / 0.36, P[0]); slit(c, 0, 0, -0.8, 220 * k, 24 * k, (t - 0.07) / 0.36, P[0]); }, "lighter");
  cell(ctx, "il_ghost", Math.min(SH.il_ghost.n - 1, Math.floor(t / 0.45 * SH.il_ghost.n)), f.x, y, f.big ? 4 : 3, clamp(1 - (t - 0.3) / 0.2), f.m ? 1 : 0);
  burst(ctx, f.x, f.y - 18, t, sq, { cards: f.m ? 0 : 4, glass: f.m ? 9 : 3, flies: 2, sparks: 8, R: 76 * k, h: 66, dur: 0.72, seed: Math.round(f.x + f.y), P });
}

/* ── 최후의 셔플 — 무대가 어두워지고 큰 카드 열두 장이 돈다. 카드마다 무대를 가르는 절단선 → 큰 거울에 금이 가고 → 파쇄 ── */
function final(ctx, f, t, sq, h, mine) {
  const R = f.r, n = f.n || 12, hitEnd = f.first + (n - 1) * f.gap, et = t - f.end, conv = clamp((t - hitEnd) / (f.mirror - hitEnd)), up = out(t / 0.5), spin = t * 0.9 + conv * 2.5, rr = R * 0.86 * (0.4 + 0.6 * up) * (1 - conv);
  const P = f.full ? PAL.cream : PAL.violet, pos = (i, s = spin) => { const p = s + i * TAU / n; return [f.x + Math.cos(p) * rr, f.y - 44 + Math.sin(p) * rr * sq, Math.sin(p), p]; };
  if (f.under) {
    const dark = mine ? env(t, 0.25, f.end + 0.2, f.life - 0.3) : 0;
    if (dark > 0) { ctx.save(); ctx.globalAlpha = 0.62 * dark; ctx.fillStyle = NIGHT; ctx.fillRect(f.x - 2200, f.y - 1500, 4400, 3000); ctx.restore(); }
    if (t < f.end) pix(ctx, f.x, f.y, R * 1.06, R * sq * 1.06, R * sq * 1.06, (c) => {
      const ch = clamp(t / f.end); glow(c, 0, 0, R, R * sq, VIO, 0.35 + 0.5 * ch, true); rays(c, 0, 0, 24, R * 0.8 * up, 24, -t * 0.8, sq, LAV, 0.2 + 0.35 * ch, 0.35);
      sigil(c, R * up, sq, t * 0.7, 1, P, 12); sigil(c, R * 0.62 * up, sq, -t * 1.3, 0.8, PAL.blue, 8);
      for (let i = 0; i < n; i++) { const v = t - f.first - i * f.gap; if (v > 0 && v < 0.3) wave(c, R * (0.3 + 0.65 * out(v / 0.3)), 14 * (1 - v / 0.3), sq, i % 2 ? ROSE : BLUE, 1 - v / 0.3); }
    });
    if (t >= f.mirror && t < f.end) pix(ctx, f.x, f.y - 190, 330, 300, 260, (c) => { const e = clamp((t - f.mirror) / 0.08); glow(c, 0, 0, 280, 270, VIO, e, true); rays(c, 0, 0, 60, 320, 20, NOW * 1.4, 1, LAV, e * 0.8, 0.4); }, "lighter");
    boom(ctx, 1, f.x, f.y, R, et, sq, { rings: 4, rays: 28, P });
    if (et > 0) { pillar(ctx, f.x, f.y, 130, 620, et, 1.2, VIO, LAV, 7, 0); if (Q >= 1) for (const s of [-1, 1]) pillar(ctx, f.x + s * R * 0.55, f.y + 10, 34, 440, et - 0.1, 0.9, "#5F8FC4", BLUE, 8 + s, 0); }
  }
  if (t < f.mirror) for (let i = 0; i < n; i++) {
    const [x, y, s, p] = pos(i); if (s < 0 !== !!f.under) continue;
    const v = t - f.first - i * f.gap, fl = v > 0 && v < 0.25 ? 1 - v / 0.25 : 0, y0 = y - (1 - up) * 260;
    if (fl) pix(ctx, x, y0, 90, 90, 90, (c) => { glow(c, 0, 0, 74, 84, LAV, fl); rays(c, 0, 0, 10, 86, 6, i, 1, CREAM, fl, 0.24); }, "lighter");
    card(ctx, i, x, y0 - fl * 12, 3, 0, p - Math.PI / 2 + (1 - up) * 7, clamp(t / 0.12) * (s < 0 ? 1 : 0.85));
  }
  if (f.under) return;
  const lines = [];                                  // 절단선은 모아서 한 판에 — 0.1초마다 하나라 네댓 줄이 겹친다
  for (let i = 0; i < n; i++) {
    const at = f.first + i * f.gap, v = t - at; if (v < 0 || v > 0.6) continue;
    const c0 = rnd(i, 3) * TAU, d = R * 0.45 * Math.sqrt(rnd(i, 7)), x = Math.cos(c0) * d, y = Math.sin(c0) * d * sq - 20, q = at * 0.9 + i * TAU / n;
    if (v < 0.42) lines.push([i, v, x, y, Math.atan2(y + 44 - Math.sin(q) * R * 0.86 * sq, x - Math.cos(q) * R * 0.86)]);
    burst(ctx, f.x + x, f.y + y + 6, v, sq, { cards: 2, glass: 3, sparks: 4, R: 74, h: 66, dur: 0.6, seed: i * 5 + 2 });
  }
  if (lines.length) pix(ctx, f.x, f.y, R * 1.3, R * 1.15, R, (c) => { for (const [i, v, x, y, g] of lines) { const e = 1 - v / 0.24; slit(c, x, y, g, R * 1.7, 24, v / 0.42, [VIO, "#5F8FC4", "#A8718A"][i % 3]); glow(c, x, y, 54, 50, LAV, e); rays(c, x, y, 4, 80, 6, i * 0.7, 1, CREAM, e, 0.24); } }, "lighter");
  if (t >= hitEnd && t < f.end + 0.45) {
    const k = Math.max(2, Math.round(R / 120)), my = f.y + 8;
    cell(ctx, "il_big", t < f.mirror ? Math.floor(conv * 4) : t < f.end ? 4 : 5 + Math.min(6, Math.floor(et / 0.07)), f.x, my, k, et > 0 ? 1 - et / 0.45 : 1);
    if (t >= f.mirror) pix(ctx, f.x, my - 68 * k, 190, 210, 210, (c) => cracks(c, 190, 11, out((t - f.mirror) / (f.end - f.mirror)), 3, et > 0 ? 1 - et / 0.2 : 1));   // 부서지기 전 금
  }
  if (et >= 0) {
    const w = env(et, 0.02, 0.05, 0.3); if (w > 0) pix(ctx, f.x, f.y - 150, 560, 420, 420, (c) => { glow(c, 0, 0, 420, 330, VIO, w * 0.8, true); rays(c, 0, 0, 20, 540, 4, 0, 0.75, CREAM, w, 0.16, 1); rays(c, 0, 0, 20, 400, 12, 0.26, 0.85, LAV, w * 0.8, 0.22); }, "lighter");
    boom(ctx, 0, f.x, f.y, R, et, sq, { P, bloom: 16, bk: K, b: { cards: 20, glass: 14, flies: 14, sparks: 34, dur: 1.6, h: 260 } });
    for (let i = 0, m = nq(30); i < m; i++) {         // 거울에서 쏟아지는 큰 유리 조각
      const g = rnd(i, 21) * TAU, d = (90 + 330 * rnd(i, 22)) * out(et / 0.8), al = clamp((1.4 - et) / 0.4); shard(ctx, i, f.x + Math.cos(g) * d, f.y - 200 + Math.sin(g) * d * 0.62 + 210 * et * et, 2 + (i % 5 === 0 ? 2 : i % 2), g + et * 5 * (i % 2 ? 1 : -1), al, i % 4 === 0);
    }
    for (let i = 0, m = nq(14); i < m; i++) { const v = (et - rnd(i, 31) * 0.4) / 1.3; if (v > 0 && v < 1) { const x = f.x + (rnd(i, 32) - 0.5) * R * 1.9 + Math.sin(v * 8 + i) * 22; if (i % 3) card(ctx, i, x, f.y - 380 + v * 390, 1, Math.sin(v * 8 + i), et * 7 + i, clamp((1 - v) * 4)); else mark(ctx, SUITS[i % 4], i % 2 ? ROSE : LAV, x, f.y - 380 + v * 390, K, clamp((1 - v) * 4), Math.cos(et * 6 + i)); } }   // 막이 내린 뒤 내려앉는 카드
  }
  if (f.enc && t >= f.encore) {       // 앙코르 — 푸른 거울이 한 번 더 갈라진다
    const v = t - f.encore, e = env(v, 0.03, 0.12, 0.6);
    if (e > 0) pix(ctx, f.x, f.y - 60, 380, 320, 320, (c) => { wave(c, R * out(v / 0.45), 30 * (1 - v / 0.6), sq, BLUE, e); slit(c, 0, 0, 0.62, R * 2, 44, v / 0.5, "#5F8FC4"); slit(c, 0, 0, -0.62, R * 2, 44, (v - 0.06) / 0.5, "#5F8FC4"); }, "lighter");
    burst(ctx, f.x, f.y - 40, v, sq, { glass: 22, flies: 8, sparks: 14, R: R * 0.9, h: 160, dur: 1.2, seed: 77, P: PAL.blue });
  }
}

/* ── 트릭 레인 — 등 뒤 좌우로 카드가 부채처럼 퍼졌다가 휘어 들어가 대상에게 꽂힌다. 보랏빛 · 청록빛이 번갈아 난다 ──
   f.tg 대상 [열쇠, x, y, 살아 있나](illusionArt.js 가 지금 자리로 고친다) · f.from 카드가 떠난 자리(걸으면서 쏘니 떠나는 순간 한 번 적는다) */
const CYAN = "#5FB8D8";
function rain(ctx, f, t, sq, h) {
  const tg = f.tg || [], n = f.n || 0; if (!tg.length) return;
  const hx = h ? h.x : f.x, hy = h ? h.y : f.y, end = f.first + (n - 1) * f.gap, on = env(t, 0.05, end, end + 0.2);
  if (f.under) {
    if (t < 0.45) pix(ctx, f.x, f.y, f.r * 1.05, f.r * sq * 1.05, f.r * sq * 1.05, (c) => wave(c, f.r * out(t / 0.3), 8 * (1 - t / 0.45), sq, VIO, (1 - t / 0.45) * 0.7));   // 판정 반지름까지 퍼지는 테
    if (on > 0) pix(ctx, hx, hy, 90, 74, 74, (c) => { glow(c, 0, 0, 80, 62, f.tk ? CYAN : VIO, on * 0.7); sigil(c, 68 * out(t / 0.12), sq, t * 6, on, f.tk ? PAL.blue : PAL.violet); });
    for (let i = 0; i < n; i++) if (t < f.first + i * f.gap) {      // 차례를 기다리는 등 뒤 좌우 부채
      const q = tg[i % tg.length], side = i % 2 ? 1 : -1, p = Math.atan2(q[2] - hy, q[1] - hx) + Math.PI + side * (0.35 + (i >> 1) * 0.24), d = 56 * out(t / 0.12);
      card(ctx, i, hx + Math.cos(p) * d, hy - f.lift + Math.sin(p) * d * 0.8, 1, p + Math.PI / 2, 0, on);
    }
    return;
  }
  for (let i = 0; i < n; i++) {
    const v = t - f.first - i * f.gap; if (v < 0) continue;
    const q = tg[i % tg.length], side = i % 2 ? 1 : -1, j = i >> 1, A = i % 2 ? CYAN : VIO, B = i % 2 ? BLUE : LAV;
    const o = f.from[i] || (f.from[i] = [hx, hy - f.lift, Math.atan2(q[2] - hy, q[1] - hx)]), u = v / f.fly, ex = q[1], ey = q[2] - 28;
    if (u >= 1) {      // 사라진 대상 — 마지막 자리에서 유리로 흩어진다(맞은 불꽃은 sk_il_hit)
      if (!q[3]) burst(ctx, ex, ey, v - f.fly, sq, { glass: 2, sparks: 2, R: 30, h: 24, dur: 0.3, seed: i });
      continue;
    }
    const p0 = o[2] + Math.PI + side * (0.55 + j * 0.16), p1 = o[2] + side * (1.45 - j * 0.12), d0 = 300 + j * 20, d1 = 300 + j * 24;   // 바깥 뒤 → 바깥 옆 → 대상
    const cx0 = o[0] + Math.cos(p0) * d0, cy0 = o[1] + Math.sin(p0) * d0 * sq, cx1 = o[0] + Math.cos(p1) * d1, cy1 = o[1] + Math.sin(p1) * d1 * sq;
    const at = (w) => { const b = clamp(w) ** 1.35, a = 1 - b, k0 = a * a * a, k1 = 3 * a * a * b, k2 = 3 * a * b * b, k3 = b * b * b; return [o[0] * k0 + cx0 * k1 + cx1 * k2 + ex * k3, o[1] * k0 + cy0 * k1 + cy1 * k2 + ey * k3]; };
    const p = at(u);
    pix(ctx, p[0], p[1], 200, 180, 180, (c) => {
      for (let s = 0; s < 4; s++) { const b = at(u - s * 0.07), e = at(u - s * 0.07 - 0.08); trail(c, e[0] - p[0], e[1] - p[1], b[0] - p[0], b[1] - p[1], 22 - s * 5, A, 0.95 - s * 0.2); if (s < 2) trail(c, e[0] - p[0], e[1] - p[1], b[0] - p[0], b[1] - p[1], 7 - s * 3, CREAM, 0.9 - s * 0.3); }
      glow(c, 0, 0, 30, 30, B, 0.8);
    }, "lighter");
    const w = at(u + 0.03); card(ctx, i, p[0], p[1], 1, Math.atan2(w[1] - p[1], w[0] - p[0]) + Math.PI / 2, t * 16 + i);
  }
}

const KINDS = { sk_il_card: throwCard, sk_il_hit: hit, sk_il_ready: ready, sk_il_spend: spend, sk_il_shuffle: shuffle, sk_il_slash: slash, sk_il_cut: cut,
  sk_il_prison: prison, sk_il_blink: blink, sk_il_fist: fist, sk_il_mirror: mirror, sk_il_ghost: ghost, sk_il_final: final, sk_il_rain: rain };
/* t — 지난 초, h — 시전자(없으면 null), q — 연출 줄이기 몫, mine — 내가 쓴 연출인가 */
export function drawIllusionShow(ctx, f, t, sq, h, now, q = 1, mine = true) {
  const fn = KINDS[f.kind]; if (!fn) return false;
  NOW = now; Q = q; ROW = f.row || 0;
  fn(ctx, f, t, sq, h, mine);
  return true;
}
