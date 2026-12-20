// 격자 연습장 전용. 사거리와 판정은 바닥 단위, 이펙트는 월드 좌표.
export const kit = [
  ["fire", "권총", 0.42, 400, "가까운 적에게 한 발"],
  ["use1", "퀵 스코프", 2, 700, "즉시 정밀 저격"],
  ["use2", "래피드 파이어", 4, 500, "한 대상에 12발 집중"],
  ["bSmash", "파편탄", 6, 500, "반경 2.5칸 폭발 · 4초간 추가 피해 25%"],
  ["bSword", "관통 사격", 5, 750, "0.4초 조준 후 일직선 관통"],
  ["use5", "택티컬 롤", 5, 500, "뒤로 3칸 회피 · 무적 후 3점사"],
  ["adv", "제압 사격", 8, 520, "부채꼴로 25발 관통 연사 · 둔화"],
  ["bShot", "섬광탄", 9, 500, "반경 3칸 · 2초 기절"],
  ["wskill", "데스 마크", 12, 750, "약점 조준 · 잃은 체력에 따라 최대 2배"],
  ["skill", "킬 존", 25, 650, "16발 연사 → 파편탄 → 관통 저격"],
].map(([act, name, cd, range, desc], s) => ({ act, name, cd, range, desc, s }));

export function specialist(E, g, h, sy) {
  const cd = kit.map(() => 0),
    effects = [],
    exposed = new WeakMap();
  const state = { range: kit[0].range, cd, effects, cast, basic, tick, pose: 0, kick: 0, roll: 0 };
  let active = null;
  const near = (r) => E.near(g, h, h.x, h.y, r);
  const effect = (kind, x, y, life, data = {}) => effects.push({ kind, x, y, life, t: 0, ...data });
  function basic(force) {
    if (active || (!force && !near(state.range).length)) return;
    cast(0);
    h.cd = kit[0].cd;
    h.fireQ = 0;
  }
  function cast(s, pt) {
    if (!kit[s] || (active && active.s !== 0) || h.down > 0 || (cd[s] && !h.trn?.nocd)) return;
    const { range } = kit[s],
      foes = near(range);
    const distance = (o) => Math.hypot(pt[0] - o.x, (pt[1] - o.y) / sy);
    if (pt) foes.sort((a, b) => distance(a) - distance(b));
    const target = foes[0];
    const snap = target && (!pt || distance(target) < 80 || [0, 1, 2, 5, 8].includes(s));
    const dx = snap ? target.x - h.x : pt ? pt[0] - h.x : h.dir * range;
    const dy = (snap ? target.y - h.y : pt ? pt[1] - h.y : 0) / sy;
    const angle = Math.atan2(dy, dx),
      d = Math.min(range, Math.hypot(dx, dy));
    const x = h.x + d * Math.cos(angle),
      y = h.y + d * Math.sin(angle) * sy;
    const events = [];
    state.pose = 0;
    const at = (time, fn) => events.push({ time, fn });
    cd[s] = s ? kit[s].cd : 0;
    active = { s, time: 0, events };
    state.face = Math.cos(angle) < 0 ? -1 : 1;
    function hit(o, mul, slow = false) {
      const dmg = E.base(h) * mul * ((exposed.get(o) || 0) > g.t ? 1.25 : 1);
      if (s === 0) E.basic(g, h, o, dmg);
      else E.strike(g, h, o, dmg);
      if (slow) o.slow = Math.max(o.slow || 0, 1.5);
      effect("hit", o.x, o.y - 30, 0.23, { angle });
    }
    function shot(pose, mul, spread = null, heavy = false) {
      state.pose = pose;
      state.kick = 1;
      const lock = spread === null && target && !target.dead && near(range).includes(target);
      const a = lock ? Math.atan2((target.y - h.y) / sy, target.x - h.x) : angle + (spread || 0);
      const u = Math.cos(a),
        v = Math.sin(a);
      state.face = u < 0 ? -1 : 1;
      h.dir = state.face;
      const len = lock ? Math.hypot(target.x - h.x, (target.y - h.y) / sy) : range;
      effect("shot", h.x, h.y - 32, pose === 1 ? 0.32 : 0.17, {
        dx: u * len,
        dy: v * len * sy,
        pose,
        heavy,
        side: state.face,
      });
      effect("shell", h.x, h.y - 32, 0.45, { side: state.face });
      if (lock) hit(target, mul);
      else
        for (const o of near(range)) {
          const px = o.x - h.x,
            py = (o.y - h.y) / sy;
          if (px * u + py * v < 0 || Math.abs(px * v - py * u) > (heavy ? 41 : 23)) continue;
          hit(o, mul, s === 6);
          if (spread === null) break;
        }
      if (pose === 1) g.shake = heavy ? 0.55 : 0.2;
      E.fx(g, h.map, {
        kind: "ring",
        x: h.x,
        y: h.y,
        r: 0,
        color: "transparent",
        life: 0.06,
        t: 0.06,
        snd: pose === 1 ? "cannon" : "shot",
      });
    }
    function grenade(flash) {
      const r = flash ? 150 : 125;
      state.pose = 0;
      effect("throw", h.x, h.y - 30, 0.55, { dx: x - h.x, dy: y - h.y + 30, flash });
      at(active.time + 0.55, () => {
        effect("blast", x, y, 0.68, { r, flash });
        g.shake = 0.3;
        for (const o of E.near(g, h, x, y, r)) {
          hit(o, flash ? 0.65 : 2.8);
          if (flash) o.stun = Math.max(o.stun || 0, 2);
          else exposed.set(o, g.t + 4);
        }
      });
    }
    function aim(delay, tracked) {
      state.pose = 1;
      effect("scope", x, y - 30, delay, { target: tracked ? target : null });
    }
    function burst(count, gap, start = 0) {
      for (let i = 0; i < count; i++)
        at(start + i * gap, () => shot(2, s === 6 ? 0.48 : 0.38, s === 6 ? (i / 24 - 0.5) * 1.34 : null));
    }
    switch (s) {
      case 0:
        shot(3, 0.65);
        break;
      case 1:
        shot(1, 2.6);
        break;
      case 2:
        burst(12, 0.075);
        break;
      case 3:
      case 7:
        grenade(s === 7);
        break;
      case 4:
        aim(0.4, false);
        at(0.4, () => shot(1, 4, 0, true));
        break;
      case 5:
        state.roll = 1;
        h.inv = Math.max(h.inv || 0, 0.45);
        burst(3, 0.09, 0.35);
        break;
      case 6:
        burst(25, 0.055);
        break;
      case 8:
        aim(0.85, true);
        at(0.85, () => shot(1, 8 * (target?.max ? 2 - target.hp / target.max : 1)));
        break;
      case 9:
        burst(16, 0.06);
        at(1, () => grenade(false));
        at(1.56, () => aim(0.64, false));
        at(2.2, () => shot(1, 10, 0, true));
        break;
    }
    active.angle = angle;
    at([0.18, 0.26, 0.94, 0.6, 0.65, 0.66, 1.45, 0.6, 1.1, 2.52][s], () => {
      state.pose = 0;
      active = null;
    });
  }
  function tick(dt) {
    for (let i = 0; i < cd.length; i++) cd[i] = h.trn?.nocd ? 0 : Math.max(0, cd[i] - dt);
    for (let i = effects.length - 1; i >= 0; i--) if ((effects[i].t += dt) >= effects[i].life) effects.splice(i, 1);
    state.kick = Math.max(0, state.kick - dt * 11);
    if (!active) return;
    if (h.down > 0) {
      active = null;
      state.roll = state.pose = 0;
      return;
    }
    if (state.roll) {
      const step = Math.min(state.roll, dt / 0.35);
      state.roll -= step;
      h.x -= 150 * step * Math.cos(active.angle);
      h.y -= 150 * step * Math.sin(active.angle) * sy;
      E.keep(h, h.map);
    }
    active.time += dt;
    const queue = active.events;
    for (const event of queue)
      if (active && event.time <= active.time && !event.done) {
        event.done = true;
        event.fn();
      }
  }
  return state;
}
