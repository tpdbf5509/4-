/* ── 히든 직업 Kitsune 009(키츠네) 그리기(12월 7일 — 격자 연습장, 명세서 v2.0) ─────────────
   - 몸: 바탕 직업 사람 그림 그대로. 등 뒤에 요력 단계만큼 푸른 불꽃 꼬리(1 · 3 · 5 · 7 · 9).
     구미현신이면 사람 몸 위에 구미호 얼굴 덮개 · 양팔 앞발 발톱 · 아홉 꼬리가 실제로 덮인다(전체 여우로 변하지 않는다).
   - 연출: pixelfx(MIT) 시트와 같은 팔레트로 찍은 도트 시트(kitsunePxData.js). 코드는 자리 · 크기 · 회전과 은은한 빛(lighter)만 맡는다.
     청사절명의 실처럼 정밀한 선만 얇게 긋는다(명세서 15장 허용).
   - 대상 요인: 머리 위 여우 가면 문양 하나(꼬리 불꽃 수 = 단계).
   판정은 kitsuneJob.js. 그림을 못 불러오면 은은한 빛만 남는다. */
import { KS_SRC, KS_PFX as PFX, KS_TAIL as TL, KS_AWB as AB, KS_LIGHT, KS_LIGHT_ALL as LA, KS_CLAW_SY as CSY } from "./kitsunePxData.js";
import { KS_MARK as MK, KS_AWAKEN as AW } from "./kitsuneData.js";
import { kitsuneView } from "./kitsuneJob.js";
import { addSkillLight } from "./weaponmasterArt.js";   // 기술 빛 — 웨폰마스터와 같은 빛 층(땅 웅덩이 + 몸 높이 번짐)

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

/* ── 캐릭터 — 꼬리(몸 뒤) · 현신 덮개(얼굴 · 앞발) · 잔상 빛 ── drawHero 가 몸 좌표(발밑 0, 뒤집기 적용 — 옆모습은 +x 가 앞)에서 부른다
   현신 발동 1.1초: 0.12 팔에 불꽃 → 0.30 앞발 완성 → 0.45 얼굴 덮개 → 0.65 눈 점화 → 0.70~1.10 아홉 꼬리 펼침. 끝나면 0.55초 동안 꼬리부터 흩어진다 */
export function drawKitsuneHero(ctx, h, ww, hh, top, back, time, view) {
  const v = kitsuneView(h);
  if (!v) return;
  warmKitsune();
  const u = v.awCast > 0 ? AW.cast - v.awCast : v.aw > 0 ? 9 : -1;          // 발동 지난 시간(현신 중이면 큰 값)
  const end = v.awEnd > 0 ? v.awEnd / AW.end : 0;                             // 사라지는 중 1 → 0
  const arm = u >= 0 ? clamp((u - 0.12) / 0.18) : end > 0 ? clamp(end * 1.6 - 0.3) : 0;
  const face = u >= 0 ? clamp((u - 0.45) / 0.15) : end > 0 ? clamp(end * 1.4 - 0.2) : 0;
  const eyes = u >= 0.65 || (end > 0.3 && u < 0);
  const behind = view !== "back";                                             // 뒤를 볼 때는 꼬리가 몸 앞에 보인다
  if (back === behind) tails(ctx, v, hh, time, view, u, end);
  // 옆모습 캐릭터 그림은 왼쪽을 본다(오른쪽을 볼 때는 rpgArt.js 가 판 전체를 뒤집는다). 앞발 · 여우 얼굴 그림은 오른쪽을 보게 그렸으니 옆모습에서는 뒤집어 몸과 같은 쪽을 보게 한다(12월 9일 사용자)
  const mir = view === "side";
  if (mir) { ctx.save(); ctx.scale(-1, 1); }
  if (arm > 0) paws(ctx, v, ww, hh, time, view, back, arm);
  if (back) { if (mir) ctx.restore(); return; }
  if (face > 0) {
    const fr = (view === "side" ? 2 : view === "back" ? 4 : 0) + (Math.floor(time * 4) & 1);
    const k = (ww * AB.headW) / PFX.ks_awhead.w;
    glow(ctx, 0, -hh * AB.headY, hh * 0.32, DEEP, 0.35 * face);
    pfx(ctx, "ks_awhead", 0, view === "side" ? ww * 0.06 : 0, -hh * AB.headY, k * (0.8 + 0.2 * face), { op: null, a: 0.92 * face, fr, mid: false });
    if (eyes && view !== "back") glow(ctx, view === "side" ? ww * 0.2 : 0, -hh * AB.headY - 2, hh * 0.12, CORE, 0.45 + Math.sin(time * 6) * 0.12);
  }
  if (mir) ctx.restore();
  if (v.awCast > 0) glow(ctx, 0, -hh * 0.5, hh * 0.8, BLUE, 0.3 + 0.2 * clamp(u / 1.1));
  if (v.ctr && !v.ctr.ok) glow(ctx, 0, -hh * 0.55, hh * 0.5, DEEP, 0.3 + Math.sin(time * 20) * 0.1);   // 반명살 자세 — 몸을 낮춘 푸른 기운
}
// 꼬리 — 요력 단계 수(현신 9). 현신 발동 0.70~1.10초에 가운데서 바깥으로 펼쳐지고 사라질 때는 먼저 흩어진다
function tails(ctx, v, hh, time, view, u, end) {
  let n = v.tails, grow = 1;
  const aw = v.aw > 0 || v.awCast > 0;
  if (v.awCast > 0) { n = 9; grow = u < 0.7 ? 0.35 : 0.35 + ease((u - 0.7) / 0.4) * 0.65; }
  if (end > 0) grow = clamp(end * 2 - 1);
  if (grow <= 0) return;
  const side = view === "side", spread = TL.spread * (aw ? 1.15 : 1) * (v.awCast > 0 ? clamp((u - 0.7) / 0.4, 0.15, 1) : 1);
  const k = (hh * (aw ? TL.awK : TL.k) / FLAME) * grow, y0 = -hh * TL.y;
  for (let i = 0; i < n; i++) {
    const w = n === 1 ? 0 : i / (n - 1) - 0.5;      // -0.5 ~ 0.5
    const deg = side ? 62 + w * spread * 1.3 : w * spread * 2 + (w >= 0 ? TL.lean : -TL.lean) * Math.min(1, n / 3);
    const sway = Math.sin(time * 2.2 + i * 1.7) * TL.sway * (aw ? 1.6 : 1);
    wisp(ctx, time + i * 0.37, side ? hh * 0.08 : w * hh * 0.18, y0, k * (1 - Math.abs(w) * 0.25), { rot: (deg + sway) * Math.PI / 180, a: TL.alpha });
  }
  glow(ctx, side ? hh * 0.1 : 0, y0 - hh * 0.1, hh * (aw ? 0.55 : 0.28), DEEP, aw ? 0.45 : 0.2);
}
// 양팔 앞발 — 팔꿈치에 붙어 손보다 앞으로 발톱이 튀어나온다. 평타 · 기술 때 실제로 휘두른다(v.sw: 0 왼손 · 1 오른손 · 2 양손)
function paws(ctx, v, ww, hh, time, view, back, a) {
  const k = (hh * AB.pawK) / PFX.ks_paw.w, y = -hh * AB.armY, fr = Math.floor(time * 5) & 1;
  const sw = v.sw, swing = (side) => { if (!sw || !(sw.side === side || sw.side === 2)) return 0; const p = clamp(sw.t / Math.max(0.08, sw.dur)); return Math.sin(p * Math.PI); };
  const spin = v.spin ? time * 14 : 0;
  // [팔 쪽 0 왼 · 1 오른, x, 기본 각도, 몸 뒤인가]
  const arms = view === "side" ? [[0, -ww * 0.08, 0.5, true], [1, ww * 0.12, 0.35, false]]
    : view === "back" ? [[0, -ww * AB.armX, 1.9, false], [1, ww * AB.armX, 1.25, false]]
    : [[0, -ww * AB.armX, 1.95, false], [1, ww * AB.armX, 1.2, false]];
  for (const [side, x, rot0, far] of arms) {
    if ((view === "back" || far) !== back) continue;                         // 뒤를 볼 때는 두 앞발 모두 몸 뒤
    const s = swing(side), lr = view === "side" ? 1 : side === 0 ? -1 : 1;
    const rot = view === "side" ? rot0 - s * 1.4 : rot0 - lr * s * 1.1 + (spin ? Math.sin(spin + side * Math.PI) * 0.6 : 0);
    const reach = s * hh * 0.18;
    pfx(ctx, "ks_paw", 0, x + Math.cos(rot) * reach, y + Math.sin(rot) * reach, k * (1 + s * 0.25), { op: null, a: 0.9 * a, rot, fr });
    if (s > 0.4) glow(ctx, x + Math.cos(rot) * hh * 0.45, y + Math.sin(rot) * hh * 0.45, hh * 0.18, CORE, 0.5 * s);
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

/* ── 연출 ── f 는 fx, t 는 지난 시간(초), sq 는 세로 눌림. 판정과 같은 자리 · 방향 · 범위 값을 fx 로 받는다 */
const heroOf = (g, f) => g?.heroes?.[f.pi];
const along = (f, d, ax, ay, sq) => [f.x + ax * d, f.y + ay * d * sq];

// SPACE 청염조 — 1타 왼팔 세 줄 · 2타 오른팔 반대로 더 넓게 · 3타 양손 교차 X 여섯 줄(원형 폭발 없음). 현신은 앞발 발톱으로 크게
function claw(ctx, f, t, sq) {
  const R = f.r, x = f.x + f.ax * R * 0.5, y = f.y - 34 + f.ay * R * 0.5 * sq, o = aimOpt(f.ax, f.ay, sq, 0.55), lead = 0.04;
  const K = f.aw ? 125 / R * 1.15 : 1;                                   // 현신은 거리가 길어도 발톱 크기는 일반의 1.15배까지(칸이 너무 굵어지지 않게)
  const fade = 1 - clamp((t - 0.24) / Math.max(0.05, f.life - 0.24));
  if (f.i === 2) {
    pfx(ctx, "ks_claw", t + lead, x - f.ax * 12, y, (R / 38) * K, { ...o, mid: true, sy: CSY });
    pfx(ctx, "ks_claw", t + lead, x + f.ax * 12, y, (R / 38) * K, { ...o, mid: true, fy: true, sy: CSY });
    if (f.aw) pfx(ctx, "ks_cross", t, x, y, R / 40, { ...aimOpt(f.ax, f.ay, sq), mid: true });
    if (t > 0.15 && t < 0.3) glow(ctx, x + f.ax * 20, y, 26, CORE, 1 - (t - 0.15) / 0.15);   // 적중점 짧은 스파크
  } else pfx(ctx, "ks_claw", t + lead, x, y, (R / (f.i ? 36 : 42)) * K, { ...o, mid: true, fy: f.i === 1, sy: CSY });
  glow(ctx, x, y, R * 0.5, BLUE, 0.5 * fade * clamp(t * 12));
}
// 1 귀화참 — 한 번 휘둘러 갈래마다 초승달 칼날이 벌어지며 날아간다(앞이 날카롭고 뒤는 희미한 꼬리)
function crescent(ctx, f, t, sq) {
  const x0 = f.x, y0 = f.y - 40;
  if (t < f.pre) { glow(ctx, x0, y0, 20 + t * 300, BLUE, 0.9); pfx(ctx, "ks_wisp", t, x0, y0 + 24, 0.9); return; }
  for (const [ax, ay, len] of f.blades) {
    const fly = len / f.speed, u = clamp((t - f.pre) / fly), d = len * u, [x, y] = along({ x: x0, y: y0 }, d, ax, ay, sq);
    const fade = t - f.pre > fly ? 1 - (t - f.pre - fly) / 0.15 : 1;
    if (fade <= 0) continue;
    const k = (f.w / 110) * (f.aw ? 1.15 : 1);
    pfx(ctx, "ks_bolt", t, x - ax * 46 * k, y - ay * 46 * k * sq, 1.3 * k, { rot: dirRot(ax, ay, sq), a: 0.75 * fade });   // 희미한 꼬리
    pfx(ctx, "ks_slash", 0.1 + ((t * 9) % 1) * 0.08, x, y, 1.9 * k, { ...aimOpt(ax, ay, sq), mid: true, a: fade });
    glow(ctx, x, y, 70 * k, f.aw ? CORE : BLUE, 0.5 * fade);
    if (fade < 1) pfx(ctx, "ks_out", t - f.pre - fly + 0.1, x, y + 30, 0.9);   // 끝에서 불씨로 흩어진다
  }
}
// 2 청사절명 — 둘레 고정점 · 실이 이어지고 · 오그라들고 · 끊긴다. 현신은 반대 기울기로 다시 엮여 한 번 더(실만 얇은 선으로)
function thread(ctx, f, t, sq) {
  const n = f.n, cuts = f.cuts, last = cuts[cuts.length - 1];
  glow(ctx, f.x, f.y, 40 + 30 * clamp(t / 0.9), BLUE, 0.4, sq);
  for (let ci = 0; ci < cuts.length; ci++) {
    const c0 = ci ? cuts[ci - 1] + 0.02 : 0, at = cuts[ci], dir = ci % 2 ? -1 : 1;
    if (t < c0 || t > at + 0.25) continue;
    const link = ci ? clamp((t - c0) / 0.08) : clamp((t - f.anchor) / (f.link - f.anchor));
    const shrink = ci ? ease((t - c0) / (at - c0)) * 0.55 : t < f.link ? 0 : ease((t - f.link) / (0.8 - f.link)) * 0.35 + (t > 0.8 ? ease((t - 0.8) / (at - 0.8)) * 0.5 : 0);
    const R = f.r * (1 - Math.min(0.85, shrink)), cut = t >= at;
    const pts = [...Array(n)].map((_, i) => { const a = i / n * TAU + dir * 0.3 + (ci ? 0.2 : 0); return [f.x + Math.cos(a) * R, f.y + Math.sin(a) * R * sq]; });
    if (!cut) {
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
      for (let i = 0; i < n; i++) {
        const [x1, y1] = pts[i], [x2, y2] = pts[(i + Math.round(n * 0.42) * dir + n) % n], e = link;
        ctx.strokeStyle = `rgba(99,217,255,${0.55 + 0.35 * shrink})`; ctx.lineWidth = 1.5 + shrink * 1.5;
        ctx.beginPath(); ctx.moveTo(x1, y1 - 6); ctx.lineTo(x1 + (x2 - x1) * e, y1 - 6 + (y2 - y1) * e); ctx.stroke();
      }
      ctx.restore();
      if (t >= f.anchor) for (let i = 0; i < n; i++) wisp(ctx, t + i * 0.2, pts[i][0], pts[i][1], 0.38);   // 실 고정점
    } else {
      const u = (t - at) / 0.25;
      for (let i = 0; i < nq(n); i++) {                                     // 끊긴 실 끝이 가는 불꽃으로 흩어진다
        const [x1, y1] = pts[i], q = rnd(i, ci) * TAU;
        pfx(ctx, "ks_out", t - at + 0.2, x1 + (f.x - x1) * 0.4 + Math.cos(q) * u * 30, y1 + (f.y - y1) * 0.4, 0.55, { a: 1 - u });
      }
      glow(ctx, f.x, f.y - 20, (ci === cuts.length - 1 ? 110 : 70) * (0.6 + u), CORE, 0.9 * (1 - u));
      if (at === last) pfx(ctx, "ks_cross", t - at, f.x, f.y - 26, f.r / 90, { mid: true, rot: 0.2 });
    }
  }
}
// 3 낙월참 — 발밑 압축 → 뜬 몸(그림은 rpgArt) → 지정점 예고 → 내리꽂기 · 불꽃 먼지 → 갈래마다 앞으로 번지는 불꽃 균열. 현신은 거대 앞발이 함께 내리친다
function drop(ctx, f, t, sq) {
  if (t < f.peak) { glow(ctx, f.hx, f.hy, 40 + t * 60, BLUE, 0.6, sq); pfx(ctx, "ks_flames", t, f.hx, f.hy + 6, 0.6, { a: 0.8 }); }
  if (t >= f.peak && t < f.land) {
    glow(ctx, f.x, f.y, f.r * (0.4 + 0.6 * (t - f.peak) / (f.land - f.peak)), "rgba(99,217,255,0.5)", 0.6, sq);   // 작은 원형 예고
    if (f.aw) {                                                         // 구미호 앞발 — 위에서 내려와 0.70초에 땅에 닿는다
      const u = ease((t - f.peak) / (f.land - f.peak));
      pfx(ctx, "ks_paw", 0, f.x - 40, f.y - 260 * (1 - u) - 30, 5.2, { op: null, rot: Math.PI / 2, fr: 1, a: 0.85 });
    }
  }
  if (t < f.land) return;
  const u = t - f.land, base = Math.atan2(f.ay, f.ax);
  if (u < 0.3) glow(ctx, f.x, f.y - 30, f.r * (0.6 + u * 2), CORE, 1 - u / 0.3);
  pfx(ctx, "ks_burst", u, f.x, f.y + 16, f.r / 95);                    // 충격파 · 먼지
  pfx(ctx, "ks_flames", u, f.x, f.y + 6, f.r / 80, { a: 1 - clamp((u - 0.4) / 0.3) });
  if (f.aw && u < 0.35) pfx(ctx, "ks_paw", 0, f.x - 40, f.y - 30, 5.2, { op: null, rot: Math.PI / 2, fr: 1, a: 0.85 * (1 - u / 0.35) });
  const t0 = f.from, t1 = f.to;
  if (t < t0) return;
  const front = f.clen * clamp((t - t0) / (t1 - t0)), gone = clamp((t - t1) / 0.3), step = 46;
  for (const deg of f.cracks) {
    const a = base + deg * Math.PI / 180, cx = Math.cos(a), cy = Math.sin(a);
    for (let d = 30; d <= front; d += step) {                           // 균열은 줄 대신 앞으로 번지는 불꽃 무리
      const age = (front - d) / f.clen;
      pfx(ctx, "ks_flames", t + d * 0.01, f.x + cx * d, f.y + cy * d * sq + 6, (f.cw / 90) * (1 - age * 0.3), { a: (1 - gone) * (0.9 - age * 0.3) });
    }
    if (front < f.clen) glow(ctx, f.x + cx * front, f.y + cy * front * sq - 10, 40, CORE, 0.6);
  }
}
// 4 회천귀무 — 원 궤적 없이 발톱 할퀴기가 몸 둘레 8방향으로 번갈아 촘촘히 나간다(12월 7일 사용자, 한꺼번에 8방향 할퀴기는 뺌)
const SPIN_DIR = [0, 4, 2, 6, 1, 5, 3, 7];                               // 8방향을 건너뛰며 돈다(오른 · 왼 · 아래 · 위 …)
function spinClaw(ctx, x, y, a, R, u, sq, flip, k = 1) {
  const ax = Math.cos(a), ay = Math.sin(a), px = x + ax * R * 0.55, py = y + ay * R * 0.55 * sq;
  pfx(ctx, "ks_claw", u + 0.04, px, py, (R / 40) * k, { ...aimOpt(ax, ay, sq, 0.8), mid: true, fy: flip, sy: CSY });
  glow(ctx, px, py, R * 0.35 * k, BLUE, 0.55 * (1 - clamp(u / 0.25)));
}
function spin(ctx, f, t, sq, g) {
  const h = heroOf(g, f), x = h ? h.x : f.x, y = (h ? h.y : f.y) - 30, R = f.r;
  const step = f.gap / 3, end = f.fin + 0.1;                            // 판정 한 번 사이에 할퀴기 셋 — 그림만 촘촘하다(판정 · 피해는 표 그대로)
  for (let i = 0; i * step + f.first <= end; i++) {
    const at = f.first + i * step - 0.04, u = t - at;
    if (u < 0 || u > 0.3) continue;
    const a = SPIN_DIR[i % 8] / 8 * TAU + Math.floor(i / 8) * (TAU / 16), near = 0.8 + 0.4 * ((i * 5) % 3) / 2;
    spinClaw(ctx, x, y, a, R * near, u, sq, i % 2 === 1, i % 3 ? 0.85 : 1.05);
    if (f.aw) spinClaw(ctx, x, y, a + Math.PI, R * 0.9, u, sq, i % 2 === 0, 0.85);   // 현신 — 반대쪽도 함께
  }
  if (f.aw) for (let i = 0; i < nq(6); i++) { const a = t * 6 + i / 6 * TAU; wisp(ctx, t + i * 0.3, x + Math.cos(a) * R * 0.5, y + 30 + Math.sin(a) * R * 0.5 * sq, 0.6, { a: 0.6 * clamp((f.fin - t) * 4) }); }
  glow(ctx, x, y + 10, R * 0.6, BLUE, 0.35 * (t < f.fin ? 1 : 1 - clamp((t - f.fin) / 0.3)));
  if (t >= f.fin) { const u = t - f.fin; pfx(ctx, "ks_burst", u, x, y + 34, R / 110, { a: 0.8 }); glow(ctx, x, y, R * 0.7, CORE, 0.7 * (1 - clamp(u / 0.2))); }
}
// R 반명살 — 앞쪽 구미호 눈 · 손끝 불씨(자세 동안) / 안 맞으면 반월 참격 / 반격 순간 크게 할퀸다
function eye(ctx, f, t, sq, g) {
  const v = kitsuneView(heroOf(g, f)), h = heroOf(g, f); if (!v || !v.ctr) return;   // 손님 화면은 스냅샷 값(h.ksv)
  const C = v.ctr, ok = !!C.ok, x = h.x + f.ax * 46, y = h.y - 46 + f.ay * 20 * sq;
  pfx(ctx, "ks_eye", 0, x, y, 1.6, { op: null, fr: ok ? 1 : 0, a: ok ? 1 : 0.6 + Math.sin(t * 18) * 0.2, fx: f.ax < 0 });
  if (ok) glow(ctx, x, y, 60, CORE, 0.8 * (1 - clamp((C.t - C.okT) / 0.2)));
  else { glow(ctx, x, y, 28, BLUE, 0.45); wisp(ctx, t, h.x + f.ax * 22, h.y - 20 - (t * 40) % 20, 0.45, { a: 0.8 }); }
}
const cslash = (ctx, f, t, sq) => { const x = f.x + f.ax * f.r * 0.45, y = f.y - 30 + f.ay * f.r * 0.45 * sq; pfx(ctx, "ks_slash", t + 0.05, x, y, f.r / 50, { ...aimOpt(f.ax, f.ay, sq), mid: true }); glow(ctx, x, y, f.r * 0.5, BLUE, 0.6 * (1 - t / f.life)); };
function ccut(ctx, f, t, sq) {
  if (f.wave) { const d = 60 + t * 900; pfx(ctx, "ks_slash", 0.12, f.hx + f.ax * d, f.hy - 30 + f.ay * d * sq, 2.4, { ...aimOpt(f.ax, f.ay, sq), mid: true, a: 1 - t / f.life }); return; }   // 먼 공격자 — 제자리에서 반격 파동
  pfx(ctx, "ks_claw", t + 0.04, f.x, f.y - 36, 3.2, { mid: true, rot: f.ax < 0 ? -0.5 : 0.5 });
  pfx(ctx, "ks_cross", t, f.x, f.y - 36, 1.7, { mid: true });
  glow(ctx, f.x, f.y - 36, 80, CORE, 1 - clamp(t / 0.18));
}
const paw = (ctx, f, t) => {
  const u = ease(t / 0.16);
  pfx(ctx, "ks_paw", 0, f.x - 30, f.y - 200 * (1 - u) - 30, 4.4, { op: null, rot: Math.PI / 2, fr: 1, a: 0.9 * (1 - clamp((t - 0.3) / 0.3)) });
  if (t > 0.16) { glow(ctx, f.x, f.y - 30, 120, CORE, 1 - clamp((t - 0.16) / 0.2)); pfx(ctx, "ks_claw", t - 0.12, f.x, f.y - 30, 3.6, { mid: true, rot: Math.PI / 2 }); }
};
const blinkOut = (ctx, f, t) => pfx(ctx, "ks_out", t + 0.08, f.x, f.y, 2.0);
const blinkIn = (ctx, f, t) => pfx(ctx, "ks_in", t + 0.1, f.x, f.y, 2.0);
// SHIFT 쌍월귀환 — 1차 가는 참격선 · 귀환 굵은 참격선. 현신은 순간이동이라 길에 공간 균열(짙은 선 + 양 끝 불씨). 출발점에 작은 귀환 문양
function moon(ctx, f, t, sq, g) {
  const [ax, ay, d] = [f.x1 - f.x, (f.y1 - f.y) / sq, 0], len = Math.hypot(ax, ay) || 1, ux = ax / len, uy = ay / len;
  const mx = (f.x + f.x1) / 2, my = (f.y + f.y1) / 2 - 26, rot = dirRot(ux, uy, sq), u = clamp(t / f.move), k = len / 365;
  void d;
  if (f.aw) {
    pfx(ctx, "ks_out", t + 0.05, f.x, f.y, 1.8); pfx(ctx, "ks_in", t, f.x1, f.y1, 1.8);
    pfx(ctx, "ks_line", t, mx, my, k, { rot, sy: f.back ? 5 : 3, mid: true, op: null, a: 0.6 });   // 공간 균열(짙게)
    pfx(ctx, "ks_line", t, mx, my, k, { rot, sy: f.back ? 3.5 : 2, mid: true });
  } else {
    const hx = f.x + (f.x1 - f.x) * u, hy = f.y + (f.y1 - f.y) * u;
    pfx(ctx, "ks_line", t * 0.8, mx, my, k, { rot, sy: f.back ? 4.2 : 1.3, mid: true });
    if (u < 1) glow(ctx, hx, hy - 30, 40, CORE, 0.7);
    if (f.back) pfx(ctx, "ks_slash", t, f.x1 - ux * 40, f.y1 - 30 - uy * 40 * sq, 2.2, { ...aimOpt(ux, uy, sq), mid: true });
  }
  if (!f.back) {                                                         // 출발점 귀환 문양 — 3초(판정 쪽 토큰이 사라지면 같이 사라진다)
    const v = kitsuneView(heroOf(g, f)), on = v && v.moon > 0;
    if (on) pfx(ctx, "ks_mark", 0, f.x, f.y - 6, 0.9, { op: null, fr: 0, a: 0.45 + Math.sin(t * 6) * 0.1 });
  }
}
// 몸 뒤 배후 타격 빛 — 짧은 잔 참격
const backHit = (ctx, f, t) => { pfx(ctx, "ks_flurry", t + 0.3, f.x, f.y - 34, 1.2, { mid: true }); glow(ctx, f.x, f.y - 34, 46, CORE, 0.6 * (1 - t / f.life)); };
// 요인 폭발 — 큰 불꽃 구름 + 불기둥
const burst = (ctx, f, t) => {
  pfx(ctx, "ks_burst", t, f.x, f.y + 14, f.r / 70);
  pfx(ctx, "ks_pillar", t, f.x, f.y + 8, f.r / 140, { a: 0.9 });
  glow(ctx, f.x, f.y - 40, f.r * 0.7 * (0.6 + t * 2), CORE, 1 - clamp(t / 0.25));
};
// Z 구미현신 — 발밑 불씨가 모이고(머리 · 앞발 · 꼬리는 캐릭터 그림이 차례로 덮는다) 1.1초 작은 파동
function awaken(ctx, f, t, sq, g) {
  const h = heroOf(g, f), x = h ? h.x : f.x, y = h ? h.y : f.y, a = 1 - clamp((t - 1.1) / 0.6);
  for (let i = 0; i < nq(8); i++) { const q = i / 8 * TAU + t * 3, R = 70 * (1 - clamp(t / 0.6)) + 18; wisp(ctx, t + i * 0.3, x + Math.cos(q) * R, y + Math.sin(q) * R * sq, 0.5, { a: a * 0.9 }); }
  pfx(ctx, "ks_storm", t, x, y + 6, 1.2 + ease(t / 1.1) * 0.6, { a: a * 0.75 * clamp(t * 3) });
  glow(ctx, x, y - 40, 90 + t * 40, DEEP, 0.5 * a);
}
const wave = (ctx, f, t, sq, g) => { const h = heroOf(g, f), x = h ? h.x : f.x, y = h ? h.y : f.y; pfx(ctx, "ks_burst", t, x, y + 10, 1.2, { a: 0.8 }); glow(ctx, x, y - 40, 140 * (0.5 + t), CORE, 0.6 * (1 - clamp(t / 0.3))); };
const fade = (ctx, f, t, sq, g) => { const h = heroOf(g, f); pfx(ctx, "ks_out", t + 0.2, h ? h.x : f.x, h ? h.y : f.y, 2.0); };
// H 천호아 — 지정점 옆에서 푸른 불꽃 여우 머리가 타오르며 입을 크게 벌렸다가 대상을 덥석 문다(현신 세 번). 마지막에 입 안에서 폭발
function jaw(ctx, f, t, sq, g) {
  const R = f.r, k = (R * 2.1) / 150, born = clamp((t - 0.08) / 0.25), y = f.y - 34;
  const h = heroOf(g, f), left = h ? h.x > f.x : false, dir = left ? 1 : -1;   // 시전자 쪽에서 대상을 향해 문다
  if (t < 0.08) { glow(ctx, f.x + dir * R * 0.4, y, 30 + t * 500, BLUE, 0.8); return; }
  let open = 1;                                                          // 1 벌림 · 0 닫힘
  for (let i = 0; i < f.bites.length; i++) {
    const at = f.bites[i], from = i ? f.bites[i - 1] : at - 0.2;
    if (t >= from && t < at) open = i ? Math.sin(Math.PI * clamp((t - from) / (at - from))) : 1 - ease((t - from) / (at - from));
  }
  if (t < f.bites[0] - 0.2) open = 1;
  if (t >= f.bites.at(-1)) open = 0;
  const gone = clamp((t - f.boom - 0.1) / 0.25), A = born * (1 - gone);
  if (gone >= 1) return;
  const x = f.x + dir * R * 0.3 * open, flick = Math.floor(t * 10) % 2;   // 벌릴 때 물러났다가 물 때 앞으로 튄다
  const back = (q) => ({ x: x + dir * R * (0.55 + q * 0.5), y: y - R * (0.15 + q * 0.2) });   // 뒷머리 쪽(시전자 쪽) 자리
  for (let i = 0; i < nq(4); i++) { const p = back(i / 4); pfx(ctx, "ks_flames", t + i * 0.13, p.x, p.y + R * 0.35, R / 120, { a: 0.75 * A }); }   // 갈기 뒤로 타오르는 불
  pfx(ctx, "ks_jaw", 0, x, y, k * (0.75 + 0.25 * born), { op: null, fr: Math.round((1 - open) * 4) * 2 + flick, fx: left, a: 0.92 * A });
  pfx(ctx, "ks_jaw", 0, x, y, k * (0.78 + 0.25 * born), { fr: Math.round((1 - open) * 4) * 2 + flick, fx: left, a: 0.35 * A });   // 같은 머리를 빛으로 한 겹 더 — 불꽃 번짐
  for (let i = 0; i < nq(8); i++) { const q = (t * 1.6 + i / 8) % 1; wisp(ctx, t + i * 0.2, x + dir * R * (0.3 + q * 0.9), y - R * 0.3 - q * R * 0.6 + Math.sin(i * 7 + t * 8) * 10, 0.7 * (1 - q), { a: A * (1 - q) }); }   // 뒤로 흩날리는 불티
  glow(ctx, x, y, R * 0.9, DEEP, 0.55 * A);
  for (const at of f.bites) if (t >= at && t < at + 0.18) {             // 이빨이 박히는 순간 — 섬광 · 할퀸 자국 · 불꽃 튐
    const u = t - at;
    glow(ctx, f.x, y, R * (0.5 + u * 3), CORE, 1 - u / 0.18);
    pfx(ctx, "ks_claw", u, f.x, y, R / 70, { mid: true, rot: 1.2 });
    pfx(ctx, "ks_flames", u, f.x, f.y + 6, R / 70, { a: 1 - u / 0.18 });
  }
  if (t > f.bites.at(-1) && t < f.boom) glow(ctx, f.x, y, 30 + (t - f.bites.at(-1)) * 400, BLUE, 0.9);   // 다문 입 안 응축
  if (t >= f.boom) { const u = t - f.boom; pfx(ctx, "ks_pillar", u, f.x, f.y + 10, R / 80, { a: 1 - clamp(u / 0.4) }); pfx(ctx, "ks_storm", u, f.x, f.y + 10, R / 85, { a: 1 - clamp(u / 0.35) }); pfx(ctx, "ks_burst", u, f.x, f.y + 14, R / 100); glow(ctx, f.x, y, R * (0.7 + u * 2.5), CORE, 1 - clamp(u / 0.22)); }
  lit(f.x, f.y, 0.6 + 0.4 * (1 - open) + (t >= f.boom ? 0.6 : 0));      // 빛 세기 — 물 때 · 터질 때 밝아진다
}
// J 구문개방 — 아홉 문이 차례로 솟고(현신은 함께) 열리며 문마다 앞쪽 띠를 훑는 불꽃 파동. 제9문은 1.35배 · 여우 문양 · 구미호 파동
function gate(ctx, f, t, sq) {
  const ux = f.ax, uy = f.ay, side = Math.abs(uy) + 0.35 * Math.abs(ux), fw = Math.min(1, side);   // 진행 방향에 수직으로 선다(옆으로 가면 좁게 보인다)
  const kx = (f.w / 72) * 0.55;
  if (t < 0.6) { ctx.save(); ctx.translate(f.x + ux * f.len / 2, f.y + uy * f.len / 2 * sq); ctx.rotate(dirRot(ux, uy, sq)); ctx.scale(1, (f.w * sq) / f.len); glow(ctx, 0, 0, f.len / 2, "rgba(99,217,255,0.4)", 0.35 * (1 - t / 0.6)); ctx.restore(); }
  const end = f.life - 0.6;
  for (let i = 0; i < 9; i++) {
    const rise = f.rise + i * f.riseGap, op = f.opens[i], big = i === 8 ? 1.35 : 1;
    if (t < rise) continue;
    const up = ease((t - rise) / 0.18), d = f.at[i], gx = f.x + ux * d, gy = f.y + uy * d * sq;
    const u = clamp((t - op) / 0.2), fr = t < op ? 0 : u < 1 ? 1 + Math.floor(u * 3.99) : t - op < 0.3 ? 5 : 4;
    const fall = clamp((t - end) / 0.5);
    if (i === 8 && !f.aw && t > op - 0.25 && t < op) glow(ctx, gx, gy - 70, 60, CORE, (t - op + 0.25) / 0.25);   // 봉인이 밝아진다
    pfx(ctx, "ks_gate", 0, gx, gy, kx * big, { op: null, fr, a: (1 - fall) * clamp(up * 1.2), sx: fw, sy: up });
    if (i === 8) pfx(ctx, "ks_mark", 0, gx, gy - 88 * kx * big * up, 1.2 * big, { op: null, fr: 9, a: (1 - fall) * up });
    if (t >= op && t < op + 0.5) glow(ctx, gx, gy - 40 * kx, 50 * big * kx, CORE, 0.8 * (1 - (t - op) / 0.5));
    if (fall > 0) pfx(ctx, "ks_out", t - end, gx, gy, 1.4 * big, { a: 1 - fall });
  }
  for (let i = 0; i < f.waves.length; i++) {                             // 파동 — 앞머리가 판정과 같은 시각에 같은 자리
    const [at, scan] = f.waves[i], u = (t - at) / scan;
    if (u < 0 || u > 1.15) continue;
    const d = f.len * Math.min(1, u), [px, py] = along(f, d, ux, uy, sq), last = i === f.waves.length - 1, a = 1 - clamp((u - 1) / 0.15);
    if (last) {
      if (f.aw) pfx(ctx, "ks_fox", 0, px, py, 2.4, { fr: Math.floor(t * 6) & 1, a: 0.85 * a, fx: ux < 0 });   // 구미호 형상 파동
      else pfx(ctx, "ks_mark", 0, px, py - 40, 3.2, { op: null, fr: 9, a: 0.85 * a });
      glow(ctx, px, py - 50, f.w * 0.7, CORE, 0.6 * a);
    }
    const m = nq(last ? 7 : 5);
    for (let j = 0; j < m; j++) {                                         // 띠 — 폭 전체에 불꽃 공
      const s = (j / (m - 1) - 0.5) * f.w * 0.9;
      pfx(ctx, "ks_bolt", t + j * 0.1, px - uy * s, py + ux * s * sq - 30, last ? 1.3 : 0.95, { rot: dirRot(ux, uy, sq), a: a * 0.9 });
    }
  }
}
// F 청월종언 — 주변이 어두워지고 하늘에 월식 · 떠오름 · 여섯 번 분출 · 바깥에서 안으로 역류 · 대폭발. 현신이면 뒤에 거대 구미호 정령
function ult(ctx, f, t, sq, g) {
  const h = heroOf(g, f), B = f.boom, end = f.life - 0.2, back = clamp((end - t) / 0.6);
  const dark = Math.min(clamp(t / 0.5), back);
  ctx.save(); ctx.globalAlpha = 0.45 * dark;                             // 어둡게(시전자 둘레 넓게 — 다른 사람 화면 UI 는 가리지 않는다)
  const gr = ctx.createRadialGradient(f.x, f.y, f.r * 0.6, f.x, f.y, f.r * 3); gr.addColorStop(0, "rgba(10,23,63,0.6)"); gr.addColorStop(1, "rgba(10,23,63,1)");
  ctx.fillStyle = gr; ctx.fillRect(f.x - f.r * 3, f.y - f.r * 3, f.r * 6, f.r * 6); ctx.restore();
  pfx(ctx, "ks_eclipse", t, f.x, f.y - 300, 2.0, { op: null, a: dark * 0.95 });   // 하늘 쪽 월식(캐릭터 위 화면 윗부분)
  glow(ctx, f.x, f.y, f.r, "rgba(38,133,255,0.35)", 0.5 * dark, sq);      // 땅의 실제 범위
  if (f.aw && t >= f.foxAt && t < B + 0.4) pfx(ctx, "ks_fox", 0, f.x - 20, f.y - 10, 4.2, { fr: Math.floor(t * 5) & 1, a: 0.55 * clamp((t - f.foxAt) / 0.4) * (1 - clamp((t - B) / 0.4)), fx: h && h.dir < 0 });
  for (let i = 0; i < f.bursts.length; i++) {
    const at = f.bursts[i], u = t - at;
    if (u < 0 || u > 0.9) continue;
    for (let j = 0; j < nq(10); j++) {
      const r = Math.sqrt(rnd(j, i)) * f.r * 0.92, q = rnd(j, i + 9) * TAU;
      pfx(ctx, "ks_flames", u + j * 0.1, f.x + Math.cos(q) * r, f.y + Math.sin(q) * r * sq + 6, 0.95, { a: 1 - clamp((u - 0.5) / 0.4) });
    }
    if (h && u < 0.3) for (let j = 0; j < 3; j++) pfx(ctx, "ks_bolt", u, h.x - h.dir * 20, h.y - 120, 1.1, { rot: Math.PI / 2 + (j - 1) * 0.7, a: 1 - u / 0.3 });   // 꼬리에서 분출
  }
  const last = f.bursts.at(-1);
  if (t > last && t < B) {                                               // 역류 응축 — 바깥에서 안으로
    const u = ease((t - last) / (B - last)), n = nq(14);
    for (let i = 0; i < n; i++) { const q = i / n * TAU + t * 2, R = f.r * (1 - u) + 10; wisp(ctx, t + i * 0.2, f.x + Math.cos(q) * R, f.y + Math.sin(q) * R * sq, 0.8, { rot: q + Math.PI / 2 }); }
    glow(ctx, f.x, f.y - 30, 20 + u * 40, CORE, 0.9);
  }
  if (t >= B) {
    const u = t - B;
    if (u < 0.12) glow(ctx, f.x, f.y - 40, f.r * 0.8, CORE, 1);
    glow(ctx, f.x, f.y - 40, f.r * (0.6 + u * 2), BLUE, 0.8 * (1 - clamp(u / 0.4)));
    pfx(ctx, "ks_burst", u, f.x, f.y + 24, f.r / 70);
    pfx(ctx, "ks_pillar", u, f.x, f.y + 10, f.r / 170);
    for (let i = 0; i < 6; i++) { const q = i / 6 * TAU; pfx(ctx, "ks_pillar", u - 0.05, f.x + Math.cos(q) * f.r * 0.55, f.y + Math.sin(q) * f.r * 0.55 * sq + 10, 0.9, { a: 0.85 }); }
  }
}

const KINDS = { sk_ks_claw: claw, sk_ks_crescent: crescent, sk_ks_thread: thread, sk_ks_drop: drop, sk_ks_spin: spin, sk_ks_eye: eye, sk_ks_cslash: cslash,
  sk_ks_ccut: ccut, sk_ks_paw: paw, sk_ks_out: blinkOut, sk_ks_in: blinkIn, sk_ks_moon: moon, sk_ks_back: backHit, sk_ks_burst: burst,
  sk_ks_awaken: awaken, sk_ks_wave: wave, sk_ks_fade: fade, sk_ks_jaw: jaw, sk_ks_gate: gate, sk_ks_ult: ult };
export const KITSUNE_CAP = Object.fromEntries(Object.keys(KINDS).map((k) => [k, k === "sk_ks_back" || k === "sk_ks_burst" ? 8 : k === "sk_ks_claw" || k === "sk_ks_crescent" ? 6 : 3]));
export const KITSUNE_GROUND = new Set(["sk_ks_thread"]);

export function drawKitsuneFx(ctx, f, p, sq, g, _time, quality = 1) {
  const fn = KINDS[f.kind]; if (!fn) return false;
  DETAIL = clamp(quality, 0.15, 1);
  warmKitsune();
  const h = heroOf(g, f), t = clamp(p) * f.life;
  SPOT = KS_LIGHT[f.kind]?.hero && h ? { x: h.x, y: h.y, k: 1 } : { x: f.x, y: f.y, k: 1 };
  ctx.save();
  try { fn(ctx, f, t, sq, g); } finally { ctx.restore(); }
  const L = KS_LIGHT[f.kind];                                           // 기술 빛 — 그림만, 판정과 상관없다
  if (L && Number.isFinite(SPOT.x) && Number.isFinite(SPOT.y)) {
    const env = clamp(t / LA.rise) * (1 - clamp((p - (1 - LA.fade)) / LA.fade)) * SPOT.k;
    if (env > 0.01) addSkillLight({ x: SPOT.x, y: SPOT.y, r: L.r, c: L.c, a: L.a * env, dim: (L.dim || 0) * env });
  }
  return true;
}
let SPOT = { x: 0, y: 0, k: 1 };
const lit = (x, y, k = 1) => { SPOT = { x, y, k }; };   // 움직이는 연출이 지금 빛 자리와 세기를 알린다(y 는 땅 높이)

/* 스킬 아이콘 — 연출 시트의 한 칸을 칸 크기에 맞춰 보인다(따로 그린 아이콘 없음) */
const ICON = { fire: ["ks_claw", 4], crescent: ["ks_slash", 3], thread: ["ks_eye", 1], drop: ["ks_paw", 0], spin: ["ks_spin", 6], counter: ["ks_eye", 0],
  moon: ["ks_line", 4], awaken: ["ks_awhead", 0], jaw: ["ks_jaw", 0], gate: ["ks_gate", 5], ult: ["ks_eclipse", 0] };
export function kitsuneIconStyle(s, size = 48) {
  const [name, i] = ICON[s] || ICON.fire, T = PFX[name], k = size / Math.max(T.w, T.h);
  const rows = Math.ceil(T.n / T.cols);
  return { width: size, height: size, backgroundColor: "rgba(10,23,63,0.85)", backgroundImage: `url(${KS_SRC}px/${name}.webp)`,
    backgroundSize: `${T.w * T.cols * k}px ${T.h * rows * k}px`, backgroundRepeat: "no-repeat", imageRendering: "pixelated", borderRadius: 4,
    backgroundPosition: `${-(i % T.cols) * T.w * k + (size - T.w * k) / 2}px ${-Math.floor(i / T.cols) * T.h * k + (size - T.h * k) / 2}px` };
}
