/* 솔로 아레나 규칙(1월 1일 사용자 「솔로 아레나 v3 기획서」, 테스트 서버) — 수치는 soloData.js.
   경기 하나 = 영웅의 h.sa 하나 + 그 사람 자리의 맵(solo-<맵>-<자리>). 상대와 사냥 대상은 몹(m.sa 1 상대 · 2 일반 · 3 정예)이라 모든 직업 스킬이 그대로 맞는다.
   보상 · 기록 · 순위는 주지 않는다. E 는 rpg.js 가 넘기는 공용 함수 묶음(soloEngine) */
import { SOLO, SOLO_MODES, SOLO_ZONE, SOLO_HUNT, SOLO_LEVELS, SOLO_FOES, SOLO_EXPOSE, SOLO_TACTICS, SOLO_FOE_TACTIC, SOLO_MAPS, soloMapId } from './soloData.js';
import { DUEL } from './duelBalance.js';

const PH = { pick: 0, count: 1, play: 2, end: 3 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const at = (side, y = 0) => [SOLO.cx + side * SOLO.spawn, SOLO.cy + y];
const int = (v, n) => (Number.isInteger(v) && v >= 0 && v < n ? v : -1);
const tac = (S, foe) => SOLO_TACTICS[foe ? SOLO_FOE_TACTIC[S.fo] : S.tc];
export const soloOn = (h) => !!h?.sa;
export const soloBusy = (h) => !!h?.sa && h.sa.ph !== PH.play;        // 전술 고르기 · 카운트다운 · 결과 — 걷지도 싸우지도 못한다
export const soloSpd = (h) => (h?.sa ? SOLO_TACTICS[h.sa.tc].spd : 1);
export const soloFrozen = (g) => g.heroes.filter(soloBusy).map((h) => h.sa.map);
const foeOf = (g, S) => g.mobs.find((m) => m.id === S.fid && !m.dead);
const clearMobs = (g, map) => { g.mobs = g.mobs.filter((m) => m.map !== map); };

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
function start(E, g, h, q, back) {
  const mp = q.mp === -1 ? Math.floor(Math.random() * SOLO_MAPS.length) : q.mp, fo = q.fo === -1 ? Math.floor(Math.random() * SOLO_FOES.length) : q.fo;
  const map = soloMapId(mp, h.pi);
  clearMobs(g, map);
  h.sa = { md: q.md, mp, fo, lv: q.lv, tc: 0, map, ph: PH.pick, t: SOLO.pick, sp: [0, 0], ac: [0, 0], fid: -1, ft: 0, gd: 0, z: 0, wv: 0, hw: 0, ev: [], rs: -1, why: 0, back, q };
  E.move(g, h, map, at(-1)); h.dir = 1; h.down = 0;
  if (!back.fresh) { back.fresh = 1; E.fresh(g, h, true); } else E.fresh(g, h);
  spawnFoe(E, g, h);
}
// 경기장을 떠난다 — 체력 · 스킬 대기 · 자리를 들어오기 전으로 되돌린다. moved 는 이미 다른 맵으로 옮겨진 때
export function soloLeave(E, g, h, moved) {
  const S = h.sa; if (!S) return;
  h.sa = null; clearMobs(g, S.map);
  E.back(g, h); h.down = 0;
  if (!moved) E.move(g, h, S.back.map, [S.back.x, S.back.y]);
  h.hp = clamp(Math.round(h.max * S.back.hp), 1, h.max);
}
export function soloInput(E, g, pi, req) {
  const h = g.heroes[pi]; if (!h || !req || typeof req !== 'object') return;
  const S = h.sa;
  if (req.op === 'start') {
    const why = soloWhy(E, g, h); if (why) return void E.sys(g, pi, `솔로 아레나 — ${why}.`);
    const q = { md: int(req.md, SOLO_MODES.length), mp: int(req.mp, SOLO_MAPS.length), fo: int(req.fo, SOLO_FOES.length), lv: int(req.lv, SOLO_LEVELS.length) };
    if (q.md < 0 || q.lv < 0) return;               // 맵 · 상대는 -1 이면 무작위
    return start(E, g, h, q, { map: h.map, x: Math.round(h.x), y: Math.round(h.y), hp: h.max > 0 ? h.hp / h.max : 1 });
  }
  if (!S) return;
  if (req.op === 'tac' && S.ph === PH.pick) { const t = int(req.tc, SOLO_TACTICS.length); if (t < 0) return; S.tc = t; S.ph = PH.count; S.t = SOLO.count; return; }
  if (req.op === 'again' && S.ph === PH.end) return start(E, g, h, { ...S.q, mp: S.mp, fo: S.fo }, S.back);   // 동일 조건 재대결 — 무작위로 정해진 맵 · 상대도 그대로
  if (req.op === 'leave') soloLeave(E, g, h);       // 언제든 나갈 수 있다. 경기 중이면 기록 없이 끝난다
}

/* ── 상대 · 사냥 대상 세우기 ── */
const put = (E, g, h, kind, type, x, y, hp) => {
  const m = E.body(g.nextId++, -1, type, 0, 1, h.sa.map, x, y);
  Object.assign(m, { sa: kind, own: h.pi, saOwner: h.who, max: hp, hp, dmg: 0, xp: 0, coin: 0, rad: kind === 1 ? 22 : m.rad, dm: [0, 0], sf: 0 });
  E.keep(m, E.MAPS[m.map], 20); g.mobs.push(m); return m;
};
function spawnFoe(E, g, h) {
  const S = h.sa, m = put(E, g, h, 1, 'wolf', ...at(1), Math.round(h.max * SOLO.hpMul));
  Object.assign(m, { rad: 22, size: 1, ty0: S.fo, ax: -1, cdn: {}, gap: 0.3, think: 0, see: [h.x, h.y], seeT: 0, side: Math.random() < 0.5 ? 1 : -1, gd: SOLO.guard, ex: 0, st: 0, act: null, ccFree: 0, go: null, fc: 1 });
  S.fid = m.id;
}
function spawnWave(E, g, h) {
  const S = h.sa, L = SOLO_MAPS[S.mp].hunt, hp = h.max * SOLO.hpMul; S.wv += 1;
  const spots = L.slice(0, S.wv === 1 ? 2 : 3);      // 물결마다 좌우 짝 — 양쪽에서 거리가 같다
  for (const s of [-1, 1]) for (const [x, y] of spots) put(E, g, h, 2, SOLO_HUNT.type.mob, SOLO.cx + x * -s, SOLO.cy + y, hp * SOLO_HUNT.hp.mob);
  if (S.wv % 2 === 0) put(E, g, h, 3, SOLO_HUNT.type.elite, SOLO.cx, SOLO.cy + L[3][1], hp * SOLO_HUNT.hp.elite);   // 두 물결에 한 번 한가운데 정예
}
const event = (S, k) => { S.ev.push([Math.max(0, Math.ceil(S.t)), k]); if (S.ev.length > 12) S.ev.shift(); };

/* ── 내가 준 피해 — hitMob 이 계산한 값을 결투와 같은 셈으로 바꾼다(배율 → 시전별 상한) ── */
export function soloTake(E, g, h, m, raw, o) {
  const S = h?.sa;
  if (!S || S.ph !== PH.play || m.own !== h.pi || m.map !== S.map || h.down > 0) return 0;
  S.gd = 0;                                         // 공격하면 내 보호가 풀린다
  if (m.gd > 0) { if (m.numT <= 0) { E.say(g, m.map, m.x, m.y - 84, '보호', '#cfe6ff'); m.numT = 0.3; } return 0; }
  const c = h.cast || E.cast(h), job = E.hidden(h), ranged = o.basic && c.basic && DUEL.rangedBasic.jobs.includes(job), jm = DUEL.jobMul[job] ?? 1;
  let dmg = raw * jm * DUEL.dmgMul * (E.blood(h) ? DUEL.bloodMul : 1) * (ranged ? DUEL.rangedBasic.mul : 1);
  if (!o.dot && !o.side) dmg = Math.max(dmg, h.max * SOLO.minHit);
  const pct = c.pct ?? (c.basic ? (ranged ? DUEL.rangedBasic.pct : DUEL.basicPct) : c.sid === 'ult' ? DUEL.ultPct : DUEL.skillPct);
  const spent = c.duelSpent || (c.duelSpent = {}), key = `sa:${m.id}`;
  dmg = Math.min(dmg, Math.max(0, pct * jm * h.max - (spent[key] || 0)));
  if (dmg <= 0) return 0;
  spent[key] = (spent[key] || 0) + dmg;
  if (c.sw) dmg *= DUEL.bloodSwordMul;
  dmg *= tac(S).deal;
  if (m.sa === 1) {
    dmg *= tac(S, 1).take * (m.ex > 0 ? SOLO_EXPOSE : 1);
    const G = SOLO_FOES[S.fo].stance;
    if (m.st > 0 && G && front(E, m, h.x, h.y) >= G.cos) { dmg *= 1 - G.cut; if (m.numT <= 0) E.say(g, m.map, m.x, m.y - 84, '방패', '#cfe0d2'); }
  }
  dmg = Math.max(1, Math.round(dmg)); m.dm[0] += Math.min(dmg, m.hp);
  return dmg;
}
const front = (E, m, x, y) => { const dx = x - m.x, dy = (y - m.y) / E.squash, d = Math.hypot(dx, dy) || 1; return (dx * (m.lx ?? m.ax) + dy * (m.ly ?? 0)) / d; };
// 상대나 사냥 대상이 쓰러졌다 — 보상 없이 점수만 모아 둔다(같은 순간의 점수는 tick 끝에서 한 번에 견준다)
export function soloKill(E, g, m) {
  const h = g.heroes[m.own], S = h?.sa; m.dead = true; m.hp = 0;
  E.fx(g, m.map, { kind: 'sk_solo_pop', x: m.x, y: m.y - 20, r: m.sa === 1 ? 46 : 30, c: m.sa === 1 ? SOLO_FOES[m.ty0].color : '#c3c9a4', t: 0.45, life: 0.45, snd: 'crit' });
  if (!S || S.ph !== PH.play || S.map !== m.map) return;
  if (m.sa === 1) { S.ft = SOLO.respawn; event(S, 'k'); if (SOLO_MODES[S.md].id === 'clash') S.ac[0] += 1; return; }
  const pt = SOLO_HUNT.pt[m.sa === 3 ? 'elite' : 'mob'], who = Math.abs(m.dm[0] - m.dm[1]) < 1e-6 ? -1 : m.dm[0] > m.dm[1] ? 0 : 1;   // 유효 피해가 똑같으면 아무도 얻지 않는다
  if (who >= 0) S.ac[who] += pt;
  if (m.sa === 3) event(S, who === 0 ? 'e' : who === 1 ? 'f' : 'g');
  E.say(g, m.map, m.x, m.y - 70, who < 0 ? '동률' : who === 0 ? `+${pt}` : `상대 +${pt}`, who === 0 ? '#e9dca8' : '#d9b3a6');
}
// 내가 쓰러졌다(hurtHero) · 다시 일어난다(stepHeroes)
export function soloDown(h) { const S = h.sa; if (S?.ph !== PH.play) return; event(S, 'd'); if (SOLO_MODES[S.md].id === 'clash') S.ac[1] += 1; }
export function soloRise(E, g, h) { E.fresh(g, h); h.down = 0; E.move(g, h, h.sa.map, at(-1)); h.dir = 1; h.sa.gd = SOLO.guard; }

/* ── 상대의 공격 ── */
function strike(E, g, h, m, frac) {                 // 나를 친다 — 내 최대 체력 대비 몫
  const S = h.sa; if (S.ph !== PH.play || h.down > 0) return;
  if (S.gd > 0) { if (h.numT <= 0) { E.say(g, h.map, h.x, h.y - 84, '보호', '#cfe6ff'); h.numT = 0.3; } return; }
  E.hurt(g, h, h.max * frac * SOLO.take * tac(S, 1).deal * tac(S).take, m);
}
function bite(E, g, h, m, frac) {                   // 사냥 대상을 친다
  if (m.dead) return; const d = h.max * frac * SOLO_HUNT.foeHit;
  m.dm[1] += Math.min(d, m.hp); m.hp -= d; m.flash = 0.12; if (m.hp <= 0) E.kill(g, m, -1);
}
const preyOf = (g, S) => g.mobs.filter((m) => !m.dead && m.sa > 1 && m.map === S.map);
function area(E, g, h, m, x, y, r, frac, ax, ay, cos = -2) {   // 둥근 범위(또는 부채꼴) 안의 나와 사냥 대상
  const S = h.sa, ok = (o, pad) => { const dx = o.x - x, dy = (o.y - y) / E.squash, d = Math.hypot(dx, dy); return d <= r + pad && (cos < -1 || d < 30 || (dx * ax + dy * ay) / d >= cos); };
  if (ok(h, 10)) strike(E, g, h, m, frac);
  if (SOLO_MODES[S.md].id === 'hunt') preyOf(g, S).forEach((o) => { if (ok(o, o.rad * 0.5)) bite(E, g, h, o, frac); });
}
const walls = (E, map) => E.MAPS[map].blocks.filter((b) => b.k !== 'pit');   // 웅덩이 위로는 탄이 지나간다
function sightTo(E, m, x, y, pad, list) {           // 가로막는 것이 없나
  const sq = E.squash, x0 = m.x, y0 = m.y / sq, dx = x - x0, dy = y / sq - y0, L = Math.hypot(dx, dy) || 1;
  return !(list || walls(E, m.map)).some((b) => { const t = clamp(((b.x - x0) * dx + (b.y / sq - y0) * dy) / (L * L), 0, 1); return Math.hypot(x0 + dx * t - b.x, y0 + dy * t - b.y / sq) < b.r + pad; });
}
function aim(E, m, x, y) { const dx = x - m.x, dy = (y - m.y) / E.squash, d = Math.hypot(dx, dy) || 1; look(m, dx / d, dy / d); return [dx / d, dy / d, d]; }
function look(m, ax, ay) { m.lx = ax; m.ly = ay; if (Math.abs(ax) > 0.15) m.ax = ax < 0 ? -1 : 1; m.fc = Math.abs(ax) > 0.55 ? 1 : ay < 0 ? 2 : 0; }
const warn = (E, g, m, o) => E.fx(g, m.map, { kind: 'sk_solo_warn', x: m.x, y: m.y, t: o.wind, life: o.wind, fid: `sa${m.id}`, ...o });

// 기술 하나를 시작한다 — p 'w' 예고 · 'd' 움직이는 중. 예고 동안 서 있으므로 피할 수 있다
function begin(E, g, m, k, A, x, y) {
  const [ax, ay, d] = aim(E, m, x, y); m.act = { k, p: 'w', t: A.wind, ax, ay, x, y, d }; m.cdn[k] = A.cd; m.ex = 0;
  if (k === 'hit') warn(E, g, m, { shape: 'arc', ax, ay, r: A.r, wind: A.wind });
  if (k === 'dash') warn(E, g, m, { shape: 'line', ax, ay, r: d, half: 20, wind: A.wind });
  if (k === 'charge') warn(E, g, m, { shape: 'line', ax, ay, r: A.r, half: A.half, wind: A.wind });
  if (k === 'ring') warn(E, g, m, { shape: 'ring', x, y, r: A.rad, wind: A.wind, snd: 'click' });
}
function finish(m, rec, gap, expose) { m.act = null; m.rec = rec; m.gap = gap; if (expose) m.ex = rec; }
function runAct(E, g, h, m, dt) {
  const S = h.sa, F = SOLO_FOES[m.ty0], a = m.act, A = F[a.k], gap = 0.25 * SOLO_LEVELS[S.lv].gap; a.t -= dt;
  const sweep = (r, dmg, cos) => { area(E, g, h, m, m.x, m.y, r, dmg, a.ax, a.ay, cos); E.fx(g, m.map, { kind: 'sk_solo_arc', x: m.x, y: m.y - 22, ax: a.ax, ay: a.ay, r, c: F.color, full: cos < -1 ? 1 : 0, t: 0.24, life: 0.24, snd: 'slash' }); };
  if (a.k === 'hit') { if (a.t <= 0) { sweep(A.r, A.dmg, 0.25); finish(m, A.rec, gap); } return; }
  if (a.k === 'shot') {
    if (a.t > 0) return;
    const [ax, ay] = aim(E, m, a.x, a.y); S.shots = S.shots || []; fire(E, g, m, S, ax, ay, A, F.color); return finish(m, A.rec, gap);
  }
  if (a.k === 'ring') {
    if (a.t > 0) return;
    area(E, g, h, m, a.x, a.y, A.rad, A.dmg); E.fx(g, m.map, { kind: 'sk_solo_boom', x: a.x, y: a.y, r: A.rad, c: F.color, t: 0.4, life: 0.4, snd: 'boom' }); return finish(m, A.rec, gap);
  }
  if (a.k === 'stance') {                           // 방패를 들고 버틴 뒤 둘레를 친다
    if (a.p === 'w') { m.st = Math.max(0, a.hold -= dt); const [ax, ay] = aim(E, m, ...m.see); a.ax = ax; a.ay = ay; if (a.hold > 0) return; a.p = 'd'; a.t = A.wind; m.st = 0; warn(E, g, m, { shape: 'ring', r: A.rad, wind: A.wind }); return; }
    if (a.t <= 0) { sweep(A.rad, A.dmg, -2); finish(m, A.rec, gap, 1); } return;
  }
  // 몸이 움직이는 기술 — 돌진 · 물러나기 · 파고들기
  if (a.p === 'w') { if (a.t > 0) return; a.p = 'd'; a.t = a.k === 'charge' ? (A.r + 30) / A.spd : A.t; a.hit = 0; E.fx(g, m.map, { kind: 'sk_solo_dust', x: m.x, y: m.y, ax: a.ax, ay: a.ay, t: 0.4, life: 0.4, snd: 'dash' }); }
  const v = a.k === 'charge' ? A.spd : a.len / A.t, px = m.x, py = m.y, step = v * Math.min(dt, a.t + dt);
  m.x += a.ax * step; m.y += a.ay * step * E.squash; E.keep(m, E.MAPS[m.map], 20); m.moving = 1;
  const went = Math.hypot(m.x - px, (m.y - py) / E.squash);
  if (a.k === 'charge') {
    if (!a.hit && E.dist(m.x, m.y, h.x, h.y) <= A.half + 14) { a.hit = 1; strike(E, g, h, m, A.dmg); }
    if (SOLO_MODES[S.md].id === 'hunt') preyOf(g, S).forEach((o) => { if (o.chg !== a && E.dist(m.x, m.y, o.x, o.y) <= A.half + o.rad * 0.5) { o.chg = a; bite(E, g, h, o, A.dmg); } });
  }
  if (a.t > 0 && went > step * 0.4) return;          // 벽에 부딪히면 거기서 멈춘다
  if (a.k === 'dash') { const [ax, ay] = aim(E, m, ...m.see); a.ax = ax; a.ay = ay; sweep(A.rad, A.dmg, 0); }
  finish(m, A.rec, gap, a.k !== 'back');
}
function fire(E, g, m, S, ax, ay, A, c) {           // 탄 — 장애물에 막힌다. 그림은 끝나는 자리까지 미리 정해 한 번만 보낸다
  const list = walls(E, m.map), x = m.x + ax * 22, y = m.y + ay * 22 * E.squash; let len = 0;
  for (; len < A.r; len += 12) { const px = x + ax * len, py = y + ay * len * E.squash; if (list.some((b) => E.dist(px, py, b.x, b.y) < b.r + 4)) break; }
  const fid = `sas${g.nextId++}`, life = Math.max(0.05, len / A.spd);
  S.shots.push({ x, y, ax, ay, v: A.spd, left: len, r: A.rad, dmg: A.dmg, fid });
  E.fx(g, m.map, { kind: 'sk_solo_shot', x, y: y - 24, x1: x + ax * len, y1: y + ay * len * E.squash - 24, c, fid, t: life, life, snd: 'shot' });
}
function tickShots(E, g, h, m, dt) {
  const S = h.sa; if (!S.shots?.length) return;
  S.shots = S.shots.filter((s) => {
    for (let go = Math.min(s.left, s.v * dt); go > 0; go -= 16) {
      const d = Math.min(16, go); s.x += s.ax * d; s.y += s.ay * d * E.squash; s.left -= d;
      const prey = SOLO_MODES[S.md].id === 'hunt' && preyOf(g, S).find((o) => E.dist(s.x, s.y, o.x, o.y) <= s.r + o.rad * 0.5), me = h.down <= 0 && E.dist(s.x, s.y, h.x, h.y) <= s.r + 12;
      if (!prey && !me) continue;
      E.cut(g, S.map, s.fid); E.fx(g, S.map, { kind: 'sk_solo_pop', x: s.x, y: s.y - 24, r: 20, c: SOLO_FOES[S.fo].color, t: 0.25, life: 0.25 });
      if (me) strike(E, g, h, m || { type: 'wolf', sa: 1 }, s.dmg); else bite(E, g, h, prey, s.dmg);
      return false;
    }
    return s.left > 0.5;
  });
}

/* ── 상대의 판단 — 난이도는 보는 빠르기 · 생각하는 간격 · 기술 섞기 · 공격 간격만 바꾼다 ── */
const CC = ['stun', 'freeze', 'air', 'bind'];
function steady(g, m) {                             // 군중 제어 — 한 번에 길이를 줄이고, 풀린 뒤 한동안 다시 걸리지 않는다
  const on = Math.max(...CC.map((k) => m[k] || 0), m.kbT || 0);
  if (on <= 0) { m.ccOn = 0; return; }
  if (!m.ccOn) { if (g.t < m.ccFree) { CC.forEach((k) => { m[k] = 0; }); m.kbT = 0; return; } m.ccOn = 1; m.ccEnd = g.t + SOLO.ccMax; m.ccFree = m.ccEnd + SOLO.ccGap; }
  CC.forEach((k) => { m[k] = Math.min(m[k] || 0, Math.max(0, m.ccEnd - g.t)); });
}
function goal(E, g, h, m, foe) {                    // 무엇을 노리고 어디에 설까
  const S = h.sa, md = SOLO_MODES[S.md].id, seen = h.down <= 0 && foe;
  if (md === 'hunt') {
    const near = seen && E.dist(m.x, m.y, h.x, h.y) < 190 && Math.random() < 0.3, L = preyOf(g, S);
    const old = L.find((o) => o.id === m.prey && E.dist(m.x, m.y, o.x, o.y) < 420);
    if (!near && L.length) { const o = old || L.sort((a, b) => E.dist(m.x, m.y, a.x, a.y) / a.sa - E.dist(m.x, m.y, b.x, b.y) / b.sa)[0]; m.prey = o.id; return { o }; }
    return seen ? { o: h } : { x: SOLO.cx, y: SOLO.cy };
  }
  if (md === 'zone') {
    const Z = SOLO_MAPS[S.mp].zones, next = S.zw && Math.random() < SOLO_LEVELS[S.lv].vary, [zx, zy] = Z[next ? (S.z + 1) % Z.length : S.z], x = SOLO.cx + zx, y = SOLO.cy + zy;
    const d = E.dist(m.x, m.y, x, y), zone = { x, y, r: SOLO_ZONE.r * 0.62 };
    return seen && (d < SOLO_ZONE.r || E.dist(m.x, m.y, h.x, h.y) < 130) && E.dist(h.x, h.y, x, y) < SOLO_ZONE.r + 260 ? { o: h, zone } : { x, y, zone };
  }
  return seen ? { o: h } : { x: SOLO.cx + SOLO.spawn * 0.35, y: SOLO.cy };
}
function choose(E, g, h, m, o) {                    // 지금 쓸 기술
  const S = h.sa, L = SOLO_LEVELS[S.lv], F = SOLO_FOES[m.ty0], [x, y] = o === h ? m.see : [o.x, o.y], d = E.dist(m.x, m.y, x, y), pad = o === h ? 0 : o.rad * 0.4;
  const ok = (k) => F[k] && !(m.cdn[k] > 0), mix = () => Math.random() < L.vary;
  if (ok('back') && o === h && d < F.back.near && mix()) { const [ax, ay] = aim(E, m, x, y), T = F.back; m.cdn.back = T.cd; m.act = { k: 'back', p: 'd', t: T.t, ax: -ax, ay: -ay, len: T.len }; return true; }
  if (ok('stance') && o === h && d < F.stance.near && mix()) { const [ax, ay] = aim(E, m, x, y); m.cdn.stance = F.stance.cd; m.act = { k: 'stance', p: 'w', t: 0, hold: F.stance.t, ax, ay }; m.st = F.stance.t; E.say(g, m.map, m.x, m.y - 84, '방패 들기', '#cfe0d2'); return true; }
  if (ok('charge') && d >= F.charge.min && d <= F.charge.r && sightTo(E, m, x, y, 18, E.MAPS[m.map].blocks) && mix()) { begin(E, g, m, 'charge', F.charge, x, y); return true; }
  if (ok('dash') && d >= F.dash.min && d <= F.dash.r && mix()) {   // 옆자리로 파고든다
    const [ax, ay] = aim(E, m, x, y), T = F.dash, tx = x - ay * T.side * m.side, ty = y + ax * T.side * m.side * E.squash;
    if (sightTo(E, m, tx, ty, 18, E.MAPS[m.map].blocks)) { begin(E, g, m, 'dash', T, tx, ty); m.act.len = E.dist(m.x, m.y, tx, ty); return true; }
  }
  if (ok('ring') && d <= F.ring.r && mix()) { begin(E, g, m, 'ring', F.ring, x, y); return true; }
  if (ok('hit') && d <= F.hit.r - 10 + pad) { begin(E, g, m, 'hit', F.hit, x, y); return true; }
  if (ok('shot') && d <= F.shot.r && sightTo(E, m, x, y, 6)) { begin(E, g, m, 'shot', F.shot, x, y); return true; }
  return false;
}
function foeMind(E, g, h, m, dt) {
  const S = h.sa, L = SOLO_LEVELS[S.lv], F = SOLO_FOES[m.ty0], sq = E.squash;
  m.calm = 0; steady(g, m);
  const bx = m.x, by = m.y; m.moving = 0;
  for (const k in m.cdn) m.cdn[k] = Math.max(0, m.cdn[k] - dt / (k === 'hit' || k === 'shot' ? L.gap : 1));
  m.gd = Math.max(0, m.gd - dt); m.ex = Math.max(0, m.ex - dt); m.gap = Math.max(0, m.gap - dt); m.rec = Math.max(0, (m.rec || 0) - dt);
  m.seeT -= dt; const foe = E.notices(m, h);
  if (m.seeT <= 0 && foe) { m.seeT = L.react; m.see = [h.x, h.y]; }   // 이만큼 늦은 자리를 보고 겨눈다
  if (!E.tick(g, m, dt) || m.dead) { if (m.act && !m.dead) { E.cut(g, m.map, `sa${m.id}`); m.st = 0; finish(m, 0.1, 0.2); } return; }   // 기절하면 쓰던 기술이 끊긴다
  if (m.kbT > 0) return;
  if (m.act) return runAct(E, g, h, m, dt);
  if (m.rec > 0) return;
  m.think -= dt;
  if (m.think <= 0 || !m.go) {
    m.think = L.think; if (Math.random() < 0.18) m.side = -m.side;
    m.go = goal(E, g, h, m, foe);
    if (m.go.o && !m.go.o.dead && m.gap <= 0 && choose(E, g, h, m, m.go.o)) { m.gd = 0; return; }   // 공격하면 상대 보호도 풀린다
  }
  // 걷기 — 가까이 싸우는 유형은 붙고, 견제형은 거리를 지킨다
  const q = m.go, o = q.o && !q.o.dead ? q.o : null, [tx, ty] = o === h ? m.see : o ? [o.x, o.y] : [q.x ?? SOLO.cx, q.y ?? SOLO.cy];
  const dx = tx - m.x, dy = (ty - m.y) / sq, d = Math.hypot(dx, dy) || 1, keep = o ? F.keep + (o === h ? 0 : o.rad * 0.3) : 14;
  let ux = dx / d, uy = dy / d, D = { x: tx, y: ty };
  if (o && d < keep * 0.78) { ux = -ux; uy = -uy; } else if (d <= keep * 1.1) { if (!o) return look(m, ux, uy); [ux, uy] = [-uy * m.side, ux * m.side]; }
  if (q.zone && o) {                                // 거점 안에서 벗어나지 않게 당긴다
    const zx = q.zone.x - m.x, zy = (q.zone.y - m.y) / sq, zd = Math.hypot(zx, zy); if (zd > q.zone.r) { ux = zx / zd; uy = zy / zd; D = q.zone; }
  }
  if (D.x !== tx || ux * dx + uy * dy < 0 || d <= keep * 1.1) D = { x: m.x + ux * 120, y: m.y + uy * 120 * sq };
  const [sx, sy] = E.steer(m, E.MAPS[m.map], D, ux, uy, Math.max(d, 60), dt), v = SOLO.lead * F.spd * tac(S, 1).spd * (m.slow > 0 ? 0.65 : 1) * (m.ps > 0 ? 1 - m.psA : 1);
  m.x += sx * v * dt; m.y += sy * v * dt * sq; E.keep(m, E.MAPS[m.map], 20);
  if (Math.hypot(m.x - bx, (m.y - by) / sq) < v * dt * 0.3) { m.side = -m.side; m.destSide = 0; }   // 벽에 밀려 제자리 — 반대로 돈다
  m.moving = 1; if (o) look(m, dx / d, dy / d); else look(m, sx, sy);
}
function preyStep(E, g, m, dt) {                    // 사냥 대상 — 제자리 둘레를 천천히 돈다. 공격하지 않는다
  m.calm = 0; if (!E.tick(g, m, dt) || m.dead) return;
  m.t -= dt; if (m.t <= 0) { m.t = 0.8 + Math.random() * 1.4; const a = Math.random() * 6.28, far = E.dist(m.x, m.y, m.hx, m.hy) > 60, v = m.sa === 3 ? 26 : 40; m.vx = far ? Math.sign(m.hx - m.x) * v : Math.cos(a) * v; m.vy = far ? Math.sign(m.hy - m.y) * v : Math.sin(a) * v; m.moving = Math.random() < 0.7 ? 1 : 0; }
  if (m.moving) { m.x += m.vx * dt; m.y += m.vy * dt * E.squash; if (Math.abs(m.vx) > 4) m.ax = m.vx < 0 ? -1 : 1; E.keep(m, E.MAPS[m.map], 16); }
}

/* ── 한 틱 ── */
function end(E, g, h, rs, why) { const S = h.sa; S.ph = PH.end; S.rs = rs; S.why = why; S.shots = []; h.hold = []; h.fire = false; E.fx(g, S.map, { kind: 'flash', x: h.x, y: h.y, t: 0.01, life: 0.01, snd: rs === 1 ? 'win' : 'click', who: h.pi }); }
export function tickSolo(E, g, dt) {
  g.mobs = g.mobs.filter((m) => !m.sa || (g.heroes[m.own]?.who === m.saOwner && g.heroes[m.own]?.sa?.map === m.map));   // 주인이 떠난 경기의 상대는 치운다
  g.heroes.forEach((h) => {
    const S = h?.sa; if (!S) { if (h && E.MAPS[h.map]?.solo) E.move(g, h, 'plaza', E.MAPS.plaza.spawn); return; }
    if (h.map !== S.map) return soloLeave(E, g, h, true);   // 관리자 이동 · 소환으로 밖에 나갔다 — 기록 없이 끝난다
    if (S.ph === PH.end) return;
    S.t = Math.max(0, S.t - dt);
    if (S.ph === PH.pick) { if (S.t <= 0) { S.ph = PH.count; S.t = SOLO.count; } return; }
    if (S.ph === PH.count) { if (S.t <= 0) { S.ph = PH.play; S.t = SOLO.time; S.gd = 0; } return; }
    play(E, g, h, S, dt);
  });
}
function play(E, g, h, S, dt) {
  const M = SOLO_MODES[S.md], el = SOLO.time - S.t;
  S.gd = Math.max(0, S.gd - dt);
  let m = foeOf(g, S);
  if (!m && S.ft > 0) { S.ft -= dt; if (S.ft <= 0) { S.ft = 0; spawnFoe(E, g, h); m = foeOf(g, S); } }
  if (M.id === 'hunt') { if (!preyOf(g, S).length && (S.hw -= dt) <= 0) { S.hw = SOLO_HUNT.gap; spawnWave(E, g, h); } preyOf(g, S).forEach((o) => preyStep(E, g, o, dt)); }
  if (m) foeMind(E, g, h, m, dt);
  tickShots(E, g, h, m, dt);
  m = foeOf(g, S);
  if (M.id === 'zone') {
    const mv = SOLO_ZONE.moves, z = mv.filter((t) => el >= t).length, next = mv.find((t) => t > el);
    if (z !== S.z) { S.z = z; event(S, 'z'); }
    S.zw = next !== undefined && next - el <= SOLO_ZONE.warn ? 1 : 0;
    const [x, y] = SOLO_MAPS[S.mp].zones[S.z], inside = (o) => E.dist(o.x, o.y, SOLO.cx + x, SOLO.cy + y) <= SOLO_ZONE.r;
    const me = h.down <= 0 && inside(h), foe = !!m && inside(m);
    S.zs = me && foe ? 3 : me ? 1 : foe ? 2 : 0;    // 0 빔 · 1 나 · 2 상대 · 3 겨루는 중
    if (me !== foe) S.ac[me ? 0 : 1] += SOLO_ZONE.per * dt;
  }
  // 이 틱에 얻은 점수를 한 번에 더하고 목표를 견준다 — 동시에 닿으면 무승부
  S.sp[0] += S.ac[0]; S.sp[1] += S.ac[1]; S.ac = [0, 0];
  const a = S.sp[0] >= M.goal - 1e-6, b = S.sp[1] >= M.goal - 1e-6;
  if (a || b) return end(E, g, h, a && b ? 2 : a ? 1 : 0, 1);
  if (S.t <= 0) { const p = S.sp.map((v) => Math.floor(v + 1e-6)); end(E, g, h, p[0] === p[1] ? 2 : p[0] > p[1] ? 1 : 0, 2); }
}

/* ── 주고받기 — 영웅 줄 84 · 몹 줄 26 ── */
const r1 = (v) => Math.round(v * 10) / 10;
export const packSolo = (h) => { const S = h.sa; return S ? [S.md, S.mp, S.fo, S.lv, S.tc, S.ph, r1(S.t), S.sp.map((v) => Math.floor(v + 1e-6)), r1(S.ft), S.gd > 0 ? 1 : 0, S.z, S.zw ? 1 : 0, S.zs || 0, S.rs, S.why, S.ph === PH.end ? S.ev.slice(-3) : 0, S.fid] : 0; };
export function applySolo(h, v) {
  if (!Array.isArray(v)) { h.sa = null; return; }
  const [md, mp, fo, lv, tc, ph, t, sp, ft, gd, z, zw, zs, rs, why, ev, fid] = v;
  h.sa = { md, mp, fo, lv, tc, ph, t, sp, ft, gd, z, zw, zs, rs, why, ev: ev || [], fid, map: soloMapId(mp, h.pi), shown: 1 };
}
export const packSoloMob = (m) => [m.sa, m.own, (m.gd > 0 ? 1 : 0) | (m.st > 0 ? 2 : 0) | (m.ex > 0 ? 4 : 0) | (m.act ? 8 : 0), m.fc || 0, m.ty0 || 0];
export function applySoloMob(m, v) {
  if (!v) { delete m.sa; return; }
  [m.sa, m.own, m.sf, m.fc, m.ty0] = v; if (m.sa === 1) { m.rad = 22; m.size = 1; }
}
// 그림이 보는 상태 비트 — 판정하는 쪽은 바로 셈하고 손님은 받은 값을 쓴다
export const soloBits = (m) => (m.cdn ? packSoloMob(m)[2] : m.sf || 0);
