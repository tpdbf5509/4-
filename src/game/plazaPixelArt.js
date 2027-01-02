/* 도트 광장 그리기(plazaLayout.js PLAZA_PIXEL — 지금은 테스트 서버만). 그림은 tools/pixel-plaza.py 가 쓴 plaza-px/ 네 장.
   한 점 = 게임 땅 2px, 먼저 흐림 없이 두 배로 키운다. 그림이 아직 안 왔거나 못 불러오면 모두 false 를 돌려 예전 그림을 쓰게 한다.
   화면만의 일이라 판정 · 스냅샷과 상관없다. 나무 · 소품은 막힘이 없다 */
import { mapImg } from "./art.js";
import { PLAZA_PIXEL } from "./plazaLayout.js";
import { PIXEL_SHEET } from "./plazaPixelSheet.js";
import { XMAS_SHOW } from "./xmasLive.js";

const K = 2, DIR = "/assets/game/rpg/plaza-px/", KEY = "flg:plazaSnow";
// 눈 — 크리스마스 이벤트 동안만 있고, ☰ 설정 「광장 눈」으로 이 기기에서 끌 수 있다(1월 2일 사용자 「눈이 없어진 버전도」)
let snow = XMAS_SHOW;
try { if (localStorage.getItem(KEY) === "0") snow = false; } catch { /* 저장이 막혀 있으면 기본값 */ }
export const plazaSnow = () => snow;
export function setPlazaSnow(on) {
  snow = XMAS_SHOW && !!on;
  try { localStorage.setItem(KEY, on ? "1" : "0"); } catch { /* 이번만 */ }
}
export const plazaBare = (M) => PLAZA_PIXEL && M.id === "plaza" && !snow;   // 눈 · 트리 없이 풀밭과 분수로 그릴 때
const tail = () => (snow ? "-snow" : "");
const TURN = 4;                                     // 문 · 분수 그림이 1초에 넘어가는 장 수(문은 여덟 장이라 두 바퀴에 4초)
// 먼저 정확히 두 배로 키워 두고 게임에는 부드럽게 얹는다 — 화면 배율이 딱 떨어지지 않을 때 점 크기가 들쭉날쭉해 걸을 때 자글거리지 않게
const bigs = new WeakMap();
function big(im) {
  if (!im) return null;
  let c = bigs.get(im);
  if (!c) {
    c = document.createElement("canvas"); c.width = im.naturalWidth * K; c.height = im.naturalHeight * K;
    const q = c.getContext("2d"); q.imageSmoothingEnabled = false; q.drawImage(im, 0, 0, c.width, c.height);
    bigs.set(im, c);
  }
  return c;
}
const ground = () => (PLAZA_PIXEL ? big(mapImg(`${DIR}ground${tail()}.webp`)) : null);
const atlas = (bare) => (PLAZA_PIXEL ? big(mapImg(`${DIR}atlas${bare ? "" : tail()}.webp`)) : null);
export const warmPlazaPixel = () => { ground(); atlas(); };

export function drawPixelGround(ctx, M, cam, w, h) {
  const im = ground();
  if (!im) return false;
  ctx.save(); ctx.imageSmoothingEnabled = true;
  ctx.fillStyle = snow ? "#a9bdd0" : "#56764d"; ctx.fillRect(0, 0, w, h);
  ctx.drawImage(im, -Math.round(cam.x), -Math.round(cam.y), M.w, M.h);   // 선 물건과 같은 반올림 — 바닥만 떨리지 않게
  ctx.restore();
  return true;
}
// 이름의 그림을 발밑 (x, y) 에 놓는다. bare 는 눈 없는 그림(도트 사냥터의 문)
export function drawPixel(ctx, name, x, y, time = 0, bare = false) {
  const im = atlas(bare), s = PIXEL_SHEET[name];
  if (!im || !s) return false;
  const [sx, sy, w, h, fx, fy, n] = s, f = n > 1 ? Math.floor(time * TURN) % n : 0;
  ctx.save(); ctx.imageSmoothingEnabled = true;
  ctx.drawImage(im, (sx + w * f) * K, sy * K, w * K, h * K, Math.round(x) - fx * K, Math.round(y) - fy * K, w * K, h * K);
  ctx.restore();
  return true;
}

const put = (k, ...at) => at.map(([x, y]) => ({ k: "pixel", name: k, x, y }));
export const PIXEL_PROPS = [
  ...put("lamp", [822, 335], [978, 335], [822, 960], [978, 960], [300, 592], [1470, 592], [560, 540], [1240, 540], [690, 960], [1450, 1045], [330, 1010]),
  ...put("bench", [760, 480], [1040, 480], [1185, 690]),
  ...put("flag0", [705, 445]), ...put("flag1", [1085, 445]), ...put("flag2", [1165, 815]), ...put("flag3", [585, 805]),
  ...put("planter", [332, 385], [1302, 385], [1440, 875]), ...put("planter2", [500, 385], [1470, 385], [1040, 1135], [800, 1120]),
  ...put("crate", [160, 335], [1645, 340], [1630, 885]), ...put("barrel", [672, 340], [1130, 345], [1240, 850]),
  ...put("oak", [85, 320], [1725, 340], [300, 1190]), ...put("oak2", [65, 1180]),
  ...put("pine", [130, 225], [55, 215], [650, 215], [1175, 215], [1690, 205], [1760, 240], [40, 790], [1765, 800], [1000, 200], [800, 200]),
  ...put("bush", [60, 420], [320, 560], [640, 520], [1500, 560], [1160, 520], [55, 740], [1690, 740], [420, 1180], [760, 1180], [1120, 920], [1290, 1180], [1590, 760], [1060, 1185], [1480, 1180]),
  ...put("bush2", [150, 580], [700, 180], [1760, 540], [300, 735], [1290, 720], [170, 1130], [1360, 1000], [1120, 180]),
];
