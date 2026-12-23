/* ── 총사 2차 각성 「사라진 부대」 — 맵 · 조사 자리 · 대사 · 시험 수치 한 곳(12월 21일) ─────────────
   사용자 「총사 2차 각성 — 섬멸자 최종 기획서 v1.0」. 규칙은 sxQuest.js, 직업은 sxJob.js, 그림은 sxQuestArt.js, 창은 SxQuestPanel.jsx.
   히든 직업이 아니다 — 캐릭터 Lv.1350 이상 총사라면 누구나 받는다(유일 규칙 없음 · 업데이트 노트에 적는다).
   "정한 값"은 기획서가 비워 둔 곳을 내가 정한 값이다(모두 이 파일 상수). 좌표는 맵 좌표, 세로 거리는 SQ(0.78)로 줄여 센다. */

export const SX = {
  lv: 1350,          // 확정한 진입 조건 — 캐릭터 레벨
  adv: 'gunner',     // 1차 전직 총사
  name: '섬멸자',
  title: '최후의 특수요원',
};

/* 깃발 — 저장 값(bag.sx.f)이라 뒤에만 더한다 */
export const SX_FLAGS = ['acc', 'rep', 'power', 'raven', 't1', 't2', 'wpn', 't3', 'boss', 'aw', 'max'];

/* 1장 「기밀문서」 — 단서 셋(사냥으로 모은다). 기사 처치는 군번줄과 정예 목표에 함께 센다 */
export const SX_CLUES = [
  { id: 'doc', name: '기밀문서 조각', need: 30, map: 'xf_toy', where: '광기의 장난감 공방' },
  { id: 'tag', name: '군번줄', need: 20, map: 'xf_ginger', where: '진저브레드 골목' },
  { id: 'knight', name: '설탕 갑옷 쿠키 기사 처치', need: 10, map: 'xf_ginger', where: '진저브레드 골목 정예', elite: 1 },
];

/* 전용 맵 6곳 — 개인 맵(같은 맵의 다른 사람과 몹을 나누지 않는다). 맵 차례는 뒤에만 — 무희 루트 다음 */
const W = 2000, H = 1300, TOP = 220;
const M = (id, name, o = {}) => ({ id, name, w: W, h: H, top: TOP, spawn: [220, 800], ...o });
export const SX_MAPS = [
  M('sx_gate', '버려진 검문소'),
  M('sx_ops', '지하 작전실', { spawn: [1000, 900] }),
  M('sx_range', '실내 사격장', { spawn: [240, 760] }),
  M('sx_yard', '훈련 야드', { spawn: [300, 760] }),
  M('sx_comms', '통신실 · 탄약 보급고', { spawn: [200, 1000] }),
  M('sx_arena', '폐쇄 훈련장', { spawn: [1000, 1160] }),
];
export const SX_MAP_IDS = SX_MAPS.map((m) => m.id);
export const sxMap = (id) => SX_MAP_IDS.includes(id);
export const sxMapOf = (id) => SX_MAPS.find((m) => m.id === id) || null;
export const SX_TRIAL_MAPS = ['sx_range', 'sx_yard', 'sx_comms', 'sx_arena'];
// 이 깃발이 있어야 그 맵에 들어간다(문을 거치지 않고 들어오면 광장으로)
export const SX_NEED = { sx_gate: 'rep', sx_ops: 'power', sx_range: 'raven', sx_yard: 't1', sx_comms: 't2', sx_arena: 't3' };
export const SX_HOME = { map: 'plaza', at: [700, 470] };   // 돌아가는 자리 — 광장 전직 교관 곁(정한 값)

/* 시험마다 임시로 빌리는 기술(specialist.js kit 차례) — 0 권총 · 1 트리플 팽 · 2 브리치 러시 · 3 집속 수류탄 · 4 블루 랜서
   5 리버스 킬 · 6 크로스 파이어 · 7 섬광 돌파 · 8 레드라인 · 9 킬 존. 합격한 계열은 다음 시험에서도 쓴다 */
export const SX_KIT = {
  sx_range: [0, 1, 4, 8],
  sx_yard: [0, 1, 4, 8, 2, 5, 6],
  sx_comms: [0, 1, 4, 8, 2, 5, 6, 3, 7],
  sx_arena: [0, 1, 2, 3, 4, 5, 6, 7, 8],   // 킬 존(9)은 그레이브 10% 에서 임시로 열린다
};

/* 시험의 피해 — 레벨 · 장비와 관계없이 기술 배율(mul)을 그대로 「시험 피해」로 센다. 체력은 그 단위(정한 값) */
// 3장 정밀 사격 — 소단계 넷
export const SX_RANGE = {
  line: 420,                                                    // 사격선 — 이 x 보다 오른쪽으로 나가면 사격이 무효(정한 값)
  // 과녁은 사격선에서 트리플 팽(700) 안에 둔다(12월 22일 — 옛 자리 1150~1750 은 블루 랜서 800 으로도 열 개 중 여덟이 닿지 않았다)
  zero: [[650, 430], [790, 430], [920, 430], [1050, 430], [720, 640], [850, 640], [980, 640], [650, 860], [850, 860], [1050, 860]],
  move: { n: 15, need: 12, gap: 1.1, life: 3.4, lanes: [420, 600, 780, 960, 1110], x: [560, 1100] },   // 길 왼쪽이 권총(450) 안을 지난다
  weak: { need: 5, spots: [[710, 500], [920, 640], [780, 880], [1025, 460], [640, 720]], show: 3 },
  pierce: { at: [[750, 700], [900, 700], [1050, 700]] },   // 블루 랜서(800) 첫 관통탄 한 발로 셋
};
// 4장 돌격 및 섬멸 — 210초(12월 23일 사용자 요청) · 다섯 차례. hp 는 시험 피해 단위, dmg 는 최대 체력 비율(정한 값)
export const SX_YARD = {
  limit: 210,
  waves: [
    [['assault', 20]],
    [['shield', 8], ['assault', 15]],
    [['sniper', 5], ['assault', 25]],
    [['armored', 5], ['elite', 10]],
    [['captain', 1]],
  ],
  spawnX: [1500, 1900],
};
export const SX_FOES = {   // 0 그림 칸(soldiers 시트) · hp · 걷기 · 사거리 · 공격 간격 · 예고 · 피해
  assault: { pic: 0, name: '돌격병', hp: 4, spd: 95, range: 320, gap: 2.2, warn: 0.5, dmg: 0.025 },
  shield: { pic: 1, name: '방패병', hp: 8, spd: 70, range: 220, gap: 2.4, warn: 0.5, dmg: 0.03, guard: 0.15 },   // 정면 피해 15%만 — 옆 · 뒤에서
  sniper: { pic: 2, name: '저격병', hp: 3, spd: 40, range: 1400, gap: 3.4, warn: 1.3, dmg: 0.1, stay: 1, line: 1 },   // 붉은 조준선 — 사선 밖으로
  armored: { pic: 3, name: '장갑병', hp: 18, spd: 60, range: 170, gap: 2.6, warn: 0.7, dmg: 0.06 },
  elite: { pic: 4, name: '정예병', hp: 8, spd: 120, range: 300, gap: 1.8, warn: 0.45, dmg: 0.035 },
  captain: { pic: 5, name: '중장갑 돌격대장', hp: 160, spd: 70, range: 260, gap: 3.6, warn: 0.9, dmg: 0.08, boss: 1, armor: 0.2, charge: { gap: 7, warn: 1.1, speed: 900, len: 900, open: 3 } },
};
// 5장 전술 침투 — 감시등 · 통신 장치 · 무기 상자 · 폭파 장치 · 탈출
export const SX_COMMS = {
  lights: [{ at: [700, 520], r: 330, spd: 0.6, w: 0.42 }, { at: [1150, 980], r: 330, spd: -0.5, w: 0.42 }, { at: [1550, 620], r: 300, spd: 0.75, w: 0.4 }],
  alarm: { cd: 8, n: 6 },                                     // 발각되면 돌격병 여섯(정한 값) · 8초 동안 다시 울리지 않는다
  radios: [[380, 380], [760, 360], [520, 1060]], radioHp: 10,
  crate: [1500, 1000], bomb: [1500, 330], exit: [110, 1000], escape: 60,
};
// 그레이브 결전 — 체력은 시험 피해 단위. 쪽마다 패턴(예고 · 피해 비율)은 정한 값
export const SX_BOSS = {
  at: [1000, 640], hp: 420, spd: 110, roam: 360,
  p: [0.7, 0.4, 0.1],                                          // 쪽 경계
  pistol: { warn: 0.55, len: 900, w: 46, dmg: 0.06 }, roll: { len: 260 }, spray: { warn: 0.8, len: 620, arc: 0.7, dmg: 0.08 },
  snipe: { warn: 1.3, len: 1600, w: 40, dmg: 0.22 }, pierce: { warn: 0.9, len: 1600, w: 70, dmg: 0.12 }, smoke: { r: 160, t: 3 },
  cluster: { warn: 1.0, n: 6, r: 95, dmg: 0.1 }, front: { warn: 0.8, len: 700, arc: 0.9, dmg: 0.1 }, flash: { warn: 0.9, r: 220, stun: 1.2 },
  gap: [1.9, 1.7, 1.5],
  kz: { radio: 3.2, win: 12, aim: 170, dev: 150 },              // 무전 안내 · 조준 시간 · 공통 조준 지점 허용 반경 · 장치 셋 거리
};

/* 각성 확정 — 연출 길이(건너뛸 수 있다) */
export const SX_AWAKEN = { t: 3.2 };

/* 조사 자리 — { id, map, at, r, name, btn, act, show(깃발, '!이름' 은 없어야) } act.k — door(to) · out · npc · power · crate · bomb */
const DOOR = (id, map, at, name, to, o = {}) => ({ id, map, at, r: 110, name, btn: '들어가기', act: { k: 'door', to }, ...o });
export const SX_SPOTS = [
  { id: 'gate-out', map: 'sx_gate', at: [90, 800], r: 90, name: '광장으로', btn: '나가기', act: { k: 'out' } },
  { id: 'gate-power', map: 'sx_gate', at: [1830, 470], r: 120, name: '끊어진 전력선', btn: '복구한다', act: { k: 'power' }, show: ['!power'] },
  DOOR('gate-hatch', 'sx_gate', [1680, 1060], '지하 통로', 'sx_ops', { show: ['power'] }),
  DOOR('ops-up', 'sx_ops', [110, 670], '검문소로', 'sx_gate'),
  { id: 'ops-raven', map: 'sx_ops', at: [1000, 640], r: 150, name: '생존 교관 레이븐', btn: '말 걸기', act: { k: 'npc' } },
  DOOR('ops-range', 'sx_ops', [1890, 670], '실내 사격장', 'sx_range', { show: ['raven'] }),
  DOOR('ops-yard', 'sx_ops', [420, 1200], '훈련 야드', 'sx_yard', { show: ['t1'] }),
  DOOR('ops-comms', 'sx_ops', [1000, 1220], '통신실', 'sx_comms', { show: ['t2'] }),
  DOOR('ops-arena', 'sx_ops', [1580, 1200], '폐쇄 훈련장', 'sx_arena', { show: ['t3'] }),
  ...['sx_range', 'sx_yard', 'sx_arena'].map((m) => DOOR(`${m}-back`, m, [90, 1180], '작전실로', 'sx_ops')),
  DOOR('sx_comms-back', 'sx_comms', [110, 1180], '작전실로', 'sx_ops', { show: ['!wpn'] }),
  { id: 'comms-crate', map: 'sx_comms', at: SX_COMMS.crate, r: 120, name: '봉쇄된 무기 상자', btn: '회수한다', act: { k: 'crate' }, show: ['!t3'] },
  { id: 'comms-bomb', map: 'sx_comms', at: SX_COMMS.bomb, r: 120, name: '탄약고', btn: '폭파 장치 설치', act: { k: 'bomb' }, show: ['wpn', '!t3'] },
  { id: 'comms-exit', map: 'sx_comms', at: SX_COMMS.exit, r: 100, name: '탈출구', btn: '탈출', act: { k: 'escape' }, show: ['wpn', '!t3'] },
];
export const sxSpotMap = (id) => sxMap(id);

/* 시험 안내(머리 위 칸) */
export const SX_ACTS = {
  sx_range: ['3장 「정밀 사격」', ['영점 확인 — 고정 표적 10개 전부', '이동 사격 — 15개 중 12개 이상', '표적 식별 — 푸른 약점 표적 5개 연속', '관통 사격 — 블루 랜서 첫 관통탄 한 발로 셋']],
  sx_yard: ['4장 「돌격 및 섬멸」', `${SX_YARD.limit}초 안에 다섯 차례의 공격을 막는다`],
  sx_comms: ['5장 「전술 침투와 무기 탈환」', ['감시등을 피해 통신 장치 셋을 부순다', '봉쇄된 무기 상자를 연다', '탄약고에 폭파 장치를 설치한다', '60초 안에 탈출구로']],
  sx_arena: ['최종시험 「배신자 그레이브」', '그레이브를 쓰러뜨린다'],
};

/* 대사 — '이름|말'(이름이 없으면 서술). 기획서 대사는 그대로, 나머지는 정한 문장 */
export const SX_LINES = {
  offer: ['전직 교관|왕국의 특수부대가 사라진 날, 마지막 무전은 세 번 끊겼다. 그런데 어젯밤, 같은 신호가 다시 들어왔어.',
    '전직 교관|흔적은 공방과 골목에 흩어져 있다. 문서 조각과 군번줄을 모아 와라.'],
  report: ['전직 교관|암호가 풀렸다. 북쪽 폐쇄 기지의 좌표다.', '전직 교관|살아 돌아오는 게 임무의 전부다. 가 봐라.'],
  powerOk: ['|끊어진 전선을 다시 이었다. 지하 통로의 잠금등이 초록으로 바뀐다.'],
  raven1: ['레이븐|…총사인가. 무전을 듣고 왔군.', '레이븐|지휘관 그레이브가 부대의 위치를 적에게 넘겼다. 그리고 무기고를 봉쇄했지.',
    '레이븐|남은 건 나 하나다. 그 녀석을 막으려면 저격과 돌격과 전술을 모두 익혀야 해.', '레이븐|사격장부터 간다. 필요한 무기는 내가 빌려주지.'],
  raven: {
    t0: ['레이븐|오른쪽 문이 사격장이다. 정밀 사격부터.'],
    t1: ['레이븐|좋은 눈이다. 훈련 야드에서 돌격을 버텨 봐.'],
    t2: ['레이븐|이제 통신실이다. 감시등에 걸리면 증원이 온다.'],
    t3: ['레이븐|무기는 되찾았다. 폐쇄 훈련장 — 그레이브가 기다린다.'],
    boss: ['레이븐|끝났군. 이제 네가 마지막 특수요원이다.'],
    aw: ['레이븐|섬멸자. 부대의 이름은 네가 이어 간다.'],
  },
  kz: ['레이븐|그레이브의 방어 장치, 세 개가 동시에 연결됐다. 한 번에 끊어. 최종 작전 승인. 킬 존!'],
  bossDown: ['그레이브|…부대는 처음부터 버려질 운명이었다.', '레이븐|아니. 끝까지 남은 한 사람이 있었지.'],
  awaken: ['|쌍권총을 홀스터에 넣고 저격총을 장전한다. 조준선이 스코프 중심으로 모인다.', '|섬멸자'],
  shut: ['|아직 닫혀 있다.'],
  back: '작전실로 돌아왔다',
  noKit: '이 시험에서 쓸 수 없는 기술이다',
};

/* 테스트 서버 「도구」 단계 바로 가기 — 앞 깃발을 채우고 그 자리로 */
export const SX_STAGES = [
  { name: '임무 수락', set: ['acc'], map: SX_HOME.map, at: SX_HOME.at },
  { name: '단서 보고 전', set: ['acc'], map: SX_HOME.map, at: SX_HOME.at, full: 1 },
  { name: '검문소', set: ['acc', 'rep'], map: 'sx_gate', at: [220, 800] },
  { name: '작전실', set: ['acc', 'rep', 'power'], map: 'sx_ops', at: [1000, 900] },
  { name: '정밀 사격', set: ['acc', 'rep', 'power', 'raven'], map: 'sx_range', at: [240, 760] },
  { name: '돌격 섬멸', set: ['acc', 'rep', 'power', 'raven', 't1'], map: 'sx_yard', at: [300, 760] },
  { name: '전술 침투', set: ['acc', 'rep', 'power', 'raven', 't1', 't2'], map: 'sx_comms', at: [200, 1000] },
  { name: '그레이브', set: ['acc', 'rep', 'power', 'raven', 't1', 't2', 'wpn', 't3'], map: 'sx_arena', at: [1000, 1160] },
  { name: '각성 확정 전', set: ['acc', 'rep', 'power', 'raven', 't1', 't2', 'wpn', 't3', 'boss'], map: 'sx_ops', at: [1000, 900] },
];
