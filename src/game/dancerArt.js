import { warmEnka, garden, flock, costume, enkaFx, enkaKinds, backdrop } from "./enkaArt.js";
/* ── 히든 직업 010 화염의 무희 · 011 설화의 무희 그림(12월 18일 — 격자 연습장에만) ─────────────
   판정은 dancerJob.js. 여기서는 그림만 그린다(피해 · 꽃 생성 없음). 좌표는 맵 좌표(rpgArt 가 카메라를 이미 옮겼다).
   - drawDancerGround: 바닥의 피안화(봉오리 · 피는 중 · 만개 · 시듦) — 몸보다 먼저
   - drawDancerOver: 나비 · 서리거울 · 얼어붙은 적 — 몸 위
   - drawDancerHero: 손의 홍연 · 허리의 월백 · 체온 기운 · 변신 후광
   - drawDancerFx: 기술 연출(sk_dc_*). 010 전용 시트(enkaArt.js) · 011 전용 시트와 pixelfx(sekkaArt.js) */
import { dancerView } from "./dancerJob.js";
import { FR_TIERS as TI, FLAME_ID, FROST_ID, FL_SKILLS, FR_SKILLS } from "./dancerData.js";
import { warmSekka, winter, mirrors, frozen, bladeTrail, blade, sekkaKinds, sekkaFx, frostGround, frostAir, frostAirborne } from "./sekkaArt.js";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const FIRE = "#FF592E",
  GOLD = "#FFD27A",
  BLADE = "#F5FCFF",
  ICE = "#99E0FF";
const SRC = "/assets/game/dancer/";
const IMG = {};
function img(n) {
  if (typeof Image === "undefined") return null;
  let im = IMG[n];
  if (!im) {
    im = IMG[n] = new Image();
    im.src = `${SRC}${n}.webp`;
  }
  return im.complete && im.naturalWidth ? im : null;
}
export function warmDancer() {
  warmEnka();
  warmSekka();
}

export function drawDancerGround(ctx, g, M, time) {
  if (M.id === "sandbox") backdrop(ctx, g, M);
  for (const h of g.heroes || []) {
    if (!h || h.map !== M.id) continue;
    const v = dancerView(h);
    if (v?.mirror) mirrors(ctx, h, v.mirror, time, true);
    if (v && v.job === FROST_ID && v.ob?.length) frostGround(ctx, v, time);   // 011 — 얼음꽃 · 설화봉인 · 만화동천 구역 · 서리 흔적
    if (!v || v.job !== FLAME_ID || !v.fl.length) continue;
    const mine = h.pi === g.mySeat;
    ctx.save();
    ctx.globalAlpha = mine ? 1 : 0.75;
    garden(ctx, v, time);
    ctx.restore();
  }
}
/* ── 몸 위 — 나비 · 서리거울 · 얼어붙은 적 ── */
export function drawDancerOver(ctx, g, M, time) {
  for (const h of g.heroes || []) {
    if (!h || h.map !== M.id) continue;
    const v = dancerView(h);
    if (!v) continue;
    if (v.bf?.length) flock(ctx, h, v, time);
    if (v.mirror) mirrors(ctx, h, v.mirror, time, false);
    if (v.job === FROST_ID && v.ob?.length) frostAir(ctx, v, time);    // 011 — 꽃잎 칼날 · 박힌 꽃잎 · 백매화 · 사슬 · 거울 · 분신 · 공중 · 설화각인
  }
  const now = g.t || 0;
  for (const o of g.mobs || []) {
    if (!o || o.map !== M.id || o.dead || !(o.dcIce > now)) continue;
    frozen(ctx, o, time);
  }
}

/* ── 몸 — back 이면 몸 뒤, 아니면 몸 앞. ww · hh · top 은 캐릭터 그림 크기(rpgArt drawHero 와 같은 좌표, 발밑이 0) ── */
// 월하빙화로 공중에 뜬 동안은 영웅 그림을 숨긴다(frostAir 가 달 아래 얼음 몸으로 그린다)
export const dancerAirborne = (h) => { const v = dancerView(h); return !!v && v.job === FROST_ID && frostAirborne(v); };
export function drawDancerHero(ctx, h, ww, hh, top, back, time, view, world) {
  const v = dancerView(h);
  if (!v) return;
  const sw = v.swing,
    su = sw ? clamp(sw.t / Math.max(0.1, sw.dur)) : 0,
    mid = top + hh * 0.5;
  if (v.job === FLAME_ID) return costume(ctx, h, v, ww, hh, top, back, time, view);
  const side = view === "side" ? -1 : 1;
  const a = sw ? -2.2 + su * 3.2 * (sw.i % 2 ? -1 : 1) + (sw.i % 2 ? 2.2 : 0) : 0;
  if (back) {
    winter(ctx, v, hh, top, time);
    if (world) bladeTrail(ctx, h, v, world, time, side * ww * 0.22, mid, a);
    return;
  }
  const kat = img("katana"),
    sh = img("sheath");
  if (!kat || !sh) return;
  const hx = side * ww * 0.18,
    hy = mid + hh * 0.1;
  ctx.save(); // 허리의 검집(뒤를 볼 때는 몸이 가린다 — 그래도 끝은 보인다)
  ctx.translate(hx, hy);
  ctx.rotate(view === "side" ? 0.25 : 0.55);
  ctx.drawImage(sh, -6, -4, 62, (62 * sh.naturalHeight) / sh.naturalWidth);
  ctx.restore();
  if (sw) {
    // 베는 동안 칼날을 뽑아 휘두른다
    ctx.save();
    ctx.translate(side * ww * 0.22, mid);
    ctx.rotate(a);
    ctx.drawImage(kat, -6, -6, 70, (70 * kat.naturalHeight) / kat.naturalWidth);
    ctx.restore();
    blade(ctx, side * ww * 0.22, mid, a, su, v.tier);
  }
}

export function drawDancerFx(ctx, f, p, sq, g) {
  if (enkaKinds.has(f.kind) && f.tone !== "ice" && f.tone !== "shatter") {
    warmEnka();
    enkaFx(ctx, f, clamp(p) * f.life, sq, g);
  } else if (sekkaKinds.has(f.kind)) {
    warmSekka();
    sekkaFx(ctx, f, clamp(p) * f.life, sq, g);
  } else return false;
  return true;
}
// 땅에 깔리는 연출 — 몸보다 먼저
export const DANCER_GROUND = [
  "sk_dc_stem",
  "sk_dc_icebloom",
  "sk_dc_rain",
  "sk_dc_cut",
  "sk_dc_wave",
  "sk_dc_dance",
  "sk_dc_execute",
  "sk_dc_mist",
  "sk_dc_iai",
  "sk_dc_blinkopen",
  "sk_dc_seal",
  "sk_dc_moonwarn",
];

/* ── 칸 아이콘 — 직접 찍은 도트 24×24(12월 19일 사용자 "스킬 아이콘 도트로", design/effects/pixelfx/dancer/icons.py). 010 10칸 · 011 11칸(개편), 칸 차례는 그 파일 EN · SK 와 같다 ── */
const ICON_W = 24;
const ICON_ORDER = (job) => ["fire", ...Object.keys(job === FLAME_ID ? FL_SKILLS : FR_SKILLS)];
export function dancerIconStyle(job, s, size = 48) {
  const order = ICON_ORDER(job), i = Math.max(0, order.indexOf(s)), k = size / ICON_W;
  return { width: size, height: size, backgroundImage: `url(${SRC}px_icons_${job === FLAME_ID ? "en" : "sk"}.webp?v=3)`, backgroundSize: `${ICON_W * order.length * k}px ${size}px`,
    backgroundPosition: `${-i * size}px 0`, backgroundRepeat: "no-repeat", imageRendering: "pixelated", borderRadius: 4 };
}
export const tierColor = (t) => (t >= 7 ? "#ffffff" : t >= 5 ? "#cfeeff" : t >= 2 ? ICE : t === 1 ? "#bfe0f0" : "#f0dcb4");
export { TI as DANCER_TIERS, FROST_ID as DANCER_FROST };
