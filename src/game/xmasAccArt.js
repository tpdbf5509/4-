/* 산타 장신구를 캐릭터에 입혀 그린다(12월 13일 사용자 「입은 것처럼 · 여러 개」). 겉모습만, 능력치 없음.
   단 것은 가방 bag.xw 비트(christmasData.js XMAS_ACCS 차례), 남의 화면은 스냅샷 h.xaw. 그림은 아이콘 한 장(acc-*.webp)을
   부위 자리에 놓고 방향(앞 · 옆 · 뒤)에 따라 앞뒤 순서 · 크기만 바꾼다. 걸을 때 살짝 들썩인다.
   자리 값은 정한 값 — 키(hh) · 그림 너비(ww)에 대한 몫. ctx 는 이미 발밑 기준 · 좌우 뒤집기가 된 상태 */
import { XMAS_ACCS, xmasAccArt, cleanXwBits } from "./christmasData.js";

const cache = {};
function img(src) {
  if (typeof Image === "undefined") return null;
  let im = cache[src];
  if (im === undefined) { im = cache[src] = new Image(); im.onerror = () => { cache[src] = null; }; im.src = src; }
  return im && im.complete && im.naturalWidth ? im : null;
}
// y 가운데(머리 꼭대기에서 내려온 키 몫) · w 너비(키 몫) · sx 옆을 볼 때 앞(+)/뒤(−)로 옮김(그림 너비 몫)
// front · side · back — 그 방향에서 몸 앞(1) · 몸 뒤(−1) · 안 그림(0)
const SPOT = {
  sleigh: { y: 0.95, w: 0.98, sx: 0, front: -1, side: -1, back: -1, bob: 0 },
  sack: { y: 0.48, w: 0.43, sx: -0.2, dx: 0.17, front: -1, side: -1, back: 1, bob: 1 },
  cape: { y: 0.47, w: 0.5, sx: -0.02, front: 1, side: 1, back: 1, bob: 1 },
  beard: { y: 0.4, w: 0.2, sx: 0.16, front: 1, side: 1, back: 0, bob: 1 },
  hat: { y: 0.09, w: 0.53, sx: -0.02, front: 1, side: 1, back: 1, bob: 1, rot: 0.12 },
};
// 일반 캐릭터(히든 직업 · 관리자 외형이 아닐 때, 12월 13일 사용자) — 망토는 얼굴 아래로, 수염은 얼굴 아래 반을 덮게
const PLAIN = { cape: { y: 0.55 }, beard: { y: 0.43, w: 0.3 } };
const ORDER = ["sleigh", "sack", "cape", "beard", "hat"];   // 앞 층에서 그리는 차례(아래 것부터)
const BIT = Object.fromEntries(XMAS_ACCS.map((a, i) => [a.id, 1 << i]));
export const xmasAccWornOf = (h) => (h ? (h.xaw !== undefined ? h.xaw : cleanXwBits(h.bag)) : 0);

// layer 1 몸 앞 · −1 몸 뒤. view front · side · back(turn 은 front 로 본다)
export function drawXmasAcc(ctx, h, bits, view, ww, hh, top, time, layer, plain = false) {
  if (!bits) return;
  const v = view === "back" ? "back" : view === "side" ? "side" : "front";
  const walk = h.anim && h.anim.walk >= 0.05;
  for (const id of ORDER) {
    const S = plain && PLAIN[id] ? { ...SPOT[id], ...PLAIN[id] } : SPOT[id];
    if (!(bits & BIT[id]) || S[v] !== layer) continue;
    const im = img(xmasAccArt(id)); if (!im) continue;
    const w = hh * S.w * (v === "side" && id !== "sleigh" ? 0.85 : 1);
    const bob = S.bob && walk ? Math.abs(Math.sin(time * 9)) * hh * 0.012 : 0;
    let x = v === "side" ? ww * S.sx : 0;
    if (v === "front" && S.dx) x = ww * S.dx;               // 자루 — 앞을 볼 때 어깨 너머로 비죽
    const y = top + hh * S.y - bob;
    ctx.save();
    ctx.translate(x, y);
    if (S.rot && v === "side") ctx.rotate(-S.rot);
    if (v === "back" && id === "sack") ctx.scale(1.15, 1.15);
    ctx.drawImage(im, -w / 2, -w / 2, w, w);
    ctx.restore();
  }
}
