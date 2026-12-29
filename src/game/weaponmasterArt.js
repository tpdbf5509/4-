/* ── 히든 직업 Weapon Master 008(웨폰마스터) 그리기(12월 6일 — 격자 연습장) ─────────────
   - 무기 그림: 각성 13종은 사용자 그림, 계승 셋은 코드로 그린 임시 그림(weaponmasterPxData.js).
   - 등 뒤 무기: 슬롯 자리마다 세워 부채꼴로 둔다. 손에 든 무기 · 날아간 무기 자리는 빈다. 표시를 끄면 숨긴다(날아간 무기는 보인다).
   - 연출은 pixelfx(MIT) 시트(참격 · 화살 · 낙인 마법진 · 광선 · 타격 섬광)에 코드로 그린 빛(lighter)을 섞는다.
   판정은 weaponmasterJob.js. 그림을 못 불러와도 코드 빛만으로 보인다. */
import { WM_BY_ID, WM_COLORS as C, WM_SEVER as SV } from "./weaponmasterData.js";
import { WM_EDGE_LEFT, WM_SRC, WM_PFX as PFX, WM_BACK, WM_LOOK, WM_HAND, WM_HOLD, WM_LIGHT, WM_LIGHT_ALL as LA, WM_BOLT_HAND } from "./weaponmasterPxData.js";
import { weaponmasterView } from "./weaponmasterJob.js";
import { adminLook } from "./rpg.js";
import { skinLookOf } from "./skinData.js";

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => 1 - (1 - clamp(u)) ** 3;
const rnd = (a, b = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
let DETAIL = 1;
const nq = (n) => Math.max(1, Math.round(n * DETAIL));

const imgs = {};
function load(path) {
  if (typeof Image === "undefined") return null;
  let im = imgs[path];
  if (im === undefined) { im = imgs[path] = new Image(); im.onerror = () => { imgs[path] = null; }; im.src = WM_SRC + path; }
  return im && im.complete && im.naturalWidth ? im : null;
}
export const wmWeaponImg = (id) => load(`weapons/${id}.webp`);
export const wmWeaponSrc = (id) => `${WM_SRC}weapons/${id}.webp`;
let warmed = 0;
export function warmWeaponmaster() { if (warmed) return; warmed = 1; Object.keys(PFX).forEach((n) => load(`px/${n}.webp`)); Object.keys(WM_BY_ID).forEach(wmWeaponImg); }

/* ── 한 벌 「푸른 뇌신」(12월 30일 사용자 그림 · 「스킬 이펙트도 무기 전부 파란 번개로」) — 입은 사람의 모든 기술 · 평타 · 무기 기운을 푸른 번개로 그린다.
   색은 B() 하나로 바꾸고 시트는 px/bolt/(tools/tint-wm-bolt.py), 갈라지는 번개는 아래 코드로 덧그린다. 판정은 그대로 */
export const wmBoltOn = (h) => skinLookOf(h, "weaponmaster")?.id === "wm_bolt";
let BOLT = false, NOW = 0;                            // 지금 그리는 연출의 주인이 이 옷을 입었나 · 지난 시간(번개 모양을 바꾸는 박자)
const BOLT_HZ = 16;                                   // 번개 모양이 1초에 바뀌는 횟수
const BOLT_RAMP = [[8, 26, 110], [14, 62, 208], [24, 124, 255], [64, 196, 255], [170, 240, 255], [244, 254, 255]];
const BOLT_LIGHT = "96,176,255";
const boltMemo = new Map();
// 색 하나 → 같은 밝기의 푸른 번개 색(투명도는 그대로). 거의 검은 색(사건의 지평선 가운데)은 두고, 이 옷이 아니면 그대로 돌려준다
export function boltColor(c) {
  let v = boltMemo.get(c);
  if (v !== undefined) return v;
  const hex = /^#([0-9a-f]{6})$/i.exec(c), m = hex ? null : /^rgba?\(([^)]+)\)$/.exec(c);
  const q = hex ? [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)) : m ? m[1].split(",").map(Number) : null;
  const lum = q ? (q[0] * 0.3 + q[1] * 0.55 + q[2] * 0.15) / 255 : 0;
  if (!q || lum < 0.05) v = c;
  else {
    const u = Math.min(0.999, lum * 1.05) * (BOLT_RAMP.length - 1), i = Math.floor(u), k = u - i;
    const o = BOLT_RAMP[i].map((x, j) => Math.round(x + (BOLT_RAMP[i + 1][j] - x) * k));
    v = `rgba(${o.join(",")},${q[3] ?? 1})`;
  }
  boltMemo.set(c, v);
  return v;
}
const B = (c) => (BOLT && typeof c === "string" ? boltColor(c) : c);
const tick = (seed) => seed + Math.floor(NOW * BOLT_HZ) * 13;
// 꺾인 길을 세 겹(짙은 파랑 · 하늘 · 흰 심)으로 긋는다 — 밝은 풀밭에서도 보이게 바깥 겹은 빛 더하기를 쓰지 않는다
function strokeBolt(ctx, w, a) {
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  const base = ctx.globalAlpha;
  for (const [lw, c, k, op] of [[w * 4.2, "#0e3ed0", 0.4, "source-over"], [w * 2, "#2fb4ff", 0.8, "lighter"], [w * 0.8, "#f4feff", 1, "lighter"]]) {
    ctx.globalCompositeOperation = op; ctx.globalAlpha = base * clamp(a) * k; ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.stroke();
  }
}
/* 번개 한 줄기 — 끝점은 고정, 가운데가 크게 꺾인다. 긴 줄기는 옆으로 곁가지를 친다. amp 꺾이는 폭 */
function arc(ctx, x0, y0, x1, y1, seed, w = 2, a = 1, amp = 0) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
  if (!BOLT || a <= 0.02 || L < 6) return;
  const n = Math.max(4, Math.min(20, Math.round(L / 15))), nx = -dy / L, ny = dx / L, A = amp || Math.min(26, 5 + L * 0.12), s = tick(seed), P = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, o = i && i < n ? (rnd(s, i) - 0.5) * 2 * A * Math.sin(u * Math.PI) ** 0.4 : 0;
    P.push([x0 + dx * u + nx * o, y0 + dy * u + ny * o]);
  }
  ctx.save(); ctx.beginPath();
  P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  for (let j = 0; j < (n > 12 ? 3 : n > 6 ? 2 : 1); j++) {   // 곁가지
    let [x, y] = P[1 + Math.floor(rnd(s, 40 + j) * (n - 2))];
    const d = Math.atan2(dy, dx) + (rnd(s, 50 + j) < 0.5 ? -1 : 1) * (0.45 + rnd(s, 60 + j) * 0.6), l = Math.min(46, L * 0.24) / 3;
    ctx.moveTo(x, y);
    for (let q = 0; q < 3; q++) { const e = d + (rnd(s + j, 70 + q) - 0.5) * 1.3; x += Math.cos(e) * l; y += Math.sin(e) * l; ctx.lineTo(x, y); }
  }
  strokeBolt(ctx, w, a);
  ctx.restore();
}
// 휘어진 번개 — 타원 둘레 a0 → a1 을 따라 꺾인다(초승달 참격 · 바닥 테두리 · 감도는 전류)
function curve(ctx, x, y, rx, ry, a0, a1, seed, w = 2, a = 1, amp = 0.1) {
  if (!BOLT || a <= 0.02 || rx < 4) return;
  const n = Math.max(5, Math.min(40, Math.round(Math.abs(a1 - a0) * Math.max(rx, ry) / 13))), s = tick(seed);
  ctx.save(); ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const q = a0 + (a1 - a0) * i / n, o = 1 + (rnd(s, i) - 0.5) * 2 * amp;
    ctx[i ? "lineTo" : "moveTo"](x + Math.cos(q) * rx * o, y + Math.sin(q) * ry * o);
  }
  strokeBolt(ctx, w, a);
  ctx.restore();
}
// 사방으로 터지는 번개
function burst(ctx, x, y, rx, ry, n, seed, w, a) {
  for (let i = 0; i < nq(n); i++) {
    const q = (i + rnd(seed, i)) / n * TAU, l = 0.65 + rnd(seed + 5, i) * 0.4;
    arc(ctx, x + Math.cos(q) * rx * 0.12, y + Math.sin(q) * ry * 0.12, x + Math.cos(q) * rx * l, y + Math.sin(q) * ry * l, seed + i * 7, w, a);
  }
}
/* 시트에 덧그리는 번개 꼴 — slash 초승달을 따라 · burst 사방으로 · pillar 하늘에서 바닥으로 · orb 둘레를 감돈다 */
const BOLT_ON = {
  slash: ["wm_pf_slash", "wm_pf_cross", "wm_aw_fslash", "wm_aw_fcross", "wm_aw_reap"],
  burst: ["wm_pf_hit", "wm_aw_burst", "wm_aw_boom", "wm_aw_blast", "wm_aw_dark", "wm_aw_firework", "wm_aw_implode", "wm_aw_nova", "wm_aw_feather", "wm_aw_cleave"],
  pillar: ["wm_aw_hpillar", "wm_aw_smite", "wm_aw_starfall", "wm_aw_spikes", "wm_aw_bolt", "wm_aw_dflame", "wm_pf_fall"],
  orb: ["wm_pf_rune", "wm_aw_sigil", "wm_aw_shield", "wm_aw_sun", "wm_aw_sunorb", "wm_aw_sunfall", "wm_aw_hole"],
};
const BOLT_SHAPE = Object.fromEntries(Object.entries(BOLT_ON).flatMap(([k, l]) => l.map((n) => [n, k])));
// 참격 시트 속 초승달 자리(기준점에서 가운데 x · y, 반지름 둘, 시작 · 끝 각도) — 번개가 칼자국 위에 겹치게
const BOLT_CRESCENT = { wm_pf_slash: [-2, -22, 44, 34, -2.5, 0.3], wm_pf_cross: [26, -26, 38, 30, -2.2, 0.9], wm_aw_reap: [5, -22, 54, 24, -1.8, 1.2] };
// 시트와 같은 좌표(기준점이 0, 0)에서 부른다. u 는 시트가 지난 몫
function boltOver(ctx, name, T, k, cy, u, seed) {
  const kind = BOLT_SHAPE[name]; if (!kind) return;
  const w = T.w * k, h = T.h * k, x = (T.w / 2 - T.cx) * k, y = (T.h / 2 - cy) * k, lw = Math.max(1.1, Math.min(3, w / 130)), a = T.loop ? 0.8 : 1 - u;
  if (kind === "slash") { const [sx, sy, rx, ry, a0, a1] = BOLT_CRESCENT[name] || BOLT_CRESCENT.wm_pf_slash; curve(ctx, sx * k, sy * k, rx * k, ry * k, a0, a1, seed, lw, a * 1.2, 0.09); }
  else if (kind === "burst") burst(ctx, x, y, w * (0.2 + 0.3 * ease(u * 3)), h * (0.2 + 0.28 * ease(u * 3)), w > 260 ? 9 : 6, seed, lw, a);
  else if (kind === "pillar") for (let i = 0; i < nq(w > 200 ? 3 : 2); i++) arc(ctx, x + (rnd(seed, i) - 0.5) * w * 0.5, -cy * k, (rnd(seed, i + 9) - 0.5) * w * 0.3, 0, seed + i * 5, lw * (i ? 1 : 1.5), a);
  else for (let i = 0; i < 3; i++) { const q = i / 3 * TAU + NOW * 3; curve(ctx, x, y, w * 0.34, h * 0.32, q, q + 1.3, seed + i, lw, a, 0.14); }
}

/* pixelfx 한 칸 — 지난 시간 t 로 칸을 고른다(한 번짜리는 끝에서 사라진다). (x, y) 에 기준점, k 배, rot 회전 */
function pfx(ctx, name, t, x, y, k = 1, { a = 1, rot = 0, fy = false, op = null, sy = 1, cy = null } = {}) {
  const T = PFX[name], im = load(BOLT ? `px/bolt/${name}.webp` : `px/${name}.webp`);
  if (!im || a <= 0 || t < 0) return false;
  let i = Math.floor(t * T.fps);
  if (T.loop) i %= T.n; else if (i >= T.n) return false;
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  if (op) ctx.globalCompositeOperation = op;
  ctx.imageSmoothingEnabled = false;
  ctx.translate(x, y); if (rot) ctx.rotate(rot); if (fy || sy !== 1) ctx.scale(1, (fy ? -1 : 1) * sy);
  ctx.drawImage(im, (i % T.cols) * T.w, Math.floor(i / T.cols) * T.h, T.w, T.h, -T.cx * k, -(cy ?? T.cy) * k, T.w * k, T.h * k);
  if (BOLT) boltOver(ctx, name, T, k, cy ?? T.cy, i / T.n, Math.round(x + y * 3) % 997);
  ctx.restore();
  return true;
}
// 부드러운 둥근 빛(lighter)
function glow(ctx, x, y, r, color, a = 1) {
  if (r <= 0 || a <= 0) return;
  const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, B(color)); gr.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= clamp(a); ctx.fillStyle = gr;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
function glowLine(ctx, x0, y0, x1, y1, w, a) {
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round"; ctx.globalAlpha *= clamp(a) * 0.6;
  ctx.strokeStyle = "#1450d8"; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore();
}
// 곧은 빛 띠(시작 → 끝, 폭 w) — 가운데가 밝고 가장자리로 흐려진다
function streak(ctx, x0, y0, x1, y1, w, outer, inner, a = 1) {
  if (a <= 0) return;
  if (BOLT) {                                         // 번개 — 굵은 띠는 여러 줄기가 얽힌다
    glowLine(ctx, x0, y0, x1, y1, w, a * 0.5);
    const n = w > 100 ? 5 : w > 20 ? 3 : w > 9 ? 2 : 1;
    for (let i = 0; i < nq(n); i++) arc(ctx, x0, y0, x1, y1, i * 11 + Math.round(w), Math.max(1.2, Math.min(3.4, w * 0.14)) * (i ? 0.75 : 1), a, Math.min(w > 100 ? w * 0.42 : 24, 5 + w * 0.8));
    return;
  }
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
  ctx.globalAlpha *= clamp(a) * 0.45; ctx.strokeStyle = B(outer); ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.globalAlpha = clamp(a); ctx.strokeStyle = B(inner); ctx.lineWidth = Math.max(1, w * 0.28);
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.restore();
}
/* 무기 그림 한 자루 — 바닥 가운데(손잡이 끝)를 (x, y) 에, 높이 H, 바닥 기준 rot 기울기. 넓은 무기는 폭 상한에 맞춰 줄인다 */
function weapon(ctx, id, x, y, H, rot = 0, { a = 1, aura = 0, center = false, grip = 0, out = 0 } = {}) {
  const w = WM_BY_ID[id], im = wmWeaponImg(id);
  if (!w || a <= 0) return;
  let h = H, wd = im ? H * im.naturalWidth / im.naturalHeight : H * 0.3;
  if (wd > H * WM_LOOK.maxW) { const k = H * WM_LOOK.maxW / wd; wd *= k; h *= k; }
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  ctx.translate(x, y); if (rot) ctx.rotate(rot);
  if (out && WM_EDGE_LEFT.has(id) && out > 0) ctx.scale(-1, 1);   // 날이 그림 왼쪽인 무기 — 바깥이 오른쪽이면 뒤집어 날이 바깥을 보게 한다(12월 11일 사용자)
  const oy = center ? -h / 2 : -h * grip;   // grip — 쥔 자리(아래에서부터 몫)가 (x, y)에 온다
  if (aura) glow(ctx, 0, -h * 0.55 - oy, h * 0.55, w.color, 0.35 * aura);
  if (im) ctx.drawImage(im, -wd / 2, -h - oy, wd, h);
  else { ctx.fillStyle = B(w.color); ctx.fillRect(-2, -h - oy, 4, h); }
  if (BOLT && aura >= 0.6 && rnd(tick(Math.round(x * 7 + rot * 50)), 6) < (aura < 1 ? 0.5 : 0.22)) arc(ctx, (rnd(tick(3), 1) - 0.5) * wd * 0.7, -h * 0.12 - oy, (rnd(tick(4), 2) - 0.5) * wd * 0.7, -h * 0.95 - oy, Math.round(h), 0.7, 0.8, Math.min(8, wd * 0.25));   // 날을 타고 흐르는 전류 — 등 뒤 무기까지 늘 켜지면 몸이 가려져 가끔만
  ctx.restore();
}
const dirRot = (ax, ay, sq) => Math.atan2(ay * sq, ax);

/* ── 캐릭터에 붙는 무기 ── drawHero 가 몸 좌표(발밑 0, 뒤집기 적용)에서 부른다. back 이면 몸 뒤, 아니면 몸 앞 */
export function drawWeaponmasterHero(ctx, h, ww, hh, top, back, time, view) {
  const v = weaponmasterView(h);
  if (!v) return;
  BOLT = wmBoltOn(h); NOW = time;
  if (BOLT) ww = hh * WM_BOLT_HAND.body;              // 그림에 푸른 불꽃이 함께 있어 폭이 넓다 — 등 뒤 무기는 몸 폭으로 놓는다
  const behind = view !== "back";                    // 뒤를 볼 때는 등 뒤 무기가 몸 앞에 보인다
  if (back === behind && v.show) {
    v.slots.forEach((id, i) => {
      if (i === v.hand || v.away[i]) return;
      const P = WM_BACK[i] || WM_BACK.at(-1), bob = Math.sin(time * 1.6 + i * 1.3) * 1.4;
      weapon(ctx, id, P.x * ww * 1.4, -hh * P.y + bob, hh * WM_LOOK.backH * P.k, P.a * Math.PI / 180, { aura: WM_BY_ID[id].inherit ? 0.5 : 1, out: P.x });
    });
  }
  if (back) return;
  if (BOLT) for (let i = 0; i < 3; i++) {              // 몸을 타고 튀는 전류
    const s = tick(i * 31), q = rnd(s, 1) * TAU, x = Math.cos(q) * ww * 0.5, y = -hh * (0.12 + rnd(s, 2) * 0.75);
    if (rnd(s, 3) < 0.55) arc(ctx, x, y, x * (0.3 + rnd(s, 4)), y - hh * (0.1 + rnd(s, 5) * 0.14), i, 0.9, 0.9);
  }
  // 손에 든 무기 — 검은 휘두를 때 크게 돈다, 활 · 지팡이는 세워 든다
  const id = v.slots[v.hand], w = WM_BY_ID[id];
  if (!w) return;
  const side = view === "side", P = (WM_HAND[adminLook(h) ? "a" : h.gender === "f" ? "f" : "m"] || WM_HAND.m)[view] || WM_HAND.m.front;
  const BP = BOLT && WM_BOLT_HAND[side && h.anim?.walk >= 0.05 ? "walkSide" : view];
  const hx = BP ? BP[0] * hh : (P[0] - 0.5) * ww, hy = top + (BP ? BP[1] : P[1]) * hh, K = WM_HOLD[w.kind] || WM_HOLD.sword, H = hh * K.size;
  if (v.buff > 0) glow(ctx, hx, hy - H * 0.4, H * 0.7, "rgba(106,62,142,0.8)", 0.7 + Math.sin(time * 9) * 0.2);   // 멸계의 연격 지속 — 낫에 검은 기운
  if (v.win > 0) glow(ctx, hx, hy - H * 0.4, H * 0.6, "#f0dcae", 0.8);                                             // 반격 뒤 추가 입력 시간
  const out = side ? -1 : hx > 0 ? 1 : -1;   // 바깥 쪽(몸 가운데에서 주먹 쪽) — 옆 모습은 앞(왼쪽 그림 기준)이 바깥이다
  const base = side ? K.side : view === "back" ? -K.rot : K.rot;
  if (w.kind === "sword") {                          // 검 — 휘두를 때 손을 축으로 크게 돈다
    const u = v.sw > 0 ? 1 - v.sw / 0.22 : 1;
    const rot = v.sw > 0 ? (side ? -1 : 1) * (-1.9 + u * 3.1) : base;
    weapon(ctx, id, hx, hy, H, rot, { aura: 0.6, grip: K.grip, out });
  } else weapon(ctx, id, hx, hy, H, base, { aura: 0.6, grip: K.grip, out });   // 활 · 지팡이 — 손에 세워 쥔다
}

/* ── 연출 ── f 는 fx, t 는 지난 시간(초), sq 는 세로 눌림 */
const heroOf = (g, f) => g?.heroes?.[f.pi];
// 등 뒤 자리(맵 좌표) — 날아간 무기가 떠나고 돌아오는 곳
function backSpot(g, f, i) {
  const h = heroOf(g, f), P = WM_BACK[i] || WM_BACK[0];
  const x = h ? h.x : f.x, y = h ? h.y : f.y, flip = h && h.dir > 0 ? -1 : 1;
  return [x + P.x * 32 * flip, y - 40];
}

// 검 평타 — 은백 참격(pixelfx) + 둥근 빛
function cut(ctx, f, t, sq) {
  const rot = dirRot(f.ax, f.ay, sq), left = f.ax < 0;
  const k = f.r / 92;
  pfx(ctx, "wm_pf_slash", t + 0.05, f.x, f.y - 18, k, { rot, fy: left, op: "lighter" });
  glow(ctx, f.x + f.ax * f.r * 0.55, f.y - 18 + f.ay * f.r * 0.55 * sq, f.r * 0.45, "rgba(200,220,245,0.55)", 1 - t / f.life);
}
// 화살 · 마탄 — 날아가다 끝에서 터진다
function shot(ctx, f, t, sq, bow) {
  const u = clamp(t / f.fly), x0 = f.x, y0 = f.y - 26, x = x0 + f.ax * f.len * u, y = y0 + f.ay * f.len * u * sq;
  const rot = dirRot(f.ax, f.ay, sq), w = WM_BY_ID[f.w], col = w ? w.color : C.gold;
  lit(x, y + 26);
  if (t < f.fly) {
    const tx = x0 + f.ax * f.len * Math.max(0, u - 0.25), ty = y0 + f.ay * f.len * Math.max(0, u - 0.25) * sq;
    streak(ctx, tx, ty, x, y, bow ? 5 : 12, col, "#fff6e6", 0.7);
    if (bow) pfx(ctx, "wm_pf_arrow", t, x, y, 1.3, { rot, op: "lighter" });
    else { glow(ctx, x, y, 22, col, 0.9); glow(ctx, x, y, 8, "#fbe6da", 1); }
  } else {
    const e = t - f.fly;
    pfx(ctx, "wm_pf_hit", e, x, y + 6, bow ? 0.32 : 0.42, { op: "lighter" });
    glow(ctx, x, y, (bow ? 18 : 30) * (1 + e * 3), col, 1 - e / 0.25);
  }
}
/* 슬롯 명령 — 무기가 등 뒤에서 날아가 기술을 쓰고 돌아온다 */
function fly(ctx, f, t, sq, g) {
  const h = heroOf(g, f), pts = f.path.map(([px, py]) => (f.rel && h ? [h.x + px, h.y + py] : [px, py]));
  const home = backSpot(g, f, f.slot), first = pts[0], last = pts.at(-1);
  let x, y, rot = 0, k = 1, a = 1;
  const busyEnd = f.out + f.busy;
  if (t < f.out) { const u = ease(t / f.out); x = home[0] + (first[0] - home[0]) * u; y = home[1] + (first[1] - home[1]) * u; rot = (1 - u) * 0.6; }
  else if (t < busyEnd) {
    const e = t - f.out, u = pts.length > 1 ? clamp(e / Math.max(0.12, SV.dash)) : 1;
    x = first[0] + (last[0] - first[0]) * u; y = first[1] + (last[1] - first[1]) * u;
    if (pts.length > 1) rot = dirRot(last[0] - first[0], (last[1] - first[1]) / sq, sq) + Math.PI / 2;
    k = 1 + ((f.grow || 1) - 1) * ease(e / 0.3);
  } else { const u = ease((t - busyEnd) / f.back); x = last[0] + (home[0] - last[0]) * u; y = last[1] + (home[1] - last[1]) * u; rot = (1 - u) * 0.8; k = (f.grow || 1) + (1 - (f.grow || 1)) * u; a = 1; }
  const id = f.w, col = WM_BY_ID[id]?.color || C.silver;
  glow(ctx, x, y, 26 * k, col, 0.55);
  weapon(ctx, id, x, y, 42 * k, rot, { center: true, aura: 1, a });
}

/* 검 일섬·천단 — 돌진 잔상 → 경로의 은백 검기 교차(후속 6) → 마지막 거대한 수평 참격 */
function sever(ctx, f, t, sq) {
  const rot = dirRot(f.ax, f.ay, sq), x1 = f.x + f.ax * f.len, y1 = f.y + f.ay * f.len * sq, yo = -24;
  if (t < f.dash + 0.25) {                            // 돌진 — 지나간 길에 잔상 · 빛줄
    const u = clamp(t / f.dash), ex = f.x + (x1 - f.x) * u, ey = f.y + (y1 - f.y) * u, fade = 1 - clamp((t - f.dash) / 0.25);
    streak(ctx, f.x, f.y + yo, ex, ey + yo, 26, "#9fb8d8", "#f6f8fb", fade);
    if (f.hand) for (let i = 0; i < nq(4); i++) { const s = (i + 1) / 5 * u; glow(ctx, f.x + (x1 - f.x) * s, f.y + (y1 - f.y) * s + yo, 20, "rgba(210,225,245,0.6)", fade * 0.7); }
  }
  for (let i = 0; i < f.n; i++) {                     // 후속 참격 — 경로 위 여러 자리에서 교차
    const at = f.at0 + i * f.gap, e = t - at;
    if (e < 0) break;
    const last = i === f.n - 1;
    if (last) {
      // 거대한 수평 참격 — 경로를 따라 참격 셋을 이어 그리고, 가운데에 얇은 은빛 선
      const k = Math.min(3, Math.max(1.6, f.len / 150));
      for (let j = 0; j < 3; j++) {
        const s = 0.15 + j * 0.33;
        pfx(ctx, "wm_pf_slash", e * 1.2 + 0.04 + j * 0.03, f.x + (x1 - f.x) * s, f.y + (y1 - f.y) * s + yo + 20, k, { rot, fy: f.ax < 0, op: "lighter", sy: 0.55 });
      }
      streak(ctx, f.x, f.y + yo, x1, y1 + yo, 18, "#9fb8d8", "#f6f8fb", 0.8 * (1 - e / 0.4));
      continue;
    }
    for (let j = 0; j < nq(3); j++) {
      const s = rnd(i, j), px = f.x + (x1 - f.x) * s + (rnd(j, i) - 0.5) * 30, py = f.y + (y1 - f.y) * s + yo + (rnd(i + 3, j) - 0.5) * 24;
      pfx(ctx, "wm_pf_cross", e * 1.6, px, py, 0.7, { rot: rot + (rnd(i, j + 7) - 0.5) * 2.2, op: "lighter" });
    }
  }
}

/* 활 천궁의 낙인 — 앞에 거대한 활(손에서 쓸 때) · 화살촉에 금빛이 모인다 → 긴 궤적의 관통 화살 */
function brand(ctx, f, t, sq, g) {
  const h = heroOf(g, f), hx = h ? h.x : f.x, hy = h ? h.y : f.y;
  const rot = dirRot(f.ax, f.ay, sq), bx = hx + f.ax * 46, by = hy - 30 + f.ay * 46 * sq;
  if (t < f.prep + 0.2) {
    const u = clamp(t / f.prep), fade = 1 - clamp((t - f.prep) / 0.2);
    if (f.hand) weapon(ctx, f.w, bx, by, 42 * (1 + 1.4 * ease(u / 0.5)), 0, { center: true, aura: 1, a: fade });   // 손에 든 활이 커진다(슬롯이면 날아온 활이 sk_wm_fly 에서 커진다)
    for (let i = 0; i < nq(10); i++) {               // 금빛 마력이 화살촉으로
      const a = rnd(i) * TAU, r = 70 * (1 - ((u + rnd(i, 2)) % 1));
      glow(ctx, bx + Math.cos(a) * r, by + Math.sin(a) * r * sq, 5, C.gold, fade * 0.9);
    }
    glow(ctx, bx + f.ax * 18, by + f.ay * 18 * sq, 10 + 26 * u, C.gold, fade);
  }
  if (t >= f.prep) {
    const e = t - f.prep, u = clamp(e / f.fly), x0 = f.x + f.ax * 40, y0 = f.y - 30 + f.ay * 40 * sq;
    const x = x0 + f.ax * f.len * u, y = y0 + f.ay * f.len * u * sq, fade = 1 - clamp((e - f.fly) / 0.4);
    streak(ctx, x0, y0, x, y, 14, C.amber, "#fff2cf", fade);
    if (u < 1) { pfx(ctx, "wm_pf_arrow", e, x, y, 2.2, { rot, op: "lighter" }); glow(ctx, x, y, 34, C.gold, 0.8); }
  }
}
// 낙인 — 대상 머리 위 금빛 마법진, 화살이 연달아 떨어진다(대상을 따라간다)
function mark(ctx, f, t, sq, g) {
  const o = f.mob != null ? g?.mobs?.find((m) => m.id === f.mob && !m.dead) : f.hp != null ? g?.heroes?.[f.hp] : null;
  const x = o ? o.x : f.x, y = o ? o.y : f.y, top = y - (o?.rad || 18) * 2 - 46, fade = 1 - clamp((t - (f.life - 0.3)) / 0.3);
  pfx(ctx, "wm_pf_rune", t, x, top + 18, 0.62, { a: fade, op: "lighter", sy: 0.55 });
  glow(ctx, x, top + 10, 30, C.gold, 0.4 * fade);
  for (let i = 0; i < f.n; i++) {
    const e = t - (f.rainAt + i * f.rainGap);
    if (e < 0 || e > 0.35) continue;
    const u = clamp(e / 0.12), ox = (rnd(i, f.mob ?? 1) - 0.5) * 18;
    const fy = top + 8 + (y - 20 - top) * u;
    streak(ctx, x + ox, top + 8, x + ox, fy, 4, C.amber, "#fff2cf", 1 - clamp((e - 0.12) / 0.2));
    if (u < 1) pfx(ctx, "wm_pf_arrow", e, x + ox, fy, 1.1, { rot: Math.PI / 2, op: "lighter" });
    else pfx(ctx, "wm_pf_hit", e - 0.12, x + ox, y - 12, 0.28, { op: "lighter" });
  }
}

/* 지팡이 트리니티 캐논 — 머리 위에 세 마법진(300 · 210 · 120)이 차례로 펼쳐지고, 그 가운데를 꿰는 진홍 광선(가운데 백색) */
function ring(ctx, x, y, r, rot, spin, a) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(0.3, 1);
  ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= clamp(a);
  ctx.strokeStyle = B("#c9423a"); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  ctx.strokeStyle = B("#e0703a"); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0, TAU); ctx.stroke();
  ctx.fillStyle = B("#f09a6a");
  const n = nq(12);
  for (let i = 0; i < n; i++) { const q = spin + i / n * TAU; ctx.fillRect(Math.cos(q) * r * 0.89 - 3, Math.sin(q) * r * 0.89 - 3, 6, 6); }
  ctx.strokeStyle = B("rgba(240,154,106,0.6)"); ctx.lineWidth = 1.5;
  ctx.beginPath(); for (let i = 0; i < 3; i++) { const q = -spin * 0.7 + i / 3 * TAU; ctx.lineTo(Math.cos(q) * r * 0.76, Math.sin(q) * r * 0.76); } ctx.closePath(); ctx.stroke();
  ctx.restore();
}
const BEAM_CY = 58;   // pixelfx arcane-beam 칸에서 광선이 지나는 높이(칸 위에서 잼)
function trinity(ctx, f, t, sq, g) {
  const h = heroOf(g, f), ox = h ? h.x : f.x, oy = (h ? h.y : f.y) - 40;   // 머리 위 — 판정 띠(발밑 기준 폭 140)와 많이 어긋나지 않게
  const rot = dirRot(f.ax, f.ay, sq), fireEnd = f.prep + f.fire, out = 1 - clamp((t - fireEnd - f.fade) / 0.3);
  const R = [150, 105, 60], at = [0.4, 0.55, 0.65], gap = [0, 36, 66];
  if (t < 0.4) { const u = t / 0.4; for (let i = 0; i < nq(8); i++) { const a = rnd(i) * TAU, r = 80 * (1 - u); glow(ctx, ox + Math.cos(a) * r, oy + Math.sin(a) * r, 5, "#7a1a20", 0.9); } glow(ctx, ox, oy, 14 + 20 * u, "#d4503a", u); }
  for (let i = 0; i < 3; i++) {                     // 마법진 — 차례로 펼쳐지고 끝나면 차례로 사라진다
    const e = t - at[i], end = fireEnd + f.fade + i * 0.1;
    if (e < 0) continue;
    const a = clamp(e / 0.12) * (1 - clamp((t - end) / 0.25));
    ring(ctx, ox + f.ax * gap[i], oy + f.ay * gap[i] * sq, R[i] * ease(e / 0.15), rot, t * (i % 2 ? -3 : 3), a * 0.9);
  }
  if (t < f.prep || out <= 0) return;
  const e = t - f.prep, thin = t > fireEnd ? 1 - clamp((t - fireEnd) / f.fade) : 1, swell = ease(e / 0.12);
  const sx = ox + f.ax * 66, sy = oy + f.ay * 66 * sq, ex = sx + f.ax * f.len, ey = sy + f.ay * f.len * sq;
  // 판정 폭 140 — 바깥은 옅은 진홍, 안쪽은 붉은 띠, 가운데만 흰빛(색 구성: 외곽 붉은색 · 중심 백색)
  const pulse = 0.85 + Math.sin(e * 40) * 0.15;
  streak(ctx, sx, sy, ex, ey, 140 * swell * thin, "rgba(110,24,34,0.55)", "rgba(156,34,48,0.5)", thin * 0.8);
  streak(ctx, sx, sy, ex, ey, 54 * swell * thin * pulse, "#9c2230", "#e0603a", thin * 0.85);
  streak(ctx, sx, sy, ex, ey, 16 * swell * thin * pulse, "#e0703a", "#fff1e6", thin);
  // pixelfx 광선 — 길이를 따라 칸을 이어 붙인다(불똥 · 맥동 무늬)
  const seg = 204 * 2.2, n = Math.ceil(f.len / seg);
  for (let i = 0; i < n; i++) pfx(ctx, "wm_pf_beam", e + i * 0.13, sx + f.ax * seg * i, sy + f.ay * seg * i * sq, 2.2, { rot, a: thin, op: "lighter", cy: BEAM_CY });
  glow(ctx, sx, sy, 60 * thin, "#f09a6a", 0.8);
  glow(ctx, ex, ey, 70 * thin, "#d4503a", 0.7);
  for (let i = 0; i < nq(10); i++) {                // 검붉은 입자
    const s = (rnd(i) + e * 0.8) % 1, side = (rnd(i, 4) - 0.5) * 150 * thin;
    glow(ctx, sx + f.ax * f.len * s - f.ay * side, sy + (f.ay * f.len * s + f.ax * side) * sq, 6, "#7a1a20", thin);
  }
}


/* ── 각성 검 5종 연출(12월 6일) — pixelfx 시트(통합 기획서 색)에 코드 빛을 섞는다. 바닥 원은 판정 반경과 같다 ── */
const centerOf = (g, f) => { const h = f.follow ? heroOf(g, f) : null; return h ? [h.x, h.y] : [f.x, f.y]; };
// 바닥 원(판정 반경) — 1px 얇은 선 + 옅은 면
function floor(ctx, x, y, r, sq, line, fill, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a);
  ctx.beginPath(); ctx.ellipse(x, y, r, r * sq, 0, 0, TAU);
  if (fill) { ctx.fillStyle = B(fill); ctx.fill(); }
  ctx.strokeStyle = B(line); ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();
  if (BOLT) for (let i = 0; i < nq(4); i++) { const q = i / 4 * TAU + rnd(tick(i), 3); curve(ctx, x, y, r, r * sq, q, q + 1.1, i * 9, 1.4, a * 0.9, 0.035); }   // 테두리를 달리는 전류
}
// 영겁의 빙하 — 철퇴 내려찍기 → 서리 확산 → 빙판(남청 면 · 얼음 반짝임) → 결정 융기 → 붕괴
function awFrost(ctx, f, t, sq) {
  const e = t - f.slamAt, end = f.dur, fade = 1 - clamp((e - end) / 0.8);
  if (e < 0) { glow(ctx, f.x, f.y - 20, 30 * (t / f.slamAt), "#9fd4f0", 0.8); return; }
  const grow = ease(e / 0.3);
  floor(ctx, f.x, f.y, f.r * grow, sq, "rgba(196,228,244,0.7)", "rgba(63,111,158,0.16)", fade);
  pfx(ctx, "wm_aw_nova", e, f.x, f.y + 8, f.r / 118, { op: "lighter", sy: sq * 1.6 });
  if (e < end) {                                      // 빙판 반짝임 · 틱마다 옅은 맥동
    const pulse = 1 - ((e % 0.5) / 0.5);
    glow(ctx, f.x, f.y, f.r * 0.9, "rgba(127,178,216,0.18)", pulse * 0.8);
    for (let i = 0; i < nq(14); i++) {
      const a = rnd(i) * TAU, r = f.r * Math.sqrt(rnd(i, 3)), tw = 0.5 + 0.5 * Math.sin(e * 6 + i * 2.1);
      glow(ctx, f.x + Math.cos(a) * r, f.y + Math.sin(a) * r * sq, 4, "#f2fbff", tw * 0.9);
    }
  }
  const cs = e - (end - 1.4);                         // 결정 — 붕괴(시트 1.4초)가 마지막 틱과 맞게 미리 솟는다
  if (cs >= 0) {
    const n = nq(6);
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + 0.4, rr = f.r * (i % 2 ? 0.55 : 0.2);
      pfx(ctx, "wm_aw_spikes", cs - i * 0.05, f.x + Math.cos(a) * rr - 70, f.y + Math.sin(a) * rr * sq + 4, 1.1, { op: "lighter" });
    }
  }
  if (e >= end) { const b = e - end; glow(ctx, f.x, f.y - 20, f.r * (0.6 + b * 1.5), "#c4e4f4", 1 - b / 0.6); pfx(ctx, "wm_aw_nova", b + 0.3, f.x, f.y + 8, f.r / 140, { op: "lighter", sy: sq * 1.6 }); }
}
// 겁화난무 — 둘레 곳곳에 진홍 초승달 참격 20번(빠른 발도 · 교차 검기, 점점 빨라 보이게) → 검날에 화염 집중 → 겁화 분출(12월 7일 사용자 「이상한 균열 넣지 마」 — 모든 각성 기술에서 직선 균열을 뺐다)
// 12월 7일 사용자 「이펙트 이상해 · 아래 동그란 원 빼자」 — 원호 고리 시트와 바닥 원을 뺐다
// 불꽃 초승달 — 굵은 진홍 바깥 · 주황 가운데 · 흰 심(lighter). u 0→1 그어지고 사라진다
function fireArc(ctx, x, y, R, rot, span, u, sq) {
  const grow = clamp(u / 0.25), a = 1 - clamp((u - 0.35) / 0.65);
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(1, sq * 1.3); ctx.rotate(rot); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
  const a0 = -span / 2, a1 = a0 + span * grow;
  if (BOLT) { curve(ctx, 0, 0, R, R, a0, a1, Math.round(x + y), Math.min(3, R * 0.02), a, 0.08); }
  for (const [w, c, k] of [[R * 0.32, "rgba(156,34,48,0.55)", 1], [R * 0.16, "rgba(224,96,58,0.85)", 1], [R * 0.05, "#fbe6da", 0.9]]) {
    ctx.globalAlpha = a * k * (BOLT ? 0.2 : 1); ctx.strokeStyle = B(c); ctx.lineWidth = w * (1 - u * 0.5);   // 번개일 때 매끈한 띠는 옅은 바탕빛만
    ctx.beginPath(); ctx.arc(0, 0, R, a0, a1); ctx.stroke();
  }
  ctx.restore();
}
const FLAME_VIS = { per: 2, life: 0.75, linger: 1.1, tongues: 40 };   // 그림만 — 참격 한 번에 초승달 2개 · 남는 시간 · 잔상 · 불꽃 혀 수(12월 7일 「너무 비어 보여」)
function awFlame(ctx, f, t, sq, g) {
  const [x, y] = centerOf(g, f), on = t < f.endAt ? clamp(t / 0.12) : 0, V = f.n * FLAME_VIS.per, gap = f.gap / FLAME_VIS.per;
  if (on > 0) { glow(ctx, x, y - 24, f.r * 1.3, "rgba(156,34,48,0.6)", on); glow(ctx, x, y - 24, f.r * 0.8, "rgba(224,96,58,0.45)", on); glow(ctx, x, y - 24, f.r * 0.35, "rgba(251,230,218,0.5)", on); }
  for (let i = 0; i < nq(FLAME_VIS.tongues); i++) {   // 불꽃 혀 — 참격 둘레를 빈틈없이 채우며 일렁인다
    if (on <= 0) break;
    const e = (t * 2.2 + rnd(i)) % 1, a = rnd(i, 8) * TAU + t * 4, r = f.r * (0.1 + 0.95 * rnd(i, 7));
    glow(ctx, x + Math.cos(a) * r, y - 24 + Math.sin(a) * r * sq - e * 40, (16 - 10 * e) * (0.7 + rnd(i, 2) * 0.6), e < 0.35 ? "#f09a6a" : "#9c2230", (1 - e) * on);
  }
  for (let i = 0; i < V; i++) {
    const e = t - (0.05 + i * gap);
    if (e < 0) break;
    if (e > FLAME_VIS.linger) continue;
    const u = Math.min(1, e / FLAME_VIS.life), a = rnd(i, 1) * TAU, r = f.r * (0.1 + 0.55 * rnd(i, 2)), px = x + Math.cos(a) * r, py = y - 24 + Math.sin(a) * r * sq;
    const rot = a + Math.PI / 2 + (rnd(i, 5) - 0.5) * 1.4, R = f.r * (0.6 + rnd(i, 3) * 0.45);
    if (e > FLAME_VIS.life) { fireArc(ctx, px, py, R, rot, 2.6, 0.5 + 0.5 * (e - FLAME_VIS.life) / (FLAME_VIS.linger - FLAME_VIS.life), sq); continue; }   // 옅은 잔상
    fireArc(ctx, px, py, R, rot, 2.4 + rnd(i, 6) * 0.9, u, sq);
    pfx(ctx, i % 3 === 2 ? "wm_aw_fcross" : "wm_aw_fslash", e * 1.1, px, py, 2.6 + rnd(i, 3) * 0.9, { op: "lighter", rot, fy: i % 2 === 1 });
    if (e < 0.15) { const v = e / 0.15; streak(ctx, px, py, px + Math.cos(a) * 140 * v, py + Math.sin(a) * 140 * v * sq, 9, "#9c2230", "#f09a6a", 1 - v); }
  }
  const charge = clamp((t - f.n * f.gap) / (f.endAt - f.n * f.gap));
  if (t < f.endAt) { if (charge > 0) glow(ctx, x, y - 40, 14 + 30 * charge, "#f09a6a", charge); return; }
  const b = t - f.endAt;                              // 마무리 — 내려찍은 자리에서 겁화가 솟는다(시트의 바닥 고리는 쓰지 않는다)
  const X = [[-30, -50, -0.5], [30, -50, Math.PI - 0.2], [-60, -10, 0.9], [60, -20, 2.3], [0, -70, 1.6]];   // 엇갈린 다섯 줄기 — 내려찍은 검의 궤적
  X.forEach(([dx, dy, rot], i) => fireArc(ctx, x + dx, y + dy, f.endR * (0.7 + (i % 2) * 0.2), rot, 1.9, clamp(b / 0.6 - i * 0.05), sq));
  for (let i = 0; i < nq(30); i++) {                 // 폭발 범위를 채우는 불꽃
    const e = clamp(b / 0.8 + rnd(i, 3) * 0.25), a = rnd(i, 11) * TAU, r = f.endR * Math.sqrt(rnd(i, 12));
    glow(ctx, x + Math.cos(a) * r, y - 24 + Math.sin(a) * r * sq - e * 50, 22 * (1 - e) + 4, e < 0.4 ? "#f09a6a" : "#9c2230", 1 - e);
  }
  for (let i = 0; i < nq(22); i++) {                 // 겁화 분출 — 일렁이며 솟는 불꽃 기둥
    const e = (b * 1.6 + rnd(i)) % 1, life = 1 - clamp((b - 0.5) / 0.6), hgt = 240 * e * ease(b / 0.15);
    const jx = Math.sin(e * 9 + i) * 14 * (1 - e);
    glow(ctx, x + jx, y - 10 - hgt, (34 - 22 * e) * (0.7 + rnd(i, 2) * 0.5), e < 0.3 ? "#fbe6da" : e < 0.65 ? "#f09a6a" : "#9c2230", life * (1 - e * 0.6));
  }
  for (let i = 0; i < nq(26); i++) {                 // 튀어 오르는 불덩이
    const e = clamp(b / 0.9 + rnd(i) * 0.2), a = rnd(i, 4) * TAU, r = f.endR * e * (0.5 + rnd(i, 5) * 0.6);
    glow(ctx, x + Math.cos(a) * r, y - 30 + Math.sin(a) * r * sq - Math.sin(e * Math.PI) * 90 * rnd(i, 6), 9 * (1 - e) + 3, i % 3 ? "#f09a6a" : "#fbe6da", 1 - e);
  }
  glow(ctx, x, y - 30, f.endR * (0.6 + b * 1.2), "#d4503a", 0.9 * (1 - b / 0.5));
  glow(ctx, x, y - 30, f.endR * 0.4, "#fbe6da", 1 - b / 0.2);
}
// 잔불 수확 — 불꽃 회오리(초승달 참격 셋이 둘레를 돈다)
function awWhirl(ctx, f, t, sq, g) {
  const h = heroOf(g, f), x = h ? h.x : f.x, y = h ? h.y : f.y;
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + t * 8; pfx(ctx, "wm_aw_fslash", t * 1.3, x + Math.cos(a) * f.r * 0.45, y - 20 + Math.sin(a) * f.r * 0.45 * sq, 1, { op: "lighter", rot: a + Math.PI / 2 }); }
  glow(ctx, x, y - 16, f.r * 0.6, "#e0603a", 0.5 * (1 - t / f.life));
}
// 성해검진 — 하늘로 든 검에 별빛이 모인다 → 별빛 검 12자루가 검진 안을 직접 날아다니며 적을 베고 지나간다 → 중앙으로 동시에 돌진 · 십자 섬광
// 12월 7일 사용자 「도는 게 아니라 직접 날아다니면서 베어야 해」 — 원을 그리며 돌던 것을 바꿨다(판정은 그대로 0.25초마다 검진 안 전부)
const STAR_DASH = 0.42;   // 검 한 자루가 한 번 가로지르는 시간(초) — 그림만
function starPts(f, g, i) {                           // 검 i 가 지날 자리들 — 검진 안 몹을 돌아가며, 없으면 검진 안 빈자리
  const mobs = (g?.mobs || []).filter((m) => !m.dead && Math.hypot(m.x - f.x, (m.y - f.y) / 0.5) <= f.r);
  return (k) => {
    if (mobs.length) { const m = mobs[(i + k * 5) % mobs.length]; return [m.x + (rnd(i, k) - 0.5) * 30, m.y - 20 + (rnd(k, i) - 0.5) * 16]; }
    const a = rnd(i, k) * TAU, r = f.r * 0.75 * Math.sqrt(rnd(k, i + 3));
    return [f.x + Math.cos(a) * r, f.y - 20 + Math.sin(a) * r * 0.5];
  };
}
function awStar(ctx, f, t, sq, g) {
  const run = t - f.prep, end = f.dur, conv = run - end, out = 1 - clamp((conv - f.endAt) / 0.6);
  if (t < f.prep) {
    const u = t / f.prep;
    for (let i = 0; i < nq(10); i++) { const a = rnd(i) * TAU, r = 90 * (1 - ((u + rnd(i, 2)) % 1)); glow(ctx, f.x + Math.cos(a) * r, f.y - 90 + Math.sin(a) * r * 0.6, 4, "#d4e2f4", 0.9); }
    glow(ctx, f.x, f.y - 90, 12 + 30 * u, "#8fb0d8", u);
  }
  for (let i = 0; i < f.n; i++) {
    const appear = clamp((t - i * f.prep / f.n) / 0.15);
    if (appear <= 0) continue;
    const pt = starPts(f, g, i);
    let px, py, vx, vy;
    if (run < 0) {                                    // 형상 완성 — 머리 위에서 차례로 나타난다
      const a = i / f.n * TAU; px = f.x + Math.cos(a) * 70; py = f.y - 110 + Math.sin(a) * 26; vx = 0; vy = 1;
    } else if (conv < 0) {                            // 날아다니며 벤다 — 한 자리에서 다음 자리로 가로지른다
      const ph = run / STAR_DASH + i * 0.37, k = Math.floor(ph), u = ease(ph - k);
      const [x0, y0] = k === Math.floor(i * 0.37) ? [f.x + Math.cos(i / f.n * TAU) * 70, f.y - 110 + Math.sin(i / f.n * TAU) * 26] : pt(k - 1), [x1, y1] = pt(k);
      px = x0 + (x1 - x0) * u; py = y0 + (y1 - y0) * u; vx = x1 - x0; vy = y1 - y0;
      if (u < 0.9) streak(ctx, x0 + (x1 - x0) * Math.max(0, u - 0.35), y0 + (y1 - y0) * Math.max(0, u - 0.35), px, py, 5, "#4c5f9c", "#f8fbff", 0.7 * appear);
      const hit = ph - k;                             // 닿는 순간 은빛 참격
      if (hit > 0.75) pfx(ctx, "wm_pf_slash", (hit - 0.75) * STAR_DASH * 2, x1, y1, 0.75, { rot: Math.atan2(vy, vx), op: "lighter", fy: i % 2 === 1 });
    } else {                                          // 중앙으로 동시에 돌진
      const [x0, y0] = pt(Math.floor(end / STAR_DASH + i * 0.37)), u = ease(conv / f.endAt);
      px = x0 + (f.x - x0) * u; py = y0 + (f.y - 34 - y0) * u; vx = f.x - x0; vy = f.y - 34 - y0;
    }
    if (conv < f.endAt + 0.05) {
      glow(ctx, px, py, 22, "#8fb0d8", 0.55 * appear * out);
      weapon(ctx, "aw_star", px, py, 70, Math.atan2(vy, vx) + Math.PI / 2, { center: true, aura: 0.6, a: appear * out });   // 칼끝이 가는 쪽
    }
  }
  if (conv >= f.endAt) {
    const b = conv - f.endAt;
    pfx(ctx, "wm_aw_burst", b + 0.1, f.x, f.y + 10, 2.1, { op: "lighter" });
    streak(ctx, f.x - f.r, f.y - 34, f.x + f.r, f.y - 34, 10, "#8fb0d8", "#f8fbff", 1 - b / 0.35);
    streak(ctx, f.x, f.y - 34 - f.r * 0.7, f.x, f.y - 34 + f.r * 0.5, 10, "#8fb0d8", "#f8fbff", 1 - b / 0.35);
  }
  void sq;
}
// 멸계의 연격 — 0 · 1타 낫 원호(검보라), 2타 지면 파열 + 검은 기둥
function awShadow(ctx, f, t, sq) {
  if (f.n === 2) {
    pfx(ctx, "wm_aw_dark", t * 1.4, f.x, f.y + 20, f.r / 120, { sy: 0.8 });
    pfx(ctx, "wm_aw_dflame", t, f.x, f.y + 4, 1.6, { sy: 2.2, a: 1 - clamp((t - 0.7) / 0.5) });
    floor(ctx, f.x, f.y, f.r * ease(t / 0.15), sq, "rgba(167,124,200,0.7)", "rgba(10,6,16,0.25)", 1 - t / f.life);
    return;
  }
  const rot = f.arc ? dirRot(f.ax, f.ay, sq) : 0, k = f.r / 92;
  pfx(ctx, "wm_aw_reap", t * 1.5, f.x, f.y - 10, k, { rot, fy: f.n === 1 ? f.ax >= 0 : f.ax < 0, sy: 0.8 });
  if (!f.arc) pfx(ctx, "wm_aw_reap", t * 1.5, f.x, f.y - 10, k, { rot: Math.PI, fy: f.n !== 1, sy: 0.8 });
  glow(ctx, f.x, f.y - 16, f.r * 0.5, "rgba(106,62,142,0.6)", 1 - t / f.life);
}
function awShBuff(ctx, f, t, sq, g) {
  const h = heroOf(g, f), x = h ? h.x : f.x, y = h ? h.y : f.y;
  pfx(ctx, "wm_aw_dflame", t, x, y + 4, 1.3, { a: 1 - t / f.life });
  void sq;
}
// 천상의 심판 — 반격 자세의 금빛 수호막(캐릭터를 따라간다)
function awHoly(ctx, f, t, sq, g) {
  const h = heroOf(g, f), x = h ? h.x : f.x, y = h ? h.y : f.y, a = clamp(t / 0.1) * (1 - clamp((t - f.stance) / 0.3));
  pfx(ctx, "wm_aw_shield", t, x, y + 6, 1.25, { a: a * 0.9, op: "lighter" });
  void sq;
}
function awHolyHit(ctx, f, t, sq, g) {
  const h = heroOf(g, f), x = h ? h.x : f.x, y = h ? h.y : f.y;
  pfx(ctx, "wm_aw_feather", t * 1.3, x, y - 70, f.r / 60, { op: "lighter", sy: 0.8 });
  floor(ctx, x, y, f.r * ease(t / 0.25), sq, "rgba(240,220,174,0.9)", "rgba(212,178,106,0.15)", 1 - t / f.life);
  glow(ctx, x, y - 30, f.r * 0.8 * (1 + t), "#f0dcae", 1 - t / 0.4);
}
// 대검 낙하 — 하늘 마법진 · 빛줄기 → 거대한 신성검이 떨어져 꽂힌다 → 깃털
function awHolyFall(ctx, f, t, sq) {
  const out = 1 - clamp((t - f.life + 0.4) / 0.4);
  floor(ctx, f.x, f.y, f.r, sq, "rgba(240,220,174,0.9)", "rgba(212,178,106,0.12)", out);
  pfx(ctx, "wm_aw_hpillar", t + 0.25, f.x, f.y + 4, 1.4, { op: "lighter", a: out });
  const u = clamp(t / f.at), top = f.y - 330, L = 150;
  const tip = top + (f.y + 12 - top) * u * u;                       // 칼끝 — 땅에 닿아 박힌다
  weapon(ctx, "aw_holy", f.x, tip - L, L, Math.PI, { aura: 1, a: out });   // 뒤집어 그린다 — 손잡이 끝을 위에 두면 칼날이 아래로
  if (t >= f.at) {
    const b = t - f.at;
    pfx(ctx, "wm_aw_cleave", b, f.x + 40, f.y + 10, 2, { op: "lighter" });
    glow(ctx, f.x, f.y - 20, f.r * (0.6 + b * 1.4), "#f0dcae", 1 - b / 0.5);
  }
}
// 신성 검기 — 앞으로 날아가는 거대한 금빛 초승달
function awHolyWave(ctx, f, t, sq) {
  const u = clamp(t / f.fly), x = f.x + f.ax * f.len * u, y = f.y - 24 + f.ay * f.len * u * sq, rot = dirRot(f.ax, f.ay, sq), a = 1 - clamp((t - f.fly) / 0.4);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= a;
  for (const [w, c] of [[16, "rgba(212,178,106,0.5)"], [7, "#f0dcae"], [2, "#fbf3df"]]) {
    ctx.strokeStyle = B(c); ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(0, 0, 26, f.w * 0.55, 0, -1.25, 1.25); ctx.stroke();
  }
  for (let i = 0; i < 2; i++) curve(ctx, -i * 12, 0, 26, f.w * 0.55, -1.25, 1.25, i * 5, 2.2, 1, 0.12);
  ctx.restore();
  streak(ctx, f.x + f.ax * 20, f.y - 24 + f.ay * 20 * sq, x, y, 8, "#d4b26a", "#fbf3df", a * 0.6);
  for (let i = 0; i < nq(5); i++) glow(ctx, x - f.ax * rnd(i) * 80, y + (rnd(i, 3) - 0.5) * f.w * 0.8, 5, "#f0dcae", a);
}

/* ── 각성 활 4종 연출(12월 6일) ── */
const LOOK = { lava: ["#d4503a", "#fbe6da", 7], ghost: ["#6a3e8e", "#e2d0f2", 6], gold: ["#d4b26a", "#fbf3df", 5] };
// 각성 활 화살 — 날아가 맞은 자리에서 터진다(맞으면 판정 쪽이 len · fly 를 줄인다)
function awShot(ctx, f, t, sq) {
  const [outer, inner, w] = LOOK[f.look] || LOOK.gold, u = clamp(t / f.fly), rot = dirRot(f.ax, f.ay, sq);
  const x0 = f.x, y0 = f.y - 28, x = x0 + f.ax * f.len * u, y = y0 + f.ay * f.len * u * sq;
  lit(x, y + 28);
  if (t < f.fly) {
    const b = Math.max(0, u - 0.3);
    streak(ctx, x0 + f.ax * f.len * b, y0 + f.ay * f.len * b * sq, x, y, w * f.big, outer, inner, 0.8);
    pfx(ctx, "wm_pf_arrow", t, x, y, 1.4 * f.big, { rot, op: "lighter" });
    glow(ctx, x, y, 18 * f.big, outer, 0.7);
  } else {
    const e = t - f.fly;
    if (f.look === "lava") pfx(ctx, "wm_aw_boom", e, x, y + 26, 0.35, { op: "lighter" });
    else pfx(ctx, "wm_pf_hit", e, x, y + 6, 0.35, { op: "lighter" });
    glow(ctx, x, y, 24 * (1 + e * 3), outer, 1 - e / 0.3);
  }
}
// 홍련 관통 강화 — 용암 응축 → 굵은 관통 궤적 → 경로의 균열이 차례로 분출 → 3초 용암 지대
function awLavaFx(ctx, f, t, sq) {
  const rot = dirRot(f.ax, f.ay, sq), x0 = f.x, y0 = f.y, x1 = x0 + f.ax * f.len, y1 = y0 + f.ay * f.len * sq;
  const zone = clamp((t - f.fly) / 0.2) * (1 - clamp((t - f.fly - f.lava) / 0.5));
  if (zone > 0) {                                      // 용암 지대 — 바닥 띠(판정 폭)
    ctx.save(); ctx.translate(x0, y0); ctx.rotate(rot); ctx.globalAlpha *= zone;
    ctx.fillStyle = B("rgba(92,20,32,0.35)"); ctx.fillRect(0, -f.w / 2 * sq, f.len, f.w * sq);
    ctx.strokeStyle = B("rgba(240,154,106,0.7)"); ctx.lineWidth = 1; ctx.strokeRect(0, -f.w / 2 * sq, f.len, f.w * sq);
    ctx.restore();
    for (let i = 0; i < nq(10); i++) { const s = rnd(i), tw = 0.5 + 0.5 * Math.sin(t * 5 + i); glow(ctx, x0 + (x1 - x0) * s, y0 + (y1 - y0) * s + (rnd(i, 2) - 0.5) * f.w * sq * 0.6, 10, "#d4503a", zone * tw); }
  }
  const u = clamp(t / f.fly), fade = 1 - clamp((t - f.fly) / 0.4);
  streak(ctx, x0, y0 - 28, x0 + (x1 - x0) * u, y0 - 28 + (y1 - y0) * u, (f.mark ? 30 : 22), "#9c2230", "#fbe6da", fade);
  if (u < 1) { pfx(ctx, "wm_pf_arrow", t, x0 + (x1 - x0) * u, y0 - 28 + (y1 - y0) * u, 3, { rot, op: "lighter" }); glow(ctx, x0 + (x1 - x0) * u, y0 - 28 + (y1 - y0) * u, 40, "#f09a6a", 0.9); }
  for (let i = 0; i < f.boom; i++) {
    const e = t - f.fly - i * f.boomGap, s = (i + 0.5) / f.boom;
    if (e < 0) break;
    pfx(ctx, "wm_aw_boom", e, x0 + (x1 - x0) * s, y0 + (y1 - y0) * s + 12, f.boomR / 70, { op: "lighter" });
  }
}
// 망령의 추격 — 표적 둘레 네 곳에 검은 균열 → 실루엣 분신이 차례로 쏜다 → 마지막 암흑 폭발(표적을 따라간다)
function awGhostFx(ctx, f, t, sq, g) {
  const o = f.mob != null ? g?.mobs?.find((m) => m.id === f.mob && !m.dead) : f.hp != null ? g?.heroes?.[f.hp] : null;
  const x = o ? o.x : f.x, y = o ? o.y : f.y, end = f.at0 + f.n * f.gap;
  for (let i = 0; i < f.n; i++) {
    const a = i / f.n * TAU + Math.PI / 4, cx = x + Math.cos(a) * f.R, cy = y + Math.sin(a) * f.R * sq, fade = 1 - clamp((t - end) / 0.4);
    pfx(ctx, "wm_aw_sigil", t * 2.2, cx, cy + 4, 0.55, { op: "lighter", sy: 0.6, a: fade });
    const app = clamp((t - 0.1) / 0.15) * fade;
    if (app > 0) { glow(ctx, cx, cy - 30, 22, "rgba(58,32,82,0.9)", app); weapon(ctx, "aw_shadow_bow", cx, cy - 2, 48, Math.atan2(y - cy, x - cx) * 0.2, { a: app * 0.85 }); }
    const e = t - (f.at0 + i * f.gap);
    if (e >= 0 && e < 0.25) { const u = clamp(e / 0.1); streak(ctx, cx, cy - 30, cx + (x - cx) * u, cy - 30 + (y - 20 - (cy - 30)) * u, 5, "#6a3e8e", "#e2d0f2", 1 - clamp((e - 0.1) / 0.15)); }
  }
  if (t >= end) pfx(ctx, "wm_aw_dark", (t - end) * 1.4, x, y + 20, f.boomR / 120, { sy: 0.8 });
}
// 십이성좌 — 하늘에 12개 별자리가 점등 → 각 별자리에서 화살 → 합쳐져 큰 화살
function awZodiacFx(ctx, f, t, sq) {
  const top = f.y - 190, end = f.prep + f.n * f.gap + f.lastAt, out = 1 - clamp((t - end - 0.2) / 0.6);
  floor(ctx, f.x, f.y, f.r * ease(t / 0.4), sq, "rgba(212,226,244,0.6)", "rgba(38,48,94,0.12)", out);
  if (t < 0.4) { const u = t / 0.4; streak(ctx, f.hx, f.hy - 30, f.hx + (f.x - f.hx) * 0.3, f.hy - 30 - 240 * u, 4, "#8fb0d8", "#f8fbff", 1 - u); }   // 하늘로 쏘아 올린 첫 화살
  for (let i = 0; i < f.n; i++) {
    const a = i / f.n * TAU - Math.PI / 2, cx = f.x + Math.cos(a) * f.r * 0.8, cy = top + Math.sin(a) * f.r * 0.25;
    const on = clamp((t - 0.3 - i * 0.04) / 0.2) * out, conv = clamp((t - f.prep - f.n * f.gap) / f.lastAt);
    if (on <= 0) continue;
    const px = cx + (f.x - cx) * conv, py = cy + (top - 50 - cy) * conv;
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= on; ctx.strokeStyle = B("rgba(143,176,216,0.7)"); ctx.lineWidth = 1;
    ctx.beginPath();
    for (let j = 0; j < 4; j++) { const sx = px + (rnd(i, j) - 0.5) * 50, sy = py + (rnd(j, i) - 0.5) * 30; if (j) ctx.lineTo(sx, sy); else ctx.moveTo(sx, sy); }
    ctx.stroke(); ctx.restore();
    for (let j = 0; j < 4; j++) glow(ctx, px + (rnd(i, j) - 0.5) * 50, py + (rnd(j, i) - 0.5) * 30, 5, "#d4e2f4", on);
  }
  if (t > f.prep && t < end) pfx(ctx, "wm_aw_starfall", t - f.prep, f.x + 40, f.y + 4, 1.4, { op: "lighter", a: 0.8 });
  if (t >= end) pfx(ctx, "wm_aw_firework", t - end, f.x, top - 20, 1.4, { op: "lighter" });
}
// 별 화살 · 금빛 화살 한 발(하늘 → 표적)
function awStarShot(ctx, f, t) {
  const fly = f.big ? 0.25 : 0.12, u = clamp(t / fly), x = f.sx + (f.x - f.sx) * u, y = f.sy + (f.y - 20 - f.sy) * u;
  lit(x, Math.max(y + 20, f.y - 60), u);
  const [o, i] = f.gold ? ["#d4b26a", "#fbf3df"] : ["#8fb0d8", "#f8fbff"];
  const b = Math.max(0, u - 0.4), fade = 1 - clamp((t - fly) / 0.25);
  streak(ctx, f.sx + (f.x - f.sx) * b, f.sy + (f.y - 20 - f.sy) * b, x, y, f.big ? 16 : 4, o, i, fade);
  if (u >= 1) { pfx(ctx, f.big ? "wm_aw_burst" : "wm_pf_hit", t - fly, f.x, f.y + 4, f.big ? 1.4 : 0.3, { op: "lighter" }); glow(ctx, f.x, f.y - 16, f.big ? 90 : 18, o, fade); }
}
// 황금천익 — 등 뒤 황금 날개 · 깃털 잔상, 3단계는 날개를 크게 펼친다
function awWings(ctx, f, t, sq, g) {
  const h = heroOf(g, f), x = h ? h.x : f.x, y = h ? h.y : f.y, k = f.stage === 3 ? 1.7 : 1, fade = 1 - clamp((t - f.life + 0.35) / 0.35);
  const lift = f.stage === 3 ? -24 * ease(t / f.rise) : 0;
  for (const side of [-1, 1]) {
    ctx.save(); ctx.translate(x, y - 48 + lift); ctx.scale(side, 1); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= fade * 0.85;
    for (let j = 0; j < 5; j++) {
      const a = -0.5 - j * 0.28 + Math.sin(t * 9) * 0.06, L = (60 - j * 6) * k * ease(t / 0.15);
      ctx.strokeStyle = B(j ? "#d4b26a" : "#fbf3df"); ctx.lineWidth = 7 - j;
      ctx.beginPath(); ctx.moveTo(6, 0); ctx.quadraticCurveTo(L * 0.6 * Math.cos(a + 0.4), L * 0.6 * Math.sin(a + 0.4), L * Math.cos(a), L * Math.sin(a)); ctx.stroke();
      if (j % 2 === 0) arc(ctx, 6, 0, L * 1.15 * Math.cos(a), L * 1.15 * Math.sin(a), j * 3 + side, 1.5, 1);   // 번개 날개
    }
    ctx.restore();
  }
  if (f.stage === 3) pfx(ctx, "wm_aw_sun", t, x, y - 48 + lift, 1.3, { op: "lighter", a: fade * 0.7 });
  pfx(ctx, "wm_aw_feather", t * 1.4, x, y - 100 + lift, 0.7 * k, { op: "lighter", a: fade, sy: 0.8 });
  void sq;
}

/* ── 각성 지팡이 4종 연출(12월 6일) ── */
// 태양 — 끓는 불덩이 시트 하나(12월 7일 사용자 「도형을 붙여 놓은 것 같아」). 시트 속 불덩이 반지름이 24라 k = R / 24
const SUN = { R: 96, px: 24 };   // 다 자란 태양 반지름(그림만, 판정은 380 폭발)
// 태양의 추락 — 오브에서 불씨가 오른다 → 하늘에서 태양이 자라 코로나가 일렁인다 → 지점으로 추락 → 대폭발 → 5초 화염 지대
function awSunFx(ctx, f, t, sq) {
  const hit = t - f.prep, out = 1 - clamp((hit - f.zone) / 0.6);
  floor(ctx, f.x, f.y, f.r, sq, "rgba(240,154,106,0.8)", hit > 0 ? "rgba(156,34,48,0.18)" : null, hit > 0 ? out : clamp(t / 0.3) * 0.7);
  if (hit < 0) {
    const u = t / f.prep, sy0 = f.y - 250, grow = ease(u / 0.65), fall = clamp((u - 0.68) / 0.32);
    const x = f.x, y = sy0 + (f.y - 40 - sy0) * fall * fall, R = 10 + (SUN.R - 10) * grow;
    lit(x, f.y, 0.35 + 0.65 * grow * (0.5 + 0.5 * fall));   // 하늘의 태양이 땅을 비춘다 — 떨어질수록 세게
    glow(ctx, x, y, R * 2.4, "rgba(212,80,58,0.5)", 0.6 + 0.4 * grow);   // 은은한 빛 번짐
    pfx(ctx, fall > 0 ? "wm_aw_sunfall" : "wm_aw_sunorb", t, x, y, R / SUN.px);
    return;
  }
  pfx(ctx, "wm_aw_blast", hit, f.x, f.y + 10, f.r / 150, { op: "lighter", sy: 0.85 });
  glow(ctx, f.x, f.y - 20, f.r * (0.6 + hit * 1.6), "#fbe6da", 1 - hit / 0.35);
  if (hit < f.zone) for (let i = 0; i < nq(12); i++) {                // 화염 지대 — 바닥 불꽃
    const a = rnd(i) * TAU, r = f.r * Math.sqrt(rnd(i, 4)), e = (hit * 1.3 + rnd(i, 6)) % 1;
    glow(ctx, f.x + Math.cos(a) * r, f.y + Math.sin(a) * r * sq - e * 26, 10 * (1 - e) + 3, e < 0.4 ? "#f09a6a" : "#9c2230", out * (1 - e));
  }
}
// 천뢰의 감옥 — 여섯 꼭짓점에 벼락 → 기둥 사이 전류 → 안쪽 불규칙 낙뢰 → 전류가 가운데로 → 집중 낙뢰
function zig(ctx, x0, y0, x1, y1, seed, w, a) {
  if (a <= 0) return;
  if (BOLT) return arc(ctx, x0, y0, x1, y1, seed, w * 0.9, a);
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= clamp(a); ctx.lineJoin = "round";
  for (const [lw, c] of [[w * 3, "rgba(47,98,184,0.5)"], [w, "#c4dcf8"]]) {
    ctx.strokeStyle = B(c); ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x0, y0);
    for (let i = 1; i < 6; i++) { const u = i / 6, j = (rnd(seed, i) - 0.5) * 22; ctx.lineTo(x0 + (x1 - x0) * u + j, y0 + (y1 - y0) * u + j * 0.5); }
    ctx.lineTo(x1, y1); ctx.stroke();
  }
  ctx.restore();
}
function awPrisonFx(ctx, f, t, sq) {
  const end = f.at0 + f.dur, out = 1 - clamp((t - end - f.endAt - 0.3) / 0.4), P = [];
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + Math.PI / 6; P.push([f.x + Math.cos(a) * f.r, f.y + Math.sin(a) * f.r * sq]); }
  ctx.save(); ctx.globalAlpha *= out * clamp(t / f.at0); ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
  ctx.fillStyle = B("rgba(28,52,112,0.18)"); ctx.fill(); ctx.strokeStyle = B("rgba(196,220,248,0.8)"); ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
  P.forEach(([x, y], i) => {
    pfx(ctx, "wm_aw_bolt", t - i * 0.04, x, y + 6, 0.55, { op: "lighter", a: out });                     // 꼭짓점 벼락
    glow(ctx, x, y - 40, 16, "#6fa0e8", out * clamp((t - f.at0) / 0.1));
    if (t > f.at0 && t < end) { const [nx, ny] = P[(i + 1) % 6]; zig(ctx, x, y - 40, nx, ny - 40, i * 7 + Math.floor(t * 20), 2, 0.8); }   // 기둥 사이 전류
  });
  if (t > f.at0 && t < end) {                         // 안쪽 불규칙 낙뢰 — 틱마다
    const k = Math.floor((t - f.at0) / f.gap), e = (t - f.at0) - k * f.gap, a = rnd(k) * TAU, r = f.r * 0.7 * Math.sqrt(rnd(k, 2));
    const bx = f.x + Math.cos(a) * r, by = f.y + Math.sin(a) * r * sq;
    zig(ctx, bx + 20, by - 220, bx, by, k, 3, 1 - e / f.gap);
    glow(ctx, bx, by, 30, "#6fa0e8", 1 - e / f.gap);
  }
  const conv = clamp((t - end) / f.endAt);
  if (t > end) {
    P.forEach(([x, y], i) => { if (conv < 1) zig(ctx, x, y - 40, x + (f.x - x) * conv, y - 40 + (f.y - 40 - (y - 40)) * conv, i + 50, 2.5, 1); });
    if (conv >= 1) { const b = t - end - f.endAt; pfx(ctx, "wm_aw_bolt", b + 0.4, f.x, f.y + 8, 1.4, { op: "lighter" }); glow(ctx, f.x, f.y - 30, f.endR * (1 + b * 2), "#c4dcf8", 1 - b / 0.4); }
  }
}
// 사건의 지평선 — 검은 구체 → 굴절과 비대칭 강착 원반 · 빨려드는 입자 → 압축과 짧은 정적 → 초신성
function awHoleFx(ctx, f, t, sq) {
  const grow = ease(t / 0.4), end = f.dur, squeeze = clamp((t - end + 0.4) / 0.4), out = t < end ? 1 : 0;
  floor(ctx, f.x, f.y, f.r * grow, sq, "rgba(180,154,232,0.6)", "rgba(6,4,12,0.2)", out);
  if (t < end) {
    for (let i = 0; i < nq(16); i++) {                // 빨려드는 입자
      const a = rnd(i) * TAU + t * 1.5, e = (t * 0.7 + rnd(i, 3)) % 1, r = f.r * (1 - e);
      glow(ctx, f.x + Math.cos(a + e * 2) * r, f.y - 30 + Math.sin(a + e * 2) * r * sq, 4, i % 3 ? "#6a4cb0" : "#f2ecff", e);
    }
    const k = (1.9 - squeeze * 1.3) * grow;
    pfx(ctx, "wm_aw_hole", t, f.x, f.y - 30, k, { op: "lighter", cy: 48 });   // 원반 가운데(칸 위에서 48)에 맞춘다
    ctx.save(); ctx.fillStyle = B("#06040c"); ctx.beginPath(); ctx.arc(f.x, f.y - 30, 14 * k, 0, TAU); ctx.fill(); ctx.restore();   // 사건의 지평선 — 빛이 없는 가운데
  } else {
    const b = t - end;
    pfx(ctx, "wm_aw_implode", b + 0.95, f.x, f.y - 10, 3, { op: "lighter" });
    glow(ctx, f.x, f.y - 30, f.r * (0.3 + b * 1.8), "#b49ae8", 1 - b / 0.6);
    glow(ctx, f.x, f.y - 30, f.coreR * (1 + b), "#f2ecff", 1 - b / 0.3);
  }
}
// 천상의 심판대 — 하늘에 황금 마법진 3겹 · 빛의 날개 → 작은 기둥 8개 → 중앙 정렬 → 대형 광선 · 깃털
function awJudgeFx(ctx, f, t, sq) {
  const endAt = f.at0 + f.n * f.gap + f.endAt, out = 1 - clamp((t - endAt - 0.6) / 0.5), top = f.y - 230, align = clamp((t - f.at0 - f.n * f.gap) / f.endAt);
  floor(ctx, f.x, f.y, f.r * ease(t / 0.3), sq, "rgba(240,220,174,0.8)", "rgba(212,178,106,0.1)", out);
  for (let i = 0; i < 3; i++) {                       // 하늘의 마법진 — 펼쳐졌다가 가운데로 모인다
    const ap = clamp((t - i * 0.12) / 0.25) * out, R = (150 - i * 40) * (1 - align * 0.35), ox = [-90, 90, 0][i] * (1 - align), oy = [0, 0, -30][i] * (1 - align);
    if (ap <= 0) continue;
    ctx.save(); ctx.translate(f.x + ox, top + oy); ctx.scale(1, 0.32); ctx.rotate(t * (i % 2 ? -1 : 1)); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= ap;
    ctx.strokeStyle = B("#d4b26a"); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
    ctx.strokeStyle = B("#fbf3df"); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, R * 0.8, 0, TAU); ctx.stroke();
    for (let j = 0; j < 6; j++) { const q = j / 6 * TAU; ctx.fillStyle = B("#f0dcae"); ctx.fillRect(Math.cos(q) * R * 0.9 - 3, Math.sin(q) * R * 0.9 - 3, 6, 6); }
    ctx.restore();
  }
  if (t < endAt) pfx(ctx, "wm_aw_feather", t * 0.6, f.x, top + 40, 1.4, { op: "lighter", a: out * 0.6, sy: 0.6 });   // 빛의 날개 · 깃털
  if (t >= endAt) {
    const b = t - endAt;
    pfx(ctx, "wm_aw_hpillar", b + 0.7, f.x, f.y + 4, f.r / 120, { op: "lighter" });
    streak(ctx, f.x, top, f.x, f.y, 90 * (1 - clamp(b / 0.5)), "#d4b26a", "#fbf3df", 1 - b / 0.6);
    glow(ctx, f.x, f.y - 20, f.r * (0.5 + b * 1.2), "#f0dcae", 1 - b / 0.5);
  }
}
// 작은 신성 광선 하나 — 바닥 원 표시 → 기둥
function awRay(ctx, f, t, sq) {
  floor(ctx, f.x, f.y, f.r, sq, "rgba(240,220,174,0.8)", null, 1 - t / f.life);
  pfx(ctx, "wm_aw_smite", t + 0.55, f.x, f.y + 4, f.r / 70, { op: "lighter" });
}

const KINDS = { sk_wm_cut: cut, sk_wm_arrow: (c, f, t, s) => shot(c, f, t, s, true), sk_wm_bolt: (c, f, t, s) => shot(c, f, t, s, false),
  sk_wm_fly: fly, sk_wm_sever: sever, sk_wm_brand: brand, sk_wm_mark: mark, sk_wm_trinity: trinity,
  sk_wm_frost: awFrost, sk_wm_flame: awFlame, sk_wm_whirl: awWhirl, sk_wm_star: awStar, sk_wm_shadow: awShadow, sk_wm_shbuff: awShBuff,
  sk_wm_holy: awHoly, sk_wm_holyhit: awHolyHit, sk_wm_holyfall: awHolyFall, sk_wm_holywave: awHolyWave,
  sk_wm_awshot: awShot, sk_wm_lava: awLavaFx, sk_wm_ghost: awGhostFx, sk_wm_zodiac: awZodiacFx, sk_wm_starshot: awStarShot, sk_wm_wings: awWings,
  sk_wm_sun: awSunFx, sk_wm_prison: awPrisonFx, sk_wm_hole: awHoleFx, sk_wm_judge: awJudgeFx, sk_wm_ray: awRay };
export const WEAPONMASTER_CAP = Object.fromEntries(Object.keys(KINDS).map((k) => [k, k === "sk_wm_mark" ? 10 : k === "sk_wm_starshot" || k === "sk_wm_awshot" || k === "sk_wm_ray" ? 16 : k === "sk_wm_arrow" || k === "sk_wm_bolt" || k === "sk_wm_cut" ? 8 : 4]));
export const WEAPONMASTER_GROUND = new Set();

export function drawWeaponmasterFx(ctx, f, p, sq, g, _time, quality = 1) {
  const fn = KINDS[f.kind]; if (!fn) return false;
  DETAIL = clamp(quality, 0.15, 1);
  const bolt = BOLT = wmBoltOn(heroOf(g, f));
  NOW = clamp(p) * f.life;
  warmWeaponmaster();
  const h = HERO_LIT.has(f.kind) && heroOf(g, f);
  SPOT = h ? { x: h.x, y: h.y, k: 1 } : { x: f.x, y: f.y, k: 1 };
  ctx.save();
  try { fn(ctx, f, clamp(p) * f.life, sq, g); } finally { ctx.restore(); }
  BOLT = false;
  const L = WM_LIGHT[f.kind], t = clamp(p) * f.life;
  if (L && Number.isFinite(SPOT.x) && Number.isFinite(SPOT.y)) {
    const env = clamp(t / LA.rise) * (1 - clamp((p - (1 - LA.fade)) / LA.fade)) * SPOT.k;
    if (env > 0.01) LIGHTS.push({ x: SPOT.x, y: SPOT.y, r: L.r, c: bolt ? BOLT_LIGHT : L.c, a: L.a * env, dim: (L.dim || 0) * env });
  }
  return true;
}

/* 기술 빛 — 연출을 그리며 모은 빛을 다음 그림 차례에 연출 밑(땅 · 사람 위)에 깐다. 한 프레임 늦어도 눈에 띄지 않는다.
   큰 기술은 둘레를 살짝 어둡게 눌러(multiply) 빛이 사는 것처럼 보이게 하고, 빛 자리는 땅 웅덩이 + 몸 높이 번짐(lighter) */
const HERO_LIT = new Set(["sk_wm_wings", "sk_wm_trinity", "sk_wm_shbuff", "sk_wm_holy"]);
let LIGHTS = [], SPOT = { x: 0, y: 0, k: 1 };
const lit = (x, y, k = 1) => { SPOT = { x, y, k }; };
export const addSkillLight = (l) => { if (LIGHTS.length < 24) LIGHTS.push(l); };   // 다른 직업(Kitsune 009) 기술 빛도 같은 층에 깐다   // 움직이는 연출이 지금 자리를 알린다(y 는 땅 높이)
export function drawWeaponmasterLights(ctx, x0, y0, w, h, sq) {
  const list = LIGHTS; LIGHTS = [];
  if (!list.length) return;
  const dim = Math.min(LA.dimMax, list.reduce((m, l) => Math.max(m, l.dim), 0));
  ctx.save();
  if (dim > 0.01) {                                   // 둘레를 남색 기운으로 살짝 누른다
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = `rgb(${Math.round(255 * (1 - dim))},${Math.round(255 * (1 - dim * 0.92))},${Math.round(255 * (1 - dim * 0.7))})`;
    ctx.fillRect(x0, y0, w, h);
  }
  ctx.globalCompositeOperation = "lighter";
  for (const l of list) {
    const pool = (y, r, a, s) => {
      const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      gr.addColorStop(0, `rgba(${l.c},${a})`); gr.addColorStop(0.45, `rgba(${l.c},${a * 0.45})`); gr.addColorStop(1, `rgba(${l.c},0)`);
      ctx.save(); ctx.translate(l.x, y); ctx.scale(1, s); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.restore();
    };
    pool(l.y, l.r, Math.min(1, l.a * LA.ground), sq);             // 땅을 비추는 빛 웅덩이
    pool(l.y - 40, l.r * 0.7, Math.min(1, l.a * LA.body), 0.8);    // 몸 높이 — 사람 · 몹을 비춘다
  }
  ctx.restore();
}

/* 기술 이름 외침 — 푸른 뇌신을 입었으면 무기 색 글자를 푸른빛으로(rpgArt.js). 바꿀 것이 없으면 null */
const CALL_COLORS = new Set(Object.values(WM_BY_ID).map((w) => w.color));
export const wmCallColor = (f, g) => (f.kind === "call" && f.who >= 0 && CALL_COLORS.has(f.color) && wmBoltOn(g.heroes?.[f.who]) ? "#7fd0ff" : null);

/* 슬롯 아이콘 — 무기 그림을 칸에 맞춰 보인다(모양 · 번호로 구분, 부록 D 10) */
export function wmIconStyle(id, size = 40) {
  return { width: size, height: size, backgroundImage: `url(${wmWeaponSrc(id)})`, backgroundSize: "contain", backgroundPosition: "center", backgroundRepeat: "no-repeat" };
}
