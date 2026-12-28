/* 결투가 끊기면 화면 선명도를 낮춘다(12월 28일 사용자 결정 「끊길 때만 자동으로 낮추기」). 여덟 명이 스킬을 쓰면 칠하는 넓이가 무거웠다.
   프레임 간격(평균)이 slow ms 를 hold 초 넘게 웃돌면 k 배로 낮춘다. 그 결투 동안은 유지한다 — 오르내리면 화면이 깜빡이듯 바뀐다. 결투장을 나가면 되돌린다 */
export const DUEL_RES = { slow: 24, hold: 1, k: 0.7 };
export const newDuelRes = () => ({ t: 0, k: 1 });
// s 상태 · inDuel 결투장에 있는가 · ms 평균 프레임 간격 · dt 지난 시간(초). 지금 해상도 배율을 돌려준다
export function stepDuelRes(s, inDuel, ms, dt) {
  if (!inDuel) { s.t = 0; s.k = 1; }
  else if (s.k === 1) { s.t = ms > DUEL_RES.slow ? s.t + Math.min(dt, 0.1) : 0; if (s.t >= DUEL_RES.hold) s.k = DUEL_RES.k; }   // 다른 탭에 다녀온 긴 한 프레임은 0.1초로만 센다
  return s.k;
}
