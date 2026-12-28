/* ── RPG 룬 — 수치는 모두 여기 한 곳(12월 11일 「업데이트 계획」) ─────────────
   스탯 창 「룬」 탭에서 넷까지 낀다. 칸은 위 · 왼쪽 · 오른쪽 · 아래(마름모). 마름모 둘레로 이웃한 두 칸끼리 상호작용한다.
   룬마다 본 능력치(강화 단계로 오른다) + 부가 능력치(+10 · +20 · +30 에 한 줄씩).
   규칙은 rune.js, 창은 src/RunePanel.jsx. RUNES · RUNE_SUBS 의 차례는 저장에 쓰니 뒤에만 더한다. */

// 룬 10종 — val(lv) = base + per × lv (%, 치명타 확률 · 치명타 피해는 %p). col 은 판 · 연결선 빛깔(톤다운)
export const RUNES = [
  { id: "battle", name: "전투의 룬", short: "전투", stat: "주 공격력", base: 2, per: 0.6, col: "#d48a7e" },     // +30 → 20%
  { id: "keen", name: "예리함의 눈", short: "예리", stat: "치명타 확률", base: 1, per: 0.3, col: "#e3b077", p: 1 },   // +30 → 10%p
  { id: "strike", name: "일격의 룬", short: "일격", stat: "치명타 피해", base: 5, per: 1.5, col: "#dc9a62", p: 1 },   // +30 → 50%p
  { id: "haste", name: "속공의 룬", short: "속공", stat: "공격 속도", base: 2, per: 0.4, col: "#86b4d8" },         // +30 → 14%
  { id: "focus", name: "집중의 룬", short: "집중", stat: "스킬 재사용 대기시간 감소", base: 2, per: 1 / 3, col: "#9aa6dc" },   // +30 → 12%
  { id: "hunt", name: "토벌의 룬", short: "토벌", stat: "몬스터에게 주는 피해", base: 2, per: 0.6, col: "#c9746e" },   // +30 → 20%(보스 포함)
  { id: "life", name: "생명의 룬", short: "생명", stat: "최대 체력", base: 3, per: 0.9, col: "#8fbf8a" },          // +30 → 30%
  { id: "guard", name: "수호의 룬", short: "수호", stat: "방어력", base: 2, per: 0.4, col: "#9cbf9e" },            // +30 → 14%(받는 피해 감소)
  { id: "mend", name: "회복의 룬", short: "회복", stat: "자연 회복량", base: 10, per: 3, col: "#a8c98a" },          // +30 → 100%
  { id: "swift", name: "질주의 룬", short: "질주", stat: "이동 속도", base: 2, per: 0.3, col: "#7fc0c4" },          // +30 → 11%
  // 크리스마스 한정 룬 둘(12월 11일 사용자, 테스트 서버 산타 보스 1%) — 색은 노란색(사용자). 본 능력치는 강화해도 그대로(per 0, 정한 해석)
  { id: "prank", name: "장난꾸러기의 룬", short: "장난", stat: "플레이어에게 받는 피해 감소", base: 3, per: 0, col: "#e6cf6e", xmas: 1 },
  { id: "star", name: "별 배달부의 룬", short: "별", stat: "보스에게 주는 피해", base: 4, per: 0, col: "#f0dc8a", xmas: 1 },
];
// 크리스마스 한정 룬 — 산타 보스 룰렛이 이 둘 가운데 하나를 뽑는다. 고유 효과 수치(사용자 원문)
export const XMAS_RUNES = [10, 11];
export const RUNE_UNIQUE = {
  prank: { cd: 14, delay: 1, r: 160, slow: 1, slowAmt: 0.2,   // r 터지는 둘레(px)는 정한 값
    text: "대시하면 출발 지점에 선물 상자를 남깁니다. 1초 뒤 상자가 터져 주변 적 플레이어를 1초간 20% 둔화시킵니다. 재발동 대기시간 14초." },
  star: { cd: 15, mul: 0.25, delay: 0.35,                     // delay 별이 떨어지는 시간은 정한 값
    text: "보스를 스킬로 맞히면 별이 떨어져 해당 보스에게 그 타격 피해의 25%만큼 추가 피해를 줍니다. 재발동 대기시간 15초." },
};
export const RUNE_BY_ID = Object.fromEntries(RUNES.map((r, i) => [r.id, { ...r, i }]));
export const runeVal = (k, lv) => RUNES[k].base + RUNES[k].per * lv;

// 부가 능력치 20종 — 한 줄을 뽑을 때 [lo, hi] 사이(소수 첫째 자리). p 는 %p
export const RUNE_SUBS = [
  { id: "atk", name: "주 공격력", lo: 2, hi: 5 },
  { id: "hp", name: "최대 체력", lo: 2, hi: 6 },
  { id: "def", name: "방어력", lo: 1, hi: 4 },
  { id: "crit", name: "치명타 확률", lo: 1, hi: 4, p: 1 },
  { id: "cdmg", name: "치명타 피해", lo: 3, hi: 10, p: 1 },
  { id: "aspd", name: "공격 속도", lo: 1, hi: 4 },
  { id: "healIn", name: "받는 회복량", lo: 3, hi: 10 },
  { id: "shieldIn", name: "받는 보호막량", lo: 3, hi: 10 },
  { id: "mobDmg", name: "일반 몬스터에게 주는 피해", lo: 2, hi: 6 },
  { id: "bossDmg", name: "보스에게 주는 피해", lo: 2, hi: 6 },
  { id: "cdr", name: "스킬 재사용 시간 감소", lo: 1, hi: 4 },
  { id: "area", name: "스킬 범위", lo: 2, hi: 6 },
  { id: "fly", name: "투사체 속도", lo: 3, hi: 10 },
  { id: "bossTake", name: "보스에게 받는 피해 감소", lo: 2, hi: 5 },
  { id: "mobTake", name: "일반 몬스터에게 받는 피해 감소", lo: 2, hi: 5 },
  { id: "farTake", name: "원거리 공격 피해 감소", lo: 2, hi: 5 },
  { id: "nearTake", name: "근접 공격 피해 감소", lo: 2, hi: 5 },
  { id: "spd", name: "이동 속도", lo: 1, hi: 4 },
  { id: "dash", name: "대시 거리", lo: 3, hi: 10 },
  { id: "outSpd", name: "전투 밖 이동 속도", lo: 3, hi: 10 },
];
export const SUB_BY_ID = Object.fromEntries(RUNE_SUBS.map((s, i) => [s.id, i]));

export const RUNE = {
  max: 30,              // 최대 강화
  subAt: [10, 20, 30],  // 이 단계에 닿을 때마다 부가 능력치가 한 줄 열린다
  bagMax: 40,           // 가방에 둘 수 있는 룬 수(낀 것 포함)
  adminBagMax: 200,
  reroll: 1000000,      // 부가 능력치 한 줄 다시 뽑기 — 코인
  sameBoost: 0.05,      // 같은 룬끼리 이웃하면 두 룬의 본 능력치 효과량 +5%씩
  cutMax: 0.6,          // 룬의 받는 피해 감소를 모두 더한 상한(60%)
  cdMin: 0.5,           // 룬으로 스킬 대기를 줄여도 이 배율까지(절반)
  outT: 5,              // 이만큼(초) 피해를 주고받지 않으면 「전투 밖」
  near: 200,            // 이 거리 안에서 친 공격은 근접 공격(받는 피해 구분)
};
// 강화 한 번 비용 — 다음 단계(1~30)마다. 확정 강화
export const RUNE_COST = [
  { to: 10, coin: 50000, mat: "blue", n: 1 },
  { to: 20, coin: 250000, mat: "eye", n: 2 },
  { to: 25, coin: 1000000, mat: "heart", n: 10 },
  { to: 30, coin: 1400000, mat: "heart", n: 20 },
];
export const runeCost = (next) => RUNE_COST.find((c) => next <= c.to) || null;

// 칸 — 0 위 · 1 왼쪽 · 2 오른쪽 · 3 아래. 이웃(마름모 둘레): 위-왼 · 위-오 · 왼-아래 · 오-아래
export const RUNE_SLOTS = ["위", "왼쪽", "오른쪽", "아래"];
export const RUNE_LINKS = [[0, 1], [0, 2], [1, 3], [2, 3]];

/* 상호작용 — 두 룬 종류 쌍(작은 번호가 앞)마다 하나. 같은 종류 쌍은 sameBoost.
   효과 종류(k)와 값은 rune.js 가 셈한다. text 는 「업데이트 계획」 원문 그대로 */
const I = (a, b, k, text, v = {}) => ({ a, b, k, text, ...v });
export const RUNE_INTER = [
  I(0, 1, "fullFirstCrit", "체력이 100%인 적에게 첫 공격을 할 때 치명타 확률 +6%p. 같은 대상에게 8초에 1회.", { crit: 6, per: 8 }),
  I(0, 2, "critThenBasic", "치명타 적중 후 3초 안에 맞히는 다음 기본 공격 피해 +7%. 재발동 5초.", { dmg: 7, win: 3, cd: 5 }),
  I(0, 3, "combo3Dmg", "4초 안에 같은 적에게 기본 공격을 연속 3회 맞히면, 2초 안에 그 적에게 맞히는 다음 기본 공격 피해 +8%. 재발동 4초.", { dmg: 8, cd: 4 }),
  I(0, 4, "skillThenBasic", "스킬 사용 후 3초 안에 맞히는 다음 기본 공격 피해 +7%. 재발동 5초.", { dmg: 7, win: 3, cd: 5 }),
  I(0, 5, "lowDmg", "체력이 35% 이하인 몬스터에게 주는 피해 +5%. 보스 포함.", { dmg: 5 }),
  I(0, 6, "fullDmg", "체력이 100%인 적에게 주는 피해 +8%.", { dmg: 8 }),
  I(0, 7, "hurtThenDmg", "피해를 받은 뒤 3초 안에 맞히는 다음 공격 피해 +6%. 재발동 6초.", { dmg: 6, win: 3, cd: 6 }),
  I(0, 8, "regenAtk", "자연 회복으로 실제 체력이 회복되면 3초간 주 공격력 +4%. 재발동 8초.", { atk: 4, dur: 3, cd: 8 }),
  I(0, 9, "dashDmg", "대시 종료 후 1.5초 안에 맞히는 첫 공격 피해 +8%.", { dmg: 8 }),
  I(1, 2, "highCdmg", "자신의 체력이 75% 이상일 때 치명타 피해 +15%p.", { cdmg: 15 }),
  I(1, 3, "combo3Crit", "4초 안에 같은 적에게 기본 공격을 연속 3회 맞히면, 2초 안에 그 적에게 맞히는 다음 기본 공격의 치명타 확률 +8%p. 재발동 4초.", { crit: 8, cd: 4 }),
  I(1, 4, "critCdr", "기본 공격 치명타 적중 시 남은 대기시간이 가장 긴 일반 스킬의 대기시간 0.5초 감소. 재발동 8초.", { sec: 0.5, cd: 8 }),
  I(1, 5, "lowCrit", "체력이 35% 이하인 몬스터에게 치명타 확률 +5%p. 보스 포함.", { crit: 5 }),
  I(1, 6, "dropCrit", "자신의 체력이 35% 이하로 내려가면, 4초 안에 맞히는 다음 공격의 치명타 확률 +10%p. 재발동 15초.", { crit: 10, win: 4, cd: 15 }),
  I(1, 7, "meleeCrit", "근접 공격을 받은 뒤 3초 안에 그 적에게 맞히는 다음 공격의 치명타 확률 +8%p. 재발동 6초.", { crit: 8, win: 3, cd: 6 }),
  I(1, 8, "critRegen", "치명타 적중 후 5초간 자연 회복량 +20%. 재발동 10초.", { regen: 20, dur: 5, cd: 10 }),
  I(1, 9, "dashCrit", "대시 종료 후 1.5초 안에 맞히는 첫 공격의 치명타 확률 +10%p.", { crit: 10 }),
  I(2, 3, "critAspd", "기본 공격 치명타 적중 후 3초간 공격 속도 +6%. 재발동 8초.", { aspd: 6, dur: 3, cd: 8 }),
  I(2, 4, "skillCdmg", "스킬 공격이 치명타로 적중하면 해당 공격의 치명타 피해 +20%p.", { cdmg: 20 }),
  I(2, 5, "bossCdmg", "보스에게 치명타가 발생하면 치명타 피해 +25%p.", { cdmg: 25 }),
  I(2, 6, "lowCdmg", "자신의 체력이 35% 이하일 때 치명타 피해 +25%p.", { cdmg: 25 }),
  I(2, 7, "critGuard", "치명타 적중 후 3초 안에 받는 첫 공격의 피해 8% 감소. 재발동 8초.", { cut: 8, win: 3, cd: 8 }),
  I(2, 8, "critKillHeal", "치명타로 몬스터를 처치하면 최대 체력의 2% 즉시 회복. 재발동 6초.", { heal: 2, cd: 6 }),
  I(2, 9, "dashCdmg", "대시 종료 후 1.5초 안에 맞히는 첫 공격이 치명타이면 치명타 피해 +30%p.", { cdmg: 30 }),
  I(3, 4, "combo4Skill", "5초 안에 기본 공격을 4회 맞히면, 4초 안에 사용하는 다음 스킬의 피해 +9%. 재발동 8초.", { dmg: 9, win: 4, cd: 8 }),
  I(3, 5, "killAspd", "몬스터 처치 후 4초간 공격 속도 +7%. 재발동 8초.", { aspd: 7, dur: 4, cd: 8 }),
  I(3, 6, "highAspd", "자신의 체력이 75% 이상일 때 공격 속도 +4%.", { aspd: 4 }),
  I(3, 7, "combo4Guard", "5초 안에 기본 공격을 4회 맞히면, 이후 3초 안에 받는 첫 공격의 피해 8% 감소. 재발동 8초.", { cut: 8, win: 3, cd: 8 }),
  I(3, 8, "combo4Regen", "5초 안에 기본 공격을 4회 맞히고, 그 뒤 8초 안에 자연 회복이 발생하면 첫 2초간 자연 회복량 +25%. 재발동 10초.", { regen: 25, win: 8, dur: 2, cd: 10 }),
  I(3, 9, "dashCd", "대시 재사용 대기시간 8% 감소.", { cut: 8 }),
  I(4, 5, "skillKillCdr", "스킬로 몬스터를 처치하면 해당 스킬의 남은 대기시간 0.75초 감소. 재발동 8초.", { sec: 0.75, cd: 8 }),
  I(4, 6, "lowSkillShield", "자신의 체력이 35% 이하일 때 스킬을 쓰면 최대 체력의 6%만큼 3초간 보호막. 재발동 18초.", { sh: 6, dur: 3, cd: 18 }),
  I(4, 7, "skillGuard", "스킬 사용 후 2초간 받는 피해 6% 감소. 재발동 8초.", { cut: 6, dur: 2, cd: 8 }),
  I(4, 8, "skillRegen", "스킬 사용 후 8초 안에 자연 회복이 발생하면 첫 2초간 자연 회복량 +20%. 재발동 10초.", { regen: 20, win: 8, dur: 2, cd: 10 }),
  I(4, 9, "walkArea", "걸어서 450px를 이동하면 5초 안에 쓰는 다음 스킬의 범위 +8%. 재발동 8초.", { area: 8, walk: 450, win: 5, cd: 8 }),
  I(5, 6, "bossFirstCut", "보스에게 받는 첫 공격의 피해 10% 감소. 보스 한 마리당 전투 중 1회.", { cut: 10 }),
  I(5, 7, "crowdGuard", "180px 안에 몬스터가 3마리 이상 있을 때 몬스터에게 받는 피해 6% 감소.", { cut: 6, r: 180, n: 3 }),
  I(5, 8, "killRegen", "몬스터 처치 후 8초 안에 자연 회복이 발생하면 첫 2초간 자연 회복량 +20%. 재발동 10초.", { regen: 20, win: 8, dur: 2, cd: 10 }),
  I(5, 9, "killSpd", "몬스터 처치 후 3초간 이동 속도 +8%. 재발동 6초.", { spd: 8, dur: 3, cd: 6 }),
  I(6, 7, "lowShield", "자신의 체력이 35% 이하로 내려가면 최대 체력의 8%만큼 4초간 보호막. 재발동 20초.", { sh: 8, dur: 4, cd: 20 }),
  I(6, 8, "lowRegen", "자신의 체력이 35% 이하일 때 자연 회복량 +20%.", { regen: 20 }),
  I(6, 9, "lowSpd", "자신의 체력이 35% 이하일 때 이동 속도 +7%.", { spd: 7 }),
  I(7, 8, "shieldBreakDef", "보호막이 피해를 받아 깨지면 3초간 방어력 +6%. 재발동 12초.", { def: 6, dur: 3, cd: 12 }),
  I(7, 9, "dashGuard", "대시 종료 후 1.5초간 받는 피해 7% 감소.", { cut: 7 }),
  I(8, 9, "calmWalkRegen", "7초간 피해를 주고받지 않은 상태에서 걸을 때 자연 회복량 +20%.", { regen: 20, calm: 7 }),
];
export const SAME_TEXT = "연결된 두 룬의 본 능력치 효과량이 각각 5% 증가합니다.";
// 두 종류의 상호작용(같은 종류면 null — sameBoost)
export const interOf = (a, b) => (a === b ? null : RUNE_INTER.find((q) => q.a === Math.min(a, b) && q.b === Math.max(a, b)) || null);
export const interText = (a, b) => (a === b ? SAME_TEXT : interOf(a, b)?.text || "");
// 공통 문턱 — 체력 35% 이하 · 75% 이상 · 대시 뒤 1.5초 · 연타 셈
export const RUNE_COND = { low: 0.35, high: 0.75, dashWin: 1.5, combo3: [3, 4, 2], combo4: [4, 5] };
