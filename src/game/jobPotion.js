/* ── 직업의 물약(shopData.js jobup) — 직업 레벨과 열린 연마를 lv 만큼 올린다. 직업 레벨이 없는 1차 전직은 전직 숙련도가 오른다.
   모든 직업이 같은 꼴 J = { lv, xp, tr: [[연마 레벨, 경험치] × 3] } 이고 최고 직업 레벨 200 · 연마 50 도 같다. 판정은 shop.js puse */
import { bloodOn } from "./bloodJob.js";
import { BLOOD, TRAIN_UNLOCK } from "./bloodJobData.js";
import { KITSUNE_ID, KS_JOB } from "./kitsuneData.js";
import { SX_JOB, sxAwake, sxDone } from "./sxJob.js";
import { cleanAdvM, MASTERY_MAX } from "./advData.js";
import { advOf } from "./advance.js";

const LV_MAX = BLOOD.maxLv, TRAIN_MAX = BLOOD.train.max;
// 지금 직업의 성장 칸 — { J, open 연마가 열리는 직업 레벨 }. 획득 시험으로 빌린 직업은 오르지 않는다
function slotOf(h) {
  const { bd, hj } = h.bag;
  if (bloodOn(h)) return bd.trial ? null : { J: bd, open: TRAIN_UNLOCK };
  const J = hj && hj.active && hj.jobs && hj.jobs[hj.active];
  if (J) return hj.trial ? null : { J, open: hj.active === KITSUNE_ID ? KS_JOB.trainLv : [1, 1, 1] };
  return sxAwake(h) ? { J: h.bag.sx, open: SX_JOB.trainLv } : null;
}
const canTrain = (S, i) => S.J.lv >= S.open[i] && S.J.tr[i][0] < TRAIN_MAX;
// 마실 수 없는 까닭 — 되면 ""
export function whyJobUp(h) {
  const S = slotOf(h);
  if (S) return S.J.lv < LV_MAX || (S.J.tr || []).some((_, i) => canTrain(S, i)) ? "" : "직업 레벨과 연마가 모두 최고입니다";
  if (h.bag.hj?.trial || h.bag.bd?.trial) return "시험 중에는 마실 수 없습니다";
  if (!advOf(h)) return "전직한 뒤에 마실 수 있습니다";
  return cleanAdvM(h.advM) < MASTERY_MAX ? "" : "전직 숙련도가 이미 최고입니다";
}
// 올린다 — 안내 글을 돌려준다. fx 는 섬멸자 완성 연출에 쓴다
export function jobUp(g, h, p, fx) {
  const S = slotOf(h);
  if (!S) {
    const was = cleanAdvM(h.advM);
    h.advM = cleanAdvM(was + p.mastery);
    return `전직 숙련도 +${h.advM - was}`;
  }
  const J = S.J, out = [];
  if (!Array.isArray(J.tr)) J.tr = [[0, 0], [0, 0], [0, 0]];
  J.lv = J.lv || 1; J.xp = J.xp || 0;
  if (J.lv < LV_MAX) { J.lv = Math.min(LV_MAX, J.lv + p.lv); if (J.lv >= LV_MAX) J.xp = 0; out.push(`직업 레벨 ${J.lv}`); }
  const n = J.tr.filter((q, i) => {
    if (!canTrain(S, i)) return false;
    q[0] = Math.min(TRAIN_MAX, q[0] + p.lv);
    if (q[0] >= TRAIN_MAX) q[1] = 0;
    return true;
  }).length;
  if (n) out.push(`연마 ${n}개 +${p.lv}`);
  if (sxAwake(h)) sxDone({ fx }, g, h);
  return out.join(" · ");
}
