/* 산타 보스(크리스마스 이벤트, 12월 11일 사용자) — 테스트 서버(?test) 전용 월드보스.
   월드보스 성역 · 기여도 · 보상 틀(worldBoss.js)을 그대로 쓰고, 패턴 고르기 · 썰매 돌진만 santaBoss.js 가 맡는다.
   패턴 수치는 사용자가 준 테스트용 초안. 피해 damage 는 맞은 사람 최대 체력에 대한 비율(방어 적용 전) */
export const SANTA_BOSS = {
  id: 'santa', type: 'world_santa', name: '산타 보스', hp: 800000000, color: '#e9a3a0', recLv: 400,   // 체력 8억(12월 12일 사용자, 3억에서 올림)
  sub: '선물 보따리 휘두르기 · 깜짝 선물 폭탄 · 눈덩이 세례 · 루돌프 썰매 돌진(2페이즈) · 한밤의 눈보라(2페이즈)',
  attacks: ['santa_swing', 'santa_bomb', 'santa_snow', 'santa_sleigh', 'santa_blizzard'],
  art: { src: '/assets/game/rpg/boss/santa.webp', cols: 2, rows: 1, size: 520, feet: [.9635, .9635], faces: 1 },   // faces 1 — 원화가 오른쪽을 본다(왼쪽을 노리면 뒤집는다)
};
export const SANTA = {
  every: 2 * 3600000,      // 2시간마다 출현(이벤트 md)
  offset: 30 * 60000,      // 정각 월드보스와 겹치지 않게 짝수 시 30분에 나온다(정한 값)
  duration: 15 * 60000,    // 토벌 제한 15분(월드보스와 같다)
  gap: 1.2,                // 기술 사이 쉬는 시간(초) — 기술마다 재사용 대기시간이 따로 있어 짧게 둔다(정한 값)
  phase2: .5,              // 체력 50% 이하 — 2페이즈(썰매 돌진 · 눈보라 추가, 들어갈 때 눈보라부터)
  // 처치 보상(12월 11일 사용자 보상표) — 기여도 10% 초과 한 사람마다 따로 굴린다. n [최소, 최대]
  // 오닉스는 「75% 0개 · 15% 5개」라 15% 확률로 5개(나머지는 꽝)
  rewards: [
    { id: 'onyx', chance: .15, n: [5, 5] },
    { id: 'bait', chance: 1, n: [3, 20] },
    { id: 'orn', chance: .2, n: [1, 1] },
    { id: 'ginger', chance: .6, n: [1, 10] },
    { id: 'acc', chance: .05, n: [1, 1] },
    { id: 'rune', chance: .01, n: [1, 1] },
  ],
  summon: { onyx: 20, socks: 50 },   // 소환 값 — 오닉스 20개 또는 크리스마스 양말 50개(이벤트 md). 이미 떠 있는 월드보스가 있으면 못 부른다
  firstCd: { santa_swing: 1.5, santa_bomb: 4, santa_snow: 3, santa_sleigh: 0, santa_blizzard: 0 },   // 처음 쓰기까지(초)
};
// 기술 고르는 차례 — 앞일수록 먼저 쓴다(준비된 것 가운데). 썰매 · 눈보라는 2페이즈만
export const SANTA_ORDER = ['santa_blizzard', 'santa_sleigh', 'santa_bomb', 'santa_snow', 'santa_swing'];
export const SANTA_PATTERNS = {
  // 정면 120° 부채꼴 · 0.8초 예고 · 밀쳐냄
  santa_swing: { name: '선물 보따리 휘두르기', hint: '산타의 옆이나 뒤로 피하세요', cd: 5, wind: .8, hits: 1, damage: .35, len: 430, arc: Math.PI / 3, kb: 170, reach: 520 },
  // 서로 다른 사람 자리 최대 4곳 · 1.8초 뒤 폭발 · 자리는 예고 순간 고정 · 겹쳐도 한 번만
  santa_bomb: { name: '깜짝 선물 폭탄', hint: '선물 상자 둘레에서 벗어나세요', cd: 12, wind: 1.8, hits: 1, damage: .3, r: 150, max: 4 },
  // 앞으로 눈덩이 5개 부채꼴 · 맞으면 2초간 이동 속도 20% 감소
  santa_snow: { name: '눈덩이 세례', hint: '눈덩이 사이 빈틈으로 피하세요', cd: 9, wind: 1, hits: 1, damage: .2, angles: [-.7, -.35, 0, .35, .7], len: 950, width: 30, slow: 2, slowAmt: .2 },
  // 경로 1.2초 예고 → 돌진 → 다른 경로로 한 번 더 → 2초 멈춤. 가장 큰 피해
  santa_sleigh: { name: '루돌프 썰매 돌진', hint: '붉은 경로 밖으로 피하세요', cd: 18, wind: 1.2, hits: 2, gap: 1.2, damage: .6, width: 75, dash: .45, rest: 2, margin: 140, turn: .9, phase2: true },
  // 안전 구역 3곳 · 3초 뒤 눈보라 · 밖에 있으면 4초간 매초 피해. 시작할 때 둔화를 푼다
  santa_blizzard: { name: '한밤의 눈보라', hint: '밝은 안전 구역 안으로 들어가세요', cd: 30, wind: 3, hits: 4, gap: 1, damage: .12, safes: 3, safeR: 130, safeD: 380, margin: 200, phase2: true },
};
// 크리스마스 이벤트 보관함(가방 bag.xm) — 아직 쓰는 곳이 없는 이벤트 물품은 개수만 모아 둔다. 미끼는 얼음 낚시터에 들어가면 낚시 미끼로 옮긴다
export const XMAS_ITEMS = {
  bait: { name: '미끼', icon: 'bait' },
  orn: { name: '트리 장식', icon: 'ornament' },
  ginger: { name: '진저쿠키', icon: '🍪' },
  acc: { name: '산타 장신구', icon: '🔔' },
  rune: { name: '크리스마스 한정 룬', icon: '💠' },
  star: { name: '트리 별', icon: '⭐' },   // 얼음 낚시 기부 100마리(christmasData.js) — 트리 꾸미기 마지막에 단다
};
export const XMAS_MAX = 1000000;   // 한 물품 최대 개수(정한 값)
