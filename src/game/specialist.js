// 격자 연습장 전용. 사거리와 판정은 바닥 단위, 이펙트는 월드 좌표.
export const kit = [
  ["fire", "권총", 0.42, 400, "가까운 적에게 한 발"],
  ["use1", "트리플 팽", 4, 700, "약점에 저격 3연발 · 마지막 탄은 폭발"],
  ["use2", "브리치 러시", 5, 550, "철갑탄 18연사 후 폭발탄 3점사"],
  ["bSmash", "집속 수류탄", 7, 550, "중심 폭발 후 자탄 6개 연쇄 폭발 · 4초간 피해 25% 증가"],
  ["bSword", "블루 랜서", 6, 800, "관통탄이 지나간 자리에 지연 폭발 8회"],
  ["use5", "리버스 킬", 6, 700, "후방 3칸 무적 회피 · 권총 8발과 반격 저격"],
  ["adv", "크로스 파이어", 8, 600, "좌우 왕복 관통 사격 34발 · 둔화 후 중앙 집중 사격"],
  ["bShot", "섬광 돌파", 9, 550, "섬광탄으로 2초 기절 · 범위 내 전원에게 3회 저격"],
  ["wskill", "레드라인", 12, 750, "표적에 두 발을 꽂고 남은 체력이 낮을수록 강한 처형탄 발사"],
  ["skill", "킬 존", 22, 700, "20발 집중 연사 → 삼각 폭파 → 초대형 관통 저격"],
  ["healMode", "파이널 오퍼레이션", 120, 750, "쌍권총 교차 사격 → 공중 연사 → 삼각 폭파 → 최종 저격"],
].map(([act, name, cd, range, desc], s) => ({ act, name, cd, range, desc, s }));

export function specialist(E, g, h, sy) {
  const cd = kit.map(() => 0),
    effects = [],
    exposed = new WeakMap();
  const state = { range: kit[0].range, cd, effects, cast, basic, tick, pose: 0, kick: 0, roll: 0 };
  let active = null;
  const near = (r) => E.near(g, h, h.x, h.y, r);
  const effect = (kind, x, y, life, data = {}) =>
    effects.push({ skill: active?.s, seed: Math.random() * 6, kind, x, y, life, t: 0, ...data });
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
    function hit(o, mul, slow = false, origin = h) {
      const dmg = E.base(h) * mul * ((exposed.get(o) || 0) > g.t ? 1.25 : 1);
      if (s === 0) E.basic(g, h, o, dmg);
      else E.strike(g, h, o, dmg);
      if (slow) o.slow = Math.max(o.slow || 0, 1.5);
      effect("hit", o.x, o.y - 30, 0.34, { angle: Math.atan2(o.y - origin.y, o.x - origin.x) });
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
    function detonate(cx, cy, r, mul, flash = false) {
      effect("blast", cx, cy, 0.72, { r, flash });
      g.shake = Math.max(g.shake || 0, r > 130 ? 0.48 : 0.2);
      if (r >= 100)
        E.fx(g, h.map, { kind: "ring", x: cx, y: cy, r: 0, color: "transparent", life: 0.08, t: 0.08, snd: "cannon" });
      for (const o of E.near(g, h, cx, cy, r)) {
        hit(o, mul, false, { x: cx, y: cy });
        if (flash) o.stun = Math.max(o.stun || 0, 2);
        if (s === 3) exposed.set(o, g.t + 4);
      }
    }
    function toss(t, cx, cy, flash = false) {
      at(t, () => {
        state.pose = 0;
        effect("throw", h.x, h.y - 30, 0.45, { dx: cx - h.x, dy: cy - h.y + 30, flash });
      });
    }
    function aim(delay, tracked) {
      state.pose = 1;
      effect("scope", x, y - 30, delay, { target: tracked ? target : null });
    }
    function impact(r, mul) {
      const o = target && near(range).includes(target) ? target : null;
      detonate(o?.x ?? x, o?.y ?? y, r, mul);
    }
    const ends = [0.18, 0.87, 1.36, 1.32, 1.2, 1.14, 1.68, 1.39, 1.31, 2.82, 5];
    switch (s) {
      case 0:
        shot(3, 0.65);
        break;
      case 1:
        aim(0.6, true);
        for (const t of [0, 0.25, 0.6])
          at(t, () => {
            shot(1, t === 0.6 ? 4 : 2.2);
            if (t === 0.6) impact(105, 2);
          });
        break;
      case 2:
        for (let i = 0; i < 18; i++) at(i * 0.048, () => shot(2, 0.43));
        for (let i = 0; i < 3; i++)
          at(0.94 + i * 0.1, () => {
            shot(2, 0.8);
            impact(84, 0.85);
          });
        break;
      case 3:
        toss(0, x, y);
        at(0.45, () => detonate(x, y, 156, 5));
        for (let i = 0; i < 6; i++) {
          const a = angle + i * 1.047 + 0.14,
            d = 94 + 14 * Math.sin(i * 4);
          const dx = d * Math.cos(a),
            dy = d * Math.sin(a) * sy,
            life = 0.24 + i * 0.075;
          at(0.45, () => effect("throw", x, y, life, { dx, dy }));
          at(0.45 + life, () => detonate(x + dx, y + dy, 112, 1.35));
        }
        break;
      case 4:
        aim(0.42, false);
        at(0.42, () => {
          shot(1, 7, 0, true);
          const ox = h.x,
            oy = h.y;
          for (let i = 1; i <= 8; i++)
            at(0.42 + 0.065 * i, () =>
              detonate(ox + i * 100 * Math.cos(angle), oy + i * 100 * Math.sin(angle) * sy, 78, 3.5),
            );
        });
        break;
      case 5:
        state.roll = 1;
        h.inv = Math.max(h.inv || 0, 0.48);
        effect("wake", h.x, h.y - 16, 0.62, { angle });
        for (let i = 0; i < 8; i++) at(0.35 + 0.055 * i, () => shot(3, 0.86));
        at(0.91, () => shot(1, 6, 0, true));
        break;
      case 6:
        for (let i = 0; i < 34; i++) at(i * 0.036, () => shot(2, 1.05, ((i < 17 ? i : 33 - i) / 16 - 0.5) * 1.42));
        for (let i = -2; i <= 2; i++) at(1.3 + 0.04 * (i + 2), () => shot(2, 1.25, i * 0.022));
        break;
      case 7:
        toss(0, x, y, true);
        at(0.45, () => detonate(x, y, 172, 3, true));
        for (let i = 0; i < 3; i++)
          at(0.64 + i * 0.24, () => {
            state.pose = 1;
            state.kick = 1;
            for (const o of E.near(g, h, x, y, 172)) {
              effect("shot", h.x, h.y - 32, 0.24, { dx: o.x - h.x, dy: o.y - h.y, side: state.face, pose: 1 });
              hit(o, 3.1);
            }
          });
        break;
      case 8:
        aim(1, true);
        for (const t of [0.18, 0.43]) at(t, () => shot(3, 2));
        at(0.58, () => (state.pose = 1));
        at(1, () => {
          shot(1, 12 * (target?.max ? 2 - target.hp / target.max : 1));
          impact(120, 3);
        });
        break;
      case 9:
        for (let i = 0; i < 20; i++) at(i * 0.046, () => shot(2, 0.6));
        for (let i = 0; i < 3; i++) {
          const a = angle + i * 2.094,
            cx = x + 86 * Math.cos(a),
            cy = y + 86 * Math.sin(a) * sy;
          toss(0.94 + i * 0.13, cx, cy);
          at(1.39 + i * 0.13, () => detonate(cx, cy, 156, 3));
        }
        at(1.69, () => aim(0.76, false));
        at(2.45, () => {
          shot(1, 15, 0, true);
          detonate(x, y, 200, 6);
        });
        break;
      case 10: {
        // 마지막 저격은 처음 조준한 방향으로, 폭약은 표적 중심에 설치한다.
        const focus = pt ? target : foes[Math.floor(foes.length / 2)];
        const cx = focus?.x ?? x,
          cy = focus?.y ?? y;
        const charges = [
          [-168, -32],
          [158, -45],
          [12, 99],
        ].map(([u, v]) => [cx + u, cy + v]);
        const bearing = Math.atan2((cy - h.y) / sy, cx - h.x);
        state.face = Math.cos(bearing) < 0 ? -1 : 1;
        state.operation = { x: h.x, y: h.y, cx, cy, charges, angle: bearing, t: 0, side: state.face };
        h.inv = Math.max(h.inv || 0, 4.6);
        const sound = (snd) =>
          E.fx(g, h.map, { kind: "ring", x: h.x, y: h.y, r: 0, color: "transparent", life: 0.07, t: 0.07, snd });
        for (let i = 0; i < 80; i++) {
          const pistol = i < 40;
          at(pistol ? 0.5 + i * 0.025 : 1.5 + (i - 40) * 0.02, () => {
            const enemies = near(range);
            const o = enemies[i % Math.max(1, enemies.length)];
            if (o) {
              hit(o, pistol ? 0.32 : 0.44);
              effect("trace", o.x, o.y - 30, 0.135, { pistol, from: active.time });
            }
            if (i % 4 === 0) sound("shot");
          });
        }
        charges.forEach(([bx, by], i) => at(2.69 + i * 0.135, () => detonate(bx, by, 205, 4)));
        at(3.03, () => (state.pose = 1));
        at(4, () => {
          sound("cannon");
          state.kick = 1;
          g.shake = 0.6;
          for (const o of near(range)) {
            const px = o.x - h.x,
              py = (o.y - h.y) / sy;
            const center = Math.hypot(o.x - cx, (o.y - cy) / sy) < 200;
            if (
              center ||
              (px * Math.cos(bearing) + py * Math.sin(bearing) >= 0 &&
                Math.abs(px * Math.sin(bearing) - py * Math.cos(bearing)) < 70)
            )
              hit(o, 24);
          }
        });
        break;
      }
    }
    active.angle = angle;
    at(ends[s], () => {
      state.pose = 0;
      state.operation = null;
      active = null;
    });
  }
  function tick(dt) {
    for (let i = 0; i < cd.length; i++) cd[i] = h.trn?.nocd ? 0 : Math.max(0, cd[i] - dt);
    for (let i = effects.length - 1; i >= 0; i--) if ((effects[i].t += dt) >= effects[i].life) effects.splice(i, 1);
    state.kick = Math.max(0, state.kick - dt * 11);
    if (!active) return;
    if (h.down > 0) {
      state.operation = null;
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
    if (state.operation) state.operation.t = active.time;
    const queue = active.events;
    for (const event of queue)
      if (active && event.time <= active.time && !event.done) {
        event.done = true;
        event.fn();
      }
  }
  return state;
}
