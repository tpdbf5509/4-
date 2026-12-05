/* ── 히든 직업 Leviathan 007 획득 루트 「가라앉은 항구」 — 맵 · 조사 자리 · 퍼즐 · 대사 · 탈출 수치 한 곳(12월 5일) ─────────────
   사용자 기획서 「Leviathan_007_Acquisition_Plan」 1.0 을 따른다. 규칙은 leviQuest.js, 그림은 leviQuestArt.js, 창은 LeviQuestPanel.jsx.
   와이번 「잠든 날개의 서약」(wyvernQuestData.js)과 같은 틀이다. 히든 직업이라 업데이트 노트 · 공지 · 패치노트 책에 적지 않는다.
   바닥(story/ground/levi_*.webp)과 건축물 · 장치(rpg/levi-quest/*.webp)는 Codex 로 따로 뽑았다(design/leviathan-quest/).
   공개: LQ_ROUTE.live = false — 레비아탄 007 이 아직 연습장 전용이라 테스트 서버(?test, g.test)에서만 열린다. 실제 게임에는 단서도 보이지 않는다.
   "정한 값"은 기획서가 비워 둔 곳을 정한 값이다(프로젝트 notes/레비아탄007-획득루트-정한-값.md). */
import { LIBRARY_MAPS } from './libraryData.js';

export const LQ_ROUTE = { live: false };   // 사용자 지시가 있을 때 true — 그 전에는 테스트 서버에서만(leviQuest.js lqOn)

/* 깃발 — 저장 값(bag.lu.f)이라 뒤에만 더한다 */
export const LQ_FLAGS = [
  'm_dock', 'm_wall', 'm_office', 'm_sign', 'ask_lib', 'w_talk', 'w_hint',
  't_anchor', 't_pillar', 't_sign', 't_match', 't_open',
  's_memo', 's_done', 'fin_seen',
  'p_tavern', 'p_repair', 'p_house', 'p_office', 'p_guard', 'p_wall', 'p_board',
  'o_gauge', 'o_approve', 'o_terminal', 'o_done', 'o_records', 'o_key',
  'c_door', 'c_sight', 'r_pump', 'r_press', 'r_release',
  'e_gate', 'a_unlock', 'x_talk', 'x_photo',
];
export const LQ_TRACES = ['t_anchor', 't_pillar', 't_sign'];
export const LQ_PORT_NEED = ['p_office', 'p_guard', 'p_wall'];     // 항구 필수 기록 세 묶음
// 기획서 1장 단계 — 진행 기록 창 머리 · 시험 도구가 같은 이름을 쓴다
export const LQ_PHASES = [
  ['MAP', 'm_sign'], ['WITNESS', 'w_talk'], ['TRACE', 't_open'], ['SLUICE', 's_done'], ['PORT', 'p_board'], ['ARCHIVE', 'o_done'],
  ['SIGHT', 'c_sight'], ['RELEASE', 'r_release'], ['ESCAPE', 'e_gate'], ['AWAKEN', 'a_unlock'], ['EPILOGUE', 'x_talk'],
];

/* 맵 — 그림 1536×1024 를 게임 2400×1600 으로(와이번 루트와 같은 틀). walk 는 걸을 수 있는 네모(rpg.js keepIn) — 그림의 벽 · 물 · 건물 밖 */
export const LQ_W = 2400, LQ_H = 1600;
const M = (id, name, o) => ({ id, name, w: LQ_W, h: LQ_H, top: 60, ...o });
export const LQ_MAPS = [
  M('levi_forest', '서쪽 숲', { spawn: [2200, 800], walk: [[60, 190, 2340, 1560]] }),
  M('levi_sluice', '폐쇄 수로', { spawn: [330, 1380], walk: [[100, 430, 2300, 1500], [1100, 200, 1320, 870]] }),
  M('levi_port', '침몰한 항구', { spawn: [190, 560], walk: [[40, 430, 2350, 1225], [1460, 1225, 1860, 1580]] }),
  M('levi_observatory', '해안 관측소', { spawn: [1200, 1420], walk: [[90, 480, 2310, 1490], [1090, 1480, 1310, 1590]] }),
  M('levi_containment', '제7 격리시설', { spawn: [330, 1150], walk: [[100, 400, 2300, 1300], [1020, 1290, 1380, 1500]] }),
  M('levi_escape', '지하 해구', { spawn: [200, 380], walk: [[60, 230, 300, 500], [90, 297, 2300, 484], [2110, 300, 2340, 953], [234, 765, 2340, 953], [47, 750, 234, 1453], [47, 1170, 1734, 1453], [1734, 1094, 2160, 1453]] }),
  M('levi_breakwater', '침몰 방파제', { spawn: [560, 480], walk: [[305, 398, 734, 531], [609, 516, 1000, 719], [812, 594, 1250, 844], [1094, 656, 1531, 969], [1406, 734, 1688, 1062], [1500, 938, 1953, 1188], [1797, 1016, 2219, 1297], [1984, 125, 2312, 1078]] }),  // 비스듬한 방파제를 작은 네모로 이어 붙였다
];
export const LQ_MAP_IDS = LQ_MAPS.map((m) => m.id);
// 맵마다 들어오는 문의 조건 — 이 깃발이 없으면 그 맵의 조사 자리는 보이지도 · 작동하지도 않는다(서버 순차 검증, 기획서 2.12)
export const LQ_MAP_NEED = { levi_forest: 'w_talk', levi_sluice: 't_open', levi_port: 's_done', levi_observatory: 'p_board', levi_containment: 'o_key', levi_escape: 'r_release', levi_breakwater: 'e_gate' };
export const lqMap = (id) => LQ_MAP_IDS.includes(id);
// 바깥 조사 자리가 있는 원래 맵 — 에르덴 도서관 1층(두 지도 · 사서) · 에르덴 마을(옛길) · 루엔 마을(로웬)
export const LQ_OUT_MAPS = ['erden-library', 'dawnwood', 'luen'];
export const lqSpotMap = (id) => lqMap(id) || LQ_OUT_MAPS.includes(id);

/* 로웬 작업대 — 12월 5일 사용자 「로웬 루엔 마을에 옮기자」로 루엔 마을 서남쪽 연못가(정한 자리, wildsData.js LUEN 연못 옆).
   에르덴 — 숲으로 난 옛길 · 도서관의 낡은 항만 도면(마을 지도 오른쪽) */
export const LQ_ROWEN_MAP = 'luen';
export const LQ_ROWEN = [720, 1500];
export const LQ_BENCH = [810, 1490];
export const LQ_PATH = [110, 1180];
export const LQ_CHART = [790, 1150];

/* 막힘 — 건물 · 장치 밑동. walk 네모 안쪽의 둥근 막힘(rpg.js keepIn) */
const fill = (x0, y0, x1, y1, r = 46) => { const o = [], s = r * 1.3; for (let y = y0; y <= y1; y += s) for (let x = x0; x <= x1; x += s) o.push({ x: Math.round(x), y: Math.round(y), r }); return o; };
export const LQ_TREES = [   // 서쪽 숲 나무 — 바닥과 따로 그린 별이슬숲 나무 낱장(story/places/prop-dew-*.webp)을 다시 쓴다. [그림, x, y, 크기]
  ['dew-oak', 170, 330, 330], ['dew-spruce', 620, 290, 320], ['dew-old', 1720, 330, 340], ['dew-oak', 2150, 300, 320], ['dew-birch', 880, 260, 290],
  ['dew-round', 300, 1180, 300], ['dew-spruce', 700, 1150, 320], ['dew-oak', 1680, 1150, 330], ['dew-old', 2160, 1320, 340], ['dew-birch', 930, 1470, 280],
  ['dew-round', 1560, 1480, 290], ['dew-young', 2260, 520, 230], ['dew-young', 120, 1480, 230], ['dew-spruce', 560, 560, 300], ['dew-oak', 1880, 640, 300],
  ['dew-shrub', 1480, 980, 170], ['dew-fern', 860, 640, 150], ['dew-shrub', 400, 1460, 170], ['dew-fern', 1960, 1000, 150], ['dew-young', 1500, 300, 230],
  // 가장자리를 빽빽하게(바깥 숲 지시 — 나무가 빼곡하게) · 가운데 빈터 · 흔적 셋 · 오른쪽 옛길은 비운다
  ['dew-spruce', 80, 560, 300], ['dew-oak', 90, 980, 320], ['dew-birch', 200, 760, 260], ['dew-old', 360, 250, 330], ['dew-spruce', 1100, 250, 300],
  ['dew-round', 1330, 250, 280], ['dew-birch', 1950, 260, 270], ['dew-spruce', 2310, 330, 300], ['dew-oak', 2300, 1020, 310], ['dew-young', 2280, 1180, 220],
  ['dew-spruce', 1880, 1400, 320], ['dew-oak', 1300, 1540, 320], ['dew-birch', 700, 1500, 270], ['dew-spruce', 160, 1300, 300], ['dew-round', 1900, 1180, 260],
  ['dew-young', 520, 980, 220], ['dew-young', 1720, 560, 220], ['dew-shrub', 640, 400, 160], ['dew-fern', 1650, 1300, 150], ['dew-shrub', 2080, 560, 160],
];
export const LQ_FOREST = { anchor: [430, 820], pillars: [[1020, 420], [1200, 400], [1380, 420]], sign: [1200, 1290], wall: [1200, 760] };
export const LQ_TANKS = { A: [520, 640], B: [800, 1000], C: [1110, 1340], drain: [1560, 1480] };
export const LQ_LEVERS = [[1720, 720], [1870, 720], [2020, 720], [2170, 720]];   // 1 · 2 · 3 · 6번
export const LQ_PASSAGE = [1100, 200, 1320, 860];                                // 중앙 통로(물이 빠지기 전에는 들어가면 밀려 나온다)
export const LQ_CONT = { pump: [520, 860], press: [1880, 860], lock: [1210, 760], window: [1200, 430], back: [330, 1240], south: [1200, 1330] };
export const LQ_BLOCKS = {
  levi_forest: [...LQ_TREES.filter((t) => !/fern|shrub/.test(t[0])).map(([, x, y, s]) => ({ x, y, r: Math.round(s * 0.08) })),
    { x: LQ_FOREST.anchor[0], y: LQ_FOREST.anchor[1], r: 70 }, ...LQ_FOREST.pillars.map(([x, y]) => ({ x, y, r: 40 })), { x: LQ_FOREST.sign[0], y: LQ_FOREST.sign[1], r: 40 },
    ...fill(1060, 720, 1340, 740, 50)],
  levi_sluice: [{ x: LQ_TANKS.A[0], y: LQ_TANKS.A[1] - 40, r: 130 }, { x: LQ_TANKS.B[0], y: LQ_TANKS.B[1] - 40, r: 130 }, { x: LQ_TANKS.C[0], y: LQ_TANKS.C[1] - 40, r: 130 },
    ...LQ_LEVERS.map(([x, y]) => ({ x, y, r: 34 })), { x: 2170, y: 1040, r: 40 },
    ...fill(930, 450, 1060, 640, 40), ...fill(1360, 450, 1490, 640, 40), ...fill(1065, 680, 1070, 860, 26), ...fill(1352, 680, 1357, 860, 26)],   // 통로 양옆 계단 벽
  levi_port: [...fill(60, 440, 640, 500), ...fill(60, 620, 450, 880), ...fill(370, 830, 1000, 1100), ...fill(1870, 440, 2260, 520), ...fill(1920, 650, 2300, 950)],
  levi_observatory: [...fill(110, 760, 520, 940), ...fill(880, 770, 1500, 920), ...fill(1820, 720, 2300, 950), ...fill(840, 1330, 1020, 1470, 45), ...fill(1390, 1330, 1570, 1470, 45)],   // 탁자 · 책상 · 단말 · 출입문 두 짝
  levi_containment: [...fill(100, 420, 430, 1220, 50), ...fill(1970, 420, 2300, 1230, 50), { x: LQ_CONT.lock[0], y: LQ_CONT.lock[1] - 20, r: 130 }],
  levi_escape: [[539, 812], [969, 812], [1414, 812], [1844, 812]].map(([x, y]) => ({ x, y, r: 55 })),
  levi_breakwater: [],
};
/* 밟는 출구(모두에게 같은 길) — 조건이 있는 출구는 조사 자리(k: gate)나 LQ_WALK_GATES(밟으면, 진행에 맞춰 사람마다) */
const EX = (map, at, to, back, label, r = 60) => ({ map, at, r, to, back, label });
export const LQ_EXITS = [
  EX('levi_forest', [2350, 790], 'dawnwood', [LQ_PATH[0] + 120, LQ_PATH[1]], '에르덴 마을'),
  EX('levi_sluice', [190, 1450], 'levi_forest', [1200, 900], '서쪽 숲'),
  EX('levi_port', [50, 560], 'levi_sluice', [1210, 920], '폐쇄 수로'),
  EX('levi_observatory', [1200, 1560], 'levi_port', [1328, 540], '침몰한 항구'),
  EX('levi_breakwater', [2240, 190], LQ_ROWEN_MAP, [LQ_ROWEN[0] + 60, LQ_ROWEN[1] + 110], '루엔 마을', 80),   // 후일담 — 로웬 앞으로 돌아온다
];
export const LQ_WALK_GATES = [
  { map: 'levi_sluice', at: [1210, 240], r: 80, need: ['s_done'], to: 'levi_port', back: [190, 560] },
  { map: 'levi_escape', at: [2100, 1250], r: 90, need: ['e_gate'], lift: 1, to: 'levi_breakwater', back: [560, 480] },
];

/* ── 수위 퍼즐(기획서 2.4) — 10 단위 수위, A 상부 · B 중앙 · C 하부 · 바깥 배수로 ── */
export const LQ_SLUICE = {
  start: { A: 60, B: 60, C: 0 },
  levers: [{ n: 1, from: 'A', to: 'B', q: 20 }, { n: 2, from: 'B', to: 'C', q: 20 }, { n: 3, from: 'C', to: 'out', q: 20 }, { n: 6, broken: 1 }],
  open: { B: 20, C: 20 },   // 통로 개방 — B ≤ 20 · C ≤ 20
  memo: '중앙 통로는 두 번째 눈금 이하에서 개방. 하부 저수조도 비워 둘 것. 상부 유입은 필요할 때만.',
};

/* ── 숲 흔적 맞추기(기획서 2.3) — 시설마다 고르는 조사물. 정답 정박소=닻 · 방파제=돌기둥 · 항구 입구=표지판 ── */
export const LQ_MATCH = { places: ['정박소', '방파제', '항구 입구'], things: ['닻', '돌기둥', '표지판'], ans: [0, 1, 2] };

/* ── 사건 재구성 카드 여섯 장(기획서 2.6) — 정답은 이 차례. need 는 그 카드를 얻는 조사 깃발 ── */
export const LQ_CARDS = [
  { t: '압력 이상 최초 감지', at: '01:48', where: '관측소 계측 일지', need: 'o_gauge' },
  { t: '출력 증가 지시', at: '01:56', where: '책임자 승인서', need: 'o_approve' },
  { t: '대피 요청 / 취소', at: '02:03 / 02:06', where: '항구 관리소', need: 'p_office' },
  { t: '대형 생물 출현', at: '02:14', where: '경비 초소', need: 'p_guard' },
  { t: '일시 안정 후 격리 재가동', at: '02:18 / 02:21', where: '비상 기록 단말', need: 'o_terminal' },
  { t: '항구 침수', at: '02:26', where: '경비 초소', need: 'p_guard' },
];

/* ── 격리 해제 세 장치(기획서 2.8) ── */
// A 순환 펌프 — 3×3 배관. 칸 차례 = (행-1)*3 + (열-1). k: s 직선 · e 굽은관 · c 막힌 관(한쪽만 뚫림) · p 장식판(돌릴 수 없다)
//   방향 0 기준 — 직선 좌-우, 굽은관 좌-아래, 막힌 관 왼쪽. 돌리면 시계 방향 90°. 정답: (2,1) 직선 0 · (2,2) 굽은관 0 · (3,2) 굽은관 2(위-우) · (3,3) 직선 0
export const LQ_PIPE = { tiles: ['p', 'c', 'p', 's', 'e', 'c', 'p', 'e', 's'], inlet: 3, outlet: 8, label: ['A', 'B', 'C'] };
// B 압력 조절기 — 임시 휴대 제어기 자원(정식 직업 수압이 아니다)
export const LQ_PRESS = { res: 100, valves: [15, 20, 25], cut: 30, wrong: 15, names: ['L1', 'L2', 'L3'] };
// C 중앙 고정 장치 — 보호핀 둘 → 마지막 레버 hold 초 유지
export const LQ_LOCK = { hold: 1.5 };

/* ── 장면 길이(초) — 관측창 첫 조우 · 해제와 붕괴 · 수문 들림. 화면 연출만, 결과 상태는 먼저 저장한다 ── */
export const LQ_SCENE = { sight: 6.0, release: 5.0, lift: 2.5, fin: 1.2 };

/* ── 붕괴 탈출(기획서 2.9) — 시험 체력 3칸 · 피격 뒤 1초 무적 · 구간마다 체크포인트(bag.lu.c 에 저장) ── */
export const LQ_ESCAPE = {
  hp: 3, inv: 1.0,
  cps: [[200, 380], [2160, 860], [250, 1300], [1850, 1300]],      // 0 붕괴 수로 · 1 상어 통로 · 2 고래 수역 · 3 출구
  // 체크포인트에 닿는 네모 — 앞 구간을 지나야 다음이 켜진다
  reach: [null, [2110, 760, 2340, 953], [47, 1160, 300, 1453], [1734, 1094, 2160, 1453]],
  // 붕괴 수로 — 0.8초 전 먼지 + 원형 예고. 물살 네모는 그 방향으로 민다(바닥 화살표)
  debris: { warn: 0.8, every: 1.0, r: 85, ahead: [80, 260] },
  currents: [{ r: [700, 297, 900, 484], v: [-110, 0] }, { r: [1500, 297, 1700, 484], v: [-110, 0] }],
  // 상어 통로 — 오른쪽 물에서 왼쪽으로 직선 돌진. 1초 전 등지느러미 · 물살. 기둥 바로 왼쪽(같은 줄)은 가려진다
  shark: { warn: 1.0, rest: 1.4, lane: 46, cover: 62, from: 2290, y: [765, 953] },
  pillars: [[539, 812], [969, 812], [1414, 812], [1844, 812]],
  // 고래 수역 — 6초마다 고래가 발판을 들어 3초 유지. 발판마다 2초씩 어긋난다. 물에 빠지면 마지막 안전지대(왼쪽 착지)로
  water: [469, 1170, 1734, 1453], rafts: [[630, 1310], [950, 1310], [1270, 1310], [1590, 1310]], raftR: 170, cycle: 6, up: 3, gap: 2,   // 발판 넷이 맞닿는다 — 이웃 발판이 함께 떠 있는 1초 안에 건너간다(정한 값)
  // 출구 — 임시 수압 100 · R(고래의 도약) 25. 수문 아래 표식에 맞히면 0.65초에 고래가 솟아 수문을 든다. 빗나가면 2초 뒤 회복
  gate: [2110, 1234], mark: [2040, 1300], markR: 100, press: 100, cost: 25, hit: 0.65, back: 2.0,
};

/* ── 대사(기획서 3장) ── */
export const LQ_LINES = {
  libNormal: ['사서|찾으시는 책이 있으세요? 분류별로 정리해 두었으니 천천히 둘러보세요.'],
  rowenNormal: ['로웬|못 쓰는 낚싯대 있으면 가져오게. 부러진 손잡이 정도는 아직 내가 고쳐 줄 수 있으니.', '로웬|요즘은 다들 바쁜지 찾아오는 이도 별로 없군.'],
  rowenHint: ['로웬|쇠사슬을 찾았으면 주변의 돌기둥들도 유심히 살펴보게. 도서관 지도와 겹쳐 보면 그때 쓰던 오래된 길이 보일 걸세.', '로웬|혼자서는 지나치기 쉬우니 눈여겨보는 편이 좋을 걸세.'],
  rowenAfter: ['로웬|에르덴 서쪽 숲 안쪽에 큰 닻이 박힌 바위가 하나 있을 걸세.', '로웬|그 주변 땅이 무척 미끄러우니 아래로 이어진 길은 조심하게.'],
  board: ['|관측소 문 옆에 낡은 안내판이 기울어 있다.', '|「정문 폐쇄 시 비상 출입은 동쪽 계측실 통로로.」', '|문 아래 쇠판을 밀자 좁은 비상 출입로가 열린다.'],
};

/* 승낙(12월 5일 사용자 — 해금 카드 대신 방파제 바다의 레비아탄과 대화하고 승낙 창, 네크로맨서 계승과 같은 틀).
   자리 · 대사 · 단추 문구는 정한 값. 대사 v: 0~2 대답 · 승낙 1 / 미룸 0 은 'yes' · 'no' */
export const LQ_LEVIATHAN = {
  at: [1690, 690], r: 300, size: 580,       // 방파제 동쪽 물(사용자 사진의 빨간 상자) — 부두 끝에서 말을 걸 수 있는 거리
  intro: ['|물살이 갈라지며 거대한 머리가 수면 위로 솟는다.', '레비아탄|……사슬을 끊은 것이 너였구나.',
    '레비아탄|오랜 세월 그 아래에서 물의 무게만 세었다. 사람들은 내 숨으로 장치를 돌렸지.', '레비아탄|항구는 가라앉았다. 그래도 너는 그 길을 다시 걸어 내게 왔다.'],
  opts: [
    { t: '당신을 풀어 주고 싶었습니다.', lines: ['레비아탄|……갚을 것이 생겼군. 나는 빚을 오래 두지 않는다.'] },
    { t: '그날 밤 무슨 일이 있었는지 알고 싶었습니다.', lines: ['레비아탄|기록은 네가 다 읽었다. 남은 것은 물 아래 잠긴 목소리뿐이다.'] },
    { t: '아직 잘 모르겠습니다.', lines: ['레비아탄|바다도 처음엔 이름이 없었다. 천천히 알아 가도 된다.'] },
  ],
  after: ['레비아탄|내 힘의 일부를 너에게 맡기겠다. 깊은 물의 무게와 수압을 다루는 힘이다.', '레비아탄|받아들인다면 너는 예전의 길로 돌아가지 못한다.'],
  title: '히든직업 「Leviathan 007 — 레비아탄」', q: '심해의 주인이 힘을 건넵니다. 레비아탄 직업을 승낙하시겠습니까?',
  note: '승낙하면 1차 전직은 사라진다. 히든 직업은 게임 전체에서 한 명만 가질 수 있다.',
  yes: '승낙한다', no: '아직 결정하지 않는다',
  accept: ['|발밑의 바닷물이 천천히 소용돌이친다.', '레비아탄|이제 바다가 너를 기억한다.'],
  later: ['레비아탄|서두를 필요는 없다. 물은 기다리는 데 익숙하니.'],
  done: ['레비아탄|바다가 너를 기억한다. 가 보아라.'],
};

/* 조사 자리 — 와이번 루트와 같은 꼴
   { id, map, at, r, name, npc?, btn?, show(조건), act, look?(그림) }
   act.k — talk(lines, set) · steps(intro, steps[{flag, k: pick, q, opts, ans, ok}], done) · gate(to, back, need, lock, first, set)
           chart · rowen · match · sluice · cards · pipe · press · lock · window · photo */
const S = (id, map, at, name, act, o = {}) => ({ id, map, at, r: 110, name, act, show: [], ...o });
const lib = LIBRARY_MAPS[0].npcs.find((n) => n.id === 'librarian');

export const LQ_SPOTS = [
  /* ── 01 MAP — 도서관 마을 지도 옆 낡은 항만 도면 ── */
  S('lb-chart', 'erden-library', LQ_CHART, '낡은 항만 도면', { k: 'chart' }, { r: 120, look: 'chart' }),
  // 사서 — 서명을 본 뒤에만 단추가 생긴다. 셋 중 무엇을 골라도 대화는 끝나고(선택 C 「알겠습니다」도) 다시 말 걸면 로웬 위치를 알려 준다
  { id: 'lb-librarian', npc: 'librarian', map: 'erden-library', at: [lib.x, lib.y], r: 100, name: '사서', btn: '지도에 대해 묻는다', act: { k: 'steps',
    intro: ['나|저 벽에 걸린 지도에 항구가 그려져 있군요.', '사서|저도 처음엔 다른 지역 지도인 줄 알았어요. 오래된 서류 뭉치에서 꺼낸 뒤로 한동안은 그냥 걸어만 두었거든요.', '사서|그런데 산 모양을 자세히 보니 여기랑 똑같더라고요. 오래전 지형이라 지금과는 모습이 많이 다르지만요.'], steps: [
    { flag: 'ask_lib', k: 'pick', any: 1, q: '사서에게 묻는다', opts: [
      { t: '엘란이 누구입니까?', say: ['사서|글쎄요, 저도 아래에 적힌 서명만 봤을 뿐이에요.', '사서|오래전에 로웬 씨가 도서관에 가져온 지도거든요.'] },
      { t: '다른 지도도 있습니까?', say: ['사서|바로 옆에 걸린 지도는 비교적 최근에 만든 거예요.', '사서|두 장을 나란히 놓고 비교해 보시면 달라진 부분이 눈에 들어올 거예요.'] },
      { t: '알겠습니다.', say: [] }] },
  ], done: ['사서|로웬 씨는 요즘 고개 너머 루엔 마을에 계세요. 연못가 작업대에서 낚싯대를 손보신대요.', '사서|별이슬숲에서 등불고개를 넘으면 금방 찾으실 거예요.'] }, show: ['m_sign'] },

  /* ── 02 WITNESS — 루엔 마을 연못가 작업대의 로웬(테스트 서버에서만 보인다) ── */
  S('vl-rowen', LQ_ROWEN_MAP, LQ_ROWEN, '로웬', { k: 'rowen' }, { r: 100, look: 'rowen' }),
  S('vl-path', 'dawnwood', LQ_PATH, '숲으로 난 옛길', { k: 'gate', to: 'levi_forest', back: [2200, 800], need: ['w_talk'] }, { r: 90, show: ['w_talk'] }),
  S('vl-photo', LQ_ROWEN_MAP, LQ_BENCH, '작업대 위 사진', { k: 'photo' }, { r: 80, show: ['x_talk'], look: 'photo' }),

  /* ── 03 TRACE — 서쪽 숲 흔적 셋 · 덩굴 덮인 벽 ── */
  S('fr-anchor', 'levi_forest', LQ_FOREST.anchor, '닻이 박힌 바위', { k: 'talk', set: 't_anchor', lines: ['|바위에 박힌 고리 주변이 한쪽으로 닳아 있다.', '|고정 고리 주변의 마모 방향이 서쪽을 향한다.'] }, { r: 140, look: 'anchor' }),
  S('fr-pillar', 'levi_forest', LQ_FOREST.pillars[1], '돌기둥', { k: 'talk', set: 't_pillar', lines: ['|모든 기둥에 같은 높이의 선이 새겨져 있다.', '|일정한 간격으로 놓인 돌기둥이다. 물이 닿던 높이 같다.'] }, { r: 170, look: 'pillars' }),
  S('fr-sign', 'levi_forest', LQ_FOREST.sign, '뒤집힌 표지판', { k: 'talk', set: 't_sign', lines: ['|뒷면에 \'관리소\'와 방향 표시가 남아 있다.', '|화살표는 숲 가운데를 가리킨다.'] }, { r: 120, look: 'sign' }),
  S('fr-wall', 'levi_forest', [LQ_FOREST.wall[0], LQ_FOREST.wall[1] + 70], '덩굴 덮인 벽', { k: 'match' }, { r: 150, look: 'vine', show: ['!t_open'] }),   // 열리면 같은 자리의 수로 입구에 자리를 넘긴다
  S('fr-door', 'levi_forest', [LQ_FOREST.wall[0], LQ_FOREST.wall[1] + 70], '수로 입구', { k: 'gate', to: 'levi_sluice', back: [330, 1380], need: ['t_open'] }, { r: 150, show: ['t_open'] }),

  /* ── 04 SLUICE — 수위 퍼즐 ── */
  S('sl-memo', 'levi_sluice', [1640, 520], '관리 메모', { k: 'talk', set: 's_memo', lines: [`|「${LQ_SLUICE.memo}」`, '|6번 레버 아래에 「고장 — 손대지 말 것」이라고 적혀 있다.'] }, { r: 110, look: 'memo' }),
  S('sl-ctrl', 'levi_sluice', [1945, 820], '수문 제어대', { k: 'sluice' }, { r: 230 }),
  S('sl-valve', 'levi_sluice', [2170, 1080], '초기화 밸브', { k: 'sluice' }, { r: 100, look: 'valve' }),

  /* ── 05 PORT — 침몰한 항구 ── */
  S('pt-tavern', 'levi_port', [700, 1180], '선술집', { k: 'talk', set: 'p_tavern', lines: ['|식탁에는 그릇이 남아 있다. 의자 하나가 쓰러져 있다.', '|갑작스럽게 떠난 흔적이다.'] }),
  S('pt-repair', 'levi_port', [560, 580], '선박 수리소', { k: 'talk', set: 'p_repair', lines: ['|작업 명부가 기둥에 걸려 있다.', '|「로웬 — 대피선 선체 수리 완료.」', '|「엘란 — 서부 수로 측량. 아직 돌아오지 않음.」', '|「출항 확인란: 공란.」'] }),
  S('pt-house', 'levi_port', [273, 960], '주민 주택', { k: 'talk', set: 'p_house', lines: ['|식탁 위에 접힌 편지가 있다.', '|「리안에게. 오늘도 관측소에 남는다면 저녁은 식탁에 두고 자겠다.」', '|「아버지는 내일 아침 배로 떠나자고 하셔. 밤마다 집이 흔들리는데 괜찮다는 말만 들으니 답답해.」', '|「이번에는 같이 가자.」'] }),
  S('pt-office', 'levi_port', [2023, 590], '항구 관리소', { k: 'talk', set: 'p_office', lines: ['|출항 명령서와 취소 전표가 함께 꽂혀 있다.', '|「02:03 주민 대피 및 선박 출항 요청.」', '|「02:06 관측소 요청에 따라 출항 보류. 재승인 전까지 통제 유지.」'] }),
  S('pt-guard', 'levi_port', [2000, 1010], '경비 초소', { k: 'talk', set: 'p_guard', lines: ['|초소 책상에 경비 기록이 펼쳐져 있다.', '|「02:14 방파제 부근에서 대형 생물 확인.」', '|「02:17 정박선 세 척 파손.」', '|「02:26 항구 전역 침수. 통신 중단.」'] }),
  S('pt-wall', 'levi_port', [1650, 1360], '방파제 균열', { k: 'talk', set: 'p_wall', lines: ['|돌이 항구 바깥쪽으로 밀려 나간 흔적이 보인다.', '|안쪽에서 바깥으로 갈라졌다.', '|균열 옆 안내판에 「해안 관측소 — 북쪽 광장 위」라고 적혀 있다.'] }),
  S('pt-board', 'levi_port', [1150, 470], '낡은 안내판', { k: 'steps', need: LQ_PORT_NEED, lock: ['|관측소 정문은 굳게 닫혀 있다. 녹슨 쇠판이 문 아래를 막았다.', '|항구에서 무슨 일이 있었는지 먼저 알아야 할 것 같다.'], steps: [
    { flag: 'p_board', k: 'pick', q: '안내판이 기울어 있다.', opts: ['안내판을 읽는다'], ans: 0, ok: LQ_LINES.board },
  ], done: ['|비상 출입로가 열려 있다.'] }),
  S('pt-door', 'levi_port', [1328, 450], '해안 관측소', { k: 'gate', to: 'levi_observatory', back: [1200, 1420], need: ['p_board'], lock: ['|관측소 정문은 굳게 닫혀 있다.'] }, { r: 120, show: ['p_board'] }),

  /* ── 06 ARCHIVE — 해안 관측소 ── */
  S('ob-gauge', 'levi_observatory', [594, 540], '계측 일지', { k: 'talk', set: 'o_gauge', lines: ['|전원 없는 계측기 아래에 일지가 꽂혀 있다.', '|「01:48 압력 상승. 자동 조절 범위를 벗어남.」', '|「보조 펌프 응답 없음. 책임자에게 정지 요청.」'] }, { r: 150 }),
  S('ob-approve', 'levi_observatory', [420, 1010], '바닥의 승인서', { k: 'talk', set: 'o_approve', lines: ['|바닥에 승인서가 떨어져 있다.', '|「01:56 출력 상향 승인. 시험 중지 요청 반려.」', '|「대피 요청은 다음 계측이 끝날 때까지 보류.」'] }),
  S('ob-term', 'levi_observatory', [2150, 1010], '비상 기록 단말', { k: 'talk', set: 'o_terminal', lines: ['|비상 전원으로 깜빡이는 단말이다.', '|「02:18 관측 대상의 이동 직후 압력 하락.」', '|「02:21 고정 장치 재가동. 압력 다시 상승.」'] }),
  S('ob-table', 'levi_observatory', [1190, 990], '사건 재구성 탁자', { k: 'cards' }, { r: 150 }),
  S('ob-archive', 'levi_observatory', [1211, 540], '기록실', { k: 'steps', need: ['o_done'], lock: ['|기록실 문이 잠겨 있다. 문 옆 색인판의 번호가 지워져 있다.'], steps: [
    { flag: 'o_records', k: 'pick', q: '색인 번호가 다시 켜졌다. 기록실 문이 열린다.', opts: ['마지막 연구 기록을 읽는다'], ans: 0, ok: [
      '|마지막 연구 기록 — 리안.', '|「대상이 움직일 때마다 수압이 내려간다.」', '|「고정 장치를 다시 켰더니 오히려 수치가 올랐다.」', '|「처음부터 이 장치를 멈췄어야 했다.」'] },
    { flag: 'o_key', k: 'pick', q: '서랍에 비상 해제 지시서와 출입 키가 있다.', opts: ['지시서와 키를 챙긴다'], ans: 0, ok: [
      '|비상 해제 지시서.', '|「1. 순환 펌프를 비상 회로로 연결.」', '|「2. 누출 밸브 폐쇄 후 추출 차단.」', '|「3. 고정 장치 보호핀을 제거하고 수동 레버 유지.」', '|「회로가 불안정할 경우 남쪽 비상로 사용.」', '|격리실 비상 출입 키를 얻었다.'] },
  ], done: ['|기록실 안쪽 문패 — 「격리 구역 07 / 관측 대상 LEVIATHAN」.'] }, { r: 130, show: ['!o_key'] }),   // 키를 얻으면 같은 자리의 격리 구역 문에 자리를 넘긴다
  S('ob-cdoor', 'levi_observatory', [1211, 540], '격리 구역 07', { k: 'gate', to: 'levi_containment', back: [330, 1150], need: ['o_key'], set: 'c_door', first: ['|문패에 「격리 구역 07 / 관측 대상 LEVIATHAN」이라고 적혀 있다.', '|출입 키를 꽂자 잠금이 풀린다.'] }, { r: 130, show: ['o_key'] }),

  /* ── 07 · 08 SIGHT · RELEASE — 제7 격리시설 ── */
  S('ct-window', 'levi_containment', LQ_CONT.window, '관측창', { k: 'window' }, { r: 200 }),
  S('ct-pump', 'levi_containment', LQ_CONT.pump, '순환 펌프', { k: 'pipe' }, { r: 130, look: 'pump' }),
  S('ct-press', 'levi_containment', LQ_CONT.press, '압력 조절기', { k: 'press' }, { r: 130, look: 'press' }),
  S('ct-lock', 'levi_containment', [LQ_CONT.lock[0], LQ_CONT.lock[1] + 200], '중앙 고정 장치', { k: 'lock' }, { r: 150 }),
  S('ct-back', 'levi_containment', LQ_CONT.back, '관측소로 가는 문', { k: 'gate', to: 'levi_observatory', back: [1211, 640], need: [] }, { r: 110, show: ['!r_release'], look: 'bulk' }),
  S('ct-rubble', 'levi_containment', LQ_CONT.back, '무너진 통로', { k: 'talk', lines: ['|관측소로 가는 문이 잔해에 막혔다.', '|남쪽 비상문으로 나가야 한다.'] }, { r: 110, show: ['r_release'], look: 'rubble' }),
  S('ct-south', 'levi_containment', LQ_CONT.south, '남쪽 비상문', { k: 'gate', to: 'levi_escape', back: [200, 380], need: ['r_release'], lock: ['|비상문이 닫혀 있다. 노란 경고 줄무늬만 희미하다.'] }, { r: 120 }),

  /* ── 10 · 11 AWAKEN · EPILOGUE ── */
  S('bw-leviathan', 'levi_breakwater', LQ_LEVIATHAN.at, '레비아탄', { k: 'leviathan' }, { r: LQ_LEVIATHAN.r, look: 'leviathan', btn: '레비아탄과 대화한다' }),
  S('bw-stairs', 'levi_breakwater', [2150, 300], '비상 계단', { k: 'talk', lines: ['|이끼 낀 돌계단이 지상으로 이어진다. 위에서 바람이 내려온다.'] }, { r: 110 }),
];

/* 「항구 조사 기록」 — 본 것만(정답은 적지 않는다). 지도 사본은 퀘스트 가방이 아니라 여기에 남는다(기획서 2.1) */
export const LQ_LOG = [
  { f: 'm_sign', t: '두 지도 — 산의 갈라진 봉우리와 하천의 굽이가 일치한다. 낡은 도면에만 정박소 · 방파제 · 관리소. 측량: 엘란.' },
  { f: 'ask_lib', t: '사서 — 지도는 로웬 씨가 가져왔다. 로웬 씨는 루엔 마을 연못가 작업대에 있다.' },
  { f: 'w_talk', t: '로웬 — 에르덴 서쪽 숲 나무 사이에 배 묶던 쇠사슬. 큰 닻이 박힌 바위.' },
  { f: 'w_hint', t: '로웬 — 돌기둥도 살펴보고 지도와 비교할 것.' },
  { f: 't_anchor', t: '닻 — 고정 고리 주변의 마모 방향이 서쪽.' },
  { f: 't_pillar', t: '돌기둥 — 모든 기둥에 같은 높이의 수위 표시.' },
  { f: 't_sign', t: '표지판 — 뒷면에 관리소 방향 화살표.' },
  { f: 't_match', t: '지도 — 세 흔적이 맞았다. 삼각형 안쪽에 관리소.' },
  { f: 't_open', t: '덩굴 덮인 벽 — 수로 입구가 열렸다.' },
  { f: 's_memo', t: `관리 메모 — ${LQ_SLUICE.memo}` },
  { f: 's_done', t: '수문 — 지하에 여전히 물이 흐른다. 중앙 통로의 물이 빠졌다.' },
  { f: 'p_repair', t: '수리소 명부 — 로웬, 엘란의 이름. 출항 확인란은 공란.' },
  { f: 'p_house', t: '편지 — 침몰 전부터 집이 흔들렸다.' },
  { f: 'p_tavern', t: '선술집 — 그릇이 남은 식탁. 갑작스럽게 떠났다.' },
  { f: 'p_office', t: '관리소 — 02:03 대피 요청, 02:06 취소.' },
  { f: 'p_guard', t: '경비 기록 — 02:14 생물 출현, 02:17 선박 피해, 02:26 침수.' },
  { f: 'p_wall', t: '방파제 — 안쪽에서 바깥으로 발생한 파손. 관측소 위치.' },
  { f: 'p_board', t: '관측소 — 비상 출입로를 찾았다.' },
  { f: 'o_gauge', t: '계측 일지 — 01:48 압력 상승.' },
  { f: 'o_approve', t: '승인서 — 01:56 출력 상향 승인, 대피 보류.' },
  { f: 'o_terminal', t: '비상 단말 — 02:18 이동 직후 압력 하락, 02:21 재가동 뒤 상승.' },
  { f: 'o_done', t: '재구성 — 생물이 나타나기 전에 사고는 이미 시작됐다.' },
  { f: 'o_records', t: '리안 — 처음부터 이 장치를 멈췄어야 했다.' },
  { f: 'o_key', t: '비상 해제 지시서 — 순환 펌프 · 누출 밸브와 추출 차단 · 보호핀과 수동 레버. 남쪽 비상로.' },
  { f: 'c_sight', t: '관측창 — 유리 너머의 눈이 움직임을 따라온다. 구속 링과 쇠사슬.' },
  { f: 'r_pump', t: '순환 펌프 — 비상 순환 모드.' },
  { f: 'r_press', t: '압력 조절기 — 추출 차단.' },
  { f: 'r_release', t: '고정 장치 — 구속 링이 풀렸다. 남쪽 비상문.' },
  { f: 'e_gate', t: '마지막 수문 — 고래가 솟아 수문을 들었다.' },
  { f: 'a_unlock', t: '방파제 — 물을 다루는 힘이 남았다.' },
  { f: 'x_photo', t: '사진 — 로웬, 엘란, 리안 — 항구 정비일.' },
];
// 조사 기록으로 부족한 곳 알려 주기(기획서 5.5-2) — 카드 탁자 · 안내판이 쓴다
export const LQ_WHERE = { p_office: '항구 관리소', p_guard: '경비 초소', p_wall: '방파제', o_gauge: '계측 일지', o_approve: '책임자 승인서', o_terminal: '비상 기록 단말' };


/* 테스트 서버 「도구」 — 단계마다 앞 단계를 끝낸 것으로 하고 그 자리에 선다(퍼즐은 건너뛰지 않는다) */
export const LQ_STAGES = [
  { name: '01 도서관 지도', map: 'erden-library', at: [700, 1260], set: [] },
  { name: '02 로웬', map: LQ_ROWEN_MAP, at: [LQ_ROWEN[0] + 60, LQ_ROWEN[1] + 110], set: ['m_dock', 'm_wall', 'm_office', 'm_sign', 'ask_lib'] },
  { name: '03 서쪽 숲', map: 'levi_forest', at: [2200, 800], set: ['w_talk'] },
  { name: '04 폐쇄 수로', map: 'levi_sluice', at: [330, 1380], set: ['t_anchor', 't_pillar', 't_sign', 't_match', 't_open'] },
  { name: '05 침몰한 항구', map: 'levi_port', at: [190, 560], set: ['s_memo', 's_done'] },
  { name: '06 관측소', map: 'levi_observatory', at: [1200, 1420], set: ['p_office', 'p_guard', 'p_wall', 'p_board'] },
  { name: '07 격리시설', map: 'levi_containment', at: [330, 1150], set: ['o_gauge', 'o_approve', 'o_terminal', 'o_done', 'o_records', 'o_key', 'c_door'] },
  { name: '08 세 장치', map: 'levi_containment', at: [1200, 1100], set: ['c_sight'] },
  { name: '09 붕괴 탈출', map: 'levi_escape', at: [200, 380], set: ['r_pump', 'r_press', 'r_release'] },
  { name: '10 마지막 수문', map: 'levi_escape', at: [1850, 1300], set: [], cp: 3 },
  { name: '11 후일담', map: LQ_ROWEN_MAP, at: [LQ_ROWEN[0] + 60, LQ_ROWEN[1] + 110], set: ['e_gate', 'a_unlock'] },
];
