/* 솔로 아레나 직업형 상대 — 검투사 · 대마법사 · 수호기사 · 기동 암살자(1월 2일 사용자 「통합 개편안 v4」). 기술 표는 soloData.js SOLO_FOES.
   기술 하나 = 차례로 도는 단계(steps). 모든 피해에는 예고가 먼저 나가고, 난이도는 보는 늦음 · 생각 간격 · 이어 치기 · 회피 몫만 바꾼다.
   내 입력을 미리 읽지 않는다 — 이미 나온 큰 기술을 보고(react 초 뒤) 대응한다. 위쪽의 때리기 · 탄 · 장판 함수는 수호전(soloGuard.js)도 쓴다 */
import { SOLO, SOLO_MODES, SOLO_ZONE, SOLO_HUNT, SOLO_LEVELS, SOLO_FOES, SOLO_MAPS } from './soloData.js';

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const mode = (S) => SOLO_MODES[S.md].id;
const KICK = [0, 0.16, 0.34];                       // 큰 기술일수록 화면이 더 흔들린다(설정으로 끌 수 있다)
const skillOf = (F, k) => (k === 'hit' ? F.hit : F.skills[k]);
export const inRing = (E, o) => E.dist(o.x, o.y, SOLO.cx, SOLO.cy) <= SOLO_HUNT.ring;   // 사냥 경쟁전 — 이 안에서만 서로 피해를 준다
// 상대 · 사냥 대상 · 군단을 세운다
export const put = (E, g, h, kind, type, x, y, hp) => {
  const m = E.body(g.nextId++, -1, type, 0, 1, h.sa.map, x, y);
  Object.assign(m, { sa: kind, own: h.pi, saOwner: h.who, max: hp, hp, dmg: 0, xp: 0, coin: 0, dm: [0, 0], sf: 0 });
  E.keep(m, E.MAPS[m.map], 20); g.mobs.push(m); return m;
};
export const preyOf = (g, S) => g.mobs.filter((m) => !m.dead && (m.sa === 2 || m.sa === 3) && m.map === S.map);

/* ── 막힘 · 예고 · 때리기 ── */
export const walls = (E, map) => E.MAPS[map].blocks.filter((b) => b.k !== 'pit');   // 웅덩이 위로는 탄과 칼이 지나간다
export function sightTo(E, m, x, y, pad = 0, list) {   // 가로막는 것이 없나
  const sq = E.squash, x0 = m.x, y0 = m.y / sq, dx = x - x0, dy = y / sq - y0, L = Math.hypot(dx, dy) || 1;
  return !(list || walls(E, m.map)).some((b) => { const t = clamp(((b.x - x0) * dx + (b.y / sq - y0) * dy) / (L * L), 0, 1); return Math.hypot(x0 + dx * t - b.x, y0 + dy * t - b.y / sq) < b.r + pad; });
}
function reach(E, map, x, y, ax, ay, max, pad, list) {   // 그쪽으로 막히지 않고 갈 수 있는 길이
  let len = 0; const M = E.MAPS[map];
  for (; len < max; len += 12) {
    const px = x + ax * len, py = y + ay * len * E.squash;
    if (px < 30 || px > M.w - 30 || py < M.top || py > M.h - 30 || list.some((b) => E.dist(px, py, b.x, b.y) < b.r + pad)) break;
  }
  return Math.min(len, max);
}
export function look(m, ax, ay) { m.lx = ax; m.ly = ay; if (Math.abs(ax) > 0.15) m.ax = ax < 0 ? -1 : 1; m.fc = Math.abs(ax) > 0.55 ? 1 : ay < 0 ? 2 : 0; }
export function aim(E, m, x, y) { const dx = x - m.x, dy = (y - m.y) / E.squash, d = Math.hypot(dx, dy) || 1; look(m, dx / d, dy / d); return [dx / d, dy / d, d]; }
export const front = (E, m, x, y) => { const dx = x - m.x, dy = (y - m.y) / E.squash, d = Math.hypot(dx, dy) || 1; return (dx * (m.lx ?? m.ax) + dy * (m.ly ?? 0)) / d; };
export const warn = (E, g, m, o) => E.fx(g, m.map, { kind: 'sk_solo_warn', x: m.x, y: m.y, t: o.wind, life: o.wind, fid: `sa${m.id}`, ...o });
export const show = (E, g, h, map, s, o, big = 0) => E.fx(g, map, { kind: 'sk_solo_px', s, t: 0.45, life: 0.45, ...o, ...(big ? { kick: KICK[big], kickBy: h.pi } : {}) });
function dodged(E, g, h) { h.sa.rc.dg += 1; E.say(g, h.map, h.x, h.y - 96, '회피', '#bfe0d0'); }

// 나를 친다 — 내 최대 체력 대비 몫. 실제 게임과 같은 길(hurtHero)로 들어가 방어 · 보호막 · 회피가 그대로 듣는다. cap 은 기술 한 번의 누적
export function strike(E, g, h, m, frac, cap) {
  const S = h.sa; if (S.ph !== 2 || h.down > 0) return 0;
  if (m.sa === 1 && mode(S) === 'hunt' && !(inRing(E, h) && inRing(E, m))) return 0;
  if (S.gd > 0) { if (h.numT <= 0) { E.say(g, h.map, h.x, h.y - 84, '보호', '#cfe6ff'); h.numT = 0.3; } return 0; }
  const f = Math.min(frac * SOLO.take, SOLO.hitCap, cap ? SOLO.actCap - cap.n : 1); if (!(f > 0)) return 0;
  if (cap) cap.n += f;
  if (h.inv > 0) S.rc.dg += 1;
  const was = h.hp; E.hurt(g, h, h.max * f, m);
  if (!(h.hp < was)) return 0;
  E.fx(g, h.map, { kind: 'sk_solo_pop', x: h.x, y: h.y - 26, r: 26, c: '#f0c8b4', t: 0.25, life: 0.25, ...(f > 0.12 ? { kick: 0.12, kickBy: h.pi } : {}) });
  return 1;
}
export function bite(E, g, h, m, frac) {            // 상대가 사냥 대상을 친다
  if (m.dead) return; const d = h.max * frac * SOLO_HUNT.foeHit * SOLO.take;
  m.dm[1] += Math.min(d, m.hp); m.hp -= d; m.flash = 0.12; if (m.hp <= 0) E.kill(g, m, -1);
}
const within = (E, o, x, y, r, pad, ax, ay, cos) => { const dx = o.x - x, dy = (o.y - y) / E.squash, d = Math.hypot(dx, dy); return d <= r + pad && (!(cos > -1) || d < 30 || (dx * ax + dy * ay) / d >= cos); };
// 범위 안의 나와 사냥 대상을 친다. wall 이면 몸에서 가려진 쪽은 맞지 않는다. was 는 예고가 뜰 때 안에 있었나 — 빠져나왔으면 회피로 센다
function area(E, g, h, m, x, y, r, frac, o = {}) {
  const S = h.sa, see = (q) => !o.wall || sightTo(E, { x, y, map: m.map }, q.x, q.y);
  const hit = h.down <= 0 && within(E, h, x, y, r, 10, o.ax, o.ay, o.cos) && see(h);
  if (hit) strike(E, g, h, m, frac, o.cap); else if (o.was && h.down <= 0) dodged(E, g, h);
  if (mode(S) === 'hunt') preyOf(g, S).forEach((q) => { if (within(E, q, x, y, r, q.rad * 0.5, o.ax, o.ay, o.cos) && see(q)) bite(E, g, h, q, frac); });
  return hit;
}
// 탄 — 장애물에 막힌다. 그림은 끝나는 자리까지 미리 정해 한 번만 보낸다. o.al 수호병에게 주는 피해(수호전) · o.boom 끝에서 터지는 반지름
export function shoot(E, g, h, m, ax, ay, s, o) {
  const x = m.x + ax * 22, y = m.y + ay * 22 * E.squash, len = reach(E, m.map, x, y, ax, ay, s.r, 4, walls(E, m.map));
  const fid = `sas${h.pi}_${g.nextId++}`, life = Math.max(0.05, len / s.spd);
  h.sa.shots.push({ x, y, ax, ay, v: s.spd, left: len, r: s.rad, dmg: s.d, fid, by: m.id, c: o.c, cap: o.cap, al: o.al, boom: s.boom, big: s.big, fx: s.fx });
  E.fx(g, m.map, { kind: 'sk_solo_shot', s: s.fx, rad: s.rad, x, y: y - 24, x1: x + ax * len, y1: y + ay * len * E.squash - 24, c: o.c, fid, t: life, life, snd: s.fx === 'knife' ? 'dash' : 'shot' });
}
export function tickShots(E, g, h, dt, guard) {
  const S = h.sa, hunt = mode(S) === 'hunt', src = (s) => g.mobs.find((m) => m.id === s.by) || { type: 'wolf', sa: 1, x: s.x, y: s.y, map: S.map };
  const burst = (s) => { const was = E.dist(s.x, s.y, h.x, h.y) <= s.boom; area(E, g, h, src(s), s.x, s.y, s.boom, s.dmg, { cap: s.cap }); show(E, g, h, S.map, 'boom', { x: s.x, y: s.y, r: s.boom, c: s.c, snd: 'boom' }, s.big); return was; };
  S.shots = S.shots.filter((s) => {
    for (let go = Math.min(s.left, s.v * dt); go > 0; go -= 16) {
      const d = Math.min(16, go); s.x += s.ax * d; s.y += s.ay * d * E.squash; s.left -= d;
      const me = h.down <= 0 && E.dist(s.x, s.y, h.x, h.y) <= s.r + 12, prey = !me && hunt && preyOf(g, S).find((o) => E.dist(s.x, s.y, o.x, o.y) <= s.r + o.rad * 0.5);
      const al = !me && guard && guard(s);          // 수호병 · 공명석이 맞았나(soloGuard.js)
      if (!me && !prey && !al) continue;
      E.cut(g, S.map, s.fid);
      if (s.boom) { burst(s); return false; }
      E.fx(g, S.map, { kind: 'sk_solo_pop', x: s.x, y: s.y - 24, r: 20, c: s.c, t: 0.25, life: 0.25 });
      if (me) strike(E, g, h, src(s), s.dmg, s.cap); else if (prey) bite(E, g, h, prey, s.dmg);
      return false;
    }
    if (s.left > 0.5) return true;
    if (s.boom) burst(s); return false;
  });
}
/* 늦게 터지는 자리(b)와 남는 장판(z) — S.haz 에만 있어 경기가 끝나면 함께 사라진다 */
export function tickHaz(E, g, h, dt) {
  const S = h.sa, src = (z) => g.mobs.find((m) => m.id === z.by) || { type: 'wolf', sa: 1, x: z.x, y: z.y, map: S.map };
  S.haz = S.haz.filter((z) => {
    z.t -= dt;
    if (z.k === 'b') { if (z.t > 0) return true; area(E, g, h, src(z), z.x, z.y, z.rad, z.d, { cap: z.cap, was: z.was }); show(E, g, h, S.map, z.fx, { x: z.x, y: z.y, r: z.rad, c: z.c, snd: z.big ? 'cannon' : 'boom' }, z.big); return false; }
    z.acc -= dt; if (z.acc <= 0) { z.acc += z.tick; area(E, g, h, src(z), z.x, z.y, z.rad, z.d, { cap: z.cap }); }
    return z.t > 0;
  });
}
const blast = (E, g, h, m, x, y, s, o) => { h.sa.haz.push({ k: 'b', t: s.w, x, y, rad: s.rad, d: s.d, fx: s.fx, big: s.big, by: m.id, c: o.c, cap: o.cap, was: s.big && E.dist(x, y, h.x, h.y) <= s.rad }); warn(E, g, m, { shape: 'ring', x, y, r: s.rad, wind: s.w, big: s.big, fid: `sah${h.pi}` }); };
// 상대가 쓰러지거나 묶이면 쓰던 기술과 아직 안 터진 자리를 거둔다
export function foeStop(E, g, h, m, all) {
  m.act = null; m.st = 0; m.iv = 0; m.want = null; E.cut(g, m.map, `sa${m.id}`);
  if (all) { h.sa.haz = h.sa.haz.filter((z) => z.by !== m.id); E.cut(g, m.map, `sah${h.pi}`); E.cut(g, m.map, `saz${h.pi}`); }
}

/* ── 기술 쓰기 ── */
const nameTag = (E, g, m, text, c) => E.say(g, m.map, m.x, m.y - 104, text, c);
export function begin(E, g, h, m, k, o) {
  const F = SOLO_FOES[m.ty0], A = skillOf(F, k);
  m.cdn[k] = A.cd || 0; m.ex = 0; m.gd = 0; m.want = null; m.last = k;
  m.act = { k, i: -1, o: o === h ? 0 : o.id, cap: { n: 0 }, x: m.x, y: m.y };
  if (k === 'ult') { m.ulted = 1; h.sa.un += 1; }
  if (k !== 'hit' && k !== 'ult') nameTag(E, g, m, A.name, '#e9dcc4');   // 궁극기 이름은 준비 연출이 크게 띄운다
  next(E, g, h, m);
}
// 지금 겨눌 자리 — 본 자리(react 만큼 늦다)에 움직이던 쪽을 조금 더한다
function spot(E, g, h, m, w = 0) {
  const a = m.act; if (a.o) { const o = g.mobs.find((q) => q.id === a.o && !q.dead); if (o) { a.x = o.x; a.y = o.y; } return [a.x, a.y]; }
  const k = SOLO_LEVELS[h.sa.lv].lead * Math.min(w, 0.6); return [m.see[0] + m.pv[0] * k, m.see[1] + m.pv[1] * k];
}
function done(E, h, m, rest) {
  const L = SOLO_LEVELS[h.sa.lv], F = SOLO_FOES[m.ty0], k = m.act.k, A = skillOf(F, k), nx = (A.next || []).filter((n) => !(m.cdn[n] > 0));
  m.act = null; m.st = 0;
  if (!rest && nx.length && Math.random() < L.combo) { m.want = nx[Math.floor(Math.random() * nx.length)]; m.rec = 0.08; m.gap = 0; return; }
  m.rec = rest ?? A.rec; m.gap = L.gap * (k === 'hit' ? 0.28 : 0.5); if (A.open) m.ex = A.rec;
}
function next(E, g, h, m) {
  const a = m.act, F = SOLO_FOES[m.ty0], A = skillOf(F, a.k), s = A.steps[++a.i], c = F.color; if (!s) return done(E, h, m);
  const [tx, ty] = spot(E, g, h, m, s.w), blocks = E.MAPS[m.map].blocks;
  Object.assign(a, { s, p: 'w', t: s.w || 0, hit: 0, n: 0, was: 0 });
  const face = () => { const [ax, ay, d] = aim(E, m, tx, ty); a.ax = ax; a.ay = ay; a.d = d; };
  face();
  const safe = (x, y) => { const q = { x, y }; E.keep(q, E.MAPS[m.map], 20); return [q.x, q.y]; };
  if (s.k === 'call') { E.fx(g, m.map, { kind: 'sk_solo_call', x: m.x, y: m.y, r: 70, c, fid: `sa${m.id}`, t: s.w, life: s.w, text: A.name, snd: 'ckRay', kick: KICK[1], kickBy: h.pi }); return; }
  if (s.k === 'arc') { a.go = s.go || 0; warn(E, g, m, { shape: 'arc', x: m.x + a.ax * a.go, y: m.y + a.ay * a.go * E.squash, ax: a.ax, ay: a.ay, r: s.r, h: Math.acos(s.cos), wind: s.w, big: s.big }); a.was = s.big && within(E, h, m.x, m.y, s.r + a.go, 10, a.ax, a.ay, s.cos); return; }
  if (s.k === 'spin') { warn(E, g, m, { shape: 'ring', r: s.r, wind: s.w }); return; }
  if (s.k === 'dash') { a.len = reach(E, m.map, m.x, m.y, a.ax, a.ay, clamp(a.d - s.stop, 50, 470), 18, blocks); warn(E, g, m, { shape: 'line', ax: a.ax, ay: a.ay, r: a.len, half: s.half, wind: s.w }); a.was = onLine(E, h, m.x, m.y, a.ax, a.ay, a.len, s.half); return; }
  if (s.k === 'leap') { const k = Math.min(1, 360 / a.d); [a.x1, a.y1] = safe(m.x + (tx - m.x) * k, m.y + (ty - m.y) * k); warn(E, g, m, { shape: 'ring', x: a.x1, y: a.y1, r: s.rad, wind: s.w, big: s.big }); a.was = E.dist(h.x, h.y, a.x1, a.y1) <= s.rad; return; }
  if (s.k === 'ring') { [a.x1, a.y1] = s.at === 'self' ? [m.x, m.y] : [tx, ty]; warn(E, g, m, { shape: 'ring', x: a.x1, y: a.y1, r: s.rad, wind: s.w, big: s.big, pull: s.pull ? 1 : 0, snd: s.big === 2 ? 'ckRay' : 'click' }); a.was = s.big && E.dist(h.x, h.y, a.x1, a.y1) <= s.rad; return; }
  if (s.k === 'rain') { a.t = 0; a.end = (s.n - 1) * s.gap + s.w; return; }
  if (s.k === 'lines') {
    const base = Math.atan2(a.ay, a.ax); a.L = Array.from({ length: s.n }, (_, i) => { const q = base + (i - (s.n - 1) / 2) * 1.05; return { ax: Math.cos(q), ay: Math.sin(q), x: tx - Math.cos(q) * s.len, y: ty - Math.sin(q) * s.len * E.squash }; });
    a.L.forEach((l) => warn(E, g, m, { shape: 'line', x: l.x, y: l.y, ax: l.ax, ay: l.ay, r: s.len * 2, half: s.half, wind: s.w })); return;
  }
  if (s.k === 'shots') {
    const n = s.gap ? 1 : s.n; for (let i = 0; i < n; i++) { const q = Math.atan2(a.ay, a.ax) + fanAt(s, i), ux = Math.cos(q), uy = Math.sin(q); warn(E, g, m, { shape: 'line', ax: ux, ay: uy, r: reach(E, m.map, m.x, m.y, ux, uy, s.boom ? s.r : Math.min(s.r, 230), 4, walls(E, m.map)), half: s.rad, wind: s.w, soft: 1 }); } return;
  }
  if (s.k === 'zone') { a.x1 = tx; a.y1 = ty; warn(E, g, m, { shape: 'ring', x: tx, y: ty, r: s.rad, wind: s.w }); return; }
  if (s.k === 'blink') { show(E, g, h, m.map, 'mist', { x: m.x, y: m.y, r: 60, c, snd: 'orb' }); if (s.leave) blast(E, g, h, m, m.x, m.y, s.leave, { c, cap: a.cap }); return; }
  if (s.k === 'guard') { a.t = s.t; m.st = s.t; m.gh = 0; return; }
  if (s.k === 'slip') { const side = m.side * (0.6 + Math.random() * 0.5), q = Math.atan2(-a.ay, -a.ax) + side; a.ax = Math.cos(q); a.ay = Math.sin(q); a.p = 'd'; a.t = s.t; m.iv = s.inv; E.fx(g, m.map, { kind: 'sk_solo_dust', x: m.x, y: m.y, ax: a.ax, ay: a.ay, t: 0.4, life: 0.4, snd: 'dash' }); }
}
const fanAt = (s, i) => (s.n < 2 || s.gap ? 0 : (i / (s.n - 1) - 0.5) * s.fan);
const onLine = (E, o, x, y, ax, ay, len, half, pad = 12) => { const dx = o.x - x, dy = (o.y - y) / E.squash, t = clamp(dx * ax + dy * ay, 0, len); return Math.hypot(dx - ax * t, dy - ay * t) <= half + pad; };
function slide(E, m, ax, ay, step) { const px = m.x, py = m.y; m.x += ax * step; m.y += ay * step * E.squash; E.keep(m, E.MAPS[m.map], 20); m.moving = 1; return Math.hypot(m.x - px, (m.y - py) / E.squash); }
export function runAct(E, g, h, m, dt) {
  const S = h.sa, F = SOLO_FOES[m.ty0], a = m.act, s = a.s, c = F.color, cap = a.cap; a.t -= dt;
  const go = () => next(E, g, h, m), hunt = mode(S) === 'hunt';
  if (s.k === 'call') { if (a.t <= 0) go(); return; }
  if (s.k === 'arc') {
    if (a.go) slide(E, m, a.ax, a.ay, a.go * Math.min(dt, a.t + dt) / s.w);
    if (a.t > 0) return;
    area(E, g, h, m, m.x, m.y, s.r, s.d, { ax: a.ax, ay: a.ay, cos: s.cos, wall: 1, cap, was: a.was });
    show(E, g, h, m.map, s.fx, { x: m.x + a.ax * s.r * 0.55, y: m.y + a.ay * s.r * 0.55 * E.squash, ax: a.ax, ay: a.ay, r: s.r, c, snd: s.big ? 'ckSlam' : 'slash' }, s.big); return go();
  }
  if (s.k === 'spin') {
    if (a.t > 0) { if (a.p === 'd') walkTo(); return; }
    a.p = 'd'; if (a.n++ >= s.n) return go(); a.t = s.every;
    area(E, g, h, m, m.x, m.y, s.r, s.d, { wall: 1, cap }); show(E, g, h, m.map, s.fx, { x: m.x, y: m.y, r: s.r, c, snd: 'slash', t: s.every + 0.12, life: s.every + 0.12 }); return;
  }
  function walkTo() { const [x, y] = spot(E, g, h, m), [ax, ay, d] = aim(E, m, x, y); if (d > 40) slide(E, m, ax, ay, s.spd * dt); }
  if (s.k === 'dash') {
    if (a.p === 'w') { if (a.t > 0) return; a.p = 'd'; a.t = a.len / s.spd; E.fx(g, m.map, { kind: 'sk_solo_trail', x: m.x, y: m.y, ax: a.ax, ay: a.ay, r: a.len, half: s.half, c, t: a.t + 0.3, life: a.t + 0.3, snd: 'dash' }); }
    const x = m.x, y = m.y, step = s.spd * Math.min(dt, a.t + dt), went = slide(E, m, a.ax, a.ay, step);
    if (!a.hit && h.down <= 0 && onLine(E, h, x, y, a.ax, a.ay, went, s.half)) { a.hit = 1; strike(E, g, h, m, s.d, cap); show(E, g, h, m.map, s.fx, { x: h.x, y: h.y, ax: a.ax, ay: a.ay, r: 74, c, snd: 'ckCut' }, 1); }
    if (hunt) preyOf(g, S).forEach((o) => { if (o.chg !== a.cap && onLine(E, o, x, y, a.ax, a.ay, went, s.half, o.rad * 0.5)) { o.chg = a.cap; bite(E, g, h, o, s.d); } });
    if (a.t > 0 && went > step * 0.4) return;        // 벽에 부딪히면 거기서 멈춘다
    if (a.was && !a.hit && h.down <= 0) dodged(E, g, h);
    return go();
  }
  if (s.k === 'leap') {
    const air = Math.min(0.32, s.w); m.hop = a.t < air ? 1 : 0;
    if (a.t < air) { const k = Math.min(1, dt / Math.max(dt, a.t + dt)); m.x += (a.x1 - m.x) * k; m.y += (a.y1 - m.y) * k; }
    if (a.t > 0) return; m.x = a.x1; m.y = a.y1; m.hop = 0;
    area(E, g, h, m, m.x, m.y, s.rad, s.d, { cap, was: a.was }); show(E, g, h, m.map, s.fx, { x: m.x, y: m.y, r: s.rad, c, snd: 'cannon' }, s.big); return go();
  }
  if (s.k === 'ring') {
    if (a.t > 0) return;
    const hit = area(E, g, h, m, a.x1, a.y1, s.rad, s.d, { cap, was: a.was });
    if (hit && s.pull && h.down <= 0 && !(h.inv > 0) && !(S.gd > 0)) { const dx = a.x1 - h.x, dy = a.y1 - h.y, d = Math.hypot(dx, dy) || 1, k = Math.min(s.pull, Math.max(0, d - 50)) / d; h.x += dx * k; h.y += dy * k; E.keep(h, E.MAPS[h.map], 20); }
    show(E, g, h, m.map, s.fx, { x: a.x1, y: a.y1, r: s.rad, c, snd: s.pull ? 'orb' : 'cannon' }, s.big || (s.pull ? 1 : 0)); return go();
  }
  if (s.k === 'rain') {
    if (a.n < s.n && a.t <= 0) {
      const [x, y] = spot(E, g, h, m, s.lead ? s.w : 0), q = Math.random() * 6.28, r = a.n % 3 === 0 ? 0 : Math.sqrt(Math.random()) * s.spread; a.n += 1; a.t += s.gap;   // 셋에 하나는 본 자리, 나머지는 그 둘레
      aim(E, m, x, y); blast(E, g, h, m, x + Math.cos(q) * r, y + Math.sin(q) * r * E.squash, s, { c, cap });
    }
    a.end -= dt; if (a.end <= 0) go(); return;
  }
  if (s.k === 'lines') {
    if (a.t > 0) return;
    a.L.forEach((l) => {
      if (h.down <= 0 && onLine(E, h, l.x, l.y, l.ax, l.ay, s.len * 2, s.half)) strike(E, g, h, m, s.d, cap);
      if (hunt) preyOf(g, S).forEach((o) => { if (onLine(E, o, l.x, l.y, l.ax, l.ay, s.len * 2, s.half, o.rad * 0.5)) bite(E, g, h, o, s.d); });
      E.fx(g, m.map, { kind: 'sk_solo_trail', x: l.x, y: l.y, ax: l.ax, ay: l.ay, r: s.len * 2, half: s.half, c, t: 0.35, life: 0.35, snd: 'ckCut' });
    }); return go();
  }
  if (s.k === 'shots') {
    if (a.t > 0) return;
    if (s.gap) { const [x, y] = spot(E, g, h, m, 0.3), [ax, ay] = aim(E, m, x, y), q = Math.atan2(ay, ax) + (Math.random() - 0.5) * s.fan; shoot(E, g, h, m, Math.cos(q), Math.sin(q), s, { c, cap }); a.t = s.gap; if (++a.n >= s.n) go(); return; }
    for (let i = 0; i < s.n; i++) { const q = Math.atan2(a.ay, a.ax) + fanAt(s, i); shoot(E, g, h, m, Math.cos(q), Math.sin(q), s, { c, cap }); } return go();
  }
  if (s.k === 'zone') {
    if (a.t > 0) return;
    area(E, g, h, m, a.x1, a.y1, s.rad, s.burst, { cap }); show(E, g, h, m.map, 'burst', { x: a.x1, y: a.y1, r: s.rad, c, snd: 'boom' }, 1);
    S.haz.push({ k: 'z', t: s.life, acc: s.tick, tick: s.tick, x: a.x1, y: a.y1, rad: s.rad, d: s.d, by: m.id, cap: { n: 0 } });
    E.fx(g, m.map, { kind: 'sk_solo_zone', x: a.x1, y: a.y1, r: s.rad, c, fid: `saz${h.pi}`, t: s.life, life: s.life }); return go();
  }
  if (s.k === 'blink') {
    if (a.t > 0) return;
    const [tx, ty] = spot(E, g, h, m), q = { x: 0, y: 0 }, M = E.MAPS[m.map];
    if (s.to === 'behind') { const [ax, ay] = aim(E, m, tx, ty); q.x = tx + ax * s.len; q.y = ty + ay * s.len * E.squash; E.keep(q, M, 20); }
    else { let best = -1; for (let i = 0; i < 8; i++) { const u = i * Math.PI / 4, p = { x: m.x + Math.cos(u) * s.len, y: m.y + Math.sin(u) * s.len * E.squash }; E.keep(p, M, 20); const d = E.dist(p.x, p.y, tx, ty); if (d > best) { best = d; q.x = p.x; q.y = p.y; } } }   // 내게서 가장 먼 쪽
    m.x = q.x; m.y = q.y; aim(E, m, tx, ty); show(E, g, h, m.map, 'mist', { x: m.x, y: m.y, r: 60, c, snd: 'dash' }); return go();
  }
  if (s.k === 'ward') { if (a.t > 0) return; m.wh = h.max * s.hp; m.wm = m.wh; m.wt = s.t; show(E, g, h, m.map, 'ward', { x: m.x, y: m.y, r: 60, c, snd: 'bless' }); return go(); }
  if (s.k === 'guard') {                            // 앞을 막고 버틴다. back 이면 맞았을 때만 다음 단계(반격)로 이어진다
    const [x, y] = spot(E, g, h, m), [ax, ay] = aim(E, m, x, y); a.ax = ax; a.ay = ay; m.st = Math.max(0, a.t);
    if (s.back && m.gh) { m.st = 0; nameTag(E, g, m, '반격!', '#f2c98f'); return go(); }
    if (a.t > 0) return; m.st = 0; if (s.back) return done(E, h, m, 0.45); return go();
  }
  if (s.k === 'slip') { slide(E, m, a.ax, a.ay, s.len / s.t * Math.min(dt, a.t + dt)); if (a.t <= 0) go(); }
}

/* ── 판단 ── */
const CC = ['stun', 'freeze', 'air', 'bind'];
export function steady(g, m) {                             // 군중 제어 — 한 번에 길이를 줄이고, 풀린 뒤 한동안 다시 걸리지 않는다
  const on = Math.max(...CC.map((k) => m[k] || 0), m.kbT || 0);
  if (on <= 0) { m.ccOn = 0; return; }
  if (!m.ccOn) { if (g.t < m.ccFree) { CC.forEach((k) => { m[k] = 0; }); m.kbT = 0; return; } m.ccOn = 1; m.ccEnd = g.t + SOLO.ccMax; m.ccFree = m.ccEnd + SOLO.ccGap; }
  CC.forEach((k) => { m[k] = Math.min(m[k] || 0, Math.max(0, m.ccEnd - g.t)); });
}
// 사냥 대상의 값 — 점수 · 거리 · 남은 피해 · 이미 준 몫 · 위험을 함께 본다
function preyWorth(E, h, m, o) {
  const pt = o.sa === 3 ? SOLO_HUNT.pt.elite : SOLO_HUNT.pt.mob, d = E.dist(m.x, m.y, o.x, o.y), lead = o.dm[1] + o.hp - o.dm[0];
  if (lead < o.max * 0.05) return 0.02;              // 이미 내가 더 많이 깎아 뒤집지 못한다
  const risk = o.sa === 3 && m.hp < m.max * 0.3 ? 0.35 : 1, last = o.hp < o.max * 0.35 ? 1.5 : 1;
  return pt * risk * last * (0.5 + o.dm[1] / o.max) / (0.7 + d / 300 + o.hp / o.max * (o.sa === 3 ? 1.6 : 0.6));
}
function goal(E, g, h, m, foe) {                    // 무엇을 노리고 어디에 설까
  const S = h.sa, md = mode(S), seen = h.down <= 0 && foe, L = SOLO_LEVELS[S.lv];
  if (md === 'hunt') {
    const best = preyOf(g, S).map((o) => [preyWorth(E, h, m, o) * (o.id === m.prey ? 1.25 : 1), o]).sort((a, b) => b[0] - a[0])[0];
    const fight = seen && inRing(E, h) && inRing(E, m) && E.dist(m.x, m.y, h.x, h.y) < 220 && m.hp > m.max * 0.3;   // 교전 구역 안에서 맞붙었을 때만 나를 노린다
    if (fight && Math.random() < (best?.[1].sa === 3 ? 0.5 : 0.25) + L.mix * 0.2) return { o: h };
    if (best) { m.prey = best[1].id; return { o: best[1] }; }
    return { x: SOLO.cx + (m.x > SOLO.cx ? 90 : -90), y: SOLO.cy };
  }
  if (md === 'zone') {
    const Z = SOLO_MAPS[S.mp].zones, early = S.zw && Math.random() < L.mix * 0.8 && S.zs !== 3, [zx, zy] = Z[early ? (S.z + 1) % Z.length : S.z], x = SOLO.cx + zx, y = SOLO.cy + zy;   // 옮기기 직전이면 먼저 간다
    const d = E.dist(m.x, m.y, x, y), zone = { x, y, r: SOLO_ZONE.r * 0.7 }, hd = E.dist(h.x, h.y, x, y);
    if (seen && hd < SOLO_ZONE.r + 30) return { o: h, zone };            // 탈환 · 방어 — 거점에 선 나를 밀어낸다
    if (seen && d < SOLO_ZONE.r && hd < SOLO_ZONE.r + 280) return { o: h, zone };   // 지키면서 다가오는 나를 친다
    return { x, y, zone };
  }
  return seen ? { o: h } : { x: SOLO.cx + SOLO.spawn * 0.35, y: SOLO.cy };
}
function usable(E, h, m, k, d, x, y, pad) {
  const F = SOLO_FOES[m.ty0], A = skillOf(F, k); if (!A || m.cdn[k] > 0 || d > A.max + pad || d < (A.min || 0)) return false;
  return !A.sight && A.steps[0].k !== 'dash' ? true : sightTo(E, m, x, y, A.steps[0].k === 'dash' ? 16 : 6, A.steps[0].k === 'dash' ? E.MAPS[m.map].blocks : undefined);
}
function choose(E, g, h, m, o) {                    // 지금 쓸 기술 — 거리 · 체력 · 쓰임을 보고 몫을 달리해 고른다
  const S = h.sa, L = SOLO_LEVELS[S.lv], F = SOLO_FOES[m.ty0], me = o === h, [x, y] = me ? m.see : [o.x, o.y], d = E.dist(m.x, m.y, x, y), pad = me ? 0 : o.rad * 0.4, hp = m.hp / m.max;
  const ok = (k) => usable(E, h, m, k, d, x, y, pad);
  if (m.want) { const k = m.want; m.want = null; if (ok(k)) { begin(E, g, h, m, k, o); return true; } }
  if (me && !m.ulted && S.un < L.ult && SOLO_MODES[S.md].time - S.t > 18 && d <= F.skills.ult.max && (hp < 0.6 || h.hp < h.max * 0.55) && Math.random() < 0.35) { begin(E, g, h, m, 'ult', o); return true; }
  if (Math.random() < L.mix) {
    const list = [];
    for (const k in F.skills) {
      if (k === 'ult' || !ok(k)) continue; const A = F.skills[k]; let w = 1;
      if (A.use === 'near') w = d < 120 ? 2.6 : 1; else if (A.use === 'far') w = d > 190 ? 3 : 0.8;
      else if (A.use === 'low') w = hp < 0.65 && !(m.wh > 0) ? 3 : 0;
      else if (A.use === 'react') w = !me ? 0 : k === 'blink' ? (d < 130 ? 2.4 : 0) : k === 'evade' ? (d < 120 && hp < 0.5 ? 0.9 : 0) : d < 150 ? 0.35 : 0;
      if (A.zone && mode(S) === 'zone' && (S.zs === 1 || S.zs === 3)) w *= 2.5;   // 거점에 선 나를 밀어내는 기술
      if (k === m.last) w *= 0.25;
      if (w > 0) list.push([w, k]);
    }
    let r = Math.random() * list.reduce((n, q) => n + q[0], 0);
    for (const [w, k] of list) if ((r -= w) <= 0) { begin(E, g, h, m, k, o); return true; }
  }
  if (ok('hit')) { begin(E, g, h, m, 'hit', o); return true; }
  return false;
}
// 큰 기술이 나온 것을 보았다 — react 초 뒤에 막거나 피한다(늘 성공하지는 않는다)
function answer(E, g, h, m, dt, L, F) {
  const c = h.cast; if (c && c !== m.seen) { m.seen = c; if (!c.basic && !(m.al > 0)) m.al = L.react; }
  if (!(m.al > 0) || (m.al -= dt) > 0) return false;
  m.al = 0; const d = E.dist(m.x, m.y, h.x, h.y); if (Math.random() >= L.dodge || d > 420) return false;
  const k = Object.keys(F.skills).find((q) => F.skills[q].use === 'react' && !(m.cdn[q] > 0) && d <= F.skills[q].max + 120);
  if (k) { begin(E, g, h, m, k, h); return true; }
  m.side = -m.side; m.step = 0.35; return false;     // 기술이 없으면 옆으로 비켜선다
}
export function foeMind(E, g, h, m, dt) {
  const S = h.sa, L = SOLO_LEVELS[S.lv], F = SOLO_FOES[m.ty0], sq = E.squash;
  m.calm = 0; steady(g, m);
  const bx = m.x, by = m.y; m.moving = 0;
  for (const k in m.cdn) m.cdn[k] = Math.max(0, m.cdn[k] - dt / (k === 'hit' ? L.gap : 1));
  for (const k of ['gd', 'ex', 'gap', 'rec', 'iv', 'wt', 'step']) m[k] = Math.max(0, (m[k] || 0) - dt);
  if (m.wt <= 0) m.wh = 0;
  m.seeT -= dt; const foe = E.notices(m, h);
  if (m.seeT <= 0 && foe) { m.pv = [(h.x - m.see[0]) / L.react, (h.y - m.see[1]) / L.react].map((v) => clamp(v, -420, 420)); m.seeT = L.react; m.see = [h.x, h.y]; }   // 이만큼 늦은 자리를 보고 겨눈다
  if (!E.tick(g, m, dt) || m.dead) { if (m.act && !m.dead) { foeStop(E, g, h, m); m.rec = 0.15; m.gap = 0.2; } return; }   // 기절하면 쓰던 기술이 끊긴다
  if (m.kbT > 0) return;
  if (m.act) return runAct(E, g, h, m, dt);
  if (foe && h.down <= 0 && answer(E, g, h, m, dt, L, F)) return;
  if (m.rec > 0) return;
  m.think -= dt;
  if (m.think <= 0 || !m.go || m.want) {
    m.think = L.think; if (Math.random() < 0.15) m.side = -m.side; m.fl = Math.random() < L.flank ? 1 : 0;
    m.go = goal(E, g, h, m, foe);
    if (m.go.o && !m.go.o.dead && m.gap <= 0 && choose(E, g, h, m, m.go.o)) return;
  }
  // 걷기 — 붙는 유형은 다가가고 마법사는 거리를 지킨다. 측면으로 도는 몫은 난이도가 정한다
  const q = m.go, o = q.o && !q.o.dead ? q.o : null, [tx, ty] = o === h ? m.see : o ? [o.x, o.y] : [q.x ?? SOLO.cx, q.y ?? SOLO.cy];
  const dx = tx - m.x, dy = (ty - m.y) / sq, d = Math.hypot(dx, dy) || 1, see = !o || F.keep < 200 || sightTo(E, m, tx, ty, 6);
  const far = F.keep > 200, keep = o ? (see ? (far && o !== h ? 210 : F.keep) : 90) + (o === h ? 0 : o.rad * 0.3) : 16, W = far ? 0.72 : 0.78;   // 가려졌으면 보이는 곳까지 돌아 나온다
  let ux = dx / d, uy = dy / d, tight = false;
  if (m.step > 0) { [ux, uy] = [-uy * m.side, ux * m.side]; tight = true; }
  else if (o && d < keep * W) { ux = -ux; uy = -uy; tight = true; }
  else if (d <= keep * 1.12) { if (!o) return look(m, ux, uy); [ux, uy] = [-uy * m.side, ux * m.side]; tight = true; }
  else if (m.fl && o && d < 360 && d > keep * 1.4) { const k = 0.75 * m.side; [ux, uy] = [ux - uy * k, uy + ux * k]; const n = Math.hypot(ux, uy); ux /= n; uy /= n; tight = true; }   // 옆으로 돌아 들어간다
  let D = tight ? { x: m.x + ux * 120, y: m.y + uy * 120 * sq } : { x: tx, y: ty };
  if (q.zone && o) {                                // 거점을 비우지 않게 당긴다
    const zx = q.zone.x - m.x, zy = (q.zone.y - m.y) / sq, zd = Math.hypot(zx, zy); if (zd > q.zone.r) { ux = zx / zd; uy = zy / zd; D = q.zone; }
  }
  const [sx, sy] = E.steer(m, E.MAPS[m.map], D, ux, uy, Math.max(Math.min(d, 400), 60), dt), v = SOLO.lead * F.spd * (m.step > 0 ? 1.5 : 1) * (m.slow > 0 ? 0.65 : 1) * (m.ps > 0 ? 1 - m.psA : 1);
  m.x += sx * v * dt; m.y += sy * v * dt * sq; E.keep(m, E.MAPS[m.map], 20);
  if (Math.hypot(m.x - bx, (m.y - by) / sq) < v * dt * 0.3) { m.side = -m.side; m.destSide = 0; }   // 벽에 밀려 제자리 — 반대로 돈다
  m.moving = 1; if (o) look(m, dx / d, dy / d); else look(m, sx, sy);
}
// 내 피해가 상대에게 들어갈 때 — 피하기 · 방패 · 방벽. 남은 피해를 돌려준다
export function foeGuard(E, g, h, m, dmg) {
  const tag = (t, c) => { if (m.numT <= 0) { E.say(g, m.map, m.x, m.y - 84, t, c); m.numT = 0.3; } };
  if (m.iv > 0) { tag('회피', '#cfe6ff'); return 0; }
  const s = m.act?.s;
  if (m.st > 0 && s?.k === 'guard' && front(E, m, h.x, h.y) >= s.cos) { dmg *= 1 - s.cut; m.gh = 1; tag('막기', '#cfe0d2'); show(E, g, h, m.map, 'block', { x: m.x + (m.lx || 0) * 24, y: m.y + (m.ly || 0) * 18, r: 46, c: SOLO_FOES[m.ty0].color, t: 0.3, life: 0.3 }); }
  if (m.wh > 0) { const k = Math.min(m.wh, dmg); m.wh -= k; dmg -= k; if (m.wh <= 0) { show(E, g, h, m.map, 'block', { x: m.x, y: m.y, r: 80, c: '#cfc4ee', snd: 'ckHit' }); tag('방벽 깨짐', '#e0d6ff'); } else if (dmg < 1) tag('방벽', '#cfc4ee'); }
  return dmg;
}
