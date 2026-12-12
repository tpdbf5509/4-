/* ── 히든 직업 Weapon Master 008 획득 루트 「산에 남은 검」 — 맵 · 조사 자리 · 대사 · 시험 수치 한 곳(12월 11일) ─────────────
   사용자 기획서 웨폰마스터 008 최종 기획서 v9 · 획득 루트 기획서 v5(프로젝트 notes/)를 따른다. 규칙은 wmQuest.js, 그림은 wmQuestArt.js, 창은 WmQuestPanel.jsx.
   히든 직업이라 업데이트 노트 · 공지 · 패치노트 책에 적지 않는다. 공개: WMQ_ROUTE.live = false — 테스트 서버(?test, g.test)에서만 열린다.
   "정한 값"은 기획서가 비워 둔 곳을 내가 정한 값이다(구성은 아래 상수 한 곳). 은둔 노인 = 7대 웨폰마스터 로데른(정체를 밝힌 뒤에 이름표가 바뀐다). */

export const WMQ_ROUTE = { live: false };   // 12월 11일 사용자 「테스트 서버에 먼저」 — true 로 바꾸면 실제 게임에도 열린다(wmQuest.js wmqOn)

/* 깃발 — 저장 값(bag.wk.f)이라 뒤에만 더한다 */
export const WMQ_FLAGS = [
  'met', 'pin', 'rack', 't_sword', 't_bow', 't_staff', 'pass_ok', 'gate_up', 'gate_fixed', 'desk', 'rescued', 'g1', 'g2', 'g3', 'picked', 'relic',
];
export const WMQ_W = 2400, WMQ_H = 1600;
const M = (id, name, o) => ({ id, name, w: WMQ_W, h: WMQ_H, top: 60, ...o });
export const WMQ_MAPS = [
  M('wm_yard', '옛 연무장 바깥마당', { spawn: [300, 1380], walk: [[80, 210, 2320, 1500]] }),
  M('wm_passage', '연결 통로', { spawn: [220, 820], walk: [[60, 640, 2340, 960]] }),
  M('wm_hall', '안쪽 훈련장', { spawn: [1200, 1380], walk: [[100, 300, 2300, 1500]] }),
];
export const WMQ_MAP_IDS = WMQ_MAPS.map((m) => m.id);
export const wmqMap = (id) => WMQ_MAP_IDS.includes(id);
// 맵마다 들어오는 문의 조건 — 이 깃발이 없으면 그 맵은 닫혀 있다(문을 거치지 않고 들어오면 광장으로 돌려보낸다)
export const WMQ_MAP_NEED = { wm_yard: 'met', wm_passage: 'pass_ok', wm_hall: 'desk' };

/* 너덜재 숲 — 노인 자리(위쪽 빈터) · 돌문(오른쪽 위 작은 돌 마당). 최종 기획서 부록 A · 확정 */
export const WMQ_FOREST = 'scree-forest';
export const WMQ_ELDER = [700, 430];
export const WMQ_STONE_DOOR = [2780, 390];
export const WMQ_FOREST_BACK = [2780, 470];   // 돌문 앞(연무장에서 나올 때 서는 자리)

/* 시험 수치(정한 값) */
export const WMQ_TRIAL = {
  gateUp: 8,       // 지팡이 명령으로 철문이 올라가 있는 시간(초) — 이 사이에 활을 맞힌다
  fightGap: 1.2,   // 공동 전투 — 한 번 맞힌 뒤 다음 단계 예고가 뜨기까지(초)
};

/* 안쪽 훈련장 수호자 장면 연출(12월 12일 사용자 「대화만 나오니 재미가 없다 — 몬스터가 움직이는 연출」) — 그림만, 판정과 상관없다(wmQuestScene.js).
   자리는 맵 px, 시간은 초. 모두 정한 값 */
export const WMQ_SCENE = {
  size: 340,                 // 수호자 그리는 크기(512칸 그림 한 장의 화면 크기) — 조사 자리 임시 그림 280 보다 크게
  land: [1220, 1040],         // 천장에서 내려서는 자리
  near: [1210, 1210],        // 두 번째 내려치기 때 다가서는 자리
  back: [1250, 1010],         // 검에 막혀 물러난 자리
  rest: [1300, 640],         // 공동 전투 자리(조사 자리 hall-guard 와 같다)
  cam: [1210, 1200],         // 습격 장면 동안 카메라가 비추는 곳
  camEnd: [1150, 860],       // 마지막 대사(로데른이 수호자를 밀어낸다) 때 카메라가 옮겨 가는 곳
  rubble: { x0: 930, x1: 1490, y: 1470 },   // 첫 공격이 바닥을 때려 솟구친 잔해 — 나와 출구 사이
  door: [1200, 1592],        // 뒤쪽 문(쇠창살)이 내려오는 자리
  rodernIn: [1200, 1600],    // 로데른이 들어오는 자리
  rodernMid: [1070, 1230],   // 들어와서 서는 자리
  rodern: [980, 920],        // 공동 전투 자리(조사 자리 hall-rodern 과 같다)
  fightCam: 4,               // 공동 전투 대사가 뜬 뒤 카메라가 나와 수호자 사이를 비추는 시간(초)
  slamGap: 3.4,              // 공동 전투 — 첫 단계(팔)를 풀기 전까지 수호자가 팔을 내려치는 간격
};

/* 조사 자리 — 좌표는 맵 px. show 는 보이는 조건(깃발 · '!깃발' 없어야), need 는 쓸 수 있는 조건.
   act.k: elder · door(문) · rack · device(무기 고르기) · panel(통로 장치) · desk · exit · guard · rodern · pick · relic */
export const WMQ_SPOTS = [
  { id: 'elder', map: WMQ_FOREST, at: WMQ_ELDER, r: 130, name: '은둔 노인', btn: '말 걸기', act: { k: 'elder' } },
  { id: 'relic', map: WMQ_FOREST, at: WMQ_ELDER, r: 130, name: '바위에 박힌 검', btn: '살펴보기', act: { k: 'relic' } },
  { id: 'stone-door', map: WMQ_FOREST, at: WMQ_STONE_DOOR, r: 120, name: '이끼 낀 돌문', btn: '들어가기', show: ['met'], act: { k: 'door', to: 'wm_yard', back: [300, 1380] } },
  { id: 'yard-exit', map: 'wm_yard', at: [200, 1500], r: 110, name: '숲으로 나가는 길', btn: '나가기', act: { k: 'door', to: WMQ_FOREST, back: WMQ_FOREST_BACK } },
  { id: 'rack', map: 'wm_yard', at: [1150, 470], r: 130, name: '무기 걸이', btn: '살펴보기', act: { k: 'rack' } },
  { id: 'chain', map: 'wm_yard', at: [520, 820], r: 120, name: '사슬 묶음', btn: '시험하기', need: ['rack'], act: { k: 'device', ans: 'sword', flag: 't_sword' } },
  { id: 'clasp', map: 'wm_yard', at: [1520, 600], r: 120, name: '건너편 걸쇠', btn: '시험하기', need: ['rack'], act: { k: 'device', ans: 'bow', flag: 't_bow' } },
  { id: 'glyph', map: 'wm_yard', at: [1900, 520], r: 120, name: '꺼진 문양', btn: '시험하기', need: ['rack'], act: { k: 'device', ans: 'staff', flag: 't_staff' } },
  { id: 'yard-pass', map: 'wm_yard', at: [2290, 900], r: 110, name: '연결 통로', btn: '들어가기', act: { k: 'pass' } },
  { id: 'pass-back', map: 'wm_passage', at: [120, 800], r: 100, name: '바깥마당으로', btn: '돌아가기', act: { k: 'door', to: 'wm_yard', back: [2150, 900] } },
  { id: 'pass-panel', map: 'wm_passage', at: [960, 780], r: 130, name: '철문 장치', btn: '조작하기', show: ['!gate_fixed'], act: { k: 'panel' } },
  { id: 'pass-desk', map: 'wm_passage', at: [1860, 780], r: 120, name: '교대 책상', btn: '조사하기', need: ['gate_fixed'], act: { k: 'desk' } },
  { id: 'pass-hall', map: 'wm_passage', at: [2280, 800], r: 100, name: '훈련장 문', btn: '들어가기', need: ['desk'], act: { k: 'door', to: 'wm_hall', back: [1200, 1380] } },
  { id: 'hall-back', map: 'wm_hall', at: [1200, 1480], r: 110, name: '통로로', btn: '돌아가기', act: { k: 'door', to: 'wm_passage', back: [2150, 800] } },
  { id: 'hall-rodern', map: 'wm_hall', at: [980, 920], r: 130, name: '7대 웨폰마스터 로데른', btn: '말 걸기', show: ['rescued'], act: { k: 'rodern' } },
  { id: 'hall-guard', map: 'wm_hall', at: [1300, 640], r: 150, name: '고장 난 수호자', btn: '맞서기', show: ['rescued', '!g3'], act: { k: 'guard' } },
  { id: 'hall-pick', map: 'wm_hall', at: [1200, 420], r: 130, name: '무기 걸이', btn: '살펴보기', show: ['g3'], act: { k: 'pick' } },
];
export const WMQ_OUT_MAPS = [WMQ_FOREST];
export const wmqSpotMap = (id) => wmqMap(id) || WMQ_OUT_MAPS.includes(id);

/* 시험용 무기 — 고르는 단추 */
export const WMQ_WEAPONS = [['sword', '검'], ['bow', '활'], ['staff', '지팡이']];
export const WMQ_WID = { sword: 'wm_sword', bow: 'wm_bow', staff: 'wm_staff' };   // 계승 무기 id(weaponmasterData.js)
export const WMQ_WNAME = { sword: '백철검', bow: '반월궁', staff: '홍선장' };

/* 공동 전투 — 단계마다 알맞은 무기(정한 값: 기획서 5장 표) */
export const WMQ_FIGHT = [
  { flag: 'g1', ans: 'sword', title: '팔을 무너뜨린다', clue: ['로데른|내가 팔을 붙잡았네! 어깨 쪽 사슬이 늘어졌어. 내려치기를 비켜서 저 사슬을 끊게.'], ok: '|사슬이 끊어지고 한쪽 팔이 내려앉았다. 수호자가 받침대로 물러난다.' },
  { flag: 'g2', ans: 'bow', title: '재가동을 끊는다', clue: ['로데른|천장 장치로 팔을 고치려 하는군. 가림판을 열어 주겠네. 높이 걸린 걸쇠를 맞히게!'], ok: '|연결이 끊겼다. 수호자가 한쪽 무릎을 꿇는다.' },
  { flag: 'g3', ans: 'staff', title: '마지막 공격을 막는다', clue: ['로데른|몸 안의 마력을 바닥으로 쏟아붓는다! 열린 문양에 마력을 보내 방출을 끊게!'], ok: '|방출이 끊겼다. 수호자의 가슴이 열린다.' },
];

/* 대사 — '말하는 이|글'. 말하는 이가 없으면 '|글'(지문). 원문은 획득 루트 기획서 v5 */
export const WMQ_LINES = {
  elderFirst: [
    '은둔 노인|마침 잘 만났군. 저 위쪽 바위 틈을 따라가다 보면 예전에 사람들이 쓰던 낡은 마당이 하나 나온다네.',
    '은둔 노인|오랜만에 들렀더니 무기 걸이 아래쪽 고정핀이 빠져 있더군. 내 허리가 예전 같지 않아 올라가기가 영 버겁네. 자네가 위에 갈 일이 있다면 제자리에 도로 끼워 줄 수 있겠나?',
    '나|그렇게 어려운 일은 아니겠네요. 그런데 고정핀이 어떻게 생겼죠? 다른 부품이랑 헷갈릴까 봐요.',
    '은둔 노인|둥근 머리에 홈이 세 개 패여 있으니 금방 알아볼 걸세. 마당 안으로 들어가면 다른 데 보지 말고 걸이 밑부터 살펴보게나.',
    '|숲 오른쪽 위, 이끼 낀 돌문이 열려 있다.',
  ],
  elderAgain: ['은둔 노인|둥근 머리에 홈이 세 개 패인 고정핀일세. 걸이 밑부터 살펴보게나.'],
  elderBusy: ['은둔 노인|…….', '|노인은 매듭을 고쳐 묶는 데 정신이 팔려 있다.'],
  rack: {
    find: ['|쓰러진 무기 걸이 아래, 먼지 속에서 둥근 머리에 홈이 세 개 패인 고정핀이 나왔다.'],
    insert: ['|고정핀을 걸이의 빈 구멍에 끼우자 걸이에서 시험용 검 · 활 · 지팡이가 풀려 내려온다.', '|시험용 무기는 이 마당 안에서만 쓸 수 있다.'],
    done: ['|걸이에는 시험용 검 · 활 · 지팡이가 걸려 있다.'],
  },
  device: {
    chain: ['|짐짝 옆 사슬의 고리에 칼자국이 나 있다. 걸이의 검 끝에도 같은 모양의 흠집이 있다.'],
    clasp: ['|난간 밖 걸쇠 옆 나무에 오래된 화살이 박혀 있다.'],
    glyph: ['|문양 위의 가루 자국이 지팡이 끝과 같은 모양이다.'],
    ok: { sword: '|검으로 사슬의 약한 고리를 끊자 짐짝이 밀려난다.', bow: '|활로 걸쇠를 맞히자 안전판이 내려온다.', staff: '|지팡이로 마력을 보내자 문양이 켜지며 통로 문이 열린다.' },
    wrong: '|둔탁한 소리가 나며 장치가 잠깐 흔들렸다. 다른 무기를 써 보자.',
    done: '|이 장치는 이미 풀었다.',
  },
  yardPass: {
    closed: ['|통로 쪽 문이 굳게 닫혀 있다.', '|사슬 · 걸쇠 · 문양 세 장치를 모두 풀어야 열릴 것 같다.'],
  },
  panel: {
    intro: ['|아래로 처진 철문이다. 바람은 통하지만 사람이 지나갈 틈은 없다.', '|벽의 사용표에는 그림 두 개가 순서대로 남아 있다. 빛나는 문양 → 철문 너머로 날아가는 화살.', '|시험용 검을 손에 든 채로 지팡이와 활에 차례로 명령해 보자.'],
    hand: '|시험용 검을 손에 들었다.',
    needHand: '|먼저 시험용 검을 손에 들어야 한다.',
    up: '|지팡이에 명령하자 문양이 켜지며 철문이 위로 올라간다. 서둘러!',
    noUp: '|철문이 내려와 있어 건너편 걸쇠를 맞힐 수 없다.',
    fixed: '|활이 걸쇠를 맞혔다. 철문이 열린 채로 멈춘다.',
    closed: '|철문이 다시 내려왔다. 다시 지팡이부터 해 보자.',
    done: ['|철문이 열린 채 멈춰 있다.'],
  },
  desk: [
    '|철문 건너편 교대 책상. 마지막 기록에는 「훈련 종료. 자동 경계 전환」이 적혀 있다.',
    '|아래 출입 명부는 빗물에 씻겨 이름을 읽을 수 없다.',
    '|안쪽에서 멈춰 있던 쇠사슬 소리가 한 번 들린다. 훈련장으로 들어갈 수 있게 되었다.',
  ],
  deskDone: ['|훈련장 문이 열려 있다.'],
  ambush: [
    '|안쪽 훈련장 벽에 오래된 훈련 순서가 새겨져 있다. 다가서자 장치가 깨어난다.',
    '|천장에 있던 수호자가 내려선다. 뒤쪽 문이 닫힌다.',
    '|수호자의 첫 공격이 바닥을 때려 출구와 사이를 갈라 놓는다.',
    '|수호자가 다시 팔을 들어 올린다 — 그때, 검 한 자루가 날아들어 내려오는 팔을 막는다!',
    '|활이 출구 쪽 잠금쇠를 맞히고, 지팡이가 바닥의 위험 문양을 잠재운다.',
  ],
  reveal: [
    '|그제야 은둔 노인이 열린 틈으로 걸어 들어온다. 세 무기가 차례로 노인의 등 뒤로 돌아온다.',
    '나|방금 저 무기들… 어르신이 부르신 거예요?',
    '7대 웨폰마스터 로데른|허허, 영 녹슬지 않았군. 워낙 오랫동안 부르지 않아서 내 손에 다시 돌아와 줄지 반신반의했다네.',
    '7대 웨폰마스터 로데른|놀랐을 텐데 미안하네. 나는 한때 이 연무장을 지키던 7대 웨폰마스터 로데른일세. 저 녀석이 내 늙은 몸을 알아보지 못하는 모양이니, 내가 검으로 저 거대한 팔을 붙잡고 있는 동안 자네가 멈춰 주게.',
  ],
  guardIntro: ['|수호자가 앞을 막고 있다. 로데른이 검으로 거대한 팔을 붙잡고 버티고 있다.'],
  fightWrong: '|그 무기로는 빈틈이 맞지 않는다. 공격을 보고 다시 시도하자.',
  fightDone: [
    '|수호자의 가슴이 열리고, 로데른이 마지막 일격을 넣는다. 수호자가 쓰러지며 마당의 불이 꺼진다.',
  ],
  rodernAfter: [
    '7대 웨폰마스터 로데른|수호자는 멈췄지만, 이 땅 아래 남아 있는 봉인까지 사라진 것은 아니네. 이제 저 안쪽 자리는 내가 대신 맡아야겠지.',
    '나|어르신 혼자 여기 남으시겠다고요? 바깥일은 어쩌고요?',
    '7대 웨폰마스터 로데른|내 몫은 여기까지일세. 자네가 내 낡은 검까지 짊어지고 다닐 필요는 없네. 저 걸이에 걸린 검과 활, 지팡이 중에서 마음에 드는 두 자루를 골라 가져가게.',
    '7대 웨폰마스터 로데른|오랜 세월 먼지만 쌓여 있던 무기들이니, 이제는 자네 손에서 어떻게 빛을 발할지 지켜보고 싶군.',
  ],
  rodernBusy: ['7대 웨폰마스터 로데른|저 녀석부터 멈춰 주게. 오래 버티기는 힘드네.'],
  rodernDone: ['7대 웨폰마스터 로데른|골랐으면 걸이에서 가져가게. 나는 이제 안쪽을 지켜야 하네.'],
  pickIntro: ['|걸이에 검 · 활 · 지팡이가 걸려 있다. 두 자루를 고를 수 있다.'],
  pickLeft: '|남은 한 자루는 훗날 대장장이의 시험을 통과해야 얻을 수 있다.',
  pickTaken: '|이미 다른 사람이 웨폰마스터를 계승했다. 히든 직업은 게임 전체에서 한 명만 가질 수 있다.',
  pickNoAcct: '|서버 계정이 없는 캐릭터는 웨폰마스터를 계승할 수 없다.',
  pickFail: '|잠시 뒤 다시 골라 보자.',
  pickDone: ['|두 자루가 손에 익는다. 로데른이 등을 돌려 안쪽으로 걸어간다.'],
  relic: [
    '|바위에 낡은 검이 깊게 꽂혀 있다. 칼날은 무딘 은회색이고, 손잡이에는 오래된 검집 끈의 매듭이 감겨 있다.',
    '|검은 뽑히지 않는다. 돌 밑에 글이 새겨져 있다.',
    '|자네가 이 검을 보고 있다면, 무사히 산을 내려와 제 길을 걷고 있다는 뜻이겠지.',
    '|내 낡은 검집의 매듭을 고쳐 매던 자리라, 다른 곳보다 이 돌이 마음이 놓여 여기에 깊게 꽂아 두고 가네. 수호자의 팔을 막아 세울 때 힘을 다 써 버렸으니, 이제는 나보다 자네 손에 들린 두 자루가 훨씬 값질 걸세.',
    '|안쪽 봉인은 내가 지키고 있으니 연무장 걱정은 말게. 그저 훗날 이 산길로 다시 돌아오는 이가 있거든, 내가 자네를 기다렸듯 네가 한 번 더 살펴 주게나.',
    '|— 돌에 박힌 7대 웨폰마스터의 검 아래 새겨진 글',
  ],
};

/* 시험 도구(테스트 서버 「도구」) — 앞 단계를 끝낸 것으로 하고 그 자리에 선다 */
export const WMQ_STAGES = [
  { name: '1 · 노인과 첫 만남', set: [], map: WMQ_FOREST, at: [760, 480] },
  { name: '2 · 바깥마당 — 고정핀 · 세 장치', set: ['met'], map: 'wm_yard', at: [320, 1380] },
  { name: '3 · 연결 통로', set: ['met', 'pin', 'rack', 't_sword', 't_bow', 't_staff', 'pass_ok'], map: 'wm_passage', at: [240, 820] },
  { name: '4 · 안쪽 훈련장 — 수호자의 습격', set: ['met', 'pin', 'rack', 't_sword', 't_bow', 't_staff', 'pass_ok', 'gate_fixed', 'desk'], map: 'wm_hall', at: [1200, 1380] },
  { name: '5 · 공동 전투', set: ['met', 'pin', 'rack', 't_sword', 't_bow', 't_staff', 'pass_ok', 'gate_fixed', 'desk', 'rescued'], map: 'wm_hall', at: [1100, 1000] },
  { name: '6 · 무기 고르기(계승)', set: ['met', 'pin', 'rack', 't_sword', 't_bow', 't_staff', 'pass_ok', 'gate_fixed', 'desk', 'rescued', 'g1', 'g2', 'g3'], map: 'wm_hall', at: [1200, 560] },
];
