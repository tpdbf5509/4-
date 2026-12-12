/* ── Weapon Master 008 획득 루트 — 안쪽 훈련장 수호자 장면 연출(12월 12일) ─────────────
   사용자 「대화만 나오니까 재미가 없어 — 몬스터가 직접 움직이는 연출」. 그림만 — 판정 · 저장과 상관없다.
   대사 창(WmQuestPanel.jsx)이 지금 보이는 대사를 wmqCueLine 으로 알려 주면, 그 대사에 맞춰 수호자 · 로데른 · 세 무기를 움직인다.
   내 화면에서만 그린다(루트 진행은 사람마다 다르다). 전투 판정은 그대로 무기 고르기 창이다(기획서 정한 방식).
   그림: 수호자 · 로데른은 story/places/wm-temp, 무기는 계승 무기 그림(weapons/wm_*), 먼지 · 타격 · 화살 · 기절은 pixelfx 시트
   (skill-px smash · arrow, 웨폰마스터 wm_pf_hit · wm_pf_cross, 월드보스 stun). 잔해 · 쇠창살 · 빛은 코드 그림.
   사용자 취향: 바닥 직선 균열 · 발밑 고리는 쓰지 않는다. 자리 · 크기 · 간격은 wmQuestData.js WMQ_SCENE */
import { WMQ_SCENE as S, WMQ_LINES as L, WMQ_FIGHT, WMQ_LESSON, WMQ_LESSON_PAIR } from './wmQuestData.js';
import { STORY_ART, storyArtPath } from './storyData.js';
import { SKILL_PX_SHEETS } from './skillPxData.js';
import { WM_SRC, WM_PFX } from './weaponmasterPxData.js';
import { WB_PX_SRC, WB_PX_SHEETS } from './worldBossPxData.js';

const TAU = Math.PI * 2, SQ = 0.78;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const easeO = (u) => 1 - (1 - u) ** 3;
const easeI = (u) => u * u;
const mix = (a, b, u) => a + (b - a) * u;
const mixP = (p, q, u) => [mix(p[0], q[0], u), mix(p[1], q[1], u)];
const rnd = (a, b = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;

/* ── 그림 불러오기 ── */
const imgs = {};
export function load(src) {
  if (typeof Image === 'undefined') return null;
  let im = imgs[src];
  if (im === undefined) { im = imgs[src] = new Image(); im.onerror = () => { imgs[src] = null; }; im.src = src; }
  return im && im.complete && im.naturalWidth ? im : null;
}
export const place = (id) => load(storyArtPath('places', `wm-temp/${id}`));
const SHEET = {   // 이름: [경로, 칸 규격(w · h · cols · n · 기준점), 초당 칸]
  smash: [`/assets/game/rpg/effects/skill-px/smash.webp`, { ...SKILL_PX_SHEETS.smash, cx: SKILL_PX_SHEETS.smash.px, cy: SKILL_PX_SHEETS.smash.py }, 14],
  arrow: [`/assets/game/rpg/effects/skill-px/arrow.webp`, { ...SKILL_PX_SHEETS.arrow, cx: SKILL_PX_SHEETS.arrow.px, cy: SKILL_PX_SHEETS.arrow.py }, 20],
  hit: [`${WM_SRC}px/wm_pf_hit.webp`, WM_PFX.wm_pf_hit, 30],
  cross: [`${WM_SRC}px/wm_pf_cross.webp`, WM_PFX.wm_pf_cross, 30],
  stun: [`${WB_PX_SRC}stun.webp`, { ...WB_PX_SHEETS.stun, cx: WB_PX_SHEETS.stun.px, cy: WB_PX_SHEETS.stun.py }, 12],
};
export function warmWmqScene() { place('guard'); place('rodern'); Object.values(SHEET).forEach(([src]) => load(src)); ['sword', 'bow', 'staff'].forEach((w) => load(`${WM_SRC}weapons/wm_${w}.webp`)); }
// 시트 한 칸 — t 초 지난 칸을 (x, y) 기준점에 k 배로. 한 번짜리는 끝나면 그리지 않는다
export function fx(ctx, name, t, x, y, k = 1, { rot = 0, a = 1, loop = false } = {}) {
  const [src, T, fps] = SHEET[name], im = load(src);
  if (!im || t < 0 || a <= 0) return;
  let i = Math.floor(t * fps);
  if (loop || T.loop) i %= T.n; else if (i >= T.n) return;
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.imageSmoothingEnabled = false;
  ctx.translate(x, y); if (rot) ctx.rotate(rot);
  ctx.drawImage(im, (i % T.cols) * T.w, Math.floor(i / T.cols) * T.h, T.w, T.h, -T.cx * k, -T.cy * k, T.w * k, T.h * k);
  ctx.restore();
}
export function glow(ctx, x, y, r, rgb, a) {
  if (r <= 0 || a <= 0) return;
  const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(${rgb},${clamp(a)})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
export function streak(ctx, x0, y0, x1, y1, w, rgb, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  ctx.strokeStyle = `rgba(${rgb},${clamp(a) * 0.35})`; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.strokeStyle = `rgba(255,248,230,${clamp(a)})`; ctx.lineWidth = Math.max(1, w * 0.25); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.restore();
}
// 계승 무기 한 자루 — 가운데를 (x, y) 에, 높이 H, rot 기울기
export function weapon(ctx, id, x, y, H, rot = 0, a = 1) {
  const im = load(`${WM_SRC}weapons/wm_${id}.webp`);
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(x, y); ctx.rotate(rot);
  glow(ctx, 0, 0, H * 0.45, id === 'staff' ? '220,110,90' : id === 'bow' ? '230,200,130' : '220,226,240', 0.22);
  if (im) { const w = H * im.naturalWidth / im.naturalHeight; ctx.drawImage(im, -w / 2, -H / 2, w, H); }
  else { ctx.fillStyle = '#c8ccd4'; ctx.fillRect(-2, -H / 2, 4, H); }
  ctx.restore();
}

/* ── 지금 장면(대사) ── 창이 보이는 대사를 알려 준다 */
let cue = null;            // { k, t0, fired: Set }
let shakeOut = 0;          // 다음 그리기 때 화면에 줄 흔들림
const CUE_OF = new Map();
function cueTable() {
  if (CUE_OF.size) return;
  L.ambush.forEach((l, i) => CUE_OF.set(l, `amb${i}`));
  L.reveal.forEach((l, i) => CUE_OF.set(l, `amb${L.ambush.length + i}`));
  WMQ_FIGHT.forEach((f, i) => { f.clue.forEach((l) => CUE_OF.set(l, `clue${i}`)); CUE_OF.set(f.ok, `ok${i}`); });
  L.fightDone.forEach((l) => CUE_OF.set(l, 'done'));
  // v7 은둔 노인 장면 — 대사마다 열쇠(wmQuestElder.js 가 그린다)
  L.elderFirst.forEach((l, i) => CUE_OF.set(l, i === L.elderFirst.length - 1 ? 'firstGo' : `first${i}`));   // 마지막 대사 — 노인이 오두막으로 걸어 들어간다
  L.hut.forEach((l, i) => CUE_OF.set(l, `hut${i}`));
  L.walk.forEach((ls, i) => ls.forEach((l, j) => CUE_OF.set(l, `walk${i}_${j}`)));
  Object.entries(L.device.ok).forEach(([w, l]) => CUE_OF.set(l, `seen_${w}`));
  L.tale.forEach((l, i) => CUE_OF.set(l, `tale${i}`));
  [...L.taleMark, ...L.taleNoMark].forEach((l) => CUE_OF.set(l, 'tale9'));
  L.taleEnd.forEach((l, i) => CUE_OF.set(l, `taleEnd${i}`));
  WMQ_LESSON.forEach((q, i) => { q.clue.forEach((l) => CUE_OF.set(l, `les${i}`)); q.ok.forEach((l, j) => CUE_OF.set(l, `lok${i}_${j}`)); });
  Object.entries(WMQ_LESSON_PAIR).forEach(([p, l]) => CUE_OF.set(l, `lpair_${p}`));
  CUE_OF.set(L.lessonWrong[0], 'lwr');
  L.say.forEach(([, ls], i) => CUE_OF.set(ls[0], `say${i}`));
  L.bye.forEach((l, i) => { if (l) CUE_OF.set(l, `bye${i}`); });
  L.byeSay.forEach((l) => CUE_OF.set(l, 'bye1'));
}
export const wmqCueNow = () => (cue ? { k: cue.k, t: cueT() } : null);   // 은둔 노인 장면(wmQuestElder.js)이 읽는다
export const wmqKick = (t, at, v) => kick(t, at, v);
export function wmqCue(k) { if (k) cue = { k, t0: now(), fired: new Set() }; }
export function wmqCueLine(line) { cueTable(); const k = CUE_OF.get(line); if (k) wmqCue(k); }
const cueT = () => (cue ? now() - cue.t0 : 0);
const ambN = () => (cue && cue.k.startsWith('amb') ? Number(cue.k.slice(3)) : -1);
const LAST = () => L.ambush.length + L.reveal.length - 1;   // 습격 장면 마지막 대사 — 로데른이 수호자를 밀어낸다(12월 12일 v7 에 대사가 늘어 차례를 센다)
// 장면 안 한 번만 — t 가 at 을 지나면 흔들림
function kick(t, at, v) { if (!cue || t < at || t > at + 0.4 || cue.fired.has(at)) return; cue.fired.add(at); shakeOut = Math.max(shakeOut, v); }

/* ── 카메라 · 흔들림 — rpgArt follow 가 매 프레임 부른다 ── */
export function wmqSceneCam(g, me, M, has) {
  if (!me || me.map !== M.id) return;
  if (shakeOut > 0) { g.shake = Math.max(g.shake || 0, shakeOut); shakeOut = 0; }   // 은둔 노인 장면(다른 맵)의 흔들림도 여기서
  if (M.id !== 'wm_hall') return;
  const n = ambN();
  if (cue && /^(clue|ok|done|wrong)/.test(cue.k) && cueT() < S.fightCam && has(me, 'rescued')) {   // 공동 전투 대사 — 나와 수호자 사이를 비춘다
    g.camFocus = { x: mix(me.x, S.rest[0], 0.5), y: mix(me.y, S.rest[1] - S.size * 0.5, 0.6), map: M.id, lift: 0, until: performance.now() + 250 };
    return;
  }
  if (n < 0 || has(me, 'rescued')) return;
  const u = n === LAST() ? easeO(seg(cueT(), 0.2, 1.2)) : 0;   // 마지막 대사 — 로데른이 수호자를 밀어내는 쪽으로 따라간다
  g.camFocus = { x: mix(S.cam[0], S.camEnd[0], u), y: mix(S.cam[1], S.camEnd[1], u), map: M.id, lift: 0, until: performance.now() + 250 };
}

/* ── 자세 ── x · y 발밑, lift 공중 높이, lean 기울기, sy 세로 배수, eye 눈빛, dark 꺼짐, a 보임 */
const P0 = (at) => ({ x: at[0], y: at[1], lift: 0, lean: 0, sy: 1, eye: 0.6, dark: 0, a: 1 });
// 습격 장면 — 대사 n 의 t 초 자세. 각 장면의 끝 자세가 다음 장면의 처음이다
function ambGuard(n, t) {
  if (n <= 0) return { ...P0(S.land), a: 0 };
  if (n === 1) {   // 천장에서 내려선다
    const u = easeI(seg(t, 0, 0.45)), land = seg(t, 0.45, 0.8);
    kick(t, 0.45, 0.6);
    return { ...P0(S.land), lift: (1 - u) * 900, sy: t < 0.45 ? 1.06 : 1 - 0.14 * Math.sin(land * Math.PI), eye: 0.4 + land * 0.6 };
  }
  if (n === 2) {   // 팔을 들어 바닥을 내려친다
    const up = easeO(seg(t, 0, 0.55)), hit = seg(t, 0.55, 0.68), back = seg(t, 0.68, 1.4);
    kick(t, 0.62, 0.7);
    const lean = t < 0.55 ? -0.1 * up : t < 0.68 ? mix(-0.1, 0.12, hit) : mix(0.12, 0, back);
    return { ...P0(S.land), lean, lift: t < 0.55 ? 18 * up : 0, sy: t < 0.55 ? 1 + 0.05 * up : 1 - 0.06 * (1 - back), eye: 1 };
  }
  if (n === 3) {   // 다가서며 다시 팔을 든다 → 날아든 검에 막혀 물러난다
    const walk = seg(t, 0, 0.9), raise = easeO(seg(t, 0.9, 1.35)), push = easeO(seg(t, 1.45, 2.0));
    const at = t < 1.45 ? mixP(S.land, S.near, walk) : mixP(S.near, S.back, push);
    const step = t < 0.9 ? Math.abs(Math.sin(walk * Math.PI * 3)) : 0;
    if (t < 0.9) [0.15, 0.45, 0.75].forEach((s) => kick(t, s, 0.22));
    kick(t, 1.45, 0.55);
    const lean = t < 1.45 ? -0.12 * raise : mix(-0.2, 0, push);
    return { ...P0(at), lift: step * 10 + (t < 1.45 ? 16 * raise : 0), lean, sy: 1 + 0.04 * raise * (t < 1.45 ? 1 : 0), eye: 1 };
  }
  if (n < LAST()) return { ...P0(S.back), sy: 1 + 0.012 * Math.sin(now() * 2), eye: 0.8 + 0.2 * Math.sin(now() * 3) };
  // 로데른이 팔을 붙잡고 밀어낸다 — 공동 전투 자리로
  const push = easeO(seg(t, 0.35, 1.1));
  kick(t, 0.35, 0.5);
  return { ...P0(mixP(S.back, S.rest, push)), lean: -0.12 * Math.sin(push * Math.PI), eye: 1 };
}
// 공동 전투 — 단계(0 팔 · 1 재가동 · 2 방출 · 3 쓰러짐) 기본 자세, 시간 tm 으로 숨 · 내려치기
function fightGuard(st, tm) {
  const p = P0(S.rest);
  if (st >= 3) return { ...p, lean: 0.2, sy: 0.74, eye: 0, dark: 1, lift: -6 };
  p.sy = 1 + 0.012 * Math.sin(tm * 2); p.eye = 0.7 + 0.3 * Math.sin(tm * 3);
  if (st === 0) {          // 팔을 들었다 로데른 쪽으로 내려친다(반복)
    const q = (tm % S.slamGap) / S.slamGap;
    if (q > 0.55 && q < 0.8) { const u = easeO(seg(q, 0.55, 0.8)); p.lean = -0.1 * u; p.lift = 14 * u; }
    else if (q >= 0.8) { const u = seg(q, 0.8, 0.86), b = seg(q, 0.86, 1); p.lean = q < 0.86 ? mix(-0.1, 0.1, u) : mix(0.1, 0, b); }
  } else if (st === 1) p.lean = 0.07;
  else { p.lean = 0.08; p.sy = 0.86 + 0.008 * Math.sin(tm * 2); }
  return p;
}
const mixPose = (a, b, u) => Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], b[k], u)]));
// 맞힌 순간부터 다음 단계 자세로
function okGuard(i, t, tm) {
  const a = fightGuard(i, tm), b = fightGuard(i + 1, tm);
  const u = i === 0 ? easeO(seg(t, 0.2, 0.9)) : i === 1 ? easeO(seg(t, 0.45, 1.0)) : 0;
  const p = mixPose(a, b, u);
  if (i === 0) { p.lean += 0.12 * Math.sin(seg(t, 0.15, 0.6) * Math.PI); kick(t, 0.15, 0.45); kick(t, 0.85, 0.3); }
  if (i === 1) { kick(t, 0.32, 0.35); kick(t, 0.95, 0.4); }
  if (i === 2) { const b2 = fightGuard(2, tm); kick(t, 0.38, 0.4); return { ...b2, eye: mix(1, 0.3, seg(t, 0.4, 1)) }; }
  return p;
}
function doneGuard(t, tm) {
  const a = { ...fightGuard(2, tm), eye: 0.3 }, b = fightGuard(3, tm), u = easeI(seg(t, 0.6, 1.5));
  kick(t, 0.4, 0.75); kick(t, 1.45, 0.55);
  return { ...mixPose(a, b, u), lean: mix(a.lean, b.lean, u) - 0.15 * Math.sin(seg(t, 0.4, 0.7) * Math.PI) };
}

/* ── 그리기 ── 수호자 그림 기준(512칸): 발밑 256,496 · 눈 318,100 · 가슴 톱니 300,190 · 왼어깨 사슬 150,110 · 왼주먹 110,320 */
const K = () => S.size / STORY_ART.size;
const part = (p, ix, iy) => { const k = K(); return [p.x + (ix - STORY_ART.feet[0]) * k, p.y - p.lift + (iy - STORY_ART.feet[1]) * k * p.sy]; };
function drawGuard(ctx, p) {
  if (p.a <= 0) return;
  const im = place('guard'), k = K(), size = S.size;
  const air = clamp(p.lift / 700);
  ctx.save(); ctx.globalAlpha *= p.a * (0.35 - air * 0.2);   // 그림자 — 높이 떠 있을수록 작고 옅다
  ctx.fillStyle = '#140f0a'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 2, size * (0.3 - air * 0.18), size * (0.08 - air * 0.05), 0, 0, TAU); ctx.fill(); ctx.restore();
  if (!im) return;
  ctx.save(); ctx.globalAlpha *= p.a;
  ctx.translate(p.x, p.y - p.lift); ctx.rotate(p.lean); ctx.scale(1 + (1 - p.sy) * 0.4, p.sy);
  if (p.dark > 0) ctx.filter = `brightness(${1 - 0.45 * p.dark}) saturate(${1 - 0.6 * p.dark})`;
  ctx.drawImage(im, -STORY_ART.feet[0] * k, -STORY_ART.feet[1] * k, size, size);
  ctx.restore();
  if (p.eye > 0.02) { const [ex, ey] = part(p, 318, 100); glow(ctx, ex, ey, 26 + 10 * p.eye, '255,70,50', 0.55 * p.eye); }
}
export function drawPerson(ctx, id, x, y, size = 86, a = 1) {
  const im = place(id); if (!im || a <= 0) return;
  const k = size / STORY_ART.size;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = 'rgba(20,18,12,.25)'; ctx.beginPath(); ctx.ellipse(x, y + 1, size * 0.22, size * 0.06, 0, 0, TAU); ctx.fill();
  ctx.drawImage(im, x - STORY_ART.feet[0] * k, y - STORY_ART.feet[1] * k, size, size); ctx.restore();
}
// 날아가는 돌 조각 — 시작 자리 x · y 에서 위로 튀었다 떨어진다
function chunks(ctx, x, y, t, n, seed, { up = 260, spread = 160, size = 14, col = ['#7a6f63', '#5e554b', '#8c8173'] } = {}) {
  if (t < 0 || t > 1.4) return;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const vx = (rnd(seed, i) - 0.5) * spread * 2, vy = up * (0.6 + rnd(i, seed) * 0.6), s = size * (0.5 + rnd(seed + i, 3));
    const px = x + vx * t, py = y - Math.max(0, vy * t - 520 * t * t);
    ctx.save(); ctx.globalAlpha = clamp((1.4 - t) * 2);
    ctx.fillStyle = col[i % col.length]; ctx.strokeStyle = 'rgba(20,16,12,.6)'; ctx.lineWidth = 1;
    ctx.translate(px, py); ctx.rotate(t * 6 * (rnd(i, 7) - 0.5));
    ctx.fillRect(-s / 2, -s * 0.35, s, s * 0.7); ctx.strokeRect(-s / 2, -s * 0.35, s, s * 0.7);
    ctx.restore();
  }
  ctx.restore();
}
// 먼지 구름 — pixelfx 망치 내려찍기(흙먼지). 망치 호 · 둥근 막 · 바닥 고리가 든 칸은 빼고 번쩍임(2) → 먼지(6~11)만, 바닥 고리 줄은 잘라 낸다
const DUST_FR = [2, 6, 7, 8, 9, 10, 11], DUST_FPS = 12;
export function dust(ctx, x, y, t, k = 3) {
  const [src, T] = SHEET.smash, im = load(src);
  if (!im || t < 0) return;
  const j = Math.floor(t * DUST_FPS); if (j >= DUST_FR.length) return;
  const i = DUST_FR[j], h = i === 2 ? T.h : T.cy - 4;
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalAlpha *= j === DUST_FR.length - 1 ? 0.6 : 1;
  ctx.drawImage(im, (i % T.cols) * T.w, Math.floor(i / T.cols) * T.h, T.w, h, x - T.cx * k, y - T.cy * k, T.w * k, h * k);
  ctx.restore();
}

/* 잔해 — 첫 공격이 바닥을 때려 솟구친 돌과 부서진 마루판. 나와 출구 사이를 막는다(곧은 균열 대신 흩어진 더미) */
const RUBBLE = Array.from({ length: 48 }, (_, i) => {
  const R = S.rubble, x = R.x0 + (R.x1 - R.x0) * ((i + rnd(i, 1) * 0.8) / 48);
  return { x, y: R.y + 16 * Math.sin(x * 0.011) + (rnd(i, 2) - 0.5) * 44, s: 20 + rnd(i, 3) * 38, plank: rnd(i, 4) < 0.35, rot: (rnd(i, 5) - 0.5) * 1.2, ember: rnd(i, 6) < 0.25 };
}).sort((a, b) => a.y - b.y);
const RC = (S.rubble.x0 + S.rubble.x1) / 2;
function drawRubble(ctx, rise, ember, steam, tm) {
  if (rise <= 0) return;
  for (const r of RUBBLE) {
    const d = Math.abs(r.x - RC) / ((S.rubble.x1 - S.rubble.x0) / 2), u = seg(rise, d * 0.5, d * 0.5 + 0.35);
    if (u <= 0) continue;
    const pop = u < 1 ? easeO(u) * (1 + 0.25 * Math.sin(u * Math.PI)) : 1, h = r.s * pop;
    ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.rot);
    ctx.fillStyle = 'rgba(16,12,8,.35)'; ctx.beginPath(); ctx.ellipse(0, 2, r.s * 0.7, r.s * 0.2, 0, 0, TAU); ctx.fill();
    if (r.plank) { ctx.fillStyle = '#6b4a30'; ctx.fillRect(-r.s * 0.18, -h * 1.5, r.s * 0.36, h * 1.5); ctx.fillStyle = '#8a6440'; ctx.fillRect(-r.s * 0.18, -h * 1.5, r.s * 0.12, h * 1.5); ctx.strokeStyle = 'rgba(20,14,8,.7)'; ctx.lineWidth = 1; ctx.strokeRect(-r.s * 0.18, -h * 1.5, r.s * 0.36, h * 1.5); }
    else {
      ctx.fillStyle = ['#6e6358', '#5b5148', '#7d7266'][Math.floor(rnd(r.x, 9) * 3)];
      ctx.beginPath(); for (let j = 0; j < 6; j++) { const a = j / 6 * TAU, rr = r.s * (0.45 + rnd(r.x, j) * 0.25); ctx.lineTo(Math.cos(a) * rr, -h * 0.5 + Math.sin(a) * rr * 0.75 * pop); } ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(20,16,12,.7)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = 'rgba(220,206,180,.18)'; ctx.fillRect(-r.s * 0.3, -h * 0.5 - r.s * 0.35 * pop, r.s * 0.4, 3);
    }
    ctx.restore();
    if (r.ember && ember > 0) {   // 위험 문양 — 잔해 틈의 붉은 불씨
      const fl = 0.7 + 0.3 * Math.sin(tm * 7 + r.x);
      glow(ctx, r.x, r.y - 6, r.s * 1.6, '235,80,45', 0.5 * ember * fl);
      ctx.save(); ctx.fillStyle = `rgba(255,150,90,${0.8 * ember})`;
      for (let j = 0; j < 3; j++) { const q = (tm * 0.8 + rnd(r.x, j)) % 1; ctx.globalAlpha = ember * (1 - q); ctx.fillRect(r.x + (rnd(j, r.x) - 0.5) * r.s, r.y - 8 - q * 60, 3, 3); }
      ctx.restore();
    }
    if (r.ember && steam > 0) {   // 지팡이로 잠재운 뒤 김이 오른다
      ctx.save(); ctx.fillStyle = 'rgba(220,226,236,1)';
      for (let j = 0; j < 4; j++) { const q = (steam * 1.4 + j * 0.25) % 1; ctx.globalAlpha = 0.35 * (1 - q) * clamp(2 - steam); ctx.beginPath(); ctx.arc(r.x + Math.sin(q * 5 + j) * 8, r.y - 10 - q * 70, 5 + q * 10, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
  }
}
// 뒤쪽 문 — 쇠창살이 내려온다(drop 0 위 · 1 닫힘). at 을 주면 그 자리(배웅 장면)
export function drawDoor(ctx, drop, at = S.door) {
  if (drop <= 0) return;
  const [x, y] = at, W = 460, H = 150, oy = (1 - drop) * -200;
  ctx.save(); ctx.globalAlpha *= clamp(drop * 1.6);
  ctx.fillStyle = 'rgba(16,12,8,.3)'; ctx.fillRect(x - W / 2, y - 6, W, 10);
  ctx.fillStyle = '#3c3a38'; ctx.strokeStyle = 'rgba(10,8,6,.85)'; ctx.lineWidth = 1;
  for (let i = 0; i <= 10; i++) { const bx = x - W / 2 + (W / 10) * i; ctx.fillRect(bx - 5, y - H + oy, 10, H); ctx.strokeRect(bx - 5, y - H + oy, 10, H); ctx.fillStyle = '#55524e'; ctx.fillRect(bx - 5, y - H + oy, 3, H); ctx.fillStyle = '#3c3a38'; }
  [0.2, 0.62].forEach((q) => { ctx.fillStyle = '#4a4744'; ctx.fillRect(x - W / 2 - 8, y - H + oy + H * q, W + 16, 12); ctx.strokeRect(x - W / 2 - 8, y - H + oy + H * q, W + 16, 12); });
  ctx.fillStyle = '#8a6a3a'; ctx.fillRect(x - 16, y - H * 0.55 + oy, 32, 26); ctx.strokeRect(x - 16, y - H * 0.55 + oy, 32, 26);   // 잠금쇠
  ctx.restore();
}
const LOCK = () => [S.door[0], S.door[1] - 150 * 0.55 + 12];
// 화살 — 시트 한 칸을 날아가는 쪽으로 돌려 그린다
export function arrow(ctx, from, to, u, tm) {
  if (u <= 0 || u >= 1) return;
  const x = mix(from[0], to[0], u), y = mix(from[1], to[1], u) - Math.sin(u * Math.PI) * 40;
  fx(ctx, 'arrow', tm, x, y, 2.6, { rot: Math.atan2(to[1] - from[1], to[0] - from[0]), loop: true });
  streak(ctx, mix(from[0], to[0], Math.max(0, u - 0.18)), mix(from[1], to[1], Math.max(0, u - 0.18)), x, y, 6, '240,220,160', 0.5);
}
// 지팡이 마력 — 붉은 빛 덩이와 꼬리
export function bolt(ctx, from, to, u) {
  if (u <= 0 || u >= 1) return;
  const x = mix(from[0], to[0], u), y = mix(from[1], to[1], u) - Math.sin(u * Math.PI) * 70;
  for (let j = 1; j <= 6; j++) { const v = Math.max(0, u - j * 0.03); glow(ctx, mix(from[0], to[0], v), mix(from[1], to[1], v) - Math.sin(v * Math.PI) * 70, 22 - j * 2.5, '240,110,70', 0.35); }
  glow(ctx, x, y, 34, '255,140,90', 0.9); glow(ctx, x, y, 12, '255,240,220', 1);
}

/* ── 습격 장면 배우들 — wmqSpotsOn 이 조사 자리처럼 줄 세운다(그림만) ── */
const AIR_Y = 300;   // 날아다니는 무기 · 화살은 사람보다 앞에 그린다(내 발밑 + 이만큼에 줄 세운다)
const actor = (id, at) => ({ id, map: 'wm_hall', at, scene: 1, name: '', act: { k: 'scene' } });
const SW_REST = () => [S.back[0] - 150, S.back[1] + 110];          // 검에 막힌 뒤 검이 떠 있는 자리
const BOW_AT = [880, 1250], STAFF_AT = [1540, 1260];
function rodernAt(n, t) {
  if (n < 5) return null;
  if (n === 5) return mixP(S.rodernIn, S.rodernMid, easeO(seg(t, 0, 1.6)));
  if (n < LAST()) return S.rodernMid;
  return mixP(S.rodernMid, S.rodern, easeO(seg(t, 0.1, 0.5)));
}
export function wmqSceneActors(me, has) {
  if (!me || me.map !== 'wm_hall') return [];
  const out = [], n = ambN(), t = cueT();
  if (!has(me, 'rescued')) {
    if (n < 0) return out;
    const g = ambGuard(n, t);
    if (g.a > 0) out.push(actor('sc-guard', [g.x, g.y]));
    if (n >= 2) out.push(actor('sc-rubble', [RC, S.rubble.y]));
    if (n >= 1 && n <= 4) out.push(actor('sc-door', S.door));
    const r = rodernAt(n, t); if (r) out.push(actor('sc-rodern', r));
    out.push(actor('sc-air', [me.x, me.y + AIR_Y]));
    return out;
  }
  if (has(me, 'g3')) out.push(actor('sc-fallen', S.rest));
  if (cue && /^(ok|done|clue)/.test(cue.k) && cueT() < 7) out.push(actor('sc-air', [me.x, me.y + AIR_Y]));
  return out;
}

/* ── 배우 그리기 ── */
export function drawWmqActor(ctx, me, s, time, has) {
  const n = ambN(), t = cueT(), tm = now();
  if (s.id === 'sc-guard') return drawGuard(ctx, ambGuard(n, t));
  if (s.id === 'sc-door') { if (n === 1) kick(t, 1.0, 0.3); return drawDoor(ctx, n === 1 ? easeI(seg(t, 0.75, 1.0)) : n === 4 ? 1 - easeO(seg(t, 0.62, 1.3)) : 1); }
  if (s.id === 'sc-rubble') {
    const rise = n === 2 ? seg(t, 0.95, 1.9) : 1;
    const quench = n === 4 ? seg(t, 1.15, 1.7) : n > 4 ? 1 : 0;
    if (n === 2) kick(t, 1.0, 0.5);
    drawRubble(ctx, rise, (n === 2 ? seg(t, 1.3, 1.8) : 1) * (1 - quench), n === 4 ? clamp(t - 1.15, 0, 2) : 0, tm);
    if (n === 2) for (let i = 0; i < 5; i++) { const x = S.rubble.x0 + (S.rubble.x1 - S.rubble.x0) * (i + 0.5) / 5, d = Math.abs(x - RC) / 600; dust(ctx, x, S.rubble.y + 10, t - 0.98 - d * 0.5, 2.6); chunks(ctx, x, S.rubble.y, t - 1.0 - d * 0.5, 6, i + 3, { up: 300 }); }
    return;
  }
  if (s.id === 'sc-rodern') {
    const [x, y] = s.at;
    drawPerson(ctx, 'rodern', x, y);
    if (n === LAST() && t > 0.1 && t < 0.6) { const b = rodernAt(n, t - 0.1); streak(ctx, b[0], b[1] - 40, x, y - 40, 14, '240,220,160', 1 - seg(t, 0.45, 0.6)); }
    return;
  }
  if (s.id === 'sc-fallen') {
    const p = cue && cue.k === 'done' && t < 3 ? doneGuard(t, tm) : cue && cue.k === 'ok2' && t < 6 ? okGuard(2, t, tm) : fightGuard(3, tm);
    drawGuard(ctx, p);
    drawFightFx(ctx, me, p, t, tm);
    return;
  }
  if (s.id === 'sc-air') {
    if (!has(me, 'rescued')) drawAmbAir(ctx, n, t, tm);
    return;
  }
}
// 습격 장면 — 사람 앞에 그리는 것(내려서는 먼지 · 내려치기 · 날아든 무기)
function drawAmbAir(ctx, n, t, tm) {
  const G = ambGuard(n, t);
  if (n === 0) {   // 장치가 깨어난다 — 천장에서 먼지가 떨어지고 내려설 자리에 그림자가 짙어진다
    kick(t, 0.2, 0.2);
    ctx.save(); ctx.fillStyle = '#cbbca4';
    for (let i = 0; i < 26; i++) { const q = (t * 0.7 + rnd(i, 1)) % 1; ctx.globalAlpha = 0.6 * (1 - q) * clamp(t * 2); ctx.fillRect(S.land[0] - 180 + rnd(i, 2) * 360, S.land[1] - 620 + q * 560, 3, 3); }
    ctx.restore();
    const a = clamp(t / 1.5) * 0.35; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#140f0a'; ctx.beginPath(); ctx.ellipse(S.land[0], S.land[1], 60 + 40 * clamp(t / 1.5), 18 + 10 * clamp(t / 1.5), 0, 0, TAU); ctx.fill(); ctx.restore();
    [[700, 360], [1700, 360]].forEach(([x, y], i) => glow(ctx, x, y, 110, '240,170,90', clamp(t * 1.5 - i * 0.3) * (0.35 + 0.15 * Math.sin(tm * 4 + i))));   // 벽 훈련 순서가 빛난다
  }
  if (n === 1) { dust(ctx, S.land[0], S.land[1] + 6, t - 0.42, 3.6); chunks(ctx, S.land[0], S.land[1], t - 0.45, 16, 11, { up: 320, spread: 220 }); }
  if (n === 2) {   // 내려치기 — 수호자 앞 먼지, 충격이 내 쪽으로 밀려간다(먼지 구름이 이어 터진다)
    const [fx0, fy0] = [G.x - 120, G.y + 30];
    dust(ctx, fx0, fy0, t - 0.6, 3.8); chunks(ctx, fx0, fy0, t - 0.62, 14, 21, { up: 340 });
    for (let i = 1; i <= 3; i++) { const u = i / 4; dust(ctx, mix(fx0, RC, u) + (i % 2 ? 40 : -40), mix(fy0, S.rubble.y, u), t - 0.62 - i * 0.1, 2.4 - i * 0.2); }
  }
  if (n === 3) {   // 검 한 자루가 날아들어 내려오는 팔을 막는다
    for (let i = 0; i < 3; i++) dust(ctx, mix(S.land[0], S.near[0], (i + 1) / 3), mix(S.land[1], S.near[1], (i + 1) / 3) + 4, t - 0.15 - i * 0.3, 1.4);
    const hit = [S.near[0] - 130, S.near[1] - 150], from = [S.near[0] - 640, S.near[1] - 560];
    const u = seg(t, 1.1, 1.45);
    if (t < 1.45) { if (u > 0) { const x = mix(from[0], hit[0], easeI(u)), y = mix(from[1], hit[1], easeI(u)); streak(ctx, mix(from[0], hit[0], easeI(Math.max(0, u - 0.25))), mix(from[1], hit[1], easeI(Math.max(0, u - 0.25))), x, y, 14, '220,226,240', 0.8); weapon(ctx, 'sword', x, y, 120, t * 22); } }
    else {
      fx(ctx, 'hit', t - 1.45, hit[0], hit[1] + 40, 2.2);
      glow(ctx, hit[0], hit[1], 90, '255,240,210', 1 - seg(t, 1.45, 1.8));
      const v = easeO(seg(t, 1.45, 2.1)), [x, y] = mixP(hit, SW_REST(), v);
      weapon(ctx, 'sword', x, y + Math.sin(tm * 2) * 6 * v, 120, mix(-0.4, -0.25, v));
    }
  }
  if (n === 4) {   // 활이 잠금쇠를 맞히고 지팡이가 불씨를 잠재운다
    const sw = SW_REST(); weapon(ctx, 'sword', sw[0], sw[1] + Math.sin(tm * 2) * 6, 120, -0.25);
    const bw = mixP([BOW_AT[0] - 260, BOW_AT[1] - 160], BOW_AT, easeO(seg(t, 0, 0.3)));
    weapon(ctx, 'bow', bw[0], bw[1] + Math.sin(tm * 2.4) * 5, 120, 0.5, seg(t, 0, 0.15));
    arrow(ctx, bw, LOCK(), seg(t, 0.3, 0.62), tm);
    fx(ctx, 'hit', t - 0.62, LOCK()[0], LOCK()[1] + 30, 1.4); kick(t, 0.62, 0.25);
    const st = mixP([STAFF_AT[0] + 260, STAFF_AT[1] - 160], STAFF_AT, easeO(seg(t, 0.45, 0.8)));
    weapon(ctx, 'staff', st[0], st[1] + Math.sin(tm * 2.2) * 5, 130, -0.35, seg(t, 0.45, 0.6));
    bolt(ctx, [st[0], st[1] - 50], [RC, S.rubble.y - 20], seg(t, 0.85, 1.15));
    if (t > 1.15) { const q = seg(t, 1.15, 1.9); glow(ctx, RC, S.rubble.y - 20, 120 + q * 260, '255,230,190', 0.8 * (1 - q)); }
  }
  if (n >= 5) {   // 세 무기가 차례로 로데른 등 뒤로 돌아온다
    const r = rodernAt(n, t), back = [[-30, -96, 'bow', 0.4], [0, -110, 'sword', 0], [30, -96, 'staff', -0.4]];
    const from = { sword: SW_REST(), bow: BOW_AT, staff: STAFF_AT };
    back.forEach(([dx, dy, id, rot], i) => {
      const u = n === 5 ? easeO(seg(t, 0.5 + i * 0.35, 1.2 + i * 0.35)) : 1;
      let x = mix(from[id][0], r[0] + dx, u), y = mix(from[id][1], r[1] + dy, u) - Math.sin(u * Math.PI) * 80;
      let H = mix(120, 64, u), a = rot;
      if (n === LAST() && id === 'sword') { const v = easeO(seg(t, 0.1, 0.5)); x = mix(x, r[0] + 60, v); y = mix(y, r[1] - 120, v); H = mix(64, 110, v); a = mix(rot, 0.9, v); }
      weapon(ctx, id, x, y + Math.sin(tm * 2 + i) * 4, H, a);
    });
    if (n === LAST() && t > 0.35 && t < 1.2) { const p = ambGuard(n, t), c = part(p, 110, 320); fx(ctx, 'hit', t - 0.35, c[0], c[1] + 40, 1.8); }
  }
}

/* ── 공동 전투 — 조사 자리 hall-guard · hall-rodern 그림을 바꿔 그린다 ── */
const stage = (me, has) => (has(me, 'g3') ? 3 : has(me, 'g2') ? 2 : has(me, 'g1') ? 1 : 0);
export function drawWmqGuardSpot(ctx, me, has) {
  const tm = now(), t = cueT(), st = stage(me, has);
  let p = fightGuard(st, tm);
  const m = cue && /^ok([01])$/.exec(cue.k);
  if (m && t < 4) p = okGuard(Number(m[1]), t, tm);
  if (cue && cue.k === 'wrong' && t < 1.2) {   // 틀린 무기 — 수호자가 내 쪽으로 팔을 내려친다
    const up = easeO(seg(t, 0, 0.25)), hit = seg(t, 0.25, 0.35), back = seg(t, 0.35, 1.0);
    p = { ...p, lean: t < 0.25 ? -0.1 * up : t < 0.35 ? mix(-0.1, 0.12, hit) : mix(0.12, 0, back), lift: t < 0.25 ? 14 * up : 0 };
    kick(t, 0.3, 0.4);
  }
  drawGuard(ctx, p);
  drawFightFx(ctx, me, p, t, tm, st);
  return S.size * 0.92 * p.sy;
}
// 로데른 — 등 뒤에 활 · 지팡이, 검을 들어 수호자의 팔을 붙잡고 있다(검기 끈)
export function drawWmqRodernSpot(ctx, me, s, has) {
  const tm = now(), [x, y] = s.at, st = stage(me, has);
  drawPerson(ctx, 'rodern', x, y);
  if (st >= 3) return 96;
  weapon(ctx, 'bow', x - 30, y - 96 + Math.sin(tm * 2) * 4, 64, 0.4);
  weapon(ctx, 'staff', x + 30, y - 96 + Math.sin(tm * 2 + 2) * 4, 64, -0.4);
  const hand = [x + 40, y - 70], p = fightGuard(st, tm), fist = part(p, 110, 330);
  weapon(ctx, 'sword', hand[0] + 20, hand[1] - 40, 110, 0.75);
  if (st === 0) {   // 팔을 붙잡은 검기 — 내려칠 때 팽팽해진다
    const q = (tm % S.slamGap) / S.slamGap, pull = q >= 0.8 && q < 0.95 ? 1 : 0.45;
    streak(ctx, hand[0] + 50, hand[1] - 80, fist[0], fist[1], 8 + pull * 6, '240,226,180', 0.35 + 0.4 * pull);
    if (pull > 0.5) fx(ctx, 'hit', (q - 0.8) * S.slamGap, fist[0], fist[1] + 30, 1.1);
  }
  return 100;
}
// 공동 전투 연출 — 대사(단서 · 맞힘 · 끝)마다
function drawFightFx(ctx, me, p, t, tm, st = 3) {
  const k = cue ? cue.k : '', from = [me.x, me.y - 60];
  const shoulder = part(p, 150, 110), chest = part(p, 300, 190), head = part(p, 318, 60), fist = part(p, 110, 330);
  if (st === 0) {   // 팔 내려치기 — 먼지
    const q = (tm % S.slamGap) / S.slamGap;
    dust(ctx, fist[0] - 10, S.rest[1] + 40, (q - 0.83) * S.slamGap, 2.2);
  }
  if (st === 1 || (k === 'ok0' && t > 0.9)) { if ((tm * 1.3) % 1 < 0.25) fx(ctx, 'hit', ((tm * 1.3) % 1) * 2, shoulder[0], shoulder[1] + 30, 0.7); }   // 끊긴 어깨에서 튀는 불꽃
  if (st === 2 || k === 'ok1') fx(ctx, 'stun', tm, head[0], head[1] - 10, 3, { loop: true, a: k === 'ok1' ? seg(t, 0.9, 1.3) : 1 });   // 무릎 꿇은 동안 머리 위 별
  if (!k || t > 7) return;
  if (k === 'clue0') kick(t, 0.1, 0.25);
  if (k === 'wrong') { const d = [mix(S.rest[0] - 120, me.x, 0.55), mix(S.rest[1] + 30, me.y, 0.55)]; dust(ctx, d[0], d[1], t - 0.3, 3.2); chunks(ctx, d[0], d[1], t - 0.32, 10, 51, { up: 280 }); }
  if (k === 'ok0') {   // 검 — 어깨 사슬을 끊는다
    streak(ctx, from[0], from[1], mix(from[0], shoulder[0], seg(t, 0, 0.15)), mix(from[1], shoulder[1], seg(t, 0, 0.15)), 12, '220,226,240', 1 - seg(t, 0.15, 0.4));
    fx(ctx, 'cross', t - 0.12, shoulder[0], shoulder[1] + 30, 2.2);
    fx(ctx, 'hit', t - 0.15, shoulder[0], shoulder[1] + 40, 1.8);
    chunks(ctx, shoulder[0], shoulder[1], t - 0.2, 12, 31, { up: 120, spread: 120, size: 22 });
    dust(ctx, shoulder[0] - 20, S.rest[1] + 40, t - 0.82, 2.8);
  }
  if (k === 'clue1') {   // 천장 장치 — 팔을 고치는 빛줄기, 높이 걸린 걸쇠
    const clasp = [S.rest[0] + 30, S.rest[1] - S.size - 120], a = clamp(t * 2) * (0.6 + 0.4 * Math.sin(tm * 6));
    streak(ctx, clasp[0], clasp[1], shoulder[0], shoulder[1], 16, '150,210,230', a);
    glow(ctx, clasp[0], clasp[1], 46, '180,230,240', a); glow(ctx, shoulder[0], shoulder[1], 40, '150,210,230', a * 0.7);
  }
  if (k === 'ok1') {   // 활 — 걸쇠를 맞혀 빛줄기를 끊는다
    const clasp = [S.rest[0] + 30, S.rest[1] - S.size - 120];
    if (t < 0.6) streak(ctx, clasp[0], clasp[1], shoulder[0], shoulder[1], 16, '150,210,230', 1 - seg(t, 0.3, 0.6));
    arrow(ctx, from, clasp, seg(t, 0, 0.32), tm);
    fx(ctx, 'hit', t - 0.32, clasp[0], clasp[1] + 40, 1.6);
    ctx.save(); ctx.fillStyle = '#cfe8f0';
    for (let i = 0; i < 18; i++) { const q = seg(t, 0.35 + rnd(i, 4) * 0.3, 1.4); if (q > 0 && q < 1) { ctx.globalAlpha = 1 - q; ctx.fillRect(clasp[0] + (rnd(i, 2) - 0.5) * 90, clasp[1] + q * (S.size + 80), 3, 5); } }
    ctx.restore();
    dust(ctx, S.rest[0] - 40, S.rest[1] + 20, t - 0.9, 2.4); dust(ctx, S.rest[0] + 60, S.rest[1] + 30, t - 0.95, 2);
  }
  if (k === 'clue2') {   // 몸 안의 마력을 바닥으로 쏟아붓는다 — 가슴의 붉은 빛, 바닥으로 흘러내리는 불씨, 번지는 붉은 안개
    const a = clamp(t * 1.5);
    glow(ctx, chest[0], chest[1], 70 + 10 * Math.sin(tm * 8), '240,70,45', 0.8 * a);
    ctx.save(); ctx.fillStyle = '#ff8a5a';
    for (let i = 0; i < 30; i++) { const q = (tm * 0.9 + rnd(i, 3)) % 1, dx = (rnd(i, 5) - 0.5) * 120; ctx.globalAlpha = a * (1 - q * 0.6); ctx.fillRect(chest[0] + dx * q, mix(chest[1], S.rest[1] + 10, q), 3, 4); }
    ctx.restore();
    for (let i = 0; i < 7; i++) { const ang = rnd(i, 8) * TAU, rr = 90 + rnd(i, 9) * 160 * clamp(t / 3); glow(ctx, S.rest[0] + Math.cos(ang) * rr, S.rest[1] + 20 + Math.sin(ang) * rr * SQ * 0.6, 50 + rnd(i, 1) * 40, '200,50,40', a * (0.3 + 0.15 * Math.sin(tm * 3 + i))); }
  }
  if (k === 'ok2') {   // 지팡이 — 가슴에 마력을 보내 방출을 끊는다, 가슴이 열린다
    bolt(ctx, from, chest, seg(t, 0, 0.38));
    if (t < 0.6) glow(ctx, chest[0], chest[1], 70, '240,70,45', 0.8 * (1 - seg(t, 0.38, 0.6)));
    fx(ctx, 'hit', t - 0.38, chest[0], chest[1] + 40, 1.8);
    glow(ctx, chest[0], chest[1], 50 + 20 * Math.sin(tm * 5), '255,220,150', 0.7 * seg(t, 0.5, 1.2));
  }
  if (k === 'done') {   // 로데른의 마지막 일격 — 가슴에 빛이 꽂히고 수호자가 쓰러진다
    const r = [S.rodern[0] + 40, S.rodern[1] - 110];
    if (t < 0.5) streak(ctx, r[0], r[1], mix(r[0], chest[0], seg(t, 0.15, 0.4)), mix(r[1], chest[1], seg(t, 0.15, 0.4)), 18, '255,220,150', 1);
    fx(ctx, 'cross', t - 0.38, chest[0], chest[1] + 30, 2.6);
    fx(ctx, 'hit', t - 0.4, chest[0], chest[1] + 50, 2.6);
    glow(ctx, chest[0], chest[1], 160, '255,230,180', 1 - seg(t, 0.4, 1.1));
    chunks(ctx, chest[0], chest[1] + 40, t - 0.5, 18, 41, { up: 200, spread: 200, size: 20 });
    [-90, 0, 100].forEach((dx, i) => dust(ctx, S.rest[0] + dx, S.rest[1] + 20 + i * 8, t - 1.4 - i * 0.08, 3.2));
  }
}
