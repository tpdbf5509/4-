/* ── 약초 채집물 · 채집 진행 막대 — 그림 파일 없이 코드로 그린다(빛깔은 alchemyData.js ALCH_MATS) ─────────────
   rpgArt.js drawRpg 가 앞뒤 차례(y)에 맞춰 부른다. 채집한 자리는 다시 날 때까지 흙더미만 남는다 */
import { ALCH_MAT_BY_ID, GATHER } from "./alchemyData.js";

// 풀 모양 — 종류마다 잎 수 · 높이 · 꽃
const LOOK = {
  herb: { leaves: 5, h: 18 },
  herb_red: { leaves: 5, h: 18 },
  herb_blue: { leaves: 5, h: 18 },
  life_flower: { leaves: 4, h: 16, bloom: "#f7d7e4" },
  wind_grass: { leaves: 7, h: 24, thin: 1 },
  shadow_grass: { leaves: 6, h: 20, thin: 1 },
  // 12월 26일 새 약초
  pig_mushroom: { leaves: 0, h: 16, cap: 1 },
  eagle_grass: { leaves: 8, h: 22, thin: 1 },
  star_flower: { leaves: 0, h: 24, art: "star" },
  power_root: { leaves: 0, h: 16, art: "root" },
  rune_moss: { leaves: 9, h: 10 },
  wisdom_leaf: { leaves: 4, h: 25 },
  clock_flower: { leaves: 5, h: 18, bloom: "#d9cbea" },
  dawn_lotus: { leaves: 7, h: 13, bloom: "#fbe3d8" },
  bear_fern: { leaves: 0, h: 24, art: "fern" },
  wind_bell: { leaves: 0, h: 24, art: "bell" },
  thorn_rose: { leaves: 0, h: 24, art: "rose" },
  moon_dew: { leaves: 0, h: 24, art: "moon" },
  frost_mint: { leaves: 0, h: 22, art: "mint" },
  gold_clover: { leaves: 0, h: 20, art: "clover" },
  crystal_orchid: { leaves: 0, h: 24, art: "crystal" },
  old_ginseng: { leaves: 0, h: 22, art: "ginseng" },
};

/* 모양이 따로 있는 약초 — (0, 0)이 땅, 위가 음수. c 는 그 약초 빛깔(ALCH_MATS) */
const STEM = "#4f6e45";
const line = (x, pts, w = 2, col = STEM) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(pts[0], pts[1]); x.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); x.stroke(); };
const oval = (x, cx, cy, a, b, r, col) => { x.fillStyle = col; x.beginPath(); x.ellipse(cx, cy, a, b, r, 0, Math.PI * 2); x.fill(); };
const poly = (x, pts, col) => { x.fillStyle = col; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); };
const ART = {
  star(x, c) {
    line(x, [0, 0, -2, -10, 0, -18]); oval(x, -6, -5, 5, 2.2, 0.5, STEM); oval(x, 6, -7, 5, 2.2, -0.5, STEM);
    poly(x, Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 4.2 : 10, a = -Math.PI / 2 + (i * Math.PI) / 5; return [Math.cos(a) * r, -20 + Math.sin(a) * r]; }), c);
    oval(x, 0, -20, 2.6, 2.6, 0, "#fbf3d2");
  },
  root(x, c) {
    line(x, [0, -10, -3, -16, -7, -20]); line(x, [0, -10, 3, -16, 6, -21]); oval(x, -8, -20, 4.5, 2.4, 0.6, "#5f7d4a"); oval(x, 7, -21, 4.5, 2.4, -0.6, "#5f7d4a");
    [[-12, 0, -9, -8], [-4, 2, -4, -6], [5, 2, 4, -6], [13, 0, 9, -8]].forEach(([a, b, u, v]) => line(x, [0, -11, u, v, a, b], 4.5, c));
    oval(x, 0, -11, 5, 4, 0, c); line(x, [-3, -12, 0, -10.5, 3, -12], 1, "rgba(60,30,20,0.4)");
  },
  fern(x, c) {
    [[-1, 11, 17], [1, 11, 17], [-1, 3, 25]].forEach(([s, w, h]) => { line(x, [0, 0, s * w * 0.2, -h * 0.8, s * w, -h], 3, c); x.strokeStyle = c; x.lineWidth = 2.6; x.beginPath(); x.arc(s * w, -h + 3.6, 3.6, -Math.PI / 2, s > 0 ? Math.PI * 0.8 : Math.PI * 0.2, s < 0); x.stroke(); });
    [[-5, -9, 0.7], [5, -9, -0.7], [-6, -15, 0.4], [4, -15, -0.4]].forEach(([a, b, r]) => oval(x, a, b, 3.6, 1.5, r, STEM));
  },
  bell(x, c) {
    line(x, [0, 0, -3, -26, 11, -20]); oval(x, -6, -5, 6, 2.2, 0.7, STEM);
    [[-1, -15], [5, -19], [11, -16]].forEach(([a, b]) => { x.fillStyle = c; x.beginPath(); x.moveTo(a - 1.5, b); x.quadraticCurveTo(a - 4, b + 3, a - 4.6, b + 8); x.lineTo(a + 4.6, b + 8); x.quadraticCurveTo(a + 4, b + 3, a + 1.5, b); x.fill(); oval(x, a, b + 8.6, 1.4, 1.4, 0, "#f3e7b8"); });
  },
  rose(x, c) {
    line(x, [0, 0, 2, -9, 0, -16], 2.6); poly(x, [[1, -5], [6, -7], [1, -8]], STEM); poly(x, [[0, -9], [-5, -11], [0, -12]], STEM);
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i * Math.PI * 2) / 7, p = (r, d) => [Math.cos(a + d) * r, -20 + Math.sin(a + d) * r]; poly(x, [p(11, 0), p(5, 0.55), p(1, 0), p(5, -0.55)], c); }
    oval(x, 0, -20, 4.2, 4.2, 0, "#a95d6a"); oval(x, 0, -20, 1.8, 1.8, 0, "#e2a3aa");
  },
  moon(x, c) {
    line(x, [0, 0, -4, -10, 0, -16]); oval(x, -6, -5, 5.5, 2.2, 0.5, STEM); oval(x, 5, -8, 5, 2, -0.6, STEM);
    x.fillStyle = c; x.beginPath(); x.arc(0, -21, 8.5, 0.25 * Math.PI, 1.75 * Math.PI); x.quadraticCurveTo(-4, -21, 6, -15); x.fill();
    oval(x, 3, -21, 1.8, 1.8, 0, "#fbf8dc");
  },
  mint(x, c) {
    line(x, [0, 0, 1, -10, 0, -21], 2.4);
    [[-4, 8], [-11, 6.5], [-17, 5]].forEach(([b, w]) => { oval(x, -w * 0.8, b - 1, w * 0.8, 3, 0.35, c); oval(x, w * 0.8, b - 1, w * 0.8, 3, -0.35, c); });
    oval(x, 0, -22, 2.6, 4, 0, c);
    x.strokeStyle = "#f2fbfa"; x.lineWidth = 1; [0, 1, 2].forEach((i) => { const a = (i * Math.PI) / 3; x.beginPath(); x.moveTo(9 - Math.cos(a) * 3.4, -18 - Math.sin(a) * 3.4); x.lineTo(9 + Math.cos(a) * 3.4, -18 + Math.sin(a) * 3.4); x.stroke(); });
  },
  clover(x, c) {
    [[0, -17, 1], [-10, -8, 0.7], [10, -8, 0.7]].forEach(([a, b, k]) => {
      line(x, [0, 0, a * 0.3, b * 0.6, a, b], 2);
      [-Math.PI / 2, Math.PI / 6, (Math.PI * 5) / 6].forEach((r) => { const u = a + Math.cos(r) * 5 * k, v = b + Math.sin(r) * 5 * k; oval(x, u - Math.sin(r) * 2 * k, v + Math.cos(r) * 2 * k, 4 * k, 3.4 * k, r, c); oval(x, u + Math.sin(r) * 2 * k, v - Math.cos(r) * 2 * k, 4 * k, 3.4 * k, r, c); });
      oval(x, a, b, 1.3 * k, 1.3 * k, 0, "#fbf0c0");
    });
  },
  crystal(x, c) {
    line(x, [0, 0, 3, -9, 0, -17]); oval(x, -7, -3, 8, 2.2, 0.4, STEM); oval(x, 7, -3, 8, 2.2, -0.4, STEM);
    [-Math.PI / 2, -2.75, -0.4, 2.3, 0.85].forEach((a, i) => { const u = Math.cos(a), v = Math.sin(a), L = i ? 10 : 12, q = [[0, 0], [u * L * 0.55 - v * 3.4, v * L * 0.55 + u * 3.4], [u * L, v * L], [u * L * 0.55 + v * 3.4, v * L * 0.55 - u * 3.4]].map(([p, r]) => [p, r - 19]); poly(x, q, c); poly(x, [q[0], q[1], q[2]], "rgba(255,255,255,0.35)"); });
    oval(x, 0, -19, 2, 2, 0, "#f7f1ff");
  },
  ginseng(x, c) {
    line(x, [0, -12, 0, -17, 0, -20]); [-1, 0, 1].forEach((s) => oval(x, s * 6, -21 - (s ? 0 : 3), 5, 2.4, s ? s * -0.5 : Math.PI / 2, "#5f7d4a")); [[-2, -25], [2, -25], [0, -27]].forEach(([a, b]) => oval(x, a, b, 1.8, 1.8, 0, "#c9685c"));
    line(x, [-2, -4, -5, -1, -7, 2], 4, c); line(x, [2, -4, 5, -1, 7, 2], 4, c); line(x, [-3, -9, -8, -9, -11, -5], 2.4, c); line(x, [3, -9, 8, -9, 11, -5], 2.4, c);
    oval(x, 0, -8, 5, 6, 0, c); [-10, -7].forEach((b) => line(x, [-3, b, 0, b + 1, 3, b], 0.8, "rgba(90,60,30,0.45)"));
  },
};

const SCALE = 1.4;                                  // 사람 키에 맞춘 크기
export function drawHerb(ctx, n, up, time) {
  const { x, y } = n;
  ctx.save();
  ctx.translate(x, y); ctx.scale(SCALE, SCALE); ctx.translate(-x, -y);
  // 그림자
  ctx.fillStyle = "rgba(20,24,16,0.28)";
  ctx.beginPath(); ctx.ellipse(x, y + 2, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
  if (!up) {                                        // 채집한 자리 — 흙더미
    ctx.fillStyle = "#7a6a52";
    ctx.beginPath(); ctx.ellipse(x, y, 11, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }
  const m = ALCH_MAT_BY_ID[n.kind] || { color: "#8fc48a" };
  const L = LOOK[n.kind] || LOOK.herb;
  const sway = Math.sin(time * 1.6 + n.i) * 1.5;
  ctx.lineCap = "round";
  for (let k = 0; k < L.leaves; k++) {
    const a = -Math.PI / 2 + (k - (L.leaves - 1) / 2) * 0.42;
    const len = L.h * (0.75 + 0.25 * Math.cos(k * 1.7));
    const ex = x + Math.cos(a) * len + sway, ey = y + Math.sin(a) * len;
    ctx.strokeStyle = "#4f6e45";
    ctx.lineWidth = L.thin ? 2 : 3;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + (ex - x) * 0.3, y - len * 0.5, ex, ey); ctx.stroke();
    ctx.fillStyle = m.color;
    ctx.beginPath(); ctx.ellipse(ex, ey, L.thin ? 2.5 : 4.5, L.thin ? 6 : 7, a + Math.PI / 2, 0, Math.PI * 2); ctx.fill();
  }
  if (L.cap) {                                      // 버섯 — 큰 것과 작은 것
    [[0, 1], [11, 0.6]].forEach(([dx, k]) => {
      ctx.fillStyle = "#efe2cc";
      ctx.fillRect(x + dx - 4 * k, y - 11 * k, 8 * k, 11 * k);
      ctx.fillStyle = m.color;
      ctx.beginPath(); ctx.ellipse(x + dx, y - 11 * k, 12 * k, 9 * k, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#fbf0e2";
      ctx.beginPath(); ctx.arc(x + dx - 4 * k, y - 15 * k, 1.8 * k, 0, Math.PI * 2); ctx.arc(x + dx + 4 * k, y - 14 * k, 1.5 * k, 0, Math.PI * 2); ctx.fill();
    });
  }
  if (L.art) { ctx.save(); ctx.translate(x, y); ctx.rotate(sway * 0.02); ART[L.art](ctx, m.color); ctx.restore(); }
  if (L.bloom) {
    ctx.fillStyle = L.bloom;
    ctx.beginPath(); ctx.arc(x + sway, y - L.h - 2, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f3d27f";
    ctx.beginPath(); ctx.arc(x + sway, y - L.h - 2, 2, 0, Math.PI * 2); ctx.fill();
  }
  // 반짝임 — 채집할 수 있다는 표시(약하게)
  const tw = (Math.sin(time * 3 + n.i * 2) + 1) / 2;
  ctx.globalAlpha = 0.35 + tw * 0.45;
  ctx.fillStyle = "#fff6d8";
  ctx.beginPath(); ctx.arc(x + 10, y - L.h - 6 + tw * 3, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// 내 곁의 채집물 이름표 — 가까이 갔을 때만
export function drawHerbLabel(ctx, n) {
  const m = ALCH_MAT_BY_ID[n.kind];
  if (!m) return;
  ctx.save();
  ctx.font = "600 12px 'Gowun Dodum', sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const w = ctx.measureText(m.name).width + 14;
  ctx.fillStyle = "rgba(40,30,20,0.72)";
  ctx.fillRect(n.x - w / 2, n.y - 50, w, 18);
  ctx.strokeStyle = "rgba(233,211,154,0.6)"; ctx.lineWidth = 1;
  ctx.strokeRect(n.x - w / 2 + 0.5, n.y - 49.5, w - 1, 17);
  ctx.fillStyle = "#f2e6cc";
  ctx.fillText(m.name, n.x, n.y - 41);
  ctx.restore();
}

// 채집 진행 막대 — 머리 위. t 는 남은 초, at 은 스냅샷을 받은 때(손님)
export function drawGatherBar(ctx, h) {
  const s = h.gath;
  if (!s) return;
  const left = s.at ? s.t - (Date.now() - s.at) / 1000 : s.t;   // 손님은 받은 때부터 이 기기 시계로 줄인다
  const p = Math.max(0, Math.min(1, 1 - left / GATHER.time));
  const w = 46, x = h.x - w / 2, y = h.y - 104;
  ctx.save();
  ctx.fillStyle = "rgba(40,30,20,0.75)";
  ctx.fillRect(x - 1, y - 1, w + 2, 7);
  ctx.fillStyle = "#a8c89a";
  ctx.fillRect(x, y, w * p, 5);
  ctx.strokeStyle = "rgba(233,211,154,0.7)"; ctx.lineWidth = 1;
  ctx.strokeRect(x - 0.5, y - 0.5, w + 1, 6);
  ctx.restore();
}
