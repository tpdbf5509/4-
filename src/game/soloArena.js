/* 솔로 아레나 규칙(1월 2일 사용자 「통합 개편안 v4」, 테스트 서버) — 경기 흐름 · 무작위 배정 · 점수 · 정리. 수치는 soloData.js, 상대 판단은 soloFoe.js, 수호전은 soloGuard.js.
   경기 하나 = 영웅의 h.sa 하나 + 그 사람 자리의 맵(solo-<맵>-<자리>). 상대와 사냥 대상은 몹(m.sa 1 상대 · 2 일반 · 3 정예 · 4~7 군단)이라 모든 직업 스킬이 그대로 맞는다.
   승패 · 피해는 모두 서버가 정한다. 보상 · 기록 · 순위는 주지 않는다. E 는 rpg.js 가 넘기는 공용 함수 묶음(soloEngine) */
import { SOLO, SOLO_MODES, SOLO_ZONE, SOLO_HUNT, SOLO_LEVELS, SOLO_FOES, SOLO_EXPOSE, SOLO_MAPS, SOLO_RINGS, SOLO_FORT, SOLO_WAVES, SOLO_GUARD, soloMapId } from './soloData.js';
import { DUEL } from './duelBalance.js';
import { clamp, mode, put, preyOf, inRing, sightTo, strike, show, warn, tickShots, tickHaz, foeMind, foeStop, foeGuard } from './soloFoe.js';
import { guardNew, guardWard, guardStone, guardKill, tickGuard, packGuard, applyGuard } from './soloGuard.js';

const PH = { intro: 0, count: 1, play: 2, end: 3 };
const at = (side, y = 0) => [SOLO.cx + side * SOLO.spawn, SOLO.cy + y];
const int = (v, n) => (Number.isInteger(v) && v >= 0 && v < n ? v : -1);
export const soloBusy = (h) => !!h?.sa && h.sa.ph !== PH.play;        // 상대 소개 · 카운트다운 · 결과 — 걷지도 싸우지도 못한다
export const soloFrozen = (g) => g.heroes.filter(soloBusy).map((h) => h.sa.map);
const foeOf = (g, S) => g.mobs.find((m) => m.id === S.fid && !m.dead);

/* ── 들어가기 · 나가기 ── */
export function soloWhy(E, g, h) {                  // 들어갈 수 없는 까닭(없으면 빈 글)
  const M = h && E.MAPS[h.map];
  if (!g.test) return '아직 열리지 않았습니다';
  if (!h || !h.loaded || !M) return '접속을 마친 뒤 들어갈 수 있습니다';
  if (h.sa) return '이미 경기 중입니다';
  if (h.down > 0) return '일어난 뒤 들어갈 수 있습니다';
  if (h.dvs >= 0 || h.duelInv || E.trading(h)) return '결투나 거래를 마친 뒤 들어갈 수 있습니다';
  if (!M.safe || M.story || M.race) return '광장이나 마을에서 들어갈 수 있습니다';
  return '';
}
// 경기 하나의 것을 모두 거둔다 — 몹 · 탄 · 장판 · 예약 타격 · 소환수 · 상태 이상 · 연출. 이 사람 맵과 이 사람 예약만 건드린다
function wipe(E, g, h, map) { g.mobs = g.mobs.filter((m) => m.map !== map); E.clear(g, h, map); }
// 상대 · 전장 추첨 — 직전과 똑같은 조합은 잘 나오지 않는다. 수호전은 전장이 하나라 적 배치를 바꾼다
export function soloDraw(md, last, rnd = Math.random) {
  const pick = (n) => Math.floor(rnd() * n), guard = SOLO_MODES[md].id === 'guard';
  const one = () => (guard ? { fo: 0, mp: SOLO_FORT, wv: pick(SOLO_WAVES.length) } : { fo: pick(SOLO_FOES.length), mp: pick(SOLO_RINGS), wv: 0 });
  let d = one(); const same = () => last && last.fo === d.fo && last.mp === d.mp && last.wv === d.wv;
  if (same() && rnd() >= SOLO.again) for (let i = 0; i < 8 && same(); i++) d = one();
  return d;
}
function start(E, g, h, q, back) {
  const fix = q.fix && (g.soloDev || h.admin) ? q.fix : null;   // 같은 조건 재현 — 개발 시험 전용
  const D = { ...soloDraw(q.md, h.soloLast), ...(fix || {}) }, M = SOLO_MODES[q.md], map = soloMapId(D.mp, h.pi); h.soloLast = D;
  if (h.sa) wipe(E, g, h, h.sa.map); wipe(E, g, h, map);
  h.sa = { md: q.md, mp: D.mp, fo: D.fo, lv: q.lv, map, ph: PH.intro, t: SOLO.intro, sp: M.id === 'guard' ? [4, 0] : [0, 0], ac: [0, 0], fid: -1, ft: 0, gd: 0, z: 0, ow: 0, wv: 0, hw: 0, un: 0, shots: [], haz: [],
    rc: { dg: 0, br: 0, ko: 0, dn: 0, tk: 0, hold: 0, mob: 0, elite: 0 }, ev: [], rs: -1, why: 0, back, q, g: M.id === 'guard' ? guardNew(D.wv) : null };
  const [x, y] = h.sa.g ? [SOLO.cx, SOLO.cy] : at(-1);
  E.move(g, h, map, [x, y]); h.dir = 1; h.down = 0;
  E.fresh(g, h, !back.fresh); back.fresh = 1;
  if (!h.sa.g) spawnFoe(E, g, h);
}
// 경기장을 떠난다 — 체력 · 스킬 대기 · 자리를 들어오기 전으로 되돌린다. moved 는 이미 다른 맵으로 옮겨진 때
export function soloLeave(E, g, h, moved) {
  const S = h.sa; if (!S) return;
  h.sa = null; wipe(E, g, h, S.map);
  E.back(g, h, S.back); h.down = 0;
  if (!moved) E.move(g, h, S.back.map, [S.back.x, S.back.y]);
  h.hp = clamp(Math.round(h.max * S.back.hp), 1, h.max);
}
export function soloInput(E, g, pi, req) {
  const h = g.heroes[pi]; if (!h || !req || typeof req !== 'object') return;
  const S = h.sa;
  if (req.op === 'start') {
    const why = soloWhy(E, g, h); if (why) return void E.sys(g, pi, `솔로 아레나 — ${why}.`);
    const q = { md: int(req.md, SOLO_MODES.length), lv: int(req.lv, SOLO_LEVELS.length) }; if (q.md < 0 || q.lv < 0) return;
    if (req.fix && typeof req.fix === 'object') { const f = {}, put1 = (k, n) => { const v = int(req.fix[k], n); if (v >= 0) f[k] = v; }; if (SOLO_MODES[q.md].id === 'guard') put1('wv', SOLO_WAVES.length); else { put1('fo', SOLO_FOES.length); put1('mp', SOLO_RINGS); } q.fix = f; }
    return start(E, g, h, q, { map: h.map, x: Math.round(h.x), y: Math.round(h.y), hp: h.max > 0 ? h.hp / h.max : 1, ...E.keepState(h) });
  }
  if (!S) return;
  if (req.op === 'again' && S.ph === PH.end) return start(E, g, h, S.q, S.back);   // 재경기 — 같은 경기 · 난이도, 상대와 전장은 새로 뽑는다
  if (req.op === 'ward') return guardWard(E, g, h);
  if (req.op === 'stone') return guardStone(E, g, h, req);
  if (req.op === 'leave') soloLeave(E, g, h);       // 언제든 나갈 수 있다. 경기 중이면 기록 없이 끝난다
}

/* ── 상대 · 사냥 대상 세우기 ── */
function spawnFoe(E, g, h) {
  const S = h.sa, m = put(E, g, h, 1, 'wolf', ...at(1), Math.round(h.max * SOLO.hpMul));
  Object.assign(m, { rad: 22, size: 1, ty0: S.fo, ax: -1, cdn: {}, gap: 0.3, think: 0, see: [h.x, h.y], pv: [0, 0], seeT: 0, seen: h.cast, al: 0, side: Math.random() < 0.5 ? 1 : -1, gd: SOLO.guard, ex: 0, st: 0, wh: 0, wm: 1, act: null, ccFree: 0, go: null, fc: 1, ulted: 0 });
  S.fid = m.id;
}
function spawnWave(E, g, h) {
  const S = h.sa, L = SOLO_MAPS[S.mp].hunt, hp = h.max * SOLO.hpMul; S.wv += 1;
  const turn = S.wv % 3, spots = S.wv === 1 ? [L[0], L[1]] : S.wv % 2 ? [L[turn], L[(turn + 1) % 3], L[2]] : [L[turn], L[(turn + 1) % 3]];   // 물결마다 다른 구역에 좌우 짝으로
  for (const s of [-1, 1]) for (const [x, y] of spots) put(E, g, h, 2, SOLO_HUNT.type.mob, SOLO.cx + x * -s, SOLO.cy + y, hp * SOLO_HUNT.hp.mob);
  if (S.wv % 2 === 0) put(E, g, h, 3, SOLO_HUNT.type.elite, SOLO.cx, SOLO.cy, hp * SOLO_HUNT.hp.elite);   // 두 물결에 한 번, 교전 구역 한가운데
}
const event = (S, k) => { S.ev.push([Math.max(0, Math.ceil(S.t)), k]); if (S.ev.length > 12) S.ev.shift(); };

/* ── 내가 준 피해 — hitMob 이 계산한 값을 결투와 같은 셈으로 바꾼다(배율 → 시전별 상한) ── */
export function soloTake(E, g, h, m, raw, o) {
  const S = h?.sa, no = (t, c = '#e6cdb8') => { if (m.numT <= 0) { E.say(g, m.map, m.x, m.y - 84, t, c); m.numT = 0.3; } return 0; };
  if (!S || S.ph !== PH.play || m.own !== h.pi || m.map !== S.map || h.down > 0) return 0;
  if (o.basic && !o.side && soloShut(E, h, m.x, m.y)) return no('막힘');   // 평타 · 직선 공격은 장애물을 지나지 못한다. 땅에 떨어지는 범위 기술은 넘어간다
  if (m.sa === 1 && mode(S) === 'hunt' && !(inRing(E, h) && inRing(E, m))) return no('교전 구역 밖');
  S.gd = 0;                                         // 공격하면 내 보호가 풀린다
  if (m.gd > 0) return no('보호', '#cfe6ff');
  const c = h.cast || E.cast(h), job = E.hidden(h), ranged = o.basic && c.basic && DUEL.rangedBasic.jobs.includes(job), jm = DUEL.jobMul[job] ?? 1;
  let dmg = raw * jm * DUEL.dmgMul * (E.blood(h) ? DUEL.bloodMul : 1) * (ranged ? DUEL.rangedBasic.mul : 1);
  if (!o.dot && !o.side) dmg = Math.max(dmg, h.max * (m.sa > 3 ? SOLO_GUARD.minHit : SOLO.minHit));
  const pct = c.pct ?? (c.basic ? (ranged ? DUEL.rangedBasic.pct : DUEL.basicPct) : c.sid === 'ult' ? DUEL.ultPct : DUEL.skillPct);
  const spent = c.duelSpent || (c.duelSpent = {}), key = `sa:${m.id}`;
  dmg = Math.min(dmg, Math.max(0, pct * jm * h.max - (spent[key] || 0)));
  if (dmg <= 0) return 0;
  spent[key] = (spent[key] || 0) + dmg;
  if (c.sw) dmg *= DUEL.bloodSwordMul;
  if (m.ex > 0) { dmg *= SOLO_EXPOSE; if (m.sa === 1 && !c[key]) { c[key] = 1; S.rc.br += 1; } }   // 큰 기술 뒤 빈틈
  if (m.sa === 1 && !((dmg = foeGuard(E, g, h, m, dmg)) >= 1)) return 0;
  dmg = Math.max(1, Math.round(dmg)); m.dm[0] += Math.min(dmg, m.hp);
  return dmg;
}
export const soloShut = (E, h, x, y) => !!h?.sa && !sightTo(E, h, x, y);   // 나와 그 자리 사이를 장애물이 가리나
export const soloWall = (M, x, y, dist) => !!M?.solo && M.blocks.some((b) => b.k !== 'pit' && dist(x, y, b.x, b.y) < b.r);   // 투사체가 장애물에 닿았나
// 상대나 사냥 대상이 쓰러졌다 — 보상 없이 점수만 모아 둔다(같은 순간의 점수는 tick 끝에서 한 번에 견준다)
export function soloKill(E, g, m) {
  const h = g.heroes[m.own], S = h?.sa; m.dead = true; m.hp = 0;
  E.fx(g, m.map, { kind: 'sk_solo_pop', x: m.x, y: m.y - 20, r: m.sa === 1 || m.sa === 7 ? 52 : 30, c: m.sa === 1 ? SOLO_FOES[m.ty0].color : '#c3c9a4', t: 0.45, life: 0.45, snd: 'crit' });
  if (!S || S.ph !== PH.play || S.map !== m.map) return;
  if (m.sa > 3) { E.cut(g, m.map, `sa${m.id}`); return guardKill(E, g, h, m); }
  if (m.sa === 1) {
    foeStop(E, g, h, m, true); S.ft = SOLO.respawn; S.rc.ko += 1; event(S, 'k'); if (mode(S) === 'clash') S.ac[0] += 1;
    show(E, g, h, m.map, 'boom', { x: m.x, y: m.y, r: 110, c: SOLO_FOES[m.ty0].color, snd: 'boom' }, 1); return E.say(g, m.map, m.x, m.y - 100, '격파!', '#f2d9a0');
  }
  const el = m.sa === 3, pt = SOLO_HUNT.pt[el ? 'elite' : 'mob'], who = Math.abs(m.dm[0] - m.dm[1]) < 1e-6 ? -1 : m.dm[0] > m.dm[1] ? 0 : 1;   // 유효 피해가 똑같으면 아무도 얻지 않는다
  if (el) E.cut(g, m.map, `sa${m.id}`);
  if (who >= 0) S.ac[who] += pt;
  if (who === 0) S.rc[el ? 'elite' : 'mob'] += 1;
  if (el) event(S, who === 0 ? 'e' : who === 1 ? 'f' : 'g');
  E.say(g, m.map, m.x, m.y - 70, who < 0 ? '동률' : who === 0 ? `+${pt}` : `상대 +${pt}`, who === 0 ? '#e9dca8' : '#d9b3a6');
}
// 내가 쓰러졌다(hurtHero) · 다시 일어난다(stepHeroes)
export function soloDown(h) { const S = h.sa; if (S?.ph !== PH.play) return; S.rc.dn += 1; event(S, 'd'); if (mode(S) === 'clash') S.ac[1] += 1; }
export function soloRise(E, g, h) { E.fresh(g, h); h.down = 0; if (h.sa.ph !== PH.play || h.sa.g) return; E.move(g, h, h.sa.map, at(-1)); h.dir = 1; h.sa.gd = SOLO.guard; }

/* ── 사냥 대상 — 제자리 둘레를 천천히 돈다. 정예는 가까이 온 쪽을 예고 뒤에 내려친다 ── */
function preyStep(E, g, h, m, foe, dt) {
  m.calm = 0; if (!E.tick(g, m, dt) || m.dead) { if (m.act) { m.act = null; E.cut(g, m.map, `sa${m.id}`); } return; }
  if (m.sa === 3) {
    const T = SOLO_HUNT.slam; m.slam = Math.max(0, (m.slam ?? 2) - dt);
    if (m.act) {
      if ((m.act.t -= dt) > 0) return; const { x, y } = m.act, inn = (o) => E.dist(x, y, o.x, o.y) <= T.r + 8; m.act = null; m.slam = T.cd;
      if (h.down <= 0 && inn(h)) strike(E, g, h, m, T.dmg); if (foe && inn(foe) && !(foe.gd > 0)) { foe.hp -= h.max * T.dmg * SOLO.take; foe.flash = 0.12; if (foe.hp <= 0) E.kill(g, foe, -1); }
      return show(E, g, h, m.map, 'quake', { x, y, r: T.r, c: '#b79ab5', snd: 'cannon' }, 1);
    }
    if (!(m.slam > 0) && [h.down > 0 ? null : h, foe].some((o) => o && E.dist(m.x, m.y, o.x, o.y) < T.near)) { m.act = { k: 'slam', t: T.wind, x: m.x, y: m.y }; m.moving = 0; return warn(E, g, m, { shape: 'ring', r: T.r, wind: T.wind, snd: 'click' }); }
  }
  m.t -= dt; if (m.t <= 0) { m.t = 0.8 + Math.random() * 1.4; const a = Math.random() * 6.28, far = E.dist(m.x, m.y, m.hx, m.hy) > 60, v = m.sa === 3 ? 26 : 40; m.vx = far ? Math.sign(m.hx - m.x) * v : Math.cos(a) * v; m.vy = far ? Math.sign(m.hy - m.y) * v : Math.sin(a) * v; m.moving = Math.random() < 0.7 ? 1 : 0; }
  if (m.moving) { m.x += m.vx * dt; m.y += m.vy * dt * E.squash; if (Math.abs(m.vx) > 4) m.ax = m.vx < 0 ? -1 : 1; E.keep(m, E.MAPS[m.map], 16); }
}

/* ── 한 틱 ── */
function end(E, g, h, rs, why) {
  const S = h.sa; wipe(E, g, h, S.map); S.ph = PH.end; S.rs = rs; S.why = why; S.shots = []; S.haz = []; h.hold = []; h.fire = false; if (S.g) S.g.st = null;
  E.fx(g, S.map, { kind: 'flash', x: h.x, y: h.y, t: 0.01, life: 0.01, snd: rs === 1 ? 'win' : 'click', who: h.pi });
}
export function tickSolo(E, g, dt) {
  g.mobs = g.mobs.filter((m) => !m.sa || (g.heroes[m.own]?.who === m.saOwner && g.heroes[m.own]?.sa?.map === m.map));   // 주인이 떠난 경기의 상대는 치운다
  g.heroes.forEach((h) => {
    const S = h?.sa; if (!S) { if (h && E.MAPS[h.map]?.solo) E.move(g, h, 'plaza', E.MAPS.plaza.spawn); return; }
    if (h.map !== S.map) return soloLeave(E, g, h, true);   // 관리자 이동 · 소환으로 밖에 나갔다 — 기록 없이 끝난다
    if (S.ph === PH.end) return;
    S.t = Math.max(0, S.t - dt);
    if (S.ph === PH.intro) { if (S.t <= 0) { S.ph = PH.count; S.t = SOLO.count; } return; }
    if (S.ph === PH.count) { if (S.t <= 0) { S.ph = PH.play; S.t = SOLO_MODES[S.md].time; S.gd = 0; } return; }
    play(E, g, h, S, dt);
  });
}
function play(E, g, h, S, dt) {
  const M = SOLO_MODES[S.md], el = M.time - S.t;
  S.gd = Math.max(0, S.gd - dt);
  if (S.g) { const r = tickGuard(E, g, h, dt); return r ? end(E, g, h, ...r) : undefined; }
  let m = foeOf(g, S);
  if (!m && S.ft > 0) { S.ft -= dt; if (S.ft <= 0) { S.ft = 0; spawnFoe(E, g, h); m = foeOf(g, S); } }
  if (M.id === 'hunt') { if (!preyOf(g, S).length && (S.hw -= dt) <= 0) { S.hw = SOLO_HUNT.gap; spawnWave(E, g, h); } preyOf(g, S).forEach((o) => preyStep(E, g, h, o, foeOf(g, S), dt)); m = foeOf(g, S); }
  if (m) foeMind(E, g, h, m, dt);
  tickShots(E, g, h, dt); tickHaz(E, g, h, dt);
  m = foeOf(g, S);
  if (M.id === 'zone') zoneTick(E, g, h, S, m, el, dt);
  // 이 틱에 얻은 점수를 한 번에 더하고 목표를 견준다 — 동시에 닿으면 무승부
  S.sp[0] += S.ac[0]; S.sp[1] += S.ac[1]; S.ac = [0, 0];
  const a = S.sp[0] >= M.goal - 1e-6, b = S.sp[1] >= M.goal - 1e-6;
  if (a || b) return end(E, g, h, a && b ? 2 : a ? 1 : 0, 1);
  if (S.t <= 0) { const p = S.sp.map((v) => Math.floor(v + 1e-6)); end(E, g, h, p[0] === p[1] ? 2 : p[0] > p[1] ? 1 : 0, 2); }
}
function zoneTick(E, g, h, S, m, el, dt) {
  const mv = SOLO_ZONE.moves, z = mv.filter((t) => el >= t).length, nx = mv.find((t) => t > el);
  if (z !== S.z) { S.z = z; S.ow = 0; event(S, 'z'); }
  S.zw = nx !== undefined && nx - el <= SOLO_ZONE.warn ? 1 : 0;
  const [zx, zy] = SOLO_MAPS[S.mp].zones[S.z], x = SOLO.cx + zx, y = SOLO.cy + zy, inside = (o) => E.dist(o.x, o.y, x, y) <= SOLO_ZONE.r;
  const me = h.down <= 0 && inside(h), foe = !!m && inside(m), was = S.zs; S.zs = me && foe ? 3 : me ? 1 : foe ? 2 : 0;   // 0 빔 · 1 나 · 2 상대 · 3 겨루는 중
  if (me !== foe) { S.ac[me ? 0 : 1] += SOLO_ZONE.per * dt; if (me) S.rc.hold += dt; }
  if (S.zs === 3 && was !== 3) E.say(g, S.map, x, y - SOLO_ZONE.r * 0.9, '점령 방해', '#e9d3a0');
  if ((S.zs === 1 || S.zs === 2) && S.ow !== S.zs) {   // 주인이 바뀌었다 — 빼앗은 것이면 더 크게 알린다
    const took = S.ow > 0; S.ow = S.zs; if (took) { event(S, me ? 'r' : 'l'); if (me) S.rc.tk += 1; }
    E.say(g, S.map, x, y - SOLO_ZONE.r * 0.9, me ? (took ? '탈환!' : '점령') : took ? '거점을 빼앗겼습니다' : '상대 점령', me ? '#bfe0ee' : '#eab7a4');
    show(E, g, h, S.map, 'claim', { x, y, r: SOLO_ZONE.r, c: me ? '#9fc0d6' : '#d69a86', snd: me ? 'bless' : 'click', t: 0.6, life: 0.6 }, took ? 1 : 0);
  }
}

/* ── 주고받기 — 영웅 줄 84 · 몹 줄 26 ── */
const r1 = (v) => Math.round(v * 10) / 10;
export const packSolo = (h) => { const S = h.sa; return S ? [S.md, S.mp, S.fo, S.lv, S.ph, r1(S.t), S.sp.map((v) => Math.floor(v + 1e-6)), r1(S.ft), S.gd > 0 ? 1 : 0, S.z, S.zw ? 1 : 0, S.zs || 0, S.rs, S.why, S.ph === PH.end ? S.ev.slice(-3) : 0, S.fid, S.ph === PH.end ? [S.rc.dg, S.rc.br, S.rc.ko, S.rc.dn, S.rc.tk, Math.round(S.rc.hold), S.rc.mob, S.rc.elite] : 0, packGuard(S.g)] : 0; };
export function applySolo(h, v) {
  if (!Array.isArray(v)) { h.sa = null; return; }
  const [md, mp, fo, lv, ph, t, sp, ft, gd, z, zw, zs, rs, why, ev, fid, rc, G] = v, [dg, br, ko, dn, tk, hold, mob, elite] = rc || [];
  h.sa = { md, mp, fo, lv, ph, t, sp, ft, gd, z, zw, zs, rs, why, ev: ev || [], fid, rc: rc ? { dg, br, ko, dn, tk, hold, mob, elite } : null, g: applyGuard(G), map: soloMapId(mp, h.pi), shown: 1 };
}
// 상태 비트 — 1 보호 2 막기 4 빈틈 8 기술 쓰는 중 16 피하는 중 32 마력 방벽 64 뛰어오름
export const packSoloMob = (m) => [m.sa, m.own, (m.gd > 0 ? 1 : 0) | (m.st > 0 ? 2 : 0) | (m.ex > 0 ? 4 : 0) | (m.act ? 8 : 0) | (m.iv > 0 ? 16 : 0) | (m.wh > 0 ? 32 : 0) | (m.hop ? 64 : 0), m.fc || 0, m.ty0 || 0];
export function applySoloMob(m, v) {
  if (!v) { delete m.sa; return; }
  [m.sa, m.own, m.sf, m.fc, m.ty0] = v; if (m.sa === 1) { m.rad = 22; m.size = 1; }
}
// 그림이 보는 상태 비트 — 판정하는 쪽은 바로 셈하고 손님은 받은 값을 쓴다
export const soloBits = (m) => (m.cdn || m.act ? packSoloMob(m)[2] : m.sf || 0);
