/* ── 룬 던전 그림(12월 11일) — 바닥 예고 · 마력 결정 · 기둥 ─────────────
   보스 그림 · 위쪽 벽 띠는 사용자 그림에서 뽑았다(tools/make-rune-art.py). 나머지는 코드로 그린다 */
import { shadow } from "./art.js";

const SQ = 0.78;   // 땅 비율(RPG.squash) — 불러오면 고리가 생겨 값을 둔다
// 바닥 예고 · 타격 — band 맵을 가로로 나눈 칸, cone 보스에서 뻗는 부채꼴. warn 1 예고(깜빡이며 차오름) · 0 타격(밝게 터지고 사라짐)
export function drawRuneZone(ctx, f, time) {
  const p = 1 - f.t / f.life;
  const col = f.col || "#ffb070";
  ctx.save();
  if (f.shape === "band") {
    const w = f.bx1 - f.bx0, h = f.bot - f.top;
    if (f.warn) {
      ctx.globalAlpha = 0.16 + 0.1 * Math.sin(time * 14);
      ctx.fillStyle = col; ctx.fillRect(f.bx0, f.top, w, h);
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = col; ctx.fillRect(f.bx0, f.top, w * p, 3);            // 위쪽 선이 차오르면 친다
      ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.strokeRect(f.bx0 + 0.5, f.top + 0.5, w - 1, h - 1);
    } else {
      ctx.globalAlpha = 0.45 * (1 - p);
      ctx.fillStyle = col; ctx.fillRect(f.bx0, f.top, w, h);
    }
  } else {
    const half = ((f.arc || 60) / 2) * Math.PI / 180, rr = f.r * (f.warn ? Math.min(1, 0.3 + p) : 1);
    ctx.translate(f.x, f.y); ctx.scale(1, SQ);
    // 기둥 뒤 그늘 — 판정(rpg.js pillarCover)과 같은 가림 반지름(기둥 크기 + 몸 크기)으로 보스에서 기둥 양 끝을 스치는 두 선 사이.
    // 그늘 자리는 부채꼴 색을 칠하지 않는다(evenodd 로 구멍) — 기둥이 클수록 그늘도 그만큼 넓다
    const shade = (f.cov || []).map(([px, py, pr]) => {
      const dx = px - f.x, dy = (py - f.y) / SQ, d = Math.hypot(dx, dy);
      if (d <= pr) return null;
      const ap = Math.atan2(dy, dx), ha = Math.asin(pr / d);
      return (c) => { c.moveTo(Math.cos(ap - ha) * d, Math.sin(ap - ha) * d); c.arc(0, 0, d, ap - ha, ap + ha); c.arc(0, 0, Math.max(f.r, d + 60) * 1.2, ap + ha, ap - ha, true); c.closePath(); };
    }).filter(Boolean);
    const cone = () => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, rr, f.a - half, f.a + half); ctx.closePath(); };
    cone(); ctx.save(); ctx.clip();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, rr, f.a - half, f.a + half); ctx.closePath(); shade.forEach((sh) => sh(ctx));
    ctx.fillStyle = col;
    ctx.globalAlpha = f.warn ? 0.14 + 0.1 * Math.sin(time * 14) : 0.5 * (1 - p);
    ctx.fill("evenodd");
    shade.forEach((sh) => {
      ctx.beginPath(); sh(ctx);
      ctx.globalAlpha = f.warn ? 0.35 : 0.45; ctx.fillStyle = "#1d2a2e"; ctx.fill();
      ctx.globalAlpha = f.warn ? 0.85 : 0.5; ctx.strokeStyle = "#9fd8e0"; ctx.lineWidth = 1.5; ctx.setLineDash([6, 5]); ctx.stroke(); ctx.setLineDash([]);
    });
    ctx.restore();
    if (f.warn) { cone(); ctx.globalAlpha = 0.6; ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.stroke(); }
  }
  ctx.restore();
  if (f.shape !== "band" && f.warn) (f.cov || []).forEach(([px, py, pr]) => {   // 「안전」 글씨 — 기둥 조금 뒤
    const dx = px - f.x, dy = (py - f.y) / SQ, d = Math.hypot(dx, dy) || 1, k = (d + pr + 70) / d;
    ctx.save(); ctx.font = "16px 'Do Hyeon', sans-serif"; ctx.textAlign = "center";
    ctx.globalAlpha = 0.75 + 0.25 * Math.sin(time * 8); ctx.fillStyle = "#cfeef2";
    ctx.fillText("안전", f.x + dx * k, f.y + dy * k * SQ);
    ctx.restore();
  });
}
// 마력 결정 — 금빛 수정 하나, 보스와 금빛 줄로 이어진다(보호막을 받치는 것)
export function drawRuneCrystal(ctx, m, time, boss) {
  const { x, y } = m;
  if (boss) {
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.15 * Math.sin(time * 5 + m.id);
    ctx.strokeStyle = "#ffd873"; ctx.lineWidth = 1;
    ctx.setLineDash([6, 8]); ctx.lineDashOffset = -time * 40;
    ctx.beginPath(); ctx.moveTo(x, y - 40); ctx.lineTo(boss.x, boss.y - 80); ctx.stroke();
    ctx.restore();
  }
  shadow(ctx, x, y + 2, 22, 7, 0.35);
  const bob = Math.sin(time * 2.4 + m.id) * 3;
  ctx.save();
  ctx.translate(x, y - 40 + bob);
  const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 46);
  g.addColorStop(0, "rgba(255,220,140,0.45)"); g.addColorStop(1, "rgba(255,220,140,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = m.flash > 0 ? "#fff6dc" : "#e8c27a"; ctx.strokeStyle = "#7a5a2a"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(14, -6); ctx.lineTo(9, 24); ctx.lineTo(-9, 24); ctx.lineTo(-14, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(5, -6); ctx.lineTo(0, 20); ctx.lineTo(-4, -6); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// 기둥(불굴의 보루) — 바닥 그림에 함께 칠한다. 밑동이 b.x, b.y
export function paintRunePillar(ctx, b, wall) {
  const r = b.r, h = r * 2.4;
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath(); ctx.ellipse(b.x + 10, b.y + 4, r * 1.2, r * 0.45, 0, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createLinearGradient(b.x - r, 0, b.x + r, 0);
  g.addColorStop(0, wall); g.addColorStop(0.45, "#6a625a"); g.addColorStop(1, "#2a2522");
  ctx.fillStyle = g;
  ctx.fillRect(b.x - r * 0.8, b.y - h, r * 1.6, h);
  ctx.fillStyle = "#57504a"; ctx.fillRect(b.x - r, b.y - h - 10, r * 2, 14);   // 머리돌
  ctx.fillStyle = "#3a3430"; ctx.fillRect(b.x - r, b.y - 12, r * 2, 14);       // 밑돌
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 1;
  for (let y = b.y - h + 18; y < b.y - 14; y += 22) { ctx.beginPath(); ctx.moveTo(b.x - r * 0.8, y); ctx.lineTo(b.x + r * 0.8, y); ctx.stroke(); }
  ctx.restore();
}

/* ── 2페이즈 각성(12월 11일 사용자 「외형이 아니라 연출로」) ──────────────
   rn_p2 연출: 보스 자리에서 하늘로 솟는 빛기둥 · 두 겹 충격파 · 바닥 균열 빛살. 화면에는 붉은 번쩍임 · 가장자리 어둠 · 큰 문구.
   2페이즈 동안(bossPose 128)은 보스 발밑에 붉은 마법진이 돌고 불티가 오른다 */
const ease = (p) => 1 - (1 - p) * (1 - p);
export function drawRuneAwaken(ctx, f, time) {
  const p = 1 - f.t / f.life, col = f.color || "#ff7a5a";
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  // 빛기둥 — 처음 0.5 동안 굵어졌다가 가늘어진다
  const beam = Math.max(0, 1 - Math.abs(p - 0.18) / 0.5);
  if (beam > 0) {
    const w = 70 + 90 * beam;
    const gr = ctx.createLinearGradient(f.x - w, 0, f.x + w, 0);
    gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.5, col); gr.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.55 * beam; ctx.fillStyle = gr; ctx.fillRect(f.x - w, f.y - 900, w * 2, 900);
    ctx.globalAlpha = 0.8 * beam; ctx.fillStyle = "#fff2d8"; ctx.fillRect(f.x - 6 * beam, f.y - 900, 12 * beam, 900);
  }
  // 두 겹 충격파
  ctx.translate(f.x, f.y); ctx.scale(1, SQ);
  [0, 0.16].forEach((d, i) => {
    const q = Math.max(0, Math.min(1, (p - d) / 0.55));
    if (q <= 0 || q >= 1) return;
    ctx.globalAlpha = (1 - q) * (i ? 0.6 : 0.9);
    ctx.strokeStyle = i ? "#fff2d8" : col; ctx.lineWidth = (i ? 3 : 8) * (1 - q) + 1;
    ctx.beginPath(); ctx.arc(0, 0, f.r * ease(q), 0, Math.PI * 2); ctx.stroke();
  });
  // 바닥 빛살 — 열두 갈래가 뻗었다가 흐려진다
  const rays = Math.min(1, p / 0.3) * (1 - Math.max(0, (p - 0.6) / 0.4));
  if (rays > 0) {
    ctx.globalAlpha = 0.5 * rays; ctx.strokeStyle = col; ctx.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.2, len = f.r * (0.45 + 0.25 * ((i * 7) % 5) / 4) * Math.min(1, p / 0.3);
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 40, Math.sin(a) * 40); ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len); ctx.stroke();
    }
  }
  ctx.restore();
}
// 화면 연출 — 내 맵의 각성 하나만. 처음에 붉게 번쩍이고 가장자리가 어두워지며 가운데에 큰 문구
export function drawRuneAwakenScreen(ctx, g, W, H) {
  const me = g.heroes[g.mySeat];
  const f = me && g.fx.findLast((q) => q.kind === "rn_p2" && q.map === me.map);
  if (!f) return;
  const p = 1 - f.t / f.life, col = f.color || "#ff7a5a";
  ctx.save();
  // 시간 정지 — 멈춘 동안 화면 빛을 빼고(잿빛) 가장자리에 시계 눈금 고리. 풀릴 때 색이 돌아온다
  const age = f.life - f.t, halt = f.halt || 0;
  if (halt && age < halt + 0.3) {
    const k = Math.min(1, age / 0.15) * (age > halt ? 1 - (age - halt) / 0.3 : 1);
    ctx.globalCompositeOperation = "saturation"; ctx.globalAlpha = 0.85 * k; ctx.fillStyle = "#808080"; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 0.5 * k; ctx.strokeStyle = "#e8dcc0"; ctx.lineWidth = 1;
    const R = Math.min(W, H) * 0.46;
    ctx.beginPath(); ctx.arc(W / 2, H / 2, R, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2 - Math.PI / 2, l = i % 5 ? 6 : 14;
      ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * R, H / 2 + Math.sin(a) * R); ctx.lineTo(W / 2 + Math.cos(a) * (R - l), H / 2 + Math.sin(a) * (R - l)); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  const flash = Math.max(0, 1 - p / 0.18);
  if (flash > 0) { ctx.globalAlpha = 0.45 * flash; ctx.fillStyle = "#ffe0c8"; ctx.fillRect(0, 0, W, H); }
  const dim = Math.min(1, p / 0.15) * (1 - Math.max(0, (p - 0.75) / 0.25));
  const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.75);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(60,8,4,0.75)");
  ctx.globalAlpha = dim; ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  // 가운데 문구 — 위아래 가는 선 사이, 살짝 커졌다 멈춘다
  const a = Math.min(1, p / 0.12) * (1 - Math.max(0, (p - 0.8) / 0.2));
  const s = 1 + 0.12 * Math.max(0, 1 - p / 0.15);
  const y = H * 0.32;
  ctx.globalAlpha = a; ctx.translate(W / 2, y); ctx.scale(s, s);
  ctx.strokeStyle = col; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(-220, -44); ctx.lineTo(220, -44); ctx.moveTo(-220, 30); ctx.lineTo(220, 30); ctx.stroke();
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "44px 'Do Hyeon', sans-serif"; ctx.fillStyle = "#fff0dc";
  ctx.shadowColor = col; ctx.shadowBlur = 18;
  ctx.fillText("2 페 이 즈", 0, -10);
  ctx.shadowBlur = 0; ctx.font = "16px 'Do Hyeon', sans-serif"; ctx.fillStyle = col;
  ctx.fillText((f.text || "").replace(/^2페이즈 · /, ""), 0, 16 + 4);
  ctx.restore();
}
// 2페이즈 동안 발밑 — 붉은 이중 고리 마법진이 돌고 불티가 오른다
export function drawRuneP2Aura(ctx, x, y, r, time) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(1, SQ);
  ctx.globalCompositeOperation = "lighter";
  const pulse = 0.5 + 0.5 * Math.sin(time * 3);
  ctx.strokeStyle = `rgba(255,110,80,${0.35 + 0.25 * pulse})`; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2); ctx.stroke();
  ctx.rotate(time * 0.6);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, b = a + (2 * Math.PI * 2) / 6; ctx.moveTo(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82); ctx.lineTo(Math.cos(b) * r * 0.82, Math.sin(b) * r * 0.82); }
  ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; ctx.fillStyle = `rgba(255,150,110,${0.4 + 0.3 * pulse})`; ctx.fillRect(Math.cos(a) * r * 0.91 - 2, Math.sin(a) * r * 0.91 - 2, 4, 4); }
  ctx.restore();
  // 불티 — 시간으로만 정하는 자리라 상태가 없다
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 10; i++) {
    const k = (time * 0.5 + i * 0.137) % 1, a = i * 2.39;
    ctx.globalAlpha = 0.7 * (1 - k);
    ctx.fillStyle = i % 2 ? "#ffb07a" : "#ff7a5a";
    ctx.fillRect(x + Math.cos(a) * r * 0.7 * (0.4 + 0.6 * ((i * 3) % 7) / 6), y - k * 220, 3, 3);
  }
  ctx.restore();
}

/* ── 크리스마스 룬 고유 효과(12월 11일, 테스트 서버) — 노란 빛 ─────────────
   rn_gift 장난꾸러기 — 출발 지점의 선물 상자(boom 초 동안 흔들리다 터진다, r 둘레 고리 · 색종이)
   rn_star 별 배달부 — 하늘에서 별이 fall 초 동안 떨어져 보스에 닿으면 번쩍 */
const XY = "#f0d470";
function star5(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); }
  ctx.closePath();
}
export function drawXmasRuneFx(ctx, f) {
  const age = f.life - f.t;
  ctx.save();
  if (f.kind === "rn_gift") {
    const boom = f.boom || 1;
    if (age < boom) {                               // 상자 — 끝으로 갈수록 떨린다
      const sh = age > boom * 0.6 ? Math.sin(age * 60) * 2.5 : 0, s = 1 + (age > boom * 0.8 ? (age - boom * 0.8) * 1.2 : 0);
      ctx.translate(f.x + sh, f.y - 14); ctx.scale(s, s);
      ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.ellipse(0, 14, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#c86a5e"; ctx.fillRect(-13, -10, 26, 24);
      ctx.fillStyle = "#d77d70"; ctx.fillRect(-15, -14, 30, 7);
      ctx.fillStyle = XY; ctx.fillRect(-2.5, -14, 5, 28); ctx.fillRect(-15, -12, 30, 3);
      ctx.strokeStyle = XY; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(-5, -17, 5, 3, -0.5, 0, Math.PI * 2); ctx.ellipse(5, -17, 5, 3, 0.5, 0, Math.PI * 2); ctx.stroke();
    } else {                                        // 터짐 — 둘레 고리와 색종이
      const p = Math.min(1, (age - boom) / Math.max(0.1, f.life - boom)), r = (f.r || 160) * (0.35 + 0.65 * p);
      ctx.globalAlpha = 1 - p;
      ctx.translate(f.x, f.y); ctx.scale(1, SQ);
      ctx.strokeStyle = XY; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "rgba(240,212,112,0.16)"; ctx.fill();
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + i, d = r * (0.3 + 0.7 * ((i * 7) % 10) / 10);
        ctx.fillStyle = ["#f0d470", "#c86a5e", "#9cbf9e", "#fff3d6"][i % 4];
        ctx.fillRect(Math.cos(a) * d - 2, Math.sin(a) * d - 2 - 30 * p, 4, 4);
      }
    }
  } else if (f.kind === "rn_star") {
    const fall = f.fall || 0.35;
    if (age < fall) {                               // 떨어지는 별 — 꼬리를 끌며
      const p = age / fall, x = f.x + 120 * (1 - p), y = f.y - 60 - 420 * (1 - p);
      const gr = ctx.createLinearGradient(x + 60, y - 200, x, y);
      gr.addColorStop(0, "rgba(240,212,112,0)"); gr.addColorStop(1, "rgba(255,240,190,0.85)");
      ctx.strokeStyle = gr; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x + 60, y - 200); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = "#fff6d8"; star5(ctx, x, y, 15); ctx.fill();
      ctx.strokeStyle = XY; ctx.lineWidth = 2; ctx.stroke();
    } else {                                        // 닿았다 — 번쩍
      const p = Math.min(1, (age - fall) / Math.max(0.1, f.life - fall));
      ctx.globalAlpha = 1 - p; ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = XY; star5(ctx, f.x, f.y - 60, 24 + 50 * p); ctx.fill();
      ctx.translate(f.x, f.y - 60); ctx.scale(1, SQ);
      ctx.strokeStyle = "#fff3d6"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 30 + 90 * p, 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.restore();
}
