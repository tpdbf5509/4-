/* 솔로 아레나 그림 — 모두 도트(1월 1일 사용자 「맵과 장애물은 도트로」). 자리는 soloData.js, 그림은 tools/pixel-solo.py 가 그 자리를 읽어 뽑는다.
   <맵>.webp 바닥 · props.webp 선 물건 · foes.webp 상대 네 유형 · mobs.webp 사냥 대상. 못 불러오면 단색 도형으로 그린다 */
import { mapImg } from './art.js';
import { SOLO, SOLO_MAPS, SOLO_ZONE, SOLO_FOES, soloBlocks } from './soloData.js';
import { soloBits } from './soloArena.js';

const ROOT = '/assets/game/rpg/solo', PX = 3, SQ = 0.78, TAU = Math.PI * 2;
const BASE = { ring: '#c0ab85', ruin: '#8e8c80', cross: '#79839a' };
const CELL = { w: 64, h: 80, x: 32, y: 68 };                // 물건 한 칸과 발밑
const PROP = { pillar: [0, 118, 32], low: [1, 42, 30], urn: [2, 74, 26], wall: [3, 62, 32], wall2: [8, 54, 32], broken: [4, 48, 34], statue: [5, 134, 36], crystal: [6, 110, 36], lamp: [7, 100, 24] };   // 칸 · 땅 높이 · 반 너비
const SIDE = ['#d9cdb4', '#9fc0d6', '#d69a86', '#dfc27c'];  // 거점 — 빔 · 나 · 상대 · 겨루는 중
const img = (n) => mapImg(`${ROOT}/${n}.webp`);

// 도트로 찍은 고리 · 호 — 3px 네모를 늘어놓는다
function dots(ctx, x, y, r, { a0 = 0, a1 = TAU, gap = 9, s = PX, turn = 0 } = {}) {
  const n = Math.max(6, Math.round(r * Math.abs(a1 - a0) / gap));
  for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n + turn; ctx.fillRect(Math.round((x + Math.cos(a) * r) / PX) * PX, Math.round((y + Math.sin(a) * r * SQ) / PX) * PX, s, s); }
}
const oval = (ctx, x, y, r) => { ctx.beginPath(); ctx.ellipse(x, y, r, r * SQ, 0, 0, TAU); ctx.fill(); };

export function drawSoloFloor(ctx, M, me, time) {
  const im = img(M.solo);
  ctx.save(); ctx.imageSmoothingEnabled = false;
  if (im) ctx.drawImage(im, 0, 0, M.w, M.h);
  else { ctx.fillStyle = BASE[M.solo]; ctx.fillRect(0, 0, M.w, M.h); ctx.fillStyle = 'rgba(20,26,40,.5)'; M.blocks.forEach((b) => { if (b.k === 'pit') oval(ctx, b.x, b.y, b.r); }); }
  const S = me?.sa;
  if (S && S.md === 1) {                            // 거점 쟁탈전 — 지금 거점과 다음 거점 예고
    const Z = SOLO_MAPS[S.mp].zones, at = (i) => [SOLO.cx + Z[i][0], SOLO.cy + Z[i][1]], [x, y] = at(S.z), c = SIDE[S.zs || 0];
    ctx.fillStyle = c; ctx.globalAlpha = 0.16; oval(ctx, x, y, SOLO_ZONE.r); ctx.globalAlpha = 0.95;
    dots(ctx, x, y, SOLO_ZONE.r, { s: 6, gap: 15, turn: time * 0.12 }); dots(ctx, x, y, SOLO_ZONE.r - 12, { gap: 12 });
    if (S.zw && Z[S.z + 1]) { const [nx, ny] = at(S.z + 1); ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(time * 5)); ctx.fillStyle = '#f0e6cc'; dots(ctx, nx, ny, SOLO_ZONE.r, { s: 6, gap: 20 }); }
  }
  ctx.restore();
}
const propsOf = {};
export const soloProps = (M) => (propsOf[M.solo] ||= soloBlocks(SOLO_MAPS.find((m) => m.id === M.solo)).filter((b) => b.k !== 'pit').map((b, i) => (b.k === 'wall' && i % 2 ? { ...b, k: 'wall2' } : b)));
export function drawSoloProp(ctx, M, p, g) {
  const im = img('props'), [i, h, w] = PROP[p.k];
  ctx.save();
  const behind = (q) => q && q.map === M.id && !q.dead && q.y < p.y && q.y > p.y - h && Math.abs(q.x - p.x) < w + 8;
  if (g.heroes.some(behind) || g.mobs.some((m) => m.sa && behind(m))) ctx.globalAlpha = 0.5;   // 뒤에 선 사람이 비쳐 보인다
  ctx.fillStyle = 'rgba(20,16,22,0.3)'; ctx.beginPath(); ctx.ellipse(p.x + 4, p.y + 3, p.r * 1.15, p.r * 0.7, 0, 0, TAU); ctx.fill();
  if (im) { ctx.imageSmoothingEnabled = false; ctx.drawImage(im, i * CELL.w, 0, CELL.w, CELL.h, Math.round(p.x) - CELL.x * PX, Math.round(p.y + p.r * 0.35) - CELL.y * PX, CELL.w * PX, CELL.h * PX); }
  else { ctx.fillStyle = '#6b6660'; ctx.fillRect(p.x - p.r, p.y - h * 0.7, p.r * 2, h * 0.7); }
  ctx.restore();
}

/* ── 상대가 든 것 — 글자 한 칸이 도트 하나(2px) ── */
const PAL = { o: '#2b2230', s: '#cfd3d6', h: '#f1efe6', d: '#8c949b', w: '#7e5f46', W: '#a58360', g: '#d8b766', p: '#9d96c6', P: '#dcd6f2', e: '#6f8a79', E: '#a7bfae' };
const ARMS = [
  [[14, 4], ['....ooo.', '.ooossho', 'osssshho', 'osssssho', '.oosssso', '...owoo.', '...owo..', '...oWo..', '...owo..', '...oWo..', '...owo..', '....o...']],
  [[13, 2], ['..ooo..', '.oPPpo.', '.oPppo.', '.oppoo.', '..owo..', '..oWo..', '..owo..', '..oWo..', '..owo..', '..oWo..', '..owo..', '..owo..', '...o...']],
  [[10, 8], ['.ooooooo.', 'oEEEgEEeo', 'oEeeggeeo', 'oEeggggeo', 'oEeeggeeo', 'oEeegeeeo', '.oeeeeeo.', '..oeeeo..', '...ooo...']],
  [[14, 9], ['...oo', '..oho', '.osho', 'osho.', 'osdo.', 'oggo.', '.ow..', '.oo..']],
];
const armCache = [];
function arm(i) {
  if (armCache[i]) return armCache[i];
  const rows = ARMS[i][1], c = document.createElement('canvas'); c.width = Math.max(...rows.map((r) => r.length)); c.height = rows.length; const q = c.getContext('2d');
  rows.forEach((r, y) => [...r].forEach((k, x) => { const col = PAL[k]; if (col) { q.fillStyle = col; q.fillRect(x, y, 1, 1); } }));
  return (armCache[i] = c);
}
function bar(ctx, x, y, w, k, c) { ctx.fillStyle = 'rgba(28,22,24,.85)'; ctx.fillRect(x - w / 2 - 2, y - 2, w + 4, 10); ctx.fillStyle = '#4b3f42'; ctx.fillRect(x - w / 2, y, w, 6); ctx.fillStyle = c; ctx.fillRect(x - w / 2, y, Math.round(w * Math.max(0, Math.min(1, k))), 6); }

export function drawSoloMob(ctx, m, time) {
  const x = Math.round(m.x), y = Math.round(m.y), bits = soloBits(m);
  ctx.save(); ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(20,16,22,0.34)'; ctx.beginPath(); ctx.ellipse(x, y + 2, m.sa === 1 ? 24 : 26, m.sa === 1 ? 13 : 15, 0, 0, TAU); ctx.fill();
  if (m.sa > 1) {                                   // 사냥 대상
    const im = img('mobs'), el = m.sa === 3, f = m.moving && Math.sin(time * 8 + m.id) > 0 ? 1 : 0, k = PX;
    ctx.translate(x, y); if (m.ax < 0) ctx.scale(-1, 1);
    if (im) ctx.drawImage(im, ((el ? 2 : 0) + f) * 32, 0, 32, 32, -16 * k, -29 * k, 32 * k, 32 * k); else { ctx.fillStyle = el ? '#8c6a8f' : '#739676'; ctx.fillRect(-20, -34, 40, 34); }
    if (m.flash > 0) { ctx.globalAlpha = 0.5; ctx.fillStyle = '#fff'; ctx.fillRect(-15, -30, 30, 6); }
    ctx.restore(); return bar(ctx, x, y - (el ? 92 : 68), el ? 64 : 44, m.hp / m.max, el ? '#c9a5c6' : '#a9c49d');
  }
  const F = SOLO_FOES[m.ty0 || 0], fc = m.fc || 0, im = img('foes'), K = 2, step = m.moving ? 1 + Math.floor(time * 8) % 4 : 0, wind = bits & 8;
  ctx.fillStyle = F.color; ctx.globalAlpha = 0.75; dots(ctx, x, y + 1, 27, { gap: 10 }); ctx.globalAlpha = 1;
  const flip = fc === 1 && m.ax > 0;                // 옆모습 그림은 왼쪽을 본다
  const weapon = () => {
    const t = m.ty0 || 0, a = arm(t), up = wind ? -8 : 0, side = fc === 1 ? -1 : t === 2 ? -1 : 1;
    ctx.save(); ctx.translate(side * (t === 2 ? (bits & 2 ? 12 : 18) : 20), -ARMS[t][0][0] * K + 5 + up + (t === 2 ? -6 : 0)); if (side < 0 && t !== 2) ctx.scale(-1, 1);
    ctx.drawImage(a, -a.width * K / 2, -a.height * K / 2, a.width * K, a.height * K); ctx.restore();
  };
  ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
  if (bits & 1) ctx.globalAlpha = 0.6 + 0.3 * Math.sin(time * 14);
  if (fc === 2) weapon();
  if (im) { const b = m.flash > 0; if (b) ctx.filter = 'brightness(1.5)'; ctx.drawImage(im, step * 48, (m.ty0 || 0) * 144 + fc * 48, 48, 48, -24 * K, -37 * K, 48 * K, 48 * K); if (b) ctx.filter = 'none'; }
  else { ctx.fillStyle = F.color; ctx.fillRect(-14, -52, 28, 52); }
  if (fc !== 2) weapon();
  ctx.restore();
  if (bits & 2) { ctx.fillStyle = '#cfe0d2'; ctx.globalAlpha = 0.7; const a = fc === 1 ? (m.ax > 0 ? 0 : Math.PI) : fc === 2 ? -Math.PI / 2 : Math.PI / 2; dots(ctx, x, y - 18, 40, { a0: a - 1.1, a1: a + 1.1, s: 6, gap: 8 }); ctx.globalAlpha = 1; }
  if (bits & 4) { ctx.fillStyle = '#e9dca8'; for (let i = 0; i < 3; i++) { const a = time * 4 + i * 2.1; ctx.fillRect(Math.round(x + Math.cos(a) * 18) - 3, Math.round(y - 74 + Math.sin(a) * 5), 6, 6); } }
  bar(ctx, x, y - 88, 76, m.hp / m.max, '#d69a86');
  const tag = bits & 1 ? '보호' : bits & 2 ? '방패' : bits & 4 ? '빈틈' : F.name;
  ctx.font = "13px 'Do Hyeon', sans-serif"; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(28,22,24,.85)'; ctx.fillStyle = bits & 4 ? '#f3e3a6' : '#f0e6d8';
  ctx.strokeText(tag, x, y - 95); ctx.fillText(tag, x, y - 95);
  ctx.restore();
}

/* ── 연출 — 예고는 땅에(몸보다 먼저), 나머지는 몸 위에 ── */
export function drawSoloWarn(ctx, f) {
  const k = 1 - f.t / f.life;
  ctx.save(); ctx.fillStyle = '#c9705e';
  if (f.shape === 'ring') { ctx.globalAlpha = 0.16; oval(ctx, f.x, f.y, f.r); ctx.globalAlpha = 0.24; oval(ctx, f.x, f.y, f.r * k); ctx.globalAlpha = 0.95; dots(ctx, f.x, f.y, f.r, { gap: 11, s: 6 }); }
  else if (f.shape === 'arc') {
    const a = Math.atan2(f.ay, f.ax), h = 1.25; ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1, SQ);
    for (const [r, o] of [[f.r, 0.15], [f.r * k, 0.24]]) { ctx.globalAlpha = o; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, a - h, a + h); ctx.fill(); }
    ctx.restore(); ctx.globalAlpha = 0.9; dots(ctx, f.x, f.y, f.r, { a0: a - h, a1: a + h, gap: 11, s: 6 });
  } else {
    const a = Math.atan2(f.ay, f.ax), w = f.half; ctx.translate(f.x, f.y); ctx.scale(1, SQ); ctx.rotate(a);
    ctx.globalAlpha = 0.15; ctx.fillRect(0, -w, f.r, w * 2); ctx.globalAlpha = 0.26; ctx.fillRect(0, -w, f.r * k, w * 2);
    ctx.globalAlpha = 0.9; for (let i = 0; i < f.r; i += 14) { ctx.fillRect(i, -w - 3, 6, 6); ctx.fillRect(i, w - 3, 6, 6); }
  }
  ctx.restore();
}
export function drawSoloFx(ctx, f) {
  const k = 1 - f.t / f.life, q = (v) => Math.round(v / PX) * PX;
  ctx.save(); ctx.fillStyle = f.c || '#e6dcc8';
  if (f.kind === 'sk_solo_arc') {
    const a = Math.atan2(f.ay, f.ax), h = f.full ? Math.PI : 1.2, a0 = a - h, a1 = a0 + h * 2 * Math.min(1, k * 1.7); ctx.globalAlpha = 1 - k * 0.8;
    dots(ctx, f.x, f.y, f.r * 0.92, { a0, a1, s: 9, gap: 8 }); ctx.fillStyle = '#f4ecdc'; dots(ctx, f.x, f.y, f.r * 0.78, { a0: a0 + (a1 - a0) * 0.3, a1, s: 6, gap: 8 });
  } else if (f.kind === 'sk_solo_shot') {
    const x = f.x + (f.x1 - f.x) * k, y = f.y + (f.y1 - f.y) * k, L = Math.hypot(f.x1 - f.x, f.y1 - f.y) || 1, ux = (f.x1 - f.x) / L, uy = (f.y1 - f.y) / L;
    ctx.globalAlpha = 0.3; ctx.fillStyle = '#1c1618'; ctx.fillRect(q(x) - 9, q(y) + 24, 18, 6); ctx.fillStyle = f.c;
    for (let i = 4; i > 0; i--) { ctx.globalAlpha = 0.7 - i * 0.13; const s = 15 - i * 3; ctx.fillRect(q(x - ux * i * 13 - s / 2), q(y - uy * i * 13 - s / 2), s, s); }
    ctx.globalAlpha = 1; ctx.fillRect(q(x) - 12, q(y) - 6, 24, 12); ctx.fillRect(q(x) - 6, q(y) - 12, 12, 24); ctx.fillRect(q(x) - 9, q(y) - 9, 18, 18); ctx.fillStyle = '#f4ecdc'; ctx.fillRect(q(x) - 6, q(y) - 6, 9, 9);
  } else if (f.kind === 'sk_solo_dust') {
    ctx.fillStyle = '#e6dcc8'; for (let i = 0; i < 7; i++) { const s = (i % 3 + 2) * PX * (1 - k); ctx.globalAlpha = 0.6 * (1 - k); ctx.fillRect(q(f.x - f.ax * (i * 9 + k * 20) + (i % 2 ? 9 : -9)), q(f.y - f.ay * (i * 9 + k * 20) * SQ - k * 18), s, s); }
  } else {                                          // 터짐 — 네모 조각이 퍼진다
    const n = f.kind === 'sk_solo_boom' ? 26 : 12, r = f.r * (0.35 + 0.75 * k); ctx.globalAlpha = 1 - k;
    if (f.kind === 'sk_solo_boom') { ctx.globalAlpha = 0.4 * (1 - k); oval(ctx, f.x, f.y, f.r); ctx.globalAlpha = 1 - k; }
    for (let i = 0; i < n; i++) { const a = i / n * TAU + (i % 3) * 0.2, d = r * (0.6 + (i * 7 % 5) / 10), s = (3 - Math.floor(k * 2)) * PX; ctx.fillStyle = i % 3 ? f.c : '#f4ecdc'; ctx.fillRect(q(f.x + Math.cos(a) * d), q(f.y + Math.sin(a) * d * SQ - (i % 4) * 6 * k), s, s); }
  }
  ctx.restore();
}
