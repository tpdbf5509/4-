import { BLOOD_STATE } from "./bloodJobData.js";
/* 결투장 전용 수치. 사냥터 PvP와 PvE는 기존 수치를 쓴다. */
export const DUEL = {
  dmgMul: 0.03, bloodMul: 2.0, basicPct: 0.04, skillPct: 0.18, ultPct: 0.25, // 약한 공격은 그대로 두고 강한 공격은 시전별로 제한한다
  // bloodMul — BLOOD-001 결투 피해만 공통 계산(dmgMul) 대비 ×2.0(11월 16일 사용자 기획). 상한 · 방어 · 보호막은 그대로, 다른 직업은 그대로
  bloodSwordMul: 0.27,   // 혈검 결투 피해 — 상한 적용 뒤 ×0.27(11월 30일 사용자 — 결투장 약 4500 → 약 1200). 사냥터 · PvE 는 그대로
  bloodShotCd: 4.5,      // 적혈탄 결투 대기 — 모든 단계 4.5초(11월 30일 사용자). 사냥터 · PvE 는 단계별 0.1 · 0.5 · 0.7초 그대로
  healMul: 0.5, shieldMul: 0.6,                              // 회복·보호막은 생성할 때 한 번만 줄인다
  calm: 7, calmRegen: 0.01,                                 // 피해 없이 7초 뒤 초당 최대 체력의 1% 회복
  ready: 3, time: 90, end: 2.5, reqT: 30, honorRate: 0.1, honorBase: 10,
  askGap: 5, reaskGap: 20,                                  // 결투 신청 간격 — 아무에게나 5초에 한 번 · 같은 사람에게는 20초에 한 번(11월 7일 반복 신청으로 렉)
};
// BLOOD-001 탈진(11월 28일 사용자) — 체력 회복 -95%. 모든 회복 길이 이 값을 곱한다(h.bd.rg.k 2 = 탈진)
export const healCut = h => (h?.bd?.rg?.k === 2 ? 1 + BLOOD_STATE.tired.heal : 1);
export const inDuel = h => h?.map === 'arena' && h.dvs >= 0;
export const duelHealing = (h, amount) => amount * (inDuel(h) ? DUEL.healMul : 1) * healCut(h);
export const duelShield = (h, amount) => amount * (inDuel(h) ? DUEL.shieldMul : 1);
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
