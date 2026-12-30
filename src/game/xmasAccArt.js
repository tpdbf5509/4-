/* 산타 장신구를 캐릭터에 입혀 그린다(12월 13일 사용자 「눈으로 확인해 위치가 정확히 맞게」). 겉모습만, 능력치 없음.
   단 것은 가방 bag.xw 비트(christmasData.js XMAS_ACCS 차례), 남의 화면은 스냅샷 h.xaw.
   캐릭터 그림(public/assets/characters/rpg/<폴더>/)마다 턱 · 얼굴 자리를 격자에 올려 눈으로 재서 FACE 표에 적었다.
   장신구는 이 표의 턱 · 얼굴 가운데 · 얼굴 너비를 기준으로 놓는다. 표에 없는 그림(스킨 · 관리자)은 직업 · 성별 값, 그것도 없으면 GEN.
   ctx 는 이미 발밑 기준 · 좌우 뒤집기가 된 상태, 몸 그림은 (-ww/2, top) 에 ww × hh 로 그려진다 */
import { XMAS_ACCS, xmasAccArt, cleanXwBits } from "./christmasData.js";

const cache = {};
function img(src) {
  if (typeof Image === "undefined") return null;
  let im = cache[src];
  if (im === undefined) { im = cache[src] = new Image(); im.onerror = () => { cache[src] = null; }; im.src = src; }
  return im && im.complete && im.naturalWidth ? im : null;
}
// 폴더: [앞 턱 y, 앞 얼굴 가운데 x, 앞 얼굴 너비, 옆 턱 y, 옆 얼굴 가운데 x] — 그림 키 · 너비에 대한 몫(옆 그림은 왼쪽을 본다)
// 뒷모습은 앞 턱 높이 · 그림 가운데, 비스듬한 앞(turn)은 앞 값
const FACE = {
  "warrior-m": [.47, .52, .5, .47, .54],
  "warrior-f": [.47, .61, .42, .46, .34],
  "mage-m": [.52, .55, .33, .50, .45],
  "mage-f": [.52, .55, .35, .51, .45],
  "archer-m": [.48, .47, .38, .47, .32],
  "archer-f": [.47, .52, .35, .47, .42],
  "archmage-f": [.51, .51, .30, .50, .52],
  "archmage-m": [.52, .55, .32, .51, .55],
  "assassin-f": [.42, .58, .30, .42, .42],
  "assassin-m": [.43, .52, .28, .44, .45],
  "blood-f": [.34, .53, .25, .33, .30],
  "blood-m": [.37, .53, .25, .35, .35],
  "wukong-m": [.27, .50, .24, .28, .38],
  "blackdragon-f": [.29, .49, .26, .29, .40],
  "blackdragon-m": [.42, .50, .42, .43, .32],
  "checkmater-f": [.47, .50, .17, .46, .41],
  "elf-f": [.45, .58, .30, .43, .40],
  "elf-m": [.45, .55, .35, .44, .42],
  "engineer-f": [.29, .38, .35, .29, .30],
  "engineer-m": [.29, .48, .38, .29, .32],
  "gambler-f": [.34, .48, .34, .34, .30],
  "gambler-m": [.35, .48, .35, .35, .30],
  "gladiator-f": [.44, .55, .30, .43, .42],
  "gladiator-m": [.45, .55, .32, .44, .42],
  "gunner-f": [.46, .55, .30, .45, .38],
  "gunner-m": [.47, .55, .30, .46, .40],
  "healer-f": [.43, .45, .30, .41, .45],
  "healer-m": [.43, .48, .33, .42, .45],
  "illusion-f": [.36, .52, .28, .35, .40],
  "illusion-m": [.36, .50, .30, .36, .33],
  "kitsune-f": [.34, .48, .25, .33, .30],
  "kitsune-m": [.30, .49, .22, .30, .40],
  "knight-f": [.43, .55, .30, .43, .42],
  "knight-m": [.44, .55, .30, .44, .42],
  "leviathan-f": [.35, .48, .30, .34, .30],
  "leviathan-m": [.42, .55, .30, .42, .35],
  "marksman-f": [.44, .58, .33, .44, .37],
  "marksman-m": [.44, .55, .33, .44, .42],
  "necro-f": [.37, .50, .25, .36, .22],
  "necro-m": [.37, .50, .30, .36, .33],
  "summoner-f": [.44, .50, .32, .44, .38],
  "summoner-m": [.44, .54, .30, .44, .40],
  "weaponmaster-f": [.35, .50, .28, .35, .28],
  "weaponmaster-m": [.32, .47, .28, .32, .28],
  "wyvern-f": [.33, .50, .30, .33, .33],
  "wyvern-m": [.32, .50, .25, .31, .31],
};
const GEN = [0.44, 0.5, 0.32, 0.44, 0.37];
// 장신구 그림(160 칸)의 기준점 — ax · ay 를 아래 자리에 맞추고 너비 aw 를 얼굴 너비 fw × k 로 맞춘다
// dy · dx 는 얼굴 너비 fw 에 대한 몫(턱 · 얼굴 가운데에서), side 는 옆모습에서 따로 쓸 값(정한 값 — 화면을 보며 맞췄다)
const ART = {
  hat: { ax: 80, ay: 118, aw: 146, k: 1.95, dy: -1.0, dx: 0, side: { dx: 0.14, k: 1.85 } },          // 털 테 아래 → 이마 위
  beard: { ax: 85, ay: 42, aw: 112, k: 0.82, dy: -0.03, dx: 0, side: { dx: -0.2, k: 0.62, dy: -0.2 } },       // 콧수염 → 입
  cape: { ax: 80, ay: 34, aw: 146, k: 1.55, dy: 0.02, dx: 0, side: { dx: 0.3, k: 1.25 } },          // 깃 안쪽 → 턱 아래
  sack: { ax: 80, ay: 80, aw: 146, k: 0.8, dy: 0.62, dx: 0.6, side: { dx: 0.85, k: 0.75 }, back: { dx: 0, k: 0.95 } },   // 자루 → 등
  sleigh: { ax: 80, ay: 121, aw: 146, k: 2.0, side: { dx: 0.3, k: 2.0 } },                          // 썰매 날 → 발끝
};
const LAYER = {                          // 방향마다 몸 앞(1) · 뒤(−1) · 안 그림(0)
  sleigh: { front: -1, side: -1, back: -1 }, sack: { front: -1, side: -1, back: 1 },
  cape: { front: 1, side: 1, back: 1 }, beard: { front: 1, side: 1, back: 0 }, hat: { front: 1, side: 1, back: 1 },
};
const ORDER = ["sleigh", "sack", "cape", "beard", "hat"];
const ORDER_BACK = ["sleigh", "cape", "sack", "hat"];   // 뒷모습 — 자루가 망토 위로
const BIT = Object.fromEntries(XMAS_ACCS.map((a, i) => [a.id, 1 << i]));
export const xmasAccWornOf = (h) => (h ? (h.xaw !== undefined ? h.xaw : cleanXwBits(h.bag)) : 0);

function faceOf(h, body) {
  const m = /\/characters\/rpg\/([^/]+)\//.exec(body.src || "");
  return (m && FACE[m[1]]) || FACE[`${h.job}-${h.gender === "f" ? "f" : "m"}`] || GEN;
}

// layer 1 몸 앞 · −1 몸 뒤. body 는 지금 그린 캐릭터 그림
export function drawXmasAcc(ctx, h, bits, view, ww, hh, top, time, layer, body) {
  if (!bits || !body) return;
  const v = view === "back" ? "back" : view === "side" ? "side" : "front";
  const [c, x, w, sc, sx] = faceOf(h, body);
  const fw = w * ww;                                 // 얼굴 너비(화면) — 앞 그림 기준, 옆 · 뒤 그림 너비도 비슷하다
  const cy = top + (v === "side" ? sc : c) * hh;
  const cx = (v === "side" ? sx : v === "back" ? 0.5 : x) * ww - ww / 2;
  const bob = h.anim && h.anim.walk >= 0.05 ? -Math.abs(Math.sin(time * 9)) * hh * 0.01 : 0;
  for (const id of v === "back" ? ORDER_BACK : ORDER) {
    if (!(bits & BIT[id]) || LAYER[id][v] !== layer) continue;
    const im = img(xmasAccArt(id)); if (!im) continue;
    const A = ART[id], S = { ...A, ...(A[v] || {}) };
    let px = cx + S.dx * fw, py;
    if (id === "sleigh") { px = v === "side" ? cx + S.dx * fw : 0; py = 2; }                // 발밑(그림 아래 여백 위)
    else py = cy + S.dy * fw + bob;
    if (id === "sack" && v === "back") py = cy + 0.75 * fw + bob;
    const s = (id === "sleigh" ? hh * 0.62 : fw * S.k) / A.aw;   // 썰매는 키에 맞춘다(얼굴이 작은 그림도 발밑을 받친다)
    ctx.drawImage(im, px - A.ax * s, py - A.ay * s, 160 * s, 160 * s);
  }
}
