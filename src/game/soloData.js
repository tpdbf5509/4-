/* 솔로 아레나(1월 1일 사용자 「솔로 아레나 v3 기획서」) — 혼자 인공지능 상대와 짧게 겨루는 경기. 테스트 서버에서만 열린다.
   규칙은 soloArena.js · 그림은 soloArt.js · 창은 SoloArenaPanel.jsx · 도트 그림은 tools/pixel-solo.py 가 이 자리를 읽어 뽑는다.
   수치는 모두 기획서의 제안값에서 시작했다 — 여기만 고치면 된다 */
export const SOLO = {
  w: 1680, h: 1080, top: 200, cx: 840, cy: 600,   // 땅 크기와 한가운데. 그림 한 점 = 땅 3px
  spawn: 510,          // 한가운데에서 좌우로 이만큼 떨어져 선다(양쪽 대칭)
  slots: 16,           // 방 자리 수만큼 경기장을 따로 둔다 — 다른 사람 경기와 섞이지 않는다
  pick: 15,            // 전술을 고르는 시간(초). 지나면 기본형
  count: 3, time: 120, // 카운트다운 · 경기 시간(초)
  respawn: 3, guard: 1, // 쓰러진 뒤 돌아오는 시간 · 돌아온 뒤 보호 시간(공격하면 바로 풀린다)
  hpMul: 1.15,         // 상대 체력 = 내 최대 체력 × 이 값. 결투보다 오래 버티게 해 2분 안에 3~5번 쓰러뜨리는 길이로 맞췄다
  minHit: 0.022,       // 낮은 레벨도 한 대에 내 최대 체력의 이만큼은 넣는다 — 레벨이 낮다고 경기가 늘어지지 않게
  take: 1,             // 상대가 주는 피해에 모두 곱한다(난이도와 무관)
  ccGap: 6, ccMax: 1.2, // 상대가 군중 제어에 걸리는 간격 · 한 번에 가장 긴 시간(초) — 계속 묶어 두지 못하게
  lead: 300,           // 상대 걷는 속도(px/초) 바탕 — 유형마다 곱한다
};
export const SOLO_MODES = [
  { id: 'clash', name: '격돌전', goal: 3, unit: '점', win: '먼저 3점을 얻으면 이깁니다', note: '상대를 쓰러뜨리면 1점입니다.' },
  { id: 'zone', name: '거점 쟁탈전', goal: 50, unit: '점', win: '먼저 50점을 채우면 이깁니다', note: '거점 안에 혼자 있으면 초당 1점입니다. 둘 다 있으면 멈춥니다.' },
  { id: 'hunt', name: '사냥 경쟁전', goal: 12, unit: '점', win: '먼저 12점을 얻으면 이깁니다', note: '일반 1점, 정예 3점입니다. 피해를 더 많이 준 쪽이 얻습니다.' },
];
// 거점 — 반지름 · 옮기는 때(초) · 미리 알리는 시간. 자리는 맵마다 세로 한가운데 줄에 있어 양쪽에서 거리가 같다
export const SOLO_ZONE = { r: 118, moves: [40, 80], warn: 3, per: 1 };
// 사냥 — 물결마다 좌우 짝으로 세운다. hp 는 상대 체력 대비 · gap 은 다 잡힌 뒤 다음 물결까지
export const SOLO_HUNT = { hp: { mob: 0.15, elite: 0.45 }, pt: { mob: 1, elite: 3 }, gap: 3, foeHit: 1.3, type: { mob: 'rabbit', elite: 'boar' } };
export const SOLO_LEVELS = [   // 능력치는 같다. 반응 · 판단 · 기술 다양성 · 공격 간격만 다르다
  { id: 'easy', name: '쉬움', react: 0.6, think: 0.5, gap: 1.5, vary: 0.4, note: '천천히 반응합니다' },
  { id: 'normal', name: '보통', react: 0.32, think: 0.3, gap: 1.12, vary: 0.75, note: '기본 판단과 공격 간격입니다' },
  { id: 'hard', name: '어려움', react: 0.16, think: 0.15, gap: 0.9, vary: 1, note: '빠르게 판단하고 기술을 섞어 씁니다' },
];
/* 인공지능 네 유형 — spd 걷는 속도 배율 · keep 지키려는 거리.
   body 는 characters/rpg/ 의 캐릭터 그림.
   기술: r 닿는 거리 · wind 예고 · rec 쓴 뒤 빈틈 · cd 다시 쓰기까지 · dmg 내 최대 체력 대비 피해 */
export const SOLO_FOES = [
  { id: 'rush', name: '돌격형', body: 'gladiator-m', spd: 0.86, keep: 70, color: '#c97b6b', note: '빠르게 다가와 연속으로 공격합니다.', weak: '크게 공격한 뒤 빈틈이 깁니다',
    hit: { r: 96, wind: 0.36, rec: 0.3, cd: 0.95, dmg: 0.062 },
    charge: { min: 170, r: 470, half: 46, wind: 0.6, spd: 980, rec: 1.1, cd: 6.5, dmg: 0.12 } },
  { id: 'poke', name: '견제형', body: 'archmage-m', spd: 0.78, keep: 330, color: '#8d86c4', note: '거리를 벌리고 탄과 장판을 씁니다.', weak: '가까이 붙거나 장애물 뒤에 서면 약합니다',
    shot: { r: 520, wind: 0.32, rec: 0.2, cd: 1.15, dmg: 0.055, spd: 560, rad: 20 },
    ring: { r: 560, rad: 98, wind: 1.05, rec: 0.35, cd: 6, dmg: 0.13 },
    back: { near: 165, len: 190, t: 0.28, rec: 0.35, cd: 5.5 } },
  { id: 'guard', name: '수호형', body: 'knight-m', spd: 0.74, keep: 80, color: '#7f9c8a', note: '방패로 앞을 막고 반격합니다.', weak: '옆과 뒤에서 치면 방패가 막지 못합니다',
    hit: { r: 104, wind: 0.46, rec: 0.35, cd: 1.25, dmg: 0.07 },
    stance: { near: 240, t: 2.2, cut: 0.7, cos: 0.3, cd: 8, rad: 150, wind: 0.5, rec: 0.9, dmg: 0.12 } },
  { id: 'swift', name: '기동형', body: 'assassin-m', spd: 1.0, keep: 74, color: '#c9a25c', note: '옆으로 돌아 짧게 치고 빠집니다.', weak: '이동 기술 뒤에는 잠깐 움직이지 못합니다',
    hit: { r: 90, wind: 0.24, rec: 0.22, cd: 0.85, dmg: 0.05 },
    dash: { min: 130, r: 400, t: 0.26, wind: 0.32, side: 74, rad: 98, rec: 1.2, cd: 5.5, dmg: 0.1 } },
];
export const SOLO_EXPOSE = 1.25;   // 큰 기술 뒤 빈틈에 받는 피해
// 전술 — 강점과 약점을 한 번에. 인공지능도 같은 수치를 쓴다
export const SOLO_TACTICS = [
  { id: 'base', name: '기본형', note: '변화 없음', spd: 1, deal: 1, take: 1 },
  { id: 'move', name: '기동', note: '이동 속도 +8% · 공격 −5%', spd: 1.08, deal: 0.95, take: 1 },
  { id: 'ward', name: '수호', note: '받는 피해 −8% · 이동 속도 −5%', spd: 0.95, deal: 1, take: 0.92 },
  { id: 'push', name: '공세', note: '주는 피해 +8% · 받는 피해 +8%', spd: 1, deal: 1.08, take: 1.08 },
];
export const SOLO_FOE_TACTIC = [3, 1, 2, 1];   // 유형마다 고르는 전술(돌격 공세 · 견제 기동 · 수호 수호 · 기동 기동)
/* 경기장 세 곳 — 자리는 한가운데 기준, 왼쪽 절반만 적고 좌우로 뒤집는다(x 0 은 한 번만).
   k 그림 칸 · r 막는 반지름 · pit 걷지 못하지만 탄은 지나가는 웅덩이 */
const mirror = (L) => L.flatMap((b) => (b.x === 0 ? [b] : [b, { ...b, x: -b.x }]));
export const SOLO_MAPS = [
  { id: 'ring', name: '원형 투기장', note: '넓은 한가운데와 낮은 엄폐물', oval: [770, 385], zones: [[0, 0], [0, -230], [0, 230]],
    props: mirror([
      { k: 'pillar', x: -330, y: -190, r: 30 }, { k: 'pillar', x: -330, y: 190, r: 30 },
      { k: 'low', x: -226, y: -80, r: 28 }, { k: 'low', x: -170, y: -80, r: 28 }, { k: 'low', x: -226, y: 90, r: 28 }, { k: 'low', x: -170, y: 90, r: 28 },
      { k: 'urn', x: -440, y: -110, r: 24 }, { k: 'urn', x: -440, y: 110, r: 24 } ]),
    hunt: [[-230, 0], [-130, -230], [-130, 230], [-60, -110]] },
  { id: 'ruin', name: '폐허 회랑', note: '좌우 우회로와 짧은 엄폐물', zones: [[0, 0], [0, -280], [0, 280]],
    props: mirror([
      { k: 'wall', x: -300, y: -130, r: 32 }, { k: 'wall', x: -246, y: -130, r: 32 }, { k: 'wall', x: -192, y: -130, r: 32 }, { k: 'broken', x: -138, y: -130, r: 30 },
      { k: 'wall', x: -300, y: 130, r: 32 }, { k: 'wall', x: -246, y: 130, r: 32 }, { k: 'wall', x: -192, y: 130, r: 32 }, { k: 'broken', x: -138, y: 130, r: 30 },
      { k: 'statue', x: -410, y: -84, r: 34 }, { k: 'statue', x: -410, y: 84, r: 34 }, { k: 'broken', x: -560, y: -250, r: 30 }, { k: 'broken', x: -560, y: 250, r: 30 } ]),
    hunt: [[-220, 0], [-220, -270], [-220, 270], [-70, -150]] },
  { id: 'cross', name: '교차 전장', note: '한가운데와 두 측면 통로가 교차', zones: [[0, 0], [0, -285], [0, 285]],
    props: mirror([
      { k: 'pit', x: -330, y: -150, r: 66 }, { k: 'pit', x: -240, y: -150, r: 74 }, { k: 'pit', x: -160, y: -140, r: 58 },
      { k: 'pit', x: -330, y: 150, r: 66 }, { k: 'pit', x: -240, y: 150, r: 74 }, { k: 'pit', x: -160, y: 140, r: 58 },
      { k: 'crystal', x: -440, y: -84, r: 28 }, { k: 'crystal', x: -440, y: 84, r: 28 }, { k: 'lamp', x: -130, y: -290, r: 22 }, { k: 'lamp', x: -130, y: 290, r: 22 } ]),
    hunt: [[-210, 0], [-250, -290], [-250, 290], [-90, -60]] },
];
export const soloMapId = (mi, slot) => `solo-${SOLO_MAPS[mi].id}-${slot}`;
// 게임 땅 좌표로 옮긴 막는 자리
export const soloBlocks = (m) => m.props.map((b) => ({ ...b, x: SOLO.cx + b.x, y: SOLO.cy + b.y }));
