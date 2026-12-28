/* 4대4 결투장 그림 — 픽셀 그림(12월 28일 사용자 「픽셀로 새로 뽑아줘」). 자리는 duelMapData.js, 그림은 tools/pixel-arena.py 가 그 자리를 읽어 뽑는다.
   <곳>.webp 바닥 · <곳>-flow.webp 움직이는 강 · 용암 · <곳>-props.webp 선 물건. 못 불러오면 단색 도형으로 그린다 */
import { mapImg } from './art.js';
import { blockUp, WALL_R } from './duelMapData.js';

const SQ = 0.78, ROOT = '/assets/game/rpg/arena';
// px 그림 한 점의 땅 크기 · w · h 바닥 점 수 · cell 물건 한 칸 · foot 칸 안 발밑 · flow 물결 장 수와 초당 장 수
const PIX = { px: 3, w: 1042, h: 658, cell: 160, foot: [80, 152], flow: 4, fps: 5 };
/* flow 움직이는 강 · 용암이 있는 자리(그림 점, x y w h) — 여기만 덧그린다. 바닥 그림을 다시 뽑으면 pixel-arena.py 가 찍는 값으로 맞춘다 · out 바닥 그림 바깥 · 나머지는 그림이 없을 때 쓰는 색 · mote 떠다니는 점 [색, 색, 움직임] · fence 뒤쪽 테두리에 세우는 물건 */
const LOOK = {
  temple: { out: '#221f33', base: '#b3a588', pit: '#13101f', wall: '#ad9d7a', mote: ['#f0dc9a', '#cfc7b4', 'rise'], fence: ['pillar', 'broken', 'broken'] },
  river: { flow: [474, 113, 94, 432], out: '#1c3752', base: '#b7cfdf', pit: '#2a6d94', wall: '#a3d2e5', mote: ['#ffffff', '#dbe9f0', 'fall'], fence: ['pine', 'pine', 'snowrock'] },
  lava: { flow: [347, 208, 348, 242], out: '#33120f', base: '#443938', pit: '#dd6420', wall: '#54443f', mote: ['#f0912f', '#fde28b', 'rise'], fence: ['spire', 'wall0', 'wall2'] },
  forest: { out: '#172b22', base: '#668a48', pit: '#284843', wall: '#416e3c', mote: ['#eec6cf', '#dcf6e2', 'fall'], fence: ['tree', 'wall0', 'tree'] },
};
/* 시트 칸 번호 · 땅 높이(뒤에 선 사람이 가리는지 볼 때) · 반 너비 */
const PROPS = {
  wall0: [0, 60, 30], wall1: [1, 60, 30], wall2: [2, 60, 30],
  pillar: [3, 160, 30], broken: [4, 105, 30], altar: [5, 160, 55], head: [6, 190, 70],
  pine: [3, 160, 55], crystal: [4, 170, 72], snowrock: [5, 95, 55], wreck: [6, 175, 80],
  spire: [3, 175, 55], vent: [4, 95, 65], ribs: [5, 160, 85],
  tree: [3, 225, 100], giant: [4, 440, 220], mushroom: [5, 105, 62], moss: [6, 130, 42], lantern: [7, 110, 30],
};
const wallKind = (b) => `wall${Math.abs(Math.round(b.x * 7 + b.y * 13)) % 3}`;
function drawSprite(ctx, theme, k, x, y, r) {
  const im = mapImg(`${ROOT}/${theme}-props.webp`), [i, h, w] = PROPS[k], C = PIX.cell, K = PIX.px;
  ctx.fillStyle = 'rgba(14,12,20,0.34)'; ctx.beginPath(); ctx.ellipse(x, y + 4, Math.max(r * 1.3, w * 0.8), r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
  if (!im) { ctx.fillStyle = LOOK[theme].wall; ctx.fillRect(x - r, y - h * 0.7, r * 2, h * 0.7); return; }
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(im, i * C, 0, C, C, Math.round(x) - PIX.foot[0] * K, Math.round(y + r * 0.3) - PIX.foot[1] * K, C * K, C * K);
}

/* ── 바닥 ── */
function stroke(ctx, pts, w) {   // 땅에 눕힌 굵은 선 — 판정 원들과 같은 폭
  ctx.save(); ctx.scale(1, SQ); ctx.lineWidth = w * 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y / SQ)); if (pts.length === 1) ctx.lineTo(pts[0][0] + 0.1, pts[0][1] / SQ); ctx.stroke(); ctx.restore();
}
function plainFloor(ctx, R, L) {   // 그림이 오기 전 · 못 불러올 때
  const oval = (o, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(o.x, o.y, o.rx, o.ry, 0, 0, Math.PI * 2); ctx.fill(); };
  ctx.save(); ctx.translate(R.x, R.y);
  oval({ x: 0, y: 0, rx: R.rx, ry: R.ry }, L.base); ctx.clip();
  R.zones.forEach((z) => oval(z, z.k > 1 ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.25)'));
  ctx.strokeStyle = L.pit; R.pits.forEach((o) => stroke(ctx, o.pts, o.r));
  ctx.fillStyle = '#92704b'; (R.bridges || []).forEach((b) => ctx.fillRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h));
  ctx.restore();
}
export function drawGuildFloor(ctx, R, time, view) {
  const L = LOOK[R.theme], im = mapImg(`${ROOT}/${R.theme}.webp`), flow = L.flow ? mapImg(`${ROOT}/${R.theme}-flow.webp`) : null;
  const { px, w, h } = PIX, x = R.x - w * px / 2, y = R.y - h * px / 2;
  ctx.fillStyle = L.out; ctx.fillRect(view.x, view.y, view.w, view.h);
  if (!im) return plainFloor(ctx, R, L);
  ctx.save(); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(im, x, y, w * px, h * px);
  const [fx, fy, fw, fh] = L.flow || [];
  if (flow) ctx.drawImage(flow, fx, Math.floor(time * PIX.fps) % PIX.flow * h + fy, fw, fh, x + fx * px, y + fy * px, fw * px, fh * px);
  ctx.restore();
}
// 떠다니는 점 — 신전 먼지 · 눈 · 불티 · 꽃잎. 화면에 고르게 흩어 두고 시간으로만 움직인다(n 은 nq 로 줄인 수)
export function drawGuildMotes(ctx, R, time, view, n) {
  const [a, b, way] = LOOK[R.theme].mote, up = way === 'rise' ? -1 : 1, mod = (v, m) => ((v % m) + m) % m;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const sp = 22 + (i * 37 % 30), wx = i * 197.3 + Math.sin(time * 0.8 + i) * 26, wy = i * 131.7 + up * time * sp;
    const x = view.x + mod(wx - view.x, view.w), y = view.y + mod(wy - view.y, view.h), s = i % 4 ? 3 : 6;
    ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(time * 1.3 + i * 1.7)); ctx.fillStyle = i % 3 ? a : b;
    ctx.fillRect(Math.round(x / 3) * 3, Math.round(y / 3) * 3, s, s);
  }
  ctx.restore();
}
/* 사람과 앞뒤를 가려 그릴 물건들 — 무너진 것은 뺀다. 뒤쪽 테두리 장식은 막지 않고 보이기만 한다 */
const fences = {};
export function guildProps(R, zk) {
  const up = (b) => blockUp(R, b, zk), F = LOOK[R.theme].fence, N = 27;
  const fence = fences[R.theme] ||= Array.from({ length: N }, (_, i) => {
    const a = Math.PI * (0.98 + 1.04 * i / (N - 1));
    return { k: F[i * 5 % 7 % F.length], x: R.x + Math.cos(a) * (R.rx + 6), y: R.y + Math.sin(a) * (R.ry + 4), r: 18 };
  });
  return [...R.props.filter(up), ...R.wallAt.filter(up).map((b) => ({ ...b, k: wallKind(b), r: WALL_R })), ...fence];
}
export function drawGuildProp(ctx, R, p, heroes) {
  const [, h, w] = PROPS[p.k];
  ctx.save();                                            // 뒤에 사람이 있으면 비쳐 보인다
  if (heroes.some((q) => q && q.map === 'arena' && q.y < p.y && q.y > p.y - h && Math.abs(q.x - p.x) < w + 8)) ctx.globalAlpha = 0.45;
  drawSprite(ctx, R.theme, p.k, p.x, p.y, p.r);
  ctx.restore();
}

/* 편 색 외곽선 — 그림 모양 그대로 둘레를 두른다. 그림 · 색마다 한 번만 만든다 */
const OUT = 2.4, outlines = new WeakMap();
export function drawSideOutline(ctx, im, color, x, y, w, h) {
  let m = outlines.get(im); if (!m) outlines.set(im, (m = {}));
  let c = m[color];
  if (!c) {
    c = m[color] = document.createElement('canvas'); const k = 2, p = OUT * k + 1;
    c.width = Math.ceil(w * k + p * 2); c.height = Math.ceil(h * k + p * 2);
    const q = c.getContext('2d');
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; q.drawImage(im, p + Math.cos(a) * OUT * k, p + Math.sin(a) * OUT * k, w * k, h * k); }
    q.globalCompositeOperation = 'source-in'; q.fillStyle = color; q.fillRect(0, 0, c.width, c.height);
  }
  const p = OUT + 0.5; ctx.drawImage(c, x - p, y - p, c.width / 2, c.height / 2);
}
