/* 산타 보스 판정(크리스마스 이벤트, 테스트 서버 전용) — 기술 고르기 · 범위 · 썰매 돌진 · 2시간 출현 칸.
   공통 진행(예고 · 맞히기 · 기여도 · 보상)은 worldBoss.js 가 하고, 진행 상태는 모두 a(g.wb.active) · attack 에 숫자로 둬 스냅샷으로 넘어간다.
   수치는 santaBossData.js 한 곳 */
import { WORLD_BOSS as C, worldBossIdentity } from './worldBossData.js';
import { SANTA, SANTA_ORDER, SANTA_PATTERNS as SP, XMAS_ITEMS, XMAS_MAX } from './santaBossData.js';
import { XMAS_RUNES } from './runeData.js';
import { giveRune } from './rune.js';
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) / C.squash);
const angleTo = (m, h) => Math.atan2((h.y - m.y) / C.squash, h.x - m.x);

// 출현 칸 — 짝수 시 30분부터 15분(SANTA). 다음 출현 시각(밀리초)
export const santaSlot = (clock) => Math.floor((clock - SANTA.offset) / SANTA.every);
export const santaNextAt = (clock) => (santaSlot(clock) + 1) * SANTA.every + SANTA.offset;

// 출현 칸이 되었고 성역이 비어 있으면 부른다. 다른 월드보스가 있으면 칸이 끝나기 전까지 기다린다
export function santaSchedule(w, spawn) {
  const slot = santaSlot(w.clock);
  if (w.lastSanta == null) w.lastSanta = slot - 1;
  if (slot <= w.lastSanta) return;
  const start = slot * SANTA.every + SANTA.offset;
  if (w.clock - start >= SANTA.duration) { w.lastSanta = slot; return; }
  if (w.active) return;
  w.lastSanta = slot;
  spawn(`santa:${slot}`, start + SANTA.duration);
}

export const santaFresh = () => ({ scd: { ...SANTA.firstCd }, p2: 0, rest: 0 });

// 재사용 대기 · 멈춤 시간 줄이기
export function santaTick(a, dt) {
  if (!a.scd) Object.assign(a, santaFresh());
  for (const k in a.scd) a.scd[k] = Math.max(0, a.scd[k] - dt);
  a.rest = Math.max(0, (a.rest || 0) - dt);
}

/* 다음 기술 — 2페이즈에 처음 들어가면 눈보라부터. 썰매 · 눈보라 중에는 공격이 하나뿐이라 선물 폭탄이 겹치지 않는다.
   보따리 휘두르기는 가까이 있는 사람이 있을 때만. 준비된 기술이 없으면 null(잠깐 뒤 다시 본다) */
export function santaPick(m, a, heroes, phaseNote) {
  if (!a.scd) Object.assign(a, santaFresh());
  const p2 = m.hp / m.max <= SANTA.phase2;
  if (p2 && !a.p2) { a.p2 = 1; a.scd.santa_blizzard = 0; phaseNote(); }
  const nearest = heroes.reduce((b, h) => (!b || dist(m, h) < dist(m, b) ? h : b), null);
  const kind = SANTA_ORDER.find((k) => (!SP[k].phase2 || p2) && !(a.scd[k] > 0) && (k !== 'santa_swing' || (nearest && dist(m, nearest) <= SP.santa_swing.reach)));
  if (!kind) return null;
  a.scd[kind] = SP[kind].cd;
  // 휘두르기 · 눈덩이는 가장 가까운 사람 쪽으로, 나머지는 돌아가며
  const target = kind === 'santa_swing' || kind === 'santa_snow' ? nearest : heroes[(a.seq++) % heroes.length];
  return { kind, target };
}

// 기술을 시작할 때 고정하는 값 — 선물 폭탄 자리(예고 순간 고정) · 눈보라 안전 구역
export function santaBegin(kind, m, heroes, angle, rng = Math.random) {
  if (kind === 'santa_bomb') return { spots: heroes.slice(0, SP.santa_bomb.max).map((h) => [Math.round(h.x), Math.round(h.y)]) };
  if (kind === 'santa_blizzard') {
    const P = SP.santa_blizzard, base = rng() * Math.PI * 2;
    return { safes: Array.from({ length: P.safes }, (_, i) => {
      const a = base + (i * Math.PI * 2) / P.safes;
      return { x: Math.round(clamp(m.x + Math.cos(a) * P.safeD, P.margin, C.w - P.margin)), y: Math.round(clamp(m.y + Math.sin(a) * P.safeD * C.squash, P.margin, C.h - P.margin)), r: P.safeR };
    }) };
  }
  return {};
}

// 썰매 길 — 산타 자리에서 노린 쪽으로 성역 끝(margin)까지. 두 번째 길은 첫 길과 다른 쪽으로 튼다
function sleighPath(m, target, prevA) {
  const P = SP.santa_sleigh;
  let a = target ? angleTo(m, target) : 0;
  if (prevA != null && Math.cos(a - prevA) > Math.cos(P.turn)) a = prevA + P.turn * (Math.sin(a - prevA) >= 0 ? 1 : -1);
  const cx = Math.cos(a), cy = Math.sin(a) * C.squash;
  const lim = (p, d, lo, hi) => (d > 1e-6 ? (hi - p) / d : d < -1e-6 ? (lo - p) / d : Infinity);
  const len = Math.max(260, Math.min(lim(m.x, cx, P.margin, C.w - P.margin), lim(m.y, cy, P.margin, C.h - P.margin)));
  return { shape: 'line', x: m.x, y: m.y, a, len, width: P.width, back: 0 };
}

export function santaAreas(kind, step, m, heroes, angle, attack) {
  const P = SP[kind];
  if (!P) return null;
  if (kind === 'santa_swing') return [{ shape: 'cone', x: m.x, y: m.y, a: angle, len: P.len, arc: P.arc }];
  if (kind === 'santa_bomb') return (attack?.spots || []).map(([x, y]) => ({ shape: 'circle', x, y, r: P.r }));
  if (kind === 'santa_snow') return P.angles.map((o) => ({ shape: 'line', x: m.x, y: m.y, a: angle + o, len: P.len, width: P.width, back: 0 }));
  if (kind === 'santa_sleigh') return [sleighPath(m, heroes[step % Math.max(1, heroes.length)], step ? attack?.areas?.[0]?.a : null)];
  if (kind === 'santa_blizzard') return [{ shape: 'shelter', x: m.x, y: m.y, safes: attack?.safes || [] }];
  return [];
}

// 맞은 사람에게 붙는 효과 — 휘두르기는 밀쳐내고, 눈덩이는 2초간 20% 느리게
export function santaOnHit(E, m, attack, h) {
  const P = SP[attack.kind];
  if (attack.kind === 'santa_swing') { const a = angleTo(m, h); E.cc?.(h, { kb: [Math.cos(a), Math.sin(a), P.kb] }); }
  if (attack.kind === 'santa_snow') E.cc?.(h, { slow: P.slow, slowAmt: P.slowAmt });
}

// 썰매 — 예고가 끝나면 실제 길을 따라 움직이며 한 사람을 한 번씩 친다(뇌조 급강하와 같은 방식)
export function santaStartDash(attack) {
  if (attack.kind !== 'santa_sleigh' || attack.dashing) return false;
  attack.dashing = true; attack.hitNames = []; attack.t = attack.life = SP.santa_sleigh.dash;
  return true;
}
export function santaTickDash(E, g, m, a, heroes, dt) {
  const attack = a.attack; if (!attack?.dashing) return;
  const s = attack.areas[0], P = SP.santa_sleigh;
  const progress = clamp(1 - (attack.t - dt) / P.dash, 0, 1);
  const x = s.x + Math.cos(s.a) * s.len * progress, y = s.y + Math.sin(s.a) * s.len * C.squash * progress;
  const travelled = s.len * progress, seen = new Set(attack.hitNames);
  for (const h of heroes) {
    const name = worldBossIdentity(g, h), dx = h.x - s.x, dy = (h.y - s.y) / C.squash;
    const along = dx * Math.cos(s.a) + dy * Math.sin(s.a), across = Math.abs(-dx * Math.sin(s.a) + dy * Math.cos(s.a));
    if (!seen.has(name) && along >= -P.width && along <= travelled + P.width && across <= s.width) {
      seen.add(name); attack.hitNames.push(name); E.hurt(g, h, h.max * P.damage);
      if (a.phase !== 'fight' || a.attack !== attack) return;
    }
  }
  m.x = a.x = x; m.y = a.y = y;
}
// 두 번째 돌진이 끝나면 2초 멈춘다 — 공격할 기회
export function santaAfter(a, kind) {
  const rest = kind === 'santa_sleigh' ? SP.santa_sleigh.rest : 0;
  a.rest = rest;
  return SANTA.gap + rest;
}

// 처치 보상 굴리기 — 표(SANTA.rewards)를 한 줄씩. 오닉스는 ox, 나머지는 이벤트 보관함 물품
export function rollSantaReward(rng = Math.random) {
  let ox = 0; const items = [];
  for (const r of SANTA.rewards) {
    if (rng() >= r.chance) continue;
    const n = r.n[0] + Math.floor(rng() * (r.n[1] - r.n[0] + 1));
    if (r.id === 'onyx') ox += n; else items.push({ k: 'xmas', id: r.id, n });
  }
  return { coins: 0, items, ox };
}
/* 크리스마스 한정 룬 — 룰렛으로 두 룬 가운데 하나를 뽑아 룬 가방에 넣는다(12월 11일 사용자).
   가방이 차면 이벤트 보관함(xm.rune)에 남긴다(정한 해석). 돌려주는 값: 보여 줄 물품 목록(룬은 {k:'rune', id, l:0, roll}) */
export function grantSantaRunes(h, items, rng = Math.random) {
  return items.map((x) => {
    if (x.k !== 'xmas' || x.id !== 'rune') return x;
    const k = XMAS_RUNES[Math.floor(rng() * XMAS_RUNES.length)];
    return giveRune(h, k) ? { k: 'rune', id: k, l: 0, n: 1, roll: XMAS_RUNES } : x;
  });
}
// 이벤트 보관함에 넣는다 — 모르는 물품은 버린다
export function giveXmas(bag, items) {
  const xm = bag.xm || (bag.xm = {});
  for (const x of items) if (x.k === 'xmas' && XMAS_ITEMS[x.id]) xm[x.id] = Math.min(XMAS_MAX, (xm[x.id] || 0) + x.n);
}
