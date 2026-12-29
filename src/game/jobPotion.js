/* ── 직업의 물약(shopData.js jobup) — dur 초 동안 직업 레벨 · 연마 · 전직 숙련도가 mul 배로 오른다(12월 29일 사용자, 그전에는 바로 +1).
   여기는 마실 수 있는지만 본다. 효과는 shop.js puse 가 h.bf.job 에 걸고 jobGrow.js growMul 이 곱한다 */
import { bloodOn } from "./bloodJob.js";
import { BLOOD } from "./bloodJobData.js";
import { sxAwake } from "./sxJob.js";
import { cleanAdvM, MASTERY_MAX } from "./advData.js";
import { advOf } from "./advance.js";

// 지금 직업의 성장 칸 J = { lv, xp, tr: [[연마 레벨, 경험치] × 3] } — 최고 직업 레벨 200 · 연마 50 은 모든 직업이 같다
function growOf(h) {
  if (bloodOn(h)) return h.bag.bd;
  const hj = h.bag.hj;
  return (hj && hj.active && hj.jobs && hj.jobs[hj.active]) || (sxAwake(h) ? h.bag.sx : null);
}
// 마실 수 없는 까닭 — 되면 "". 오를 것이 없을 때 헛되이 쓰지 않게 막는다
export function whyJobUp(h) {
  if (h.bag.hj?.trial || h.bag.bd?.trial) return "시험 중에는 마실 수 없습니다";
  const J = growOf(h);
  if (J) return !(J.lv >= BLOOD.maxLv) || (J.tr || []).some((q) => q[0] < BLOOD.train.max) ? "" : "직업 레벨과 연마가 모두 최고입니다";
  if (!advOf(h)) return "전직한 뒤에 마실 수 있습니다";
  return cleanAdvM(h.advM) < MASTERY_MAX ? "" : "전직 숙련도가 이미 최고입니다";
}
