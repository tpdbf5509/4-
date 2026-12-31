/* ── 히든 직업 012 · 013 · 014 획득 루트 — 맵 27곳 · 시험 · 대사 · 수치 한 곳(12월 31일) ─────────────
   사용자 기획서 셋(012 「왕이 사라진 체스판」 · 013 「하늘 아래 두 번째 대성」 · 014 「역린을 베는 자」). 문서가 비워 둔 값은 권장안을 따르고, 그것도 없으면 정한 값이다(docs/규칙/히든-획득루트-012-014.md).
   규칙은 rtQuest.js, 체스판 규칙은 rtBoard.js, 그림은 rtQuestArt.js, 창은 RouteQuestPanel.jsx.
   히든 직업이라 업데이트 노트 · 공지 · 패치노트 책에 적지 않는다. 계승 전까지 직업 이름 · 번호를 맵과 대사에 쓰지 않는다.
   시험은 적힌 차례대로 하나씩 푼다. 끝낸 마지막 시험의 id 를 가방(bag.rt)에 저장하므로 id 를 바꾸지 않는다. 사이에 끼우는 것은 괜찮다. */
export const RT_ROUTE = { live: true };
export const RT = {
  cdRate: 2, lv: 1,                     // 빌린 기술의 대기 시간은 2배 빠르게 돈다(무희 루트와 같다) · 직업 레벨 1 로 빌린다
  base: 1000,                           // 시험 중 기준 피해 — 레벨과 장비에 상관없이 같다(rpg.js engineerEngine.base)
  hintFails: 2,                         // 같은 시험을 이만큼 실패하면 단서가 저절로 뜬다(기획서)
  hpMul: { ck: 1, wk: 1, bd: 2.6 },     // 적 체력 배율 — 흑룡의 초당 피해가 다른 둘보다 훨씬 커서 싸움 길이를 맞춘다(정한 값, tools/route-quest.test.mjs 로 잰다)
};
export const CK = 'checkmater', WK = 'wukong', BD = 'blackdragon';
export const RT_SHARD = { rate: 0.05, sure: 30 };   // 정해신침의 파편 — 처치마다 5%, 30번 연속 실패하면 31번째는 확정(기획서 권장안)

const W = 2000, H = 1300, TOP = 220;
const M = (id, name, hint, o = {}) => ({ id, name, hint, w: W, h: H, top: TOP, spawn: [240, 800], next: [1880, 760], ...o });

/* 적 · 과녁 종류 — 몹 줄 25 의 번호(0 은 없음)라 뒤에만 더한다. hp 는 기준 피해의 배수(× RT.base × hpMul), dmg 는 최대 체력의 몫
   atk: slash(len · w) · ring(r) · spot(r, 상대 발밑) — reach 안에 들면 warn 초 예고 뒤 친다 */
export const RT_FOES = {
  pawn: { n: 1, name: '검은 폰', size: 96, rad: 22, spd: 95, hp: 26, dmg: 0.05, reach: 90, gap: 1.6, warn: 0.7, atk: { k: 'slash', len: 130, w: 60 } },
  knight: { n: 2, name: '검은 나이트', size: 124, rad: 26, spd: 150, hp: 60, dmg: 0.08, reach: 170, gap: 2.2, warn: 0.8, atk: { k: 'slash', len: 230, w: 70 } },
  siege: { n: 3, name: '공성대', size: 150, rad: 34, spd: 46, hp: 120, dmg: 0.1, reach: 110, gap: 2.2, warn: 1, atk: { k: 'ring', r: 130 } },
  guard: { n: 4, name: '여왕의 호위병', size: 128, rad: 26, spd: 120, hp: 1e6, dmg: 0.06, reach: 110, gap: 2, warn: 0.8, atk: { k: 'slash', len: 150, w: 70 } },
  exec: { n: 5, name: '선대 집행자', size: 190, rad: 40, spd: 105, hp: 520, boss: 1, dmg: 0.09, gap: 1.7, warn: 0.9, moves: ['slash', 'spots', 'cross', 'ring'] },
  monkey: { n: 6, name: '원숭이 무리', size: 84, rad: 22, spd: 190, hp: 1e6, calm: 1 },
  imp: { n: 7, name: '명계 차사', size: 128, rad: 26, spd: 125, hp: 40, dmg: 0.07, reach: 130, gap: 1.8, warn: 0.7, atk: { k: 'slash', len: 180, w: 60 } },
  crab: { n: 8, name: '용궁 병사', size: 112, rad: 26, spd: 105, hp: 34, dmg: 0.06, reach: 100, gap: 1.7, warn: 0.7, atk: { k: 'slash', len: 140, w: 70 } },
  guardian: { n: 9, name: '해저 봉인 수호자', size: 330, rad: 90, spd: 60, hp: 420, boss: 1, dmg: 0.09, gap: 1.8, warn: 1, moves: ['ring', 'spots', 'dash', 'slash'] },
  soldier: { n: 10, name: '천병', size: 128, rad: 24, spd: 120, hp: 40, dmg: 0.06, reach: 150, gap: 1.8, warn: 0.7, atk: { k: 'slash', len: 200, w: 50 } },
  archer: { n: 11, name: '천병 궁수', size: 128, rad: 24, spd: 80, hp: 28, dmg: 0.06, reach: 460, gap: 2.4, warn: 1, atk: { k: 'spot', r: 80 } },
  general: { n: 12, name: '천궁의 장수', size: 230, rad: 48, spd: 110, hp: 460, boss: 1, dmg: 0.1, gap: 1.6, warn: 0.9, moves: ['slash', 'ring', 'slash', 'dash'] },
  keeper: { n: 13, name: '수문장', size: 230, rad: 50, spd: 150, hp: 1e6, dmg: 0.12, reach: 190, gap: 1.8, warn: 0.8, atk: { k: 'ring', r: 190 } },
  sage: { n: 14, name: '갇혔던 대성', size: 160, rad: 34, spd: 170, hp: 560, boss: 1, dmg: 0.09, gap: 1.35, warn: 0.75, moves: ['slash', 'cross', 'ring', 'dash', 'spots'] },
  clone: { n: 15, name: '대성', size: 160, rad: 34, spd: 0, hp: 1e6, calm: 1 },
  shade: { n: 16, name: '잔영', size: 140, rad: 26, spd: 135, hp: 60, dmg: 0.06, reach: 130, gap: 1.6, warn: 0.65, atk: { k: 'slash', len: 180, w: 60 } },
  sword: { n: 17, name: '이름 없는 검사', size: 165, rad: 32, spd: 120, hp: 300, boss: 1, dmg: 0.08, gap: 1.5, warn: 0.8, moves: ['slash', 'dash', 'slash', 'ring'] },
  dragon: { n: 18, name: '흑룡', size: 240, rad: 110, spd: 175, hp: 700, boss: 1, dmg: 0.1, gap: 2.8, warn: 1, moves: ['dash', 'spots', 'slash', 'ring'],
    // 사람을 바라보며 날아온다(12월 31일 사용자) — keep 만큼 떨어져 맴돌고, 큰 공격 사이에 평타(물기 · 발톱)를 친다. sweep 은 화면을 가로지르는 돌진의 초당 거리
    fly: { keep: 215, sweep: 2900, tap: { gap: 1.25, warn: 0.55, reach: 340, dmg: 0.05, bite: 88, claw: 128 } } },
  self: { n: 19, name: '나의 잔영', size: 160, rad: 32, spd: 160, hp: 900, boss: 1, dmg: 0.08, gap: 1.3, warn: 0.7, moves: ['slash', 'dash', 'cross', 'slash', 'spots'] },
  mark: { n: 20, name: '과녁', size: 96, rad: 28, calm: 1 },
  seal: { n: 21, name: '봉인', size: 110, rad: 30, calm: 1 },
  bell: { n: 22, name: '종', size: 130, rad: 30, calm: 1 },
  rock: { n: 23, name: '봉인 바위', size: 220, rad: 70, calm: 1 },
  gate: { n: 24, name: '성문', size: 200, rad: 60, calm: 1, ally: 1 },
  king: { n: 25, name: '흰 킹', size: 140, rad: 34, calm: 1, ally: 1 },
  scale: { n: 26, name: '비늘', size: 90, rad: 28, calm: 1 },
  imagoe: { n: 27, name: '봉인 기둥', size: 210, rad: 44, calm: 1 },
  captain: { n: 28, name: '검은 룩 대장', size: 150, rad: 34, spd: 70, hp: 90, dmg: 0.09, reach: 120, gap: 2, warn: 0.9, atk: { k: 'ring', r: 140 } },
};
export const RT_FOE_N = Object.fromEntries(Object.entries(RT_FOES).map(([k, f]) => [f.n, k]));

/* 체스판(rtBoard.js 형식). 칸 번호는 위 왼쪽부터 y × w + x. solve 는 시험이 확인하는 가장 짧은 수 */
const sq = (s) => 'abcdefgh'.indexOf(s[0]) + (8 - +s[1]) * 8;
const mv = (a, b, c, d) => (c ? [sq(a), b === '-' ? -1 : sq(b), sq(c), sq(d)] : [sq(a), b === '-' ? -1 : sq(b)]);
export const RT_BOARDS = {
  school: { w: 8, h: 8, mode: 'script', name: '빈 체스판', note: '기보 · 폰 e2 → e4 · 비숍 f1 → c4 · 퀸 d1 → h5 · 퀸 h5 → f7',
    rows: ['rnbqkbnr', 'pppppppp', '........', '........', '........', '........', 'PPPPPPPP', 'RNBQKBNR'],
    line: [mv('e2', 'e4', 'e7', 'e5'), mv('f1', 'c4', 'b8', 'c6'), mv('d1', 'h5', 'g8', 'f6'), mv('h5', 'f7')] },
  hall: { w: 8, h: 8, mode: 'script', name: '마지막 세 수', off: 1, note: '기보 · 룩 a1 → a8 · 비숍 c1 → h6 · 킹 e1 → (빈칸)',
    rows: ['.....rk.', '.....p.p', '......p.', '........', '........', '........', '.....PPP', 'R.B.K...'],
    line: [mv('a1', 'a8', 'f7', 'f6'), mv('c1', 'h6', 'f8', 'a8'), mv('e1', '-')] },
  field: { w: 6, h: 8, mode: 'solo', name: '폰의 전쟁터', note: '붉은 칸은 다음 턴에 공격받는다. 폰 하나를 끝줄까지',
    rows: ['......', '#...#.', '...#..', '..#...', '.##...', '..#...', '......', '.P.P.P'],
    patrol: [{ k: 'b', path: [[0, 2], [1, 2], [2, 2], [1, 2]] }, { k: 'n', path: [[2, 4], [3, 4], [4, 4], [5, 4], [4, 4], [3, 4]] }, { k: 'r', path: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [3, 1], [2, 1], [1, 1]] }] },
  maze: { w: 8, h: 8, mode: 'solo', name: '끊어진 다리', note: '나이트로 세 봉인을 밟는다',
    rows: ['#.##...#', '...#.#..', '....##..', '..###.#.', '##.#....', '.#.#....', '....##..', 'N...#.##'], goals: [[7, 2], [5, 0], [2, 7]] },
  church: { w: 8, h: 8, mode: 'place', name: '성당의 종', place: { k: 'B', n: 2 }, note: '비숍 둘을 빈칸에 놓아 여섯 종에 모두 닿게 한다. 다시 누르면 거둔다',
    rows: ['........', '.##.....', '......#.', '...#....', '.#.#.#.#', '..#....#', '.....#.#', '#.#.....'], goals: [[4, 1], [6, 1], [3, 2], [3, 7], [4, 4], [3, 5]] },
  castle: { w: 7, h: 5, mode: 'solo', take: 1, name: '룩의 길', note: '룩으로 공성대 셋을 모두 친다. 아군은 옆으로 한 칸씩 비킨다',
    rows: ['R.##...', '..#A#.x', '.A.#.x.', '...#.#.', '.#.A..x'] },
  garden: { w: 6, h: 7, mode: 'solo', bait: 1, name: '여왕의 정원', note: '상대는 잡을 수 있으면 반드시 잡는다. 폰을 끝줄까지',
    rows: ['......', '......', 'r....b', '.#...#', '.#....', '.#P...', '#.Q...'] },
  palace: { w: 7, h: 7, mode: 'solo', order: 1, name: '왕의 피신', note: '붉은 칸은 다음 턴에 공격받는다. 킹을 1 · 2 · 3 번 방으로 차례로 옮긴다',
    rows: ['.#..#..', '...#...', '.##....', '.#.....', '.......', '....#..', '...K...'], goals: [[2, 1], [3, 0], [1, 4]],
    patrol: [{ k: 'r', path: [[1, 4], [2, 4], [3, 4], [4, 4], [5, 4], [6, 4], [5, 4], [4, 4], [3, 4], [2, 4]] }, { k: 'n', path: [[2, 4], [3, 4], [4, 4], [3, 4]] }] },
  last: { w: 8, h: 8, mode: 'mate', name: '한 수', note: '한 수로 왕의 도주로를 모두 막는다',
    rows: ['......rk', '......pp', '..Q....N', '........', '....B...', '........', 'PP....PP', 'R.....K.'] },
};
Object.entries(RT_BOARDS).forEach(([id, b]) => { b.id = id; });

const C = [1000, 760];
const ring = (n, r, a0 = -Math.PI / 2, c = C) => Array.from({ length: n }, (_, i) => [Math.round(c[0] + Math.cos(a0 + (i * 2 * Math.PI) / n) * r), Math.round(c[1] + Math.sin(a0 + (i * 2 * Math.PI) / n) * r * 0.78)]);
const wave = (k, n, x0 = 1500, y0 = 460, dy = 150) => Array.from({ length: n }, (_, i) => [k, [x0 + (i % 2) * 90, y0 + i * dy]]);

/* 시험 — k(종류) · goal(할 일, 처음부터 보인다) · hint(없으면 맵의 단서) · sk(이 시험에서 빌리는 기술)
   종류와 값은 rtQuest.js KINDS 머리말 */
const CK_MAPS = [
  M('ck_hall', '버려진 대국장', '흰색 모서리가 오른쪽 아래에 오도록 판을 돌려 보세요.', { trials: [
    { id: 'ck1a', k: 'rot', goal: '부서진 판의 모서리 네 곳을 맞춘다', at: [[680, 540], [1320, 540], [1320, 980], [680, 980]], names: ['왼쪽 위 모서리', '오른쪽 위 모서리', '오른쪽 아래 모서리', '왼쪽 아래 모서리'], init: [1, 3, 2, 1], want: [0, 0, 0, 0], art: 'corner',
      end: ['|네 모서리가 맞물리자 판이 낮게 울린다. 흰 칸이 오른쪽 아래에 놓였다.'] },
    { id: 'ck1b', k: 'board', goal: '기보의 마지막 세 수를 재현한다', at: C, name: '맞춰진 체스판', board: 'hall', hint: '마지막 줄의 도착 칸은 비어 있습니다. 왕은 판 위에 남지 않았어요.',
      end: ['|킹이 판의 가장자리를 넘어 바닥으로 내려선다.', '|잡힌 것이 아니다. 왕은 스스로 판을 떠났다.', '|대리석 바닥에 작은 발자국이 흑백의 경계 쪽으로 이어진다.'] },
  ] }),
  M('ck_border', '흑백의 경계', '두 기록에서 종이 울린 시각을 비교하세요.', { trials: [
    { id: 'ck2a', k: 'collect', goal: '두 진영의 기록 넷을 모은다', items: [
      { at: [520, 520], name: '흰 진영의 경비 일지', lines: ['|「저녁 종이 울리고 등을 켰다. 일곱째 종에 동쪽 문이 열렸다. 명령은 없었다.」'] },
      { at: [560, 1010], name: '흰 진영의 취사 장부', lines: ['|「여섯째 종에 솥을 걸었다. 문은 닫혀 있었다. 싸움은 아홉째 종에 시작됐다.」'] },
      { at: [1440, 520], name: '검은 진영의 척후 보고', lines: ['|「일곱째 종, 서쪽 문을 열었다. 건너편 문도 같은 때 열리는 것을 보았다.」'] },
      { at: [1480, 1010], name: '검은 진영의 전령 명부', lines: ['|「여덟째 종에 전령을 보냈다. 문은 이미 열린 뒤였다.」'] }],
      end: ['|네 기록이 모두 모였다. 경계의 증언대 앞에서 맞춰 볼 수 있을 것 같다.'] },
    { id: 'ck2b', k: 'choice', goal: '증언대에서 두 진영의 기록을 대조한다', at: C, name: '증언대', q: '두 진영의 증언이 겹치는 순간은 언제인가?', opts: ['여섯째 종 — 아직 문은 닫혀 있었다', '일곱째 종 — 양쪽이 같은 때 문을 열었다', '여덟째 종 — 전령이 문을 열게 했다', '아홉째 종 — 싸움이 문을 부쉈다'], ok: 1,
      bad: ['|두 기록 가운데 한쪽이 어긋난다.'], end: ['|일곱째 종. 두 진영은 같은 시각에 문을 열었다.', '|싸우려던 것이 아니라 만나려던 것이다.', '|증언대 아래에서 작은 폰 하나가 굴러 나온다. 손에 쥐자 묵직한 힘이 스며든다.'] },
    { id: 'ck2c', k: 'target', goal: '연습판 — 빌린 폰을 과녁 셋에 떨어뜨린다', sk: ['pawn'], need: 'pawn', foe: 'mark', at: [[1240, 560], [1500, 760], [1240, 960]], hint: '포인터를 과녁 위에 두고 불멸의 진군을 쓰세요.' },
  ] }),
  M('ck_field', '폰의 전쟁터', '마지막 줄에 한 명만 닿아도 됩니다.', { sk: ['pawn'], trials: [
    { id: 'ck3a', k: 'board', goal: '공격받을 칸을 피해 폰 하나를 끝줄로 보낸다', at: [560, 760], name: '전쟁터의 축소판', board: 'field', end: ['|끝줄에 닿은 폰의 어깨 위로 희미한 관이 내려앉는다.', '|그러나 전쟁터에는 아직 검은 병사들이 남아 있다.'] },
    { id: 'ck3b', k: 'fight', goal: '끝줄까지 온 폰을 검은 병사들에게서 지킨다', sk: ['pawn'], waves: [wave('pawn', 4), [...wave('pawn', 3), ['knight', [1650, 760]]], [...wave('pawn', 4, 1450, 430), ['knight', [1650, 560]], ['knight', [1650, 980]]]], hint: '검은 병사를 모은 뒤 불멸의 진군을 가운데에 떨어뜨리세요.' },
    { id: 'ck3c', k: 'choice', goal: '살아남은 폰에게 이름을 묻는다', at: C, name: '살아남은 폰', art: 'pawnW', any: 'nm', q: '“끝까지 걸어왔습니다. 제 이름은…”', opts: ['가온', '다온', '라온'], end: ['폰|제 이름을 물어본 분은 처음입니다.', '폰|이 앞의 미궁은 곧은 길로는 건널 수 없습니다. 기사처럼 걸으세요.'] },
  ] }),
  M('ck_maze', '기사의 미궁', '벽 너머까지 두 칸, 옆으로 한 칸을 세어 보세요.', { sk: ['pawn', 'knight'], trials: [
    { id: 'ck4a', k: 'board', goal: '나이트의 걸음으로 끊어진 다리를 건너 세 봉인을 밟는다', at: [620, 760], name: '미궁의 지도', board: 'maze', end: ['|세 봉인이 차례로 꺼지고 미궁의 벽이 내려앉는다.', '|벽 안쪽에 갇혀 있던 검은 기수들이 고개를 든다.'] },
    { id: 'ck4b', k: 'fight', goal: '풀려난 검은 기수를 사냥한다', sk: ['pawn', 'knight'], waves: [wave('knight', 2, 1500, 600, 300), wave('knight', 3, 1500, 480, 260), [...wave('knight', 3, 1450, 480, 260), ['captain', [1700, 760]]]], hint: '흑기사의 사냥은 겨눈 적 둘레를 ㄱ자로 돕니다. 기수가 모였을 때 쓰세요.' },
  ] }),
  M('ck_church', '침묵의 성당', '두 번째 비숍은 다른 색 칸에 놓으세요.', { sk: ['pawn', 'knight', 'bishop'], trials: [
    { id: 'ck5a', k: 'board', goal: '비숍 둘로 두 색 대각선의 종에 모두 닿는다', at: [560, 760], name: '성당 바닥의 판', board: 'church', end: ['|한 비숍은 흰 칸에, 한 비숍은 검은 칸에. 둘은 끝까지 서로의 길을 밟지 않는다.'] },
    { id: 'ck5b', k: 'target', goal: '이단심판으로 네 종을 모두 울린다', sk: ['bishop'], need: 'bishop', foe: 'bell', at: [[1120, 520], [1420, 520], [1120, 1000], [1420, 1000]], within: 20, hint: '첫 종이 울리고 20초 안에 네 종을 모두 울려야 합니다. 두 종 사이를 겨누면 빛이 함께 스칩니다.',
      end: ['|네 종이 한꺼번에 울린다. 이 성당이 침묵한 것은 종지기가 떠났기 때문이 아니다.', '|아무도 두 색의 종을 함께 울리려 하지 않았기 때문이다.'] },
  ] }),
  M('ck_castle', '무너진 왕성', '공성대보다 먼저 아군의 위치를 살펴보세요.', { sk: ['pawn', 'knight', 'bishop', 'rook'], trials: [
    { id: 'ck6a', k: 'board', goal: '아군을 먼저 옮겨 룩의 길을 연다', at: [420, 760], name: '성벽 위의 작전판', board: 'castle', end: ['|길이 열리자 성벽이 스스로 자리를 바꾼다. 룩은 막히지 않은 직선에서만 싸운다.'] },
    { id: 'ck6b', k: 'defend', goal: '두 성문으로 오는 공성대를 세 차례 막는다', sk: ['pawn', 'knight', 'bishop', 'rook'], core: 'gate', hp: 10, cores: [[560, 520], [560, 1010]],
      rounds: [[['siege', [1750, 520]], ['pawn', [1650, 620]], ['pawn', [1650, 1000]]], [['siege', [1750, 1010]], ['siege', [1800, 520]], ['pawn', [1600, 900]]], [['siege', [1750, 520]], ['siege', [1750, 1010]], ['knight', [1650, 700]], ['knight', [1650, 860]], ['pawn', [1500, 520]]]],
      hint: '공성대는 성문만 노립니다. 왕성붕괴는 멀리서부터 밀고 지나가니 성문 앞에서 길게 겨누세요.' },
  ] }),
  M('ck_garden', '여왕의 정원', '퀸을 지키면 마지막 길이 닫힙니다.', { sk: ['pawn', 'knight', 'bishop', 'rook', 'queen'], trials: [
    { id: 'ck7a', k: 'follow', goal: '여왕의 무도회로 호위병을 정원 밖으로 유인한다', sk: ['queen'], foe: 'guard', by: 'queen', groups: [[1300, 520], [1420, 760], [1300, 1000]], dest: [420, 760], r: 190, keep: 14, hint: '무도회에 휘말린 호위병은 잠시 당신을 따라옵니다. 왼쪽 분수까지 데려가세요.' },
    { id: 'ck7b', k: 'board', goal: '폰의 승격로를 연다', at: [1300, 760], name: '정원의 판', board: 'garden', end: ['|퀸이 쓰러진 자리로 폰이 걸어 나간다.', '|왜 이 판에는 처음부터 희생이 적혀 있었을까.'] },
    { id: 'ck7c', k: 'collect', goal: '정원에 남은 왕의 명령서를 찾는다', items: [
      { at: [820, 480], name: '찢긴 명령서 윗장', lines: ['|「왕의 이름으로 — 퀸을 내어주고 승리하라.」 도장은 왕의 것이지만 글씨가 다르다.'] },
      { at: [1180, 480], name: '찢긴 명령서 아랫장', lines: ['|「왕께서 거부하셨으므로 집행자가 대신 적는다.」'] },
      { at: [1000, 1030], name: '왕의 답장', lines: ['|「나는 누구도 내어주지 않겠다. 그것이 이기는 길이라면 나는 판을 떠나겠다.」'] }] },
    { id: 'ck7d', k: 'choice', goal: '희생을 강요한 사람이 누구인지 밝힌다', at: C, name: '여왕의 석상', q: '퀸을 내어주라고 적은 사람은 누구인가?', opts: ['왕', '여왕', '집행자', '검은 진영의 전령'], ok: 2, bad: ['|명령서의 글씨와 맞지 않는다.'], hint: '명령서 아랫장에 대신 적은 사람이 나옵니다.', end: ['|왕이 아니었다. 왕의 도장을 쥔 집행자가 희생을 적어 넣었다.'] },
  ] }),
  M('ck_palace', '왕이 없는 궁전', '공격 범위가 겹치지 않는 칸을 찾으세요.', { sk: ['pawn', 'knight', 'bishop', 'rook', 'queen', 'king', 'castle'], trials: [
    { id: 'ck8a', k: 'board', goal: '킹을 공격받지 않는 칸으로 세 번 피신시킨다', at: [420, 760], name: '옥좌 앞의 판', board: 'palace', end: ['|세 번째 방의 벽 뒤에서 숨겨진 통로가 드러난다.'] },
    { id: 'ck8b', k: 'cross', goal: '왕좌 교환으로 무너진 회랑을 건넌다', sk: ['king', 'castle'], goalX: 1720, gaps: [[760, 960], [1180, 1400]], pass: 'castle', hits: 3, shots: { gap: 2.6, warn: 1.1, r: 110, dmg: 0.05 }, hint: '건너편 바닥에 룩을 세운 뒤 왕좌 교환을 한 번 더 누르면 자리가 바뀝니다.' },
    { id: 'ck8c', k: 'fight', goal: '통로를 막은 왕실 수비대를 군주의 칙령으로 물린다', sk: ['pawn', 'knight', 'bishop', 'rook', 'queen', 'king', 'castle'], waves: [[['captain', [1400, 620]], ['captain', [1400, 900]]], [['captain', [1450, 760]], ['knight', [1500, 520]], ['knight', [1500, 1000]], ['pawn', [1350, 640]], ['pawn', [1350, 880]]]], hint: '군주의 칙령은 넓은 자리를 통째로 들어 올립니다.' },
    { id: 'ck8d', k: 'collect', goal: '빈 옥좌를 살핀다', items: [{ at: [1000, 520], name: '빈 옥좌', lines: ['|옥좌 뒤에 작은 폰 하나가 놓여 있다. 밑바닥에 글씨가 새겨져 있다.', '|「첫 대국에서 나는 폰이었다. 나를 내어주라는 명령을 나의 왕은 거부했다.」', '|「그래서 나도 거부한다.」', '|사라진 왕은 첫 대국에서 살아남은 폰이었다.'] }] },
  ] }),
  M('ck_last', '최후의 체스판', '체크가 뜨면 서로 다른 기술 두 개를 맞히세요.', { sk: ['pawn', 'knight', 'bishop', 'rook', 'queen', 'king', 'castle'], trials: [
    { id: 'ck9a', k: 'board', goal: '첫째 판 — 한 수로 왕의 도주로를 막는다', at: [420, 760], name: '첫째 판', board: 'last', hint: '왕은 제 병사들에게 둘러싸여 있습니다. 벽을 넘는 기물은 하나뿐이에요.', end: ['|상대의 왕이 천천히 눕는다. 하지만 판은 사라지지 않는다.'] },
    { id: 'ck9b', k: 'defend', goal: '둘째 판 — 흰 킹을 지키며 룩과 비숍의 길을 겹친다', sk: ['rook', 'bishop', 'pawn', 'knight'], core: 'king', hp: 12, cores: [[560, 760]], armor: 'captain',
      rounds: [[['captain', [1500, 760]], ['pawn', [1600, 560]]], [['captain', [1500, 560]], ['captain', [1500, 960]]], [['captain', [1450, 760]], ['captain', [1650, 520]], ['knight', [1650, 1000]], ['pawn', [1500, 960]]]],
      hint: '룩 대장의 갑옷은 체크가 걸린 동안만 벌어집니다. 룩과 비숍을 가까이 남겨 두 길이 겹치게 하세요.' },
    { id: 'ck9c', k: 'boss', goal: '마지막 판 — 선대 집행자와 겨룬다', foe: 'exec', from: [1300, 760], shield: 3, sk: ['pawn', 'knight', 'bishop', 'rook', 'queen', 'king', 'castle', 'mate'], warnTaken: 1, end: ['선대 집행자|…내가 적은 희생을, 끝내 두지 않는구나.', '|집행자의 낫이 바닥에 떨어진다. 기보의 마지막 줄이 비어 있다.'] },
    { id: 'ck9d', k: 'choice', goal: '기보의 마지막 빈칸에 살려 낸 폰의 이름을 적는다', at: C, name: '비어 있는 기보', same: 'nm', q: '왕을 잡은 사람의 이름을 적는 칸이다. 누구의 이름을 적을까?', opts: ['가온', '다온', '라온'], bad: ['|그 이름의 폰은 이 판에 없었다.'], hint: '전쟁터에서 살아남은 폰이 알려 준 이름입니다.', end: ['|이름이 적히자 판 위의 기물이 모두 일어선다. 잡힌 말은 하나도 없다.'] },
  ] }),
];

const WK_MAPS = [
  M('wk_cloud', '구름길', '발판의 문양을 탁본과 맞춰 보세요.', { spawn: [220, 960], next: [1880, 420], trials: [
    { id: 'wk1a', k: 'seq', step: 1, fall: 1, goal: '탁본의 문양 순서대로 구름 발판을 밟는다', r: 62, note: '탁본 · 해 → 산 → 물 → 달 → 봉',
      items: [{ at: [470, 860], sym: '해' }, { at: [470, 640], sym: '달' }, { at: [760, 980], sym: '물' }, { at: [800, 700], sym: '산' }, { at: [1080, 860], sym: '물' }, { at: [1080, 560], sym: '해' }, { at: [1370, 760], sym: '달' }, { at: [1370, 500], sym: '산' }, { at: [1650, 600], sym: '봉' }], order: [0, 3, 4, 6, 8] },
    { id: 'wk1b', k: 'collect', goal: '구름 끝에 매달린 종을 울려 길을 고정한다', items: [{ at: [1650, 460], name: '구름 끝의 종', art: 'bell', lines: ['|종을 치자 발밑 아득한 곳에서 마을의 종이 함께 울린다.', '|흩어지던 구름이 돌처럼 단단해진다. 길이 고정됐다.'] }] },
  ] }),
  M('wk_mount', '화과산', '폭포 소리가 잠시 끊기는 곳을 찾으세요.', { next: [1880, 860], trials: [
    { id: 'wk2a', k: 'follow', goal: '흩어진 원숭이 세 무리를 폭포 앞으로 데려간다', foe: 'monkey', groups: [[560, 480], [980, 1080], [1420, 1040]], dest: [1500, 520], r: 170, hint: '가까이 가면 따라옵니다. 너무 멀어지면 겁을 먹고 멈춰요.' },
    { id: 'wk2b', k: 'seq', goal: '세 무리의 노래를 이어 부른다', note: '첫째 무리 「돌에서 깨어나」 · 둘째 무리 「물을 지나서」 · 셋째 무리 「하늘을 보았네」', hint: '노래는 태어난 곳, 지나온 곳, 닿은 곳의 순서입니다.',
      items: [{ at: [1300, 640], name: '물가의 원숭이', art: 'monkey', sym: '물을 지나서' }, { at: [1500, 640], name: '나무 위 원숭이', art: 'monkey', sym: '하늘을 보았네' }, { at: [1700, 640], name: '바위의 원숭이', art: 'monkey', sym: '돌에서 깨어나' }], order: [2, 0, 1] },
    { id: 'wk2c', k: 'quiet', goal: '폭포 뒤에 숨은 입구를 찾는다', at: [[1240, 400], [1420, 400], [1600, 400], [1780, 400]], name: '폭포 앞', end: ['|물소리가 멎은 틈으로 손을 넣자 차가운 바위 대신 바람이 만져진다.', '원숭이|여기다! 왕이 태어난 굴이다!'] },
  ] }),
  M('wk_cave', '수렴동', '봉의 크기는 쥔 사람의 뜻을 따릅니다.', { sk: ['form'], trials: [
    { id: 'wk3a', k: 'pose', goal: '석상의 자세를 따라 세 봉인을 푼다', sk: ['form'], hold: 2, r: 80, seals: [{ at: [640, 640], form: 0, name: '팔을 길게 뻗은 석상' }, { at: [1040, 980], form: 2, name: '봉을 품에 안은 석상' }, { at: [1440, 640], form: 1, name: '기둥을 어깨에 진 석상' }] },
    { id: 'wk3b', k: 'collect', goal: '돌원숭이의 기억을 들여다본다', items: [{ at: [1000, 480], name: '빛나는 돌 알', art: 'egg', lines: ['|바다 밑에 하늘을 받치던 기둥이 서 있다. 작은 원숭이가 기둥에 손을 얹는다.', '돌원숭이|너무 크다. 조금만 작아져라.', '|기둥이 웃듯이 떨리더니 원숭이의 손에 맞게 줄어든다.', '|기둥의 이름은 정해신침. 바다의 깊이를 재던 쇠다.'] }] },
  ] }),
  M('wk_sea', '동해 용궁', '물이 가장 빠르게 들어오는 문부터 닫으세요.', { sk: ['pole', 'form'], trials: [
    { id: 'wk4a', k: 'seq', goal: '용왕의 부탁 — 수문 세 곳을 순서대로 닫는다', note: '용왕 「물살이 급한 문이 가장 위험하네.」', items: [{ at: [700, 460], name: '서쪽 수문', art: 'sluice', flow: 2 }, { at: [1000, 1060], name: '남쪽 수문', art: 'sluice', flow: 1 }, { at: [1300, 460], name: '동쪽 수문', art: 'sluice', flow: 3 }], order: [2, 0, 1], btn: '닫는다' },
    { id: 'wk4b', k: 'fight', goal: '수문을 열려는 용궁의 반란병을 막는다', sk: ['pole', 'form'], waves: [wave('crab', 3, 1450, 500, 200), wave('crab', 5, 1450, 430), [...wave('crab', 4, 1450, 430, 180), ['imp', [1650, 760]]]], hint: '한 줄로 늘어섰을 때 여의만봉으로 길게 찌르세요.',
      end: ['용왕|수압이 돌아왔네. 그대에게 바다 밑으로 내려갈 자격을 주지.', '용왕|기둥을 지키는 수호자는 말로는 물러서지 않을 걸세.'] },
  ] }),
  M('wk_deep', '해저 봉인전', '파편이 없다면 수호자에게 바로 재도전할 수 있습니다.', { sk: ['pole', 'whirl', 'form'], trials: [
    { id: 'wk5a', k: 'boss', goal: '해저 봉인 수호자에게서 정해신침의 파편을 얻는다', foe: 'guardian', from: [1300, 720], shard: 1, sk: ['pole', 'combo', 'slab', 'whirl', 'form'] },
    { id: 'wk5b', k: 'collect', goal: '파편을 기둥에 끼운다', items: [{ at: [1000, 520], name: '금이 간 기둥', art: 'pillar', lines: ['|파편이 제자리로 들어가자 기둥 전체에 금빛이 돈다.', '|기둥이 손바닥 위로 내려앉는다. 놀랄 만큼 가볍다.'] }] },
    { id: 'wk5c', k: 'target', goal: '장봉 — 움직이는 표적을 맞힌다', sk: ['pole', 'form'], form: 0, foe: 'mark', hits: 3, at: [[1200, 560], [1300, 960]], move: { r: 220, spd: 1.1 }, hint: '장봉일 때만 닿습니다. 형태는 대소여의로 바꿉니다.' },
    { id: 'wk5d', k: 'target', goal: '단봉 — 쉬지 않고 이어 친다', sk: ['form'], form: 2, basic: 1, foe: 'mark', hits: 12, within: 6, at: [[1000, 760]], hint: '단봉으로 첫 타부터 6초 안에 열두 번 맞히세요.' },
    { id: 'wk5e', k: 'target', goal: '거대봉 — 먼 봉인을 깬다', sk: ['form'], form: 1, far: 190, foe: 'seal', hits: 2, at: [[720, 500], [1280, 500], [1000, 1060]], hint: '거대봉은 멀리 닿습니다. 봉인에서 두 걸음 떨어져서 치세요.', end: ['|기둥이 봉이 되었다. 봉이 묻는다. 너는 이 힘으로 무엇을 하려느냐.'] },
  ] }),
  M('wk_under', '명계', '두 장부에 공통으로 남은 발자국을 따라가세요.', { sk: ['pole', 'combo', 'chase', 'form'], trials: [
    { id: 'wk6a', k: 'collect', goal: '명계의 두 장부를 읽는다', items: [
      { at: [620, 520], name: '산 자의 장부', lines: ['|「화과산 — 돌에서 깨어난 이. 발자국은 맨발.」', '|「화과산 — 물에서 태어난 이. 발자국 없음.」'] },
      { at: [1380, 520], name: '죽은 자의 장부', lines: ['|「화과산 — 하늘을 본 이. 발자국은 짚신.」', '|「화과산 — 돌에서 깨어난 이. 발자국은 맨발.」'] }] },
    { id: 'wk6b', k: 'choice', goal: '노래와 장부를 맞춰 진짜 이름을 가려낸다', at: C, name: '명계의 서판', q: '두 장부에 공통으로 남은 이름은?', opts: ['돌에서 깨어난 이 — 맨발', '물에서 태어난 이 — 발자국 없음', '하늘을 본 이 — 짚신'], ok: 0, bad: ['|한쪽 장부에만 있는 이름이다. 누군가 덧써 넣었다.'], end: ['|가짜 이름 둘이 먹처럼 흘러내린다.', '|남은 이름 옆에 내 이름이 적혀 있다. 언제부터?'] },
    { id: 'wk6c', k: 'path', goal: '맨발 발자국을 따라 명계의 갈림길을 지난다', forks: 3, art: ['foot', 'shoe', 'none'] },
    { id: 'wk6d', k: 'collect', goal: '장부에서 자신의 이름을 지운다', items: [{ at: [1000, 620], name: '이름이 적힌 장부', lines: ['|봉 끝에 먹을 찍어 내 이름 위에 긋는다.', '차사|이름을 지웠다! 잡아라!'] }] },
    { id: 'wk6e', k: 'flee', goal: '명계의 추격을 뚫고 동쪽 문까지 달린다', goalX: 1760, spd: 92, start: -200, foes: [['imp', [760, 640]], ['imp', [980, 900]], ['imp', [1240, 640]], ['imp', [1240, 900]], ['imp', [1520, 760]]], block: [[900, 'imp', 2], [1400, 'imp', 5]], hint: '차사를 쓰러뜨려야 다음 문이 열립니다. 뒤에서 오는 어둠보다 빨리 움직이세요.' },
  ] }),
  M('wk_gate', '남천문', '수문장이 문에서 멀어졌을 때 중앙을 돌파하세요.', { sk: ['pole', 'combo', 'chase', 'cloud', 'clone', 'form'], next: [1880, 760], trials: [
    { id: 'wk7a', k: 'cross', goal: '근두운을 타고 포격이 쏟아지는 하늘을 건넌다', sk: ['cloud'], goalX: 1720, gaps: [[620, 960], [1180, 1540]], pass: 'cloud', hits: 3, shots: { gap: 1.3, warn: 0.9, r: 105, dmg: 0.05 }, hint: '구름이 끊긴 곳은 근두운을 타야 지납니다. 끊기기 직전에 올라타세요.' },
    { id: 'wk7b', k: 'lure', goal: '분신으로 양쪽 수문장을 유인하고 가운데 문을 지난다', sk: ['clone', 'cloud'], keepers: [[1420, 520], [1420, 1000]], gate: [1640, 760], near: 330, sec: 14, hint: '신외신법을 수문장 가까이에서 쓰면 분신을 쫓아갑니다. 두 수문장을 모두 떼어 놓은 동안 가운데를 지나세요.', end: ['|문이 열린다. 하늘의 안쪽은 생각보다 조용하다.'] },
  ] }),
  M('wk_heaven', '천궁', '장수가 쓰러지면 뒤쪽 봉인 기둥이 드러납니다.', { sk: ['pole', 'combo', 'slab', 'whirl', 'chase', 'cloud', 'clone', 'form'], trials: [
    { id: 'wk8a', k: 'fight', goal: '천병 세 부대를 돌파한다', waves: [wave('soldier', 5, 1450, 430), [...wave('soldier', 4, 1400, 430, 200), ['archer', [1750, 520]], ['archer', [1750, 1000]]], [...wave('soldier', 5, 1400, 430), ['archer', [1750, 420]], ['archer', [1780, 760]], ['archer', [1750, 1080]]]], hint: '궁수부터 근두운으로 덮치세요.' },
    { id: 'wk8b', k: 'boss', goal: '첫째 장수를 쓰러뜨린다', foe: 'general', from: [1400, 760] },
    { id: 'wk8c', k: 'boss', goal: '둘째 장수를 쓰러뜨린다', foe: 'general', from: [1400, 760], hp: 1.25, fast: 0.82, tone: 1 },
    { id: 'wk8d', k: 'target', goal: '천궁대란으로 봉인 기둥 셋을 무너뜨린다', sk: ['sky', 'form'], need: 'sky', foe: 'imagoe', at: [[1280, 540], [1560, 760], [1280, 980]], hint: '천궁대란은 세 기둥이 모두 닿는 가운데를 겨누세요. 아니면 나눠 쳐도 됩니다.', end: ['|기둥이 무너진 자리로 땅이 내려다보인다.', '|다섯 봉우리 산. 그 아래에서 누군가 이쪽을 올려다보고 있다.'] },
  ] }),
  M('wk_five', '오행산', '분신이 나타나면 발밑 구름이 움직이는 상대를 찾으세요.', { sk: ['pole', 'combo', 'slab', 'whirl', 'chase', 'counter', 'cloud', 'clone', 'form'], trials: [
    { id: 'wk9a', k: 'collect', goal: '산 아래 갇힌 대성을 풀어 준다', warnTaken: 1, items: [{ at: [1000, 560], name: '오행산의 봉인 부적', art: 'talisman', lines: ['|부적을 떼자 산이 한 번 들썩인다.', '대성|오백 년 만의 바람이군. 고맙다.', '대성|그런데 그 봉, 내 것이다. 돌려다오.', '나|이 봉은 제가 바다 밑에서 얻었습니다.', '대성|그래? 그럼 누가 쥘 사람인지 겨뤄 보자.'] }] },
    { id: 'wk9b', k: 'boss', goal: '대성과 봉을 맞댄다', foe: 'sage', from: [1300, 760], hint: '크게 휘두른 뒤가 틈입니다. 질풍회천으로 먼 공격을 돌려주세요.' },
    { id: 'wk9c', k: 'target', goal: '구름을 타고 달아나는 대성을 근두운으로 쫓는다', sk: ['cloud', 'chase'], need: ['cloud', 'chase'], foe: 'clone', name: '달아나는 대성', hits: 4, at: [[1200, 700]], move: { r: 480, spd: 0.62 }, hint: '달려가는 길 앞을 겨누세요. 축지난무로도 따라잡을 수 있습니다.' },
    { id: 'wk9d', k: 'clones', goal: '분신 속에서 본체를 찾아 친다', foe: 'clone', at: ring(6, 330), hits: 3 },
    { id: 'wk9e', k: 'guard', goal: '여섯 팔의 연타를 삼두육비로 받아친다', sk: ['counter'], skill: 'counter', foe: 'sage', from: [1160, 760], n: 4, warn: 1.1, dmg: 0.1, hint: '원이 닫히기 직전에 삼두육비를 누르세요.' },
    { id: 'wk9f', k: 'break', goal: '대성의 일봉멸천이 떨어지기 전에 자세를 무너뜨린다', foe: 'sage', from: [1200, 760], hp: 0.24, sec: 16, dmg: 0.7, hint: '봉이 다 올라가기 전에 큰 기술을 모두 쏟아부으세요.' },
    { id: 'wk9g', k: 'guard', goal: '마지막 한 봉을 받아친다', sk: ['counter'], skill: 'counter', foe: 'sage', from: [1160, 760], n: 1, warn: 1.6, dmg: 0.5, hint: '봉이 땅에 닿기 직전, 원이 다 닫힐 때 삼두육비를 누르세요.' },
    { id: 'wk9h', k: 'target', goal: '빌린 일봉멸천으로 봉인 바위를 깬다', sk: ['ult', 'form'], need: 'ult', foe: 'rock', at: [[1200, 720]], hint: '일봉멸천을 쓰세요. 바위 가까이에서 돌려야 닿습니다.', end: ['|바위가 갈라지고 산의 그림자가 걷힌다.', '대성|하하! 오백 년 동안 못 깬 것을!'] },
    { id: 'wk9i', k: 'choice', goal: '이긴 사람이 정한다 — 봉을 어떻게 할까', at: [1000, 760], name: '대성', art: 'sage', q: '봉이 손안에서 조용히 기다린다.', opts: ['봉을 대성에게 돌려준다', '봉을 계속 쥐고 있는다'], ok: 0, bad: ['대성|이기고도 못 내려놓으면, 봉이 널 쥔 거다. 다시 생각해라.'], hint: '대성이 처음부터 바란 것은 하나였습니다.', end: ['|봉을 건네자 대성이 한참 들여다본다.', '대성|나는 이걸 놓지 못해서 산에 깔렸다. 너는 이기고도 놓는구나.'] },
  ] }),
];

const BD_MAPS = [
  M('bd_town', '잊혀진 검객촌', '문루 안쪽에서 칼자국을 다시 보세요.', { trials: [
    { id: 'bd1a', k: 'collect', goal: '빈집과 우물과 문루에서 일지 세 장을 모은다', items: [
      { at: [560, 520], name: '빈집', lines: ['|상 위에 밥그릇이 둘 놓여 있다. 일지 한 장이 깔려 있다.', '|「비가 검다. 아이들은 안쪽 도장으로 보냈다. 문은 우리가 지킨다.」'] },
      { at: [1040, 1040], name: '마른 우물', lines: ['|두레박 안에 젖은 종이가 들어 있다.', '|「문은 아직 닫혀 있다. 그런데 안쪽에서 칼 소리가 난다.」'] },
      { at: [1560, 560], name: '문루', lines: ['|기둥 틈에 접힌 종이가 꽂혀 있다.', '|「등 뒤에서 베였다. 용이 아니라」 — 글은 여기서 끊겼다.'] }] },
    { id: 'bd1b', k: 'collect', goal: '문루의 칼자국을 살핀다', items: [
      { at: [1440, 560], name: '문루 바깥 기둥', lines: ['|바깥쪽은 멀쩡하다. 비에 씻긴 흔적뿐이다.'] },
      { at: [1690, 560], name: '문루 안쪽 기둥', lines: ['|안쪽 기둥에 깊은 칼자국이 있다. 칼끝은 바깥을 향해 빠져나갔다.'] }] },
    { id: 'bd1c', k: 'choice', goal: '습격이 어디에서 시작됐는지 밝힌다', at: [1000, 760], name: '마을 한가운데의 위령비', q: '칼은 어느 쪽에서 왔는가?', opts: ['마을 밖 — 용이 문을 부쉈다', '마을 안쪽 — 누군가 안에서 베며 나갔다', '하늘 — 비와 함께 내려왔다'], ok: 1, bad: ['|문루의 칼자국과 맞지 않는다.'], end: ['|습격은 마을 안쪽에서 시작됐다.', '|용의 검집은 처음부터 안쪽을 향해 봉인되어 있었다.', '|대숲 쪽에서 검은 비가 번져 온다.'] },
  ] }),
  M('bd_grove', '흑우죽림', '막다른 길에서는 칼자국이 바깥쪽을 향합니다.', { sk: ['draw'], trials: [
    { id: 'bd2a', k: 'path', goal: '칼자국이 난 대나무를 따라 세 갈림길을 지난다', forks: 3, art: ['in', 'out', 'out'] },
    { id: 'bd2b', k: 'fight', goal: '빗속에서 다가오는 잔영을 벤다', sk: ['draw'], waves: [wave('shade', 2, 1450, 600, 300), wave('shade', 4, 1450, 460, 190)], hint: '흑룡발도는 앞으로 나아가며 벱니다. 둘이 겹쳤을 때 쓰세요.', end: ['|마지막 잔영이 흩어지자 빗소리가 사라진다.', '|대숲 끝에 작은 도장이 있다.'] },
  ] }),
  M('bd_dojo', '무명의 도장', '눈속임 동작에는 검집이 울리지 않습니다.', { sk: ['draw'], trials: [
    { id: 'bd3a', k: 'collect', goal: '도장의 주인에게 인사한다', items: [{ at: [1160, 700], name: '이름 없는 검사', art: 'sword', lines: ['이름 없는 검사|검은 비를 맞고도 돌아가지 않았군.', '이름 없는 검사|칼을 배우고 싶다면 먼저 귀를 열어라. 검집이 울린 직후, 그 한순간에 뽑아라.'] }] },
    { id: 'bd3b', k: 'cue', goal: '검집이 울린 직후에 흑룡발도를 세 번 뽑는다', sk: ['draw'], skill: 'draw', foe: 'sword', from: [1160, 760], n: 3, win: 0.75, fake: 0.45 },
    { id: 'bd3c', k: 'collect', goal: '검사가 내민 검집을 받는다', items: [{ at: [1000, 640], name: '검은 검집', art: 'sheath', lines: ['이름 없는 검사|내 이름은 묻지 마라. 이 검집도 주인의 이름을 잊었다.', '|은빛 용 문양이 새겨진 검집. 끝에 작은 용머리가 달려 있다.'] }] },
  ] }),
  M('bd_tomb', '용의 무덤', '검집 끝의 용머리가 향한 방향을 확인하세요.', { sk: ['draw'], trials: [
    { id: 'bd4a', k: 'rot', goal: '석관의 홈 셋을 검집의 문양에 맞춘다', at: [[720, 620], [1000, 540], [1280, 620]], names: ['왼쪽 홈', '가운데 홈', '오른쪽 홈'], init: [0, 2, 3], want: [1, 0, 3], art: 'dragonhead', note: '검집의 용머리 · 왼쪽은 오른쪽을, 가운데는 위를, 오른쪽은 왼쪽을 본다' },
    { id: 'bd4b', k: 'collect', goal: '석관에 꽂힌 검을 뽑는다', items: [{ at: [1000, 760], name: '석관의 검', art: 'katana', lines: ['|검을 뽑는 순간 손등에 붉은 비늘이 돋는다.', '|검은 비가 멎는다. 대신 등 뒤에서 숨소리가 들린다.', '???|네가 나를 쫓던 자냐, 아니면 나를 휘두르던 자냐.'] }] },
    { id: 'bd4c', k: 'fight', goal: '저주에 끌려온 잔영을 물리친다', sk: ['draw'], waves: [wave('shade', 3, 1400, 500, 240), wave('shade', 5, 1400, 440)] },
  ] }),
  M('bd_memory', '흑룡의 기억', '두 기억에서 달라지는 것은 검을 든 손입니다.', { sk: ['draw'], trials: [
    { id: 'bd5a', k: 'collect', goal: '검사의 시점에서 그날을 본다', items: [
      { at: [480, 560], name: '검사의 기억 · 마을', lines: ['|검사가 오른손에 검을 들고 마을 안쪽에 서 있다. 검이 붉게 운다.'] },
      { at: [480, 960], name: '검사의 기억 · 봉인', lines: ['|검사는 달 봉인, 비 봉인, 뿔 봉인을 차례로 벤다. 표정이 없다.'] }] },
    { id: 'bd5b', k: 'collect', goal: '흑룡의 시점에서 그날을 본다', items: [
      { at: [1520, 560], name: '흑룡의 기억 · 마을', lines: ['|용은 하늘에서 마을을 내려다본다. 검사는 왼손에 검을 들고 있다. 그 손은 검사의 손이 아니다.'] },
      { at: [1520, 960], name: '흑룡의 기억 · 봉인', lines: ['|봉인이 끊길 때마다 용의 비늘이 떨어진다. 달, 비, 그리고 뿔.'] }] },
    { id: 'bd5c', k: 'choice', goal: '두 기억에서 달라진 것을 고른다', at: [1000, 1000], name: '갈라진 거울', q: '두 기억에서 서로 다른 것은 무엇인가?', opts: ['비의 색', '검을 든 손', '봉인을 벤 순서', '마을의 모습'], ok: 1, bad: ['|두 기억에서 똑같다.'], end: ['|검은 검사가 휘두른 것이 아니다. 검에 깃든 저주가 검사의 손을 빌렸다.'] },
    { id: 'bd5d', k: 'seq', goal: '끊긴 봉인 세 곳을 벤 순서대로 되살린다', hint: '두 기억이 모두 말한 순서입니다. 달, 비, 뿔.', items: [{ at: [700, 460], name: '뿔 봉인', art: 'sealstone', sym: '뿔' }, { at: [1000, 420], name: '달 봉인', art: 'sealstone', sym: '달' }, { at: [1300, 460], name: '비 봉인', art: 'sealstone', sym: '비' }], order: [1, 2, 0], btn: '되살린다' },
  ] }),
  M('bd_seven', '칠검의 회랑', '검사의 첫 동작이 이번 시험의 조건입니다.', { trials: [
    { id: 'bd6a', k: 'cue', goal: '첫째 검 — 신호에 맞춰 흑룡발도로 벤다', sk: ['draw'], skill: 'draw', foe: 'sword', from: [1160, 760], n: 4, win: 0.6, fake: 0.35, tone: 1, scar: 1 },
    { id: 'bd6b', k: 'dodge', goal: '둘째 검 — 맞지 않고 세 번의 검격을 피한다', sk: [], foe: 'sword', from: [1200, 760], n: 3, moves: ['slash', 'cross', 'dash'], warn: 0.85, tone: 2, scar: 2 },
    { id: 'bd6c', k: 'target', goal: '셋째 검 — 용아관통 한 번으로 늘어선 표적 셋을 꿰뚫는다', sk: ['fang'], need: 'fang', once: 3, foe: 'mark', at: [[980, 760], [1070, 760], [1160, 760]], hits: 1, hint: '세 표적이 한 줄로 겹쳐 보이는 자리에서 찌르세요.', scar: 3 },
    { id: 'bd6d', k: 'guard', goal: '넷째 검 — 역린참으로 검을 받아친다', sk: ['cross'], skill: 'cross', foe: 'sword', from: [1120, 760], n: 3, warn: 1.1, dmg: 0.1, tone: 4, hint: '원이 닫히는 순간 역린참을 누르세요. 0.2초 안에 들어온 칼만 흘립니다.', scar: 4 },
    { id: 'bd6e', k: 'survive', goal: '다섯째 검 — 체력 40%로 30초를 버틴다', sk: ['draw', 'cross', 'fang'], hpCap: 0.4, sec: 30, foes: [['shade', [1350, 560]], ['shade', [1350, 960]]], again: 5, shots: { gap: 2.2, warn: 0.9, r: 105, dmg: 0.08 }, hint: '베는 것보다 피하는 것이 먼저입니다.', scar: 5 },
    { id: 'bd6f', k: 'target', goal: '여섯째 검 — 묵뢰일섬으로 달아나는 표적을 쫓는다', sk: ['thunder'], need: 'thunder', foe: 'mark', hits: 4, at: [[1150, 740]], move: { r: 360, spd: 0.8 }, hint: '표적이 방향을 바꾸는 끝에서 앞질러 겨누세요.', scar: 6 },
    { id: 'bd6g', k: 'combo', goal: '일곱째 검 — 서로 다른 세 기술을 이어 결투에서 이긴다', sk: ['draw', 'cross', 'fang', 'thunder'], foe: 'sword', from: [1300, 760], n: 4, sec: 6, hint: '6초 안에 다른 기술 셋이 모두 닿으면 자세가 무너집니다.', scar: 7, end: ['|일곱 번째 칼자국이 회랑의 벽에 새겨진다.', '이름 없는 검사|우리는 모두 그 검을 쥐었던 사람들이다. 놓지 못한 사람들이지.'] },
  ] }),
  M('bd_abyss', '역린의 심연', '체력이 줄어들 때마다 다른 비늘이 드러납니다.', { sk: ['draw', 'cross', 'fang', 'flurry', 'spin', 'thunder', 'awake'], trials: [
    { id: 'bd7a', k: 'scale', goal: '첫째 구간 — 빛나는 비늘을 베고 잔영을 떨쳐낸다', hpCap: 0.7, at: ring(5, 300), hits: 3, foes: wave('shade', 2, 1400, 600, 300) },
    { id: 'bd7b', k: 'scale', goal: '둘째 구간 — 빛나는 비늘을 베고 잔영을 떨쳐낸다', hpCap: 0.4, at: ring(6, 340), hits: 4, foes: wave('shade', 3, 1400, 480, 260) },
    { id: 'bd7c', k: 'scale', goal: '셋째 구간 — 빛나는 비늘을 베고 잔영을 떨쳐낸다', hpCap: 0.2, at: ring(7, 370), hits: 5, foes: wave('shade', 4, 1400, 450, 200), hint: '체력이 얼마 없습니다. 비늘부터 베면 잔영이 약해집니다.', end: ['|마지막 비늘이 떨어지자 심연이 조용해진다.', '???|나를 두려워하지 않는구나. 그럼 와서 봐라.'] },
  ] }),
  M('bd_court', '흑룡궁', '용의 몸보다 목 아래 사슬을 먼저 보세요.', { sk: ['draw', 'cross', 'fang', 'flurry', 'spin', 'scales', 'thunder', 'coil', 'fall', 'awake'], trials: [
    { id: 'bd8a', k: 'dodge', goal: '완전체 흑룡의 돌진을 네 번 피한다', foe: 'dragon', from: [1000, 600], n: 4, moves: ['charge', 'charge', 'spots', 'charge'], warn: 1.1, sk: ['draw', 'thunder'], hint: '바닥에 드리운 그림자가 용이 지나갈 길입니다. 옆으로 비키세요.' },
    { id: 'bd8b', k: 'guard', goal: '발톱을 세 번 반격한다', sk: ['cross'], skill: 'cross', foe: 'dragon', from: [1000, 600], n: 3, warn: 1.2, dmg: 0.12, hint: '원이 닫히는 순간 역린참을 누르세요.' },
    { id: 'bd8c', k: 'boss', goal: '목 아래 봉인을 벤다', foe: 'dragon', from: [1000, 600], open: 'dodge', hint: '큰 공격을 피한 직후 목 아래 사슬이 드러납니다. 그때 모두 쏟으세요. 물기와 발톱은 피해도 사슬이 드러나지 않습니다.' },
    { id: 'bd8d', k: 'collect', goal: '풀려난 용에게 다가간다', items: [{ at: [1000, 640], name: '사슬이 풀린 흑룡', art: 'drake', lines: ['흑룡|…사슬이 풀렸군. 오래 걸렸다.', '흑룡|마을을 벤 것은 나도, 그 검사도 아니다. 검에 갇힌 분노가 손을 빌렸을 뿐.', '|선대 계승자의 기억이 돌아온다. 그는 마지막 순간 검집을 안쪽으로 돌려 스스로를 봉인했다.', '흑룡|이제 네 차례다. 경계 너머에 네 얼굴을 한 것이 있다.'] }] },
  ] }),
  M('bd_edge', '무아의 경계', '자주 쓰던 공격을 한 번 멈추고 상대가 먼저 뽑게 하세요.', { sk: ['draw', 'cross', 'fang', 'flurry', 'spin', 'scales', 'thunder', 'coil', 'fall', 'twin', 'nine', 'domain', 'heaven', 'awake'], trials: [
    { id: 'bd9a', k: 'boss', goal: '자신과 같은 모습의 잔영을 상대한다', foe: 'self', from: [1300, 760], stance: 1, until: 0.2, warnTaken: 1 },
    { id: 'bd9b', k: 'dodge', goal: '잔영의 역린이 열렸다 — 폭주를 버틴다', foe: 'self', from: [1200, 760], n: 5, moves: ['slash', 'dash', 'cross', 'spots', 'dash'], warn: 0.75, tone: 1, hint: '예고된 칼길에서 옆으로 비키세요. 대시도 통합니다.' },
    { id: 'bd9c', k: 'guard', goal: '마지막 일격을 역린참으로 꺾는다', sk: ['cross'], skill: 'cross', foe: 'self', from: [1120, 760], n: 1, warn: 1.4, dmg: 0.45, tone: 1, hint: '원이 다 닫히는 순간 역린참을 누르세요. 실패하면 예고가 다시 나옵니다.', end: ['|잔영의 칼이 부러진다. 부러진 날에 내 얼굴이 비친다.'] },
    { id: 'bd9d', k: 'collect', goal: '검집에 흑룡도를 거둔다', items: [{ at: [1000, 700], name: '바닥에 놓인 검집', art: 'sheath', lines: ['|검을 천천히 거둔다. 날이 검집 안으로 사라지자 손등의 비늘이 가라앉는다.', '|아주 오랜만에, 아무 소리도 들리지 않는다.'] }] },
  ] }),
];

/* 루트 — town: 에르덴 마을의 시작 단서. need 를 모두 본 사람에게만 보인다. clue 는 저장 비트(루트 clues 의 차례라 뒤에만 더한다)
   npc 가 있으면 원래 주민 · 물건의 말풍선에 단추로 붙는다. gate: 단서를 다 모은 뒤 열리는 입구 */
const VT = 'dawnwood', NPC = { 'dawn-archivist': [1940, 1350], 'dawn-smith': [1940, 1840], 'dawn-scout': [2290, 1520], 'dawn-bell': [1600, 1385], 'dawn-memorial': [1435, 1485] };
const V = (id, npc, name, btn, clue, need, lines) => ({ id, npc, map: VT, at: NPC[npc], r: 110, name, btn, clue, need, lines });
export const RT_ROUTES = {
  ck: { id: 'ck', job: CK, name: '왕이 사라진 체스판', maps: CK_MAPS, clues: ['diary', 'board', 'open'], back: [2850, 1500], town: [
    V('ck-diary', 'dawn-archivist', '기록관 소은', '전쟁 일지를 청한다', 'diary', [], ['나|오래된 전쟁 일지가 있다고 들었어요.', '소은|있어요. 그런데 이상한 책이에요. 이긴 쪽도 진 쪽도 적혀 있지 않아요.', '|일지에는 전투 대신 체스 한 판의 기보가 남아 있다. 마지막 장, 왕을 잡은 사람의 이름 칸은 비어 있다.', '소은|책갈피에 별 모양이 찍혀 있죠? 별빛 학교 아이들이 쓰던 문양이에요.']),
    { id: 'ck-gate', map: VT, at: [2850, 1455], r: 80, name: '학교 앞의 빈 체스판', btn: '기보대로 둔다', clue: 'open', need: ['diary'], board: 'school', art: 'table', lines: ['|상대의 왕이 눕자 체스판의 빈칸이 검게 열린다. 계단이 아래로 이어진다.'] }] },
  wk: { id: 'wk', job: WK, name: '하늘 아래 두 번째 대성', maps: WK_MAPS, clues: ['bell', 'stone', 'shard', 'rub', 'open'], back: [1600, 1470], town: [
    V('wk-bell', 'dawn-bell', '오래된 종탑', '종 속을 들여다본다', 'bell', [], ['|종 안쪽에 낯선 돌 조각이 박혀 있다. 구름과 봉 하나를 겹친 문양이다.', '|쇠를 고쳐도 종이 울리지 않는 까닭이 이것인 듯하다.']),
    V('wk-stone', 'dawn-memorial', '옛길의 기념석', '문양을 살핀다', 'stone', [], ['|이끼 아래로 문양이 이어진다. 해, 산, 물, 달, 그리고 봉.', '|맨 끝에 구름과 봉을 겹친 표시가 있다.']),
    V('wk-smith', 'dawn-smith', '대장장이 도윤', '종 속 돌 조각을 묻는다', 'shard', ['bell', 'stone'], ['나|종 속의 돌 조각을 볼 수 있을까요?', '도윤|마침 빼내려던 참이야. 정이 안 들어가. 돌이 아니라 쐐기 같아.', '도윤|누군가 하늘로 난 길을 막으려고 박아 둔 것처럼 말이지.', '|돌 조각을 건네받았다. 기념석과 같은 문양이 새겨져 있다.']),
    V('wk-rub', 'dawn-archivist', '기록관 소은', '문양의 탁본을 부탁한다', 'rub', ['shard'], ['소은|이상하네요. 종탑을 세운 날의 기록만 비어 있어요.', '|소은이 빈 페이지에 문양을 대고 문지른다. 해, 산, 물, 달, 봉이 차례로 떠오른다.', '소은|이 순서, 길 같지 않아요? 종탑으로 다시 가 보세요.']),
    { ...V('wk-gate', 'dawn-bell', '오래된 종탑', '탁본을 종에 댄다', 'open', ['rub'], ['|탁본의 먹이 연기처럼 일어난다. 종탑 위로 구름 계단이 걸린다.']), gate: 1 }] },
  bd: { id: 'bd', job: BD, name: '역린을 베는 자', maps: BD_MAPS, clues: ['blade', 'scale', 'map', 'open'], back: [2900, 640], town: [
    { id: 'bd-blade', map: VT, at: [2150, 1855], r: 70, name: '불쏘시개 더미의 부러진 칼', btn: '살펴본다', clue: 'blade', need: [], art: 'brokenblade', lines: ['|대장간 뒤에 부러진 칼이 버려져 있다. 날에 검은 비늘 하나가 박혀 있다.'] },
    V('bd-smith', 'dawn-smith', '대장장이 도윤', '검은 비늘을 보여 준다', 'scale', ['blade'], ['도윤|그 칼은 숲에서 떠내려온 거야. 녹이면 불이 꺼지고, 버리면 돌아와 있더군.', '도윤|비늘? …이건 쇠가 아니야. 살아 있던 거야.', '도윤|숲지기 유안에게 가 봐. 칼이 떠내려온 물길을 아는 건 유안뿐이야.']),
    V('bd-scout', 'dawn-scout', '숲지기 유안', '검은 비늘 이야기를 한다', 'map', ['scale'], ['유안|이 자국… 지도에 찍힌 얼룩하고 같네요. 맑은 날에도 젖어 있는 길이에요.', '|유안의 지도 동북쪽에 검은 빗자국이 점점이 찍혀 있다.', '유안|저는 거기서 늘 돌아섰어요. 검객들이 살던 마을이 있었대요. 아무도 이름을 기억하지 못하지만요.']),
    { id: 'bd-gate', map: VT, at: [2980, 620], r: 90, name: '검은 빗자국', btn: '따라간다', clue: 'open', need: ['map'], gate: 1, art: 'rain', lines: ['|비는 오지 않는데 발밑이 젖어 든다. 걸을수록 하늘이 검어진다.'] }] },
};
export const RT_KEYS = ['ck', 'wk', 'bd'];
RT_KEYS.forEach((k) => { const R = RT_ROUTES[k]; R.trials = R.maps.flatMap((m, i) => m.trials.map((t) => Object.assign(t, { map: m.id, act: i, route: k, sk: t.sk || m.sk || [], hint: t.hint || m.hint }))); R.maps.forEach((m, i) => { m.route = k; m.act = i; m.first = R.trials.findIndex((t) => t.map === m.id); m.last = m.first + m.trials.length; }); });
export const RT_MAPS = RT_KEYS.flatMap((k) => RT_ROUTES[k].maps);
const MAP_OF = Object.fromEntries(RT_MAPS.map((m) => [m.id, m]));
export const rtMap = (id) => !!MAP_OF[id];
export const rtMapOf = (id) => MAP_OF[id] || null;
export const RT_VILLAGE = VT;

/* 계승 — 마지막 맵의 시험을 모두 끝내면 나타나는 사람 */
export const RT_HEIRS = {
  ck: { at: [1000, 600], name: '판을 떠난 왕', art: 'kingW', ask: '왕이 떠난 자리에서, 아무도 버리지 않는 수를 두겠습니까?', color: '#e8cf94',
    talk: ['판을 떠난 왕|이름을 적어 주었구나. 그 폰은 나이기도 하다.', '판을 떠난 왕|이기는 수는 많다. 아무도 버리지 않고 이기는 수는 드물지.', '판을 떠난 왕|이 판을 맡을 사람을 오래 기다렸다.'],
    yes: ['판을 떠난 왕|그럼 네가 다음 수를 두어라.', '|검은 기물과 흰 기물이 함께 네 뒤에 선다.'], no: ['판을 떠난 왕|좋은 수는 서두르지 않는다. 판은 그대로 두마.'], taken: ['판을 떠난 왕|이 판에는 이미 다른 사람이 앉아 있구나. 자리가 비면 다시 오너라.'], done: ['판을 떠난 왕|네 차례다.'] },
  wk: { at: [1000, 600], name: '대성', art: 'sage', ask: '이 봉을 받아 하늘 아래 두 번째 대성이 되겠습니까?', color: '#f0c860',
    talk: ['대성|이제 봉이 누구 손에 있어야 하는지 알겠다.', '대성|자, 받아라. 이번에는 내가 주는 거다.'],
    yes: ['대성|무거우냐? 그럼 가벼워지라고 해라. 네 말을 들을 거다.', '|봉이 손안에서 웃듯이 떨린다. 발밑에 구름이 모인다.'], no: ['대성|하하, 급할 것 없다. 오백 년도 기다렸는데.'], taken: ['대성|이런, 봉이 벌써 다른 녀석을 따라갔구나. 돌아오면 부르마.'], done: ['대성|구름은 잘 타고 다니느냐?'] },
  bd: { at: [1000, 560], name: '이름을 되찾은 검사', art: 'sword', ask: '흑룡의 검을 이어받아 역린을 다스리겠습니까?', color: '#d8605a',
    talk: ['이름을 되찾은 검사|검을 뽑은 사람은 많았다. 거둔 사람은 네가 처음이다.', '이름을 되찾은 검사|저주는 끝났다. 남은 것은 검과 용뿐이지.'],
    yes: ['이름을 되찾은 검사|이제 이 검이 너를 휘두르지 못한다. 네가 휘둘러라.', '|검집의 은빛 용이 고개를 돌려 바깥을 본다.'], no: ['이름을 되찾은 검사|검은 기다릴 줄 안다. 마음이 서면 오너라.'], taken: ['이름을 되찾은 검사|검은 지금 다른 이의 허리에 있다. 돌아오는 날 다시 오너라.'], done: ['이름을 되찾은 검사|뽑기 전에 숨을 골라라.'] },
};
export const RT_TEXT = {
  askNote: '받아들이면 이 직업은 게임 전체에서 한 사람만 가질 수 있는 자리가 됩니다. 이미 다른 사람이 가졌다면 받을 수 없습니다.',
  swapNote: (name) => `지금 가진 히든 직업 「${name}」의 자리는 내려놓게 됩니다. 정말 받겠습니까?`,
  yes: '받아들인다', no: '아직 아니다', swapYes: '내려놓고 받는다',
  noAcct: ['|서버 계정이 없는 캐릭터는 받을 수 없다.'], fail: ['|자리를 확인하지 못했다. 통과한 기록은 남아 있다. 잠시 뒤 다시 말을 걸어 보자.'],
  again: ['|길은 이미 열려 있다. 지난번에 멈춘 곳으로 간다.'], done: ['|이곳의 이야기는 이미 끝났다.'],
  taken: '이 끝에 있는 자리는 지금 다른 사람이 가지고 있습니다. 시험을 끝내면 통과 기록은 남습니다.',
  back: '마지막으로 끝낸 시험 다음으로 돌아왔다', why: { order: '기보와 다르다. 직전 수를 되돌렸다', rule: '그 기물은 그렇게 움직이지 않는다', caught: '그 자리는 공격받는다. 직전 수를 되돌렸다', open: '왕이 달아날 길이 남아 있다', limit: '더 놓을 수 없다' },
};

/* 테스트 서버 「도구」 단계 바로 가기 — 앞 시험은 끝낸 것으로 하고 그 맵 처음 자리로 */
export const RT_STAGES = RT_KEYS.flatMap((k) => [{ name: `${k} 시작`, route: k, n: -1 }, ...RT_ROUTES[k].maps.map((m, i) => ({ name: `${k} ${i + 1}. ${m.name}`, route: k, n: m.first })), { name: `${k} 계승`, route: k, n: RT_ROUTES[k].trials.length }])
  .concat([['bd8b', '흑룡의 발톱'], ['bd8c', '흑룡 결전']].map(([id, name]) => ({ name: `bd ${name}`, route: 'bd', n: RT_ROUTES.bd.trials.findIndex((t) => t.id === id) })));   // 용 싸움만 바로
