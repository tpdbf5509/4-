/* 4대4 결투장 그림 — 바닥 · 구덩이 · 다리 · 벽 · 선 물건, 그리고 편 색 외곽선. 자리와 크기는 duelMapData.js.
   그림 파일은 이미 있는 마을 · 이야기 그림을 다시 쓰고, 못 불러오면 도형으로 그린다 */
import { mapImg } from './art.js';
import { blockUp, WALL_R } from './duelMapData.js';

const SQ = 0.78, ROOT = '/assets/game/rpg';
/* 곳마다 색과 바닥 — tex: [그림, 잘라 쓸 네모] · tint 그 위에 덮는 색 · out 칸 바깥 · edge 테두리 · pit 구덩이 속 · rim 구덩이 가 · wall 벽 [윗면, 옆면, 선] · fence 칸 둘레에 세우는 물건 */
const LOOK = {
  temple: { tex: ['kq_arena', 440, 500, 640, 330], tint: ['color', '#b9ad98', 1, 'soft-light', '#fff3dc', 0.9, 'screen', '#6a6152', 0.6], base: '#b0a690', out: '#2b2a33', edge: '#8d7c5c', pit: ['#15131d', '#2c2838'], rim: '#6d5f47',
    wall: ['#cdbd98', '#8b7a5a', '#4d4130'], fence: ['pillar', 'broken'] },
  river: { tex: ['kq_arena', 440, 500, 640, 330], tint: ['color', '#a9c6dc', 1, 'screen', '#8fb0c6', 0.8], base: '#c3d6e2', out: '#38536b', edge: '#eef6fa', pit: ['#2d6488', '#4a8db0'], rim: '#eef7fb',
    wall: ['#e6f4fb', '#8fbcd4', '#4c7c98'], fence: ['pine', 'snowrock'] },
  lava: { tex: ['fd_court', 210, 745, 190, 250], tint: ['soft-light', '#b08878', 0.7], base: '#3a3231', out: '#1a1212', edge: '#5b3a30', pit: ['#d9541f', '#ffb347'], rim: '#241a18',
    wall: ['#6c5d5b', '#352c2d', '#171213'], fence: ['basalt', 'basalt'] },
  forest: { tex: ['dew-forest', 40, 650, 540, 330], tint: ['multiply', '#b7cfae', 0.7], base: '#62803f', out: '#1f3324', edge: '#4d5f34', pit: ['#22361f', '#34512c'], rim: '#4d5f34',
    wall: ['#6f9a4c', '#3f6632', '#22391f'], fence: ['tree', 'moss'] },
};
/* 선 물건 — f 그림 · c 시트에서 자를 네모(없으면 통째) · h 화면 높이 · tint 덧칠 */
const PROPS = {
  pillar: { f: 'kq-quest/props', c: [1146, 20, 244, 470], h: 128 }, broken: { f: 'kq-quest/props', c: [1658, 20, 244, 470], h: 112 },
  lantern: { f: 'kq-quest/props', c: [630, 20, 272, 470], h: 104 }, memorial: { f: 'village/memorial', h: 150 }, moss: { f: 'village/memorial', h: 124 },
  dragon: { f: 'wyvern-quest/gates', c: [40, 1110, 432, 424], h: 200 }, crystal: { f: 'dancer-quest/dq_crystal', h: 156 },
  snowrock: { f: 'wyvern-quest/rocks', c: [20, 90, 472, 422], h: 118, tint: ['screen', '#6f8ea6'] }, basalt: { f: 'wyvern-quest/rocks', c: [532, 90, 472, 422], h: 132, tint: ['multiply', '#8a5a4e'] },
  pine: { f: 'xmas/tree', c: [0, 0, 230, 384], h: 170 }, snowman: { f: 'ice-fishing/props/snowman', h: 84 },
  tree: { f: 'village/apple-tree', h: 210 }, giant: { f: 'village/apple-tree', h: 440 },
};
const sheets = {};   // 덧칠한 그림 조각 — 한 번만 만든다
function propImg(k) {
  if (sheets[k]) return sheets[k];
  const P = PROPS[k], im = mapImg(`${ROOT}/${P.f}.webp`);
  if (!im) return null;
  const [x, y, w, h] = P.c || [0, 0, im.naturalWidth, im.naturalHeight], kk = Math.min(1, P.h * 2.6 / h);
  const c = document.createElement('canvas'); c.width = Math.round(w * kk); c.height = Math.round(h * kk);
  const q = c.getContext('2d'); q.drawImage(im, x, y, w, h, 0, 0, c.width, c.height);
  if (P.tint) { q.globalCompositeOperation = P.tint[0]; q.fillStyle = P.tint[1]; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'destination-in'; q.drawImage(im, x, y, w, h, 0, 0, c.width, c.height); }
  return (sheets[k] = c);
}
const sizeOf = (o) => PROPS[o.k].h * (o.s || 1);
function drawProp(ctx, o) {
  const im = propImg(o.k), h = sizeOf(o);
  ctx.fillStyle = 'rgba(16,14,20,0.32)';
  ctx.beginPath(); ctx.ellipse(o.x, o.y + 3, (o.r || h * 0.2) * 1.35, (o.r || h * 0.2) * 0.62, 0, 0, Math.PI * 2); ctx.fill();
  if (im) { const w = h * im.width / im.height; ctx.drawImage(im, o.x - w / 2, o.y - h + h * 0.06 + (o.r || 0) * 0.3, w, h); return; }
  ctx.fillStyle = '#7d7a72'; ctx.fillRect(o.x - (o.r || 14), o.y - h * 0.6, (o.r || 14) * 2, h * 0.6);
}
// 벽 한 토막 — 곳마다 재질이 다르다
function drawWall(ctx, theme, b) {
  const [top, side, line] = LOOK[theme].wall, r = WALL_R, n = Math.abs(Math.round(b.x * 7 + b.y * 13)) % 5, hh = theme === 'forest' ? 30 : 34 + n * 5;
  ctx.fillStyle = 'rgba(16,14,20,0.3)'; ctx.beginPath(); ctx.ellipse(b.x, b.y + 5, r + 7, r * SQ + 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = line;
  if (theme === 'forest') {                             // 덤불 — 둥근 잎 뭉치
    ctx.fillStyle = side; ctx.beginPath(); ctx.ellipse(b.x, b.y - 10, r + 6, r + 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = top; [[-10, -22, 14], [11, -20, 13], [0, -32, 13]].forEach(([x, y, q]) => { ctx.beginPath(); ctx.arc(b.x + x, b.y + y, q, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = 'rgba(214,232,170,0.45)'; [[-13, -27], [7, -37], [14, -24]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(b.x + x, b.y + y, 4, 0, Math.PI * 2); ctx.fill(); });
    if (n < 2) { ctx.fillStyle = '#f1dfe6'; [[-6, -20], [10, -30]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(b.x + x, b.y + y, 3, 0, Math.PI * 2); ctx.fill(); }); }
    return;
  }
  if (theme === 'temple') {                             // 무너진 돌담 — 줄눈이 있는 네모 돌. 군데군데 윗돌이 빠졌다
    const w = r * 2 + 2, h = n ? 38 : 24, x = b.x - w / 2, y = b.y + 12;
    ctx.fillStyle = side; ctx.fillRect(x, y - h, w, h); ctx.strokeRect(x, y - h, w, h);
    ctx.beginPath(); ctx.moveTo(x, y - 13); ctx.lineTo(x + w, y - 13); ctx.moveTo(b.x + (n - 2) * 5, y - 13); ctx.lineTo(b.x + (n - 2) * 5, y); if (n) { ctx.moveTo(x, y - 26); ctx.lineTo(x + w, y - 26); ctx.moveTo(b.x - (n - 2) * 6, y - 26); ctx.lineTo(b.x - (n - 2) * 6, y - 13); } ctx.stroke();
    ctx.fillStyle = top; ctx.fillRect(x - 2, y - h - 22, w + 4, 24); ctx.strokeRect(x - 2, y - h - 22, w + 4, 24);
    ctx.fillStyle = 'rgba(104,128,70,0.75)'; if (n % 2) [[0, 7], [8, 5], [15, 4]].forEach(([d, q]) => { ctx.beginPath(); ctx.ellipse(x + 6 + n * 5 + d, y - h + 1, q, q * 0.7, 0, 0, Math.PI * 2); ctx.fill(); }); return;   // 모서리 이끼
  }
  const w = r + 3, d = r * SQ * 0.72;                  // 여섯모 기둥 토막 — 신전 돌 · 얼음 · 현무암
  const pts = [[-w, 0], [-w * 0.5, -d], [w * 0.5, -d], [w, 0], [w * 0.5, d], [-w * 0.5, d]];
  ctx.fillStyle = side; ctx.beginPath(); ctx.moveTo(b.x - w, b.y - hh); ctx.lineTo(b.x - w, b.y); ctx.lineTo(b.x - w * 0.5, b.y + d); ctx.lineTo(b.x + w * 0.5, b.y + d); ctx.lineTo(b.x + w, b.y); ctx.lineTo(b.x + w, b.y - hh); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(b.x - w * 0.5, b.y - hh + d, w, hh);
  ctx.fillStyle = top; ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](b.x + x, b.y - hh + y)); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (theme === 'lava') { ctx.strokeStyle = 'rgba(240,120,50,0.6)'; ctx.beginPath(); ctx.moveTo(b.x - 8, b.y + d - 3); ctx.lineTo(b.x - 3, b.y - 10); ctx.lineTo(b.x - 9, b.y - hh + d + 5); ctx.stroke(); }
}

/* ── 바닥 ── */
// 꺾은선 하나를 땅에 눕힌 굵은 선으로 — 판정 원들과 같은 폭
function stroke(ctx, pts, w) {
  ctx.save(); ctx.scale(1, SQ); ctx.lineWidth = w * 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y / SQ)); if (pts.length === 1) ctx.lineTo(pts[0][0] + 0.1, pts[0][1] / SQ); ctx.stroke(); ctx.restore();
}
const PAINT = { w: 1300, h: 820, k: 0.75 };   // 미리 칠해 두는 바닥 — 칸 가운데에서 가로 · 세로로 이만큼, k 배 크기
function paintFloor(R, tex) {
  const L = LOOK[R.theme], c = document.createElement('canvas'); c.width = PAINT.w * 2 * PAINT.k; c.height = PAINT.h * 2 * PAINT.k;
  const q = c.getContext('2d'); q.scale(PAINT.k, PAINT.k); q.translate(PAINT.w, PAINT.h);
  q.fillStyle = L.out; q.fillRect(-PAINT.w, -PAINT.h, PAINT.w * 2, PAINT.h * 2);
  q.save(); q.fillStyle = 'rgba(0,0,0,0.35)'; q.beginPath(); q.ellipse(0, 26, R.rx + 26, R.ry + 24, 0, 0, Math.PI * 2); q.fill();   // 칸이 떠 보이게 아래 그늘
  q.beginPath(); q.ellipse(0, 0, R.rx + 14, R.ry + 12, 0, 0, Math.PI * 2); q.fillStyle = L.base; q.fill(); q.clip();
  if (tex) {                                             // 무늬 — 거울처럼 뒤집어 이음새를 없앤다
    const [, x, y, w, h] = L.tex;
    for (let i = -Math.ceil(PAINT.w / w); i <= PAINT.w / w; i++) for (let j = -Math.ceil(PAINT.h / h); j <= PAINT.h / h; j++) {
      q.save(); q.translate((i + (i & 1)) * w, (j + (j & 1)) * h); q.scale(i & 1 ? -1 : 1, j & 1 ? -1 : 1); q.drawImage(tex, x, y, w, h, 0, 0, w + 0.6, h + 0.6); q.restore();
    }
    for (let i = 0; i < L.tint.length; i += 3) { q.globalCompositeOperation = L.tint[i]; q.globalAlpha = L.tint[i + 2]; q.fillStyle = L.tint[i + 1]; q.fillRect(-PAINT.w, -PAINT.h, PAINT.w * 2, PAINT.h * 2); }
    q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1;
  }
  // 걷는 속도가 다른 땅
  R.zones.forEach((z) => {
    const fast = z.k > 1, col = R.theme === 'river' ? (fast ? '150,214,240' : '250,253,255') : R.theme === 'lava' ? '24,18,18' : R.theme === 'forest' ? (fast ? '226,214,150' : '52,74,56') : '250,226,150';
    q.fillStyle = `rgba(${col},${fast ? 0.5 : 0.72})`; q.strokeStyle = `rgba(${fast ? '255,255,255' : '20,20,20'},0.35)`; q.lineWidth = 2;
    q.beginPath(); q.ellipse(z.x, z.y, z.rx, z.ry, 0, 0, Math.PI * 2); q.fill(); q.stroke();
    q.save(); q.beginPath(); q.ellipse(z.x, z.y, z.rx, z.ry, 0, 0, Math.PI * 2); q.clip();
    if (fast) {                                          // 빠른 땅 — 바깥쪽을 가리키는 겹화살
      q.strokeStyle = 'rgba(255,255,255,0.7)'; q.lineWidth = 5;
      [-1, 1].forEach((s) => [0, 1].forEach((i) => { const x = z.x + s * (24 + i * 26); q.beginPath(); q.moveTo(x, z.y - 16); q.lineTo(x + s * 16, z.y); q.lineTo(x, z.y + 16); q.stroke(); }));
    } else {                                             // 느린 땅 — 웅덩이 물결 · 재
      q.strokeStyle = R.theme === 'river' ? 'rgba(140,170,190,0.7)' : R.theme === 'lava' ? 'rgba(214,120,80,0.45)' : 'rgba(150,186,140,0.6)'; q.lineWidth = 2;
      for (let i = 0; i < 9; i++) { const x = z.x + Math.sin(i * 2.4) * z.rx * 0.7, y = z.y + Math.cos(i * 1.7) * z.ry * 0.7; q.beginPath(); q.ellipse(x, y, 15, 6, 0, 0.2, Math.PI * 1.2); q.stroke(); }
    }
    q.restore();
  });
  // 구덩이 · 강 · 용암
  const deep = R.theme === 'temple';
  R.pits.forEach((o) => { q.strokeStyle = L.rim; stroke(q, o.pts, o.r + 11); });
  R.pits.forEach((o) => { q.strokeStyle = L.pit[deep ? 1 : 0]; stroke(q, o.pts, o.r); });
  R.pits.forEach((o) => { q.strokeStyle = L.pit[deep ? 0 : 1]; if (deep) { q.save(); q.translate(0, 9); stroke(q, o.pts, o.r - 9); q.restore(); } else stroke(q, o.pts, o.r * 0.45); });
  (R.bridges || []).forEach((b) => {                    // 다리 — 가로로 건너는 널빤지
    q.fillStyle = 'rgba(16,30,44,0.4)'; q.fillRect(b.x - b.w / 2 + 6, b.y - b.h / 2 + 8, b.w, b.h);
    const n = Math.round(b.w / 21);
    for (let i = 0; i < n; i++) { q.fillStyle = i % 2 ? '#a98762' : '#9a7955'; q.fillRect(b.x - b.w / 2 + i * b.w / n, b.y - b.h / 2, b.w / n - 1, b.h); }
    q.fillStyle = '#6d5238'; [-1, 1].forEach((s) => q.fillRect(b.x - b.w / 2 - 6, b.y + s * b.h / 2 - 5, b.w + 12, 10));
    q.fillStyle = 'rgba(244,250,253,0.8)'; [-1, 1].forEach((s) => q.fillRect(b.x - b.w / 2 - 4, b.y + s * b.h / 2 - 5, b.w + 8, 3));
  });
  q.restore();
  q.strokeStyle = L.edge; q.lineWidth = 16; q.beginPath(); q.ellipse(0, 0, R.rx + 8, R.ry + 8, 0, 0, Math.PI * 2); q.stroke();
  q.strokeStyle = 'rgba(255,255,255,0.28)'; q.lineWidth = 2; q.beginPath(); q.ellipse(0, 0, R.rx, R.ry, 0, 0, Math.PI * 2); q.stroke();
  return c;
}
let floor = null;   // 마지막으로 칠한 한 곳만 남긴다
export function drawGuildFloor(ctx, R, time, view) {
  const L = LOOK[R.theme], tex = mapImg(`${ROOT}/story/ground/${L.tex[0]}.webp`);
  if (!floor || floor.id !== R.theme || floor.tex !== !!tex) floor = { id: R.theme, tex: !!tex, c: paintFloor(R, tex) };
  ctx.fillStyle = L.out; ctx.fillRect(view.x, view.y, view.w, view.h);
  ctx.drawImage(floor.c, R.x - PAINT.w, R.y - PAINT.h, PAINT.w * 2, PAINT.h * 2);
  if (R.theme === 'lava') {                              // 용암이 숨쉬듯 밝아진다
    ctx.save(); ctx.translate(R.x, R.y); ctx.beginPath(); ctx.ellipse(0, 0, R.rx, R.ry, 0, 0, Math.PI * 2); ctx.clip(); ctx.globalAlpha = 0.22 + 0.16 * Math.sin(time * 1.8); ctx.strokeStyle = '#ffd27a';
    R.pits.forEach((o) => stroke(ctx, o.pts, o.r * 0.7)); ctx.restore();
  } else if (R.theme === 'river') {                      // 물살
    ctx.save(); ctx.translate(R.x, R.y); ctx.beginPath(); ctx.ellipse(0, 0, R.rx, R.ry, 0, 0, Math.PI * 2); ctx.clip(); ctx.globalAlpha = 0.5; ctx.setLineDash([26, 60]); ctx.lineDashOffset = -time * 40; ctx.strokeStyle = '#d5eef8';
    R.pits.forEach((o) => stroke(ctx, o.pts, 1.6)); ctx.restore();
  }
}
/* 사람과 앞뒤를 가려 그릴 물건들 — 무너진 것은 뺀다. 칸 둘레 장식은 막지 않고 보이기만 한다 */
const fences = {};
export function guildProps(R, zk) {
  const up = (b) => blockUp(R, b, zk), F = LOOK[R.theme].fence;
  const fence = fences[R.theme] ||= Array.from({ length: 44 }, (_, i) => ({ i, a: i / 44 * Math.PI * 2 })).map(({ i, a }) => {
    const s = 0.62 + (i * 7 % 5) * 0.07;                // 아래쪽 것은 낮게 — 끝에 선 사람을 가리지 않는다
    return { k: F[i * 3 % 5 < 3 ? 0 : 1], x: R.x + Math.cos(a) * (R.rx + 52), y: R.y + Math.sin(a) * (R.ry + 34) + (Math.sin(a) > 0.2 ? 62 : 0), s: Math.sin(a) > 0.2 ? s * 0.72 : s };
  });
  return [...R.props.filter(up).map((prop) => ({ y: prop.y, prop })), ...R.wallAt.filter(up).map((wall) => ({ y: wall.y, wall })), ...fence.map((prop) => ({ y: prop.y, prop }))];
}
export function drawGuildProp(ctx, R, o, heroes) {
  ctx.save();
  const behind = (x, y, w, h) => heroes.some((q) => q && q.map === 'arena' && q.y < y && q.y > y - h && Math.abs(q.x - x) < w);   // 뒤에 사람이 있으면 비쳐 보인다
  if (o.wall) { if (behind(o.wall.x, o.y, WALL_R + 12, 62)) ctx.globalAlpha = 0.5; drawWall(ctx, R.theme, o.wall); }
  else {
    const p = o.prop, h = sizeOf(p);
    if (h > 100 && behind(p.x, p.y, h * 0.42, h)) ctx.globalAlpha = 0.45;
    drawProp(ctx, p);
  }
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
