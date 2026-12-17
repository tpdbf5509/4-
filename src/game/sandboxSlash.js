// 격자 연습장 전용. 실제 방 입력과 저장 데이터에는 등록하지 않는다.
import { SANDBOX } from "./sandboxData.js";
import { WYVERN, WY_AWAKE } from "./wyvernData.js";
import { wySync, wyvernOn } from "./wyvernJob.js";
import { faceAim } from "./faceDir.js";
import { wyvernEngine as E } from "./rpg.js";

export const SLASH = {
  name: "염룡일섬",
  act: "advUlt",
  cost: 50,
  cd: 45,
  cancelCd: 5,
  refund: 0.8,
  normal: { max: 8, speed: 0.1, cut: 0.3 },
  awake: { max: 5, speed: 0.3, cut: 0.45 },
  // 일반 차징 1초 간격. 역린 해방은 같은 곡선을 5초로 줄인다.
  power: [15, 20, 28, 40, 55, 75, 100, 130, 180],
  width: [100, 120, 140, 160, 180, 200, 230, 260, 320],
  reach: [250, 300, 350, 400, 450, 500, 550, 600, 750],
  seek: 750,
  cursor: 160,
  pass: 100,
  wing: 30,
  wider: 1.2,
  blast: 40,
  burn: 4,
  ticks: 5,
  stun: 1.5,
  pen: 0.3,
  launch: 0.08,
  land: 0.3,
  boom: 0.4,
  end: 0.85,
  fade: 3,
};
const D = SLASH,
  sq = E.squash;
const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) / sq);
const valid = (h, m) => m && !m.dead && m.hp > 0 && m.map === h.map;
const lerp = (a, p) => {
  const i = Math.min(7, Math.floor(p * 8));
  return a[i] + (a[i + 1] - a[i]) * (p * 8 - i);
};
function aim(g, h, q, pt) {
  let best = Infinity,
    target = null;
  for (const m of g.mobs) {
    if (!valid(h, m)) continue;
    const d = dist(h, m);
    if (d > D.seek) continue;
    const near = pt ? Math.hypot(m.x - pt[0], (m.y - pt[1]) / sq) : Infinity;
    const score = near <= D.cursor ? near - D.cursor : d;
    if (score < best) {
      target = m;
      best = score;
    }
  }
  q.target = target;
  if (target && dist(h, target) > 1) q.angle = Math.atan2((target.y - h.y) / sq, target.x - h.x);
  faceAim(h, Math.cos(q.angle), Math.sin(q.angle));
  q.p = Math.min(1, q.time / q.max);
  q.width = lerp(D.width, q.p) * (h.wy.u ? D.wider : 1);
  q.range = lerp(D.reach, q.p);
  q.len = target ? Math.min(q.range + D.pass, dist(h, target) + D.pass) : q.range;
}
const say = (g, h, t) => E.say(g, h.map, h.x, h.y - 95, t, "#ffe294");
export function slashInput(g, op, pt, source = "key") {
  const h = g?.heroes[0],
    s = h?.wy;
  if (!g?.test || h?.map !== SANDBOX.id || !s || !wyvernOn(h) || h.down > 0) return;
  const q = s.sbSlash;
  if (op === "start") {
    if (q || s.air || s.dashes.length || s.arcs.length || h.dash > 0 || E.locked(h)) return;
    if (!wySync(h.bag.hj.jobs.wyvern)) return say(g, h, "총 연마 150 필요");
    if (s.cd.slash > 0) return say(g, h, `염룡일섬 ${Math.ceil(s.cd.slash)}초`);
    const cost = s.aw > 0 ? 0 : D.cost;
    if (s.blood < cost) return say(g, h, "용혈 50 필요 · 스택 가득");
    s.blood -= cost;
    s.sbSlash = {
      ...(s.aw > 0 ? D.awake : D.normal),
      source,
      cost,
      time: 0,
      angle: h.look ? Math.atan2(h.look[1], h.look[0]) : h.dir < 0 ? Math.PI : 0,
      charging: true,
    };
    aim(g, h, s.sbSlash, pt);
    return;
  }
  if (!q?.charging) return;
  if (op === "cancel") {
    s.blood = Math.min(WYVERN.blood, s.blood + q.cost * D.refund);
    s.cd.slash = D.cancelCd;
    s.sbSlash = null;
    return;
  }
  if (op !== "release" || source !== q.source) return;
  aim(g, h, q, pt);
  const prev = h.cast,
    cast = E.cast(h, "slash");
  h.cast = prev;
  if (q.p === 1) cast.pen = D.pen;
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
  g.sbTrails = [...(g.sbTrails || []), q];
}
function damage(g, h, q, m, mul, dot = false) {
  if (!valid(h, m)) return;
  const old = h.cast;
  h.cast = q.cast;
  try {
    E.strike(g, h, m, q.base * mul, dot);
  } finally {
    h.cast = old;
  }
}
function dash(g, h, q, from) {
  // 대상을 지나친 뒤에는 다시 돌아서지 않는다.
  const m = q.target;
  if (valid(h, m) && !q.hit.has(m) && dist(h, m) > 1) {
    q.angle = Math.atan2((m.y - h.y) / sq, m.x - h.x);
    q.len = Math.min(q.range + D.pass, q.moved + dist(h, m) + D.pass);
  }
  const step = Math.max(0, q.len - q.moved) * Math.min(1, (q.t - from) / (D.land - from));
  const ax = Math.cos(q.angle),
    ay = Math.sin(q.angle),
    x = h.x,
    y = h.y;
  h.x += step * ax;
  h.y += step * ay * sq;
  E.keep(h, h.map);
  faceAim(h, ax, ay);
  const len = Math.hypot(h.x - x, (h.y - y) / sq);
  for (const o of g.mobs) {
    if (!valid(h, o) || q.hit.has(o)) continue;
    const dx = o.x - x,
      dy = (o.y - y) / sq,
      along = dx * ax + dy * ay;
    if (along < -12 || along > len + 12 || Math.abs(dx * ay - dy * ax) > q.width / 2 + (o.r || 0)) continue;
    q.hit.set(o, { at: (q.moved + Math.max(0, along)) / Math.max(1, q.len), n: 0 });
    damage(g, h, q, o, q.power + (q.joint ? D.wing : 0));
    if (q.p === 1 && !E.boss(o) && valid(h, o)) E.cc(g, h, o, { stun: D.stun });
  }
  q.moved += len;
  q.ex = h.x;
  q.ey = h.y;
}
export function stepSlash(g, dt, pt, sound) {
  const h = g.heroes[0],
    s = h?.wy,
    q = s?.sbSlash;
  if (!q && !g.sbTrails?.length) return;
  if (!g.test || !s || h.map !== SANDBOX.id || h.down > 0 || !wyvernOn(h)) {
    if (s) s.sbSlash = null;
    g.sbTrails = [];
    return;
  }
  if (q?.charging) {
    const prev = q.p;
    q.time = q.time + dt >= q.max - 1e-8 ? q.max : q.time + dt;
    aim(g, h, q, pt);
    if (q.p === 1) q.held = Math.min(0.2, (q.held || 0) + dt);
    if (h.cc) {
      h.cc.stun = 0;
      h.cc.air = 0;
    }
    if (prev < 1 && q.p === 1) sound("wyCry");
    else if (prev < 0.5 && q.p >= 0.5) sound("wyFire");
  }
  if (!g.sbTrails?.length) return;
  g.sbTrails = g.sbTrails.filter((f) => {
    const before = f.t;
    f.t += dt;
    if (before < D.launch && f.t >= D.launch) sound("wyDash");
    if (before < D.land && f.t > D.launch) dash(g, h, f, Math.max(before, D.launch));
    if (before < D.land && f.t >= D.land) sound(f.p === 1 ? "wyBoom" : "wyClaw");
    if (f.p === 1)
      for (const [o, v] of f.hit) {
        const age = f.t - D.boom - v.at * (D.end - D.boom);
        if (age < 0 || !valid(h, o) || !g.mobs.includes(o)) continue;
        if (!v.blast) {
          v.blast = true;
          damage(g, h, f, o, D.blast);
        }
        while (v.n < D.ticks && age >= v.n + 1) {
          v.n++;
          damage(g, h, f, o, D.burn, true);
        }
      }
    if (f.t >= D.end && f === q) s.sbSlash = null;
    return f.t < (f.p === 1 ? D.end + D.ticks : D.fade);
  });
}
