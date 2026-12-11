/* 월드보스 등장 연출 수치 — 화면에만 그린다. 판정 · 체력 · 위치 · 공격 시간은 worldBoss.js 그대로다.
   ① 출현 예고: 월드보스가 새로 나오면 어느 맵에 있든 화면 가장자리가 보스 빛깔로 두 번 숨 쉬고 뿔피리 소리가 난다(글자는 기존 출현 알림).
   ② 입장 연출(약 4초, 성역에서만): 성역에 처음 들어가 불러오기 화면이 걷히면
      0.0~0.5 가장자리가 어두워지고 다른 소리가 작아짐 → 0.5~1.5 보스 고유 효과 · 몸이 드러남 →
      1.5~2.5 가운데 붉은 등장 문구 → 2.5~3.3 문구 아래 보스 이름 → 3.3~4.0 문구가 사라지고 보스 체력바가 나온다.
   같은 출현(a.key)에는 한 번만 보여 준다. 다시 들어오거나 이미 싸우는 중이면 왼쪽 아래 이름표만. 조작 · 카메라는 막지 않는다.
   공격 예고 · 기절이 오면 곧바로 모든 연출을 걷는다(경고를 가리지 않게).
   재생 상태 · 문구는 worldBossIntro.js, 보스 몸과 땅 효과는 worldBossArt.js, 소리는 sfx.js */
export const WB_INTRO = {
  total: 4.0,             // 입장 연출 전체(초)
  lead: 0.5,              // 가장자리가 어두워지는 첫 구간 — 보스 장면(WB_INTRO_SCENE 시각)은 여기서 시작한다
  cryAt: 1.5,             // 붉은 등장 문구가 나오는 때(초) — 보스 장면의 가장 강한 순간과 같다(lead + peak)
  nameAt: 2.5,            // 문구 아래 보스 이름
  fadeAt: 3.3,            // 문구가 천천히 사라지기 시작 · 보스 체력바가 나오는 때 → total 에 다 사라진다
  cryIn: 0.45,            // 문구가 약하게 커지며 나타나는 시간
  cryGrow: 0.06,          // 나타날 때 커지는 정도(0.94 → 1)
  cry: "#E53935", name: "#ece8e2",   // 문구 짙은 붉은색 · 이름 밝은 회백색
  edge: 0.62,             // 가장자리 어둠 진하기(공허는 장면 edge 로 더 진하게)
  life: 1.4,              // 보스 장면 길이(초, 장면 시각) — 0~0.4 예고, 0.4~1.0 드러남, 1.0~1.4 가장 강한 순간
  beat: [0.4, 1.0],       // 장면 세 구간의 경계(장면 시각)
  trail: 0.5,             // 장면이 끝난 뒤 불씨 · 깃털 같은 남은 알갱이가 흩어지는 시간(초)
  again: 2.2,             // 다시 들어오거나 싸우는 중에 들어올 때 — 왼쪽 아래 이름표만 이 시간 동안
  cardIn: 0.3, cardOut: 0.45,
  bar: 0.06,              // 위아래 얇은 띠(화면 높이 몫) — 바닥 경고를 가리지 않게 얇게
  barIn: 0.4, barOut: 0.6, barAlpha: 0.85,
  forget: 12,             // 본 출현을 기억하는 수
  // 출현 예고 — 맵 어디서나
  pulse: { life: 2.6, beats: 2, alpha: 0.5, edge: 0.26 },   // 두 번 숨 쉬는 테두리 · 가장자리 두께(화면 짧은 변 몫)
};

/* 보스마다의 장면(시각은 장면 시각 — 입장 뒤 lead 초부터 0). peak — 가장 강한 순간(붉은 문구가 나온다), cues — [장면 초, 소리 이름](sfx.js),
   shake — 가장 강한 순간 화면 흔들림(g.shake, 1 이 6px · 초당 1.6 줄어든다 — 과하지 않게), dim — 드러나는 동안 바닥을 누르는 어둠(보스 · 캐릭터는 그대로 밝다),
   cry — 등장 문구, screen — 화면 전체 효과 종류(worldBossIntro.js), edge — 가장자리 어둠(없으면 공통), focus — 원화에서 얼굴 · 눈 · 중심의 자리(발밑 기준 px, 크기 700 기준),
   bits — 알갱이 수(화질 lod.q 를 곱한다) */
export const WB_INTRO_SCENE = {
  // 드래곤 — 앞쪽 부채꼴 열기 · 낮은 불씨 → 윤곽 · 얼굴과 목이 달아오름 → 포효와 함께 불씨가 앞으로 퍼짐(삼연 화염 숨결)
  dragon: { peak: 1.0, shake: 0.9, dim: 0.5, cry: "하늘이 불타고, 종말이 내려온다.", screen: "fire", focus: [-70, -235], bits: 26, fan: { arc: 0.34, len: 380 },
    cues: [[0, "wbDragonBreath"], [1.0, "wbDragonRoar"]] },
  // 뱀 — 옆으로 가로지르는 낮은 물결 → 몸통이 옆에서 스쳐 들어오고 머리부터 선명 → 쉿 소리 · 안개가 옆으로 쓸림(이중 꼬리 휩쓸기)
  serpent: { peak: 1.0, shake: 0.5, dim: 0.5, cry: "독이 스며든 땅에 살아남을 자는 없다.", screen: "fog", focus: [-38, -270], bits: 14, slide: 260,
    cues: [[0, "wbSerpentScrape"], [1.0, "wbSerpentHiss"], [1.0, "wbRumble"]] },
  // 기계 — 어두운 실루엣 · 잠금장치 두 번 → 중심 청백 불빛 · 전류가 밖으로 → 기동음 · 짧은 진동(회전 십자 전류)
  machine: { peak: 1.0, shake: 0.7, dim: 0.5, cry: "고대의 병기가 다시 심판을 시작한다.", screen: "static", focus: [-30, -160], bits: 10, reach: 250,
    cues: [[0.05, "wbMachineLock"], [0.25, "wbMachineLock"], [0.45, "wbMachineCharge"], [1.0, "wbMachineBoot"]] },
  // 뇌조 — 날개 그림자가 바닥을 가로지름 · 바람 → 위에서 빠르게 내려옴 → 날갯짓 · 깃털이 바깥으로(뇌광 급강하)
  thunderbird: { peak: 1.0, shake: 1.0, dim: 0.5, cry: "천둥이 울리는 순간, 하늘은 적이 된다.", screen: "storm", focus: [0, -300], bits: 18, drop: 560,
    cues: [[0, "wbWind"], [1.0, "wbThunder"], [1.0, "wbFlap"]] },
  // 공허 — 다른 보스보다 조용하고 불길하게(흔들림 · 섬광 없음). 가는 보라 틈 · 먼지가 끌려감 → 틈이 가로로 벌어지며 검은 실루엣 · 주변이 어두워짐 → 눈이 켜짐 · 낮은 충격음(중력 붕괴)
  void: { peak: 1.0, shake: 0, dim: 0.7, edge: 0.88, cry: "그것이 당신을 관측하기 시작했습니다.", screen: "eye", focus: [0, -315], bits: 24, slit: 300,
    cues: [[0, "wbVoidTear"], [1.0, "wbVoidOpen"]] },
  turtle: { peak: 1.0, shake: 0.46, dim: 0.42, cry: "바다가 삼킨 것은 배만이 아니었다.", screen: "water", focus: [-190, -185], bits: 18, rise: 158,
    cues: [[0, "wbTurtleWater"], [.45, "wbTurtleRattle"], [1.0, "wbTurtleRoar"]] },
  // 산타(크리스마스 이벤트) — 눈송이가 내리고 보따리를 멘 몸이 드러남
  santa: { peak: 1.0, shake: 0.4, dim: 0.4, cry: "올해 착한 아이는 아무도 없었구나.", screen: "snow", focus: [0, -230], bits: 16,
    cues: [[0, "wbWind"]] },
};

// 이름표 둘째 줄 — 보스마다 한 줄 소개(새 보스는 여기와 WB_INTRO_SCENE 에 더한다. 없으면 공격 목록 sub 를 쓴다)
export const WB_INTRO_LINE = {
  dragon: "하늘을 태우는 불길의 주인",
  serpent: "늪을 삼키는 독왕",
  machine: "멈추지 않는 고대 번개 병기",
  thunderbird: "폭풍을 몰고 오는 하늘의 사냥꾼",
  void: "모든 것을 지켜보는 공허의 눈",
  turtle: "침몰한 배를 등에 업은 심해의 괴수",
  santa: "선물 대신 폭탄을 든 성탄의 불청객",
};
