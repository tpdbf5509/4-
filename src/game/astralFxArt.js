/* ── 별의 순례길 새 기술 그림(sk_as) ─────────────
   모양은 astralShapes.js 를 판정과 함께 쓴다 — 붉은 테두리 안이 맞는 자리, 푸른 자리가 안전한 자리다.
   지역마다 색과 날아다니는 것의 생김새(LOOK)가 다르다. q 는 연출 줄이기(1 → 0.4) — 줄여도 예고 테두리는 그대로 그린다 */
import { orbAt, waveR, spinA, wallD, trainD, growR } from "./astralShapes.js";

const TAU = Math.PI * 2;
const WARN = "#ff7a62", SAFE = "#8fe0ff", HOT = "#fffaf0";
// 운석 · 달 · 바다 · 별자리 · 열차 · 폭풍 · 수정 · 꽃 · 태양 · 일식 · 심연 · 옥좌 (ASTRAL_IDS 차례) — [빛, 짙은 색, 날아다니는 것]
const LOOK = [
  ["#ff9c5a", "#8a3420", "ember"], ["#d6e2ff", "#5c6ea8", "moon"], ["#7fe6e0", "#2c6c8c", "bubble"], ["#ffdc86", "#7c6430", "star"],
  ["#ffb46a", "#38486e", "coal"], ["#ffe98a", "#4c6480", "whirl"], ["#f4b8e6", "#74508c", "shard"], ["#e09cf4", "#4c7048", "petal"],
  ["#ffc040", "#9c3c14", "spark"], ["#ff8c4c", "#2c1c34", "shade"], ["#a8a4ff", "#282860", "maw"], ["#ffeeb0", "#8c7cc0", "planet"],
];
const PLANETS = ["#ff9c6a", "#8fd0ff", "#ffe08a", "#c8a0ff", "#8fe8b8", "#ffb0c8", "#d8e4ff", "#ffcf70"];
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`; };

// 번지는 빛 — 색마다 한 번 그려 두고 찍는다(프레임마다 그라디언트를 만들지 않게)
const glows = {};
function glow(ctx, x, y, r, col, a = 1) {
  if (!(r > 0) || a <= 0) return;
  let c = glows[col];
  if (!c) {
    c = glows[col] = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, rgba(HOT, 0.95)); gr.addColorStop(0.25, rgba(col, 0.75)); gr.addColorStop(1, rgba(col, 0));
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  }
  const old = ctx.globalAlpha; ctx.globalAlpha = old * Math.min(1, a); ctx.drawImage(c, x - r, y - r, r * 2, r * 2); ctx.globalAlpha = old;
}
const star = (ctx, x, y, r, n = 4, rot = 0, thin = 0.32) => { ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + (i / (n * 2)) * TAU, d = i % 2 ? r * thin : r; ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } ctx.closePath(); };

/* 날아다니는 것 하나 — 서 있는 그림이라 땅 눌림을 받지 않는다. h 는 땅에서 뜬 높이 */
function drawOrb(ctx, look, x, y, r, time, i, dir) {
  const [col, dark, kind] = look, h = r * 0.75;
  ctx.fillStyle = "rgba(20,14,30,.3)"; ctx.beginPath(); ctx.ellipse(x, y + 2, r * 0.9, r * 0.42, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(x, y - h);
  glow(ctx, 0, 0, r * 1.9, col, 0.6);
  switch (kind) {
    case "ember": {
      ctx.rotate(dir); ctx.fillStyle = rgba(col, 0.55); ctx.beginPath(); ctx.moveTo(-r * 2.4, 0); ctx.quadraticCurveTo(-r * 0.4, -r, r * 0.6, -r * 0.5); ctx.lineTo(r * 0.6, r * 0.5); ctx.quadraticCurveTo(-r * 0.4, r, -r * 2.4, 0); ctx.fill();
      ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(r, 0); ctx.lineTo(r * 0.3, -r * 0.75); ctx.lineTo(-r * 0.6, -r * 0.5); ctx.lineTo(-r * 0.7, r * 0.4); ctx.lineTo(r * 0.2, r * 0.75); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = HOT; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-r * 0.4, -r * 0.2); ctx.lineTo(r * 0.2, 0); ctx.lineTo(0, r * 0.4); ctx.stroke(); break;
    }
    case "moon": ctx.rotate(time * 13); ctx.fillStyle = "#f4f7ff"; ctx.beginPath(); ctx.arc(0, 0, r * 1.05, 0.5, TAU - 0.5); ctx.quadraticCurveTo(-r * 0.75, 0, Math.cos(0.5) * r * 1.05, Math.sin(0.5) * r * 1.05); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); break;
    case "bubble": { const b = 1 + Math.sin(time * 6 + i) * 0.06; ctx.strokeStyle = rgba("#eaffff", 0.95); ctx.fillStyle = rgba(col, 0.28); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, r * b, r * (2 - b), 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 0.4, r * 0.24, r * 0.14, -0.7, 0, TAU); ctx.fill(); break; }
    case "coal": ctx.rotate(time * 8 + i); ctx.fillStyle = "#2c2838"; star(ctx, 0, 0, r, 4, 0, 0.82); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-r * 0.5, 0); ctx.lineTo(0, r * 0.25); ctx.lineTo(r * 0.45, -r * 0.3); ctx.stroke(); break;
    case "whirl": {
      for (let k = 0; k < 5; k++) { const w = r * (0.35 + k * 0.2), yy = r * 0.6 - k * r * 0.5; ctx.strokeStyle = rgba(k % 2 ? "#ffffff" : "#c4dcf0", 0.85 - k * 0.09); ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(Math.sin(time * 7 + k + i) * 4, yy, w, w * 0.32, 0, time * 12 + k, time * 12 + k + 4.6); ctx.stroke(); }
      ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-4, -r); ctx.lineTo(5, -r * 0.4); ctx.lineTo(-3, -r * 0.2); ctx.lineTo(4, r * 0.4); ctx.stroke(); break;
    }
    case "shard": ctx.rotate(dir); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(r * 1.4, 0); ctx.lineTo(0, -r * 0.6); ctx.lineTo(-r * 1.1, 0); ctx.lineTo(0, r * 0.6); ctx.closePath(); ctx.fill(); ctx.fillStyle = rgba("#ffffff", 0.75); ctx.beginPath(); ctx.moveTo(r * 1.4, 0); ctx.lineTo(0, -r * 0.6); ctx.lineTo(-r * 0.1, 0); ctx.closePath(); ctx.fill(); break;
    case "planet": {
      const c = PLANETS[i % PLANETS.length]; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
      ctx.fillStyle = "rgba(30,20,60,.3)"; ctx.beginPath(); ctx.arc(0, 0, r, 0.3, Math.PI + 0.3); ctx.quadraticCurveTo(0, r * 0.4, Math.cos(0.3) * r, Math.sin(0.3) * r); ctx.fill();
      ctx.fillStyle = rgba("#ffffff", 0.7); ctx.beginPath(); ctx.arc(-r * 0.35, -r * 0.4, r * 0.18, 0, TAU); ctx.fill();
      if (i % 2) { ctx.strokeStyle = rgba("#fff4d0", 0.9); ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.6, r * 0.42, -0.35, 0, TAU); ctx.stroke(); } break;
    }
    default: ctx.rotate(time * 5 + i); ctx.fillStyle = HOT; star(ctx, 0, 0, r * 1.1, 4); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.restore();
}

/* 땅 모양 길 — 원점은 f 의 중심, 위아래는 이미 눌러 둔 상태 */
function shape(ctx, f, sq) {
  ctx.beginPath();
  switch (f.sh) {
    case "c": case "gaze": ctx.arc(0, 0, f.r, 0, TAU); if (f.inner) { ctx.moveTo(f.inner, 0); ctx.arc(0, 0, f.inner, 0, TAU, true); } break;
    case "half": ctx.arc(0, 0, f.r, f.a - Math.PI / 2, f.a + Math.PI / 2); ctx.closePath(); break;
    case "seg": { const ex = f.x1 - f.x, ey = (f.y1 - f.y) / sq, L = Math.hypot(ex, ey) || 1, nx = -ey / L * f.w / 2, ny = ex / L * f.w / 2; ctx.moveTo(nx, ny); ctx.lineTo(ex + nx, ey + ny); ctx.lineTo(ex - nx, ey - ny); ctx.lineTo(-nx, -ny); ctx.closePath(); break; }
    case "petal": for (let k = 0; k < f.n1; k++) { const b = f.a + (k / f.n1) * TAU; ctx.moveTo(0, 0); for (let j = -8; j <= 8; j++) { const u = (j / 8) * Math.PI / 2 / f.n1, R = f.r * Math.max(0, Math.cos(f.n1 * u)); ctx.lineTo(Math.cos(b + u) * R, Math.sin(b + u) * R); } ctx.closePath(); } break;
    case "tile": { const n = Math.round(f.half * 2 / f.s); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (((i + j) & 1) === f.par) ctx.rect(-f.half + i * f.s, -f.half + j * f.s, f.s, f.s); break; }
    case "safe": ctx.arc(0, 0, f.r, 0, TAU); f.pts.forEach((p) => { const x = p[0] - f.x, y = (p[1] - f.y) / sq; ctx.moveTo(x + f.rs, y); ctx.arc(x, y, f.rs, 0, TAU, true); }); break;
    case "cross": { const c = Math.cos(f.a), s = Math.sin(f.a), h = f.w / 2, L = f.len; [[L, h], [h, h], [h, L], [-h, L], [-h, h], [-L, h], [-L, -h], [-h, -h], [-h, -L], [h, -L], [h, -h], [L, -h]].forEach(([u, v]) => ctx.lineTo(u * c - v * s, u * s + v * c)); ctx.closePath(); break; }
  }
}
function edge(ctx, time, a = 1) { ctx.lineWidth = 2.5; ctx.strokeStyle = rgba(WARN, (0.65 + 0.3 * Math.abs(Math.sin(time * 9))) * a); ctx.stroke(); }

/* 한 번 치는 모양의 예고 — 안쪽 무늬는 지역 · 모양마다 다르다 */
function drawTell(ctx, f, k, time, sq, look) {
  const [col, dark] = look;
  ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1, sq);
  shape(ctx, f, sq);
  ctx.fillStyle = rgba(dark, f.sh === "safe" ? 0.3 + k * 0.32 : 0.22); ctx.fill("evenodd");
  ctx.fillStyle = rgba(col, 0.08 + k * k * 0.36); ctx.fill("evenodd");
  edge(ctx, time);
  if (f.sh === "c") {
    const r = f.r, r0 = f.inner || 0;
    ctx.strokeStyle = rgba(col, 0.9); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r - (r - r0) * k, 0, TAU); ctx.stroke();        // 조여드는 고리 — 가운데에 닿으면 터진다
    if (!r0) { ctx.strokeStyle = rgba(col, 0.45); ctx.lineWidth = 2; star(ctx, 0, 0, r * 0.62, f.star ? 5 : 3, time * (f.star ? 1.5 : -1.2), f.star ? 0.4 : 0.6); ctx.stroke(); }
  } else if (f.sh === "seg") {
    const ex = f.x1 - f.x, ey = (f.y1 - f.y) / sq, L = Math.hypot(ex, ey) || 1;
    ctx.save(); ctx.rotate(Math.atan2(ey, ex));
    if (f.tooth) { ctx.fillStyle = rgba(HOT, 0.75); for (let x = 20; x < L * k; x += 34) for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, s * f.w / 2); ctx.lineTo(x + 24, s * f.w / 2); ctx.lineTo(x + 12, s * f.w * 0.16); ctx.closePath(); ctx.fill(); } }
    else { ctx.strokeStyle = rgba(HOT, 0.4 + 0.5 * k); ctx.lineWidth = 1.5 + k * 3; ctx.setLineDash([14, 9]); ctx.lineDashOffset = -time * 90; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, 0); ctx.stroke(); ctx.setLineDash([]); }
    ctx.restore();
  } else if (f.sh === "half") {
    ctx.strokeStyle = rgba(HOT, 0.8); ctx.lineWidth = 4; const n = f.a + Math.PI / 2; ctx.beginPath(); ctx.moveTo(Math.cos(n) * f.r, Math.sin(n) * f.r); ctx.quadraticCurveTo(Math.cos(f.a) * f.r * 1.9 * k, Math.sin(f.a) * f.r * 1.9 * k, -Math.cos(n) * f.r, -Math.sin(n) * f.r); ctx.stroke();
  } else if (f.sh === "petal") {
    ctx.strokeStyle = rgba(HOT, 0.6); ctx.lineWidth = 2; for (let i = 0; i < f.n1; i++) { const b = f.a + (i / f.n1) * TAU; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(b) * f.r * k * 0.9, Math.sin(b) * f.r * k * 0.9); ctx.stroke(); }
  } else if (f.sh === "gaze") {
    ctx.strokeStyle = rgba(col, 0.8); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, f.r * (1 - k), 0, TAU); ctx.stroke();
  } else if (f.sh === "cross") {
    ctx.strokeStyle = rgba(HOT, 0.4 + 0.5 * k); ctx.lineWidth = 2 + 3 * k; ctx.beginPath(); for (const b of [f.a, f.a + Math.PI / 2]) { ctx.moveTo(-Math.cos(b) * f.len * k, -Math.sin(b) * f.len * k); ctx.lineTo(Math.cos(b) * f.len * k, Math.sin(b) * f.len * k); } ctx.stroke();
  }
  ctx.restore();
  if (f.sh === "safe") f.pts.forEach((p) => { ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1, sq); ctx.fillStyle = rgba(SAFE, 0.16 + 0.1 * Math.sin(time * 6)); ctx.strokeStyle = rgba(SAFE, 0.95); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, f.rs, 0, TAU); ctx.fill(); ctx.stroke(); ctx.setLineDash([8, 8]); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, f.rs * 0.72, time, time + TAU); ctx.stroke(); ctx.restore(); });
  if (f.star) {                                    // 떨어지는 별
    const h = (1 - k) * 420, x = f.x + h * 0.45, y = f.y - h; ctx.strokeStyle = rgba(col, 0.6); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 46, y - 100); ctx.stroke(); glow(ctx, x, y, 34, col, 0.9);
    ctx.fillStyle = HOT; star(ctx, x, y, 15, 5, time * 6, 0.45); ctx.fill();
  }
  if (f.num) { ctx.font = "700 34px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 6; ctx.strokeStyle = "rgba(40,28,70,.85)"; ctx.strokeText(f.num, f.x, f.y); ctx.fillStyle = HOT; ctx.fillText(f.num, f.x, f.y); ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; }
  if (f.sh === "gaze") {                           // 뜨이는 눈
    const y = f.y - 130, o = 0.15 + 0.85 * k; ctx.save(); ctx.translate(f.x, y); glow(ctx, 0, 0, 70, col, 0.8); ctx.fillStyle = "#fff8e4"; ctx.strokeStyle = dark; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-46, 0); ctx.quadraticCurveTo(0, -46 * o, 46, 0); ctx.quadraticCurveTo(0, 46 * o, -46, 0); ctx.fill(); ctx.stroke(); ctx.fillStyle = k > 0.8 ? WARN : dark; ctx.beginPath(); ctx.ellipse(0, 0, 8, 19 * o, 0, 0, TAU); ctx.fill(); ctx.restore();
  }
}

/* 터지는 순간 */
function drawHit(ctx, f, p, sq, look, q) {
  const [col, , kind] = look, a = 1 - p;
  ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1, sq);
  shape(ctx, f, sq); ctx.fillStyle = rgba(col, 0.55 * a); ctx.fill("evenodd");
  ctx.strokeStyle = rgba(HOT, 0.9 * a); ctx.lineWidth = 2 + 5 * a; ctx.stroke();
  ctx.restore();
  const spray = (x, y, r, n) => { for (let i = 0; i < n; i++) { const b = (i / n) * TAU + i * 1.7, d = r * (0.25 + 0.75 * p) * (0.6 + (i % 3) * 0.2), px = x + Math.cos(b) * d, py = y + Math.sin(b) * d * sq - Math.sin(p * Math.PI) * (26 + (i % 4) * 14); ctx.save(); ctx.translate(px, py); ctx.rotate(b + p * 5); ctx.globalAlpha *= a; ctx.fillStyle = i % 2 ? col : HOT; const s = 5 + (i % 3) * 3;
    if (kind === "petal") { ctx.beginPath(); ctx.ellipse(0, 0, s * 1.3, s * 0.6, 0, 0, TAU); ctx.fill(); } else if (kind === "bubble") { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, s * 0.8, 0, TAU); ctx.stroke(); } else if (kind === "shard" || kind === "coal" || kind === "ember") { ctx.beginPath(); ctx.moveTo(s * 1.5, 0); ctx.lineTo(0, s * 0.5); ctx.lineTo(-s, 0); ctx.lineTo(0, -s * 0.5); ctx.fill(); } else { star(ctx, 0, 0, s, 4); ctx.fill(); }
    ctx.restore(); } };
  if (f.sh === "c" && !f.inner) {
    glow(ctx, f.x, f.y - 12, f.r * (0.7 + p * 0.5), col, a);
    ctx.fillStyle = rgba(HOT, 0.5 * a); ctx.beginPath(); ctx.moveTo(f.x - f.r * 0.3 * a, f.y); ctx.lineTo(f.x, f.y - 130 * (0.5 + p)); ctx.lineTo(f.x + f.r * 0.3 * a, f.y); ctx.fill();
    spray(f.x, f.y, f.r, Math.round(10 * q));
  } else if (f.sh === "seg") {
    ctx.strokeStyle = rgba(HOT, a); ctx.lineWidth = f.w * 0.35 * a; ctx.beginPath(); ctx.moveTo(f.x, f.y - 8); ctx.lineTo(f.x1, f.y1 - 8); ctx.stroke();
    for (let i = 0; i < 3; i++) glow(ctx, f.x + (f.x1 - f.x) * (i + 0.5) / 3, f.y + (f.y1 - f.y) * (i + 0.5) / 3 - 10, f.w * 1.1, col, a * 0.8);
  } else if (f.sh === "tile") {                    // 칸마다 벼락
    const n = Math.round(f.half * 2 / f.s); ctx.strokeStyle = rgba(HOT, a); ctx.lineWidth = 3;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (((i + j) & 1) === f.par && (i * 3 + j) % (q < 1 ? 4 : 2) === 0) { const x = f.x - f.half + (i + 0.5) * f.s, y = f.y + (-f.half + (j + 0.5) * f.s) * sq; ctx.beginPath(); ctx.moveTo(x + 16, y - 170); ctx.lineTo(x - 8, y - 100); ctx.lineTo(x + 9, y - 80); ctx.lineTo(x, y); ctx.stroke(); }
  } else spray(f.x, f.y, (f.r || f.len || 200) * 0.9, Math.round(22 * q));
}

/* 움직이는 모양 */
function drawMove(ctx, f, e, time, sq, look, g, q) {
  const [col, dark] = look, w = f.warn ? Math.min(1, e / f.warn) : 1, on = e >= f.warn;
  const G = (fn) => { ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1, sq); fn(); ctx.restore(); };
  switch (f.sh) {
    case "orb": {
      const f0 = { ...f, warn: 0, dt: 0 };
      if (!on || f.dt) G(() => {                    // 갈 길 — 점선
        const fade = f.dt ? Math.max(0, 1 - Math.max(0, e - f.warn) / (f.n * f.dt)) : 1;
        ctx.strokeStyle = rgba(WARN, 0.6 * fade); ctx.lineWidth = 2.5; ctx.setLineDash([9, 8]); ctx.lineDashOffset = -time * 60;
        for (let i = 0; i < f.n; i++) { ctx.beginPath(); const steps = f.path && f.path !== "conv" ? (f.path === "bounce" ? 14 : 24) : 1, T = f.path === "bounce" ? f.T * 0.35 : f.T; for (let j = 0; j <= steps; j++) { const o = orbAt(f0, i, (j / steps) * T * 0.999); if (o) ctx.lineTo(o[0], o[1]); } ctx.stroke(); }
        ctx.setLineDash([]);
        if (f.path === "bounce") { ctx.strokeStyle = rgba(col, 0.5); ctx.strokeRect(-f.bx - f.r, -f.by - f.r, (f.bx + f.r) * 2, (f.by + f.r) * 2); }
      });
      if (f.path === "conv") G(() => { ctx.beginPath(); ctx.arc(0, 0, f.rb, 0, TAU); ctx.fillStyle = rgba(col, 0.1 + 0.3 * Math.min(1, e / (f.warn + f.T))); ctx.fill(); edge(ctx, time); });   // 다 모이면 가운데가 터진다
      if (f.path === "bounce" && on) G(() => { ctx.strokeStyle = rgba(col, 0.35); ctx.lineWidth = 3; ctx.strokeRect(-f.bx - f.r, -f.by - f.r, (f.bx + f.r) * 2, (f.by + f.r) * 2); });
      for (let i = 0; i < f.n; i++) {
        const o = on ? orbAt(f, i, e) : orbAt(f0, i, 0); if (!o) continue;
        const nx = on ? orbAt(f, i, Math.min(e + 0.03, f.warn + i * (f.dt || 0) + f.T)) || o : orbAt(f0, i, 0.03) || o, dir = Math.atan2((nx[1] - o[1]) * sq, nx[0] - o[0]);
        if (on) G(() => { ctx.strokeStyle = rgba(WARN, 0.85); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(o[0], o[1], f.r, 0, TAU); ctx.stroke(); });
        drawOrb(ctx, look, f.x + o[0], f.y + o[1] * sq, f.r * (on ? 1 : 0.3 + 0.7 * w), time, i, dir);
      }
      return;
    }
    case "wave": {
      const R = on ? waveR(f, e) : f.r0;
      G(() => {
        for (let k = 0; k < f.ng; k++) {
          const a0 = f.ga + (k / f.ng) * TAU + f.gw, a1 = f.ga + ((k + 1) / f.ng) * TAU - f.gw, m = f.ga + (k / f.ng) * TAU;
          ctx.fillStyle = rgba(SAFE, 0.13 + 0.05 * Math.sin(time * 6)); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, Math.max(f.r0, f.r1), m - f.gw, m + f.gw); ctx.closePath(); ctx.fill();   // 틈 — 여기 서면 지나간다
          if (!on) { ctx.strokeStyle = rgba(WARN, 0.8); ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.arc(0, 0, f.r0 > f.r1 ? f.r0 : f.r0 + (f.r1 - f.r0) * w * 0.25, a0, a1); ctx.stroke(); ctx.setLineDash([]); continue; }
          ctx.strokeStyle = rgba(dark, 0.5); ctx.lineWidth = f.w + 6; ctx.beginPath(); ctx.arc(0, 0, R, a0, a1); ctx.stroke();
          ctx.strokeStyle = rgba(col, 0.75); ctx.lineWidth = f.w; ctx.stroke(); ctx.strokeStyle = rgba(HOT, 0.9); ctx.lineWidth = f.w * 0.28; ctx.stroke();
        }
      });
      if (on && q >= 1) for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU + time * 0.4; let open = false; for (let k = 0; k < f.ng; k++) { const d = Math.atan2(Math.sin(a - f.ga - (k / f.ng) * TAU), Math.cos(a - f.ga - (k / f.ng) * TAU)); if (Math.abs(d) < f.gw) open = true; } if (!open) glow(ctx, f.x + Math.cos(a) * R, f.y + Math.sin(a) * R * sq - 8, f.w * 0.8, col, 0.8); }
      return;
    }
    case "spin": {
      const a = spinA(f, e);
      G(() => {
        ctx.strokeStyle = rgba(WARN, 0.4); ctx.lineWidth = 2; ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.arc(0, 0, f.L, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        for (let k = 0; k < f.n1; k++) { ctx.save(); ctx.rotate(a + (k / f.n1) * TAU);
          if (on) { ctx.fillStyle = rgba(col, 0.6); ctx.fillRect(f.inner, -f.w / 2, f.L - f.inner, f.w); ctx.fillStyle = rgba(HOT, 0.85); ctx.fillRect(f.inner, -f.w * (0.17 + 0.05 * Math.sin(time * 20)), f.L - f.inner, f.w * 0.36); }
          else { ctx.fillStyle = rgba(col, 0.1 + 0.25 * w); ctx.fillRect(f.inner, -f.w / 2 * w, (f.L - f.inner), f.w * w); }
          ctx.strokeStyle = rgba(WARN, 0.85); ctx.lineWidth = 2; ctx.strokeRect(f.inner, -f.w / 2, f.L - f.inner, f.w);
          ctx.restore(); }
        ctx.strokeStyle = rgba(HOT, 0.8); ctx.lineWidth = 5; const s = Math.sign(f.om); ctx.beginPath(); ctx.arc(0, 0, 82, a, a + s * 1.4, s < 0); ctx.stroke();   // 도는 쪽
      });
      glow(ctx, f.x, f.y - 20, 70 * (0.4 + 0.6 * w), col); ctx.fillStyle = HOT; star(ctx, f.x, f.y - 20, 34 * w, 8, time * 2, 0.62); ctx.fill();
      return;
    }
    case "wall": {
      G(() => {
        ctx.rotate(f.a);
        ctx.fillStyle = rgba(SAFE, 0.14); ctx.fillRect(-f.D, f.go - f.gw, f.D * 2, f.gw * 2);        // 틈이 지나갈 길
        ctx.strokeStyle = rgba(SAFE, 0.6); ctx.lineWidth = 2; ctx.setLineDash([10, 8]); ctx.strokeRect(-f.D, f.go - f.gw, f.D * 2, f.gw * 2); ctx.setLineDash([]);
        const d = wallD(f, e), a = on ? 1 : 0.35 + 0.4 * w;
        for (const [y0, y1] of [[-f.H, f.go - f.gw], [f.go + f.gw, f.H]]) {
          ctx.fillStyle = rgba(dark, 0.55 * a); ctx.fillRect(d - f.w * 1.5, y0, f.w * 1.5, y1 - y0); ctx.fillStyle = rgba(col, 0.6 * a); ctx.fillRect(d - f.w / 2, y0, f.w, y1 - y0);
          ctx.strokeStyle = rgba(WARN, 0.9); ctx.lineWidth = 2.5; ctx.strokeRect(d - f.w / 2, y0, f.w, y1 - y0);
          ctx.fillStyle = rgba(HOT, 0.9 * a); for (let y = y0 + 12; y < y1 - 6; y += 24) { ctx.beginPath(); ctx.arc(d + f.w / 2 + Math.sin(time * 9 + y) * 5, y, 10, 0, TAU); ctx.fill(); }   // 물거품 머리
        }
      });
      return;
    }
    case "train": {
      const d = trainD(f, e);
      G(() => {
        ctx.rotate(f.a);
        ctx.fillStyle = rgba(dark, 0.4); ctx.fillRect(-f.L / 2, -f.w / 2, f.L, f.w); ctx.strokeStyle = rgba(WARN, 0.6 + 0.3 * Math.sin(time * 10)); ctx.lineWidth = 2.5; ctx.strokeRect(-f.L / 2, -f.w / 2, f.L, f.w);
        ctx.fillStyle = "rgba(120,90,70,.7)"; for (let x = -f.L / 2; x < f.L / 2; x += 38) ctx.fillRect(x, -f.w * 0.36, 9, f.w * 0.72);
        ctx.strokeStyle = "rgba(220,225,240,.85)"; ctx.lineWidth = 4; for (const y of [-f.w * 0.24, f.w * 0.24]) { ctx.beginPath(); ctx.moveTo(-f.L / 2, y); ctx.lineTo(f.L / 2, y); ctx.stroke(); }
        if (!on) { ctx.fillStyle = rgba(HOT, 0.8); for (let i = 0; i < 5; i++) { const x = -f.L / 2 + ((time * 500 + i * f.L / 5) % f.L); ctx.beginPath(); ctx.moveTo(x, -16); ctx.lineTo(x + 24, 0); ctx.lineTo(x, 16); ctx.fill(); } return; }
        ctx.beginPath(); ctx.rect(-f.L / 2, -f.w, f.L, f.w * 2); ctx.clip();
        const b = f.body, h = f.w * 0.42; ctx.fillStyle = rgba(col, 0.3); ctx.beginPath(); ctx.moveTo(d + b / 2, 0); ctx.lineTo(d + b / 2 + 200, -f.w * 0.7); ctx.lineTo(d + b / 2 + 200, f.w * 0.7); ctx.fill();
        for (let i = 0; i < 3; i++) { const x = d - b / 2 + i * b / 3; ctx.fillStyle = i === 2 ? "#31406a" : "#3e4f7c"; ctx.fillRect(x + 3, -h, b / 3 - 6, h * 2); ctx.fillStyle = "#5c70a4"; ctx.fillRect(x + 8, -h * 0.55, b / 3 - 16, h * 1.1); ctx.fillStyle = "#ffdc92"; for (let j = 0; j < 3; j++) { ctx.fillRect(x + 15 + j * (b / 9), -h * 0.92, 14, 7); ctx.fillRect(x + 15 + j * (b / 9), h * 0.72, 14, 7); } }
        ctx.fillStyle = HOT; ctx.beginPath(); ctx.arc(d + b / 2 - 6, 0, 11, 0, TAU); ctx.fill();
      });
      return;
    }
    case "grow": {
      const R = growR(f, e), k = R / f.r;
      G(() => {
        ctx.beginPath(); ctx.arc(0, 0, f.r, 0, TAU); ctx.fillStyle = rgba(dark, 0.18); ctx.fill(); edge(ctx, time);
        for (let i = 0; i < 7; i++) { ctx.save(); ctx.rotate((i / 7) * TAU + time * 0.4); ctx.fillStyle = rgba(i % 2 ? col : "#b878d8", 0.7); ctx.beginPath(); ctx.ellipse(R * 0.55, 0, R * 0.45, R * 0.24, 0, 0, TAU); ctx.fill(); ctx.restore(); }
      });
      glow(ctx, f.x, f.y - 8, 26 + 34 * k, "#fff0a0", 0.6 + 0.4 * k); return;
    }
    case "pool": {
      const a = Math.min(1, (f.T - e) / 0.5, e * 5 + 0.2);
      G(() => { ctx.beginPath(); ctx.arc(0, 0, f.r, 0, TAU); ctx.fillStyle = rgba(dark, 0.5 * a); ctx.fill(); ctx.fillStyle = rgba(col, (0.4 + 0.12 * Math.sin(time * 5)) * a); ctx.fill(); edge(ctx, time, a);
        if (!f.post) for (let i = 0; i < 4; i++) { const u = (time * 0.7 + i * 0.27) % 1; ctx.strokeStyle = rgba(HOT, (1 - u) * a); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(Math.cos(i * 2.4) * f.r * 0.5, Math.sin(i * 2.4) * f.r * 0.5, 4 + u * 14, 0, TAU); ctx.stroke(); } });
      if (f.post) { ctx.globalAlpha *= a; ctx.fillStyle = rgba(col, 0.9); ctx.beginPath(); ctx.moveTo(f.x - 20, f.y); ctx.lineTo(f.x - 12, f.y - 78); ctx.lineTo(f.x + 3, f.y - 112); ctx.lineTo(f.x + 16, f.y - 70); ctx.lineTo(f.x + 21, f.y); ctx.closePath(); ctx.fill(); ctx.fillStyle = rgba("#ffffff", 0.6); ctx.beginPath(); ctx.moveTo(f.x - 12, f.y - 78); ctx.lineTo(f.x + 3, f.y - 112); ctx.lineTo(f.x, f.y); ctx.lineTo(f.x - 9, f.y); ctx.fill(); }
      return;
    }
    case "mine": {
      const near = on ? 0.5 + 0.5 * Math.sin(time * 7) : 0;
      G(() => { ctx.strokeStyle = rgba(WARN, on ? 0.75 : 0.3); ctx.lineWidth = 2; ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.arc(0, 0, f.near, 0, TAU); ctx.stroke(); ctx.setLineDash([]); });
      glow(ctx, f.x, f.y - 14, 40 + near * 10, col, 0.5 + near * 0.5); ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(f.x, f.y - 14 * w, 17 * w, 22 * w, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = on ? HOT : col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(f.x - 9, f.y - 24); ctx.lineTo(f.x - 2, f.y - 13); ctx.lineTo(f.x - 7, f.y - 4); ctx.moveTo(f.x + 10, f.y - 22); ctx.lineTo(f.x + 3, f.y - 11); ctx.stroke(); return;
    }
    case "pull": {
      const k = Math.max(0, (e - f.warn) / f.T);
      G(() => { ctx.beginPath(); ctx.arc(0, 0, f.r, 0, TAU); ctx.fillStyle = rgba(dark, 0.22 + 0.2 * w); ctx.fill(); ctx.strokeStyle = rgba(col, 0.6); ctx.lineWidth = 2; ctx.stroke();
        for (let i = 0; i < 6; i++) { ctx.strokeStyle = rgba(i % 2 ? HOT : col, 0.55); ctx.lineWidth = 4; ctx.beginPath(); for (let j = 0; j <= 14; j++) { const u = j / 14, a = (i / 6) * TAU + u * 3 + time * 3.2; ctx.lineTo(Math.cos(a) * f.r * (1 - u), Math.sin(a) * f.r * (1 - u)); } ctx.stroke(); }
        ctx.beginPath(); ctx.arc(0, 0, f.rb, 0, TAU); ctx.fillStyle = rgba(WARN, 0.12 + 0.3 * k); ctx.fill(); edge(ctx, time); ctx.strokeStyle = HOT; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, f.rb * (1 - Math.min(1, k)), 0, TAU); ctx.stroke(); });
      return;
    }
    case "mark": {
      const h = g && g.heroes && g.heroes[f.pi]; if (!h) return;
      const k = Math.min(1, e / f.T); ctx.save(); ctx.translate(h.x, h.y); ctx.scale(1, sq); ctx.strokeStyle = rgba(WARN, 0.85); ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.lineDashOffset = time * 40; ctx.beginPath(); ctx.arc(0, 0, f.r, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.strokeStyle = HOT; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, f.r * 0.86, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - k)); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.translate(h.x, h.y - 118 + Math.sin(time * 8) * 3); ctx.rotate(-0.12); ctx.fillStyle = "#fff0cc"; ctx.strokeStyle = dark; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.rect(-24, -13, 48, 26); ctx.fill(); ctx.stroke(); ctx.fillStyle = WARN; star(ctx, -9, 0, 8, 5, -Math.PI / 2, 0.45); ctx.fill(); ctx.fillStyle = dark; ctx.fillRect(4, -5, 14, 3); ctx.fillRect(4, 2, 10, 3); ctx.restore(); return;
    }
    case "link": {
      const h = g && g.heroes && g.heroes[f.pi]; if (!h) return;
      for (const [x, y] of [[f.x, f.y], [h.x, h.y]]) { ctx.save(); ctx.translate(x, y); ctx.scale(1, sq); ctx.fillStyle = rgba(dark, 0.6); ctx.strokeStyle = rgba(col, 0.9); ctx.lineWidth = 3; ctx.rotate(time * 4); star(ctx, 0, 0, 30 + 34 * w, 6, 0, 0.55); ctx.fill(); ctx.stroke(); ctx.restore(); }
      ctx.strokeStyle = rgba(col, 0.4 + 0.5 * w); ctx.lineWidth = 3; ctx.setLineDash([12, 9]); ctx.lineDashOffset = -time * 120; ctx.beginPath(); ctx.moveTo(f.x, f.y - 30); ctx.quadraticCurveTo((f.x + h.x) / 2, Math.min(f.y, h.y) - 110, h.x, h.y - 30); ctx.stroke(); ctx.setLineDash([]); return;
    }
    case "swapped": {
      const p = f.life ? 1 - f.t / f.life : 1; for (const [x, y] of [[f.x, f.y], [f.x1, f.y1]]) { glow(ctx, x, y - 30, 50 + p * 60, col, 1 - p); ctx.strokeStyle = rgba(dark, 1 - p); ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(x, y, 30 + p * 60, (30 + p * 60) * sq, 0, 0, TAU); ctx.stroke(); } return;
    }
  }
}

export function drawAstralFx(ctx, f, p, time, sq, g, q = 1) {
  if (f.kind !== "sk_as") return false;
  const look = LOOK[f.st] || LOOK[11], e = f.life - f.t;
  ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
  if (f.hit) drawHit(ctx, f, p, sq, look, q);
  else if (["c", "seg", "half", "petal", "tile", "safe", "cross", "gaze"].includes(f.sh)) drawTell(ctx, f, Math.min(1, p), time, sq, look);
  else drawMove(ctx, f, e, time, sq, look, g, q);
  ctx.restore();
  return true;
}
export const ASTRAL_GROUND_FX = ["sk_as"];
