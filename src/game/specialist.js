import { acSlowDur, acStun } from './abyssCards.js';   // 심연의 탑 강화 카드 — 탑 밖이면 값 그대로
import { wide } from "./rune.js";   // 스킬 범위 능력치
// 격자 연습장 전용. 사거리와 판정은 바닥 단위, 이펙트는 월드 좌표.
// 몸 크기 배수 — 무희 010 · 011 서 있는 키(약 79)에 맞춘다(옛 키 62 × 1.27, 12월 21일 사용자 「저번 히든직업 크기에 맞춰」).
// 그림(rpgArt.js · specialistArt.js)과 총구 · 던지는 손 높이가 함께 따른다
export const SPEC_BODY_SCALE = 1.27;
const GUN_Y = 32 * SPEC_BODY_SCALE, HAND_Y = 30 * SPEC_BODY_SCALE;
// 자세별 총구 자리 — 발밑 기준(총을 쏘는 높이 GUN_Y 에서 더한 값)
export const specMuzzle = (pose, side) => [[0, 46, 25, 21][pose] * side * SPEC_BODY_SCALE, (pose === 1 ? 2 : -7) * SPEC_BODY_SCALE];
export const kit = [
  ["fire", "권총", 0.42, 450, "가까운 적에게 한 발"],
  ["use1", "트리플 팽", 4, 700, "약점에 저격 3연발 · 마지막 탄은 폭발"],
  ["use2", "브리치 러시", 5, 550, "철갑탄 18연사 후 폭발탄 3점사"],
  ["bSmash", "집속 수류탄", 7, 550, "중심 폭발 후 자탄 6개 연쇄 폭발 · 4초간 피해 25% 증가"],
  ["bSword", "블루 랜서", 6, 800, "관통탄이 지나간 자리에 지연 폭발 8회"],
  ["use5", "리버스 킬", 6, 700, "후방 3칸 무적 회피 · 권총 8발과 반격 저격"],
  ["adv", "크로스 파이어", 8, 600, "좌우 왕복 관통 사격 34발 · 둔화 후 중앙 집중 사격"],
  ["bShot", "섬광 돌파", 9, 550, "섬광탄으로 2초 기절 · 범위 내 전원에게 3회 저격"],
  ["wskill", "레드라인", 12, 750, "표적에 두 발을 꽂고 남은 체력이 낮을수록 강한 처형탄 발사"],
  ["skill", "킬 존", 22, 700, "20발 집중 연사 → 삼각 폭파 → 초대형 관통 저격"],
].map(([act, name, cd, range, desc], s) => ({ act, name, cd, range, desc, s }));

/* o — 실제 게임 연결(sxJob.js, 12월 21일 2차 각성). 연습장은 빈 값으로 예전과 같다.
   emit: 연출을 g.fx(kind "sk_sp")로 내보낸다(손님 화면) · allow(s): 쓸 수 있는 기술(각성 시험) · mul(s, 대상): 피해 배율(직업 레벨 · 연마 · 패시브)
   cdMul(s): 대기 배율(전술 운용 연마) · onCast(s) · onHit(대상, s, 'shot'|'blast', 시전 번호) · evo(): 직업 Lv.100 진화 · wide(): Lv.175 킬 존 확장 */
export function specialist(E, g, h, sy, o = {}) {
  const cd = kit.map(() => 0),
    effects = [],
    exposed = new WeakMap();
  const state = { range: kit[0].range, cd, effects, cast, basic, tick, pose: 0, kick: 0, roll: 0, heat: 0, expose: (m, t) => exposed.set(m, g.t + t) };
  let active = null, casts = 0;
  const reach = (s) => (o.reach ? o.reach(s, kit[s].range) : kit[s].range);
  const near = (r) => E.near(g, h, h.x, h.y, r);
  const effect = (kind, x, y, life, data = {}) => {
    const seed = Math.random() * 6;
    if (!o.emit) return void effects.push({ skill: active?.s, seed, kind, x, y, life, t: 0, ...data });
    if (kind === "shell") return;   // 탄피는 손님 화면이 총구 불꽃에 붙여 그린다 — 보낼 연출 수를 줄인다
    const { target, ...rest } = data;
    E.fx(g, h.map, { kind: "sk_sp", e: kind, x, y, life, t: life, sk: active?.s ?? 0, seed, ...rest, ...(target ? { tid: target.id } : {}) });
  };
  function basic(force) {
    if (active || (!force && !near(reach(0)).length)) return;
    cast(0);
    h.cd = kit[0].cd;
    h.fireQ = 0;
  }
  function cast(s, pt) {
    if (!kit[s] || (active && active.s !== 0) || h.down > 0 || (cd[s] && !h.trn?.nocd) || (o.allow && !o.allow(s))) return;
    const range = reach(s),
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
    cd[s] = s ? kit[s].cd * (o.cdMul ? o.cdMul(s) : 1) : 0;
    const cast = ++casts, evo = !!(o.evo && o.evo());
    active = { s, time: 0, events };
    o.onCast?.(s, cast);
    if (s) state.heat = 1;
    state.face = Math.cos(angle) < 0 ? -1 : 1;
    state.aimV = Math.sin(angle);   // 위아래로 겨눈 정도 — 무릎 저격 그림의 앞 · 뒤를 고른다(specialistArt.js specialistBody)
    function hit(m, mul, slow = false, origin = h) {
      const dmg = E.base(h) * mul * ((exposed.get(m) || 0) > g.t ? 1.25 : 1) * (o.mul ? o.mul(s, m) : 1);
      o.onHit?.(m, s, origin === h ? "shot" : "blast", cast, mul);
      if (s === 0) E.basic(g, h, m, dmg);
      else E.strike(g, h, m, dmg);
      if (slow) m.slow = Math.max(m.slow || 0, 1.5 * acSlowDur(h));
      effect("hit", m.x, m.y - 30, mul >= 10 ? 0.62 : 0.34, { angle: Math.atan2(m.y - origin.y, m.x - origin.x), mul });
    }
    function shot(pose, mul, spread = null, heavy = false) {
      state.pose = pose;
      state.kick = 1;
      const lock = spread === null && target && !target.dead && near(range).includes(target);
      const a = lock ? Math.atan2((target.y - h.y) / sy, target.x - h.x) : angle + (spread || 0);
      const u = Math.cos(a),
        v = Math.sin(a);
      state.face = u < 0 ? -1 : 1;
      state.aimV = v;
      h.dir = state.face;
      const len = lock ? Math.hypot(target.x - h.x, (target.y - h.y) / sy) : range;
      effect("shot", h.x, h.y - GUN_Y, pose === 1 ? 0.32 : 0.17, {
        dx: u * len,
        dy: v * len * sy,
        pose,
        heavy,
        side: state.face,
      });
      effect("shell", h.x, h.y - GUN_Y, 0.45, { side: state.face });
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
      r = wide(E, h, r);
      effect("blast", cx, cy, 0.72, { r, flash });
      g.shake = Math.max(g.shake || 0, r > 130 ? 0.48 : 0.2);
      if (r >= 100)
        E.fx(g, h.map, { kind: "ring", x: cx, y: cy, r: 0, color: "transparent", life: 0.08, t: 0.08, snd: "cannon" });
      for (const o of E.near(g, h, cx, cy, r)) {
        hit(o, mul, false, { x: cx, y: cy });
        if (flash) o.stun = Math.max(o.stun || 0, acStun(g, h, o, 2));
        if (s === 3) exposed.set(o, g.t + 4);
      }
    }
    function toss(t, cx, cy, flash = false) {
      at(t, () => {
        state.pose = 0;
        effect("throw", h.x, h.y - HAND_Y, 0.45, { dx: cx - h.x, dy: cy - h.y + HAND_Y, flash });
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
    const ends = [0.18, 0.87, 1.36, 1.32, 1.2, 1.14, 1.68, 1.39, 1.31, 2.82];
    if (evo) ends.splice(0, 10, 0.18, 0.95, 1.36, 1.62, 1.2, 1.14, 1.9, 1.5, 1.31, 2.9);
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
        if (evo) at(0.78, () => shot(1, 2.4, 0, true));   // 진화 — 마지막 폭발 뒤 후방까지 꿰뚫는 추가탄
        break;
      case 2:
        for (let i = 0; i < 18; i++) at(i * 0.048, () => { shot(2, 0.43); if (evo && i % 6 === 5) impact(60, 0.5); });   // 진화 — 연사 도중 고폭탄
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
          if (evo) at(0.65 + life, () => detonate(x + dx, y + dy, 60, 0.6));   // 진화 — 자탄 자리에 2차 소형 폭발
        }
        break;
      case 4:
        aim(0.42, false);
        at(0.42, () => {
          shot(1, 7, 0, true);
          const ox = h.x,
            oy = h.y;
          for (let i = 1; i <= 8; i++)
            at(0.42 + 0.065 * i, () => {
              const cx = ox + i * 100 * Math.cos(angle), cy = oy + i * 100 * Math.sin(angle) * sy;
              detonate(cx, cy, 78, 3.5);
              if (evo && i % 2 === 0) for (const k of [-1, 1]) detonate(cx - k * 70 * Math.sin(angle), cy + k * 70 * Math.cos(angle) * sy, 48, 1.2);   // 진화 — 양옆 충격파
            });
        });
        break;
      case 5:
        state.roll = 1;
        h.inv = Math.max(h.inv || 0, 0.48);
        if (evo) { const gx = h.x, gy = h.y; toss(0, gx, gy); at(0.4, () => detonate(gx, gy, 110, 2)); }   // 진화 — 회피 시작 자리에 수류탄
        effect("wake", h.x, h.y - 16, 0.62, { angle });
        for (let i = 0; i < 8; i++) at(0.35 + 0.055 * i, () => shot(3, 0.86));
        at(0.91, () => shot(1, 6, 0, true));
        break;
      case 6:
        for (let i = 0; i < 34; i++) at(i * 0.036, () => shot(2, 1.05, ((i < 17 ? i : 33 - i) / 16 - 0.5) * 1.42));
        for (let i = -2; i <= 2; i++) at(1.3 + 0.04 * (i + 2), () => shot(2, 1.25, i * 0.022));
        if (evo) for (let i = 0; i < 8; i++) at(1.55 + 0.03 * i, () => shot(2, 0.9, (i - 3.5) * 0.06));   // 진화 — 전방 추가 난사
        break;
      case 7:
        toss(0, x, y, true);
        at(0.45, () => detonate(x, y, 172, 3, true));
        for (let i = 0; i < 3; i++)
          at(0.64 + i * 0.24, () => {
            state.pose = 1;
            state.kick = 1;
            for (const o of E.near(g, h, x, y, wide(E, h, 172))) {
              effect("shot", h.x, h.y - GUN_Y, 0.24, { dx: o.x - h.x, dy: o.y - h.y, side: state.face, pose: 1 });
              hit(o, 3.1);
            }
          });
        if (evo) at(1.4, () => { for (const o of E.near(g, h, x, y, wide(E, h, 172))) hit(o, 2); });   // 진화 — 표적별 추가 사격
        break;
      case 8:
        aim(1, true);
        for (const t of [0.18, 0.43]) at(t, () => shot(3, 2));
        at(0.58, () => (state.pose = 1));
        at(1, () => {
          shot(1, 12 * (target?.max ? 2 - target.hp / target.max : 1));
          impact(120, 3);
          if (evo) impact(170, 1.5);   // 진화 — 처형탄 파편이 주변으로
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
          detonate(x, y, o.wide && o.wide() ? 260 : 200, 6);   // Lv.175 — 최종 사격 범위 확장
        });
        if (evo) for (const t of [2.6, 2.75]) at(t, () => shot(1, 8, 0, true));   // 진화 — 마지막 관통 저격 3연발
        break;
    }
    active.angle = angle;
    at(ends[s], () => {
      state.pose = 0;
      active = null;
      state.live = null;
    });
  }
  function tick(dt) {
    for (let i = 0; i < cd.length; i++) cd[i] = h.trn?.nocd ? 0 : Math.max(0, cd[i] - dt);
    for (let i = effects.length - 1; i >= 0; i--) if ((effects[i].t += dt) >= effects[i].life) effects.splice(i, 1);
    state.kick = Math.max(0, state.kick - dt * 11);
    if (!active || !active.s) state.heat = Math.max(0, state.heat - dt / 0.8);
    if (!active) return;
    if (h.down > 0) {
      active = null;
      state.live = null;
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
