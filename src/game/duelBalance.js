import { BLOOD_STATE } from "./bloodJobData.js";
import { runeHealIn, runeShieldIn } from "./rune.js";   // 룬 부가 능력치 — 받는 회복량 · 보호막량
/* 결투장 전용 수치. 사냥터 PvP와 PvE는 기존 수치를 쓴다. */
export const DUEL = {
  dmgMul: 0.03, bloodMul: 2.0, basicPct: 0.04, skillPct: 0.18, ultPct: 0.25, // 약한 공격은 그대로 두고 강한 공격은 시전별로 제한한다
  // bloodMul — BLOOD-001 결투 피해만 공통 계산(dmgMul) 대비 ×2.0(11월 16일 사용자 기획). 상한 · 방어 · 보호막은 그대로, 다른 직업은 그대로
  jobMul: { wyvern: 1.2075 },  // 와이번 나이트 결투 피해 — 12월 23일 +5%, 12월 25일 여기서 +15% 더(1.05 × 1.15, 사용자). 한도는 아래 jobCap
  // 직업 전용 한도(12월 29일 사용자 「용기사만 따로 데미지 제한」) — 상대 최대 체력 몫 그대로, jobMul 을 다시 곱하지 않는다. 표에 없는 직업은 위 공통 한도.
  // 와이번은 큰 한 방 위주라 공통 18% 에서는 1초 차징과 8초 차징 일섬이 똑같이 들어갔다.
  // basic · skill · ult — 평타 한 대 · 스킬 한 번 · 종언의 용성. sky — 천공 지배 폭격 합계. slash — 염룡일섬 [바로 뗌, 완전 충전], 충전한 만큼 사이 값
  // 같은 날 「약해」 — 전설 갑옷 · 검사 · 방어 룬 20%면 약 38%가 더 깎여 28%가 17%로 들어갔다. 가장 큰 기술도 100% 아래로 두어 한 방에 끝나지 않게 한다.
  // 12월 30일 「너무 쌔」 — 45% · 80% · 95% 와 28% · 50% · 60% 의 가운데로 낮췄다
  jobCap: { wyvern: { basic: 0.06, skill: 0.35, ult: 0.6, sky: 0.45, slash: [0.35, 0.75] } },
  // 결투 치명타 피해(12월 28일 사용자 「치명타 피해만 줄이기」) — base(기본 150%)까지는 그대로, 넘는 몫은 over 만 넣는다.
  // 고레벨은 치명타 피해가 1000~3000% 라 치명타가 거의 다 상한에 걸려 능력치 차이가 안 났다. 0.1 이면 800레벨 1055% → 약 240%, 2200레벨 3154% → 약 450%
  crit: { base: 1.5, over: 0.1 },
  bloodSwordMul: 0.27,   // 혈검 결투 피해 — 상한 적용 뒤 ×0.27(11월 30일 사용자 — 결투장 약 4500 → 약 1200). 사냥터 · PvE 는 그대로
  bloodShotCd: 4.5,      // 적혈탄 결투 대기 — 모든 단계 4.5초(11월 30일 사용자). 사냥터 · PvE 는 단계별 0.1 · 0.5 · 0.7초 그대로
  healMul: 0.5, shieldMul: 0.6,                              // 회복·보호막은 생성할 때 한 번만 줄인다
  calm: 7, calmRegen: 0.01,                                 // 피해 없이 7초 뒤 초당 최대 체력의 1% 회복
  ready: 3, time: 300, end: 2.5,                            // time — 1대1 제한 시간 300초(12월 5일 사용자 「결투장 시간 5분」, 예전 90초)
  // 줄어드는 결투장(12월 5일 사용자 「3분 초과부터 맵 크기가 점점 줄어들게」) — 싸움 시작 뒤 start 초부터 span 초 동안
  // 칸(타원)이 원래 크기의 min 까지 줄고 그 뒤로는 그대로. 벽이 안쪽으로 밀어내므로 바깥에 남는 사람은 없다(피해 없음).
  // 2대2 는 시간 제한이 없어도 지난 시간으로 똑같이 줄어든다
  shrink: { start: 180, span: 90, min: 0.35 },
  // 원거리 히든 직업 평타(12월 5일 사용자 「원거리 히든 직업 결투장 평타 데미지 올리자」) — 결투장에서만.
  // 평타 피해 ×mul, 평타 한 대 상한도 basicPct → pct. 사거리 400 넘는 평타(hiddenFamilyData.js HIDDEN_RANGE)만.
  // BLOOD-001 은 이미 모든 결투 피해 ×2(bloodMul)라 넣지 않았다
  rangedBasic: { jobs: ['gambler', 'engineer', 'illusionist'], mul: 1.5, pct: 0.06 }, reqT: 30, honorRate: 0.1, honorBase: 100,   // honorBase — 이길 때 기본 명예(12월 22일 사용자 10 → 100). 진 쪽 주간 명예도 같은 양만큼 줄어든다
  voteT: 10, voteEnd: 1.5,                                  // 4대4 맵 투표 — 10초 동안 받고 여덟 명이 다 고르면 1.5초 뒤 바로 시작(12월 28일 사용자 「투표로 맵 고르게」)
  askGap: 5, reaskGap: 20,                                  // 결투 신청 간격 — 아무에게나 5초에 한 번 · 같은 사람에게는 20초에 한 번(11월 7일 반복 신청으로 렉)
};
export const duelCrit = m => Math.min(m, DUEL.crit.base) + Math.max(0, m - DUEL.crit.base) * DUEL.crit.over;
// BLOOD-001 탈진(11월 28일 사용자) — 체력 회복 -95%. 모든 회복 길이 이 값을 곱한다(h.bd.rg.k 2 = 탈진)
export const healCut = h => (h?.bd?.rg?.k === 2 ? 1 + BLOOD_STATE.tired.heal : 1);
export const inDuel = h => h?.map === 'arena' && h.dvs >= 0;
export const duelHealing = (h, amount) => amount * (inDuel(h) ? DUEL.healMul : 1) * healCut(h) * runeHealIn(h);
export const duelShield = (h, amount) => amount * (inDuel(h) ? DUEL.shieldMul : 1) * runeShieldIn(h);
// 지연 타격도 예약할 때의 시전을 쓴다. 현재 시전은 판정 뒤 되돌린다.
export function withCast(h, cast, fn) {
  const previous = h.cast;
  h.cast = cast;
  try { return fn(); } finally { h.cast = previous; }
}
// 직렬화로 나뉜 같은 시전의 참조를 스냅샷 복원 때 다시 잇는다.
let castSequence = 0;
const castEpoch = Date.now().toString(36);
export const makeCast = () => ({ raw: 0, id: `${castEpoch}:${++castSequence}` });
export function restoreCasts(value, seen = new Map()) {
  if (!value || typeof value !== 'object') return value;
  if (value.id && value.raw !== undefined) {
    if (seen.has(value.id)) return seen.get(value.id);
    seen.set(value.id, value);
  }
  for (const key of Object.keys(value)) value[key] = restoreCasts(value[key], seen);
  return value;
}
