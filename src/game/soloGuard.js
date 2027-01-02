/* 솔로 아레나 「최후의 수호전」(1월 2일 사용자 「통합 개편안 v4」) — 해골 수호병 4기를 150초 지킨다. 수치는 soloData.js SOLO_GUARD · SOLO_ARMY · SOLO_WAVES.
   수호병과 공명석은 몹이 아니라 h.sa.g 안의 값이다 — 내 스킬이 잘못 맞지 않고 경기가 끝나면 함께 사라진다. 적만 몹(m.sa 4 군단병 · 5 저격병 · 6 돌격대장 · 7 군단장)이다.
   이 경기에만 쓰는 규칙이라 기존 직업 · 퀘스트의 수치와 기록은 건드리지 않는다 */
import { SOLO, SOLO_GUARD as SG, SOLO_ARMY, SOLO_WAVES, SOLO_LEVELS, SOLO_MODES } from './soloData.js';
import { clamp, put, aim, look, warn, show, strike, shoot, tickShots, sightTo, steady } from './soloFoe.js';

const KIND = { 4: SOLO_ARMY.grunt, 5: SOLO_ARMY.archer, 6: SOLO_ARMY.brute, 7: SOLO_ARMY.boss };
export const armyOf = (m) => KIND[m.sa];
export const GUARD_MSG = ['', '군단장이 나타났습니다', '돌격 지휘 — 직선을 비키세요', '파쇄 충격 — 원 밖으로 나가고 결계를 쓰세요', '군단 소집 — 양옆에서 군단병이 옵니다', '최후의 강습 — 결계를 아껴 두었다면 지금입니다'];
export const guardSpot = (i) => ({ x: SOLO.cx + SG.spots[i][0], y: SOLO.cy + SG.spots[i][1] });
const alive = (G) => G.al.filter((a) => a.hp > 0);
export const guardNew = (wv) => ({ wv, al: SG.spots.map((_, i) => ({ ...guardSpot(i), i, hp: SG.hp, w: 0, cd: 1 + i * 0.2 })), st: null, wc: 0, sc: 0, wt: 0, wi: 0, hold: 0, boss: 0, ms: 0, mt: 0, n: { kill: 0, block: 0, lure: 0 } });
const msg = (G, k, t = 3) => { G.ms = k; G.mt = t; };

/* ── 수호 결계 · 공명석 — 수호전 안에서만 쓰는 보조 기술 ── */
export function guardWard(E, g, h) {
  const S = h.sa, G = S.g; if (!G || S.ph !== 2 || h.down > 0 || G.wc > 0) return;
  const list = alive(G).filter((a) => E.dist(h.x, h.y, a.x, a.y) <= SG.ward.r);
  if (!list.length) return void E.say(g, h.map, h.x, h.y - 96, '범위 안에 수호병이 없습니다', '#e6cdb8');
  G.wc = SG.ward.cd; G.wt = SG.ward.t; list.forEach((a) => { a.w = 1; });
  show(E, g, h, S.map, 'claim', { x: h.x, y: h.y, r: SG.ward.r, c: '#b7dccb', snd: 'bless', t: 0.6, life: 0.6 });
}
// 공명석을 놓을 수 없는 까닭(없으면 빈 글) — 화면 미리보기도 같은 셈을 쓴다
export function stoneWhy(E, h, x, y) {
  const M = E.MAPS[h.map];
  if (!Number.isFinite(x) || !Number.isFinite(y)) return '자리를 다시 고르세요';
  if (E.dist(h.x, h.y, x, y) > SG.stone.reach) return '너무 멉니다';
  if (x < 40 || x > M.w - 40 || y < M.top + 10 || y > M.h - 40 || M.blocks.some((b) => E.dist(x, y, b.x, b.y) < b.r + 16)) return '막힌 자리입니다';
  if (SG.spots.some((_, i) => { const a = guardSpot(i); return E.dist(x, y, a.x, a.y) < 50; })) return '수호병과 겹칩니다';
  return '';
}
export function guardStone(E, g, h, req) {
  const S = h.sa, G = S.g; if (!G || S.ph !== 2 || h.down > 0 || G.sc > 0) return;
  const why = stoneWhy(E, h, req.x, req.y); if (why) return void E.say(g, h.map, h.x, h.y - 96, why, '#e6cdb8');
  G.sc = SG.stone.cd; G.st = { x: Math.round(req.x), y: Math.round(req.y), hp: SG.stone.hp, t: SG.stone.t };   // 하나만 — 있던 것은 사라진다
  g.mobs.forEach((m) => { if (m.sa > 3 && m.map === S.map) { m.think = 0; m.lured = 0; } });
  show(E, g, h, S.map, 'claim', { x: G.st.x, y: G.st.y, r: 120, c: '#e6cf98', snd: 'ckLight', t: 0.5, life: 0.5 });
}
function hurtAlly(E, g, h, a, n) {
  const S = h.sa, G = S.g; if (a.hp <= 0) return;
  if (a.w) { a.w = 0; G.n.block += 1; E.say(g, S.map, a.x, a.y - 78, '보호', '#bfe6d2'); show(E, g, h, S.map, 'block', { x: a.x, y: a.y, r: 60, c: '#b7dccb', snd: 'ckHit' }); return; }
  a.hp = Math.max(0, a.hp - n * SOLO_LEVELS[S.lv].ally); a.cd = Math.max(a.cd, 0.3);
  E.fx(g, S.map, { kind: 'sk_solo_pop', x: a.x, y: a.y - 26, r: 24, c: '#e0d4bb', t: 0.25, life: 0.25 });
  if (a.hp > 0) return;
  S.ev.push([Math.ceil(S.t), 'a']); show(E, g, h, S.map, 'boom', { x: a.x, y: a.y, r: 80, c: '#cfc4ad', snd: 'cannon' }, 2); E.say(g, S.map, a.x, a.y - 84, '수호병 전사', '#f0b6a2');
}
function hurtStone(E, g, h, n) {
  const S = h.sa, G = S.g; if (!G.st) return; G.st.hp -= n;
  E.fx(g, S.map, { kind: 'sk_solo_pop', x: G.st.x, y: G.st.y - 24, r: 22, c: '#e6cf98', t: 0.22, life: 0.22 });
  if (G.st.hp <= 0) stoneGone(E, g, h, '공명석 파괴');
}
function stoneGone(E, g, h, text) {
  const S = h.sa, s = S.g.st; S.g.st = null; E.say(g, S.map, s.x, s.y - 70, text, '#e6cf98');
  show(E, g, h, S.map, 'block', { x: s.x, y: s.y, r: 70, c: '#e6cf98', snd: 'ckHit' });
  g.mobs.forEach((m) => { if (m.sa > 3 && m.map === S.map) m.think = 0; });   // 바로 새 목표를 찾는다
}

/* ── 적 ── */
const GATE = { w: [-720, 0, 0, 190], e: [720, 0, 0, 190], n: [0, -360, 300, 0], s: [0, 400, 300, 0] };
function spawn(E, g, h, kind, side) {
  const K = SOLO_ARMY[kind], [x, y, rx, ry] = GATE[side], j = () => Math.random() * 2 - 1;
  const m = put(E, g, h, K.sa, 'wolf', SOLO.cx + x + j() * rx, SOLO.cy + y + j() * ry, Math.round(h.max * SOLO.hpMul * K.hp));
  Object.assign(m, { rad: K.rad, size: 1, cdn: { hit: 0.5 + Math.random(), rush: 1.5, shot: 0.6 + Math.random(), march: 4, crush: 2, muster: 9 }, act: null, think: 0, tg: null, ccFree: 0, side: Math.random() < 0.5 ? 1 : -1, fc: 1, lured: 0, ty0: 0 });
  return m;
}
const posOf = (G, h, t) => (!t ? null : t.k === 'a' ? (G.al[t.i].hp > 0 ? G.al[t.i] : null) : t.k === 's' ? G.st : h.down > 0 ? null : h);
function pickTarget(E, h, m, K, G) {
  if (K.lure && G.st && E.dist(m.x, m.y, G.st.x, G.st.y) <= SG.stone.lure) { if (!m.lured) { m.lured = 1; G.n.lure += 1; } return { k: 's' }; }
  const list = alive(G).map((a) => [E.dist(m.x, m.y, a.x, a.y) * (m.sa >= 6 ? 0.6 + a.hp / SG.hp * 0.4 : 1), { k: 'a', i: a.i }]);   // 돌격대장 · 군단장은 약해진 쪽을 더 노린다
  if (h.down <= 0 && m.sa !== 5 && E.notices(m, h) && E.dist(m.x, m.y, h.x, h.y) < 130) list.push([E.dist(m.x, m.y, h.x, h.y) * 1.4, { k: 'h' }]);   // 곁에서 길을 막으면 나를 친다
  return list.sort((a, b) => a[0] - b[0])[0]?.[1] || null;
}
function hitAt(E, g, h, m, t, K, mul = 1) { const G = h.sa.g; if (t.k === 'a') hurtAlly(E, g, h, G.al[t.i], K.ally * mul); else if (t.k === 's') hurtStone(E, g, h, K.stone * mul); }
function circle(E, g, h, m, x, y, r, ally, dmg, big, was) {   // 둥근 범위 — 수호병 · 공명석 · 나
  const S = h.sa, G = S.g;
  G.al.forEach((a) => { if (E.dist(x, y, a.x, a.y) <= r + 8) hurtAlly(E, g, h, a, ally); });
  if (G.st && E.dist(x, y, G.st.x, G.st.y) <= r) hurtStone(E, g, h, ally * 2);
  if (h.down <= 0 && E.dist(x, y, h.x, h.y) <= r + 8) strike(E, g, h, m, dmg); else if (was) { S.rc.dg += 1; E.say(g, h.map, h.x, h.y - 96, '회피', '#bfe0d0'); }
  show(E, g, h, S.map, big > 1 ? 'judge' : 'quake', { x, y, r, c: '#c98a74', snd: 'cannon' }, big);
}
function startLine(E, g, m, k, K, p) {
  const [ax, ay, d] = aim(E, m, p.x, p.y), len = Math.min(d + 70, 620); m.act = { k, t: K.wind, p: 'w', ax, ay, len, K, hit: new Set() };
  warn(E, g, m, { shape: 'line', ax, ay, r: len, half: K.half, wind: K.wind, big: m.sa === 7 ? 1 : 0, snd: 'click' });
}
function startRing(E, g, h, m, k, x, y, r, wind, o) { m.act = { k, t: wind, x, y, r, was: E.dist(x, y, h.x, h.y) <= r, ...o }; warn(E, g, m, { shape: 'ring', x, y, r, wind, big: o.big, snd: 'ckRay' }); }
const centerOf = (G) => { const L = alive(G), w = L.slice().sort((a, b) => a.hp - b.hp)[0] || { x: SOLO.cx, y: SOLO.cy }, near = L.filter((a) => a !== w).sort((a, b) => Math.hypot(a.x - w.x, a.y - w.y) - Math.hypot(b.x - w.x, b.y - w.y))[0] || w; return [(w.x + near.x) / 2, (w.y + near.y) / 2]; };   // 가장 약한 수호병과 그 곁 하나의 사이
function act(E, g, h, m, K, G, dt) {
  const a = m.act; a.t -= dt;
  if (a.k === 'hit') {
    if (a.t > 0) return; const p = posOf(G, h, a.tg), r = K.r;
    E.fx(g, m.map, { kind: 'sk_solo_arc', x: m.x, y: m.y - 20, ax: a.ax, ay: a.ay, r, c: '#c98a74', t: 0.22, life: 0.22, snd: 'slash' });
    if (p && p !== h && E.dist(m.x, m.y, p.x, p.y) <= r + 26) hitAt(E, g, h, m, a.tg, K);
    const d = E.dist(m.x, m.y, h.x, h.y); if (d <= r + 10 && (d < 30 || ((h.x - m.x) * a.ax + (h.y - m.y) / E.squash * a.ay) / d > 0.2)) strike(E, g, h, m, K.dmg);
    m.act = null; m.rec = 0.25; return;
  }
  if (a.k === 'shot') { if (a.t > 0) return; shoot(E, g, h, m, a.ax, a.ay, { ...K.shot, r: K.r + 120, d: K.dmg, fx: 'bolt' }, { c: '#d79a7c', al: K.ally }); m.act = null; m.rec = 0.3; return; }
  if (a.k === 'rush' || a.k === 'march') {
    if (a.p === 'w') { if (a.t > 0) return; a.p = 'd'; a.t = a.len / a.K.spd; E.fx(g, m.map, { kind: 'sk_solo_trail', x: m.x, y: m.y, ax: a.ax, ay: a.ay, r: a.len, half: a.K.half, c: '#c98a74', t: a.t + 0.25, life: a.t + 0.25, snd: 'dash' }); }
    const px = m.x, py = m.y, st = a.K.spd * Math.min(dt, a.t + dt); m.x += a.ax * st; m.y += a.ay * st * E.squash; E.keep(m, E.MAPS[m.map], 24); m.moving = 1;
    const hitOn = (o, pad) => E.dist(m.x, m.y, o.x, o.y) <= a.K.half + pad + st * 0.5;
    G.al.forEach((q) => { if (q.hp > 0 && !a.hit.has(q.i) && hitOn(q, 10)) { a.hit.add(q.i); hurtAlly(E, g, h, q, a.K.ally); } });
    if (G.st && !a.hit.has('s') && hitOn(G.st, 10)) { a.hit.add('s'); hurtStone(E, g, h, K.stone * 2); }
    if (!a.hit.has('h') && h.down <= 0 && hitOn(h, 6)) { a.hit.add('h'); strike(E, g, h, m, a.K.dmg); show(E, g, h, m.map, 'quake', { x: h.x, y: h.y, r: 70, c: '#c98a74' }, 1); }
    if (a.t > 0 && Math.hypot(m.x - px, (m.y - py) / E.squash) > st * 0.4) return;
    m.act = null; m.rec = 0.7; m.ex = 0.7; return;
  }
  if (a.k === 'crush') { if (a.t > 0) return; circle(E, g, h, m, a.x, a.y, a.r, a.ally, a.dmg, a.big, a.was); m.act = null; m.rec = 0.8; m.ex = 0.8; return; }
  if (a.k === 'muster') { if (a.t > 0) return; for (let i = 0; i < K.muster.n; i++) ['w', 'e'].forEach((s) => room(g, h) && spawn(E, g, h, 'grunt', s)); m.act = null; m.rec = 0.5; return; }
  if (a.k === 'final') {                            // 최후의 강습 — 약한 쪽을 먼저 치고 한가운데 전체를 덮는다
    if (a.t > 0) return; circle(E, g, h, m, a.x, a.y, a.r, a.ally, a.dmg, 2, a.was);
    if (a.n) { m.act = null; m.rec = 1.2; m.ex = 1.2; return; }
    const F = K.final.last; startRing(E, g, h, m, 'final', SOLO.cx, SOLO.cy, F.rad, F.wind, { ally: F.ally, dmg: F.dmg, big: 2, n: 1 });
  }
}
const room = (g, h) => g.mobs.filter((m) => !m.dead && m.sa > 3 && m.map === h.sa.map).length < SG.cap;
function bossMove(E, g, h, m, K, G, p) {            // 군단장이 쓸 기술 — 시간표는 대기 시간으로 섞인다
  const S = h.sa, ok = (k) => !(m.cdn[k] > 0);
  if (!m.fin && S.t <= K.final.left) { m.fin = 1; msg(G, 5, 4.5); const [x, y] = centerOf(G); startRing(E, g, h, m, 'final', x, y, K.final.rad, K.final.wind, { ally: K.final.ally, dmg: K.final.dmg, big: 2 }); return true; }
  if (ok('crush')) { m.cdn.crush = K.crush.cd; msg(G, 3); const [x, y] = centerOf(G); startRing(E, g, h, m, 'crush', x, y, K.crush.rad, K.crush.wind, { ally: K.crush.ally, dmg: K.crush.dmg, big: 1 }); return true; }
  if (ok('march') && p && E.dist(m.x, m.y, p.x, p.y) > 110) { m.cdn.march = K.march.cd; msg(G, 2); startLine(E, g, m, 'march', K.march, p); return true; }
  if (ok('muster') && S.t > K.final.left + 4) { m.cdn.muster = K.muster.cd; msg(G, 4); m.act = { k: 'muster', t: K.muster.wind }; E.fx(g, m.map, { kind: 'sk_solo_call', x: m.x, y: m.y, r: 90, c: '#c98a74', fid: `sa${m.id}`, t: K.muster.wind, life: K.muster.wind, text: '군단 소집', snd: 'ckRay' }); return true; }
  return false;
}
function armyMind(E, g, h, m, army, dt) {
  const S = h.sa, G = S.g, K = armyOf(m), sq = E.squash; m.calm = 0; m.moving = 0;
  if (m.sa >= 6) steady(g, m);
  for (const k in m.cdn) m.cdn[k] = Math.max(0, m.cdn[k] - dt);
  for (const k of ['rec', 'ex']) m[k] = Math.max(0, (m[k] || 0) - dt);
  if (!E.tick(g, m, dt) || m.dead) { if (m.act && !m.dead && m.act.k !== 'final') { m.act = null; E.cut(g, m.map, `sa${m.id}`); } return; }
  if (m.act) return act(E, g, h, m, K, G, dt);      // 시작한 공격은 유인되지 않는다
  if (m.kbT > 0 || m.rec > 0) return;
  m.think -= dt; if (m.think <= 0 || !posOf(G, h, m.tg)) { m.think = 0.4; m.tg = pickTarget(E, h, m, K, G); }
  const p = posOf(G, h, m.tg); if (m.sa === 7 && bossMove(E, g, h, m, K, G, p)) return;
  if (!p) return;
  const [ax, ay, d] = aim(E, m, p.x, p.y);
  if (K.rush && !(m.cdn.rush > 0) && d >= K.rush.min && d <= K.rush.max) { m.cdn.rush = K.rush.cd; return startLine(E, g, m, 'rush', K.rush, p); }
  if (K.shot) {
    if (d <= K.r && sightTo(E, m, p.x, p.y, 6)) { if (m.cdn.shot > 0) return; m.cdn.shot = K.cd; m.act = { k: 'shot', t: K.wind, ax, ay }; return warn(E, g, m, { shape: 'line', ax, ay, r: Math.min(d, 230), half: K.shot.rad, wind: K.wind, soft: 1 }); }
  } else if (d <= K.r + 4) { if (m.cdn.hit > 0) return; m.cdn.hit = K.cd; m.act = { k: 'hit', t: K.wind, ax, ay, tg: m.tg }; return warn(E, g, m, { shape: 'arc', ax, ay, r: K.r, h: 1.2, wind: K.wind, soft: m.sa === 4 ? 1 : 0 }); }
  let [ux, uy] = E.steer(m, E.MAPS[m.map], p, ax, ay, clamp(d, 60, 400), dt);
  army.forEach((o) => { if (o !== m) { const ex = m.x - o.x, ey = (m.y - o.y) / sq, e = Math.hypot(ex, ey) || 1, r = K.rad + o.rad; if (e < r) { ux += ex / e * (1 - e / r) * 1.4; uy += ey / e * (1 - e / r) * 1.4; } } });   // 서로 겹치지 않게 벌린다
  const v = K.spd * (m.slow > 0 ? 0.6 : 1) * (m.ps > 0 ? 1 - m.psA : 1); m.x += ux * v * dt; m.y += uy * v * dt * sq; E.keep(m, E.MAPS[m.map], 20); m.moving = 1; look(m, ux, uy);
}

/* ── 한 틱 — 끝났으면 [결과, 까닭] 을 돌려준다 ── */
export function tickGuard(E, g, h, dt) {
  const S = h.sa, G = S.g, el = SOLO_MODES[S.md].time - S.t, W = SOLO_WAVES[G.wv].list, L = SOLO_LEVELS[S.lv];
  for (const k of ['wc', 'sc', 'wt', 'mt', 'hold']) G[k] = Math.max(0, G[k] - dt);
  if (G.wt <= 0) G.al.forEach((a) => { a.w = 0; });
  if (G.st && (G.st.t -= dt) <= 0) stoneGone(E, g, h, '공명석 소멸');
  while (G.wi < W.length && el >= W[G.wi][0] && !(G.hold > 0)) {
    if (!room(g, h)) { G.hold = 1; break; }          // 너무 많으면 잠깐 미룬다
    const [, side, kind, n] = W[G.wi++]; for (let i = 0; i < Math.max(1, Math.round(n * (kind === 'brute' ? 1 : L.foes))) && room(g, h); i++) spawn(E, g, h, kind, side);
  }
  if (!G.boss && el >= SG.bossAt) { const m = spawn(E, g, h, 'boss', 'n'); m.cdn.crush = 2.5; G.boss = m.id; msg(G, 1); show(E, g, h, S.map, 'judge', { x: m.x, y: m.y, r: 130, c: '#c98a74', snd: 'cannon' }, 2); }
  const army = g.mobs.filter((m) => !m.dead && m.sa > 3 && m.map === S.map);
  G.al.forEach((a) => {                             // 수호병 — 곁의 적을 천천히 거든다
    if (a.hp <= 0 || (a.cd -= dt) > 0) return; const m = army.filter((o) => !o.dead && E.dist(a.x, a.y, o.x, o.y) <= SG.ally.r).sort((p, q) => p.hp - q.hp)[0]; if (!m) return;
    a.cd = SG.ally.cd; a.ax = m.x < a.x ? -1 : 1; m.hp -= h.max * SG.ally.dmg; m.flash = 0.1;
    E.fx(g, S.map, { kind: 'sk_solo_arc', x: a.x, y: a.y - 20, ax: a.ax, ay: 0, r: 70, c: '#d9d2bd', t: 0.2, life: 0.2, snd: 'slash' }); if (m.hp <= 0) E.kill(g, m, -1);
  });
  army.forEach((m) => { if (!m.dead) armyMind(E, g, h, m, army, dt); });
  tickShots(E, g, h, dt, (s) => {
    if (!s.al) return false; const a = G.al.find((q) => q.hp > 0 && E.dist(s.x, s.y, q.x, q.y) <= s.r + 14); if (a) { hurtAlly(E, g, h, a, s.al); return true; }
    if (G.st && E.dist(s.x, s.y, G.st.x, G.st.y) <= s.r + 14) { hurtStone(E, g, h, s.al); return true; } return false;
  });
  const n = alive(G).length; S.sp = [n, 0];
  if (n < SG.need) return [0, 3];
  if (h.down > 0) return [0, 4];
  return S.t <= 0 ? [1, 5] : null;
}
export function guardKill(E, g, h, m) { const G = h.sa.g; G.n.kill += 1; if (m.sa === 7) { h.sa.ev.push([Math.ceil(h.sa.t), 'b']); msg(G, 0, 0); } }

/* ── 주고받기 ── */
const r1 = (v) => Math.round(v * 10) / 10;
export const packGuard = (G) => (G ? [G.al.map((a) => [Math.ceil(a.hp), a.w, a.ax === -1 ? -1 : 1]), G.st ? [G.st.x, G.st.y, Math.ceil(G.st.hp), r1(G.st.t)] : 0, r1(G.wc), r1(G.sc), r1(G.wt), G.mt > 0 ? G.ms : 0, G.wv, G.n.kill, G.n.block, G.n.lure] : 0);
export function applyGuard(v) {
  if (!Array.isArray(v)) return null; const [al, st, wc, sc, wt, ms, wv, kill, block, lure] = v;
  return { al: al.map(([hp, w, ax], i) => ({ ...guardSpot(i), i, hp, w, ax })), st: st ? { x: st[0], y: st[1], hp: st[2], t: st[3] } : null, wc, sc, wt, ms, mt: ms ? 1 : 0, wv, n: { kill, block, lure } };
}
