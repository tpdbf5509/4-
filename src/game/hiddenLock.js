/* 히든 직업 스킬 해금 — 직업 레벨과 연마로 연다. 레비아탄 007(12월 7일)의 규칙을 012 · 013 · 014 와 함께 쓴다(12월 31일 사용자 「연마별 스킬 해금 안돼있는거 같아」 · 「3개 다」).
   조건 U — lv 직업 레벨 · tr [갈래, 연마 레벨] · all 연마 셋 모두. 판정(각 직업 Job.js 의 입력)과 스킬 칸 · 설명 창이 같은 함수를 쓴다. J = { lv, tr: [[연마 레벨, 경험치] × 3] } */
import { CK_TRAIN_NAMES } from "./checkmaterData.js";
import { WK_TRAIN_NAMES } from "./wukongData.js";
import { BD_TRAIN_NAMES } from "./blackdragonData.js";

const trOf = (J, i) => (Array.isArray(J.tr) && J.tr[i] && J.tr[i][0]) || 0;
const lack = (U, J) => ((J.lv || 1) < U.lv ? "lv" : U.tr && trOf(J, U.tr[0]) < U.tr[1] ? "tr" : U.all && [0, 1, 2].some((i) => trOf(J, i) < U.all) ? "all" : "");   // 모자란 첫 조건
export function lockWhy(U, names, J) {            // 잠긴 까닭, 열렸으면 ""
  if (!U) return "";
  if (!J) return "잠김";
  const w = lack(U, J);
  return !w ? "" : w === "lv" ? `직업 레벨 ${U.lv}에 열립니다` : w === "tr" ? `${names[U.tr[0]]} ${U.tr[1]}에 열립니다` : `연마 셋 모두 ${U.all}에 열립니다`;
}
export function lockShort(U, names, J) {          // 스킬 칸 글자 — 모자란 조건 하나만 짧게
  const w = lack(U, J);
  return w === "lv" ? `레벨 ${U.lv}` : w === "tr" ? `${names[U.tr[0]].replace(" 연마", "")} ${U.tr[1]}` : `연마 ${U.all}`;
}
export const lockNeed = (U, names) => (!U ? "직업 레벨 1" : [`직업 레벨 ${U.lv}`, U.tr && `${names[U.tr[0]]} ${U.tr[1]}`, U.all && `연마 셋 모두 ${U.all}`].filter(Boolean).join(" · "));

/* 해금 표(정한 값) — 갈래마다 첫 스킬은 직업 레벨만으로 열린다(그 갈래 연마를 올릴 스킬이 있어야 한다). 둘째부터는 그 갈래 연마도, 마지막 궁극기는 200레벨 + 연마 셋 모두 30 */
export const HJ_UNLOCK = {
  checkmater: {
    pawn: { lv: 1 }, knight: { lv: 5, tr: [0, 3] }, bishop: { lv: 20, tr: [0, 7] }, rook: { lv: 40, tr: [0, 12] }, king: { lv: 80, tr: [0, 20] }, queen: { lv: 130, tr: [0, 30] },
    castle: { lv: 10 }, passant: { lv: 50, tr: [1, 5] }, promo: { lv: 100, tr: [1, 15] }, gambit: { lv: 150, tr: [1, 25] },
    disc: { lv: 30 }, zug: { lv: 70, tr: [2, 7] }, blind: { lv: 160, tr: [2, 20] }, mate: { lv: 200, all: 30 },
  },
  wukong: {
    pole: { lv: 1 }, form: { lv: 5, tr: [0, 3] }, whirl: { lv: 20, tr: [0, 7] }, heavy: { lv: 90, tr: [0, 20] },
    combo: { lv: 10 }, cloud: { lv: 15, tr: [1, 3] }, chase: { lv: 40, tr: [1, 8] }, counter: { lv: 70, tr: [1, 15] }, clone: { lv: 130, tr: [1, 25] },
    slab: { lv: 30 }, pillar: { lv: 100, tr: [2, 10] }, sky: { lv: 160, tr: [2, 25] }, ult: { lv: 200, all: 30 },
  },
  blackdragon: {
    draw: { lv: 1 }, cross: { lv: 5, tr: [0, 3] }, fang: { lv: 15, tr: [0, 7] }, thunder: { lv: 30, tr: [0, 12] }, flurry: { lv: 50, tr: [0, 18] },
    spin: { lv: 10 }, scales: { lv: 25, tr: [1, 3] }, coil: { lv: 45, tr: [1, 8] }, fall: { lv: 80, tr: [1, 15] }, twin: { lv: 110, tr: [1, 25] },
    nine: { lv: 60 }, domain: { lv: 90, tr: [2, 5] }, awake: { lv: 120, tr: [2, 10] }, heaven: { lv: 140, tr: [2, 15] }, sever: { lv: 170, tr: [2, 25] }, end: { lv: 200, all: 30 },
  },
};
const NAMES = { checkmater: CK_TRAIN_NAMES, wukong: WK_TRAIN_NAMES, blackdragon: BD_TRAIN_NAMES };
// free — 획득 시험에서 빌린 동안은 시험이 쓸 기술을 정한다(rtQuest.js rtSkillOk)
export const hjLock = (id, J, sk) => (J && J.free ? "" : lockWhy(HJ_UNLOCK[id][sk], NAMES[id], J));
export const hjLockOf = (h, id, sk) => { const hj = h.bag.hj; return hj.trial ? "" : hjLock(id, hj.jobs[id], sk); };
export const hjShort = (id, J, sk) => lockShort(HJ_UNLOCK[id][sk], NAMES[id], J);
export const hjNeed = (id, sk) => lockNeed(HJ_UNLOCK[id][sk], NAMES[id]);
