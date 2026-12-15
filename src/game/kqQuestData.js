/* ── 히든 직업 Kitsune 009 획득 루트 「꺼진 청월의 아홉 번째 문」 — 맵 · 조사 자리 · 대사 · 시험 수치 한 곳(12월 12일) ─────────────
   사용자 「최종 기획서 v1.0」 인물 정리 + 프로젝트 notes/키츠네009-획득루트-기획안-v2.md. 규칙은 kqQuest.js, 그림은 kqQuestArt.js, 창은 KqQuestPanel.jsx.
   히든 직업이라 업데이트 노트 · 공지 · 패치노트 책에 적지 않는다. 공개: 12월 15일 실제 게임(KQ_ROUTE.live = true). false 로 되돌리면 테스트 서버(?test, g.test)에서만 열린다.
   "정한 값"은 기획서가 비워 둔 곳을 내가 정한 값이다(모두 이 파일 상수). */

import { VILLAGE_NPCS } from './villageData.js';
import { LUEN_LIBRARY_MAPS } from './wildsData.js';

export const KQ_ROUTE = { live: true };    // 12월 15일 사용자 「실제게임에 적용」(12월 12일엔 테스트 서버에만). false 면 테스트 서버에서만(kqQuest.js kqOn)

/* 깃발 — 저장 값(bag.kq.f)이라 뒤에만 더한다(24개씩 칸을 나눈다) */
export const KQ_FLAGS = [
  'clue_soeun', 'clue_seoha', 'open', 'path', 'bridge_seen', 'bridge', 'thread', 'half1', 'p1', 'p2', 'p3', 'pages',
  'a1', 'a2', 'a3', 'a4', 'a5', 'won', 'half2', 'join', 'later', 'claim',
];

export const KQ_W = 2400, KQ_H = 1600;
const M = (id, name, o) => ({ id, name, w: KQ_W, h: KQ_H, top: 60, ...o });
export const KQ_MAPS = [
  M('kq_path', '꺼진 석등의 숲길', { spawn: [200, 1420] }),
  M('kq_bridge', '여우불 다리', { spawn: [110, 800], walk: [[40, 660, 2360, 940]] }),   // 협곡 — 다리 띠만 걷는다
  M('kq_thread', '붉은 실의 숲', { spawn: [220, 760] }),
  M('kq_pond', '얼어붙은 월지', { spawn: [220, 780], walk: [[40, 600, 2360, 990]] }),   // 얼음 — 길 띠만 걷는다
  M('kq_hall', '아홉 문의 회랑', { spawn: [220, 820] }),
  M('kq_arena', '청월의 제단', { spawn: [1200, 1380], fight: 1 }),
  M('kq_sanctum', '구미의 내실', { w: 1500, h: 1000, top: 40, spawn: [750, 880] }),
];
export const KQ_MAP_IDS = KQ_MAPS.map((m) => m.id);
export const kqMap = (id) => KQ_MAP_IDS.includes(id);
// 이 깃발이 없으면 그 맵은 닫혀 있다(문을 거치지 않고 들어오면 광장으로)
export const KQ_MAP_NEED = { kq_path: 'open', kq_bridge: 'path', kq_thread: 'bridge', kq_pond: 'thread', kq_hall: 'half1', kq_arena: 'pages', kq_sanctum: 'won' };
export const KQ_ARENA = 'kq_arena';

/* 등불고개 숲 「이름 없는 석등」(12월 12일 사용자가 고른 자리 — 동쪽 깊은 숲, 이끼 바위 둘과 굽은 소나무 사이). 등 뒤 = 석등 위쪽(북쪽, 불 반대편) */
export const KQ_FOREST = 'lantern-forest';
export const KQ_STONE = [2830, 1175];
export const KQ_RITE = {
  back: [2830, 1105], backR: 70,   // 등 뒤 자리 — 이 원 안에서 조사해야 「그림자가 없다」
  wait: 10,                       // 기다렸다 다시 조사하기까지(초, 정한 값)
  bows: 2,                        // 밤의 예 두 번(소은의 기록)
};
export const KQ_FOREST_BACK = [2790, 1250];   // 숲길에서 나올 때 서는 자리(석등 앞)

/* ① 숲길 — 불씨가 앞서 날아가며 꺼진 석등을 켠다(그림만). 끝에 닿으면 다리 길이 열린다 */
export const KQ_PATH = {
  way: [[200, 1420], [330, 1290], [625, 1030], [760, 850], [1030, 750], [1310, 620], [1390, 450], [1640, 370], [2000, 280], [2160, 200]],   // 바닥 그림의 흙길(kq_path.webp)
  lamps: [[470, 1240], [860, 960], [1180, 780], [1500, 560], [1800, 420], [2120, 330]],
  lead: 280,     // 불씨가 나보다 이만큼 앞서면 기다린다
  speed: 260,    // 불씨 빠르기(px/초)
  end: [2160, 210], endR: 160,
};

/* ② 여우불 다리 — 판 세 줄 × 열 개. 여우불 바로 아래 판(SAFE[열] 줄)만 그림자가 지지 않는다. 그림자 판을 밟으면 입구로 */
export const KQ_BRIDGE = {
  x0: 210, cw: 198, cols: 10, y0: 672, rh: 84, rows: 3,   // 판 자리(가로 열 · 세로 줄) — 바닥 그림의 다리(kq_bridge.webp)
  safe: [1, 0, 0, 1, 2, 2, 1, 0, 1, 2],                    // 열마다 디딜 수 있는 줄(정한 값)
  back: [110, 800],                                        // 떨어지면 돌아가는 자리
  ghost: [2270, 790],                                      // 청하의 잔영이 서는 자리(처음 들어설 때)
  edge: 22,                                                // 디딜 판의 판정 여유(px) — 이웃 판으로 넘어갈 때 발끝이 그림자 판을 스쳐도 떨어지지 않는다(12월 12일 사용자 「안 닿았는데 뒤로 간다」)
};
export const kqBridgeCell = (x, y) => {
  const B = KQ_BRIDGE, c = Math.floor((x - B.x0) / B.cw), r = Math.floor((y - B.y0) / B.rh);
  return c >= 0 && c < B.cols && r >= 0 && r < B.rows ? [c, r] : null;
};

/* ③ 붉은 실의 숲 — 기둥 다섯. n = 실을 묶은 차례. 묶은 차례 거꾸로(5 → 1) 풀어야 한다(정한 해석 — 청사절명) */
export const KQ_PILLARS = [
  { at: [700, 560], n: 3 }, { at: [1100, 1060], n: 1 }, { at: [1300, 520], n: 5 }, { at: [1700, 1000], n: 2 }, { at: [1900, 600], n: 4 },
];

/* ④ 얼어붙은 월지 — 얼음 칸 여덟 열 × 세 줄. 달그림자 칸(SAFE)만 단단하다. 섬에서 부적 반쪽 */
export const KQ_POND = {
  x0: 520, cw: 160, cols: 7, y0: 600, rh: 130, rows: 3,   // 바닥 그림의 얼음(kq_pond.webp) — 섬 왼쪽까지
  path: [[0, 1], [1, 1], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [4, 2], [5, 2], [5, 1], [6, 1]],   // 비친 달 칸(이어진 길, 정한 값)
  ice: [460, 2400],   // 얼음 가로 범위 — 칸 밖 얼음(섬 제외)도 깨진다
  back: [220, 780], edge: 22,   // 달 칸 판정 여유(px)
  island: [1834, 806], islandR: 180,
};
export const kqPondCell = (x, y) => {
  const P = KQ_POND, c = Math.floor((x - P.x0) / P.cw), r = Math.floor((y - P.y0) / P.rh);
  return c >= 0 && c < P.cols && r >= 0 && r < P.rows ? [c, r] : null;
};

/* ⑤ 아홉 문의 회랑 — 일지 세 쪽 자리 · 아홉째 문 */
export const KQ_HALL = { pages: [[700, 560], [1200, 1060], [1700, 560]], door: [2200, 800], lamps: [[460, 500], [940, 500], [1440, 500], [1940, 500], [460, 1120], [940, 1120], [1440, 1120], [1940, 1120]] };

/* ⑥ 청월의 제단 — 5막 실제 전투(정한 값). 시험 동안 키츠네 기술을 빌린다(직업 레벨 lv — 모든 기술이 열린다).
   base: 레벨 · 장비와 상관없는 기준 피해. hp: 보스 체력(base 의 배수). life: 불씨(맞으면 하나씩, 다 잃으면 그 막부터) */
export const KQ_TRIAL = {
  lv: 100, base: 100, life: 10,
  altar: [1200, 520], bossAt: [1200, 760],
  acts: [
    { name: '여우의 잔영', hp: 70, spd: 150, gap: 2.6, turn: 0.8, rule: 'back' },     // 1막 배후 타격 · 요인 폭발만 들어간다
    { name: '여우의 잔영', hp: 80, spd: 160, gap: 2.4, turn: 0.6, rule: 'counter' },  // 2막 감싸는 자세 — 반명살로 받아치면 6초 동안 깨진다
    { name: '여우의 잔영', hp: 80, spd: 170, gap: 2.3, turn: 0.6, rule: 'gate' },     // 3막 결계 — 구문개방으로만 깨진다
    { name: '아홉 꼬리의 잔영', hp: 120, spd: 190, gap: 2.1, turn: 0.5, rule: 'awaken' },  // 4막 구미현신 중에만
    { name: '잊힌 여우 그림자', hp: 150, spd: 200, gap: 1.9, turn: 0.5, rule: 'ult' },     // 5막 20% 아래에서 청월종언으로 마무리
  ],
  open: 6,          // 2막 — 반명살 성공 뒤 자세가 깨져 있는 시간(초)
  shield: 7,        // 3막 — 결계가 깨졌다가 다시 쳐지기까지(초)
  floor: 0.2,       // 5막 — 청월종언 전에는 이 아래로 내려가지 않는다
  warn: 0.9,        // 공격 예고 시간(초)
  slash: { len: 460, w: 90 },    // 앞으로 베기
  ring: { r: 210 },              // 둘레 터뜨리기
  tails: { len: 520, w: 70, n: 3, spread: 0.7 },   // 4 · 5막 꼬리 쓸기(부채꼴 세 줄)
  keep: 190,        // 나와 이만큼 거리를 두고 돈다
  rad: 46,
};

/* ⑦ 구미의 내실 — 청하 · 가면 자리 */
export const KQ_SANCTUM = { chungha: [750, 430], mask: [750, 520], me: [750, 700] };

/* 조사 자리 — { id, map, at, r, name, btn, act, show(조건 깃발 '!이름' 은 없어야), npc?(원래 주민 — 말 걸기 칸 단추) }
   act.k — ask(소은 · 서하 심화 선택지) · rite(석등) · door(to, back, need) · pillar(i) · half(섬) · page(i) · altar · chungha */
const npcAt = (id) => {   // 원래 주민 자리(다른 루트와 같은 꼴)
  const v = VILLAGE_NPCS.find((n) => n.id === id); if (v) return [v.x, v.y, 'dawnwood'];
  for (const m of LUEN_LIBRARY_MAPS) { const n = (m.npcs || []).find((q) => q.id === id); if (n) return [n.x, n.y, m.id]; }
  return [0, 0, ''];
};
const ON = (id, npc, name, btn, act) => { const [x, y, map] = npcAt(npc); return { id, npc, map, at: [x, y], r: 100, name, btn, act }; };
export const KQ_SPOTS = [
  ON('soeun', 'dawn-archivist', '기록관 소은', '옛 기록의 빈칸을 묻는다', { k: 'ask', set: 'clue_soeun' }),
  ON('seoha', 'luen-librarian', '사서 서하', '숲의 푸른 불빛 괴담을 묻는다', { k: 'ask', set: 'clue_seoha' }),
  { id: 'stone', map: KQ_FOREST, at: KQ_STONE, r: 150, name: '이름 없는 석등', btn: '살펴보기', act: { k: 'rite' } },
  { id: 'stone-way', map: KQ_FOREST, at: [2830, 1035], r: 110, name: '석등 뒤 푸른 길', btn: '들어가기', show: ['open'], act: { k: 'door', to: 'kq_path', back: [200, 1420] } },
  { id: 'path-back', map: 'kq_path', at: [150, 1460], r: 110, name: '숲으로 나가는 길', btn: '나가기', act: { k: 'door', to: KQ_FOREST, back: KQ_FOREST_BACK } },
  { id: 'path-end', map: 'kq_path', at: KQ_PATH.end, r: 130, name: '다리로 가는 길', btn: '들어가기', show: ['path'], act: { k: 'door', to: 'kq_bridge', back: [110, 800] } },
  { id: 'bridge-back', map: 'kq_bridge', at: [60, 720], r: 90, name: '숲길로', btn: '돌아가기', act: { k: 'door', to: 'kq_path', back: [2040, 300] } },
  { id: 'bridge-end', map: 'kq_bridge', at: [2300, 800], r: 110, name: '붉은 실의 숲으로', btn: '들어가기', show: ['bridge'], act: { k: 'door', to: 'kq_thread', back: [220, 760] } },
  { id: 'thread-back', map: 'kq_thread', at: [110, 760], r: 100, name: '다리로', btn: '돌아가기', act: { k: 'door', to: 'kq_bridge', back: [2280, 800] } },
  ...KQ_PILLARS.map((p, i) => ({ id: `pillar-${i}`, map: 'kq_thread', at: p.at, r: 120, name: '실 감긴 기둥', btn: '실을 푼다', show: ['!thread'], act: { k: 'pillar', i } })),
  { id: 'thread-end', map: 'kq_thread', at: [2290, 760], r: 110, name: '얼어붙은 월지로', btn: '들어가기', show: ['thread'], act: { k: 'door', to: 'kq_pond', back: [220, 780] } },
  { id: 'pond-back', map: 'kq_pond', at: [110, 780], r: 100, name: '붉은 실의 숲으로', btn: '돌아가기', act: { k: 'door', to: 'kq_thread', back: [2150, 760] } },
  { id: 'pond-half', map: 'kq_pond', at: [1800, 800], r: 120, name: '얼음 섬의 부적', btn: '집는다', show: ['!half1'], act: { k: 'half' } },
  { id: 'pond-end', map: 'kq_pond', at: [1960, 800], r: 110, name: '아홉 문의 회랑으로', btn: '들어가기', show: ['half1'], act: { k: 'door', to: 'kq_hall', back: [220, 820] } },
  { id: 'hall-back', map: 'kq_hall', at: [110, 820], r: 100, name: '월지로', btn: '돌아가기', act: { k: 'door', to: 'kq_pond', back: [1900, 820] } },
  ...KQ_HALL.pages.map((at, i) => ({ id: `page-${i}`, map: 'kq_hall', at, r: 120, name: `청하의 일지 ${i + 1}쪽`, btn: '읽는다', act: { k: 'page', i } })),
  { id: 'hall-door', map: 'kq_hall', at: KQ_HALL.door, r: 130, name: '아홉 번째 문', btn: '들어가기', act: { k: 'door', to: 'kq_arena', back: [1200, 1380], need: ['pages'] } },
  { id: 'arena-back', map: 'kq_arena', at: [1200, 1500], r: 110, name: '회랑으로', btn: '돌아가기', act: { k: 'door', to: 'kq_hall', back: [2100, 820] } },
  { id: 'altar', map: 'kq_arena', at: KQ_TRIAL.altar, r: 140, name: '청월의 제단', btn: '시험을 받는다', show: ['!won'], act: { k: 'altar' } },
  { id: 'arena-in', map: 'kq_arena', at: [1200, 330], r: 120, name: '구미의 내실', btn: '들어가기', show: ['won'], act: { k: 'door', to: 'kq_sanctum', back: [750, 880] } },
  { id: 'sanctum-back', map: 'kq_sanctum', at: [750, 960], r: 100, name: '제단으로', btn: '돌아가기', act: { k: 'door', to: 'kq_arena', back: [1200, 450] } },
  { id: 'chungha', map: 'kq_sanctum', at: KQ_SANCTUM.chungha, r: 160, name: '청하', btn: '말 걸기', act: { k: 'chungha' } },
];
export const KQ_OUT_MAPS = ['dawnwood', 'luen-library', KQ_FOREST];
export const kqSpotMap = (id) => kqMap(id) || KQ_OUT_MAPS.includes(id);

/* 대사 — '이름|말'(이름이 없으면 서술). 사용자 문서의 대사는 그대로, 나머지는 정한 문장 */
export const KQ_LINES = {
  soeun: ['나|옛 기록에 빈칸이 있던데요. 무엇이 지워진 거죠?', '소은|등불고개 숲 기록이요? 석등이 하나 더 있었다고만 적혀 있어요.',
    '소은|그 석등에는 이름 없는 붉은 실이 감겨 있대요. 누가 감았는지는 비어 있고요.', '소은|기록 끝에 한 줄이 남아 있어요. 「밤의 예를 두 번 갖추면 불씨가 살아난다.」'],
  seoha: ['나|숲에 푸른 불빛이 돈다는 이야기를 들었어요.', '서하|아, 그 괴담이요. 「불을 지키는 여우에겐 그림자가 없다.」',
    '서하|석등 등 뒤에 서면 그림자가 사라진대요. 거기서 잠시 기다렸다가 다시 들여다보라고들 해요.', '서하|무서운 이야기인데 이상하게 슬퍼요. 누가 거기 혼자 남은 것 같아서요.'],
  stone: ['|길에서 조금 벗어난 곳에 낡은 석등이 서 있다. 불은 꺼져 있다.', '|석등 몸에 이름 없는 붉은 실이 감겨 있다.'],
  stoneTaken: ['|붉은 실이 끊겨 있다.', '|불씨는 이미 누군가를 따라간 듯하다.'],
  back: ['|석등 등 뒤에 섰다.', '|발밑을 보니 내 그림자가 보이지 않는다.', '|이 자리에서 잠시 기다려 보자.'],
  waitMore: ['|아직 붉은 실이 팽팽하다. 조금 더 기다린다.'],
  ready: ['|붉은 실이 천천히 풀린다. 석등 안에 작은 푸른 불씨가 깜빡인다.'],
  bow1: ['|두 손을 모으고 고개를 숙였다. 불씨가 흔들린다.'],
  bow2: ['|한 번 더 예를 갖췄다.', '|불씨가 살아나 석등 위로 떠오른다. 석등 뒤 땅에 푸른 길이 열렸다.'],
  leave: ['|불씨가 꺼졌다. 처음부터 다시 해야 할 것 같다.'],
  opened: ['|석등 뒤에 푸른 길이 열려 있다.'],
  pathEnd: ['|불씨가 길 끝에서 멈춘다. 안개 너머로 다리가 보인다.'],
  bridgeGhost: ['청하|…또 누가 불씨를 따라왔구나.', '|다리 끝에 반투명한 여우 가면의 그림자가 서 있다가 사라졌다.'],
  bridgeFall: '그림자가 진 판이 내려앉았다',
  pillarOk: '실이 풀렸다',
  pillarBad: '실이 다시 조여진다 — 처음부터',
  threadDone: ['|마지막 매듭이 풀렸다. 붉은 실이 바람에 흩날려 길 너머로 사라진다.'],
  pillarLook: (n) => [`|매듭에 작은 숫자가 새겨져 있다. ${n}번째로 묶은 실이다.`, '|묶은 차례를 거꾸로 따라 풀어야 할 것 같다.'],
  pondFall: '달그림자가 없는 얼음이 깨졌다',
  half: ['|얼음 섬 가운데 부적 반쪽이 박혀 있다.', '|집어 들자 얼음 아래 비친 달이 천천히 떠오른다.', '|「청월의 부적」 반쪽을 얻었다. 누군가의 기억이 손끝에 닿는다.'],
  pages: [
    ['청하|첫째 쪽. 아홉 번째 불꽃이 깨어났다. 꼬리 끝에서 꺼지지 않는 불이 번진다.', '청하|요력이 내 말을 듣지 않는다. 오늘 밤 석등 셋이 깨졌다.'],
    ['청하|둘째 쪽. 그림자가 나를 닮아 간다. 아니, 내가 그림자를 닮아 간다.', '청하|붉은 실로 묶는다. 한 올 한 올, 다시 풀 수 없게.'],
    ['청하|셋째 쪽. 그림자를 아홉 번째 문에 가뒀다. 부적은 반으로 갈라 하나는 기억에, 하나는 그림자에 남긴다.', '|그 아래 이름을 적는 칸이 있다. 이름은 지워져 있다.', '|회랑 끝 아홉째 문의 붉은 실이 풀렸다.'],
  ],
  pageNeed: ['|앞 쪽부터 읽어야 이어지는 글 같다.'],
  doorShut: ['|아홉째 문이 붉은 실로 묶여 있다. 일지를 먼저 읽어 보자.'],
  altar: ['|제단 위 금 간 돌판에 글이 새겨져 있다. 「아홉 번째를 잇고자 하는 자, 그림자의 시험을 받으라.」',
    '|시험 동안 여우의 기술을 빌려 쓴다. 레벨과 장비는 시험에 영향을 주지 않는다. 맞으면 불씨를 잃는다.'],
  altarTaken: ['|제단의 불이 꺼져 있다. 아홉 번째 자리는 이미 누군가 이었다.'],
  acts: [
    '1막 — 여우의 잔영. 앞에서 친 공격은 막힌다. 등 뒤를 노리거나 요인을 터뜨려라.',
    '2막 — 여우의 잔영이 몸을 감싼다. 크게 베는 순간 반명살로 받아쳐라.',
    '3막 — 잔영이 결계를 친다. 구문개방으로 결계를 열어라.',
    '4막 — 「내 이름은 청하가 아니다. 주인이 버린 아홉 번째 그림자다.」 구미현신 중에만 닿는다.',
    '5막 — 잊힌 여우 그림자. 쓰러뜨리지 못한다. 힘이 다했을 때 청월종언으로 끝내라.',
  ],
  actClear: (i) => `${i + 1}막 통과`,
  blocked: { back: '앞에서는 막힌다', counter: '감싸는 자세 — 받아쳐라', gate: '결계 — 구문개방', awaken: '닿지 않는다 — 구미현신', ult: '청월종언으로 끝내라' },
  lose: '불씨를 모두 잃었다 — 이 막을 다시 시작한다',
  won: ['|그림자가 푸른 빛으로 흩어진다.', '|발밑에 「청월의 부적」 나머지 반쪽이 떨어져 있다.', '|제단 뒤 내실로 가는 문이 열렸다.'],
  chungha: ['|금 간 여우 가면을 든 여자가 앉아 있다. 몸이 투명하게 바래 간다.', '|아홉 꼬리의 불빛이 숨을 쉬듯 느리게 일렁인다.',
    '청하|…발소리가 들렸어. 그림자를 이기고 왔구나.', '청하|부적 두 쪽을 가져왔니?'],
  chunghaNeed: ['청하|부적은 둘로 갈라 두었다. 하나는 기억에, 하나는 그림자에.'],
  // 결합 — 대사마다 맵에서 부적이 움직인다(KQ_CUE)
  join: ['|품에서 부적 두 쪽을 꺼냈다. 손끝이 차갑게 떨린다.', '|두 쪽이 손을 떠나 천천히 떠오른다. 갈라진 자리를 찾아 서로를 향한다.',
    '|두 쪽이 맞물린다. 푸른 달빛이 방 안으로 번진다.', '|부적이 청하의 가면으로 날아가 금 간 자리를 메운다.',
    '청하|…이름이 돌아왔다.', '청하|나는 청하. 아홉 번째 수호자였다.',
    '청하|아홉 번째 불꽃이 깨어났을 때 나는 그 불이 두려웠다. 그래서 살기와 그림자를 붉은 실로 묶고 이름까지 함께 지웠다.',
    '청하|그 아이는 버려진 게 아니었어. 내가 감당하지 못한 나였을 뿐이야.', '청하|이제 나는 곧 흩어진다. 아홉 번째 불꽃을 이어 줄 이가 필요하다.'],
  joinAgain: ['청하|아홉 번째 불꽃을 이어 줄 이가 필요하다.'],
  ask: '아홉 번째 주인의 자리를 잇겠니?',
  yes: '잇는다', no: '아직은 아니다',
  laterLine: ['청하|기다리마. 불씨는 오래 버틴다.'],
  // 계승 — 꼬리 불빛이 하나씩 떨어져 나와 내 둘레를 돌고 등 뒤로 감긴다(KQ_CUE)
  claim: ['|청하가 천천히 일어나 손을 내민다.', '청하|두려워하지 마라. 이 불은 너를 태우지 않는다.',
    '|청하의 꼬리 끝에서 푸른 불빛이 하나씩 떨어져 나온다.', '|아홉 불빛이 내 둘레를 천천히 돈다. 하나, 둘… 아홉.',
    '|불빛이 등 뒤로 모여 감긴다. 꼬리 하나가 돋는다.', '청하|…고맙다. 이제 내 이름을 기억해 줄 이가 있구나.',
    '|청하의 모습이 달빛 속으로 옅어진다.', '청하|키츠네. 아홉 번째 문을 부탁한다.', '|가면만 제자리에 남았다.'],
  done: ['|내실은 조용하다. 가면만 제자리에 놓여 있다.'],
  noAcct: '|서버 계정이 없는 캐릭터는 이 자리를 이을 수 없다.',
  fail: '|자리를 확인하지 못했다. 잠시 뒤 다시 말을 걸어 보자.',
};

/* 대사 → 맵 연출 단계(KqQuestPanel 이 지금 줄을 알려 주고 kqQuestArt.js 가 그린다 — 내 화면만) */
export const KQ_CUE = {
  [KQ_LINES.join[0]]: 'hold', [KQ_LINES.join[1]]: 'rise', [KQ_LINES.join[2]]: 'meet', [KQ_LINES.join[3]]: 'mask',
  [KQ_LINES.claim[0]]: 'hand', [KQ_LINES.claim[2]]: 'drop', [KQ_LINES.claim[3]]: 'orbit', [KQ_LINES.claim[4]]: 'tail',
  [KQ_LINES.claim[6]]: 'fade', [KQ_LINES.claim[8]]: 'gone',
};

/* 테스트 서버 「도구」 단계 바로 가기 */
const ST = (...f) => f;
const P0 = ST('clue_soeun', 'clue_seoha', 'open');
export const KQ_STAGES = [
  { name: '1 · 석등 의식', set: [], map: KQ_FOREST, at: [2760, 1260] },
  { name: '2 · 숲길', set: P0, map: 'kq_path', at: [200, 1420] },
  { name: '3 · 여우불 다리', set: [...P0, 'path'], map: 'kq_bridge', at: [110, 800] },
  { name: '4 · 붉은 실의 숲', set: [...P0, 'path', 'bridge_seen', 'bridge'], map: 'kq_thread', at: [220, 760] },
  { name: '5 · 얼어붙은 월지', set: [...P0, 'path', 'bridge_seen', 'bridge', 'thread'], map: 'kq_pond', at: [220, 780] },
  { name: '6 · 아홉 문의 회랑', set: [...P0, 'path', 'bridge_seen', 'bridge', 'thread', 'half1'], map: 'kq_hall', at: [220, 820] },
  { name: '7 · 청월의 제단', set: [...P0, 'path', 'bridge_seen', 'bridge', 'thread', 'half1', 'p1', 'p2', 'p3', 'pages'], map: 'kq_arena', at: [1200, 1300] },
  { name: '8 · 구미의 내실', set: [...P0, 'path', 'bridge_seen', 'bridge', 'thread', 'half1', 'p1', 'p2', 'p3', 'pages', 'a1', 'a2', 'a3', 'a4', 'a5', 'won', 'half2'], map: 'kq_sanctum', at: [750, 880] },
];
