/* 솔로 아레나(1월 2일 사용자 「솔로 아레나 통합 개편안 v4」) — 혼자 인공지능 상대와 짧게 겨루는 경기. 테스트 서버에서만 열린다.
   규칙은 soloArena.js · 상대 판단은 soloFoe.js · 수호전은 soloGuard.js · 그림은 soloArt.js · 창은 SoloArenaPanel.jsx · 도트 그림은 tools/pixel-solo.py 가 이 자리를 읽어 뽑는다.
   수치는 개편안의 초기 권장값에서 시작했다 — 여기만 고치면 된다 */
export const SOLO = {
  w: 1680, h: 1080, top: 200, cx: 840, cy: 600,   // 땅 크기와 한가운데. 그림 한 점 = 땅 3px
  spawn: 510,          // 한가운데에서 좌우로 이만큼 떨어져 선다(양쪽 대칭)
  slots: 16,           // 방 자리 수만큼 경기장을 따로 둔다 — 다른 사람 경기와 섞이지 않는다
  intro: 3,            // 상대 소개 시간(초). 수호전은 여기에 카운트다운을 더한 6초가 준비 시간이다
  count: 3, time: 120, // 카운트다운 · 경기 시간(초)
  respawn: 3, guard: 1, // 쓰러진 뒤 돌아오는 시간 · 돌아온 뒤 보호 시간(공격하면 바로 풀린다)
  hpMul: 1.4,          // 상대 체력 = 내 최대 체력 × 이 값(1월 2일 1.15 → 1.4, 「상대가 약하다」). 난이도로 바꾸지 않는다
  minHit: 0.022,       // 낮은 레벨도 한 대에 내 최대 체력의 이만큼은 넣는다 — 레벨이 낮다고 경기가 늘어지지 않게
  take: 0.74,          // 상대가 주는 피해에 모두 곱한다(난이도와 무관). 내 방어 · 보호막은 그 뒤에 그대로 듣는다
  hitCap: 0.34, actCap: 0.6, // 한 대 · 기술 한 번(궁극기 전체)이 줄 수 있는 가장 큰 피해(내 최대 체력 대비) — 가득 찬 체력을 한 번에 지우지 못하게
  ccGap: 6, ccMax: 1.2, // 상대가 군중 제어에 걸리는 간격 · 한 번에 가장 긴 시간(초) — 계속 묶어 두지 못하게
  lead: 300,           // 상대 걷는 속도(px/초) 바탕 — 유형마다 곱한다
  again: 0.15,         // 직전과 똑같은 상대 · 전장 조합이 또 나올 수 있는 몫
};
export const SOLO_MODES = [
  { id: 'clash', name: '격돌전', goal: 3, time: 120, min: '약 2분', win: '먼저 3점을 얻으면 이깁니다', note: '상대를 쓰러뜨리면 1점입니다.' },
  { id: 'zone', name: '거점 쟁탈전', goal: 50, time: 120, min: '약 2분', win: '먼저 50점을 채우면 이깁니다', note: '거점 안에 혼자 있으면 초당 1점입니다. 둘 다 있으면 멈춥니다.' },
  { id: 'hunt', name: '사냥 경쟁전', goal: 12, time: 120, min: '약 2분', win: '먼저 12점을 얻으면 이깁니다', note: '일반 1점, 정예 3점입니다. 피해를 더 많이 준 쪽이 얻습니다.' },
  { id: 'guard', name: '최후의 수호전', goal: 3, time: 150, min: '약 2분 반', win: '150초 뒤 3기 이상 남으면 이깁니다', note: '해골 수호병 4기를 지킵니다. 2기가 쓰러지거나 내가 쓰러지면 집니다.' },
];
// 거점 — 반지름 · 옮기는 때(초) · 미리 알리는 시간. 자리는 맵마다 세로 한가운데 줄에 있어 양쪽에서 거리가 같다
export const SOLO_ZONE = { r: 118, moves: [40, 80], warn: 3, per: 1 };
/* 사냥 — 물결마다 좌우 짝으로 세운다. hp 는 상대 체력 대비 · gap 은 다 잡힌 뒤 다음 물결까지.
   ring 교전 구역 반지름 — 나와 상대는 이 안에서만 서로 피해를 준다. 정예는 그 한가운데에 나온다
   slam 정예의 내려치기 — 둘레의 나와 상대를 함께 친다(내 최대 체력 대비) */
export const SOLO_HUNT = { hp: { mob: 0.115, elite: 0.36 }, pt: { mob: 1, elite: 3 }, gap: 2.5, foeHit: 1.15, ring: 235, type: { mob: 'rabbit', elite: 'boar' },
  slam: { near: 165, r: 150, wind: 0.95, cd: 4.2, dmg: 0.1 } };
/* 난이도 — 체력 · 피해는 같다. react 보는 늦음 · think 생각 간격 · gap 공격 간격 · mix 기술을 섞는 몫 · combo 이어 치기 · dodge 큰 공격에 대응하는 몫 ·
   lead 움직이는 쪽을 내다보는 몫 · flank 옆으로 도는 몫 · ult 경기당 궁극기 횟수(한 목숨에 한 번) · foes 수호전 적 수 배율 · ally 수호병이 받는 피해 배율 */
export const SOLO_LEVELS = [
  { id: 'easy', name: '입문', react: 0.7, think: 0.5, gap: 2.4, mix: 0.45, combo: 0.08, dodge: 0.1, lead: 0.15, flank: 0.1, ult: 1, foes: 0.45, ally: 0.5, note: '느리게 반응하고 기술을 따로 씁니다' },
  { id: 'normal', name: '일반', react: 0.32, think: 0.26, gap: 1.3, mix: 0.8, combo: 0.5, dodge: 0.4, lead: 0.5, flank: 0.35, ult: 2, foes: 1, ally: 1, note: '상황에 맞춰 기술을 이어 씁니다' },
  { id: 'hard', name: '상급', react: 0.17, think: 0.14, gap: 0.86, mix: 1, combo: 0.85, dodge: 0.68, lead: 0.8, flank: 0.7, ult: 3, foes: 1.45, ally: 1.1, note: '옆으로 돌고 피하며 기술을 길게 잇습니다' },
];
/* 직업형 상대 넷 — 평타 + 기술 다섯 + 궁극기 하나. 이름은 가칭.
   spd 걷는 속도 배율 · keep 지키려는 거리 · body characters/rpg/ 의 캐릭터 그림 · zone 거점에서 쓰기 좋은 기술
   기술: cd 다시 쓰기까지 · min/max 쓰는 거리 · use 쓰는 때(near 붙음 · far 떨어짐 · react 큰 공격을 봤을 때 · low 체력이 낮을 때) · next 이어 쓰는 기술 · rec 끝난 뒤 쉼 · open 쉬는 동안 빈틈
   steps 는 차례로 한다(soloFoe.js STEP). w 예고(초) · d 피해(내 최대 체력 대비) · r 닿는 거리 · rad 반지름. 모든 피해에는 예고가 있다 */
export const SOLO_FOES = [
  { id: 'glad', name: '검투사', who: '라울', body: 'gladiator-m', spd: 0.92, keep: 68, color: '#cf7f6c', note: '쉬지 않고 붙어 연속으로 벱니다.', weak: '지면 강타와 폭풍 연격 뒤에 빈틈이 깁니다',
    hit: { name: '베기', cd: 0.85, max: 92, rec: 0.2, steps: [{ k: 'arc', w: 0.32, r: 102, cos: 0.25, d: 0.062, fx: 'rose' }] },
    skills: {
      draw: { name: '접근 발도', cd: 5.5, min: 150, max: 440, use: 'far', rec: 0.35, next: ['triple', 'whirl'], steps: [{ k: 'dash', w: 0.45, spd: 1150, half: 38, d: 0.09, stop: 46, fx: 'rush' }, { k: 'arc', w: 0.18, r: 112, cos: 0.1, d: 0.06, fx: 'rose2' }] },
      triple: { name: '3연참', cd: 5, max: 118, use: 'near', rec: 0.45, next: ['slam'], steps: [{ k: 'arc', w: 0.3, r: 108, cos: 0.25, d: 0.055, go: 24, fx: 'rose' }, { k: 'arc', w: 0.2, r: 108, cos: 0.25, d: 0.055, go: 24, fx: 'rose2' }, { k: 'arc', w: 0.3, r: 124, cos: -0.1, d: 0.11, go: 34, fx: 'smash', big: 1 }] },
      whirl: { name: '회전 베기', cd: 8, max: 160, use: 'near', rec: 0.5, steps: [{ k: 'spin', w: 0.45, r: 138, d: 0.05, n: 4, every: 0.22, spd: 190, fx: 'spin' }] },
      slam: { name: '지면 강타', cd: 9, min: 60, max: 330, rec: 0.9, open: 1, steps: [{ k: 'leap', w: 0.72, rad: 124, d: 0.17, fx: 'quake', big: 1 }] },
      riposte: { name: '역습', cd: 8, max: 200, use: 'react', rec: 0.35, steps: [{ k: 'guard', t: 0.85, cut: 0.8, cos: 0, back: 1 }, { k: 'dash', w: 0.2, spd: 1200, half: 42, d: 0.14, stop: -40, fx: 'rush' }] },
      ult: { name: '폭풍 연격', max: 420, rec: 1.5, open: 1, steps: [{ k: 'call', w: 1.1 }, ...[0, 1, 2, 3].map(() => ({ k: 'dash', w: 0.34, spd: 1400, half: 40, d: 0.075, stop: -120, fx: 'rush' })), { k: 'leap', w: 0.75, rad: 185, d: 0.17, fx: 'quake', big: 2 }] },
    } },
  { id: 'mage', name: '대마법사', who: '세린', body: 'archmage-m', spd: 0.8, keep: 330, color: '#9d93d2', note: '거리를 벌리고 전장을 불길로 채웁니다.', weak: '장애물 뒤로 돌아 가까이 붙으면 약합니다',
    hit: { name: '마력탄', cd: 1, max: 520, sight: 1, rec: 0.15, steps: [{ k: 'shots', w: 0.3, n: 1, d: 0.055, spd: 600, rad: 20, r: 560, fx: 'orb' }] },
    skills: {
      volley: { name: '마력탄 연사', cd: 5, min: 90, max: 520, sight: 1, rec: 0.25, next: ['orb'], steps: [{ k: 'shots', w: 0.42, n: 5, gap: 0.13, fan: 0.16, d: 0.032, spd: 640, rad: 18, r: 580, fx: 'orb' }] },
      orb: { name: '폭발 구체', cd: 7, min: 120, max: 520, sight: 1, rec: 0.3, next: ['fire'], steps: [{ k: 'shots', w: 0.6, n: 1, d: 0.15, spd: 330, rad: 30, r: 520, boom: 112, fx: 'bolt', big: 1 }] },
      fire: { name: '화염 장판', cd: 9, max: 520, zone: 1, rec: 0.25, next: ['volley'], steps: [{ k: 'zone', w: 0.85, rad: 104, life: 4.5, tick: 0.5, d: 0.03, burst: 0.08, fx: 'fire' }] },
      blink: { name: '순간 이동', cd: 6.5, max: 175, use: 'react', rec: 0.1, next: ['volley', 'orb'], steps: [{ k: 'blink', w: 0.16, to: 'away', len: 320, leave: { w: 0.5, rad: 96, d: 0.08, fx: 'burst' } }] },
      ward: { name: '마력 방벽', cd: 15, max: 600, use: 'low', rec: 0.1, steps: [{ k: 'ward', w: 0.35, hp: 0.12, t: 4.5 }] },
      ult: { name: '마력 폭풍', max: 560, rec: 1.6, open: 1, steps: [{ k: 'call', w: 1.25 }, { k: 'rain', n: 9, gap: 0.34, w: 0.8, rad: 96, d: 0.1, spread: 150, fx: 'fall', hold: 1 }, { k: 'rain', n: 1, gap: 0.2, w: 1, rad: 190, d: 0.17, spread: 0, fx: 'nova', hold: 1, big: 2 }] },
    } },
  { id: 'guard', name: '수호기사', who: '베른', body: 'knight-m', spd: 0.82, keep: 76, color: '#86a7b8', note: '방패로 앞을 막고 받아칩니다.', weak: '옆과 뒤에서 치면 방패가 막지 못합니다',
    hit: { name: '베기', cd: 1.1, max: 96, rec: 0.25, steps: [{ k: 'arc', w: 0.4, r: 106, cos: 0.25, d: 0.075, fx: 'ice' }] },
    skills: {
      bash: { name: '방패 돌진', cd: 6.5, min: 130, max: 430, use: 'far', rec: 0.35, next: ['gravity', 'counter'], steps: [{ k: 'dash', w: 0.5, spd: 900, half: 46, d: 0.1, stop: 44, fx: 'dash' }, { k: 'arc', w: 0.22, r: 110, cos: 0.1, d: 0.07, fx: 'ice' }] },
      gravity: { name: '중력 강타', cd: 10, max: 205, zone: 1, rec: 0.8, open: 1, steps: [{ k: 'ring', w: 0.75, rad: 215, d: 0.05, pull: 130, at: 'self', fx: 'pull' }, { k: 'ring', w: 0.55, rad: 128, d: 0.14, at: 'self', fx: 'quake', big: 1 }] },
      guard: { name: '가드', cd: 7.5, max: 260, use: 'react', rec: 0.1, next: ['counter'], steps: [{ k: 'guard', t: 1.7, cut: 0.75, cos: 0.2 }] },
      counter: { name: '반격 베기', cd: 4.5, max: 135, use: 'near', rec: 0.45, steps: [{ k: 'arc', w: 0.3, r: 140, cos: -0.2, d: 0.14, go: 40, fx: 'heavy', big: 1 }] },
      wave: { name: '견제 충격파', cd: 6, min: 150, max: 500, sight: 1, rec: 0.35, next: ['bash'], steps: [{ k: 'shots', w: 0.5, n: 3, gap: 0, fan: 0.42, d: 0.085, spd: 520, rad: 34, r: 520, fx: 'wave' }] },
      ult: { name: '심판의 일격', max: 520, rec: 1.7, open: 1, steps: [{ k: 'call', w: 1 }, { k: 'ring', w: 1.15, rad: 190, d: 0.32, at: 'foe', fx: 'judge', big: 2 }, { k: 'ring', w: 0.7, rad: 235, d: 0.14, at: 'self', fx: 'quake', big: 1 }, { k: 'shots', w: 0.45, n: 8, gap: 0, fan: 5.5, d: 0.09, spd: 460, rad: 30, r: 480, fx: 'wave' }] },
    } },
  { id: 'assa', name: '기동 암살자', who: '녹스', body: 'assassin-m', spd: 1.08, keep: 80, color: '#b08ab8', note: '옆과 뒤로 파고들어 짧게 치고 빠집니다.', weak: '질주가 끝난 자리에서 잠깐 멈춥니다',
    hit: { name: '찌르기', cd: 0.74, max: 84, rec: 0.16, steps: [{ k: 'arc', w: 0.22, r: 94, cos: 0.4, d: 0.05, fx: 'lav' }] },
    skills: {
      rush: { name: '질주 베기', cd: 4.5, min: 110, max: 400, use: 'far', rec: 0.55, next: ['behind', 'stab'], steps: [{ k: 'dash', w: 0.34, spd: 1400, half: 36, d: 0.1, stop: -110, fx: 'lav2' }] },
      shade: { name: '잔상 공격', cd: 9, max: 380, rec: 0.35, steps: [{ k: 'lines', w: 0.75, n: 3, len: 260, half: 30, d: 0.08, fx: 'shade' }] },
      behind: { name: '후방 이동', cd: 6.5, min: 60, max: 380, rec: 0.3, next: ['stab'], steps: [{ k: 'blink', w: 0.26, to: 'behind', len: 62 }, { k: 'arc', w: 0.3, r: 112, cos: 0, d: 0.11, fx: 'lav2', big: 1 }] },
      stab: { name: '연속 찌르기', cd: 5.5, max: 112, use: 'near', rec: 0.4, next: ['evade'], steps: [{ k: 'arc', w: 0.3, r: 118, cos: 0.55, d: 0.035, go: 12, fx: 'lav' }, ...[0, 1, 2].map(() => ({ k: 'arc', w: 0.13, r: 118, cos: 0.55, d: 0.035, go: 12, fx: 'lav2' }))] },
      evade: { name: '이탈 회피', cd: 5, max: 210, use: 'react', rec: 0.15, steps: [{ k: 'slip', t: 0.2, len: 190, inv: 0.34 }, { k: 'shots', w: 0.26, n: 3, gap: 0, fan: 0.4, d: 0.045, spd: 700, rad: 16, r: 420, fx: 'knife' }] },
      ult: { name: '분신 연무', max: 480, rec: 1.5, open: 1, steps: [{ k: 'call', w: 0.95 }, { k: 'rain', n: 7, gap: 0.3, w: 0.55, rad: 88, d: 0.075, spread: 40, lead: 1, fx: 'shade', hold: 1 }, { k: 'blink', w: 0.3, to: 'behind', len: 80 }, { k: 'ring', w: 0.8, rad: 172, d: 0.17, at: 'self', fx: 'void', big: 2 }] },
    } },
];
export const SOLO_EXPOSE = 1.25;   // 큰 기술 뒤 빈틈에 받는 피해

/* ── 최후의 수호전 ── 거리 단위는 게임 좌표. 기존 퀘스트와 수치 · 기록을 나누지 않는다 */
export const SOLO_GUARD = {
  need: 3, hp: 100,                                 // 이기려면 남아야 하는 수호병 · 수호병 체력
  spots: [[-135, -92], [135, -92], [-135, 104], [135, 104]],   // 한가운데 기준 수호병 자리
  ally: { r: 92, cd: 1.5, dmg: 0.022 },             // 수호병이 곁의 적을 치는 힘(내 최대 체력 대비) — 거들기만 한다
  ward: { r: 270, t: 5, cd: 12 },                   // 수호 결계 — 범위 안 수호병마다 피해 한 번을 막는다
  stone: { reach: 300, lure: 420, t: 5, cd: 13, hp: 100 },   // 공명석 — 놓는 거리 · 유인 반경 · 유지 · 대기 · 내구도
  cap: 22,                                          // 한꺼번에 살아 있는 적 수 한도
  minHit: 0.045,                                    // 군단에게 넣는 한 대 최소 피해(내 최대 체력 대비) — 한 명씩 치는 직업도 무리를 감당하게
  bossAt: 118,                                      // 군단장이 나오는 때(경기 시작 뒤 초)
};
/* 수호전 적 — hp 상대 기준 체력(내 최대 체력 × hpMul) 대비 · ally 수호병에게 주는 피해(체력 100) · dmg 나에게(내 최대 체력 대비) · stone 공명석에게 · lure 공명석에 끌리는가 */
export const SOLO_ARMY = {
  grunt: { sa: 4, name: '군단병', hp: 0.055, spd: 100, r: 50, wind: 0.55, cd: 1.9, ally: 4, dmg: 0.045, stone: 7, rad: 18, lure: 1 },
  archer: { sa: 5, name: '저격병', hp: 0.05, spd: 88, r: 340, wind: 0.8, cd: 3.2, ally: 5, dmg: 0.05, stone: 7, rad: 18, lure: 1, shot: { spd: 430, rad: 16 } },
  brute: { sa: 6, name: '돌격대장', hp: 0.22, spd: 92, r: 64, wind: 0.6, cd: 2.2, ally: 8, dmg: 0.07, stone: 22, rad: 26, lure: 1, rush: { min: 150, max: 440, wind: 1, spd: 760, half: 40, cd: 8, ally: 24, dmg: 0.12 } },
  boss: { sa: 7, name: '군단장', hp: 1.2, spd: 80, r: 110, wind: 0.8, cd: 2.8, ally: 9, dmg: 0.09, stone: 40, rad: 40, lure: 0,
    march: { wind: 1.2, spd: 900, half: 52, cd: 10, ally: 24, dmg: 0.2 },       // 돌격 지휘
    crush: { wind: 1.6, rad: 190, cd: 10, ally: 22, dmg: 0.18 },                 // 파쇄 충격
    muster: { wind: 1, n: 3, cd: 16 },                                          // 군단 소집 — 양옆에서 군단병
    final: { left: 13, wind: 2, ally: 30, dmg: 0.2, rad: 205, last: { wind: 2.4, rad: 380, ally: 48, dmg: 0.26 } } },   // 최후의 강습 — 남은 시간이 left 초일 때 한 번
};
/* 적 배치 둘 — [때(초), 들어오는 쪽, 종류, 수]. 쪽 w 왼쪽 · e 오른쪽 · n 위 · s 아래. 난이도는 적 수와 수호병 피해만 바꾼다(SOLO_LEVELS foes · ally) */
export const SOLO_WAVES = [
  { name: '양익 포위', list: [[2, 'w', 'grunt', 4], [11, 'e', 'grunt', 4], [20, 'w', 'grunt', 5], [30, 'e', 'archer', 3], [33, 'w', 'grunt', 5], [44, 'w', 'archer', 3], [47, 'e', 'grunt', 5], [58, 'n', 'archer', 3], [61, 's', 'grunt', 6],
    [75, 'w', 'brute', 1], [78, 'e', 'grunt', 5], [89, 'e', 'brute', 1], [91, 'w', 'archer', 3], [102, 'n', 'brute', 1], [104, 's', 'grunt', 6], [128, 'w', 'grunt', 4], [138, 'e', 'grunt', 4]] },
  { name: '종심 돌파', list: [[2, 'n', 'grunt', 4], [11, 's', 'grunt', 4], [20, 'n', 'grunt', 5], [30, 's', 'archer', 3], [32, 'n', 'grunt', 5], [43, 'e', 'archer', 3], [46, 'w', 'grunt', 6], [58, 'w', 'archer', 3], [60, 'e', 'grunt', 5],
    [75, 's', 'brute', 1], [77, 'n', 'grunt', 5], [88, 'n', 'brute', 1], [91, 's', 'archer', 3], [102, 'e', 'brute', 1], [104, 'w', 'grunt', 6], [128, 'n', 'grunt', 4], [138, 's', 'grunt', 4]] },
];
/* 경기장 — 앞의 셋은 상대와 겨루는 곳, 마지막은 수호전. 자리는 한가운데 기준, 왼쪽 절반만 적고 좌우로 뒤집는다(x 0 은 한 번만).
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
  { id: 'fort', name: '무너진 성소', note: '수호병 넷이 지키는 한가운데', guard: 1, zones: [[0, 0]],
    props: mirror([
      { k: 'pillar', x: -330, y: -205, r: 30 }, { k: 'pillar', x: -330, y: 215, r: 30 }, { k: 'lamp', x: -470, y: 5, r: 22 },
      { k: 'broken', x: -560, y: -230, r: 30 }, { k: 'broken', x: -560, y: 240, r: 30 } ]),
    hunt: [] },
];
export const SOLO_RINGS = SOLO_MAPS.filter((m) => !m.guard).length;   // 상대와 겨루는 전장 수 — 수호전 맵은 그 뒤에만 둔다
export const SOLO_FORT = SOLO_MAPS.findIndex((m) => m.guard);
export const soloMapId = (mi, slot) => `solo-${SOLO_MAPS[mi].id}-${slot}`;
// 게임 땅 좌표로 옮긴 막는 자리
export const soloBlocks = (m) => m.props.map((b) => ({ ...b, x: SOLO.cx + b.x, y: SOLO.cy + b.y }));
