/* ── 결투장 명예 — 총 명예 · 주간 명예 · 주간 순위 보상(11월 30일 사용자 기획) ─────────────
   - 주간 명예 = 이번 주 명예(가방 bag.hw). 한국 시간 월요일 0시에 갈린다(심연의 탑 · 길드와 같은 주).
     이기면 상대 주간 명예의 10% + 100 을 얻고(duelBalance.js honorRate · honorBase), 지면 상대가 얻은 만큼 잃는다(0 아래 없음).
   - 총 명예 = 주간 명예로 얻은 명예를 모두 더한 기록(영웅 h.honor, 예전 「명예」 그대로). 얻을 때만 오르고 잃지도 초기화되지도 않는다(11월 30일 사용자).
   - 주간 명예가 1 이상인 사람만 주간 순위에 든다(0 은 미참여). 지난주 1 · 2 · 3등은 명예 순위판의 「보상 받기」로 오닉스를 받는다(12월 22일 사용자 — 예전에는 접속할 때 저절로).
   규칙은 duel.js finish, 순위 · 지급은 장부(server/src/ledger-honor.js), 창은 RpgView.jsx 명예 순위판 */
import { abyssWeek as honorWeek, prevWeek, weekReset } from "./abyssData.js";
import { addOx } from "./onyxSource.js";

export { honorWeek, prevWeek, weekReset };

export const HONOR_WEEK = {
  reward: [50, 25, 10],   // 지난주 1 · 2 · 3등 오닉스 — 1등 50 · 2등 25 는 사용자 결정, 3등 10 은 정한 값(사용자 확인 전)
  min: 1,                 // 주간 순위에 드는 최소 주간 명예 — 0 은 미참여
  freezeMin: 10,          // 월요일 0시 뒤 이만큼(분) 기다렸다가 지난주 순위를 굳힌다 — 0시 직전 결투의 저장이 들어올 시간
  show: 20,               // 창에 보이는 순위 수
};
export const honorWeekReward = (rank) => (rank >= 1 && HONOR_WEEK.reward[rank - 1]) || 0;

/* 가방의 주간 명예 bag.hw — { w 이번 주(월요일 날짜), n 주간 명예, at 마지막으로 오른 때(ms, 동점이면 먼저 닿은 쪽이 위),
   pw · pn · pat 지난주 값(월요일에 굳히기 전까지 지난주 순위를 셈한다) } */
const int = (v, max) => Math.min(max, Math.max(0, Math.floor(Number(v) || 0)));
const day = (v) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");
export function cleanHw(d) {
  if (!d || typeof d !== "object") return { w: "", n: 0, at: 0, pw: "", pn: 0, pat: 0 };
  return { w: day(d.w), n: int(d.n, 1e9), at: int(d.at, 1e15), pw: day(d.pw), pn: int(d.pn, 1e9), pat: int(d.pat, 1e15) };
}
// 주가 바뀌었으면 이번 주 값을 지난주 칸으로 옮긴다(한 주 넘게 쉬었으면 지난주도 비운다)
export function rollHw(hw, week) {
  if (hw.w === week) return hw;
  const keep = hw.w === prevWeek(week);
  return { w: week, n: 0, at: 0, pw: keep ? hw.w : "", pn: keep ? hw.n : 0, pat: keep ? hw.at : 0 };
}
// 어느 주의 주간 명예 — { n, at } 또는 null(그 주 기록 없음 · 0)
export function weekHonor(hw, week) {
  const h = cleanHw(hw);
  if (h.w === week && h.n >= HONOR_WEEK.min) return { n: h.n, at: h.at };
  if (h.pw === week && h.pn >= HONOR_WEEK.min) return { n: h.pn, at: h.pat };
  return null;
}
// 화면 — 이번 주 내 주간 명예
export const myWeekHonor = (bag, now = Date.now()) => (weekHonor(bag && bag.hw, honorWeek(now)) || { n: 0 }).n;
// 영웅의 이번 주 주간 명예 — 가방이 있으면(서버 · 방장) 가방에서, 손님 화면의 남은 스냅샷 값 h.whv 에서
export const heroWeekHonor = (h, now = Date.now()) => (h && h.bag ? myWeekHonor(h.bag, now) : Math.max(0, Math.floor(Number(h && h.whv) || 0)));

// 이겼다 — 총 명예와 주간 명예에 함께 더한다
export function honorWin(h, gain, now = Date.now()) {
  const n = int(gain, 1e9);
  h.honor = int((h.honor || 0) + n, 1e9);
  if (!h.bag) return n;
  const hw = rollHw(cleanHw(h.bag.hw), honorWeek(now));
  hw.n = int(hw.n + n, 1e9);
  if (n > 0) hw.at = now;
  h.bag.hw = hw;
  return n;
}
// 졌다 — 상대가 얻은 만큼 주간 명예에서 뺀다(0 아래로는 안 내려간다). 총 명예는 얻은 기록이라 그대로. 실제로 뺀 몫을 돌려준다
export function honorLose(h, loss, now = Date.now()) {
  const n = int(loss, 1e9);
  if (!h.bag) return 0;
  const hw = rollHw(cleanHw(h.bag.hw), honorWeek(now)), lost = Math.min(hw.n, n);
  hw.n -= lost;
  h.bag.hw = hw;
  return lost;
}

// 주간 순위 보상을 저장 기록 data 에 넣는다 — 넣은 오닉스 수(장부가 부른다)
export function payHonorWeek(data, rank) {
  const n = honorWeekReward(rank);
  if (!n || !data || !data.bag || typeof data.bag !== "object") return 0;
  const put = addOx(data.bag, n);
  if (put) data.bag.v = (Number(data.bag.v) || 0) + 1;
  return put;
}
