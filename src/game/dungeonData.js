import { pz, pzA } from "./plazaLayout.js";   // 광장 새 배치(11월 28일) — 테스트 서버 먼저
/* ── RPG 던전 — 수치는 모두 여기 한 곳 ─────────────────────────
   광장의 던전 관리인에게서 들어간다. 들어가는 사람이 입장료를 내고, 같은 파티로 광장에 있는 사람이 함께 들어간다.
   던전마다 칸이 slots 개 — 칸 하나에 한 무리만 들어간다. 몹 무리 waves 를 차례로 모두 잡으면 보스가 나온다.
   time 초 안에 보스를 잡으면 그때 안에 있는 사람이 저마다 reward 를 받는다. 시간이 다 되거나 모두 쓰러지면 실패(입장료는 돌려주지 않는다).
   규칙은 rpg.js(rpgDungeon · tickRuns · stepDgBoss), 창은 src/RpgView.jsx, 보스 그림은 tools/cut-bosses.py.
   DUNGEONS 의 차례는 스냅샷 · 맵 차례에 쓰니 뒤에만 더한다. */

export const DUNGEON = {
  time: 300,            // 제한 시간(초)
  slots: 3,             // 던전마다 동시에 들어갈 수 있는 무리 수
  hpMul: 1.5,           // 던전 몹은 사냥터 몹보다 체력이 이만큼 많다
  dmgMul: 1,            // 던전 몹(보스 말고) 공격력 배율 — 한 무리가 한꺼번에 덤벼 사냥터보다 아프다
  aggro: 1.2,           // 던전 몹이 알아채는 거리 — 사냥터 몹의 이 배. 알아채면 끝까지 쫓는다(한 무리가 한꺼번에 덤비지 않게 맵 전체로 두지 않는다)
  bossAggro: 3000,      // 보스는 맵 어디서든 알아챈다
  bossRegen: 0,         // 던전 보스 자동 회복 배율(사냥터 MOB_REGEN 에 곱한다) — 0 이면 안 맞아도 차오르지 않는다(제한 시간이 있어 껐다)
  rally: 220,           // 잡몹은 맵 가장자리에서 나와 가운데 이 둘레로 몰려온다(가다가 사람을 알아채면 덤빈다)
  waveGap: 2.5,         // 무리를 다 잡은 뒤 다음 무리가 나오기까지(초)
  clearWait: 8,         // 보스를 잡고 광장으로 돌아가기까지(초)
  failWait: 4,          // 실패한 뒤 광장으로 돌아가기까지(초)
  npc: pz("dgNpc", 845, 1066),   // 광장의 던전 관리인 자리 — 던전 입구 오른쪽 기둥 곁
  // 광장 아래쪽의 던전 입구 — 땅 밑으로 내려가는 돌계단과 돌기둥 문(그림은 rpgArt.js drawDgGate). x · y 는 계단 윗단 가운데, w 는 계단 폭, h 는 기둥 높이
  gate: { ...pz("dgGate", 690, 1090), w: 150, h: 128 },
  w: 2800, h: 1400,     // 던전 맵 크기 — 들어가면 가운데에 선다(무리도 가운데로 몰려온다)
};

// 강화석 던전 셋 — 몹 종류(rpg.js MOB) · 레벨 · 무리 수 · 보스(그라모르) 세기 · 보상 강화석
export const DUNGEONS = [
  {
    id: "stone1", name: "강화석 던전 · 일반", fee: 20000, mob: "goblin", lv: [110, 130], waves: [6, 7, 8],
    boss: { type: "gramor", lv: 140, hp: 700000, dmg: 480, xp: 9000, coin: 5000 },
    reward: { id: "blue", n: 15 }, tint: "rgba(40,30,24,0.42)",
  },
  {
    id: "stone2", name: "강화석 던전 · 중급", fee: 30000, mob: "orc", lv: [140, 160], waves: [5, 6, 7],
    boss: { type: "gramor", lv: 170, hp: 1100000, dmg: 640, xp: 12000, coin: 7000 },
    reward: { id: "eye", n: 10 }, tint: "rgba(56,26,18,0.46)",
  },
  {
    id: "stone3", name: "강화석 던전 · 고급", fee: 50000, mob: "ogre", lv: [180, 200], waves: [4, 5, 6],
    boss: { type: "gramor", lv: 205, hp: 1500000, dmg: 820, xp: 16000, coin: 10000 },
    reward: { id: "heart", n: 7 }, tint: "rgba(30,14,14,0.52)",
  },
];

/* 방어구 던전 넷 — 보상은 그 부위 방어구 하나. 등급은 armorData.js ARMOR_GRADES 의 drop 몫(초급 52 · 희귀 30 · 영웅 17 · 전설 1%).
   몹은 사냥터 몹을 쓰고 맵 빛깔로 분위기를 낸다 */
/* 룬 보스 기준 = 심연의 탑 60층 수호자(12월 11일 사용자 「탑 60층 정도」): 체력 GUARD_BASE.hp × 1.06^59 ≈ 6,847만 · 공격 3,600 × 0.75 × 1.03^59 ≈ 15,440.
   abyssData.js 가 이 파일을 불러 쓰므로 숫자로 두고 tools/rune.test.mjs 가 탑 공식과 맞는지 본다. 던전마다 몫을 곱한다 */
const RB = { hp: 68465000, dmg: 15440 };
DUNGEONS.push(
  {
    id: "helm", name: "생명의 묘지", fee: 30000, mob: "goblin", lv: [120, 140], waves: [6, 7, 8],
    boss: { type: "morgas", lv: 150, hp: 900000, dmg: 520, xp: 10000, coin: 6000 },
    reward: { armor: "head" }, tint: "rgba(20,40,34,0.50)",
  },
  {
    id: "body", name: "무너진 철의 성채", fee: 50000, mob: "ogre", lv: [180, 200], waves: [4, 5, 6],
    boss: { type: "argas", lv: 210, hp: 1800000, dmg: 860, xp: 17000, coin: 11000 },
    reward: { armor: "body" }, tint: "rgba(44,30,24,0.50)",
  },
  {
    id: "legs", name: "피로 물든 투기장", fee: 40000, mob: "orc", lv: [160, 180], waves: [5, 6, 7],
    boss: { type: "barkanon", lv: 190, hp: 1400000, dmg: 720, xp: 14000, coin: 9000 },
    reward: { armor: "legs" }, tint: "rgba(60,16,16,0.46)",
  },
  {
    id: "feet", name: "폭풍의 첨탑", fee: 35000, mob: "orc", lv: [140, 160], waves: [5, 6, 7],
    boss: { type: "serka", lv: 170, hp: 1100000, dmg: 640, xp: 12000, coin: 7500 },
    reward: { armor: "feet" }, tint: "rgba(18,30,52,0.48)",
  },
);
/* 룬 던전 넷(12월 11일 「업데이트 계획」) — 보상은 그 던전의 룬 가운데 하나(+0). late 던전은 맵 차례 맨 뒤에 붙는다(rpg.js).
   안에서는 룬 던전용 체력의 물약(12월 26일)만 쓰고 마셔 둔 효과도 멈춘다. 자연 회복 · 처치 회복 · 지속 회복도 없다. 직접 쓴 직업 스킬 회복 · 보호막은 된다(rune.js · rpg.js).
   rune 은 runeData.js RUNES 차례. 보스 그림은 사용자 그림(보스/룬 던전) 1 · 2 페이즈 */
DUNGEONS.push(
  {
    id: "rn_shatter", name: "파쇄의 전당", late: 1, fee: 100000, mob: "golem", lv: [680, 700], waves: [4, 5], abyssF: 60,
    boss: { type: "rn_shatter", lv: 700, hp: Math.round(RB.hp * 1.0), dmg: Math.round(RB.dmg * 1.0), xp: 90000, coin: 60000 },
    reward: { rune: [0, 5] }, tint: "rgba(30,30,40,0.18)",
  },
  {
    id: "rn_weak", name: "약점의 회랑", late: 1, fee: 100000, mob: "necro", lv: [680, 700], waves: [4, 5], abyssF: 60,
    boss: { type: "rn_weak", lv: 700, hp: Math.round(RB.hp * 0.95), dmg: Math.round(RB.dmg * 0.97), xp: 90000, coin: 60000 },
    reward: { rune: [1, 2] }, tint: "rgba(34,24,48,0.18)",
  },
  {
    id: "rn_gale", name: "질풍의 회랑", late: 1, fee: 100000, mob: "chimera", lv: [680, 700], waves: [4, 5], abyssF: 60,
    boss: { type: "rn_gale", lv: 700, hp: Math.round(RB.hp * 0.95), dmg: Math.round(RB.dmg * 0.95), xp: 90000, coin: 60000 },
    reward: { rune: [3, 4, 9] }, tint: "rgba(20,40,40,0.16)",
  },
  {
    id: "rn_bulwark", name: "불굴의 보루", late: 1, fee: 100000, mob: "skeletal", lv: [680, 700], waves: [4, 5], abyssF: 60,
    boss: { type: "rn_bulwark", lv: 700, hp: Math.round(RB.hp * 1.15), dmg: Math.round(RB.dmg * 1.05), xp: 90000, coin: 60000 },
    reward: { rune: [6, 7, 8] }, tint: "rgba(44,30,24,0.16)",
    pillars: [[900, 640, 66], [1900, 640, 66], [900, 1120, 66], [1900, 1120, 66]],   // [x, y, 반지름] — 기둥 그림 · 막힘 · 가림이 모두 이 반지름을 따른다   // 기둥 — 뒤에 숨으면 연속 강타를 맞지 않는다(보스와 사람 사이를 가린다)
  },
);
export const isRuneDg = (map) => typeof map === "string" && map.startsWith("rn_");   // 룬 던전 맵인가(맵 id 는 "rn_shatter-0" 꼴)
export const RUNE_DG = {
  floor: 60,            // 난이도 기준 — 심연의 탑 이 층(12월 11일 사용자). 무리는 그 층 몹 세기(rpg.js dgMobBody abyssF)
  bossHp: RB.hp, bossDmg: RB.dmg,   // 보스 기준(위 RB)
  awake: { time: 2.2, r: 420, push: 220, fx: 3.4, halt: 1.8, color: "#ff7a5a" },   // 2페이즈 각성 — 무적 · 멈춤 초 · 충격파 둘레 · 밀어내는 거리 · 연출 초 · 시간 정지 초(카메라가 보스를 비춘다)
  coverBody: 24,        // 불굴 — 기둥이 가리는 반지름 = 기둥 반지름 + 이것(사람 몸 반쯤). 기둥이 클수록 그늘도 넓다 — 판정 · 그늘 그림이 같은 값(12월 11일 사용자 「크기만큼」)
  crystalHp: 0.025,     // 파쇄 — 마력 결정 하나의 체력(보스 최대 체력 대비)
  exposeColor: "#ffd873",
  weakColor: "#c9a3ff",
};

/* 던전 바닥 빛깔 — 바닥 돌 · 줄눈 · 벽 · 갈라진 틈의 빛 · 횃불 빛. 그림은 rpgArt.js paintDungeon(파일 없이 코드로 그린다) */
export const DG_LOOKS = {
  stone1: { floor: "#46403a", tile: "#524a42", line: "#2a241f", wall: "#2c2622", glow: "#ff9a4a", fire: "#ffb060" },
  stone2: { floor: "#4a3a32", tile: "#57453a", line: "#2c1f1a", wall: "#2e211c", glow: "#ff7a3a", fire: "#ffa050" },
  stone3: { floor: "#3a2a2a", tile: "#463232", line: "#221616", wall: "#251818", glow: "#ff5a3a", fire: "#ff9040" },
  helm: { floor: "#36403a", tile: "#404c45", line: "#1e2622", wall: "#222a26", glow: "#7fe0a0", fire: "#9ff0b8" },
  body: { floor: "#443c36", tile: "#504740", line: "#28221e", wall: "#2a2420", glow: "#ff8a40", fire: "#ffb060" },
  legs: { floor: "#5a4636", tile: "#6a5240", line: "#33261c", wall: "#3a2a20", glow: "#e05a4a", fire: "#ff8a60" },
  feet: { floor: "#363e4a", tile: "#414a58", line: "#1e242e", wall: "#222a36", glow: "#8fc8ff", fire: "#b0dcff" },
  // 룬 던전 — 사용자 그림에서 뽑은 바닥 빛깔. 위쪽 벽은 그림(public/assets/game/rpg/rune/<id>-wall.webp)
  rn_shatter: { floor: "#3b3936", tile: "#47443f", line: "#24221f", wall: "#26252a", glow: "#ffcf6a", fire: "#ffe2a0", moss: "#4a4a40", img: 1 },
  rn_weak: { floor: "#36353a", tile: "#423f46", line: "#201e24", wall: "#211f26", glow: "#c9a3ff", fire: "#e0c8ff", moss: "#3e3a48", img: 1 },
  rn_gale: { floor: "#47443c", tile: "#535048", line: "#2a2822", wall: "#2c2c2c", glow: "#7fe6d6", fire: "#bff5ea", moss: "#3f4a40", img: 1 },
  rn_bulwark: { floor: "#3e3a37", tile: "#4a4540", line: "#25211e", wall: "#2a2624", glow: "#ff8a4a", fire: "#ffb070", moss: "#444038", img: 1 },
};
export const DG_GROUPS = [
  { name: "강화석 던전", ids: ["stone1", "stone2", "stone3"] },
  { name: "방어구 던전", ids: ["helm", "feet", "legs", "body"] },
  { name: "룬 던전", ids: ["rn_shatter", "rn_weak", "rn_gale", "rn_bulwark"], rune: 1 },
];

/* 던전 보스 — 걸어와 치고(walk · punchCd), 기술 셋을 쓴다. 기술은 종류(k)마다 같은 셈을 쓴다(rpg.js stepDgBoss).
   slam   range 안에 들면 wind 초 준비했다가 r 둘레를 친다(dmg × mul). heal 이 있으면 맞힌 사람마다 보스 최대 체력의 그 몫만큼 회복한다
   multi  range 안에 들면 wind 초 준비 뒤 gap 초 간격으로 n 번 r 둘레를 친다
   charge min 보다 멀면 wind 초 준비했다가 speed 로 time 초 달린다. 길에 닿으면 dmg × mul, push 만큼 밀려난다
   wall   체력이 at 몫 아래로 내려갈 때마다 dur 초 동안 받는 피해가 cut 만큼 준다
   rage   체력이 at 몫 아래로 내려가면 한 번 — 끝까지 걷기 · 치는 빠르기 × spd, 피해 × dmg
   summon cd 초마다 mob(없으면 그 던전 몹) n 마리를 둘레에 부른다(보스가 쓰러지면 함께 사라진다)
   absorb every 초마다 부른 몹(mob)이 min 마리 이상 살아 있으면 chance 확률로 모두 빨아들여, 한 마리마다 최대 체력의 per 만큼 회복한다
   mirage cd 초마다 dur 초 동안 잔상을 남긴다 — 그동안 맞을 때 dodge 확률로 피한다
   첫 기술 대기는 cd 의 절반. name 은 기술을 쓸 때 머리 위에 띄운다 */
export const BOSS_AI = {
  // 강철 파괴자 그라모르 — 강화석 던전
  gramor: {
    rad: 34, size: 2.1, walk: 150, punchCd: 1.3,
    skills: [
      { k: "slam", name: "대지 강타", range: 230, wind: 1.0, r: 240, mul: 1.8, cd: 7, rest: 0.8 },
      { k: "charge", name: "방패 돌진", min: 260, wind: 0.7, speed: 640, time: 0.6, width: 70, mul: 1.5, push: 140, cd: 10, rest: 0.9 },
      { k: "wall", name: "철벽 자세", at: [0.75, 0.5, 0.25], dur: 5, cut: 0.7 },
    ],
  },
  // 대지의 재앙 아르가스 — 갑옷 던전. 그라모르와 같은 기술을 더 넓고 세게
  argas: {
    rad: 36, size: 2.2, walk: 155, punchCd: 1.2,
    skills: [
      { k: "slam", name: "대지 강타", range: 250, wind: 0.95, r: 270, mul: 1.9, cd: 6.5, rest: 0.7 },
      { k: "charge", name: "방패 돌진", min: 260, wind: 0.65, speed: 680, time: 0.65, width: 80, mul: 1.6, push: 160, cd: 9, rest: 0.8 },
      { k: "wall", name: "철벽 자세", at: [0.8, 0.6, 0.4, 0.2], dur: 5, cut: 0.7 },
    ],
  },
  // 불멸의 군주 모르가스 — 투구 던전
  morgas: {
    rad: 26, size: 2, walk: 130, punchCd: 1.4,
    skills: [
      { k: "slam", name: "영혼 흡수", range: 340, wind: 1.3, r: 340, mul: 1.0, heal: 0.02, cd: 12, rest: 0.8 },
      { k: "summon", name: "해골 소환", mob: "skeleton", n: 6, cd: 22 },   // 해골 — 고블린과 같은 세기(rpg.js MOB.skeleton)
      { k: "absorb", name: "해골 흡수", mob: "skeleton", every: 8, chance: 0.35, per: 0.05, min: 1 },   // 6마리 모두면 30% 회복
      { k: "slam", name: "생명력 폭발", range: 230, wind: 1.2, r: 280, mul: 2.0, cd: 9, rest: 0.9 },
    ],
  },
  // 광전사 바르카논 — 바지 던전
  barkanon: {
    rad: 30, size: 2, walk: 170, punchCd: 1.0,
    skills: [
      { k: "rage", name: "광폭화", at: 0.5, spd: 1.4, dmg: 1.3 },
      { k: "multi", name: "연속 도끼 베기", range: 190, wind: 0.5, n: 3, gap: 0.32, r: 170, mul: 0.9, cd: 6, rest: 0.6 },
      { k: "charge", name: "분노의 돌진", min: 240, wind: 0.55, speed: 720, time: 0.6, width: 80, mul: 1.6, push: 150, cd: 8, rest: 0.7 },
    ],
  },
  // 질풍의 망령 세르카 — 신발 던전
  serka: {
    rad: 24, size: 2, walk: 220, punchCd: 0.7,
    skills: [
      { k: "charge", name: "순간 돌진", min: 180, wind: 0.35, speed: 1150, time: 0.32, width: 70, mul: 1.3, push: 90, cd: 5, rest: 0.4 },
      { k: "multi", name: "폭풍 연격", range: 180, wind: 0.4, n: 5, gap: 0.18, r: 160, mul: 0.6, cd: 7, rest: 0.5 },
      { k: "mirage", name: "잔상 분신", cd: 15, dur: 4, dodge: 0.5 },
    ],
  },
};
/* 룬 던전 보스 — 위 기술에 더해(rpg.js stepDgBoss)
   crystal 체력이 at 몫 아래로 내려갈 때마다 dur 초 보호막(받는 피해 cut). 둘레에 마력 결정 n 개 — 하나 부술 때마다 보호막이 n 분의 1 씩 약해진다.
           모두 부수면 보호막이 깨지고 expose 초 무방비(기절 · 받는 피해 × mul)
   slam.weak 큰 공격에 아무도 맞지 않으면 약점이 dur 초 드러난다(받는 피해 × mul). 약점에 치명타를 맞히면 ext 초 한 번 늘어난다
   sweep  맵을 n 칸으로 나눠 한쪽 끝부터 차례로 훑는다. 칸마다 wind(첫 칸) · gap 초 예고 뒤 그 칸 안의 사람을 친다
   charge.counter 돌진에 아무도 맞지 않으면 counter 초 무방비
   volley 바닥에 표시한 방향(부채꼴 arc 도 · 반지름 r)으로 n 번 연속 공격. 기둥 뒤는 맞지 않는다. 마지막 공격 뒤 expose 초 무방비
   rage.p2 체력이 at 아래로 내려가면 2페이즈 — 그림이 바뀌고 광폭화한다 */
Object.assign(BOSS_AI, {
  rn_shatter: {
    rad: 34, size: 2.2, walk: 150, punchCd: 1.2, expMul: 1.35,
    skills: [
      { k: "crystal", name: "결정 보호막", at: [0.8, 0.55, 0.3], n: 4, cut: 0.85, dur: 18, expose: 4 },
      { k: "rage", name: "파쇄 해방", at: 0.5, spd: 1.2, dmg: 1.2, p2: 1 },
      { k: "slam", name: "파쇄 강타", range: 240, wind: 1.0, r: 260, mul: 1.9, cd: 7, rest: 0.8 },
      { k: "charge", name: "돌파", min: 280, wind: 0.7, speed: 660, time: 0.65, width: 80, mul: 1.5, push: 150, cd: 11, rest: 0.9 },
    ],
  },
  rn_weak: {
    rad: 30, size: 2, walk: 160, punchCd: 1.0, expMul: 1.4,
    skills: [
      { k: "rage", name: "거울 해방", at: 0.5, spd: 1.2, dmg: 1.2, p2: 1 },
      { k: "slam", name: "절단의 일격", range: 300, wind: 1.2, r: 300, mul: 2.4, cd: 8, rest: 0.6, weak: { dur: 4, ext: 2 } },
      { k: "multi", name: "거울 파편", range: 220, wind: 0.5, n: 3, gap: 0.3, r: 180, mul: 0.8, cd: 6, rest: 0.6 },
    ],
  },
  rn_gale: {
    rad: 32, size: 2, walk: 200, punchCd: 0.9, expMul: 1.35,
    skills: [
      { k: "rage", name: "폭풍 각성", at: 0.5, spd: 1.25, dmg: 1.15, p2: 1 },
      { k: "sweep", name: "질풍 쓸기", n: 5, wind: 1.1, gap: 0.6, mul: 1.6, cd: 12, rest: 0.6 },
      { k: "charge", name: "질풍 돌진", min: 220, wind: 0.6, speed: 980, time: 0.5, width: 90, mul: 1.6, push: 120, cd: 7, rest: 0.4, counter: 2.5 },
      { k: "multi", name: "칼바람", range: 200, wind: 0.4, n: 4, gap: 0.2, r: 170, mul: 0.6, cd: 6, rest: 0.5 },
    ],
  },
  rn_bulwark: {
    rad: 38, size: 2.3, walk: 130, punchCd: 1.4, expMul: 1.35,
    skills: [
      { k: "rage", name: "불꽃 서약", at: 0.5, spd: 1.15, dmg: 1.2, p2: 1 },
      { k: "volley", name: "연속 강타", range: 900, n: 3, wind: 1.1, gap: 0.8, r: 900, arc: 70, mul: 3.4, cd: 13, rest: 0.3, expose: 3.5 },   // 12월 11일 사용자 「스킬 데미지 올려」 2.0 → 3.4 — 기둥 뒤에 숨어야 버틴다
      { k: "slam", name: "성채 붕괴", range: 230, wind: 1.0, r: 250, mul: 2.6, cd: 8, rest: 0.8 },   // 1.8 → 2.6(같은 날)
    ],
  },
});
// 이름 — rpg.js MOB 에 보스로 올린다
export const BOSS_NAMES = { gramor: "강철 파괴자 그라모르", argas: "대지의 재앙 아르가스", morgas: "불멸의 군주 모르가스", barkanon: "광전사 바르카논", serka: "질풍의 망령 세르카",
  rn_shatter: "파쇄의 기사 볼카르", rn_weak: "약점의 감시자 미르바스", rn_gale: "질풍의 지배자 실바르", rn_bulwark: "불굴의 거신 바스티온" };
export const DG_BY_ID = Object.fromEntries(DUNGEONS.map((d) => [d.id, d]));
export const dgMapId = (id, slot) => `${id}-${slot}`;
