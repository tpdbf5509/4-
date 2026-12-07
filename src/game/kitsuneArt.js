/* ── 히든 직업 Kitsune 009(키츠네) 그리기(12월 7일 — 격자 연습장) ─────────────
   - 몸: 바탕 직업 사람 그림 그대로(구미호로 변하지 않는다). 등 뒤에 요력 단계만큼 푸른 불꽃 꼬리(1 · 3 · 5 · 7 · 9).
   - 연출: 모두 pixelfx(MIT) 시트(kitsunePxData.js). 코드는 자리 · 크기 · 회전과 은은한 빛(lighter)만 맡는다 — 원 · 선 · 고리를 따로 긋지 않는다.
   - 대상 요인: 머리 위 푸른 여우불 1~5(시전자마다 한 줄).
   판정은 kitsuneJob.js. 그림을 못 불러오면 은은한 빛만 남는다. */
import { KS_SRC, KS_PFX as PFX, KS_TAIL as TL } from "./kitsunePxData.js";
import { KS_FINISH as FN, KS_MARK as MK } from "./kitsuneData.js";
import { kitsuneView } from "./kitsuneJob.js";

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => 1 - (1 - clamp(u)) ** 3;
const rnd = (a, b = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
let DETAIL = 1;
const nq = (n) => Math.max(1, Math.round(n * DETAIL));
const BLUE = "rgba(99,217,255,0.9)", DEEP = "rgba(38,133,255,0.8)", CORE = "rgba(224,248,255,0.9)";

const imgs = {};
function load(path) {
  if (typeof Image === "undefined") return null;
  let im = imgs[path];
  if (im === undefined) { im = imgs[path] = new Image(); im.onerror = () => { imgs[path] = null; }; im.src = KS_SRC + path; }
  return im && im.complete && im.naturalWidth ? im : null;
}
let warmed = 0;
export function warmKitsune() { if (warmed) return; warmed = 1; Object.keys(PFX).forEach((n) => load(`px/${n}.webp`)); }

/* pixelfx 한 칸 — 지난 시간 t 로 칸을 고른다(한 번짜리는 끝에서 사라진다). (x, y) 에 기준점(mid 면 그림 한가운데), k 배, rot 회전.
   fx 는 좌우 뒤집기(왼쪽을 볼 때 그림이 거꾸로 서지 않게), fr 은 칸을 직접 고를 때 */
function pfx(ctx, name, t, x, y, k = 1, { a = 1, rot = 0, fy = false, fx = false, op = "lighter", sx = 1, sy = 1, mid = false, fr = -1 } = {}) {
  const T = PFX[name], im = load(`px/${name}.webp`);
  if (!im || a <= 0 || k <= 0 || (fr < 0 && t < 0)) return false;
  let i = fr;
  if (i < 0) { i = Math.floor(t * T.fps); if (T.loop) i %= T.n; else if (i >= T.n) return false; }
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  if (op) ctx.globalCompositeOperation = op;
  ctx.imageSmoothingEnabled = false;
  ctx.translate(x, y); if (fx) ctx.scale(-1, 1); if (rot) ctx.rotate(rot); if (fy || sx !== 1 || sy !== 1) ctx.scale(sx, (fy ? -1 : 1) * sy);
  const px = mid ? T.mx ?? T.cx : T.cx, py = mid ? T.my ?? T.cy : T.cy;
  ctx.drawImage(im, (i % T.cols) * T.w, Math.floor(i / T.cols) * T.h, T.w, T.h, -px * k, -py * k, T.w * k, T.h * k);
  ctx.restore();
  return true;
}
// 조준 방향으로 눕힌 참격 — 왼쪽이면 좌우를 뒤집어 그림의 위가 늘 위를 본다. lean 은 기울기 비율
const aimOpt = (ax, ay, sq, lean = 1) => (ax < 0 ? { fx: true, rot: Math.atan2(ay * sq, -ax) * lean } : { rot: Math.atan2(ay * sq, ax) * lean });
// 은은한 둥근 빛(lighter) — sy 로 땅에 눕힌다
function glow(ctx, x, y, r, color, a = 1, sy = 1) {
  if (r <= 0 || a <= 0) return;
  const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  gr.addColorStop(0, color); gr.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= clamp(a); ctx.fillStyle = gr;
  ctx.translate(x, y); ctx.scale(1, sy); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.restore();
}
// 여우불 한 송이 — 위를 보는 불꽃(rot 기울기)
const wisp = (ctx, t, x, y, k, o = {}) => pfx(ctx, "ks_wisp", t, x, y, k, o);
const dirRot = (ax, ay, sq) => Math.atan2(ay * sq, ax);
const FLAME = 74;   // 여우불 시트에서 불꽃 밑동 ~ 끝 높이(칸 픽셀)

/* ── 캐릭터 — 꼬리(몸 뒤) · 둘레 여우불 · 현신 · 잔상 빛 ── drawHero 가 몸 좌표(발밑 0, 뒤집기 적용)에서 부른다 */
export function drawKitsuneHero(ctx, h, ww, hh, top, back, time, view) {
  const v = kitsuneView(h);
  if (!v) return;
  warmKitsune();
  const behind = view !== "back";                    // 뒤를 볼 때는 꼬리가 몸 앞에 보인다
  if (back === behind) tails(ctx, v, hh, time, view);
  orbit(ctx, v, hh, time, back);
  if (back) return;
  if (v.shade) glow(ctx, 0, -hh * 0.5, hh * 0.6, DEEP, 0.55 + Math.sin(time * 30) * 0.15);       // 무영살 — 푸른 잔상
  if (v.aw > 0 || v.fin) glow(ctx, 0, -hh * 0.82, hh * 0.14, CORE, 0.5 + Math.sin(time * 6) * 0.15);   // 현신 — 눈가의 불씨
  if (v.awCast > 0) glow(ctx, 0, -hh * 0.5, hh * 0.7, BLUE, 0.35);
}
function tails(ctx, v, hh, time, view) {
  let n = v.tails, grow = 1;
  if (v.awCast > 0) { const u = 1.3 - v.awCast; grow = u < 0.8 ? 0.4 : 0.4 + ease((u - 0.8) / 0.5) * 0.6; n = 9; }   // 0.8초에 아홉 꼬리가 펴진다
  const side = view === "side", aw = v.aw > 0 || v.fin;
  const k = (hh * (aw ? TL.awK : TL.k) / FLAME) * grow, y0 = -hh * TL.y;
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0 : i / (n - 1) - 0.5;      // -0.5 ~ 0.5
    const deg = side ? 62 + u * TL.spread * 1.3 : u * TL.spread * 2 + (u >= 0 ? TL.lean : -TL.lean) * Math.min(1, n / 3);
    const sway = Math.sin(time * 2.2 + i * 1.7) * TL.sway;
    const rot = (deg + sway) * Math.PI / 180;
    const x = side ? hh * 0.08 : u * hh * 0.18;
    wisp(ctx, time + i * 0.37, x, y0, k * (1 - Math.abs(u) * 0.25), { rot, a: TL.alpha });
  }
  glow(ctx, side ? hh * 0.1 : 0, y0 - hh * 0.1, hh * (aw ? 0.5 : 0.28), DEEP, aw ? 0.45 : 0.2);
}
// 청령귀화 — 남은 여우불이 둘레를 돈다(앞쪽 반은 몸 앞, 뒤쪽 반은 몸 뒤)
function orbit(ctx, v, hh, time, back) {
  if (!v.wisps) return;
  for (let i = 0; i < v.wisps; i++) {
    const a = i / v.wisps * TAU + v.wispT * 2.4, front = Math.sin(a) > 0;
    if (front === back) continue;
    wisp(ctx, time + i * 0.3, Math.cos(a) * hh * 0.6, -hh * 0.3 + Math.sin(a) * hh * 0.16, hh * 0.32 / FLAME);
  }
}

/* ── 대상 머리 위 요인 — 여우 가면 문양 하나(뒤로 펼친 꼬리 불꽃 수 = 단계 1~5). 시전자마다 한 줄, 내 것은 또렷하게 ──
   12월 7일 사용자 「표식이 어색해」 — 가는 불꽃 여러 개를 나란히 띄우던 것을 문양 하나로 바꿨다. 쌓일 때 살짝 튀어 오른다 */
const MARK_K = 1.25;
export function drawKitsuneMarks(ctx, g, M, time) {
  const me = g.mySeat;
  const each = (o) => {
    if (!o || !o.ksm || o.map !== M.id || o.dead) return;
    let row = 0;
    for (const key in o.ksm) {
      const m = o.ksm[key];
      if (!m || !m.n) continue;
      warmKitsune();
      const mine = +key === me, n = Math.min(MK.max, m.n), full = n >= MK.max;
      const y = o.y - (o.rad || 16) * 2.4 - 14 - row * 46, a = (mine ? 1 : 0.5) * clamp(m.t / 1.2);
      const pop = 1 + 0.35 * clamp(1 - (MK.life - m.t) / 0.18), bob = Math.sin(time * 3 + o.x) * 2;
      glow(ctx, o.x, y - 20 + bob, full ? 46 : 26 + n * 3, full ? BLUE : DEEP, (full ? 0.55 + Math.sin(time * 8) * 0.12 : 0.3) * a);
      pfx(ctx, "ks_mark", 0, o.x, y + bob, MARK_K * pop, { a, op: null, fr: (n - 1) * 2 + (Math.floor(time * 4 + o.x) & 1) });
      row += 1;
    }
  };
  (g.mobs || []).forEach(each);
  (g.heroes || []).forEach(each);
}

/* ── 연출 ── f 는 fx, t 는 지난 시간(초), sq 는 세로 눌림 */
const heroOf = (g, f) => g?.heroes?.[f.pi];
const foeOf = (g, f) => (f.mob != null ? g?.mobs?.find((m) => m.id === f.mob && !m.dead) : f.hp != null ? g?.heroes?.[f.hp] : null);

// SPACE 청염조 — 1타 세 줄 발톱 · 2타 반대로 긋는 발톱 · 3타 두 손 교차 + 불꽃 터짐.
// 12월 7일 사용자 「평타 이펙트 · 모션 어색」: 발톱 줄은 세운 채 조준 쪽으로만 기울이고(옆으로 눕거나 거꾸로 서지 않게), 타격 순간에 가장 밝게 맞춘다
function claw(ctx, f, t, sq) {
  const R = f.r, x = f.x + f.ax * R * 0.5, y = f.y - 34 + f.ay * R * 0.5 * sq, o = aimOpt(f.ax, f.ay, sq, 0.55), lead = 0.04;
  const fade = 1 - clamp((t - 0.25) / (f.life - 0.25));
  if (f.i === 2) {
    pfx(ctx, "ks_cross", t + lead, x, y, R / 44, { ...aimOpt(f.ax, f.ay, sq), mid: true });
    pfx(ctx, "ks_claw", t + lead, x - f.ax * 14, y, R / 40, { ...o, mid: true });
    pfx(ctx, "ks_claw", t + lead - 0.03, x + f.ax * 14, y, R / 40, { ...o, mid: true, fy: true });
    pfx(ctx, "ks_burst", t - 0.12, x, y + 26, R / 260, { a: 0.9 });
    if (f.aw) pfx(ctx, "ks_slash", t - 0.04, x, y, R / 46, { ...aimOpt(f.ax, f.ay, sq), mid: true, fy: true });
  } else pfx(ctx, "ks_claw", t + lead, x, y, R / 42, { ...o, mid: true, fy: f.i === 1 });
  glow(ctx, x, y, R * (f.i === 2 ? 0.7 : 0.5), BLUE, 0.55 * fade * clamp(t * 12));
}
// 1 귀화참 — 손에서 응축 → 초승달 여우불이 날아간다
function crescent(ctx, f, t, sq) {
  const o = aimOpt(f.ax, f.ay, sq), x0 = f.x + f.ax * 24, y0 = f.y - 40 + f.ay * 24 * sq;
  if (t < f.pre) { glow(ctx, x0, y0, 20 + t * 260, BLUE, 0.9); pfx(ctx, "ks_wisp", t, x0, y0 + 20, 0.8); return; }
  const fly = f.len / f.speed, u = clamp((t - f.pre) / fly), x = x0 + f.ax * f.len * u, y = y0 + f.ay * f.len * u * sq;
  const fade = t - f.pre > fly ? 1 - (t - f.pre - fly) / 0.25 : 1;
  pfx(ctx, "ks_bolt", t, x - f.ax * 40, y - f.ay * 40 * sq, 1.3, { rot: dirRot(f.ax, f.ay, sq), a: 0.8 * fade });
  pfx(ctx, "ks_slash", 0.1 + ((t * 9) % 1) * 0.08, x, y, 2.0, { ...o, mid: true, a: fade });
  glow(ctx, x, y, 80, BLUE, 0.55 * fade);
}
const trace = (ctx, f, t) => pfx(ctx, "ks_claw", t + 0.08, f.x, f.y - 30, 1.4, { mid: true, a: 1 - t / f.life });
const blinkOut = (ctx, f, t) => pfx(ctx, "ks_out", t + 0.08, f.x, f.y, 2.0);
const blinkIn = (ctx, f, t) => pfx(ctx, "ks_in", t + 0.1, f.x, f.y, 2.0);
// 이동 잔상 — 지나간 자리에 여우불 흔적이 남았다 사라진다(무영살은 가늘게)
function trail(ctx, f, t, sq) {
  const n = nq(f.thin ? 4 : 10), d = Math.hypot(f.x1 - f.x, (f.y1 - f.y) / sq), m = Math.max(1, Math.round(n * Math.min(1, d / 200)));
  for (let i = 0; i < m; i++) {
    const u = (i + 0.5) / m, born = u * 0.22, a = clamp((t - born) * 8) * (1 - clamp((t - born) / (f.life - born)));
    wisp(ctx, t + i * 0.4, f.x + (f.x1 - f.x) * u, f.y + (f.y1 - f.y) * u - 6, f.thin ? 0.5 : 0.75, { a, rot: (f.x1 > f.x ? -1 : 1) * 0.9 });
  }
}
// 대상 위 참격 — 반월(마지막 타격은 교차 + 불꽃 폭발)
function cut(ctx, f, t, sq) {
  const o = aimOpt(f.ax, f.ay, sq);
  pfx(ctx, "ks_slash", t + 0.04, f.x, f.y - 36, f.r / 52, { ...o, mid: true });
  glow(ctx, f.x, f.y - 36, f.r * 0.45, BLUE, 0.5 * (1 - t / f.life));
  if (f.big) {
    pfx(ctx, "ks_cross", t, f.x, f.y - 30, f.r / 48, { ...aimOpt(-f.ay || 1, f.ax, sq), mid: true });
    pfx(ctx, "ks_burst", t, f.x, f.y + 10, f.r / 140);
  }
}
const backHit = (ctx, f, t) => { pfx(ctx, "ks_flurry", t + 0.3, f.x, f.y - 34, 1.3, { mid: true }); glow(ctx, f.x, f.y - 34, 50, CORE, 0.6 * (1 - t / f.life)); };
// 손에서 불씨가 떨어져 나온다(청령귀화 · 구영연살 준비)
function spark(ctx, f, t, g) {
  const h = heroOf(g, f), x = h ? h.x : f.x, y = h ? h.y : f.y;
  for (let i = 0; i < 3; i++) wisp(ctx, t + i * 0.3, x + (i - 1) * 22, y - 30 - t * 40 - (i === 1 ? 14 : 0), 0.85, { a: 1 - t / f.life });
  glow(ctx, x, y - 54, 50, BLUE, 0.6);
}
// 날아가는 여우불 — 대상을 따라간다(그림만, 맞는 때는 판정이 정한다)
function bolt(ctx, f, t, sq, g) {
  const o = foeOf(g, f), tx = o ? o.x : f.tx ?? f.x, ty = o ? o.y - 30 : (f.ty ?? f.y) - 30;
  const u = ease(t / (f.life * 0.55)), x = f.x + (tx - f.x) * u, y = f.y + (ty - f.y) * u - Math.sin(u * Math.PI) * 60;
  if (u >= 1) return;
  pfx(ctx, "ks_bolt", t, x, y, 1.0, { rot: Math.atan2(ty - f.y, tx - f.x) });
  glow(ctx, x, y, 34, BLUE, 0.5);
}
const pop = (ctx, f, t) => { pfx(ctx, "ks_burst", t, f.x, f.y + 6, f.big ? 1.3 : 0.6); glow(ctx, f.x, f.y - 30, f.big ? 110 : 50, CORE, 1 - clamp(t / 0.2)); };
// 4 응축 — 대상 머리 위 여우불이 안쪽으로 모인다
function gather(ctx, f, t, sq, g) {
  const o = foeOf(g, f), x = o ? o.x : f.x, y = (o ? o.y : f.y) - 70, n = Math.max(3, f.n || 0), u = ease(t / f.life);
  for (let i = 0; i < n; i++) { const a = i / n * TAU + t * 5, R = 100 * (1 - u); wisp(ctx, t + i, x + Math.cos(a) * R, y + 30 + Math.sin(a) * R * 0.5, 0.65); }
  glow(ctx, x, y, 40 + u * 50, BLUE, 0.7);
}
// 요인 폭발 — 큰 불꽃 구름 + 가득이면 푸른 불기둥
const burst = (ctx, f, t) => {
  pfx(ctx, "ks_burst", t, f.x, f.y + 14, f.full ? f.r / 60 : 0.75);
  if (f.full) pfx(ctx, "ks_pillar", t, f.x, f.y + 8, f.r / 120, { a: 0.9 });
  glow(ctx, f.x, f.y - 40, (f.full ? f.r * 0.8 : 70) * (0.6 + t * 2), CORE, 1 - clamp(t / 0.25));   // 터지는 순간의 청백 섬광
  if (f.full) glow(ctx, f.x, f.y, f.r * 1.15, DEEP, 0.55 * (1 - t / f.life), 0.6);
};
// Z 청화결계 — 땅을 덮는 푸른 불(시트 여러 장을 고르게 흩뿌림) + 가장자리 여우불. 끝날 때 바깥부터 사라진다
function domain(ctx, f, t, sq) {
  const on = ease(t / f.set), end = f.life - t, out = clamp(end / 0.6);
  glow(ctx, f.x, f.y, f.r * 1.05, "rgba(38,133,255,0.45)", 0.6 * on * out, sq);
  const m = nq(22);
  for (let i = 0; i < m; i++) {                        // 해바라기 꼴로 고르게
    const r = Math.sqrt((i + 0.5) / m) * f.r * 0.86, q = i * 2.39996;
    pfx(ctx, "ks_flames", t + i * 0.17, f.x + Math.cos(q) * r, f.y + Math.sin(q) * r * sq + 8, 0.95 - (r / f.r) * 0.25, { a: on * out * (0.75 + rnd(i, 5) * 0.25) });
  }
  const n = nq(16);
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + 0.2, gone = clamp((0.6 - end) / 0.6 * 1.4 - (i % 2) * 0.2);
    wisp(ctx, t + i * 0.43, f.x + Math.cos(a) * f.r * 0.95, f.y + Math.sin(a) * f.r * 0.95 * sq, 1.05, { a: on * (1 - gone) });
  }
}
// 결계 틱 — 안쪽 불꽃이 짧게 솟는다
function flare(ctx, f, t, sq) {
  const n = nq(9), a = 1 - t / f.life;
  for (let i = 0; i < n; i++) {
    const r = Math.sqrt(rnd(i, f.x)) * f.r * 0.85, q = rnd(i, 11) * TAU;
    wisp(ctx, t + i * 0.2, f.x + Math.cos(q) * r, f.y + Math.sin(q) * r * sq, 1.0, { a, sy: 1 + (1 - a) * 0.9 });
  }
}
// H 반월쌍참 — 교차 중심에서 조준 방향 ±36°(현신 ±72° 더) 곧은 참격. 예고 · 참격 · 판정이 같은 줄(kitsuneJob.js inRect)
// 12월 7일 사용자 「방향이 이상해」 — 휘어진 반월 시트를 비스듬히 얹어 줄과 어긋났다. 가로로 눕힌 곧은 참격(ks_line)을 줄 방향으로 돌린다
const LINE_LEN = 365;   // ks_line 의 참격 길이(칸 픽셀)
function cross(ctx, f, t, sq) {
  for (const [ax, ay, at] of f.cuts) {
    const rot = dirRot(ax, ay, sq), k = f.len / LINE_LEN;
    if (t < at) {                                      // 예고 — 판정 사각형과 같은 줄 · 길이 · 폭의 옅은 빛 띠
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(rot); ctx.scale(1, f.w / f.len);
      glow(ctx, 0, 0, f.len / 2, "rgba(99,217,255,0.55)", 0.25 + 0.45 * (t / at)); ctx.restore();
      continue;
    }
    const u = t - at;
    pfx(ctx, "ks_line", u, f.x, f.y - 18, k, { rot, sy: 3.2, mid: true });
    pfx(ctx, "ks_line", u + 0.03, f.x, f.y - 18, k * 0.96, { rot, sy: 1.6, mid: true, a: 0.7 });
    for (const s of [-0.32, 0, 0.32]) pfx(ctx, "ks_burst", u - 0.02, f.x + ax * f.len * s, f.y + ay * f.len * s * sq, 0.55, { a: 0.8 });
    glow(ctx, f.x, f.y - 18, f.len * 0.35, BLUE, 0.6 * (1 - clamp(u / 0.3)));
  }
}
// J 구영연살 — 등 뒤에서 창날처럼 뻗는 꼬리 불꽃이 대상에 꽂힌다
function tailSpear(ctx, f, t, sq, g) {
  const h = heroOf(g, f), o = foeOf(g, f), x0 = h ? h.x : f.x, y0 = (h ? h.y : f.y) - 50, tx = o ? o.x : f.tx, ty = (o ? o.y : f.ty) - 30;
  const u = ease(t / 0.12), x = x0 + (tx - x0) * u, y = y0 + (ty - y0) * u, last = f.i === f.n - 1;
  if (t < 0.14) pfx(ctx, "ks_bolt", t, x, y, 1.4, { rot: Math.atan2(ty - y0, tx - x0) });
  else {
    pfx(ctx, "ks_claw", t - 0.06, tx, ty, last ? 2.6 : 1.7, { mid: true, rot: (f.i % 3 - 1) * 0.5 });
    glow(ctx, tx, ty, last ? 90 : 50, CORE, 0.7 * (1 - clamp((t - 0.14) / 0.15)));
    if (last) pfx(ctx, "ks_burst", t - 0.14, tx, ty + 40, 0.9);
  }
}
// F 구미현신 — 감아 오르는 푸른 불 → 불기둥 → 파동(꼬리 · 눈은 캐릭터 그림이 맡는다)
function awaken(ctx, f, t, sq, g) {
  const h = heroOf(g, f), x = h ? h.x : f.x, y = h ? h.y : f.y, a = 1 - clamp((t - 1.3) / 0.6);
  glow(ctx, x, y, 130 + t * 80, DEEP, 0.6 * a, sq);
  pfx(ctx, "ks_storm", t, x, y + 6, 1.5 + ease(t / 1.3) * 0.8, { a: a * clamp(t * 3) });
  if (t > 0.9) pfx(ctx, "ks_pillar", t - 0.9, x, y + 6, 1.2);
}
const wave = (ctx, f, t, sq, g) => {
  const h = heroOf(g, f), x = h ? h.x : f.x, y = h ? h.y : f.y;
  pfx(ctx, "ks_burst", t, x, y + 10, 1.9);
  glow(ctx, x, y - 40, 200 * (0.5 + t), CORE, 0.8 * (1 - clamp(t / 0.3)));
};
const fade = (ctx, f, t, sq, g) => { const h = heroOf(g, f); pfx(ctx, "ks_out", t + 0.3, h ? h.x : f.x, h ? h.y : f.y, 2.2); };
// F 재입력 천호멸살 — 지면 기운 → 아홉 방향 여우불 → (연격은 cut) → 아홉 꼬리 응축 → 큰 폭발 + 불기둥
function finish(ctx, f, t, sq, g) {
  const o = foeOf(g, f), x = o ? o.x : f.x, y = o ? o.y : f.y, B = FN.boom;
  glow(ctx, x, y, f.r, "rgba(38,133,255,0.5)", 0.65 * clamp(t * 3) * (1 - clamp((t - B.at) / 0.6)), sq);
  if (t >= 0.3 && t < B.at) {
    const conv = t >= 2.1 ? ease((t - 2.1) / 0.3) : 0, n = 9;
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + t * (conv ? 6 : 1.2), R = 160 * (1 - conv * 0.85);
      wisp(ctx, t + i * 0.3, x + Math.cos(a) * R, y + Math.sin(a) * R * sq - 10, 0.95 + conv * 0.3, { a: clamp((t - 0.3) * 4) });
    }
  }
  if (t >= 1.8 && t < 2.4) { const h = heroOf(g, f); if (h) glow(ctx, h.x, h.y - 60 - (t - 1.8) * 80, 70, CORE, 0.7); }   // 사람 모습이 뛰어오르는 빛
  if (t < B.at) return;
  const u = t - B.at;
  glow(ctx, x, y - 50, B.r * (0.6 + u * 2.4), CORE, 1 - clamp(u / 0.3));
  pfx(ctx, "ks_burst", u, x, y + 24, B.r / 50);
  pfx(ctx, "ks_pillar", u, x, y + 10, 1.5);
  for (const s of [-1, 1]) pfx(ctx, "ks_pillar", u - 0.08, x + s * B.r * 0.5, y + 14, 1.05, { a: 0.85 });
  pfx(ctx, "ks_storm", u, x, y + 10, 2.4, { a: 1 - clamp(u / 0.5) });
}

const KINDS = { sk_ks_claw: claw, sk_ks_crescent: crescent, sk_ks_trace: trace, sk_ks_out: blinkOut, sk_ks_in: blinkIn, sk_ks_dash: trail,
  sk_ks_cut: cut, sk_ks_back: backHit, sk_ks_spark: spark, sk_ks_bolt: bolt, sk_ks_pop: pop, sk_ks_gather: gather, sk_ks_burst: burst,
  sk_ks_domain: domain, sk_ks_flare: flare, sk_ks_cross: cross, sk_ks_tail: tailSpear, sk_ks_awaken: awaken, sk_ks_wave: wave, sk_ks_fade: fade, sk_ks_finish: finish };
export const KITSUNE_CAP = Object.fromEntries(Object.keys(KINDS).map((k) => [k, k === "sk_ks_bolt" || k === "sk_ks_tail" || k === "sk_ks_cut" ? 12 : k === "sk_ks_claw" || k === "sk_ks_dash" || k === "sk_ks_pop" ? 8 : 4]));
export const KITSUNE_GROUND = new Set(["sk_ks_domain"]);

export function drawKitsuneFx(ctx, f, p, sq, g, _time, quality = 1) {
  const fn = KINDS[f.kind]; if (!fn) return false;
  DETAIL = clamp(quality, 0.15, 1);
  warmKitsune();
  ctx.save();
  try { fn(ctx, f, clamp(p) * f.life, sq, g); } finally { ctx.restore(); }
  return true;
}

/* 스킬 아이콘 — 연출 시트의 한 칸을 칸 크기에 맞춰 보인다(따로 그린 아이콘 없음) */
const ICON = { fire: ["ks_claw", 4], crescent: ["ks_slash", 3], ambush: ["ks_out", 9], wisps: ["ks_wisp", 0], detonate: ["ks_burst", 4],
  shadow: ["ks_flurry", 14], domain: ["ks_flames", 6], dash: ["ks_in", 9], cross: ["ks_cross", 6], nine: ["ks_bolt", 4], awaken: ["ks_pillar", 6], finish: ["ks_burst", 8] };
export function kitsuneIconStyle(s, size = 48) {
  const [name, i] = ICON[s] || ICON.fire, T = PFX[name], k = size / Math.max(T.w, T.h);
  const rows = Math.ceil(T.n / T.cols);
  return { width: size, height: size, backgroundColor: "rgba(10,23,63,0.85)", backgroundImage: `url(${KS_SRC}px/${name}.webp)`,
    backgroundSize: `${T.w * T.cols * k}px ${T.h * rows * k}px`, backgroundRepeat: "no-repeat", imageRendering: "pixelated", borderRadius: 4,
    backgroundPosition: `${-(i % T.cols) * T.w * k + (size - T.w * k) / 2}px ${-Math.floor(i / T.cols) * T.h * k + (size - T.h * k) / 2}px` };
}
