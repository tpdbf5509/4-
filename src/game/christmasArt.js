/* 크리스마스 펫 그림(테스트 서버) — 사용자 펫 그림 넷을 한 장으로 묶은 xmas/pets.webp. 주인 뒤를 살짝 늦게 따라오며 통통 뛴다.
   자리는 화면에서만 셈한다(판정 없음) — h._pet 에 둔다. 못 불러오면 작은 금빛 별 */
import { XMAS_PET as PET } from "./christmasData.js";

let img = null;
function sheet() {
  if (img || typeof Image === "undefined") return img;
  img = new Image(); img.src = PET.art.src;
  return img;
}
sheet();
export const petOf = (h) => (h && (h.pev || (h.bag && h.bag.pt && h.bag.pt.e))) || 0;
// 펫 자리를 한 걸음 옮긴다 — 주인 뒤(바라보는 반대쪽) 46px · 조금 아래
export function petSpot(h, dt = 1 / 60) {
  const tx = h.x - (h.dir > 0 ? 1 : -1) * 46, ty = h.y + 6;
  const p = h._pet && h._pet.map === h.map && Math.hypot(h._pet.x - tx, h._pet.y - ty) < 400 ? h._pet : (h._pet = { x: tx, y: ty, map: h.map, dir: h.dir });
  const k = Math.min(1, dt * 5);
  if (Math.abs(p.x - tx) > 2) p.dir = tx > p.x ? 1 : -1;
  p.x += (tx - p.x) * k; p.y += (ty - p.y) * k;
  return p;
}
export function drawPet(ctx, h, time) {
  const e = petOf(h); if (!e) return;
  const p = h._pet; if (!p) return;
  const moving = Math.hypot(p.x - (h.x - (h.dir > 0 ? 1 : -1) * 46), p.y - h.y - 6) > 6;
  const hop = Math.abs(Math.sin(time * (moving ? 9 : 2.4) + (h.pi || 0))) * (moving ? 8 : 3);
  const S = PET.art.size, s = sheet();
  ctx.save();
  ctx.fillStyle = "rgba(20,16,20,.22)"; ctx.beginPath(); ctx.ellipse(p.x, p.y, S * .3, S * .1, 0, 0, Math.PI * 2); ctx.fill();
  ctx.translate(p.x, p.y - hop);
  if ((p.dir || 1) < 0) ctx.scale(-1, 1);         // 그림은 오른쪽을 본다(루돌프) — 왼쪽으로 가면 뒤집는다
  if (s && s.complete && s.naturalWidth) ctx.drawImage(s, (e - 1) * PET.art.cell, 0, PET.art.cell, PET.art.cell, -S / 2, -S, S, S);
  else { ctx.fillStyle = "#f0d470"; ctx.beginPath(); ctx.arc(0, -S / 2, S / 4, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
