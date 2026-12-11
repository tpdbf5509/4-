/* 산타 선물 상자 그림(테스트 서버) — 사용자 그림 「산타 선물 이벤트」 상자 셋(닫힘 · 열림)을 한 장으로 묶은 santa-gifts.webp.
   못 불러오면 코드로 그린 작은 상자. 판정은 santaGift.js */
import { SANTA_GIFT, SANTA_GIFT_ART as A } from "./santaGiftData.js";

let img = null;
function sheet() {
  if (img || typeof Image === "undefined") return img;
  img = new Image(); img.src = A.src;
  return img;
}
const ready = () => { const s = sheet(); return s && s.complete && s.naturalWidth > 0 ? s : null; };
function box(ctx, x, y, v, open, size, alpha = 1) {
  const s = ready();
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.fillStyle = "rgba(30,24,30,.22)"; ctx.beginPath(); ctx.ellipse(x, y - size * .08, size * .42, size * .13, 0, 0, Math.PI * 2); ctx.fill();
  if (s) ctx.drawImage(s, (v * 2 + (open ? 1 : 0)) * A.cell, 0, A.cell, A.cell, x - size / 2, y - size * .92, size, size);
  else {                                          // 대체 그림 — 빨간 상자 · 금빛 리본
    ctx.fillStyle = ["#c86a5e", "#6f9a7b", "#a8794e"][v % 3]; ctx.fillRect(x - size * .3, y - size * .5, size * .6, size * .45);
    ctx.fillStyle = "#f0d470"; ctx.fillRect(x - size * .05, y - size * .5, size * .1, size * .45);
  }
  ctx.restore();
}
// 맵의 상자 — 살짝 떠오르고 가끔 반짝인다. near 는 열 수 있는 거리의 상자(테 강조)
export function drawGift(ctx, q, time, near) {
  const bob = Math.sin(time * 2.4 + q.id) * 2.5;
  if (near) {
    ctx.save(); ctx.strokeStyle = "rgba(255,226,140,.85)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(q.x, q.y, A.size * .55, A.size * .18, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
  box(ctx, q.x, q.y + bob, q.v, false, A.size);
  const tw = (time * .7 + q.id * .37) % 3;         // 3초에 한 번 반짝
  if (tw < .35) {
    const k = Math.sin((tw / .35) * Math.PI), sx = q.x + 14, sy = q.y - A.size * .8 + bob;
    ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = "#fff6d8";
    ctx.beginPath(); ctx.moveTo(sx, sy - 7); ctx.lineTo(sx + 2, sy - 2); ctx.lineTo(sx + 7, sy); ctx.lineTo(sx + 2, sy + 2); ctx.lineTo(sx, sy + 7); ctx.lineTo(sx - 2, sy + 2); ctx.lineTo(sx - 7, sy); ctx.lineTo(sx - 2, sy - 2); ctx.closePath(); ctx.fill(); ctx.restore();
  }
}
// 곁의 상자 — 이름표
export function drawGiftLabel(ctx, q) {
  const text = "산타 선물 상자";
  ctx.save(); ctx.font = "600 12px 'Gowun Dodum', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const w = ctx.measureText(text).width + 14;
  ctx.fillStyle = "rgba(40,30,20,0.72)"; ctx.fillRect(q.x - w / 2, q.y - A.size - 22, w, 18);
  ctx.fillStyle = "#ffe8b0"; ctx.fillText(text, q.x, q.y - A.size - 13); ctx.restore();
}
// 열린 상자 연출(gift_open) — 열린 그림이 떠오르며 흐려지고 금빛 알갱이가 튄다
export function drawGiftOpen(ctx, f) {
  const p = 1 - f.t / f.life;
  box(ctx, f.x, f.y - p * 26, f.v || 0, true, A.size * (1 + p * .25), 1 - p * p);
  ctx.save(); ctx.globalAlpha = 1 - p;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, d = 10 + p * 60;
    ctx.fillStyle = i % 2 ? "#f0d470" : "#fff3d6";
    ctx.fillRect(f.x + Math.cos(a) * d - 2, f.y - A.size * .6 + Math.sin(a) * d * .6 - p * 20, 4, 4);
  }
  ctx.restore();
}
// 곁에 있는 상자(열 수 있는 거리, 가장 가까운 것)
export function giftNear(g, h) {
  if (!g.gifts || !h) return null;
  let best = null, bd = SANTA_GIFT.reach;
  for (const q of g.gifts.l) { if (q.m !== h.map) continue; const d = Math.hypot(q.x - h.x, q.y - h.y); if (d <= bd) { bd = d; best = q; } }
  return best;
}
sheet();   // 화면에서 불러오자마자 그림을 받아 둔다(처음 보일 때 대체 그림이 나오지 않게)
