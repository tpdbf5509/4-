/* 월드보스 장비 1차 — 획득처는 월드보스 구현 때 연결한다. 수치는 이곳에서 조절한다.
   기존 레벨 100 전설보다 조금 높은 기본 능력으로 시작하고 스킬·세트 역할로 구분한다. */
export const WORLD_EQUIPMENT = {
  level: 100, stat: 320, grade: 4, armorGrade: 3,
  atlas: '/assets/game/rpg/items/world-equipment.webp', columns: 7, rows: 5,   // 4행 — 11월 1일 뇌조 세트 방어구 넷(3~6열) · 5행 — 11월 4일 공허 무기 셋(0~2열) · 차원의 지배자 방어구 넷(3~6열)
};
const TURTLE_EQUIPMENT = { atlas: '/assets/game/rpg/items/turtle-equipment.webp', columns: 7, rows: 1 };
// 비룡육연사 전용 비행 그림. 머리를 이동 좌표에 맞추고 몸과 꼬리는 뒤로 이어진다.
export const DRAGON_FLIGHT_ART = {
  src: '/assets/game/rpg/effects/dragon-flight.webp', columns: 3, rows: 2, frames: 6,
  // 생성 그림의 각 프레임에서 주둥이 위치를 맞춰 날갯짓 중 본체가 흔들리지 않게 한다.
  anchors: [[.975,.68],[.945,.68],[.925,.68],[.985,.64],[.955,.64],[.955,.64]], size: 230,
};
export const WORLD_SETS = [
  { id: 'dragon', name: '용왕', boss: '드래곤 괴수', color: '#efb07c',
    two: '치명타 피해 +15%', four: '무기 스킬 적중 시 5초 동안 공격력 +15% · 12초마다',
    crit: 0.15, rage: 0.15, duration: 5, cooldown: 12 },
  { id: 'serpent', name: '사왕', boss: '거대 뱀 괴수', color: '#b7d387',
    two: '지속 피해 +20%', four: '지속 피해 8회 적중 시 최대 체력 12% 보호막 · 15초마다 · 5초 유지',
    dot: 0.2, hits: 8, shield: 0.12, duration: 5, cooldown: 15 },
  { id: 'machine', name: '고대 뇌전', boss: '고대 번개 기계형 괴수', color: '#a3dae6',
    two: '무기 스킬 재사용 대기시간 10% 감소', four: '평타 적중으로 전하 5개 축적 · 0.3초마다 · 무기 스킬 적중 시 추가 낙뢰',
    cd: 0.1, charges: 5, gap: 0.3, mul: 1.6, radius: 100 },
  // 11월 1일 사용자 요청 — 뇌조 방어구. 세트 id 가 보스 id 라 뇌조 토벌 보상이 곧바로 방어구 네 부위를 굴린다(worldBoss.js rollWorldBossReward). 무기는 뇌명 지팡이 · 자전궁 · 창뢰 쌍검(stormWeaponData.js)
  { id: 'thunderbird', name: '뇌제', boss: '뇌조', color: '#b4b9fa',
    two: '이동 속도 +10%', four: '몬스터를 맞히면 4초 동안 공격 속도 +20% · 10초마다',
    spd: 0.1, aspd: 0.2, duration: 4, cooldown: 10 },
  // 11월 4일 사용자 요청 — 공허의 관측자 방어구. 세트 id 가 보스 id 라 토벌 보상이 방어구 네 부위를 각 3% 로 굴린다.
  // 11월 7일 사용자 요청으로 세트 효과를 바꿨다(5% · 받는 피해 8% 감소 → 아래). 부위별 전설 효과 · 기본 능력치는 그대로다.
  // 2세트: 모든 스킬 재사용 대기시간 cd 감소(무기 스킬 · 직업 스킬 모두)
  // 4세트: 스킬이 몬스터에 맞으면 맞은 자리 반경 radius 에 공간 폭발 — 기본 스킬 피해(skillBase)의 mul 배 · cooldown 초마다.
  //        폭발에 맞은 몬스터는 slow 초 동안 이동 속도 slowAmt 감소(결투 · 사냥터 PvP 에서는 켜지지 않는다)
  { id: 'void', name: '차원의 지배자', boss: '공허의 관측자', color: '#8d6bd1',
    two: '모든 스킬 재사용 대기시간 8% 감소', four: '스킬 적중 시 반경 180 공간 폭발 · 기본 스킬 피해 1.2배 · 10초마다 · 맞은 적 2초 동안 이동 속도 20% 감소',
    cd: 0.08, radius: 180, mul: 1.2, cooldown: 10, slow: 2, slowAmt: 0.2 },
  { id: 'turtle', name: '심해의 파수꾼', boss: '바다거북 괴수', color: '#64d9d2',
    two: '받는 피해 5% 감소 · PvP와 PvE', four: '피해의 10%가 보호막을 통과 · 최대 체력 20% 이상을 한 번에 잃으면 보호막 18% · 5초 유지 · 18초마다 · 결투 보호막 보정 적용',
    take: .05, pierce: .10, trigger: .20, shield: .18, duration: 5, cooldown: 18 },
];
export const WORLD_SET_BY_ID = Object.fromEntries(WORLD_SETS.map(s => [s.id, s]));
export const WORLD_WEAPONS = [
  { id: 'dragon_dual', name: '용아쌍검', t: 'sword', stat: 'str', set: 'dragon' },
  { id: 'dragon_staff', name: '용왕의 홀', t: 'staff', stat: 'int', set: 'dragon' },
  { id: 'dragon_bow', name: '용익궁', t: 'bow', stat: 'str', set: 'dragon' },
  { id: 'serpent_sword', name: '사왕의 곡검', t: 'sword', stat: 'str', set: 'serpent' },
  { id: 'serpent_staff', name: '사안의 지팡이', t: 'staff', stat: 'int', set: 'serpent' },
  { id: 'serpent_bow', name: '탈피의 장궁', t: 'bow', stat: 'str', set: 'serpent' },
  { id: 'machine_sword', name: '뇌동대검', t: 'great', stat: 'str', set: 'machine' },
  { id: 'machine_staff', name: '천뢰의 제어봉', t: 'staff', stat: 'int', set: 'machine' },
  { id: 'machine_bow', name: '전자기 레일궁', t: 'bow', stat: 'str', set: 'machine' },
].map(w => ({ ...w, lv: WORLD_EQUIPMENT.level, g: WORLD_EQUIPMENT.grade, amt: WORLD_EQUIPMENT.stat,
  art: w.id, world: true }));
/* 공허의 관측자 전용 무기 셋(11월 4일). 능력치는 기존 월드보스 전설 무기와 같은 체계(Lv 100 · 등급 4 · 주 능력 +320).
   스킬 수치는 voidWeaponData.js, 판정은 voidWeaponCombat.js. 그림은 장비 시트 5행 0~2열(검 · 지팡이 · 활 차례, worldArtCell) */
export const VOID_WEAPONS = [
  { id: 'void_great', name: '공허의 대검', t: 'great', stat: 'str', set: 'void' },
  { id: 'void_staff', name: '공허의 지팡이', t: 'staff', stat: 'int', set: 'void' },
  { id: 'void_bow', name: '공허의 장궁', t: 'bow', stat: 'str', set: 'void' },
].map(w => ({ ...w, lv: WORLD_EQUIPMENT.level, g: WORLD_EQUIPMENT.grade, amt: WORLD_EQUIPMENT.stat, art: w.id, world: true }));
export const TURTLE_WEAPONS = [
  { id:'turtle_great', name:'침몰의 닻', t:'great', stat:'str', set:'turtle' },
  { id:'turtle_staff', name:'해심의 홀', t:'staff', stat:'int', set:'turtle' },
  { id:'turtle_bow', name:'파도절단궁', t:'bow', stat:'str', set:'turtle' },
].map(w => ({ ...w, lv: WORLD_EQUIPMENT.level, g: WORLD_EQUIPMENT.grade, amt: WORLD_EQUIPMENT.stat, art: w.id, world: true }));
// 수치는 총 적중 피해가 기존 전설과 지나치게 벌어지지 않게 잡은 첫 시험 값이다.
const passive = { name: '괴수의 유산', note: '직업에 맞는 공격 능력치를 높이는 월드보스 전설 무기' };
export const WORLD_WEAPON_SKILLS = {
  // 같은 급의 무기와 비슷한 단일 대상 위력으로 시작한다. PvP는 기존 시전당 제한을 적용한다.
  turtle_great:{name:'해저 분쇄',role:'전방 충격파와 연속 타격',passive,
    skill:{cd:16,len:420,width:74,r:100,delay:.28,hits:4,gap:.18,mul:2.05,burst:1.17}},
  turtle_staff:{name:'심해 수압',role:'지정 지역 연속 압축',passive,
    skill:{cd:19,reach:530,r:142,finalRadius:192,delay:.40,hits:4,gap:.27,mul:1.08,finish:2.75}},
  turtle_bow:{name:'해류 관통',role:'관통 사격과 두 갈래 파도',passive,
    skill:{cd:17,len:700,width:39,delay:.22,hits:2,gap:.24,mul:4.2,branch:1.35,spread:.19,branchLen:530,branchWidth:47}},

  dragon_dual: { name: '용아선풍', role: '회전 돌진과 마무리', passive,
    skill: { note: '붉은 회전 구체로 6번 베고 360 거리 돌진 후 교차 폭발 · 총 위력은 이전과 동일', cd: 16, hits: 7, gap: 0.08, delay: 0.1, surgeAt: 3, surge: 0.22, distance: 360, reach: 420, r: 140, mul: 0.55, finish: 2 } },
  dragon_staff: { name: '용성우', role: '지정 지역 집중 폭격', passive,
    skill: { note: '목표 지역에 운석 5회 낙하 · 마지막은 거대 운석', cd: 20, reach: 550, hits: 5, gap: 0.32, delay: 0.6, r: 110, mul: 0.8, finish: 2.4, finalRadius: 175 } },
  dragon_bow: { name: '비룡육연사', role: '전진 연사와 비룡 추격', passive,
    skill: { note: '화살 5발씩 6회 전진 사격 · 마지막에는 비룡이 목표를 추격', cd: 20, hits: 6, arrows: 5, gap: 0.22, step: 14, len: 560, width: 20, spread: 0.24, mul: 0.16, finish: 2, fly: 0.5 } },
  serpent_sword: { name: '독아난무', role: '맹독 축적과 폭발', passive,
    skill: { note: '전방을 5번 베어 맹독을 쌓고 마지막에 맹독 폭발 · 최대 5중첩', cd: 16, hits: 5, gap: 0.14, r: 165, arc: 1.3, mul: 0.55, finish: 0.45, poison: { max: 5, duration: 5, tick: 0.5, mul: 0.13 } } },
  serpent_staff: { name: '독사의 늪', role: '설치형 독과 지속 피해', passive,
    skill: { note: '목표 지역에 6초 동안 독 웅덩이 · 0.5초마다 뱀이 솟아올라 공격', cd: 18, reach: 480, hits: 12, gap: 0.5, r: 155, mul: 0.42 } },
  serpent_bow: { name: '쌍사추격', role: '관통 사격과 표식 추격', passive,
    skill: { note: '뱀 형상의 관통 화살 두 발 · 6초 동안 표식에 자신의 평타가 맞으면 추가 독 피해', cd: 16, hits: 2, gap: 0.18, len: 580, width: 55, mul: 1.4, duration: 6, markMul: 0.55, markGap: 0.4 } },
  machine_sword: { name: '과부하 참격', role: '내려치기와 지연 폭발', passive,
    skill: { note: '전방을 내려쳐 균열 생성 · 0.5초 후 균열을 따라 4번 폭발', cd: 16, len: 390, width: 90, hits: 4, gap: 0.15, delay: 0.5, r: 95, mul: 1.5, burst: 0.85 } },
  machine_staff: { name: '뇌전격자', role: '지역 봉쇄와 중앙 낙뢰', passive,
    skill: { note: '목표 지역에 뇌전격자 · 전류 4회 후 중앙에 강력한 낙뢰', cd: 18, reach: 500, hits: 5, gap: 0.45, r: 160, mul: 0.65, finish: 2.2 } },
  machine_bow: { name: '초전자 관통포', role: '충전 관통과 연쇄 번개', passive,
    skill: { note: '0.6초 충전 후 직선 관통포 · 맞은 적 주변으로 번개 분기', cd: 18, delay: 0.6, len: 730, width: 55, hop: 160, branches: 3, mul: 3, chain: 0.65 } },
};
export const worldArmorName = (s, set) => `${WORLD_SET_BY_ID[set]?.name || ''} ${{head:'투구',body:'갑옷',legs:'바지',feet:'신발'}[s]}`;
export function worldArtCell(src) {
  const id = typeof src === 'string' ? src.split('#world=')[1] : null;
  if (!id) return null;
  const weapon = WORLD_WEAPONS.find(w => w.id === id) || VOID_WEAPONS.find(w => w.id === id) || TURTLE_WEAPONS.find(w => w.id === id);
  if (weapon) return WORLD_SETS.findIndex(s => s.id === weapon.set) * 7 + ['sword','staff','bow'].indexOf(weapon.t === 'great' ? 'sword' : weapon.t);
  const [set, slot] = id.split(':');
  const row = WORLD_SETS.findIndex(s => s.id === set), col = ['head','body','legs','feet'].indexOf(slot);
  return row >= 0 && col >= 0 ? row * 7 + col + 3 : null;
}
export const worldArt = id => `${id.startsWith('turtle_') || id.startsWith('turtle:') ? TURTLE_EQUIPMENT.atlas : WORLD_EQUIPMENT.atlas}#world=${id}`;
export function worldArtFrame(src) {
  const cell=worldArtCell(src);
  if(cell===null)return null;
  if(src.startsWith(TURTLE_EQUIPMENT.atlas+'#'))return {...TURTLE_EQUIPMENT,cell:cell-WORLD_EQUIPMENT.rows*WORLD_EQUIPMENT.columns};
  return {...WORLD_EQUIPMENT,cell};
}
