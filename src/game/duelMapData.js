/* 자리를 고치면 python3 tools/pixel-arena.py 로 바닥 그림을 다시 뽑는다.
   4대4 전용 결투장 네 곳(12월 28일 사용자 「맵도 다양한 구조물과 독특한 지형」). 판정(rpg.js)과 그림(duelMapArt.js)이 같은 값을 쓴다.
   결투장 맵(MAPS.arena)의 칸 0~3 은 1대1 · 2대2, 그 뒤 칸은 4대4 만 쓴다. 자리는 칸 가운데가 0,0 인 땅 좌표(px).
   pits  못 건너는 곳(구덩이 · 강 · 용암) — 꺾은선 pts 를 반지름 r 로 두른다
   walls 못 지나는 벽 — 반지름 WALL_R 돌이 늘어선다
   props 선 물건 — k 그림(duelMapArt.js PROPS) · r 막는 반지름
   zones 걷는 속도가 바뀌는 땅 — k 배
   mir   한쪽만 적고 뒤집어 채운다(두 팀이 똑같은 땅): x 좌우 · xy 사방 · rot 반 바퀴
   구조물은 걷는 길만 막는다. 공격과 스킬은 지나간다 */
export const GUILD_SCALE = 1.2;   // 맵 크기 배율(12월 28일 사용자 「맵 크기 좀만 더 키워보자」). 아래 자리 · 땅 · 강 너비에 함께 곱한다. 선 물건과 벽 돌의 크기는 그대로
const up = (v) => Math.round(v * GUILD_SCALE);
export const GUILD_RING = { rx: up(1100), ry: up(640), spawn: up(640) };   // 1대1 칸은 820 × 560. 여덟 명이 싸우니 넓게. spawn — 가운데에서 팀이 서는 곳까지
export const WALL_R = 26;
const SQ = 0.78;   // 땅 눌림 — RPG.squash 와 같다(시험이 확인한다)
export const DUEL_THEMES = [
  { id: 'temple', name: '무너진 신전', mir: 'xy',
    pits: [{ r: 48, pts: [[-430, -330], [-230, -385]] }],
    walls: [[[-430, -80], [-430, 0]], [[-270, -170], [-170, -215]], [[-800, -250], [-720, -300]]],
    props: [{ k: 'altar', x: 0, y: 0, r: 46 }, { k: 'head', x: 0, y: -440, r: 58 }, { k: 'pillar', x: -170, y: -85, r: 22 },
      { k: 'broken', x: -560, y: -270, r: 22 }, { k: 'pillar', x: -330, y: -500, r: 22 }, { k: 'broken', x: -860, y: -110, r: 22 }],
    zones: [{ x: 0, y: -245, rx: 120, ry: 62, k: 1.3 }] },
  { id: 'river', name: '얼어붙은 강', mir: 'rot',
    pits: [{ r: 46, pts: [[95, -680], [60, -560], [72, -455]] }, { r: 46, pts: [[20, -265], [-34, -155]] }],
    bridges: [{ x: 46, y: -360, w: 210, h: 116 }, { x: 0, y: 0, w: 210, h: 236 }],
    walls: [[[-440, -210], [-400, -90]], [[-430, 130], [-350, 210]]],
    props: [{ k: 'crystal', x: -260, y: -330, r: 44 }, { k: 'crystal', x: -540, y: 340, r: 40 }, { k: 'snowrock', x: -760, y: -300, r: 52 },
      { k: 'snowrock', x: -200, y: 400, r: 44 }, { k: 'pine', x: -470, y: -440, r: 24 }, { k: 'pine', x: -800, y: 280, r: 24 }, { k: 'wreck', x: -880, y: 30, r: 30 }],
    zones: [{ x: -230, y: 0, rx: 150, ry: 92, k: 1.3 }, { x: -600, y: -380, rx: 130, ry: 66, k: 1.3 }, { x: -330, y: 420, rx: 120, ry: 62, k: 0.7 }] },
  { id: 'lava', name: '용암 분화구', mir: 'xy',
    pits: [{ r: 104, pts: [[0, 0]] }, { r: 36, pts: [[-400, -135], [-310, -225], [-185, -275]] }, { r: 40, pts: [[-930, -330], [-800, -380], [-690, -470]] }],
    walls: [[[-520, -50], [-520, 0]], [[-560, -330], [-480, -370]]],
    props: [{ k: 'ribs', x: 0, y: -450, r: 58 }, { k: 'spire', x: -340, y: -440, r: 44 }, { k: 'vent', x: -860, y: -120, r: 44 }],
    zones: [{ x: 0, y: -330, rx: 130, ry: 48, k: 0.7 }, { x: -270, y: 0, rx: 70, ry: 90, k: 0.7 }] },
  { id: 'forest', name: '거목의 숲', mir: 'xy',
    pits: [],
    walls: [[[-340, -270], [-340, -120]], [[-230, -340], [-110, -340]], [[-500, -330], [-500, -440]], [[-780, -240], [-700, -240]]],
    props: [{ k: 'giant', x: 0, y: 0, r: 64 }, { k: 'tree', x: -640, y: -420, r: 28 }, { k: 'tree', x: -890, y: -130, r: 28 }, { k: 'mushroom', x: -230, y: -500, r: 30 },
      { k: 'moss', x: -190, y: 0, r: 38 }, { k: 'lantern', x: -440, y: 0, r: 20 }],
    zones: [{ x: -200, y: -200, rx: 120, ry: 60, k: 0.6 }, { x: 0, y: -440, rx: 170, ry: 56, k: 1.3 }] },
];
// 뒤집은 짝까지 펼친다. 제자리에 겹치는 것은 한 번만
const flips = { x: [[1, 1], [-1, 1]], xy: [[1, 1], [-1, 1], [1, -1], [-1, -1]], rot: [[1, 1], [-1, -1]] };
const spread = (list, mir, move) => {
  const seen = new Set();
  return (list || []).flatMap((o) => flips[mir].map(([a, b]) => move(o, a, b)).filter((q) => { const k = JSON.stringify(q, (_, v) => (Object.is(v, -0) ? 0 : v)); return seen.has(k) ? false : seen.add(k); }));
};
const flipPts = (pts, a, b) => { const q = pts.map(([x, y]) => [up(x) * a + 0, up(y) * b + 0]); return pts.length > 1 && q[0][0] === q.at(-1)[0] && q[0][1] > q.at(-1)[1] ? q.reverse() : q; };
// 꺾은선을 따라 gap 간격으로 원을 놓는다 — 위아래는 땅 눌림만큼 촘촘히
const chain = (pts, r, gap, x0, y0) => pts.length < 2 ? [{ x: x0 + pts[0][0], y: y0 + pts[0][1], r }] : pts.slice(1).flatMap((q, i) => {
  const p = pts[i], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], (q[1] - p[1]) / SQ) / gap));
  return Array.from({ length: n + (i === pts.length - 2 ? 1 : 0) }, (_, j) => ({ x: x0 + p[0] + (q[0] - p[0]) * j / n, y: y0 + p[1] + (q[1] - p[1]) * j / n, r }));
});
export const guildRings = (x0, y, gap) => DUEL_THEMES.map((T, i) => {
  const x = x0 + i * gap, pt = (o, a, b) => ({ ...o, x: up(o.x) * a + 0, y: up(o.y) * b + 0 }), wide = (o, a, b) => { const q = pt(o, a, b); for (const k of ['rx', 'ry', 'w', 'h']) if (q[k]) q[k] = up(q[k]); return q; };
  const pits = spread(T.pits, T.mir, (o, a, b) => ({ r: up(o.r), pts: flipPts(o.pts, a, b) })), walls = spread(T.walls, T.mir, (o, a, b) => flipPts(o, a, b));
  const props = spread(T.props, T.mir, pt).map((o) => ({ ...o, x: x + o.x, y: y + o.y }));
  const wallAt = walls.flatMap((pts) => chain(pts, WALL_R, WALL_R * 1.7, x, y));
  return { x, y, ...GUILD_RING, theme: T.id, name: T.name, pits, props, wallAt, bridges: spread(T.bridges, T.mir, wide),
    zones: spread(T.zones, T.mir, wide), blocks: [...pits.flatMap((o) => chain(o.pts, o.r, o.r, x, y)), ...wallAt, ...props] };
});
// 줄어드는 벽에 닿은 구조물은 무너진다 — 벽과 구조물 사이에 사람이 끼거나 갇히지 않게(zk = duelZoneK)
export const blockUp = (R, b, zk) => zk >= 1 || Math.hypot((b.x - R.x) / R.rx, (b.y - R.y) / R.ry) + (b.r + 40) / R.ry <= zk;   // 40 — 구조물과 벽 사이로 한 사람(반지름 20)이 지나갈 틈
// 지금 서 있는 땅의 걷는 속도 배율
export function ringSpeed(R, h) {
  const z = R?.zones && R.zones.find((q) => Math.hypot((h.x - R.x - q.x) / q.rx, (h.y - R.y - q.y) / q.ry) <= 1);
  return z ? z.k : 1;
}
