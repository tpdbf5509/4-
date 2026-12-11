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
    const half = ((f.arc || 60) / 2) * Math.PI / 180;
    ctx.translate(f.x, f.y); ctx.scale(1, SQ);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, f.r * (f.warn ? Math.min(1, 0.3 + p) : 1), f.a - half, f.a + half); ctx.closePath();
    ctx.fillStyle = col;
    ctx.globalAlpha = f.warn ? 0.14 + 0.1 * Math.sin(time * 14) : 0.5 * (1 - p);
    ctx.fill();
    if (f.warn) { ctx.globalAlpha = 0.6; ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.stroke(); }
  }
  ctx.restore();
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
