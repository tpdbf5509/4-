/* ── 도트 몬스터(1월 2일 사용자) — 토끼부터 포식거미까지(계몽의 눈 전 사냥터 몹 모두) ──
   그림: public/assets/game/rpg/px-mobs/<몹>.webp (tools/pixel-mobs.py, 원본 design/pixel-mobs/).
   지금은 테스트 서버(?test)와 격자 연습장(?sandbox)에서만 보인다. 실제 게임에 열 때 PIXEL_MOBS 를 true 로 바꾼다.
   칸은 시트 높이의 4분의 1(48 또는 72), 오른쪽을 본다. 줄: 0 일반 · 1 보스 · 2 얼음 · 3 흰 그림자(맞았을 때) */
import { mapImg, shadow } from "./art.js";

const PIXEL_MOBS = (() => {
  try { const q = new URLSearchParams(location.search); return q.has("test") || q.has("sandbox"); } catch { return false; }
})();
const FOOT = { 48: 45, 72: 67 };                        // 칸 크기마다 발밑 높이
/* px 도트 하나의 크기(몹 크기 1 기준 — 옛 그림의 키와 맞춘 값) · fps 걷기 빠르기 · top 이름표 높이 · up 몹 레이스에서 더 높이 앉는 만큼(등이 옛 그림보다 높다) · sh 그림자 [가로, 세로]
   walk · hit · dash 는 시트의 칸 번호. hit 는 멈춰 서서 공격할 때, dash 는 공격하며 달릴 때(멧돼지 돌진) · beat 는 기운을 모으는 동안 되풀이(고릴라 가슴 두드리기) · hi 는 무기를 치켜든 칸(hit 의 첫 칸)의 이름표 높이 */
const STEP8 = [1, 2, 3, 4, 5, 6, 7, 8];
const LOOK = {
  rabbit: { px: 1.6, fps: 12, top: 50, up: 20, sh: [15, 4.5], walk: [1, 2, 3, 4, 5] },
  wolf: { px: 1.6, fps: 13, top: 72, up: 12, sh: [30, 7], walk: [1, 2, 3, 4, 5, 6, 7, 8], hit: [9, 10] },
  boar: { px: 1.6, fps: 13, top: 68, up: 26, sh: [30, 8], walk: [1, 2, 3, 4, 5, 6, 7, 8], hit: [9], dash: [10, 11, 12, 13, 14] },
  gorilla: { px: 1.6, fps: 9, top: 72, sh: [30, 8], walk: [1, 2, 3, 4, 5, 6, 7, 8], beat: [9, 10] },
  goblin: { px: 1.6, fps: 14, top: 56, sh: [16, 5], walk: [1, 2, 3, 4, 5, 6, 7, 8], hit: [9, 10] },
  orc: { px: 1.6, fps: 11, top: 74, hi: 90, sh: [24, 7], walk: STEP8, hit: [9, 10] },
  ogre: { px: 1.6, fps: 9, top: 80, hi: 90, sh: [30, 8], walk: STEP8, hit: [9, 10] },
  skeletal: { px: 1.6, fps: 13, top: 66, sh: [16, 5], walk: STEP8, hit: [10, 9] },   // 칼을 뒤로 뺐다가 찌른다
  zombie: { px: 1.6, fps: 8, top: 68, sh: [19, 5.5], walk: STEP8, hit: [9, 10] },
  necro: { px: 1.6, fps: 8, top: 72, hi: 88, sh: [20, 6], walk: STEP8, hit: [9, 10] },
  golem: { px: 1.6, fps: 8, top: 80, hi: 94, sh: [32, 9], walk: STEP8, hit: [9, 10] },
  chimera: { px: 1.6, fps: 13, top: 82, sh: [38, 9], walk: STEP8, hit: [9, 10] },
  spider: { px: 1.6, fps: 15, top: 64, up: 4, sh: [42, 9], walk: STEP8, hit: [9, 10] },
};
const DASH_FPS = 18, BEAT_FPS = 8, HIT_TURN = 0.12;                  // 공격 0.25초의 앞쪽은 첫 칸, 뒤쪽은 둘째 칸

export const pixelRideUp = (type) => (PIXEL_MOBS && LOOK[type]?.up) || 0;

export function pixelMobFrame(m) {
  const L = LOOK[m.type], at = (list, fps) => list[Math.floor((m.age || 0) * fps) % list.length];
  if (m.bite > 0 && m.moving && L.dash) return at(L.dash, DASH_FPS);
  if (m.bite > 0 && L.beat) return at(L.beat, BEAT_FPS);
  if (m.bite > 0 && L.hit) return L.hit[m.bite > HIT_TURN ? 0 : L.hit.length - 1];
  return m.moving ? at(L.walk, L.fps) : 0;
}

// 그렸으면 이름표를 달 높이, 도트를 쓰지 않거나 그림이 아직 없으면 0(옛 그림으로 그린다)
export function drawPixelMob(ctx, m) {
  const L = PIXEL_MOBS && LOOK[m.type], im = L && mapImg(`/assets/game/rpg/px-mobs/${m.type}.webp`);
  if (!im) return 0;
  const k = m.size || 1, grow = Math.min(1, (m.age || 0) / 0.35);
  const s = Math.max(1, Math.round(L.px * k * 2) / 2);   // 도트 크기는 반 칸 단위로 맞춰 고르게 보인다
  const f = pixelMobFrame(m), CELL = im.naturalHeight / 4;
  const put = (row) => ctx.drawImage(im, f * CELL, row * CELL, CELL, CELL, -CELL / 2 * s, -FOOT[CELL] * s, CELL * s, CELL * s);
  shadow(ctx, m.x, m.y + 1, L.sh[0] * grow * k, L.sh[1] * grow * k, 0.28);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(m.x), Math.round(m.y));
  ctx.scale((m.ax < 0 ? -1 : 1) * grow, grow);
  put(m.freeze > 0 ? 2 : m.boss ? 1 : 0);
  if (m.flash > 0) { ctx.globalAlpha *= Math.min(0.7, m.flash * 5); put(3); }
  ctx.restore();
  return (L.hi && f === L.hit[0] ? L.hi : L.top) * k;
}
