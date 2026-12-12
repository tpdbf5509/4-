/* ── 크리스마스 무기 6종 스킬 연출 그리기 — pixelfx(MIT) 픽셀 시트(12월 13일, 테스트 서버) ─────────────
   수치는 xmasWeaponPxData.js. 판정은 하지 않는다. 시트를 아직 못 불러왔으면 false 를 돌려주고,
   부른 쪽(xmasGearArt.js)이 예전 코드 도트 그림으로 대신 그린다. 시각은 판정 수치(xmasGearData.js)와 연출 값(f)에서 읽는다. */
import { XMAS_PX_SRC, XMAS_SET_PX_SRC, XMAS_PX_SHEETS as SH, XMAS_PX_LOOK as L } from "./xmasWeaponPxData.js";
import { XMAS_SKILLS } from "./xmasGearData.js";

const imgs = {};
function sheet(name) {
  if (typeof Image === "undefined") return null;
  let im = imgs[name];
  if (im === undefined) {
    im = imgs[name] = new Image();
    im.onerror = () => { imgs[name] = null; };
    im.src = `${name.startsWith("xs_") ? XMAS_SET_PX_SRC : XMAS_PX_SRC}${name}.webp`;
  }
  return im && im.complete && im.naturalWidth ? im : null;
}
export function warmXmasPx() { Object.keys(SH).forEach(sheet); }
const ready = (...names) => names.map(sheet).every(Boolean);

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const fit = (look, r) => Math.min(look.kMax || 9, (2 * r) / look.fit);
const once = (S, u) => Math.min(S.n - 1, Math.floor(clamp(u) * S.n));
const loop = (S, t, spin) => Math.floor(((t / spin) % 1 + 1) % 1 * S.n) % S.n;
// 한 칸을 (x, y) 에 — 칸의 (cx, cy) 가 (x, y) 에 온다. rot 돌리기 · sx 좌우(−1 뒤집기) · sy 위아래 누름
function cell(ctx, name, i, x, y, k, alpha = 1, rot = 0, sx = 1, sy = 1) {
  const S = SH[name], im = sheet(name); if (!im || alpha <= 0) return;
  const ox = (i % S.cols) * S.w, oy = Math.floor(i / S.cols) * S.h;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y); if (rot) ctx.rotate(rot); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  ctx.drawImage(im, ox, oy, S.w, S.h, -S.cx * k, -S.cy * k, S.w * k, S.h * k);
  ctx.restore();
}
// 겨눈 쪽 — 왼쪽이면 좌우를 뒤집고 각도는 그대로 둔다(그림이 거꾸로 서지 않게)
const aim = (ax, ay, sq) => { const left = ax < 0; return { sx: left ? -1 : 1, rot: Math.atan2(ay * sq, Math.abs(ax)) * (left ? -1 : 1) }; };

// 크리스마스 장식 번쩍임 — [시작, 도는 시간, 크기, 띄움] 동안만
function xmas(ctx, key, t, x, y) {
  const [t0, play, k, lift] = L.xmas[key], u = (t - t0) / play;
  if (u < 0 || u >= 1 || !sheet("xg_xmas")) return;
  cell(ctx, "xg_xmas", once(SH.xg_xmas, u), x, y - lift, k);
}

// 눈꽃 지팡이 육화개화 — 펼침(눈꽃 퍼짐) · 닫힘(안으로 감겨 번쩍)
function flower(ctx, f, t) {
  if (!ready("xg_flower", "xg_close")) return false;
  const S = XMAS_SKILLS.xmas_staff.skill, F = L.flower, C = L.close;
  if (t < F.play) cell(ctx, "xg_flower", once(SH.xg_flower, t / F.play), f.x, f.y - 10, fit(F, f.r), clamp((S.close + 0.1 - t) / 0.3));
  const b = t - (S.close - C.lead);
  if (b >= 0 && b < C.lead + C.tail) {              // 안으로 감기는 시트는 어두운 원판이 있어 빛으로만 겹친다
    ctx.globalCompositeOperation = "lighter";
    cell(ctx, "xg_close", once(SH.xg_close, b / (C.lead + C.tail)), f.x, f.y - 20, fit(C, f.r), 1, 0, 1, 0.8);
    ctx.globalCompositeOperation = "source-over";
  }
  xmas(ctx, "flowerOpen", t, f.x, f.y); xmas(ctx, "flowerClose", t, f.x, f.y);
  return true;
}
// 빙관대검 빙관 붕락 — 부채꼴 내려치기 · 얼음 왕관이 솟았다 무너진다
function crown(ctx, f, t, sq) {
  if (!ready("xg_cleave", "xg_spikes")) return false;
  const a = aim(f.ax, f.ay, sq), P = L.spikes;
  if (t < L.cleave.play) cell(ctx, "xg_cleave", once(SH.xg_cleave, t / L.cleave.play), f.ox, f.oy, L.cleave.k, 1, a.rot, a.sx);
  if (t < P.play) {
    const i = once(SH.xg_spikes, t / P.play), k = fit(P, f.cr);
    cell(ctx, "xg_spikes", i, f.x - 6, f.y, k, 1, 0, 1);
    cell(ctx, "xg_spikes", i, f.x + 6, f.y, k, 1, 0, -1);
  }
  xmas(ctx, "crown", t, f.x, f.y);
  return true;
}
// 서리달 카타나 설야 잔영 — 도착한 자리 둘레 여덟 방향으로 차례로 달빛 베기
function katana(ctx, f, t, sq) {
  if (!ready("xg_cut", "xg_cut2")) return false;
  const k = fit(L.cut, f.r * 0.6);
  for (let i = 0; i < f.n; i++) {
    const u = (t - i * f.gap) / L.cut.play; if (u < 0 || u >= 1) continue;
    const an = (i / f.n) * Math.PI * 2, d = f.r * 0.45;
    const x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * sq, a = aim(Math.cos(an), Math.sin(an), sq);
    const name = i % 2 ? "xg_cut2" : "xg_cut";
    cell(ctx, name, once(SH[name], u), x, y, k, 1, a.rot, a.sx);
  }
  xmas(ctx, "katana", t, f.x, f.y);
  return true;
}
// 설록 석궁 설록 쇄빙탄 — 날아가 박히고 delay 뒤 깨져 터진다
function bolt(ctx, f, t, sq) {
  if (!ready("xg_lance", "xg_shatter")) return false;
  const u = clamp(t / f.fl), x = f.ox + f.ax * f.along * u, y = f.oy + f.ay * f.along * u * sq - 26;
  const rot = Math.atan2(f.ay * sq, f.ax), boom = f.fl + f.delay;
  if (t < boom) cell(ctx, "xg_lance", loop(SH.xg_lance, t, L.lance.spin), x, y, L.lance.k, t < f.fl ? 1 : 0.85, rot);
  else if (t - boom < L.shatter.play) cell(ctx, "xg_shatter", once(SH.xg_shatter, (t - boom) / L.shatter.play), f.x, f.y, L.shatter.k, 1, 0, f.ax < 0 ? -1 : 1);
  xmas(ctx, "bolt", t, f.x, f.y);
  return true;
}
// 성야 마도서 성야의 결계 — 바닥 마법진(반복) · 닫힐 때 별이 쏟아진다
function ward(ctx, f, t) {
  if (!ready("xg_ward", "xg_stars")) return false;
  const a = t < f.dur ? Math.min(1, t / 0.3) : 1 - clamp((t - f.dur) / 0.3), W = L.ward, St = L.stars;
  cell(ctx, "xg_ward", loop(SH.xg_ward, t, W.spin), f.x, f.y, fit(W, f.r), a);
  const b = t - (f.dur - St.lead);
  if (b >= 0 && b < St.play) cell(ctx, "xg_stars", once(SH.xg_stars, b / St.play), f.x, f.y, fit(St, f.r), 1);
  xmas(ctx, "ward", t, f.x, f.y);
  return true;
}
// 순록뿔 장궁 극야의 사슴길 — 큰 순록이 길을 달려 나가고, 끝에서 두 마리로 갈라져 달린다(서리빛 발자국 길)
function trail(ctx, x0, y0, x1, y1, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
  ctx.globalAlpha = 0.35 * a; ctx.strokeStyle = "#78a6cc"; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.globalAlpha = 0.6 * a; ctx.strokeStyle = "#d6ebf6"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.restore();
}
function runner(ctx, x, y, bx, by, sq, k, t, alpha) {
  const a = aim(bx, by, sq);
  cell(ctx, "xg_deer", loop(SH.xg_deer, t, L.deer.spin), x, y, k, alpha, a.rot * 0.5, a.sx);
}
function deer(ctx, f, t, sq) {
  if (!ready("xg_deer")) return false;
  const go = clamp(t / f.fl) * f.len, ex = f.ox + f.ax * go, ey = f.oy + f.ay * go * sq;
  const fade = 1 - clamp((t - f.fl - f.fl2) / 0.25);
  trail(ctx, f.ox, f.oy - 6, ex, ey - 6, fade);
  if (t < f.fl) { runner(ctx, ex, ey, f.ax, f.ay, sq, L.deer.k, t, 1); return true; }
  const k2 = clamp((t - f.fl) / f.fl2) * f.len2;
  [-f.split, f.split].forEach((s) => {
    const cs = Math.cos(s), sn = Math.sin(s), bx = f.ax * cs - f.ay * sn, by = f.ay * cs + f.ax * sn;
    const x2 = ex + bx * k2, y2 = ey + by * k2 * sq;
    trail(ctx, ex, ey - 6, x2, y2 - 6, fade);
    runner(ctx, x2, y2, bx, by, sq, L.deer.k2, t, fade);
  });
  const s = t - f.fl;
  if (s < L.split.play && sheet("xg_split")) cell(ctx, "xg_split", once(SH.xg_split, s / L.split.play), ex, ey, L.split.k, 1, 0, f.ax < 0 ? -1 : 1);
  xmas(ctx, "deer", t, ex, ey);
  return true;
}
/* ── 산타 장신구 세트 ── 판정은 xmasGear.js. (x, y) 는 따라가는 사람 자리(부른 쪽이 넘긴다) */
function ice(ctx, f, t, sq, x, y, fade) {          // 빙판 — 얇은 얼음 바닥 위로 결정이 피었다 녹는다
  if (!ready("xs_ice")) return false;
  ctx.globalAlpha = 0.28 * fade; ctx.fillStyle = "#a8cce4";
  ctx.beginPath(); ctx.ellipse(x, y, f.r, f.r * sq, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  cell(ctx, "xs_ice", once(SH.xs_ice, t / f.life), x, y, fit(L.ice, f.r), 1, 0, 1, sq / 0.6);
  return true;
}
function snow(ctx, f, t, sq, x, y, fade) {         // 눈밭 — 쌓인 눈 바닥 위로 눈빛 고리 · 회복 표시
  if (!ready("xs_snow")) return false;
  ctx.globalAlpha = 0.3 * fade * clamp(t / 0.25); ctx.fillStyle = "#eef4fa";
  ctx.beginPath(); ctx.ellipse(x, y, f.r, f.r * sq, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  cell(ctx, "xs_snow", once(SH.xs_snow, t / f.life), x, y, fit(L.snow, f.r), 1, 0, 1, sq / 0.6);
  return true;
}
function giftBurst(ctx, f, t) {                    // 선물 상자 — 떨어진 뒤 폭죽(상자는 코드 그림이 그린다)
  if (!ready("xs_gift")) return false;
  const fall = f.fall || 0.7; if (t < fall) return false;
  ctx.globalCompositeOperation = "lighter";
  cell(ctx, "xs_gift", once(SH.xs_gift, (t - fall) / Math.max(0.01, f.life - fall)), f.x, f.y - L.gift.lift, fit(L.gift, f.r));
  ctx.globalCompositeOperation = "source-over";
  return true;
}
function frost(ctx, f, t, sq, x, y, fade) {
  if (!ready("xs_frost")) return false;
  cell(ctx, "xs_frost", loop(SH.xs_frost, t, L.frost.spin), x, y - L.frost.lift, L.frost.k, fade);
  return true;
}
function freeze(ctx, f, t, sq, x, y) {
  if (!ready("xs_freeze")) return false;
  const F = L.freeze, u = t / f.life, i = u < F.hold ? Math.min(5, Math.floor((u / F.hold) * 6)) : 6 + Math.min(7, Math.floor(((u - F.hold) / (1 - F.hold)) * 8));
  cell(ctx, "xs_freeze", i, x, y, F.k, F.alpha);
  return true;
}
function coatOn(ctx, f, t, sq, x, y) { if (!ready("xs_coat_on")) return false; cell(ctx, "xs_coat_on", once(SH.xs_coat_on, t / f.life), x, y, L.coatOn.k); return true; }
function coatBreak(ctx, f, t) { if (!ready("xs_coat_break")) return false; cell(ctx, "xs_coat_break", once(SH.xs_coat_break, t / f.life), f.x, f.y - L.coatBreak.lift, fit(L.coatBreak, f.r)); return true; }
function star(ctx, f, t, sq, x, y) { if (!ready("xs_star")) return false; cell(ctx, "xs_star", loop(SH.xs_star, t, L.star.spin), x, y, L.star.k, 1 - clamp(t / f.life)); return true; }
const SET = { sk_xg_ice: ice, sk_xg_snow: snow, sk_xg_frost: frost, sk_xg_freeze: freeze, sk_xg_coat_on: coatOn, sk_xg_coat_break: coatBreak, sk_xg_star_shield: star };
// 세트 연출 — (x, y) 따라가는 자리 · fade 끝 무렵 흐려짐. 선물 상자는 상자가 땅에 닿은 뒤만 그린다(앞은 코드 그림)
export function drawXmasSetPx(ctx, f, t, sq, x, y, fade = 1) {
  const fn = f.kind === "sk_xg_gift" ? giftBurst : SET[f.kind]; if (!fn) return false;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  try { return fn(ctx, f, t, sq, x, y, fade); } finally { ctx.restore(); }
}
// 두른 눈사람 외투 — 반복 시트. 못 불러왔으면 false(코드 그림으로)
export function drawXmasCoatPx(ctx, x, y, time) {
  if (!ready("xs_coat")) return false;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  cell(ctx, "xs_coat", loop(SH.xs_coat, time, L.coat.spin), x, y, L.coat.k, 0.9);
  ctx.restore();
  return true;
}

const KINDS = { sk_xg_flower: flower, sk_xg_crown: crown, sk_xg_katana: katana, sk_xg_bolt: bolt, sk_xg_ward: ward, sk_xg_deer: deer };
// t 는 시작부터 지난 초. 그렸으면 true, 시트가 없으면 false(예전 그림으로)
export function drawXmasPx(ctx, f, t, sq) {
  const fn = KINDS[f.kind]; if (!fn) return false;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  try { return fn(ctx, f, t, sq); } finally { ctx.restore(); }
}
