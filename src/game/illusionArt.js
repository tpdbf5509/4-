/* ── 히든 직업 Illusionist 005(마술사) 그리기(11월 17일) ─────────────
   판정은 하지 않는다. 시각 · 크기는 연출에 실려 온 판정 수치(illusionData.js 에서 나온 값)로 맞춘다 — 보이는 범위와 실제 판정이 같다.
   연출 본체는 illusionShowArt.js(12월 23일 「거울 무대」). 이 파일은 도트 시트(hidden-jobs/illusionist/px/*.webp) 한 칸 그리기 · 시전자 따라가기 · 아이콘을 맡는다.
   연출 종류: sk_il_card · hit(절단 카드) · ready · spend(트릭) · shuffle(폭렬 셔플) · slash · cut(덱 슬래시) · prison(카드 프리즌)
              · blink(카드 블링크) · fist(팬텀 피스트) · mirror(미러 하우스) · ghost(잔상) · final(최후의 셔플) · rain(트릭 레인, 연습장) */
import { illusionView } from "./illusionJob.js";
import { ILLUSION_PX_SRC, ILLUSION_PX as SH } from "./illusionPxData.js";
import { drawIllusionShow } from "./illusionShowArt.js";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const K = 2;
const ROW = { white: 0, blue: 1, mirror: 2 };

const imgs = {};
function sheet(name) {
  if (typeof Image === "undefined") return null;
  let im = imgs[name];
  if (im === undefined) { im = imgs[name] = new Image(); im.onerror = () => { imgs[name] = null; }; im.src = `${ILLUSION_PX_SRC}${name}.webp`; }
  return im && im.complete && im.naturalWidth ? im : null;
}
let warmed = 0;
export function warmIllusion() { if (warmed) return; warmed = 1; for (const k of ["il_bits", "il_fist", "il_mirror", "il_big", "il_ghost"]) sheet(k); }

// 한 칸 — i 칸 · row 색 줄 · k 정수 배 · flip 좌우 뒤집기 · rot 회전(라디안)
export function cell(ctx, name, i, x, y, k = K, alpha = 1, row = 0, flip = false, rot = 0) {
  const T = SH[name], im = sheet(name); if (!im || alpha <= 0) return false;
  const j = clamp(i | 0, 0, T.n - 1), kk = Math.max(1, Math.round(k));
  const sx = (j % T.cols) * T.w, sy = (Math.floor(j / T.cols) + (T.rows ? row : 0)) * T.h;
  ctx.save(); ctx.globalAlpha *= clamp(alpha); ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x), Math.round(y)); if (rot) ctx.rotate(rot); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(im, sx, sy, T.w, T.h, -T.cx * kk, -T.cy * kk, T.w * kk, T.h * kk);
  ctx.restore();
  return true;
}
// 같은 종류는 최근 몇 개만 그린다(rpgArt FX_LOD.cap)
export const ILLUSION_CAP = { sk_il_card: 10, sk_il_hit: 12, sk_il_ready: 2, sk_il_spend: 2, sk_il_shuffle: 3, sk_il_slash: 2, sk_il_cut: 6,
  sk_il_prison: 3, sk_il_blink: 2, sk_il_fist: 2, sk_il_mirror: 2, sk_il_ghost: 6, sk_il_final: 2, sk_il_rain: 2 };
const FOLLOW = new Set(["sk_il_ready", "sk_il_spend"]);
// 땅에 깔리는 연출 — 사람 · 몹 아래에 그린다(skillArt GROUND_FX)
export const ILLUSION_GROUND = new Set(["sk_il_mirror"]);

function rowOf(h) { const v = h ? illusionView(h) : null; return v ? ROW[v.tint] || 0 : 0; }

export function drawIllusionFx(ctx, f, p, sq, g, time, quality = 1) {
  if (!f.kind.startsWith("sk_il_")) return false;
  warmIllusion();
  const h = g && Number.isInteger(f.pi) ? g.heroes && g.heroes[f.pi] : null;
  if (FOLLOW.has(f.kind) && h && h.map === f.map && Number.isFinite(h.x)) f = { ...f, x: h.x, y: h.y, dir: h.dir };
  if (f.tg && g) for (const q of f.tg) {            // 트릭 레인 — 추적하는 대상의 지금 자리. 사라지면 마지막 자리에 남는다
    const o = q[0][0] === "m" ? g.mobs.find((m) => `m${m.id}` === q[0]) : g.heroes[Number(q[0].slice(1))];
    q[3] = o && !o.dead && !(o.down > 0) && o.map === f.map ? 1 : 0;
    if (q[3]) { q[1] = o.x; q[2] = o.y; }
  }
  if (f.row === undefined) { const row = rowOf(h); if (row) f = { ...f, row }; }
  ctx.save(); ctx.imageSmoothingEnabled = false;
  try { return drawIllusionShow(ctx, f, clamp(p) * f.life, sq, h && Number.isFinite(h.x) ? h : null, Number.isFinite(time) ? time : performance.now() / 1000, clamp(quality, .15, 1), !!g && f.pi === g.mySeat); } finally { ctx.restore(); }
}

/* 아이콘 한 칸(스킬 단추 · 연습장 · 설명 창) — CSS background. 한 칸 24px 을 size 픽셀로 */
export function illusionIconStyle(i, size = 48) {
  if (i === undefined) return null;                // 그림 칸이 없는 스킬(트릭 레인) — 이름 첫 글자로 보인다
  const T = SH.il_icons, k = size / T.w;
  return { width: size, height: size, backgroundImage: `url(${ILLUSION_PX_SRC}il_icons.webp)`, backgroundSize: `${T.w * T.cols * k}px ${T.h * k}px`,
    backgroundPosition: `${-i * T.w * k}px 0`, imageRendering: "pixelated", backgroundRepeat: "no-repeat" };
}
