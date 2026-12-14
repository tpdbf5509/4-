/* 크리스마스 장비(12월 13일 사용자, 테스트 서버 전용) — 산타 장신구 세트 효과 · 크리스마스 무기 6종. 수치는 모두 여기 한 곳.
   규칙 xmasGear.js · 그림 xmasGearArt.js · 무기 그림 public/assets/game/rpg/weapons/xmas_*.webp(사용자 그림 「무기 및 방어구」).
   사용자 명세 그대로인 값과 정한 값을 줄마다 밝힌다. */

// 세트 — 단 산타 장신구 종류 수(christmasData.js XMAS_ACCS 다섯 가운데)로 센다. 2개 · 4개(정한 해석: 다섯 종류 가운데 아무 넷)
export const XMAS_SET = {
  // 2세트(결투장) — 플레이어에게 3번 피해를 줄 때마다 상대 발밑에 빙판, 빙판 위 상대 이동 속도 25% 감소 · 재사용 20초(명세)
  duel2: { hits: 3, r: 90, dur: 2.5, slowAmt: 0.25, cd: 20, tick: 0.3 },   // tick — 빙판 위 둔화를 이만큼씩 다시 건다(정한 값)
  // 2세트(사냥) — 스킬이 몬스터에 맞으면 3초 눈밭(반경 130). 몬스터 받는 피해 +8% · 플레이어 초당 최대 체력 2% 회복(명세)
  // 한 번 시전에 눈밭 하나 · 한 사람이 동시에 3개까지(정한 값 — 여러 마리를 맞히는 스킬이 눈밭을 수십 개 깔지 않게)
  field2: { r: 130, dur: 3, take: 0.08, heal: 0.02, max: 3 },
  // 4세트(결투) — 35초마다 첫 피격 피해 40% 감소 「눈사람 외투」, 깨지면 주변 상대를 밀치고 0.8초 빙결 · 4초 공격 속도 +20%(명세)
  duel4: { every: 35, cut: 0.4, r: 150, push: 120, freeze: 0.8, aspd: 0.2, aspdT: 4 },   // r · push — 밀쳐내는 반경 · 거리(정한 값)
  // 4세트(사냥) — 20초마다 대상 머리 위 「대형 선물 상자」 반경 240 · 공격력 350% · 내 스킬 남은 재사용 대기 15% 감소(명세)
  field4: { every: 20, r: 240, mul: 3.5, delay: 0.7, cdCut: 0.15 },     // delay — 떨어지는 시간(정한 값)
  need: [2, 4],
};

// 무기 — 기본 능력치는 뇌조 무기와 같은 100레벨 · 전설 · 260(정한 값). 크리스마스 양말로 산다(md 「비싸게」 — 값은 정한 값)
export const XMAS_WEAPON_PRICE = 500;
export const XMAS_ORN_PRICE = 50;                  // 트리 장식 하나 — 양말 50개(12월 13일 사용자)
export const XMAS_ORN_BUY_MAX = 20;                // 한 번에 살 수 있는 장식 수(정한 값 — 트리 장식 칸 수)
export const XMAS_TITLE_PRICE = 100;               // 크리스마스 칭호 하나 — 양말 100개(12월 13일 사용자)
export const XMAS_SKIN_PRICE = 400;                // 히든 직업 크리스마스 스킨 한 벌 — 양말 400개(12월 14일 정한 값, 무기 500 · 펫 300 사이)
export const XMAS_WEAPONS = [
  { id: "xmas_staff", name: "눈꽃 지팡이", t: "staff", stat: "int" },
  { id: "xmas_great", name: "빙관대검", t: "great", stat: "str" },
  { id: "xmas_katana", name: "서리달 카타나", t: "sword", stat: "str" },
  { id: "xmas_xbow", name: "설록 석궁", t: "bow", stat: "str" },
  { id: "xmas_tome", name: "성야 마도서", t: "tome", stat: "int" },
  { id: "xmas_bow", name: "순록뿔 장궁", t: "bow", stat: "str" },
].map((w) => ({ ...w, lv: 100, g: 4, amt: 260, art: w.id, hold: 1, xmas: 1 }));   // hold — 상점 · 특가 · 상자에서 빼고 양말로만
// 크리스마스 무기인가(특별 무기 id) — 히든 직업도 이 무기만은 들고 무기 스킬을 쓴다(12월 13일 사용자 「모든 히든 직업도 크리스마스 무기는 사용 가능」)
const XMAS_WEAPON_IDS = new Set(XMAS_WEAPONS.map((w) => w.id));
export const isXmasWeapon = (sp) => XMAS_WEAPON_IDS.has(sp);

// 무기 전용 스킬 — 배율 · 재사용은 명세, 거리 · 반경 · 시간은 정한 값(순록뿔 장궁 재사용은 명세에 없어 정한 값)
export const XMAS_SKILLS = {
  xmas_staff: { name: "육화개화", role: "펼쳤다 오므리는 눈꽃",
    skill: { note: "펼칠 때와 닫힐 때 두 번 친다 · 마지막 타격에 맞은 몬스터는 2초 동안 이동 속도 25% 감소",
      cd: 18, reach: 420, r: 150, open: 0.35, close: 1.0, mulOpen: 0.8, mulClose: 1.4, slow: [2, 0.25], life: 1.3 } },
  xmas_great: { name: "빙관 붕락", role: "부채꼴 내려치기 · 얼음 왕관",
    skill: { note: "꽂힌 자리에 얼음 왕관이 솟고 0.6초 뒤 안쪽이 무너지며 한 번 더 친다",
      cd: 19, r: 210, half: 0.9, mul: 1.4, ahead: 150, crownR: 110, delay: 0.6, mul2: 1.8, life: 1.2 } },
  // 설야 잔영(12월 13일 사용자 — 잔월귀섬을 바꿈). 설매를 타고 겨눈 쪽 가장 가까운 적에게 돌진 → 도착하면 둘레 8방향 베기
  // 정한 값: 재사용 16초는 그대로 · 합 배율 2.4(돌진 0.4 + 베기 0.25 × 8, 예전 1.0 + 1.3 = 2.3 과 비슷하게)
  xmas_katana: { name: "설야 잔영", role: "설매 돌진 · 8방 베기",
    skill: { note: "겨눈 쪽 가장 가까운 적에게 달려가 둘레를 여덟 번 벤다 · 돌진 중에도 피해를 받는다",
      cd: 16, dist: 340, dash: 0.28, width: 60, mul: 0.4, r: 170, cuts: 8, gap: 0.06, mulCut: 0.25, life: 0.9 } },
  xmas_xbow: { name: "설록 쇄빙탄", role: "박히는 얼음 볼트 · 뒤로 터짐",
    skill: { note: "처음 맞은 적에게 박힌 뒤 0.5초 뒤 표적과 그 뒤쪽 적에게 터진다",
      cd: 13, len: 620, width: 34, flight: 0.25, mul: 1.6, delay: 0.5, back: 260, backW: 70, mul2: 1.0, life: 1.1 } },
  xmas_tome: { name: "성야의 결계", role: "별빛 결계 · 보호막",
    skill: { note: "나와 파티원은 처음 들어갈 때 최대 체력 7% 보호막(사냥에서만) · 닫힐 때 안에 남은 적에게 피해",
      cd: 22, reach: 420, r: 160, dur: 4, shield: 0.07, shieldT: 6, mul: 1.6, life: 4.4 } },
  xmas_bow: { name: "극야의 사슴길", role: "관통 화살 · 두 갈래",
    skill: { note: "가장 멀리 간 곳에서 두 갈래로 갈라진다 · 같은 적은 갈라진 화살에 한 번만 맞는다",
      cd: 15, len: 640, width: 40, flight: 0.4, mul: 1.2, split: 0.5, len2: 320, width2: 36, flight2: 0.3, mul2: 0.9, life: 1.0 } },
};
