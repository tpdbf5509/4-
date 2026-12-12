/* 크리스마스 장비 연출(테스트 서버) — 산타 장신구 세트(빙판 · 눈밭 · 서리 · 눈사람 외투 · 대형 선물 상자) · 무기 6종 스킬.
   판정은 xmasGear.js, 수치는 xmasGearData.js. 도트 느낌이 나게 2px 칸에 맞춰 찍는다. q 는 연출 품질(알갱이 수) */
import { drawXmasPx, drawXmasSetPx, drawXmasCoatPx, warmXmasPx } from "./xmasWeaponPxArt.js";   // 무기 6종 — pixelfx 시트(못 불러오면 아래 코드 그림)
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => 1 - (1 - clamp(u)) ** 3;
const rnd = (a, b = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
const C = { ice: "#bfeaff", deep: "#6fb6e6", core: "#f4fbff", snow: "#eef6ff", red: "#d84a4a", gold: "#f2cf6a", green: "#4f9a62", star: "#fff1b0", night: "#7d74d8" };
let DETAIL = 1;
const nq = (n) => Math.max(1, Math.round(n * DETAIL));
const px = (ctx, x, y, s, col, a = 1) => { ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(Math.round(x / 2) * 2 - s / 2, Math.round(y / 2) * 2 - s / 2, s, s); };
function ell(ctx, x, y, r, sq, fill, a, stroke, lw = 2) {
  ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(x, y, r, r * sq, 0, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function flake(ctx, x, y, s, col, a, rot = 0) {     // 여섯 갈래 눈송이 도트
  for (let i = 0; i < 6; i++) {
    const an = rot + (i / 6) * TAU;
    for (let k = 1; k <= 3; k++) px(ctx, x + Math.cos(an) * s * k, y + Math.sin(an) * s * k, 2, col, a);
  }
  px(ctx, x, y, 3, C.core, a);
}
const where = (g, f) => { const h = f.follow != null && g && g.heroes ? g.heroes[f.follow] : null; return h && !(h.down > 0) ? [h.x, h.y] : [f.x, f.y]; };

export const XMAS_GROUND = ["sk_xg_ice", "sk_xg_snow", "sk_xg_ward"];
export const XMAS_CAP = { sk_xg_ice: 6, sk_xg_snow: 8, sk_xg_gift: 4, sk_xg_frost: 8, sk_xg_freeze: 6, sk_xg_flower: 6, sk_xg_crown: 6, sk_xg_katana: 8, sk_xg_sled: 8, sk_xg_bolt: 8, sk_xg_ward: 4, sk_xg_deer: 8, sk_xg_coat_break: 4, sk_xg_coat_on: 4, sk_xg_star_shield: 8 };

let warmed = false;
export function drawXmasFx(ctx, f, p, sq, g, q = 1, time = 0) {
  if (typeof f.kind !== "string" || !f.kind.startsWith("sk_xg_")) return false;
  DETAIL = q;
  if (!warmed) { warmed = true; warmXmasPx(); }
  const t = p * f.life, fade = p > 0.8 ? (1 - p) / 0.2 : 1;
  ctx.save();
  switch (f.kind) {
    case "sk_xg_ice": {                              // 빙판 — 반경 90 · 2.5초
      if (drawXmasSetPx(ctx, f, t, sq, f.x, f.y, fade)) break;
      const r = f.r * ease(Math.min(1, t / 0.2));
      ell(ctx, f.x, f.y, r, sq, "rgba(170,225,255,0.35)", fade, C.ice, 2);
      ell(ctx, f.x, f.y, r * 0.7, sq, null, 0.5 * fade, "#e8f8ff", 1);
      for (let i = 0; i < nq(14); i++) {          // 금 간 얼음 결
        const a = rnd(i, 3) * TAU, d = r * (0.2 + 0.75 * rnd(i, 7));
        px(ctx, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * sq, 2, i % 3 ? C.core : C.deep, 0.8 * fade);
      }
      for (let i = 0; i < nq(4); i++) { const a = (i / 4) * TAU + time * 0.6; flake(ctx, f.x + Math.cos(a) * r * 0.5, f.y + Math.sin(a) * r * 0.5 * sq, 2, C.core, 0.7 * fade, time); }
      break;
    }
    case "sk_xg_snow": {                             // 눈밭 — 반경 130 · 3초
      if (drawXmasSetPx(ctx, f, t, sq, f.x, f.y, fade)) break;
      const r = f.r * ease(Math.min(1, t / 0.25));
      ell(ctx, f.x, f.y, r, sq, "rgba(240,246,255,0.42)", fade, "rgba(255,255,255,0.8)", 2);
      for (let i = 0; i < nq(26); i++) {          // 쌓인 눈 알갱이
        const a = rnd(i, 1) * TAU, d = r * Math.sqrt(rnd(i, 2));
        px(ctx, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * sq, i % 4 ? 2 : 4, C.snow, 0.85 * fade);
      }
      for (let i = 0; i < nq(10); i++) {          // 내리는 눈
        const x0 = f.x + (rnd(i, 4) - 0.5) * r * 1.8, fall = ((time * 40 + rnd(i, 5) * 80) % 80);
        px(ctx, x0 + Math.sin(time * 2 + i) * 4, f.y - 80 + fall, 2, "#ffffff", 0.8 * fade);
      }
      break;
    }
    case "sk_xg_gift": {                             // 대형 선물 상자 — 떨어져 터진다
      const fall = f.fall || 0.7, land = clamp(t / fall), y = f.y - 260 * (1 - land * land);
      if (t < fall) {
        ell(ctx, f.x, f.y, f.r * (0.4 + 0.6 * land), sq, "rgba(255,120,110,0.07)", 1, "rgba(242,207,106,0.85)", 3);   // 떨어질 자리 예고
        ell(ctx, f.x, f.y, 26 * land + 10, sq, "rgba(0,0,0,0.22)", 1);
        gift(ctx, f.x, y - 34, 1.2, Math.sin(t * 9) * 0.06);
      } else if (drawXmasSetPx(ctx, f, t, sq, f.x, f.y)) {
        const u = (t - fall) / Math.max(0.01, f.life - fall);
        if (u < 0.35) gift(ctx, f.x, f.y - 30, 1.2 + u, 0, 1 - u / 0.35, true);   // 상자가 열리며 폭죽
      } else {
        const u = (t - fall) / Math.max(0.01, f.life - fall);
        ell(ctx, f.x, f.y, f.r * ease(u), sq, null, 1 - u, C.gold, 4);
        ell(ctx, f.x, f.y, f.r * 0.6 * ease(u), sq, "rgba(255,241,176,0.25)", 1 - u);
        for (let i = 0; i < nq(22); i++) {        // 리본 · 색종이
          const a = (i / 22) * TAU, d = f.r * ease(u) * (0.4 + 0.6 * rnd(i, 9));
          px(ctx, f.x + Math.cos(a) * d, f.y - 30 * (1 - u) + Math.sin(a) * d * sq, 4, [C.red, C.gold, C.green, C.snow][i % 4], 1 - u);
        }
        if (u < 0.35) gift(ctx, f.x, f.y - 30, 1.2 + u, 0, 1 - u / 0.35, true);
      }
      break;
    }
    case "sk_xg_frost": case "sk_xg_freeze": {          // 서리(둔화) · 빙결(외투가 깨질 때)
      const [x, y] = where(g, f), big = f.kind === "sk_xg_freeze";
      if (drawXmasSetPx(ctx, f, t, sq, x, y, fade)) break;
      if (big) {                                  // 얼음 기둥
        ctx.globalAlpha = 0.55 * fade; ctx.fillStyle = "rgba(190,234,255,0.6)"; ctx.strokeStyle = C.core; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x - 22, y + 4); ctx.lineTo(x - 26, y - 50); ctx.lineTo(x - 8, y - 82); ctx.lineTo(x + 12, y - 76); ctx.lineTo(x + 26, y - 44); ctx.lineTo(x + 22, y + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      for (let i = 0; i < nq(big ? 12 : 8); i++) {
        const a = rnd(i, 11) * TAU + t * 2, d = 14 + 10 * rnd(i, 12);
        flake(ctx, x + Math.cos(a) * d, y - 30 - Math.sin(a) * d * 0.8 - t * 10, 1.5, i % 2 ? C.ice : C.core, fade * 0.9, a);
      }
      ell(ctx, x, y, 20, sq, null, 0.7 * fade, C.ice, 2);
      break;
    }
    case "sk_xg_coat_on": { const [x, y] = where(g, f); if (drawXmasSetPx(ctx, f, t, sq, x, y)) break; ell(ctx, x, y - 26, 30 + 10 * p, 1, null, 1 - p, "#ffffff", 3); break; }
    case "sk_xg_coat_break": {                       // 외투가 깨진다 — 눈 조각이 바깥으로
      if (drawXmasSetPx(ctx, f, t, sq, f.x, f.y)) break;
      ell(ctx, f.x, f.y, f.r * ease(p), sq, null, 1 - p, C.ice, 4);
      for (let i = 0; i < nq(18); i++) {
        const a = (i / 18) * TAU, d = 20 + f.r * ease(p) * (0.5 + 0.5 * rnd(i, 3));
        px(ctx, f.x + Math.cos(a) * d, f.y - 26 + Math.sin(a) * d * 0.6 - 30 * p, i % 3 ? 4 : 6, i % 2 ? C.snow : C.ice, 1 - p);
      }
      break;
    }
    case "sk_xg_star_shield": { const [x, y] = where(g, f); if (drawXmasSetPx(ctx, f, t, sq, x, y)) break; ell(ctx, x, y - 28, 32, 1, "rgba(255,241,176,0.12)", 1 - p, C.star, 2); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + p * 3; px(ctx, x + Math.cos(a) * 32, y - 28 + Math.sin(a) * 32, 3, C.star, 1 - p); } break; }
    case "sk_xg_flower": if (!drawXmasPx(ctx, f, t, sq)) flower(ctx, f, t, sq, time); break;
    case "sk_xg_crown": if (!drawXmasPx(ctx, f, t, sq)) crown(ctx, f, t, sq); break;
    case "sk_xg_katana": if (!drawXmasPx(ctx, f, t, sq)) katana(ctx, f, t, sq); break;
    case "sk_xg_sled": sled(ctx, f, t, sq); break;
    case "sk_xg_bolt": if (!drawXmasPx(ctx, f, t, sq)) bolt(ctx, f, t, sq); break;
    case "sk_xg_ward": if (!drawXmasPx(ctx, f, t, sq)) ward(ctx, f, t, sq, time); break;
    case "sk_xg_deer": if (!drawXmasPx(ctx, f, t, sq)) deer(ctx, f, t, sq); break;
  }
  ctx.restore();
  ctx.save(); snowfall(ctx, f, t, p, sq, g, time); ctx.restore();   // 크리스마스 연출 공통 — 눈꽃이 흩날린다(12월 13일 사용자)
  return true;
}
// 눈꽃 흩날림 — 연출 자리 둘레를 큰 눈꽃 · 작은 눈송이 · 별빛 · 얼음 파편 · 장식 구슬로 꽉 채운다(12월 13일 사용자 「크게 · 밀도감」)
// 색은 서리빛 중심, 빨강 · 금빛 구슬은 포인트로만. 판정과 상관없다
const SNOW = { big: 10, small: 26, spark: 14, shard: 10, orb: 4, bigS: 6, smallS: 2.5 };   // 연출 하나당 알갱이 수 · 눈꽃 크기(가지 한 칸 px)
function snowfall(ctx, f, t, p, sq, g, time) {
  let [x, y] = where(g, f);
  if (f.kind === "sk_xg_deer") { x = f.ox + f.ax * f.len * 0.5; y = f.oy + f.ay * f.len * 0.5 * sq; }
  if (f.kind === "sk_xg_sled") { const u = clamp(t / f.dash); x = f.x + (f.tx - f.x) * u; y = f.y + (f.ty - f.y) * u; }
  const small = f.kind === "sk_xg_frost" || f.kind === "sk_xg_star_shield" || f.kind === "sk_xg_coat_on" || f.kind === "sk_xg_sled";
  const r = Math.min(260, Math.max(small ? 60 : 110, (f.r || f.cr || 120) * 1.1)), k = small ? 0.45 : 1;
  const a = (p < 0.12 ? p / 0.12 : 1) * (1 - clamp((p - 0.7) / 0.3));
  const spot = (i, s, sp) => {                   // 둘레를 돌며 위에서 내려앉는 자리
    const an = rnd(i, s) * TAU + time * sp * (rnd(i, s + 1) - 0.5), d = r * Math.sqrt(rnd(i, s + 2));
    const fall = ((t * 40 + rnd(i, s + 3) * 90) % 90) - 45;
    return [x + Math.cos(an) * d, y - 40 + Math.sin(an) * d * sq * 0.7 + fall];
  };
  for (let i = 0; i < nq(SNOW.shard * k); i++) {          // 얼음 파편 — 길쭉한 마름모
    const [sx, sy] = spot(i, 51, 1.2), L = 6 + 6 * rnd(i, 55);
    ctx.globalAlpha = 0.7 * a; ctx.fillStyle = i % 2 ? C.ice : C.deep;
    ctx.beginPath(); ctx.moveTo(sx, sy - L); ctx.lineTo(sx + 3, sy); ctx.lineTo(sx, sy + L * 0.5); ctx.lineTo(sx - 3, sy); ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < nq(SNOW.small * k); i++) { const [sx, sy] = spot(i, 61, 0.8); flake(ctx, sx, sy, SNOW.smallS, i % 3 ? "#ffffff" : C.ice, 0.8 * a, time * 2 + i); }
  for (let i = 0; i < nq(SNOW.big * k); i++) {             // 큰 눈꽃 — 은은한 빛 + 여섯 갈래
    const [sx, sy] = spot(i, 21, 0.5), s = SNOW.bigS * (0.8 + 0.5 * rnd(i, 25));
    bigFlake(ctx, sx, sy, s * 3.2, i % 2 ? "#ffffff" : C.ice, 0.95 * a, time * 1.2 + i);
  }
  for (let i = 0; i < nq(SNOW.spark * k); i++) {           // 별빛 반짝임 — 십자
    const [sx, sy] = spot(i, 71, 1.5), tw = 0.5 + 0.5 * Math.sin(time * 9 + i * 1.7), L = 3 + 5 * tw;
    px(ctx, sx, sy, 2, "#ffffff", a * tw); ctx.fillRect(sx - L, sy - 1, L * 2, 2); ctx.fillRect(sx - 1, sy - L, 2, L * 2);
  }
  for (let i = 0; i < nq(SNOW.orb * k); i++) {             // 장식 구슬 — 포인트
    const [sx, sy] = spot(i, 81, 0.6);
    px(ctx, sx, sy, 6, i % 2 ? C.red : C.gold, 0.9 * a); px(ctx, sx - 1, sy - 1, 2, "#ffffff", 0.9 * a);
  }
}
function bigFlake(ctx, x, y, L, col, a, rot) {   // 큰 눈꽃 — 굵은 여섯 갈래 + 가지
  ctx.globalAlpha = a * 0.35; ctx.strokeStyle = C.deep; ctx.lineWidth = 5; ctx.lineCap = "square";
  const arms = (w) => { ctx.lineWidth = w; ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const an = rot + (i / 6) * TAU, c = Math.cos(an), s = Math.sin(an);
      ctx.moveTo(x, y); ctx.lineTo(x + c * L, y + s * L);
      const bx = x + c * L * 0.55, by = y + s * L * 0.55, b = L * 0.3;
      ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(an + 0.8) * b, by + Math.sin(an + 0.8) * b);
      ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(an - 0.8) * b, by + Math.sin(an - 0.8) * b);
    } ctx.stroke(); };
  arms(5); ctx.globalAlpha = a; ctx.strokeStyle = col; arms(2);
  px(ctx, x, y, 4, C.core, a);
}
function sled(ctx, f, t, sq) {                  // 설매 — 코드로 찍은 도트 썰매. 캐릭터 발밑을 따라 미끄러지고 뒤로 눈보라
  const u = clamp(t / f.dash), x = f.x + (f.tx - f.x) * u, y = f.y + (f.ty - f.y) * u, dir = f.tx < f.x ? -1 : 1;
  const a = 1 - clamp((t - f.dash) / 0.1);
  for (let i = 0; i < nq(32); i++) {             // 뒤로 튀는 눈가루
    const k = rnd(i, 31), bx = x - dir * (30 + 70 * k), by = y + 4 - 20 * rnd(i, 32) * k;
    px(ctx, bx, by, i % 3 ? 2 : 4, i % 2 ? C.snow : C.ice, (1 - k) * a);
  }
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(dir * 2, 2); ctx.globalAlpha = a;
  const R = (c, x0, y0, w, h) => { ctx.fillStyle = c; ctx.fillRect(x0, y0, w, h); };
  R("#8a5a2e", -22, -2, 40, 2);  R("#8a5a2e", 18, -6, 2, 4); R("#8a5a2e", 20, -8, 2, 2);   // 나무 날
  R("#f2cf6a", -22, 0, 42, 1);                                                             // 금빛 날 끝
  R("#6b3d1f", -16, -5, 2, 3); R("#6b3d1f", 8, -5, 2, 3);                                   // 받침
  R("#b8323a", -20, -14, 32, 9); R("#d84a4a", -20, -14, 32, 3);                             // 빨간 몸통
  R("#b8323a", -22, -20, 4, 9); R("#d84a4a", -22, -20, 4, 2);                               // 등받이
  R("#f2cf6a", -20, -9, 32, 1); R("#f2cf6a", 10, -14, 2, 9);                                // 금 테두리
  R("#eef6ff", -18, -16, 6, 2); R("#4f9a62", -6, -17, 6, 3); R("#f2cf6a", -4, -18, 2, 1);    // 눈 · 초록 선물
  ctx.restore();
}
function gift(ctx, x, y, k, rot, a = 1, open = false) {    // 빨간 상자 · 금빛 리본(도트)
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.globalAlpha = a;
  ctx.fillStyle = "#b8323a"; ctx.fillRect(-26, -20, 52, 44);
  ctx.fillStyle = "#d84a4a"; ctx.fillRect(-28, open ? -40 : -28, 56, 12);
  ctx.fillStyle = C.gold; ctx.fillRect(-4, -20, 8, 44); ctx.fillRect(-4, open ? -40 : -28, 8, 12); ctx.fillRect(-26, 0, 52, 6);
  ctx.fillRect(-14, open ? -50 : -38, 10, 10); ctx.fillRect(4, open ? -50 : -38, 10, 10);
  ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(-24, -18, 6, 18);
  ctx.restore();
}
function flower(ctx, f, t, sq, time) {          // 육화개화 — 여섯 갈래 눈꽃이 펼쳤다 오므린다
  const open = 0.35, close = 1.0, r = f.r;
  const k = t < open ? ease(t / open) : t < close ? 1 - 0.75 * ease((t - open) / (close - open)) : 0.25 * (1 - clamp((t - close) / 0.3));
  const a0 = time * 0.8, fade = t > close ? 1 - clamp((t - close) / 0.3) : 1;
  ell(ctx, f.x, f.y, r, sq, "rgba(190,234,255,0.10)", fade, "rgba(223,244,255,0.55)", 1);
  for (let i = 0; i < 6; i++) {
    const an = a0 + (i / 6) * TAU, L = r * k;
    for (let s = 0; s < nq(9); s++) {
      const d = (s / 8) * L, w = Math.sin((s / 8) * Math.PI) * 10 * k;
      const cx = f.x + Math.cos(an) * d, cy = f.y + Math.sin(an) * d * sq;
      px(ctx, cx, cy, 4, C.core, fade);
      px(ctx, cx - Math.sin(an) * w, cy + Math.cos(an) * w * sq, 2, C.ice, fade);
      px(ctx, cx + Math.sin(an) * w, cy - Math.cos(an) * w * sq, 2, C.ice, fade);
    }
    flake(ctx, f.x + Math.cos(an) * r * k, f.y + Math.sin(an) * r * k * sq, 3, C.ice, fade, an);
  }
  if (Math.abs(t - close) < 0.15) ell(ctx, f.x, f.y, r * 0.5, sq, "rgba(255,255,255,0.5)", 1 - Math.abs(t - close) / 0.15);
}
function crown(ctx, f, t, sq) {                 // 빙관 붕락 — 부채꼴 내려치기 · 얼음 왕관
  const half = f.half, an = Math.atan2(f.ay * sq, f.ax);
  if (t < 0.3) {
    const u = t / 0.3; ctx.globalAlpha = 1 - u; ctx.fillStyle = "rgba(190,234,255,0.4)";
    ctx.beginPath(); ctx.moveTo(f.ox, f.oy); ctx.ellipse(f.ox, f.oy, f.r * ease(u), f.r * ease(u) * sq, 0, an - half, an + half); ctx.closePath(); ctx.fill();
  }
  const rise = clamp(t / 0.25), fall = clamp((t - f.delay) / 0.3), a = 1 - clamp((t - f.delay - 0.3) / 0.3);
  ell(ctx, f.x, f.y, f.cr, sq, "rgba(160,215,250,0.18)", a, C.ice, 2);
  for (let i = 0; i < 8; i++) {                   // 왕관 가시
    const g2 = (i / 8) * TAU, x = f.x + Math.cos(g2) * f.cr * 0.8, y = f.y + Math.sin(g2) * f.cr * 0.8 * sq;
    const hgt = (i % 2 ? 46 : 70) * rise * (1 - fall);
    ctx.globalAlpha = a; ctx.fillStyle = i % 2 ? C.ice : C.core; ctx.strokeStyle = C.deep; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x, y - hgt); ctx.lineTo(x + 8, y); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  if (fall > 0) for (let i = 0; i < nq(16); i++) { const g2 = rnd(i, 4) * TAU, d = f.cr * fall * rnd(i, 6); px(ctx, f.x + Math.cos(g2) * d, f.y + Math.sin(g2) * d * sq - 20 * (1 - fall), 4, C.core, a); }
}
function katana(ctx, f, t, sq) {                // 설야 잔영 — 둘레 여덟 방향 달빛 베기(시트가 없을 때)
  for (let i = 0; i < f.n; i++) {
    const u = (t - i * f.gap) / 0.25; if (u < 0 || u >= 1) continue;
    const an = (i / f.n) * TAU, a = 1 - u;
    ctx.globalAlpha = a; ctx.strokeStyle = i % 2 ? "#d7ccff" : C.ice; ctx.lineWidth = 8 * a + 2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.ellipse(f.x, f.y - 20, f.r * 0.7, f.r * 0.7 * sq, 0, an - 0.5, an + 0.5); ctx.stroke();
  }
}
function bolt(ctx, f, t, sq) {                  // 설록 쇄빙탄 — 얼음 볼트 · 뒤로 터짐
  const u = clamp(t / f.fl), x = f.ox + f.ax * f.along * u, y = f.oy + f.ay * f.along * u * sq - 26;
  if (t < f.fl + f.delay) {
    ctx.globalAlpha = 1; ctx.strokeStyle = C.ice; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x - f.ax * 40, y - f.ay * 40 * sq); ctx.lineTo(x, y); ctx.stroke();
    px(ctx, x, y, 8, C.core, 1);
    if (t >= f.fl) { const k = (t - f.fl) / f.delay; ell(ctx, x, y, 10 + 8 * k, 1, null, 0.8, C.ice, 2); for (let i = 0; i < 6; i++) px(ctx, x + (rnd(i, t * 9 | 0) - 0.5) * 30 * k, y + (rnd(i, 3) - 0.5) * 20 * k, 2, C.core, 1); }
  } else {
    const k = clamp((t - f.fl - f.delay) / Math.max(0.05, f.life - f.fl - f.delay)), ex = f.x, ey = f.y - 26;
    for (let i = 0; i < nq(18); i++) {
      const d = f.back * ease(k) * (i / 18), s = (rnd(i, 1) - 0.5) * f.bw;
      px(ctx, ex + f.ax * d - f.ay * s, ey + (f.ay * d + f.ax * s) * sq, i % 3 ? 6 : 10, i % 2 ? C.ice : C.core, 1 - k);
    }
    ell(ctx, ex, ey, 40 * ease(k) + 10, 1, null, 1 - k, C.core, 3);
  }
}
function ward(ctx, f, t, sq, time) {            // 성야의 결계 — 별빛 원 · 닫히며 터진다
  const dur = f.dur, a = t < dur ? Math.min(1, t / 0.3) : 1 - clamp((t - dur) / 0.4);
  ell(ctx, f.x, f.y, f.r, sq, "rgba(125,116,216,0.16)", a, C.star, 2);
  ell(ctx, f.x, f.y, f.r * 0.82, sq, null, 0.6 * a, "rgba(255,241,176,0.6)", 1);
  for (let i = 0; i < nq(12); i++) {
    const an = (i / 12) * TAU + time * 0.5, d = f.r * 0.9;
    px(ctx, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * sq, i % 3 ? 3 : 5, C.star, a);
    const tw = rnd(i, Math.floor(time * 4)); if (tw > 0.6) px(ctx, f.x + (rnd(i, 1) - 0.5) * f.r * 1.4, f.y - 20 - rnd(i, 2) * 60, 2, "#ffffff", a);
  }
  if (t >= dur) { const k = clamp((t - dur) / 0.4); ell(ctx, f.x, f.y, f.r * (1 - k * 0.8), sq, "rgba(255,241,176,0.4)", 1 - k, C.star, 4); }
}
function deer(ctx, f, t, sq) {                  // 극야의 사슴길 — 순록 화살 · 두 갈래
  const go = clamp(t / f.fl) * f.len, ex = f.ox + f.ax * go, ey = f.oy + f.ay * go * sq - 28;
  const a = 1 - clamp((t - f.fl - f.fl2) / 0.3);
  ctx.globalAlpha = 0.5 * a; ctx.strokeStyle = C.night; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(f.ox, f.oy - 28); ctx.lineTo(ex, ey); ctx.stroke();
  if (t < f.fl) antler(ctx, ex, ey, f.ax, f.ay, sq, 1);
  else {
    const k = clamp((t - f.fl) / f.fl2) * f.len2;
    [-f.split, f.split].forEach((s) => {
      const cs = Math.cos(s), sn = Math.sin(s), bx = f.ax * cs - f.ay * sn, by = f.ay * cs + f.ax * sn;
      const x2 = ex + bx * k, y2 = ey + by * k * sq;
      ctx.globalAlpha = 0.6 * a; ctx.strokeStyle = C.ice; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(x2, y2); ctx.stroke();
      antler(ctx, x2, y2, bx, by, sq, a);
    });
  }
}
function antler(ctx, x, y, ax, ay, sq, a) {
  px(ctx, x, y, 8, C.core, a);
  for (let i = 1; i < 6; i++) px(ctx, x - ax * i * 6, y - ay * i * 6 * sq, 4, i % 2 ? C.ice : C.night, a);
  [-1, 1].forEach((s) => { for (let i = 1; i < 4; i++) px(ctx, x - ax * i * 4 - ay * s * i * 5, y - (ay * i * 4 - ax * s * i * 5) * sq - i * 2, 3, "#e9d7b0", a); });
}
// 눈사람 외투 — 두른 사람(결투) 몸 둘레의 눈 껍질. 손님 화면은 스냅샷 h.xgv[0]
export const xmasCoatOn = (h) => !!(h && !(h.down > 0) && ((h.xg && h.xg.coat) || (Array.isArray(h.xgv) && h.xgv[0])));
export function drawXmasCoat(ctx, h, time) {
  ctx.save();
  const x = h.x, y = h.y - 30, b = Math.sin(time * 3) * 2;
  if (drawXmasCoatPx(ctx, h.x, h.y + 4, time)) {   // pixelfx 눈빛 막 + 눈사람 얼굴
    px(ctx, x - 6, y - 42 + b, 3, "#33302c", 0.9); px(ctx, x + 6, y - 42 + b, 3, "#33302c", 0.9); px(ctx, x, y - 37 + b, 3, "#e8893a", 0.9);
    ctx.restore(); return;
  }
  ell(ctx, x, y + b, 32, 1.25, "rgba(240,248,255,0.32)", 1, "#ffffff", 3);
  for (let i = 0; i < 10; i++) { const an = (i / 10) * TAU + time * 0.7; px(ctx, x + Math.cos(an) * 30, y + b + Math.sin(an) * 37, 3, i % 2 ? "#ffffff" : C.ice, 0.9); }
  px(ctx, x - 6, y - 42 + b, 3, "#33302c", 0.9); px(ctx, x + 6, y - 42 + b, 3, "#33302c", 0.9); px(ctx, x, y - 37 + b, 3, "#e8893a", 0.9);   // 눈사람 얼굴
  ctx.restore();
}
