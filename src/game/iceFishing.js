import { FISH, FISHING, FISHING_LOOT, FISH_TIERS, ICE_FISHING_MAP } from "./iceFishingData.js";

export function inFishingWater(point, squash) {
  const pool = ICE_FISHING_MAP.pool;
  return Math.hypot(point.x - pool.x, (point.y - pool.y) / squash) < pool.r;
}

export function withinCastRange(hero, point, squash) {
  return Math.hypot(hero.x - point.x, (hero.y - point.y) / squash) <= ICE_FISHING_MAP.castRange;
}

export function makeFishingPreview() {
  return { extras: {}, cast: null, result: null };   // extras — 이번 화면에서 낚은 갑옷 · 장식 · 코인 수(보여 주기만)
}

export function biteWait(roll) {
  let remaining = 1;
  for (let sec = FISHING.minWait; sec < FISHING.maxWait; sec++) {
    const chance = sec <= FISHING.rampAfter ? FISHING.biteChance
      : FISHING.laterBiteChance + (sec - FISHING.rampAfter - 1) * FISHING.biteRamp;
    remaining *= 1 - chance;
    if (roll < 1 - remaining) return sec * 1000;
  }
  return FISHING.maxWait * 1000;
}

export function rollCatch(random = Math.random) {
  const lootRoll = random() * 100;
  let cutoff = 0;
  for (const loot of FISHING_LOOT) {
    cutoff += loot.weight;
    if (lootRoll < cutoff) return { ...loot, tier: FISH_TIERS[0] };
  }
  const tierRoll = random() * 100;
  let tierCutoff = 0;
  const tier = FISH_TIERS.find((grade) => {
    tierCutoff += grade.weight;
    return tierRoll < tierCutoff;
  });
  const fish = FISH.filter((item) => item.tier === tier);
  return fish[Math.floor(random() * fish.length)];
}

export function reelBeat(cast, now) {
  const progress = (now - cast.beatAt) / FISHING.beatMs;
  const width = cast.catch.tier.window;
  const start = 0.32 + (cast.hits % 3) * 0.08;
  return { progress, start, end: start + width };
}

function reel(state, now) {
  const { cast } = state;
  const { progress, start, end } = reelBeat(cast, now);
  if (progress < 0) return state;
  if (progress < start || progress > end) return { ...state, cast: null, result: { missed: true, q: cast.q } };
  const hits = cast.hits + 1;
  if (hits < cast.catch.tier.hits) {
    return { ...state, cast: { ...cast, hits, beatAt: now + FISHING.settleMs } };
  }
  const item = cast.catch;
  const settled = { ...state, cast: null, result: { item, q: cast.q } };   // 바구니 · 지갑은 판정이 넣는다(화면은 { reel: q } 를 보낸다)
  if (item.kind === "fish") return settled;
  return { ...settled, extras: { ...state.extras, [item.id]: (state.extras[item.id] || 0) + 1 } };
}

// 화면의 낚시 놀이 — 찌 · 박자 · 결과만. 미끼 · 바구니 · 기부 수는 판정 쪽(bag.fs)이 센다(12월 13일)
export function fishingPreview(state, action) {
  switch (action.type) {
    case "cast":   // 판정이 던지기를 받아들였다 — 입질 · 낚을 것은 판정이 굴린 값(찌 h.fsh). 미끼는 판정이 뺐다
      if (state.cast || !action.catch) return state;
      return { ...state, result: null,
        cast: { thrownAt: action.now, beatAt: action.now + action.wait, catch: action.catch, hits: 0,
          spot: action.spot, origin: action.origin, q: action.q } };
    case "cancel":
      return state.cast ? { ...state, cast: null, result: action.moved ? { moved: true } : null } : state;
    case "tick":
      return state.cast && reelBeat(state.cast, action.now).progress >= 1
        ? { ...state, cast: null, result: { missed: true, q: state.cast.q } } : state;
    case "reel":
      return state.cast ? reel(state, action.now) : state;
    default:
      return state;
  }
}

/* ── 서버 판정(12월 13일 사용자 「서버로 옮겨야 하는 판정은 전부」) ─────────────
   미끼 · 바구니 · 기부 수는 캐릭터 가방 bag.fs = { b 미끼, k { 물고기 id: 마리 }, d 기부한 마리 } 에 둔다(저장 · 새로 고침에도 남는다).
   던지면 판정이 입질 시간과 낚을 것을 굴려 h.fc 에 두고, 찌 h.fsh = [x, y, 입질, 차례, 대기 ms, 낚을 것 번호] 로 화면에 알린다.
   화면은 그 값으로 타이밍 놀이를 하고 성공하면 { reel: 차례 } 를 보낸다. 판정은 걸린 시간이 놀이로 가능한 범위인지만 본다.
   shortcut: 타이밍 한 번 한 번은 화면이 본다(왕복 지연 때문에) — 시간 창 · 미끼 · 한 번 던지기에 한 번만으로 무한 획득은 막았다 */
export const CATCHES = [...FISHING_LOOT.map((l) => ({ ...l, tier: FISH_TIERS[0] })), ...FISH];   // 낚을 것 번호(찌 줄에 싣는다) — 뒤에만 더한다
const FS_MAX = 999999;                               // 미끼 · 바구니 · 기부 수 한도(정한 값)
const n0 = (v) => Math.max(0, Math.min(FS_MAX, Math.floor(Number(v) || 0)));
export function cleanFs(d) {
  if (!d || typeof d !== "object") return null;
  const k = {};
  FISH.forEach((f) => { const n = n0(d.k && d.k[f.id]); if (n) k[f.id] = n; });
  const fs = { b: n0(d.b), k, d: n0(d.d) };
  return fs.b || fs.d || Object.keys(k).length ? fs : null;
}
export const fsOf = (bag) => bag.fs || (bag.fs = { b: 0, k: {}, d: 0 });
// 놀이로 낚아챌 수 있는 가장 빠른 · 늦은 때(ms) — 첫 입질 + 박자마다 성공 칸 시작(0.32 + 0.08 씩) + 쉬는 틈
export function reelSpan(wait, tier) {
  let lo = wait, hi = wait;
  for (let i = 0; i < tier.hits; i++) {
    lo += (0.32 + (i % 3) * 0.08) * FISHING.beatMs + (i ? FISHING.settleMs : 0);
    hi += FISHING.beatMs + (i ? FISHING.settleMs : 0);
  }
  return [lo - FISHING.reelEarly, hi + FISHING.reelLate];
}
// 던지기 — 미끼 하나를 쓰고 입질 · 낚을 것을 굴린다. 실패 이유 글자 또는 null
export function fishCast(h, spot, now, squash, random = Math.random) {
  const fs = fsOf(h.bag);
  if (!inFishingWater(spot, squash) || !withinCastRange(h, spot, squash)) return "물가에 조금 더 가까이 가세요";
  if (!h.admin && fs.b <= 0) return "미끼가 없습니다";
  if (!h.admin) fs.b -= 1;
  const q = h.fq = ((h.fq || 0) % 9999) + 1, wait = biteWait(random()), c = rollCatch(random);
  h.fc = { q, at: now, wait, ci: CATCHES.findIndex((x) => x.id === c.id), ox: h.x, oy: h.y };
  h.fsh = [Math.round(spot.x), Math.round(spot.y), 0, q, wait, h.fc.ci];
  h.bag.v += 1;
  return null;
}
// 낚아채기 — 차례가 맞고 시간 창 안이고 제자리면 낚은 것을 돌려준다(한 번 던지기에 한 번)
export function fishReel(h, q, now, squash) {
  const c = h.fc;
  h.fc = null;
  if (!c || c.q !== q) return null;
  const item = CATCHES[c.ci];
  const [lo, hi] = reelSpan(c.wait, item.tier), dt = now - c.at;
  if (dt < lo || dt > hi) return null;
  if (Math.hypot(h.x - c.ox, (h.y - c.oy) / squash) > ICE_FISHING_MAP.moveCancel) return null;
  return item;
}
// 물고기 하나를 바구니에서 뺀다 — 없으면 null
export function takeFish(h, id) {
  const fs = fsOf(h.bag), fish = FISH.find((f) => f.id === id);
  if (!fish || !(fs.k[id] > 0)) return null;
  fs.k[id] -= 1; if (!fs.k[id]) delete fs.k[id];
  return fish;
}
