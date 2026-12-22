/* 스탯 세팅 저장 — 찍은 스탯을 칸에 저장하고 불러온다(12월 22일 사용자 기획).
   칸은 0개로 시작해 오닉스로 한 칸씩 연다. 여는 것은 전용 서버(g.server)만 판정하고, 연 칸 수는 장부가 지킨다(onyxData.js protectOx → protectSs).
   가방 bag.ss = { n 연 칸 수, l [칸마다 스탯 포인트 배열(STAT_IDS 차례) 또는 0(빈 칸)] }. 판정은 rpg.js rpgStatSet */
export const STAT_SET = {
  max: 5,                  // 최대 칸 수(사용자 결정)
  price: 200,              // 한 칸 여는 오닉스(사용자 결정 — 칸마다 같은 값)
};
const STATS_N = 5;         // 스탯 가짓수(rpg.js STAT_IDS) — rpg.js 를 부르면 장부 묶음이 커져 수만 적는다. 시험이 맞춰 본다
const int = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
export const statSets = (bag) => cleanSs(bag && bag.ss) || { n: 0, l: [] };
export function cleanSs(d) {
  const n = int(d && d.n, STAT_SET.max);
  if (!n) return null;
  const l = Array.isArray(d.l) ? d.l : [];
  return { n, l: Array.from({ length: n }, (_, i) => (Array.isArray(l[i]) ? Array.from({ length: STATS_N }, (_, k) => int(l[i][k], 1e5)) : 0)) };
}
// 화면 저장 — 연 칸 수는 장부 값 그대로, 칸에 담은 포인트는 화면 값(불러올 때 레벨 몫으로 다시 거른다)
export function protectSs(bag, ob) {
  const n = statSets(ob).n;
  const ss = cleanSs({ n, l: (bag.ss || ob.ss || {}).l });
  if (ss) bag.ss = ss; else delete bag.ss;
}
