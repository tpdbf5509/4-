/* 세팅 저장 — 낀 룬과 입은 방어구를 칸에 저장하고 불러온다(12월 22일 사용자 기획. 스탯은 저장하지 않는다).
   칸은 0개로 시작해 오닉스로 한 칸씩 연다. 여는 것은 전용 서버(g.server)만 판정하고, 연 칸 수는 장부가 지킨다(onyxData.js protectOx → protectSs).
   가방 bag.ss = { n 연 칸 수, l [칸마다 { r [룬 번호 × 4], a [방어구 "등급:세트" × 4(ARMOR_SLOTS 차례)] } 또는 0(빈 칸)] }.
   룬은 저마다 달라 번호로, 방어구는 같은 부위 · 등급 · 세트면 같은 물건이라 종류로 적는다(같은 것을 팔아도 남은 것을 입는다). 판정은 rpg.js rpgStatSet */
export const STAT_SET = {
  max: 5,                  // 최대 칸 수(사용자 결정)
  price: 200,              // 한 칸 여는 오닉스(사용자 결정 — 칸마다 같은 값)
};
const SLOTS = ["head", "body", "legs", "feet"];   // 방어구 부위(armorData.js ARMOR_SLOTS 차례)
const IDX = [0, 1, 2, 3];
const int = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
export const statSets = (bag) => cleanSs(bag && bag.ss) || { n: 0, l: [] };
const cleanOne = (q) => (q && typeof q === "object" && Array.isArray(q.r) && Array.isArray(q.a)   // 12월 22일 처음 몇 분 동안 저장된 스탯 배열은 빈 칸이 된다
  ? { r: IDX.map((i) => int(q.r[i], 1e9)), a: IDX.map((i) => (/^\d:\w{0,20}$/.test(q.a[i]) ? q.a[i] : "")) } : 0);
export function cleanSs(d) {
  const n = int(d && d.n, STAT_SET.max);
  if (!n) return null;
  const l = Array.isArray(d.l) ? d.l : [];
  return { n, l: Array.from({ length: n }, (_, i) => cleanOne(l[i])) };
}
// 화면 저장 — 연 칸 수는 장부 값 그대로, 칸에 담은 것은 화면 값(불러올 때 가진 물건만 낀다)
export function protectSs(bag, ob) {
  const n = statSets(ob).n;
  const ss = cleanSs({ n, l: (bag.ss || ob.ss || {}).l });
  if (ss) bag.ss = ss; else delete bag.ss;
}
const kindOf = (a) => `${a.g}:${a.set || ""}`;
// 지금 끼고 있는 것
export function gearNow(bag) {
  const e = (bag.rn && bag.rn.e) || [], ae = bag.ae || {};
  return { r: IDX.map((i) => e[i] || 0), a: SLOTS.map((s) => { const q = ae[s] && (bag.a || []).find((x) => x.u === ae[s]); return q ? kindOf(q) : ""; }) };
}
// 저장한 칸을 지금 가방에서 찾는다 — r 룬 · a 방어구(없으면 null) · miss 가방에 없는 수
export function gearFind(bag, q) {
  const r = q.r.map((u) => (u && ((bag.rn && bag.rn.l) || []).find((x) => x.u === u)) || null);
  const a = q.a.map((k, i) => {
    if (!k) return null;
    const own = (bag.a || []).filter((x) => x.s === SLOTS[i] && kindOf(x) === k);
    return own.find((x) => x.u === (bag.ae || {})[SLOTS[i]]) || own[0] || null;
  });
  return { r, a, miss: IDX.reduce((n, i) => n + (q.r[i] && !r[i] ? 1 : 0) + (q.a[i] && !a[i] ? 1 : 0), 0) };
}
// 불러오기 — 룬 네 칸과 방어구 네 부위를 저장한 대로 바꾼다. 빈 자리와 가방에 없는 것은 비운다. 없는 수를 돌려준다
export function gearWear(bag, q) {
  const f = gearFind(bag, q);
  if (bag.rn) bag.rn.e = f.r.map((x) => (x ? x.u : 0));
  bag.ae = {};
  f.a.forEach((x, i) => { if (x) bag.ae[SLOTS[i]] = x.u; });
  return f.miss;
}
