/* ── 크리스마스 무기 6종 스킬 연출 그리기 — pixelfx(MIT) 픽셀 시트(12월 13일, 테스트 서버) ─────────────
   수치는 xmasWeaponPxData.js. 판정은 하지 않는다. 시트를 아직 못 불러왔으면 false 를 돌려주고,
   부른 쪽(xmasGearArt.js)이 예전 코드 도트 그림으로 대신 그린다. 시각은 판정 수치(xmasGearData.js)와 연출 값(f)에서 읽는다. */
import { XMAS_PX_SRC, XMAS_PX_SHEETS as SH, XMAS_PX_LOOK as L } from "./xmasWeaponPxData.js";
import { XMAS_SKILLS } from "./xmasGearData.js";

const imgs = {};
function sheet(name) {
  if (typeof Image === "undefined") return null;
  let im = imgs[name];
  if (im === undefined) {
    im = imgs[name] = new Image();
    im.onerror = () => { imgs[name] = null; };
    im.src = `${XMAS_PX_SRC}${name}.webp`;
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
  return true;
}
// 서리달 카타나 잔월귀섬 — 돌진 길에 달빛 베기(되돌아올 때는 라벤더)
function katana(ctx, f, t, sq) {
  const name = f.back ? "xg_cut2" : "xg_cut";
  if (!ready(name) || t >= L.cut.play) return ready(name);
  const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy / sq) || 1, a = aim(dx / d, dy / sq / d, sq);
  cell(ctx, name, once(SH[name], t / L.cut.play), (f.x + f.tx) / 2, (f.y + f.ty) / 2, fit(L.cut, d / 2), 1, a.rot, a.sx);
  return true;
}
// 설록 석궁 설록 쇄빙탄 — 날아가 박히고 delay 뒤 깨져 터진다
function bolt(ctx, f, t, sq) {
  if (!ready("xg_lance", "xg_shatter")) return false;
  const u = clamp(t / f.fl), x = f.ox + f.ax * f.along * u, y = f.oy + f.ay * f.along * u * sq - 26;
  const rot = Math.atan2(f.ay * sq, f.ax), boom = f.fl + f.delay;
  if (t < boom) cell(ctx, "xg_lance", loop(SH.xg_lance, t, L.lance.spin), x, y, L.lance.k, t < f.fl ? 1 : 0.85, rot);
  else if (t - boom < L.shatter.play) cell(ctx, "xg_shatter", once(SH.xg_shatter, (t - boom) / L.shatter.play), f.x, f.y, L.shatter.k, 1, 0, f.ax < 0 ? -1 : 1);
  return true;
}
// 성야 마도서 성야의 결계 — 바닥 마법진(반복) · 닫힐 때 별이 쏟아진다
function ward(ctx, f, t) {
  if (!ready("xg_ward", "xg_stars")) return false;
  const a = t < f.dur ? Math.min(1, t / 0.3) : 1 - clamp((t - f.dur) / 0.3), W = L.ward, St = L.stars;
  cell(ctx, "xg_ward", loop(SH.xg_ward, t, W.spin), f.x, f.y, fit(W, f.r), a);
  const b = t - (f.dur - St.lead);
  if (b >= 0 && b < St.play) cell(ctx, "xg_stars", once(SH.xg_stars, b / St.play), f.x, f.y, fit(St, f.r), 1);
  return true;
}
// 순록뿔 장궁 극야의 사슴길 — 관통 화살 · 끝에서 두 갈래
function deer(ctx, f, t, sq) {
  if (!ready("xg_arrow", "xg_split")) return false;
  const go = clamp(t / f.fl) * f.len, ex = f.ox + f.ax * go, ey = f.oy + f.ay * go * sq - 28;
  const A = L.arrow, fade = 1 - clamp((t - f.fl - f.fl2) / 0.2);
  if (t < f.fl) { cell(ctx, "xg_arrow", loop(SH.xg_arrow, t, A.spin), ex, ey, A.k, 1, Math.atan2(f.ay * sq, f.ax)); return true; }
  const k2 = clamp((t - f.fl) / f.fl2) * f.len2;
  [-f.split, f.split].forEach((s) => {
    const cs = Math.cos(s), sn = Math.sin(s), bx = f.ax * cs - f.ay * sn, by = f.ay * cs + f.ax * sn;
    cell(ctx, "xg_arrow", loop(SH.xg_arrow, t, A.spin), ex + bx * k2, ey + by * k2 * sq, A.k, fade, Math.atan2(by * sq, bx));
  });
  const s = t - f.fl;
  if (s < L.split.play) cell(ctx, "xg_split", once(SH.xg_split, s / L.split.play), ex, ey + 28, L.split.k, 1, 0, f.ax < 0 ? -1 : 1);
  return true;
}
const KINDS = { sk_xg_flower: flower, sk_xg_crown: crown, sk_xg_katana: katana, sk_xg_bolt: bolt, sk_xg_ward: ward, sk_xg_deer: deer };
// t 는 시작부터 지난 초. 그렸으면 true, 시트가 없으면 false(예전 그림으로)
export function drawXmasPx(ctx, f, t, sq) {
  const fn = KINDS[f.kind]; if (!fn) return false;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  try { return fn(ctx, f, t, sq); } finally { ctx.restore(); }
}
