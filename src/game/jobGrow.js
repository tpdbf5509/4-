/* ── 직업 성장 배율 — 직업의 물약(shopData.js jobup)이 남아 있으면 그 배수, 아니면 1. 룬 던전에서는 다른 물약처럼 쉰다.
   모든 직업의 jobXp · trainXp 와 전직 숙련도(advance.js masteryGain)가 1분 한도를 센 뒤에 곱한다 — 한도에 걸려도 2배가 그대로 남는다 */
import { isRuneDg } from "./dungeonData.js";

export const growMul = (h) => (h && h.bf && h.bf.job && h.bf.job.t > 0 && !isRuneDg(h.map) ? h.bf.job.a || 1 : 1);
