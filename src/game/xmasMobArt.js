/* ── 1200~1600레벨 크리스마스 몹 코드 그림(12월 15일) ─────────────
   highArt.js SHAPES 에 더해 쓴다. 오른쪽을 보고 발밑이 (0,0), 크기 1 에서 키 약 70px.
   v: 0 일반 · 1 정예 · 2 보스. c: [본색, 그늘, 빛] (highData.js HIGH_ART.look).
   그림 파일(rpg/high/<지역>-mobs.webp)이 생기기 전까지 쓰는 임시 그림 — 산타는 그리지 않는다(사용자 지시) */

const TAU = Math.PI * 2;
const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
const ell = (ctx, x, y, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill(); };
const poly = (ctx, pts, c) => { ctx.fillStyle = c; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
const limb = (ctx, x0, y0, x1, y1, w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
// 빛나는 눈 — 둘레 번짐 + 가운데 점
const glowEye = (ctx, x, y, r, c) => { ell(ctx, x, y, r * 2.2, r * 2.2, rgba(c, 0.25)); ell(ctx, x, y, r, r, c); };
// 톱니 이빨 줄 — (x0,y)에서 (x1,y)까지, 아래(dir 1) 또는 위(-1)로
const teeth = (ctx, x0, x1, y, h, n, dir = 1, c = "#f4efe4") => {
  const w = (x1 - x0) / n;
  for (let k = 0; k < n; k++) poly(ctx, [[x0 + k * w, y], [x0 + (k + 0.5) * w, y + h * dir], [x0 + (k + 1) * w, y]], c);
};

export const XMAS_SHAPES = {
  // 이빨 난 선물 상자 · 리본 미믹 · 판도라 — 뚜껑이 들썩이며 안쪽에 이빨과 눈
  gift(ctx, c, v, ph, moving) {
    const hop = moving ? Math.abs(Math.sin(ph)) * 6 : 0, open = 6 + Math.max(0, Math.sin(ph * 0.8)) * (v === 2 ? 12 : 7);
    const W = v === 2 ? 26 : 22, H = v === 2 ? 30 : 26;
    ctx.save(); ctx.translate(0, -hop);
    ctx.fillStyle = c[1]; ctx.fillRect(-W, -H, W * 2, H);                 // 몸통
    ctx.fillStyle = c[0]; ctx.fillRect(-W + 2, -H + 2, W * 2 - 4, H - 4);
    ctx.fillStyle = c[2]; ctx.fillRect(-4, -H, 8, H);                     // 리본 세로
    ell(ctx, 0, -H, 9, 6, "#2a0c10");                                     // 입 속 어둠
    ctx.fillStyle = "#2a0c10"; ctx.fillRect(-W + 3, -H - open, W * 2 - 6, open);
    teeth(ctx, -W + 3, W - 3, -H, -5, 8, -1);                             // 아래 이빨
    glowEye(ctx, 6, -H - open * 0.55, 2.2, "#ff4a3a"); glowEye(ctx, 15, -H - open * 0.55, 2.2, "#ff4a3a");
    ctx.save(); ctx.translate(-W, -H - open); ctx.rotate(-0.12 - open * 0.006);   // 뚜껑
    ctx.fillStyle = c[1]; ctx.fillRect(-2, -10, W * 2 + 4, 10); ctx.fillStyle = c[0]; ctx.fillRect(0, -8, W * 2, 7);
    teeth(ctx, 2, W * 2 - 2, 0, 5, 8, 1);
    ctx.fillStyle = c[2]; ctx.fillRect(W - 4, -10, 8, 10);
    ell(ctx, W - 8, -14, 7, 5, c[2]); ell(ctx, W + 8, -14, 7, 5, c[2]);     // 리본 매듭
    ctx.restore();
    if (v >= 1) for (let k = 0; k < 2; k++) {                             // 리본 촉수
      ctx.strokeStyle = c[2]; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W * (k ? 1 : -1), -H * 0.6);
      ctx.quadraticCurveTo(W * (k ? 1.8 : -1.8), -H + Math.sin(ph + k) * 10, W * (k ? 2.2 : -2.2), -8 + Math.cos(ph + k) * 6); ctx.stroke();
    }
    if (v === 2) { ctx.fillStyle = rgba("#f0d080", 0.35 + Math.sin(ph * 2) * 0.15); ctx.fillRect(-W + 4, -H - open + 2, W * 2 - 8, open - 2); }
    ctx.restore();
  },
  // 붉은 눈의 루돌프 · 뿔 꺾인 루돌프 · 크림슨 — 마른 몸 · 갈라진 뿔 · 빛나는 붉은 코
  reindeer(ctx, c, v, ph, moving) {
    const sw = moving ? Math.sin(ph) * 6 : 0;
    limb(ctx, -18, -24, -22 - sw, 0, 4, c[1]); limb(ctx, 16, -24, 20 + sw, 0, 4, c[1]);
    limb(ctx, -10, -24, -8 + sw, 0, 4, c[0]); limb(ctx, 22, -24, 26 - sw, 0, 4, c[0]);
    ell(ctx, 0, -32, 28, 13, c[0]);
    ctx.strokeStyle = rgba("#000000", 0.25); ctx.lineWidth = 1.5;          // 드러난 갈비
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-8 + k * 6, -40); ctx.lineTo(-10 + k * 6, -24); ctx.stroke(); }
    poly(ctx, [[20, -38], [30, -58], [38, -56], [30, -34]], c[0]);         // 목
    poly(ctx, [[28, -60], [48, -58], [52, -52], [32, -50]], c[0]);         // 머리
    teeth(ctx, 34, 50, -52, 4, 4, 1);
    glowEye(ctx, 36, -58, 2, "#ff3a2a");
    const nose = 3 + Math.sin(ph * 3) * 0.8 + (v === 2 ? 1.5 : 0);
    ell(ctx, 53, -55, nose * 2.6, nose * 2.6, rgba(c[2], 0.3)); ell(ctx, 53, -55, nose, nose, c[2]);
    const horn = (x, s, broken) => {                                       // 갈라진 뿔
      limb(ctx, x, -60, x - 6 * s, -76 * s - 2, 3, c[1]);
      if (!broken) { limb(ctx, x - 3 * s, -68 * s, x - 12 * s, -74 * s, 2.5, c[1]); limb(ctx, x - 6 * s, -76 * s, x - 2 * s, -86 * s, 2.5, c[1]); limb(ctx, x - 6 * s, -76 * s, x - 16 * s, -84 * s, 2.5, c[1]); }
    };
    horn(32, v === 2 ? 1.25 : 1, false); horn(38, v === 2 ? 1.2 : 1, v === 1);
    limb(ctx, -26, -34, -34, -40, 3, c[1]);                                 // 꼬리
    if (v >= 1) { ctx.strokeStyle = "#5a3a20"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(20, -38); ctx.lineTo(-20, -36); ctx.stroke(); ell(ctx, 4, -34, 3.5, 3.5, "#e8c070"); }   // 끊어진 마구 · 방울
    if (v === 2) for (let k = 0; k < 3; k++) limb(ctx, 24 + k * 8, -50, 24 + k * 8, -44 + Math.sin(ph + k) * 3, 2, "#9a1a1a");   // 흐르는 핏자국
  },
  // 크리스마스 엘프 · 감독 엘프 · 공방장 징글 — 뾰족 모자 · 뾰족 귀 · 찢어진 웃음 · 칼
  elf(ctx, c, v, ph, moving) {
    const sw = moving ? Math.sin(ph * 1.3) * 5 : 0, s = v === 2 ? 1.15 : 1;
    limb(ctx, -4, -20, -6 - sw, 0, 5, "#d04a40"); limb(ctx, 4, -20, 6 + sw, 0, 5, "#f2eee8");   // 줄무늬 다리
    poly(ctx, [[-12, -20], [12, -20], [9, -42 * s], [-9, -42 * s]], c[0]);  // 웃옷
    ctx.fillStyle = "#3a2a1a"; ctx.fillRect(-11, -26, 22, 4); ell(ctx, 0, -24, 3, 2.5, "#e8c070");   // 띠
    ell(ctx, 2, -50 * s, 11, 10, "#f0d0b8");                                // 얼굴
    poly(ctx, [[10, -52 * s], [22, -60 * s], [12, -46 * s]], "#f0d0b8");    // 뾰족 귀
    poly(ctx, [[-10, -54 * s], [14, -54 * s], [-12, -78 * s - Math.sin(ph) * 3]], c[2]);   // 모자
    ctx.fillStyle = "#f2eee8"; ctx.fillRect(-11, -57 * s, 26, 4); ell(ctx, -12, -78 * s - Math.sin(ph) * 3, 3.2, 3.2, "#f2eee8");
    glowEye(ctx, 6, -52 * s, 1.7, "#f0e040"); glowEye(ctx, 0, -52 * s, 1.7, "#f0e040");
    ctx.strokeStyle = "#3a0a0a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(3, -47 * s, 6, 0.1, Math.PI - 0.3); ctx.stroke();   // 찢어진 웃음
    teeth(ctx, -2, 9, -45 * s, 2.5, 4, 1);
    limb(ctx, 9, -36, 20, -32, 4, c[0]);
    ctx.fillStyle = "#c8ccd4"; poly(ctx, [[20, -34], [36, -40], [21, -30]], "#c8ccd4");   // 칼
    if (v >= 1) { limb(ctx, -9, -36, -20, -26, 4, c[0]); ctx.fillStyle = "#e8e0d0"; ctx.fillRect(-28, -30, 10, 12); }   // 서판
    if (v === 2) { poly(ctx, [[-8, -66 * s], [-4, -74 * s], [0, -66 * s], [4, -74 * s], [8, -66 * s]], "#e8c070"); ell(ctx, -16, -40, 6, 6, rgba("#c8a060", 0.9)); limb(ctx, -16, -40, -16, -52, 2, "#8a7040"); }   // 톱니 관 · 태엽
  },
  // 진저브레드 맨 · 쿠키 기사 · 진저골렘 — 둥근 머리 · 설탕 줄 · 물린 자국
  ginger(ctx, c, v, ph, moving) {
    const sw = moving ? Math.sin(ph * 1.2) * 6 : 0;
    limb(ctx, -6, -22, -10 - sw, -2, 9, c[0]); limb(ctx, 6, -22, 10 + sw, -2, 9, c[0]);
    ell(ctx, 0, -32, 13, 16, c[0]);
    limb(ctx, -10, -40, -22, -30 + sw * 0.5, 8, c[0]); limb(ctx, 10, -40, 22, -48 - sw * 0.5, 8, c[0]);
    ell(ctx, 0, -58, 13, 12, c[0]);
    ctx.fillStyle = c[1]; ctx.beginPath(); ctx.arc(-11, -64, 5, 0, TAU); ctx.fill();   // 물린 자국
    ctx.strokeStyle = c[2]; ctx.lineWidth = 2;                             // 설탕 줄
    ctx.beginPath(); ctx.moveTo(-6, -24); for (let k = 0; k < 4; k++) ctx.lineTo(-6 + k * 4 + 2, k % 2 ? -26 : -22); ctx.stroke();
    [-38, -31].forEach((y) => ell(ctx, 0, y, 2.5, 2.5, "#d84a50"));        // 단추 젤리
    ctx.strokeStyle = c[2]; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(1, -63); ctx.lineTo(6, -60); ctx.moveTo(11, -63); ctx.lineTo(7, -60); ctx.stroke();   // 화난 눈썹
    glowEye(ctx, 4, -58, 1.6, "#ff5a3a"); glowEye(ctx, 9, -58, 1.6, "#ff5a3a");
    ctx.beginPath(); ctx.moveTo(1, -52); ctx.quadraticCurveTo(6, -55, 11, -52); ctx.stroke();
    if (v >= 1) { ctx.fillStyle = rgba(c[2], 0.85); ctx.fillRect(-12, -44, 24, 8); limb(ctx, 22, -48, 40, -62, 3, "#f0e8e0"); limb(ctx, 22, -48, 40, -62, 1.5, "#d84a50"); }   // 설탕 갑옷 · 사탕 칼
    if (v === 2) { ctx.strokeStyle = rgba(c[1], 0.9); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-4, -46); ctx.lineTo(2, -36); ctx.lineTo(-2, -26); ctx.stroke(); for (let k = 0; k < 4; k++) limb(ctx, -10 + k * 6, -46, -10 + k * 6, -42 + Math.sin(ph + k) * 2, 2, c[2]); }   // 금 · 흘러내린 설탕
  },
  // 눈사람 파수꾼 · 고드름 눈사람 · 블리자드 — 세 덩이 · 숯 이빨 · 파란 눈빛 · 나뭇가지 팔
  snowman(ctx, c, v, ph, moving) {
    const sl = moving ? Math.sin(ph) * 2 : 0;
    ell(ctx, sl, -14, 20, 15, c[1]); ell(ctx, sl, -16, 18, 13, c[0]);
    ell(ctx, sl * 0.6, -38, 15, 12, c[1]); ell(ctx, sl * 0.6, -39, 13.5, 10.5, c[0]);
    ell(ctx, 0, -58, 11, 10, c[1]); ell(ctx, 0, -59, 10, 9, c[0]);
    glowEye(ctx, 2, -62, 2, c[2]); glowEye(ctx, 8, -61, 2, c[2]);
    for (let k = 0; k < 5; k++) ell(ctx, -2 + k * 3, -54 + Math.abs(k - 2) * 0.8, 1.3, 1.6, "#1e1e24");   // 숯 이빨
    poly(ctx, [[9, -59], [20, -57], [9, -56]], "#d0702a");                // 당근
    ctx.fillStyle = "#8a2a30"; ctx.fillRect(-11, -50, 22, 4); ctx.fillRect(-8, -50, 5, 12);   // 목도리
    limb(ctx, 12, -40, 28, -48 + Math.sin(ph) * 3, 2.5, "#5a4030"); limb(ctx, 22, -45, 26, -54, 2, "#5a4030");
    limb(ctx, -12, -40, -26, -32, 2.5, "#5a4030");
    if (v >= 1) for (let k = 0; k < 5; k++) poly(ctx, [[-12 + k * 6, -28], [-10 + k * 6, -18 - (k % 2) * 4], [-8 + k * 6, -28]], rgba("#cfe4f0", 0.9));   // 고드름
    if (v === 2) { for (let k = 0; k < 5; k++) poly(ctx, [[-10 + k * 5, -66], [-8 + k * 5, -78 - (k % 2) * 6], [-6 + k * 5, -66]], "#bfe0f4"); ell(ctx, 0, -38, 24, 22, rgba(c[2], 0.12 + Math.sin(ph * 2) * 0.06)); }   // 얼음 관 · 냉기
  },
  // 살아난 트리 · 전구 트리 · 이그드라 — 층층 가지 · 뿌리 다리 · 나무 속 눈과 입
  xtree(ctx, c, v, ph, moving) {
    const sw = moving ? Math.sin(ph) * 4 : 0, s = v === 2 ? 1.1 : 1;
    limb(ctx, -6, -12, -12 - sw, 0, 5, "#5a3a26"); limb(ctx, 6, -12, 12 + sw, 0, 5, "#5a3a26");
    ctx.fillStyle = "#5a3a26"; ctx.fillRect(-5, -18, 10, 8);
    [[-18, 24, -16], [-34, 20, -14], [-48, 15, -12]].forEach(([y, w, h]) => {
      poly(ctx, [[-w * s, y * s], [w * s, y * s], [0, (y + h * 2.2) * s]], c[1]);
      poly(ctx, [[-w * s + 3, y * s - 2], [w * s - 3, y * s - 2], [0, (y + h * 2.2) * s + 3]], c[0]);
    });
    glowEye(ctx, -2, -40 * s, 2, "#ffd040"); glowEye(ctx, 7, -40 * s, 2, "#ffd040");
    ctx.fillStyle = "#1a0a06"; ctx.beginPath(); ctx.ellipse(3, -28 * s, 8, 3.5, 0, 0, TAU); ctx.fill();
    teeth(ctx, -4, 10, -31 * s, 3, 5, 1, "#e8dcc0");
    limb(ctx, 18 * s, -30, 32, -38 + Math.sin(ph) * 4, 3, "#5a3a26");       // 가지 팔
    const bulbs = ["#e05a50", "#f0c860", "#6ab0e0", "#e8a0d0"];
    for (let k = 0; k < (v >= 1 ? 9 : 4); k++) { const a = k * 1.7, x = Math.sin(a) * 14 * s, y = -22 - k * 4.5; ell(ctx, x, y * s, 2.4, 2.4, bulbs[k % 4]); if (v >= 1 && Math.sin(ph * 3 + k) > 0) ell(ctx, x, y * s, 5, 5, rgba(bulbs[k % 4], 0.3)); }
    if (v === 2) { const st = 6 + Math.sin(ph * 2) * 1.5; poly(ctx, Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? st * 0.45 : st, a = -Math.PI / 2 + (k / 10) * TAU; return [Math.cos(a) * r, -82 * s + Math.sin(a) * r]; }), c[2]); ell(ctx, 0, -82 * s, 12, 12, rgba("#ff4a3a", 0.25)); }   // 성난 별
  },
  // 사탕 지팡이 골렘 · 박하 사탕 정령(정예는 떠 있는 소용돌이) · 사탕 여왕
  candy(ctx, c, v, ph, moving) {
    if (v === 1) {                                                         // 박하 사탕 정령
      const f = Math.sin(ph * 0.8) * 4, y = -40 + f;
      ell(ctx, 0, y, 18, 18, c[0]);
      for (let k = 0; k < 6; k++) { ctx.fillStyle = c[1]; ctx.beginPath(); ctx.moveTo(0, y); ctx.arc(0, y, 18, ph * 0.6 + (k / 6) * TAU, ph * 0.6 + (k / 6) * TAU + 0.5); ctx.closePath(); ctx.fill(); }
      ell(ctx, 0, y, 6, 6, c[0]); glowEye(ctx, -4, y - 2, 1.8, c[2]); glowEye(ctx, 4, y - 2, 1.8, c[2]);
      ell(ctx, 0, 0, 12, 3, rgba(c[2], 0.25));
      return;
    }
    const sw = moving ? Math.sin(ph) * 4 : 0, s = v === 2 ? 1.12 : 1;
    const cane = (x0, y0, x1, y1, w) => { limb(ctx, x0, y0, x1, y1, w, c[0]); ctx.setLineDash([4, 4]); limb(ctx, x0, y0, x1, y1, w, c[1]); ctx.setLineDash([]); };
    cane(-6, -22, -8 - sw, 0, 7); cane(6, -22, 8 + sw, 0, 7);
    ctx.fillStyle = c[0]; ctx.fillRect(-14, -50 * s, 28, 30 * s);
    ctx.fillStyle = c[1]; for (let k = 0; k < 4; k++) poly(ctx, [[-14, -48 * s + k * 8], [14, -52 * s + k * 8], [14, -48 * s + k * 8], [-14, -44 * s + k * 8]], c[1]);
    ell(ctx, 0, -60 * s, 10, 9, c[0]); glowEye(ctx, 3, -61 * s, 2, c[2]); glowEye(ctx, -4, -61 * s, 2, c[2]);
    ctx.strokeStyle = c[1]; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(24, -54 * s, 8, Math.PI, 0); ctx.stroke();   // 갈고리 팔
    cane(14, -44 * s, 32, -54 * s, 6);
    cane(-14, -44 * s, -24, -28, 6);
    if (v === 2) {                                                         // 사탕 여왕 — 관 · 녹아 흐르는 사탕
      poly(ctx, [[-9, -68 * s], [-6, -78 * s], [-2, -70 * s], [2, -80 * s], [6, -70 * s], [9, -78 * s], [11, -68 * s]], "#f0c860");
      for (let k = 0; k < 5; k++) limb(ctx, -12 + k * 6, -22, -12 + k * 6, -16 + Math.abs(Math.sin(ph + k)) * 8, 4, rgba(c[1], 0.85));
    }
  },
  // 호두까기 병정 · 종지기 망령(정예) · 크람푸스(보스)
  nutcracker(ctx, c, v, ph, moving) {
    if (v === 1) {                                                         // 종지기 망령 — 떠 있는 누더기 · 큰 종
      const f = Math.sin(ph * 0.7) * 3;
      poly(ctx, [[-16, -52 + f], [16, -52 + f], [20, -12 + f], [8, -6], [0, -12 + f], [-10, -4], [-20, -12 + f]], rgba("#3a3440", 0.9));
      ell(ctx, 2, -58 + f, 11, 11, "#2a2630"); glowEye(ctx, 6, -59 + f, 2.2, "#e8c070");
      limb(ctx, 12, -44 + f, 26, -40 + f, 3, "#2a2630");
      const sw = Math.sin(ph * 2) * 0.35;
      ctx.save(); ctx.translate(28, -42 + f); ctx.rotate(sw);
      poly(ctx, [[-7, 0], [7, 0], [11, 16], [-11, 16]], c[2]); ell(ctx, 0, 17, 3, 3, "#6a5a3a"); ctx.restore();
      return;
    }
    if (v === 2) {                                                         // 크람푸스 — 염소 뿔 · 긴 혀 · 쇠사슬 · 자작나무 회초리
      const sw = moving ? Math.sin(ph) * 4 : 0;
      limb(ctx, -6, -26, -10 - sw, 0, 7, "#2a2226"); limb(ctx, 6, -26, 12 + sw, 0, 7, "#2a2226");
      poly(ctx, [[-12, 0], [-6, 0], [-9, -6]], "#1a1418"); poly(ctx, [[9, 0], [15, 0], [12, -6]], "#1a1418");   // 굽
      ell(ctx, 0, -42, 17, 20, "#3a2e30");
      for (let k = 0; k < 7; k++) limb(ctx, -14 + k * 4.5, -56, -16 + k * 4.5, -30, 2, "#2a2024");   // 털
      ell(ctx, 4, -66, 11, 11, "#4a3a3a");
      ctx.strokeStyle = "#d8ccb8"; ctx.lineWidth = 4; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-2, -72); ctx.quadraticCurveTo(-14, -90, -4, -96); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, -74); ctx.quadraticCurveTo(14, -92, 24, -94); ctx.stroke();
      glowEye(ctx, 6, -68, 2.2, "#ff2a1a"); glowEye(ctx, 12, -67, 2.2, "#ff2a1a");
      limb(ctx, 12, -60, 20, -50 + Math.sin(ph * 2) * 3, 3, "#c84a5a");    // 긴 혀
      teeth(ctx, 4, 16, -61, 3, 4, 1);
      ctx.strokeStyle = "#8a8890"; ctx.lineWidth = 2; ctx.setLineDash([3, 2]);   // 쇠사슬
      ctx.beginPath(); ctx.moveTo(-14, -48); ctx.quadraticCurveTo(-2, -36, 14, -48); ctx.moveTo(14, -44); ctx.quadraticCurveTo(28, -30 + sw, 26, -10); ctx.stroke(); ctx.setLineDash([]);
      limb(ctx, -14, -48, -28, -60, 4, "#3a2e30");
      for (let k = 0; k < 4; k++) limb(ctx, -28, -60, -38 - k * 2, -80 + k * 5, 1.5, "#d8ccb0");   // 회초리
      ctx.strokeStyle = c[2]; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -38, 6, 0, TAU); ctx.stroke(); ell(ctx, 0, -32, 3, 3, c[2]);   // 목의 종
      return;
    }
    const sw = moving ? Math.sin(ph) * 4 : 0;                              // 호두까기 병정
    limb(ctx, -4, -24, -6 - sw, 0, 6, "#f2eee8"); limb(ctx, 4, -24, 6 + sw, 0, 6, "#f2eee8");
    ctx.fillStyle = "#1e1a1e"; ctx.fillRect(-9, -5, 8, 5); ctx.fillRect(2, -5, 8, 5);
    ctx.fillStyle = c[0]; ctx.fillRect(-11, -50, 22, 28);
    ctx.fillStyle = c[2]; ctx.fillRect(-1, -50, 2, 28); ctx.fillRect(-13, -50, 6, 4); ctx.fillRect(7, -50, 6, 4);
    ctx.fillStyle = "#f0d0b8"; ctx.fillRect(-8, -64, 16, 14);              // 얼굴
    ctx.fillStyle = "#e8e4dc"; ctx.fillRect(-9, -56, 18, 7);               // 큰 턱
    teeth(ctx, -8, 9, -56, 3, 6, 1, "#f8f6f0");
    ctx.fillStyle = c[1]; ctx.fillRect(-9, -82, 18, 18);                   // 높은 모자
    ctx.fillStyle = c[2]; ctx.fillRect(-9, -68, 18, 3);
    glowEye(ctx, 4, -61, 1.8, "#ff4a3a"); glowEye(ctx, -2, -61, 1.8, "#ff4a3a");
    limb(ctx, 11, -46, 20, -36, 4, c[0]);
    limb(ctx, 20, -36, 40, -50, 2.5, "#c8ccd4");                           // 칼
  },
};
