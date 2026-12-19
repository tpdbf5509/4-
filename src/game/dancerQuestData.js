/* ── 히든 직업 010 · 011 획득 루트 「시들지 않는 무대, 두 갈래의 계절」 — 맵 · 조사 자리 · 대사 · 시험 수치 한 곳(12월 19일) ─────────────
   사용자 「히든 직업 010 · 011 획득 루트 상세 기획안 v1」. 규칙은 dancerQuest.js, 그림은 dancerQuestArt.js, 창은 DancerQuestPanel.jsx.
   히든 직업이라 업데이트 노트 · 공지 · 패치노트 책에 적지 않는다. 계약 직전까지 직업 이름 · 번호를 맵 · 대사에 쓰지 않는다.
   공개: 12월 19일 실제 게임(DQ_ROUTE.live · DANCER.live = true). false 로 되돌리면 테스트 서버(?test, g.test)에서만 열린다.
   "정한 값"은 기획안이 비워 둔 곳을 내가 정한 값이다(모두 이 파일 상수). 좌표는 맵 좌표, 세로 거리는 SQ(0.78)로 줄여 센다. */

export const DQ_ROUTE = { live: true };    // 12월 19일 사용자 「이제 실제 게임에 적용해줘」(그 전엔 테스트 서버에만). false 면 테스트 서버에서만(dancerQuest.js dqOn)
export const FD = 'flameDancer', FR = 'frostDancer';
const SQ = 0.78;

/* 깃발 — 저장 값(bag.dq.f)이라 뒤에만 더한다(24개씩 칸을 나눈다) */
export const DQ_FLAGS = [
  'fd_c1', 'fd_c2', 'fd_open', 'fd_a1', 'fd_a2', 'fd_a3', 'fd_a4', 'fd_a5', 'fd_lit', 'fd_later', 'fd_claim',
  'fr_c1', 'fr_c2', 'fr_open', 'fr_a1', 'fr_a2', 'fr_a3', 'fr_a4', 'fr_a5', 'fr_lit', 'fr_later', 'fr_claim',
];

/* 체험 중 대기 시간 — 2배 빠르게 돈다(정한 값). 2 초 성장 · 12 송이 · 10 초 유지 같은 규칙은 그대로라 퍼즐 창이 너무 좁아지지 않게 */
export const DQ = { cdRate: 2, lv: 1 };

/* 전용 맵 12곳 — 모두 싸울 수 있는 맵(빌린 기술이 켜진다). act 1~6, job 이 무희 */
const W = 2000, H = 1300, TOP = 220;
const M = (id, job, act, name, o = {}) => ({ id, job, act, name, w: W, h: H, top: TOP, spawn: [200, 800], ...o });
export const DQ_MAPS = [
  M('fd_entry', FD, 1, '잿빛 입장 회랑'),
  M('fd_gallery', FD, 2, '열두 송이의 회랑'),
  M('fd_court', FD, 3, '겹쳐 핀 중정'),
  M('fd_bridge', FD, 4, '끊어진 잿빛 다리', { spawn: [180, 760], walk: [[100, 600, 1900, 900]] }),   // 다리 띠만 걷는다
  M('fd_stage', FD, 5, '잿빛 무대', { spawn: [1000, 1180] }),
  M('fd_hearth', FD, 6, '꺼진 화로의 무대', { spawn: [1000, 1150] }),
  M('fr_veranda', FR, 1, '서리 마루'),
  M('fr_garden', FR, 2, '백매 정원', { spawn: [1000, 1150] }),
  M('fr_mirror', FR, 3, '서리거울 회랑', { spawn: [400, 800] }),
  M('fr_well', FR, 4, '얼어붙은 우물', { spawn: [1000, 1180] }),
  M('fr_moon', FR, 5, '설야의 달무대', { spawn: [1000, 1180] }),
  M('fr_sanctum', FR, 6, '깨진 얼음 거울', { spawn: [1000, 1150] }),
];
export const DQ_MAP_IDS = DQ_MAPS.map((m) => m.id);
export const dqMap = (id) => DQ_MAP_IDS.includes(id);
export const dqMapOf = (id) => DQ_MAPS.find((m) => m.id === id) || null;
export const dqJobOf = (id) => (dqMapOf(id) || {}).job || '';
const PRE = { [FD]: 'fd_', [FR]: 'fr_' };
export const dqMapAt = (job, act) => DQ_MAPS.find((m) => m.job === job && m.act === act);
// 이 깃발이 없으면 그 맵은 닫혀 있다(문을 거치지 않고 들어오면 광장으로)
export const dqNeed = (id) => { const m = dqMapOf(id); return m ? (m.act === 1 ? `${PRE[m.job]}open` : `${PRE[m.job]}a${m.act - 1}`) : ''; };
export const dqPre = (job) => PRE[job];

/* ── 기존 월드 — 진입 자리 · 단서 ── */
// 010 「꺼지지 않은 잿더미」 — 루엔 돌모루 대장간 옆 꺼져 가는 화로(웨폰마스터의 에르덴 대장간 옛 화로와 다른 곳)
export const FD_GATE = { map: 'luen', at: [2445, 1200], r: 90, still: 3, stoke: 3, ring: 70, swings: 3, swingT: 3, back: [2445, 1290] };   // 12월 19일 — 대장간 장작더미 오른쪽 구석으로 옮기고 좁힘(사용자 「너무 대놓고」)
// 011 「얼어붙은 물거울」 — 서리봉 산길 옆 얼어붙은 물웅덩이(별이슬 연못 · 루엔 서리 무늬 창과 다른 곳)
export const FR_GATE = { map: 'frost-peak', at: [2050, 1320], r: 130, still: 5, cancel: 1, back: [2000, 1400] };

/* ── 010 막마다 수치 ── */
// 1막 — 화반 셋(잿빛 허수아비가 서 있다). 그 자리 만개한 꽃을 한 번에 태운다
export const FD1 = { pans: [[800, 700], [1100, 700], [1400, 700]], near: 70 };
// 2막 — 성화대 셋(가운데 발판 C 의 가운데 · 좌우) + 봉인 여섯(C 위아래 · 발판 D 의 상하좌우). 발판에 서서 피안화를 쓰면 딱 맞는다
const ARM = 65, ARMY = Math.round(65 * SQ);
const C2 = [700, 760], D2 = [1300, 760];
export const FD2 = {
  plates: [C2, D2],
  altars: [C2, [C2[0] + ARM, C2[1]], [C2[0] - ARM, C2[1]]],
  seals: [[C2[0], C2[1] - ARMY], [C2[0], C2[1] + ARMY], [D2[0] + ARM, D2[1]], [D2[0] - ARM, D2[1]], [D2[0], D2[1] - ARMY], [D2[0], D2[1] + ARMY]],
  near: 32,
};
// 3막 — 잿빛 인형 셋(두 무리). 한 번의 만화소각으로 셋 모두에 만개한 꽃 need 번 이상 · 무리마다 limit 초
export const FD3 = {
  waves: [[[700, 560], [1300, 560], [1000, 960]], [[650, 900], [1350, 900], [1000, 480]]],
  need: 2, limit: 60,   // 꽃은 10초면 진다 — 셋 모두 3송이는 시간 안에 거의 못 맞춰 2(정한 값)
};
// 4막 — 다리 세 구간. 붉은 파동이 구간을 쓸고 지나간다(맞으면 hits 번에 구간 처음으로). 구간 끝 등불 셋을 한 번의 염화봉황으로 꿰뚫는다
export const FD4 = {
  segs: [[180, 720], [760, 1300], [1340, 1880]], y: [600, 900],
  lamps: (k) => [[[460, 750], [560, 750], [660, 750]], [[1040, 750], [1140, 750], [1240, 750]], [[1620, 750], [1720, 750], [1820, 750]]][k],
  wave: { gap: 3.2, speed: 420, w: 36 }, hits: 3, burn: 3,
};
// 5막 — 잿빛 무희의 허상. 체력 대신 화염 결계 3겹. 공격 예고 · 피해(최대 체력 비율)
export const FD5 = { boss: [1000, 700], roam: 260, spd: 90, gap: 2.6, warn: 1.0, ring: 190, slash: { len: 520, w: 90 }, dmg: 0.08, burnHits: 4, fanHits: 12 };
// 6막 — 꺼진 원형 화로. 둘레 r 안에 만개한 꽃 need 송이 이상을 한 번에 태우면 불이 붙는다
export const FD6 = { hearth: [1000, 700], r: 320, need: 10, npc: [1000, 520] };

/* ── 011 막마다 수치 ── */
// 1막 — 얼음 문 셋(수정을 친다). tier: 이 온도 단계 이상에서 친 평타만 · hits: 그만큼 · 쉼터: 36.5℃ 로 2초 쉬기
export const FR1 = { doors: [{ at: [600, 760], tier: 1, hits: 1 }, { at: [1100, 760], tier: 2, hits: 3 }, { at: [1550, 760], tier: 3, hits: 1 }], rest: [1830, 760], restR: 150 };
// 2막 — 가운데 발판 둘레로 목각 인형 넷이 좁혀 온다(멈추는 거리 stop). 설화봉인 한 번에 넷 · 먼 수정은 −200℃ 이하 빙화백참(12월 19일 011 개편)
export const FR2 = { plate: [1000, 760], from: 520, stop: [168, 172, 176, 210], spd: 120, seal: [1520, 760], waveTier: 5, bloomTier: 4 };
// 3막 — 화경전생 반격 세 번. 발판에 서면 시작 · 앞(동쪽) 검객 · 3차는 등 뒤(서쪽)에서 함께 벤다(화경전생은 방향을 가리지 않는다)
export const FR3 = { plate: [1000, 800], plateR: 70, front: [1240, 800], back: [760, 800], warn: 1.4, rest: 2, dmg: 0.06, allTier: 5 };
// 4막 — 우물 둘레를 도는 봉인핵 셋. 설화봉인으로 외갑 · open 초 동안 −200℃~−250℃ 빙화백참 다시 누르기로 파쇄. 바닥 균열이 터진다
export const FR4 = { well: [1000, 720], orbit: 270, turn: 0.35, open: 4, tiers: [5, 6], crack: { gap: 2.6, warn: 1.0, r: 95, dmg: 0.1 } };
// 5막 — 설야의 검영. 체력 대신 절대 파쇄 3회. 화경전생으로 받아치거나 백화유영 순간이동으로 흘리면 균열 창 · 그 사이 절대영도 일섬설야
export const FR5 = { boss: [1000, 680], roam: 240, spd: 80, gap: 2.4, warn: 1.1, slash: { len: 540, w: 100 }, ring: 200, dmg: 0.08, crack: 6, need: 3, tier: 7 };
// 6막 — 깨진 얼음 거울. 36.5℃ 로 숨을 고르고 거울 앞에서 한 번만 벤다
export const FR6 = { mirror: [1000, 640], r: 240, npc: [1230, 660] };

/* 막 안내(머리 위 칸) — 직업 이름 · 번호 없이 */
export const DQ_ACTS = {
  fd_entry: ['1막 「꺼지지 않는 씨앗」', '허수아비를 세 번 쳐 화반에 꽃을 피운다. 2초를 기다려 만개한 뒤 R 로 한 번에 태운다'],
  fd_gallery: ['2막 「열두 송이의 회랑」', '성화대 셋과 봉인 여섯에 꽃을 피워 한 번에 태운다. 꽃은 열두 송이까지 — 넘치면 먼저 핀 꽃이 진다'],
  fd_court: ['3막 「겹쳐 핀 불꽃」', '한 번의 소각으로 세 인형을 함께 깨뜨린다. 한 인형에는 가까운 꽃 넷까지만 닿는다'],
  fd_bridge: ['4막 「낙화와 비상」', '붉은 파동은 낙화유수로 흘려 넘는다. 구간 끝 등불 셋을 염화봉황 한 번으로 꿰뚫고 마지막에 R'],
  fd_stage: ['5막 「화신강림」', '허상의 화염 결계 셋을 깬다 — 만개한 꽃 소각 · 화신 중 화무십이연 · 불기둥까지 닿는 소각'],
  fd_hearth: ['6막', '꺼진 화로 둘레에 꽃을 가득 피워 한 번에 태운다'],
  fr_veranda: ['1막 「체온의 문턱」', '얼음 문마다 요구하는 온도로 수정을 벤다. 마지막엔 따뜻한 마루에서 36.5℃ 로 숨을 고른다'],
  fr_garden: ['2막 「백매의 보폭」', '설화봉인으로 넷을 한 번에 · 먼 수정은 −200℃ 이하 빙화백참으로'],
  fr_mirror: ['3막 「서리거울의 회랑」', '발판에 서서 검기를 화경전생으로 받아친다. 받아친 뒤에는 다시 발판으로'],
  fr_well: ['4막 「서늘한 처형」', '설화봉인으로 핵의 외갑을 깨고 4초 안에 −200℃~−250℃ 빙화백참 꽃잎을 박아 다시 눌러 파쇄한다'],
  fr_moon: ['5막 「절대영도의 일섬」', '화경전생으로 받아치거나 백화유영 · 설화교체로 흘려 균열을 연다. 그 사이 −273.15℃ 일섬설야 — 세 번. 끝나면 바로 36.5℃'],
  fr_sanctum: ['6막', '36.5℃ 로 숨을 고르고 깨진 거울 앞에서 한 번만 벤다'],
};
// 막마다 빌려 쓰는 기술(순서대로 하나씩 늘어난다). 체온은 011 내내 고를 수 있다
export const DQ_SKILLS = {
  fd_entry: ['flBurn'], fd_gallery: ['flBurn', 'flSeed'], fd_court: ['flBurn', 'flSeed', 'flButterfly', 'flCrescent', 'flWhirl'],
  fd_bridge: ['flBurn', 'flSeed', 'flButterfly', 'flCrescent', 'flWhirl', 'flStep', 'flPhoenix'],
  fr_veranda: [], fr_garden: ['frPetal', 'frBlink', 'frSeal'], fr_mirror: ['frPetal', 'frBlink', 'frSeal', 'frRebirth'],
  fr_well: ['frPetal', 'frBlink', 'frSeal', 'frRebirth', 'frMirrors', 'frMoonfall', 'frSwap'],
};
DQ_SKILLS.fd_stage = DQ_SKILLS.fd_hearth = [...DQ_SKILLS.fd_bridge, 'flAvatar', 'flWeapon'];
DQ_SKILLS.fr_moon = DQ_SKILLS.fr_sanctum = [...DQ_SKILLS.fr_well, 'frRecall', 'frUlt', 'frWeapon'];

/* 조사 자리 — { id, map, at, r, name, btn, act, show(깃발, '!이름' 은 없어야), npc?(원래 주민 — 말 걸기 칸 단추) }
   act.k — ask(단서) · read(문헌) · gate(진입 의식) · door(to 막 맵 | 'out') · npc(계약) */
const LUEN_NPC = { 'luen-smith-npc': [2300, 1290], 'luen-herb-npc': [1235, 1700] };
const ON = (id, npc, map, name, btn, act) => ({ id, npc, map, at: LUEN_NPC[npc], r: 100, name, btn, act });
const OUT = (job) => ({ k: 'door', to: 'out', job });
const NEXT = (job, act) => ({ k: 'door', to: dqMapAt(job, act).id, job });
export const DQ_SPOTS = [
  ON('fd-smith', 'luen-smith-npc', 'luen', '대장장이 단우', '화로 이야기를 묻는다', { k: 'ask', set: 'fd_c1' }),
  { id: 'fd-flyer', map: 'erden-library-2', at: [2150, 1360], r: 110, name: '구석의 낡은 전단', btn: '읽는다', act: { k: 'read', set: 'fd_c2' } },
  { id: 'fd-gate', map: FD_GATE.map, at: FD_GATE.at, r: FD_GATE.r, name: '식은 화로 자리', btn: '재를 들여다본다', act: { k: 'gate', job: FD } },
  ON('fr-herb', 'luen-herb-npc', 'luen', '약초사 은솔', '서리봉 찬바람을 묻는다', { k: 'ask', set: 'fr_c1' }),
  { id: 'fr-diary', map: 'erden-library', at: [2160, 1340], r: 110, name: '구석의 낡은 수련 일지', btn: '읽는다', act: { k: 'read', set: 'fr_c2' } },
  { id: 'fr-gate', map: FR_GATE.map, at: FR_GATE.at, r: FR_GATE.r, name: '얼어붙은 물웅덩이', btn: '들여다본다', act: { k: 'gate', job: FR } },
  ...DQ_MAPS.map((m) => ({ id: `${m.id}-out`, map: m.id, at: [90, m.spawn[1]], r: 90, name: '돌아가는 길', btn: '나가기', act: OUT(m.job) })),
  ...DQ_MAPS.filter((m) => m.act < 6).map((m) => ({ id: `${m.id}-next`, map: m.id, at: [1900, 760], r: 110, name: '다음 무대로', btn: '들어가기',
    show: [`${PRE[m.job]}a${m.act}`], act: NEXT(m.job, m.act + 1) })),
  { id: 'fd-npc', map: 'fd_hearth', at: FD6.npc, r: 150, name: '잿빛 무희', btn: '말 걸기', act: { k: 'npc', job: FD } },
  { id: 'fr-npc', map: 'fr_sanctum', at: FR6.npc, r: 150, name: '백매의 무희', btn: '말 걸기', act: { k: 'npc', job: FR } },
];
// 5막 무대는 위쪽이 넓어 다음 문을 위에 둔다
for (const s of DQ_SPOTS) if (s.id === 'fd_stage-next' || s.id === 'fr_moon-next') s.at = [1000, 300];
for (const s of DQ_SPOTS) if (s.id === 'fd_stage-out' || s.id === 'fr_moon-out' || s.id === 'fd_hearth-out' || s.id === 'fr_sanctum-out' || s.id === 'fr_garden-out' || s.id === 'fr_well-out') s.at = [1000, 1260];
export const DQ_OUT_MAPS = ['luen', 'erden-library', 'erden-library-2', 'frost-peak'];
export const dqSpotMap = (id) => dqMap(id) || DQ_OUT_MAPS.includes(id);

/* 대사 — '이름|말'(이름이 없으면 서술). 기획안 대사는 그대로, 나머지는 정한 문장 */
export const DQ_LINES = {
  'fd-smith': ['나|대장간 옆 화로는 늘 꺼져 있네요.', '단우|아, 그 화로요? 제 할아버지 때부터 저 모양이에요.',
    '단우|밤마다 붉은 꽃잎이 바닥에 흩날려요. 성급히 밟으면 시들어 버리고, 가만히 기다려야 피어나더군요.'],
  'fd-flyer': ['|빛바랜 공연 전단이 책장 틈에 끼어 있다. 제목 자리는 불에 그을려 읽을 수 없다.',
    '|「열두 송이가 다 피었을 때, 마지막 박수에 맞춰 한 번에 불을 붙이라.」', '|「넘치면 먼저 핀 꽃부터 재가 된다.」'],
  'fr-herb': ['나|서리봉 쪽 바람이 유난히 차던데요.', '은솔|서리풀 캐러 가면 저도 손이 곱아요.',
    '은솔|찬바람 앞에서 몸을 떨면 길이 닫힙니다. 숨을 죽이고 버틸수록 날이 서요. 할머니가 늘 하시던 말이에요.'],
  'fr-diary': ['|가죽 끈이 삭은 수련 일지가 책장 맨 아래 칸에 눕혀져 있다.',
    '|「차갑게 내려갈수록 칼은 매서워지나, 체온은 대가로 남지 않는다.」', '|「가장 시린 끝에서 단 한 번만 베어라.」'],
  fdLook: ['|장작더미 옆 바닥에 옛 화로 자리가 있다. 재가 소복이 쌓였고 불씨는 거의 꺼져 있다.'],
  fdStill: ['|화로 앞에 가만히 서 있자 재 속에서 붉은 불씨 하나가 깜빡인다.'],
  fdStoke: (n) => [`|재를 헤치고 불씨를 지폈다. (${n}/${FD_GATE.stoke})`],
  fdRing: ['|발밑에 붉은 원이 잠깐 번진다. 부채를 펴듯 그 자리에서 세 번 휘두르면 될 것 같다.'],
  fdOpen: ['|붉은 꽃잎이 화로 위로 피어오른다. 눈앞이 어두워진다.'],
  frLook: ['|물웅덩이가 거울처럼 얼어 있다. 백매화 꽃잎 한 장이 흔들리지 않고 얼음 위에 놓여 있다.'],
  frStill: ['|숨을 죽이고 버티자 시야 가장자리에 얇은 서리가 번진다.', '|단 한 번, 베어야 할 것 같다.'],
  frOpen: ['|얼음이 하얗게 갈라진다. 눈앞이 새하얘진다.'],
  frCancel: '두 번 베었다 — 서리가 녹는다',
  again: ['|길은 이미 열려 있다. 지난번에 멈춘 무대로 간다.'],
  done: ['|이곳의 무대는 이미 끝났다.'],
  shut: ['|아직 닫혀 있다.'],
  // 6막
  fdNpcCold: ['잿빛 무희|…화로가 차갑군요. 둘레에 꽃을 가득 피워 한 번에 태워 보세요.'],
  frNpcCold: ['백매의 무희|거울은 아직 깨져 있습니다. 숨을 고르고, 한 번만 베어 주세요.'],
  frWarm: '먼저 몸을 녹이세요.',
  fdLit: ['|화로가 붉게 타오른다. 접힌 부채가 천천히 펼쳐진다.', '잿빛 무희|시들지 않는 꽃을 피우는 법을 끝까지 배웠군요.',
    '잿빛 무희|이 화로의 불은 원래 한 사람의 춤이었습니다. 이제 그 춤을 맡길 사람을 찾고 있어요.'],
  frLit: ['|깨진 거울이 백매화로 메워진다. 흰 칼집이 조용히 울린다.', '백매의 무희|가장 시린 끝에서 흔들리지 않았군요.',
    '백매의 무희|이 서리는 한 사람의 검이었습니다. 이제 그 검을 맡길 사람을 찾고 있어요.'],
  fdAsk: '이 불씨와 계약을 맺겠습니까?', frAsk: '이 서리와 계약을 맺겠습니까?',
  askNote: '계약하면 이 직업은 게임 전체에서 한 사람만 가질 수 있는 자리가 됩니다. 이미 다른 사람이 계약했다면 받을 수 없습니다.',
  swapNote: (name) => `지금 가진 히든 직업 「${name}」의 자리는 내려놓게 됩니다. 정말 계약하겠습니까?`,
  yes: '계약한다', no: '계약하지 않는다', swapYes: '내려놓고 계약한다',
  fdYes: ['잿빛 무희|시들지 않을 줄 알았던 재가 다시 피어났군요. 이 홍연을 받으세요.', '|쌍부채가 손에 감긴다. 붉은 꽃잎이 발밑에서 피어난다.'],
  frYes: ['백매의 무희|시린 끝에서 흔들리지 않는 숨을 보았군요. 월백을 맡기겠습니다.', '|흰 칼집이 손에 들린다. 숨결에 서리가 맺힌다.'],
  fdTaken: ['잿빛 무희|이 불씨는 이미 다른 무희의 손에 들려 있습니다. 다음에 다시 재가 식을 때까지 기다려 주세요.'],
  frTaken: ['백매의 무희|월백은 이미 다른 그림자를 비추고 있습니다. 그 검이 내려놓일 때까지 기다려 주세요.'],
  fdNo: ['잿빛 무희|불씨는 재가 되지 않고 기다릴 겁니다.'],
  frNo: ['백매의 무희|거울은 그대로 두겠습니다. 마음이 정해지면 다시 오세요.'],
  fdDone: ['잿빛 무희|이 화로는 이제 당신의 춤으로 탑니다.'], frDone: ['백매의 무희|월백은 당신의 숨을 기억합니다.'],
  noAcct: ['|서버 계정이 없는 캐릭터는 계약할 수 없다.'],
  fail: ['|자리를 확인하지 못했다. 잠시 뒤 다시 말을 걸어 보자.'],
  back: '체크포인트로 돌아왔다',
  clear: (n) => `${n}막 통과`,
};

/* 테스트 서버 「도구」 단계 바로 가기 — 앞 막 깃발을 채우고 그 막 처음 자리로 */
const fdSet = (n) => ['fd_c1', 'fd_c2', 'fd_open', ...Array.from({ length: n }, (_, i) => `fd_a${i + 1}`)];
const frSet = (n) => ['fr_c1', 'fr_c2', 'fr_open', ...Array.from({ length: n }, (_, i) => `fr_a${i + 1}`)];
export const DQ_STAGES = [
  { name: '불씨 진입', set: [], map: FD_GATE.map, at: FD_GATE.back },
  ...DQ_MAPS.filter((m) => m.job === FD).map((m) => ({ name: `불씨 ${m.act}막`, set: fdSet(m.act - 1), map: m.id, at: m.spawn })),
  { name: '서리 진입', set: [], map: FR_GATE.map, at: FR_GATE.back },
  ...DQ_MAPS.filter((m) => m.job === FR).map((m) => ({ name: `서리 ${m.act}막`, set: frSet(m.act - 1), map: m.id, at: m.spawn })),
];
