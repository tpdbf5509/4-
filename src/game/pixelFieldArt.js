/* 도트 사냥터 그리기(1월 2일 사용자 「도트로 바꾼 사냥터도 도트로」) — 토끼 · 늑대 · 멧돼지 · 고릴라 · 고블린 사냥터.
   그림은 tools/pixel-fields.py 가 쓴 field-px/<맵>.webp(바닥, 길과 위쪽 숲 포함)와 trees.webp(나무). 한 점 = 게임 땅 2px.
   지금은 테스트 서버(?test)에서만 보인다. 실제 게임에 열 때 PIXEL_FIELDS 를 true 로 바꾼다.
   그림이 아직 안 왔거나 못 불러오면 false 를 돌려 예전 그림을 쓰게 한다. 나무 자리 · 판정은 예전과 같다 */
import { mapImg } from "./art.js";
import { TEST_MODE } from "../net/testMode.js";

const PIXEL_FIELDS = TEST_MODE;
const DIR = "/assets/game/rpg/field-px/", K = 2;
const ROWS = ["field", "wolf", "boar", "gorilla", "goblin"];    // 나무 시트 줄 차례
const TREE = { w: 64, h: 72, fx: 32, fy: 66 };
const HIDE = 0.45;                                   // 내 캐릭터가 나무 뒤에 서면 이만큼만 진하게
export const isPixelField = (id) => PIXEL_FIELDS && ROWS.includes(id);

// 보이는 곳만 먼저 정확히 두 배로 키운 뒤 게임에 부드럽게 얹는다(광장과 같은 방법). 맵이 커서 통째로 키워 두지 않는다
let view = null;
export function drawPixelField(ctx, M, cam, w, h) {
  const im = isPixelField(M.id) && mapImg(`${DIR}${M.id}.webp`);
  if (!im) return false;
  mapImg(`${DIR}trees.webp`);
  const cx = Math.round(cam.x), cy = Math.round(cam.y), sx = Math.floor(cx / K), sy = Math.floor(cy / K);
  const nw = Math.ceil(w / K) + 2, nh = Math.ceil(h / K) + 2;
  view ||= document.createElement("canvas");
  if (view.width !== nw * K || view.height !== nh * K) { view.width = nw * K; view.height = nh * K; }
  const q = view.getContext("2d");
  q.imageSmoothingEnabled = false;
  q.fillStyle = "#3f5f47"; q.fillRect(0, 0, view.width, view.height);
  q.drawImage(im, sx, sy, nw, nh, 0, 0, nw * K, nh * K);
  ctx.save(); ctx.imageSmoothingEnabled = true;
  ctx.drawImage(view, sx * K - cx, sy * K - cy);
  ctx.restore();
  return true;
}

// 나무 시트를 두 배로 키워 둔 판 — 한 번만 만든다
let big = null;
export function drawPixelTree(ctx, id, t, me) {
  const im = isPixelField(id) && mapImg(`${DIR}trees.webp`);
  if (!im) return false;
  if (!big) {
    big = document.createElement("canvas"); big.width = im.naturalWidth * K; big.height = im.naturalHeight * K;
    const q = big.getContext("2d"); q.imageSmoothingEnabled = false; q.drawImage(im, 0, 0, big.width, big.height);
  }
  const col = (t.pine ? 0 : 2) + (Math.floor(t.seed) % 2), x = Math.round(t.x), y = Math.round(t.y);
  const behind = me && me.y < y && me.y > y - 125 && Math.abs(me.x - x) < 52;
  ctx.save();
  if (behind) ctx.globalAlpha *= HIDE;
  ctx.drawImage(big, col * TREE.w * K, ROWS.indexOf(id) * TREE.h * K, TREE.w * K, TREE.h * K, x - TREE.fx * K, y - TREE.fy * K, TREE.w * K, TREE.h * K);
  ctx.restore();
  return true;
}
