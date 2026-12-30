// 판정은 각 영웅의 상태에서 진행한다. 연습장만 별도 시계와 궤적 목록을 쓴다.
import { WYVERN, WY_AWAKE, SLASH as D } from "./wyvernData.js";
import { faceAim } from "./faceDir.js";
import { DUEL } from "./duelBalance.js";

const dist = (a, b, sq) => Math.hypot(a.x - b.x, (a.y - b.y) / sq);
const valid = (E, g, h, m) => m && m.hp > 0 && E.alive(g, h, m, h.map);
const lerp = (a, p) => {
  const i = Math.min(7, Math.floor(p * 8));
  return a[i] + (a[i + 1] - a[i]) * (p * 8 - i);
};
function aim(E, g, h, q, pt) {
  const sq = E.squash;
  let best = Infinity,
    target = null;
  for (const m of E.near(g, h, h.x, h.y, D.seek)) {
    if (!valid(E, g, h, m)) continue;
    const d = dist(h, m, sq);
    if (d > D.seek) continue;
    const near = pt ? Math.hypot(m.x - pt[0], (m.y - pt[1]) / sq) : Infinity;
    const score = near <= D.cursor ? near - D.cursor : d;
    if (score < best) {
      target = m;
      best = score;
    }
  }
  q.target = target;
  if (target && dist(h, target, sq) > 1) q.angle = Math.atan2((target.y - h.y) / sq, target.x - h.x);
  faceAim(h, Math.cos(q.angle), Math.sin(q.angle));
  q.p = Math.min(1, q.time / q.max);
  q.width = lerp(D.width, q.p) * (h.wy.u ? D.wider : 1);
  q.range = lerp(D.reach, q.p);
  q.len = target ? Math.min(q.range + D.pass, dist(h, target, sq) + D.pass) : q.range;
}
const say = (E, g, h, t) => E.say(g, h.map, h.x, h.y - 95, t, "#ffe294");
export function beginSlash(E, g, h, owner, op, pt, source = "key") {
  const s = h.wy;
  const q = s.sbSlash;
  if (op === "start") {
    if (q) return;
    if (s.air || s.dashes.length || s.arcs.length || h.dash > 0)
      return say(E, g, h, "이동 기술이 끝난 뒤 사용하세요");
    if (E.locked(h)) return say(E, g, h, "행동 불가 상태입니다");
    if (s.cd.slash > 0) return say(E, g, h, `염룡일섬 ${Math.ceil(s.cd.slash)}초`);
    const cost = s.aw > 0 ? 0 : D.cost;
    if (s.blood < cost) return say(E, g, h, owner === g ? "용혈 50 필요 · 스택 가득" : "용혈 50 필요");
    s.blood -= cost;
    s.sbSlash = {
      ...(s.aw > 0 ? D.awake : D.normal),
      source, map: h.map, pt,
      cost,
      time: 0,
      angle: h.look ? Math.atan2(h.look[1], h.look[0]) : h.dir < 0 ? Math.PI : 0,
      charging: true,
    };
    aim(E, g, h, s.sbSlash, pt);
    return;
  }
  if (!q?.charging) return;
  if (op === "aim") { q.pt = pt; return; }
  if (op === "cancel") {
    s.blood = Math.min(WYVERN.blood, s.blood + q.cost * D.refund);
    s.cd.slash = D.cancelCd;
    s.sbSlash = null;
    return;
  }
  if (op !== "release" || source !== q.source) return;
  aim(E, g, h, q, pt);
  const prev = h.cast,
    cast = E.cast(h, "slash");
  h.cast = prev;
  if (q.p === 1) cast.pen = D.pen;
  const [lo, hi] = DUEL.jobCap.wyvern.slash;
  cast.pct = lo + (hi - lo) * q.p;   // 결투 한도 — 오래 모을수록 높다(결투장에서만 본다)
  Object.assign(q, {
    charging: false,
    speed: 0,
    cut: 0,
    t: 0,
    x: h.x,
    y: h.y,
    cast,
    hit: new Map(),
    base: E.base(h) * (s.aw > 0 ? 1 + WY_AWAKE.dmg : 1),
    joint: !!s.u,
    power: lerp(D.power, q.p),
    moved: 0,
  });
  s.cd.slash = D.cd;
  h.dest = null;
  h.inv = Math.max(h.inv || 0, D.land);
  s.sw = { k: "a1", t: 0, d: D.boom, ax: Math.cos(q.angle), ay: Math.sin(q.angle) };
  owner.sbTrails = [...(owner.sbTrails || []), q];
}
function damage(E, g, h, q, m, mul, dot = false) {
  if (!valid(E, g, h, m)) return;
  const old = h.cast;
  h.cast = q.cast;
  try {
    E.strike(g, h, m, q.base * mul, dot);
  } finally {
    h.cast = old;
  }
}
function dash(E, g, h, q, from, wallCut) {
  // 대상을 지나친 뒤에는 다시 돌아서지 않는다.
  const sq = E.squash, m = q.target;
  if (valid(E, g, h, m) && !q.hit.has(m) && dist(h, m, sq) > 1) {
    q.angle = Math.atan2((m.y - h.y) / sq, m.x - h.x);
    q.len = Math.min(q.range + D.pass, q.moved + dist(h, m, sq) + D.pass);
  }
  let step = Math.max(0, q.len - q.moved) * Math.min(1, (q.t - from) / (D.land - from));
  const ax = Math.cos(q.angle),
    ay = Math.sin(q.angle),
    x = h.x,
    y = h.y;
  if (wallCut) {
    const allowed = wallCut(E, h, ax, ay, q.len - q.moved);
    if (allowed < q.len - q.moved) q.len = q.moved + allowed;
    step = Math.min(step, allowed);
  }
  h.x += step * ax;
  h.y += step * ay * sq;
  E.keep(h, h.map);
  faceAim(h, ax, ay);
  const len = Math.hypot(h.x - x, (h.y - y) / sq);
  for (const o of E.near(g, h, x, y, len + q.width / 2 + 120)) {
    if (!valid(E, g, h, o) || q.hit.has(o)) continue;
    const dx = o.x - x,
      dy = (o.y - y) / sq,
      along = dx * ax + dy * ay;
    if (along < -12 || along > len + 12 || Math.abs(dx * ay - dy * ax) > q.width / 2 + (o.r || o.rad || 0)) continue;
    q.hit.set(o, { at: (q.moved + Math.max(0, along)) / Math.max(1, q.len), n: 0 });
    damage(E, g, h, q, o, q.power + (q.joint ? D.wing : 0));
    // 기절은 몹에게만 — 결투 상대가 1.5초 멈추던 것을 뺐다(12월 30일 사용자)
    if (q.p === 1 && g.mobs.includes(o) && !E.boss(o) && valid(E, g, h, o)) E.cc(g, h, o, { stun: D.stun });
  }
  q.moved += len;
  q.ex = h.x;
  q.ey = h.y;
}
export function advanceSlash(E, g, h, owner, dt, pt, sound, wallCut) {
  const s = h.wy, q = s.sbSlash;
  if (!q && !owner.sbTrails?.length) return;
  if (q && q.map !== h.map) {
    s.sbSlash = null;
    owner.sbTrails = [];
    return;
  }
  if (q?.charging) {
    const prev = q.p;
    q.time = q.time + dt >= q.max - 1e-8 ? q.max : q.time + dt;
    aim(E, g, h, q, pt);
    if (q.p === 1) q.held = Math.min(0.2, (q.held || 0) + dt);
    if (h.cc) {
      h.cc.stun = 0;
      h.cc.air = 0;
    }
    if (prev < 1 && q.p === 1) sound("wyCry");
    else if (prev < 0.5 && q.p >= 0.5) sound("wyFire");
  }
  if (!owner.sbTrails?.length) return;
  owner.sbTrails = owner.sbTrails.filter((f) => {
    if (f.map !== h.map) return false;
    const before = f.t;
    f.t += dt;
    if (before < D.launch && f.t >= D.launch) sound("wyDash");
    if (before < D.land && f.t > D.launch) dash(E, g, h, f, Math.max(before, D.launch), wallCut);
    if (before < D.land && f.t >= D.land) sound(f.p === 1 ? "wyBoom" : "wyClaw");
    if (f.p === 1)
      for (const [o, v] of f.hit) {
        const age = f.t - D.boom - v.at * (D.end - D.boom);
        if (age < 0 || !valid(E, g, h, o) || !(g.mobs.includes(o) || g.heroes.includes(o) || o.clone)) continue;
        if (!v.blast) {
          v.blast = true;
          damage(E, g, h, f, o, D.blast);
        }
        while (v.n < D.ticks && age >= v.n + 1) {
          v.n++;
          damage(E, g, h, f, o, D.burn, true);
        }
      }
    if (f.t >= D.end && f === q) s.sbSlash = null;
    return f.t < (f.p === 1 ? D.end + D.ticks : D.fade);
  });
}
