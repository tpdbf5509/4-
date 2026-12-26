/* ── 별의 순례길(1600~2200) 몬스터 새 기술 판정(12월 26일 사용자 「스킬 재탕하지말고 새롭게 해」) ─────────────
   highCombat.js 가 모르는 kind 를 여기로 넘긴다. 수치는 highData.js, 모양은 astralShapes.js. 판정은 방장 · 전용 서버만 한다.
   일반 · 정예의 기술은 지역마다 하나씩 다 다르고(24가지), 보스의 대표 기술도 보스마다 다르다(12가지).
     일반  chase 쫓아오는 불길 · boom 돌아오는 초승달 · bubble 떠다니다 터지는 방울 · cross 십자 뒤 엇십자 · mark 따라다니는 표식 · gust 비틀대는 회오리
           split 갈라지는 조각 · grow 부푸는 꽃망울 · puddle 남는 쇳물 · cuts 세 번 긋는 그림자 · fissure 앞으로 뻗는 균열 · converge 사방에서 모이는 별
     정예  mine 밟으면 터지는 알 · wave 틈 있는 물결 · pull 끌어당기는 소용돌이 · gaze 움직이면 맞는 눈 · bounce 튕기는 석탄 · spiral 나선 번개
           cage 가두는 기둥 · vine 뻗는 덩굴 · bands 안팎으로 옮겨 가는 울림 · swap 자리 바꾸기 · hook 끌어오는 이빨 · memory 순서대로 터지는 별
     보스  starfall 떨어져 갈라지는 별 · halves 반달 · wall 틈 있는 해일 · stars 별자리 잇기 · rails 선로와 열차 · grid 바둑판 벼락
           prism 수정에 꺾이는 빛 · petal 번갈아 피는 꽃 · spin 도는 햇살 · safe 그늘만 안전 · coil 조여드는 고리 · orrery 도는 행성 */
import { ONE, touch, orbAt, lifeOf } from "./astralShapes.js";
import { ASTRAL_IDS, ASTRAL_CAP, ASTRAL_MOB_SKILL } from "./highData.js";

const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const HIT_GAP = 0.35;                              // 알 여러 개를 한꺼번에 맞지 않게 — 한 묶음에 맞은 뒤 쉬는 시간
const TICK = { spin: 0.6, grow: 0.6, pool: 0.5 }; // 겹쳐 서 있으면 다시 맞는 간격
const STILL = { look: 0.2, move: 12 };            // 응시 — 마지막 0.2초에 이만큼(px) 움직이면 맞는다

const live = (h, map) => h && h.map === map && h.down <= 0;

/* 모양 하나를 깐다 — 같은 값을 화면(fx)과 판정(g.asHz)에 함께 넘긴다 */
function lay(E, g, m, f, mul, more = {}) {
  const st = ASTRAL_IDS.indexOf(m.hreg0), life = lifeOf(f);
  const o = { kind: "sk_as", st, ...f, t: life, life };
  if (o.x1 === undefined && more.tx !== undefined) { o.x1 = more.tx; o.y1 = more.ty; }
  E.fx(g, m.map, o);
  const z = { f: o, e: 0, map: m.map, dmg: m.dmg * mul, src: m, hit: {}, ...more };
  (g.asHz || (g.asHz = [])).push(z);
  return z;
}
const boom = (E, g, z) => E.fx(g, z.map, { ...z.f, kind: "sk_as", hit: 1, warn: 0, t: 0.5, life: 0.5, ...(z.quiet ? {} : { snd: "boom" }) });

/* 한 대 — 일반 몹 기술(z.bud)은 기술 하나가 한 사람에게서 깎는 몫이 정해져 있다(ASTRAL_MOB_SKILL). 몫을 다 깎으면 그 기술에는 더 맞지 않는다 */
function strike(E, g, h, z) {
  const B = z.bud;
  if (!B) { E.hurtHero(g, h, z.dmg, z.src, "sk"); return; }
  const cap = ASTRAL_MOB_SKILL.share * E.statHp(h) * Math.min(1, B.pow / ASTRAL_MOB_SKILL.full), used = B.used[h.pi] || 0;
  const dmg = Math.min(cap * Math.min(1, z.dmg / B.pow), cap - used);
  if (dmg < 1) return;
  if (!(h.inv > 0)) B.used[h.pi] = used + dmg;      // 대쉬로 피한 것은 세지 않는다
  E.hurtHero(g, h, dmg, z.src, "sk");
}

export function tickAstral(E, g, dt) {
  const L = g.asHz;
  if (!L || !L.length) return;
  g.asHz = [];                                     // 도는 동안 새로 깔린 것은 다음 틱부터
  const keep = L.filter((z) => {
    const f = z.f, sq = E.squash;
    z.e += dt;
    if (ONE.has(f.sh)) {
      if (f.sh === "gaze" && !z.at && z.e >= f.warn - STILL.look) z.at = g.heroes.map((h) => (h ? [h.x, h.y] : null));
      if (z.e < f.warn) return true;
      g.heroes.forEach((h) => {
        if (!live(h, z.map) || touch(f, z.e, h.x, h.y, sq) < 0) return;
        if (f.sh === "gaze") { const a = z.at && z.at[h.pi]; if (!a || Math.hypot(h.x - a[0], h.y - a[1]) <= STILL.move) return; }
        const inv = h.inv > 0;
        strike(E, g, h, z);
        if (z.on && !inv) z.on(h);
      });
      boom(E, g, z);
      if (z.end) z.end();
      return false;
    }
    if (f.sh === "mark") {                         // 표식 — 따라다니다가 발밑에 떨어진다
      if (z.e < f.T) return true;
      const h = g.heroes[f.pi];
      if (live(h, z.map)) z.end(h);
      return false;
    }
    if (f.sh === "mine") {                         // 알 — 굳은 뒤 가까이 오면 터진다
      if (z.e >= lifeOf(f)) return false;
      if (z.e < f.warn || !g.heroes.some((h) => live(h, z.map) && Math.hypot(h.x - f.x, (h.y - f.y) / sq) <= f.near)) return true;
      E.fx(g, z.map, { kind: "cut", ref: f.fid, x: f.x, y: f.y, t: 0.01, life: 0.01 });
      z.end();
      return false;
    }
    if (f.sh === "pull") {                         // 소용돌이 — 걷기보다 느리게 끌어당기고 끝에 가운데가 터진다
      if (z.e >= f.warn) g.heroes.forEach((h) => { if (live(h, z.map) && !(h.inv > 0) && Math.hypot(h.x - f.x, (h.y - f.y) / sq) <= f.r) E.pull(g, h, f.x, f.y, f.v * dt); });
      if (z.e < lifeOf(f)) return true;
      const c = { ...f, sh: "c", r: f.rb };
      g.heroes.forEach((h) => { if (live(h, z.map) && touch(c, 0, h.x, h.y, sq) >= 0) strike(E, g, h, z); });
      boom(E, g, { ...z, f: c });
      return false;
    }
    if (f.sh === "drag") {                         // 이빨에 걸린 사람을 끌어온다
      const h = g.heroes[f.pi];
      if (live(h, z.map)) E.pull(g, h, f.x, f.y, f.v * dt);
      return z.e < f.T;
    }
    if (z.e >= lifeOf(f)) { if (z.end) z.end(); return false; }
    g.heroes.forEach((h) => {
      if (!live(h, z.map)) return;
      const i = touch(f, z.e, h.x, h.y, sq);
      if (i < 0) return;
      const H = z.hit[h.pi] || (z.hit[h.pi] = { t: -9, k: [] });
      if (TICK[f.sh] ? z.e - H.t < TICK[f.sh] : H.k.includes(i) || z.e - H.t < HIT_GAP) return;
      H.t = z.e; H.k.push(i);
      strike(E, g, h, z);
    });
    return true;
  });
  g.asHz = keep.concat(g.asHz);
}

/* 기술 하나 — highCombat.js startMove 가 부른다. H = { landAt, heroesOn } */
export function startAstral(E, g, m, mv, tg, M, H) {
  const map = m.map, SQ = E.squash, warn = mv.warn || 0.8, mul = mv.mul || 1.5;
  if ((g.asHz || []).filter((z) => z.map === map).length >= (m.boss ? ASTRAL_CAP.boss : ASTRAL_CAP.mob)) return false;   // 너무 많이 깔리지 않게
  const bud = m.boss || m.type.endsWith("_elite") ? null : { pow: m.dmg * mul, used: {} };   // 일반 몹 — 기술 하나가 깎는 몫
  const cast = (e, w, b, f, k, more) => lay(e, w, b, f, k, bud ? { ...more, bud } : more);
  m.hreg0 = m.hreg0 || m.type.replace("_elite", "");
  const at = (x, y) => H.landAt(E, M, x, y, 0);
  const off = (x, y, a, d) => [x + Math.cos(a) * d, y + Math.sin(a) * d * SQ];
  const aim = (x, y, h) => Math.atan2((h.y - y) / SQ, h.x - x);
  const later = (t, fn) => (t > 0 ? E.later(g, t, () => { if (!m.dead || mv.death) fn(); }) : fn());
  const C = (x, y, r, w, k = mul, more = {}, f = {}) => cast(E, g, m, { sh: "c", x, y, r, warn: w, ...f }, k, more);
  const people = () => [tg, ...H.heroesOn(E, g, m).filter((h) => h !== tg && E.dist(m.x, m.y, h.x, h.y) <= (mv.range || 600) * 1.2)].filter((h) => live(h, map));
  const X = m.x, Y = m.y, ta = aim(X, Y, tg);
  m.hbusy = mv.busy ?? Math.min(warn, 1) * 0.7;
  switch (mv.k) {
    /* ── 일반 ── */
    case "chase": {                                // 땅속 불길이 사람을 쫓으며 차례로 솟는다
      let [x, y] = off(X, Y, ta, 60);
      for (let i = 0; i < mv.n; i++) later(i * mv.gap, () => {
        const h = live(tg, map) ? tg : people()[0]; if (!h) return;
        const d = Math.min(mv.step, Math.hypot(h.x - x, (h.y - y) / SQ));
        [x, y] = off(x, y, aim(x, y, h), d);
        C(x, y, mv.r, warn, mul, { quiet: i % 2 });
      });
      return true;
    }
    case "boom": {                                 // 초승달 칼날 — 사람 자리까지 나갔다가 돌아온다
      const L = Math.max(220, Math.min(mv.L, Math.hypot(tg.x - X, (tg.y - Y) / SQ) + 20));
      for (let i = 0; i < (mv.n || 1); i++) cast(E, g, m, { sh: "orb", path: "boom", x: X, y: Y, n: 1, a: ta + (i - ((mv.n || 1) - 1) / 2) * (mv.da || 0.7), L, W: (i % 2 ? -1 : 1) * mv.W, T: mv.T, r: mv.r, warn }, mul, { tx: tg.x, ty: tg.y });
      return true;
    }
    case "bubble": {                               // 천천히 떠다니다 멈춘 자리에서 터진다
      const T = Math.max(1, Math.min(mv.T, Math.hypot(tg.x - X, (tg.y - Y) / SQ) / mv.v + 0.15));   // 사람 곁에서 멈춘다
      const f = { sh: "orb", path: "sine", x: X, y: Y, n: mv.n, a: ta - (mv.n - 1) * 0.3, da: 0.6, v: mv.v, W: 46, om: 2.6, T, r: mv.r, warn };
      cast(E, g, m, f, mul * 0.7, { tx: tg.x, ty: tg.y, end: () => { for (let i = 0; i < f.n; i++) { const o = orbAt(f, i, f.warn + f.T); if (o) C(...at(f.x + o[0], f.y + o[1] * SQ), mv.rb, 0.7, mul, { quiet: i > 0 }); } } });
      return true;
    }
    case "cross": {                                // 창이 꽂힌 자리에서 십자, 곧 엇갈린 십자
      const [x, y] = at(tg.x, tg.y), a = rnd(0, Math.PI / 2);
      for (let i = 0; i < (mv.n || 2); i++) later(i * mv.gap, () => cast(E, g, m, { sh: "cross", x, y, a: a + i * Math.PI / 4, len: mv.len, w: mv.w, warn }, mul));
      return true;
    }
    case "mark": {                                 // 검표 — 표식이 따라다니다가 그 자리에 떨어진다
      people().slice(0, mv.n || 1).forEach((h) => {
        for (let i = 0; i < (mv.times || 1); i++) later(i * (mv.gap || 0.8), () => {
          if (!live(h, map)) return;
          cast(E, g, m, { sh: "mark", x: h.x, y: h.y, pi: h.pi, r: mv.r, T: mv.T, warn: 0 }, 0, { end: (q) => C(...at(q.x, q.y), mv.r, warn) });
        });
      });
      return true;
    }
    case "gust": {
      cast(E, g, m, { sh: "orb", path: "sine", x: X, y: Y, n: mv.n, a: ta - (mv.n - 1) * mv.da / 2, da: mv.da, v: mv.v, W: mv.W, om: 3, T: mv.T, r: mv.r, warn }, mul, { tx: tg.x, ty: tg.y });
      return true;
    }
    case "split": {                                // 날아가 멈춘 자리에서 여러 조각으로 갈라진다
      const d = Math.max(140, Math.hypot(tg.x - X, (tg.y - Y) / SQ)), [x, y] = off(X, Y, ta, d);
      cast(E, g, m, { sh: "orb", x: X, y: Y, n: 1, a: ta, v: mv.v, T: d / mv.v, r: mv.r, warn }, mul, { tx: x, ty: y,
        end: () => cast(E, g, m, { sh: "orb", x, y, n: mv.n, a: rnd(0, TAU), da: TAU / mv.n, v: mv.v2, T: mv.T, r: mv.r * 0.8, warn: 0.4 }, mul * 0.8) });
      return true;
    }
    case "grow": {                                 // 꽃망울이 부풀다가 터진다
      const [x, y] = at(tg.x, tg.y);
      cast(E, g, m, { sh: "grow", x, y, r0: 24, r: mv.r, T: mv.T, warn }, mul * 0.5, { end: () => C(x, y, mv.r, 0.05) });
      return true;
    }
    case "puddle": {
      for (let i = 0; i < (mv.n || 1); i++) {
        const [x, y] = i ? at(...off(tg.x, tg.y, rnd(0, TAU), rnd(130, 220))) : at(tg.x, tg.y);
        C(x, y, mv.r, warn, mul, { quiet: i > 0, end: () => cast(E, g, m, { sh: "pool", x, y, r: mv.r * 0.92, T: mv.T, warn: 0 }, mul * 0.25) });
      }
      return true;
    }
    case "cuts": {                                 // 그림자가 사람 자리를 여러 쪽에서 긋는다
      const a0 = rnd(0, Math.PI);
      for (let i = 0; i < mv.n; i++) later(i * mv.gap, () => {
        const h = live(tg, map) ? tg : people()[0]; if (!h) return;
        const a = a0 + i * (Math.PI / mv.n) * 1.3, [x, y] = off(h.x, h.y, a + Math.PI, mv.len / 2), [x1, y1] = off(h.x, h.y, a, mv.len / 2);
        cast(E, g, m, { sh: "seg", x, y, x1, y1, w: mv.w, warn }, mul, { quiet: i % 2 });
      });
      return true;
    }
    case "fissure": {                              // 몹 자리에서 사람 쪽으로 땅이 차례로 갈라진다
      for (let j = 0; j < (mv.fan || 1); j++) {
        const a = ta + (j - ((mv.fan || 1) - 1) / 2) * 1.05;
        for (let i = 0; i < mv.n; i++) later(i * mv.gap, () => { const [x, y] = off(X, Y, a, 70 + i * mv.step); C(x, y, mv.r + i * (mv.up || 0), warn, mul, { quiet: i % 3 || j }); });
      }
      return true;
    }
    case "converge": {                             // 둘레의 별이 한 곳으로 모인다 — 빈 쪽으로 빠져나간다
      const [x, y] = at(tg.x, tg.y);
      cast(E, g, m, { sh: "orb", path: "conv", x, y, n: mv.n, a: rnd(0, TAU), da: TAU / (mv.n + mv.miss), L: mv.L, T: mv.T, r: mv.r, rb: mv.rb, warn }, mul, { end: () => C(x, y, mv.rb, 0.05) });
      return true;
    }
    /* ── 정예 ── */
    case "mine": {                                 // 달궈진 알 — 가까이 가면 터진다
      const mine = (g.asHz || []).filter((z) => z.src === m && z.f.sh === "mine").length;
      const n = Math.min(mv.n, mv.cap - mine); if (n <= 0) return false;
      const a = rnd(0, TAU), bx = mv.death ? X : tg.x, by = mv.death ? Y : tg.y;
      for (let i = 0; i < n; i++) {
        const [x, y] = at(...off(bx, by, a + (i / n) * TAU, rnd(110, 230))), fid = `as${(g.asId = (g.asId || 0) + 1)}`;
        cast(E, g, m, { sh: "mine", x, y, r: mv.r, near: mv.near, T: mv.T, warn, fid }, mul, { end: () => C(x, y, mv.r, mv.fuse) });
      }
      return true;
    }
    case "wave": case "nova": case "coil": {                    // 틈 있는 고리 — wave · nova 는 퍼지고 coil 은 사람을 둘러싸고 조여든다
      const [x, y] = mv.k === "coil" ? at(tg.x, tg.y) : [X, Y]; let ga = rnd(0, TAU);
      for (let i = 0; i < mv.n; i++) later(i * mv.gap, () => {
        ga += rnd(0.5, 0.9) * (Math.random() < 0.5 ? -1 : 1);
        cast(E, g, m, { sh: "wave", x, y, r0: mv.k === "coil" ? mv.r : 40, r1: mv.k === "coil" ? 0 : mv.r, T: mv.T, w: mv.w, ng: mv.ng, gw: mv.gw, ga, warn }, mul);
      });
      return true;
    }
    case "pull": {
      const [x, y] = mv.self ? [X, Y] : at(...off(tg.x, tg.y, rnd(0, TAU), 90));
      cast(E, g, m, { sh: "pull", x, y, r: mv.r, rb: mv.rb, v: mv.v, T: mv.T, warn }, mul);
      return true;
    }
    case "gaze": {
      const [x, y] = [X, Y];
      E.say(g, map, X, Y - 100 * m.size, "멈춰라!", "#ffe6a0");
      cast(E, g, m, { sh: "gaze", x, y, r: mv.r, warn }, mul);
      m.hbusy = warn;
      return true;
    }
    case "bounce": {
      const [x, y] = mv.death ? [X, Y] : at((X + tg.x) / 2, (Y + tg.y) / 2);
      cast(E, g, m, { sh: "orb", path: "bounce", x, y, n: mv.n, a: rnd(0, TAU), da: TAU / mv.n + 0.23, v: mv.v, bx: mv.bx, by: mv.by, T: mv.T, r: mv.r, warn }, mul);
      return true;
    }
    case "spiral": {
      for (let j = 0; j < (mv.arms || 1); j++) cast(E, g, m, { sh: "orb", x: X, y: Y, n: mv.n, a: ta + (j / (mv.arms || 1)) * TAU, da: mv.da, dt: mv.dt, r0: 30, v: mv.v, T: mv.T, r: mv.r, warn }, mul);
      return true;
    }
    case "cage": {                                 // 기둥이 둘러싸고 가운데가 터진다 — 한쪽이 열려 있다
      const [x, y] = at(tg.x, tg.y), a = rnd(0, TAU), N = 11;
      for (let i = 0; i < N - 3; i++) { const [px, py] = off(x, y, a + (i / N) * TAU, mv.ring); C(px, py, mv.rp, warn, mul, { quiet: i > 0, end: () => cast(E, g, m, { sh: "pool", x: px, y: py, r: mv.rp, T: mv.T, warn: 0, post: 1 }, mul * 0.4) }); }
      C(x, y, mv.r, warn + mv.hold, mul * 1.2);
      return true;
    }
    case "vine": {                                 // 덩굴 — 꺾이며 사람 쪽으로 자란다
      for (let j = 0; j < (mv.arms || 1); j++) {
        let x = X, y = Y, a = ta + (j - ((mv.arms || 1) - 1) / 2) * (mv.fan || 0.9);
        for (let i = 0; i < mv.n; i++) later(i * mv.gap, () => {
          const h = live(tg, map) ? tg : people()[0]; if (!h) return;
          let turn = aim(x, y, h) - a; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
          a += Math.max(-0.7, Math.min(0.7, turn)) + (i % 2 ? 0.28 : -0.28);
          const [x1, y1] = off(x, y, a, mv.step);
          cast(E, g, m, { sh: "seg", x, y, x1, y1, w: mv.w, warn }, mul, { quiet: i % 3 || j });
          x = x1; y = y1;
        });
      }
      return true;
    }
    case "bands": {                                // 울림이 안 → 밖(또는 밖 → 안)으로 옮겨 간다
      const n = mv.n, back = Math.random() < 0.5;
      for (let i = 0; i < n; i++) { const b = back ? n - 1 - i : i; later(i * mv.gap, () => C(X, Y, (b + 1) * mv.w, warn, mul, {}, b ? { inner: b * mv.w } : {})); }
      return true;
    }
    case "swap": {                                 // 그림자 자리 바꾸기 — 몹이 있던 자리가 곧 터진다
      cast(E, g, m, { sh: "link", x: X, y: Y, pi: tg.pi, T: 0, warn }, 0, { end: () => {
        const h = tg; if (m.dead || !live(h, map)) return;
        if (h.inv > 0 || E.dist(m.x, m.y, h.x, h.y) > mv.reach) return;       // 대쉬했거나 멀리 벗어나면 안 바뀐다
        const [x, y] = [m.x, m.y];
        m.x = h.x; m.y = h.y; h.x = x; h.y = y; if (h.dest) h.dest = null;
        E.fx(g, map, { kind: "sk_as", sh: "swapped", st: ASTRAL_IDS.indexOf(m.hreg0), x, y, x1: m.x, y1: m.y, warn: 0, t: 0.45, life: 0.45, snd: "dash" });
        C(x, y, mv.r, mv.fuse);
      } });
      m.hbusy = warn;
      return true;
    }
    case "hook": {                                 // 이빨 — 맞으면 몹 앞까지 끌려온다
      const [x1, y1] = off(X, Y, ta, mv.len);
      cast(E, g, m, { sh: "seg", x: X, y: Y, x1, y1, w: mv.w, warn, tooth: 1 }, mul, { on: (h) => {
        const [x, y] = off(X, Y, ta, 70);
        (g.asHz || (g.asHz = [])).push({ f: { sh: "drag", x, y, pi: h.pi, v: 1300, T: 0.35, warn: 0 }, e: 0, map, hit: {} });
        if (mv.bite && !m.dead) C(x, y, mv.bite, mv.fuse, mul);
      } });
      m.hbusy = warn + 0.2;
      return true;
    }
    case "memory": {                               // 번호 차례대로 켜지고 같은 차례로 터진다
      const a = rnd(0, TAU), bx = tg.x, by = tg.y;
      for (let i = 0; i < mv.n; i++) { const [x, y] = i ? at(...off(bx, by, a + (i * 2 / (mv.n - 1 | 1)) * TAU, mv.ring)) : at(bx, by); later(i * mv.gap, () => C(x, y, mv.r, warn, mul, {}, { num: i + 1 })); }
      return true;
    }
    /* ── 보스 ── */
    case "starfall": {                             // 별이 떨어지고 그 자리에서 조각이 사방으로 튄다
      const list = people();
      for (let i = 0; i < mv.n; i++) later(i * mv.gap, () => {
        const h = list[i % list.length]; if (!h) return;
        const [x, y] = i % 2 ? at(...off(h.x, h.y, rnd(0, TAU), rnd(120, 240))) : at(h.x, h.y);
        C(x, y, mv.r, warn, mul, { end: () => cast(E, g, m, { sh: "orb", x, y, n: mv.bits, a: rnd(0, TAU), da: TAU / mv.bits, r0: 30, v: mv.v, T: mv.T, r: mv.rb, warn: 0.25 }, mul * 0.6) }, { star: 1 });
      });
      return true;
    }
    case "halves": {                               // 반달 — 달이 차고 기울듯 반쪽씩 번갈아
      const a0 = ta + rnd(0.85, 1.15) * (Math.random() < 0.5 ? -1 : 1);   // 조금 비껴서 — 한가운데를 겨누면 걸어서 못 벗어난다
      for (let i = 0; i < mv.n; i++) later(i * mv.gap, () => cast(E, g, m, { sh: "half", x: X, y: Y, r: mv.r, a: a0 + i * (mv.turn || Math.PI), warn }, mul));
      return true;
    }
    case "wall": {                                 // 해일 — 한 군데만 틈이 있다
      const [x, y] = [tg.x, tg.y], a = rnd(-0.4, 0.4) + (Math.random() < 0.5 ? Math.PI : 0);
      for (let i = 0; i < mv.n; i++) later(i * mv.gap, () => cast(E, g, m, { sh: "wall", x, y, a: a + i * (mv.turn || 0), D: mv.D, H: mv.H, T: mv.T, w: mv.w, go: rnd(-190, 190), gw: mv.gw, warn }, mul));
      return true;
    }
    case "stars": {                                // 별자리 — 별을 찍고 하나씩 이은 뒤 별마다 터진다
      const n = mv.n, a = rnd(0, TAU), skip = n >= 7 ? 3 : 2;
      const P = Array.from({ length: n }, (_, i) => at(...off(tg.x, tg.y, a + (i / n) * TAU, mv.ring * rnd(0.85, 1.1))));
      for (let i = 0; i < n; i++) { const p = P[(i * skip) % n], q = P[((i + 1) * skip) % n]; later(i * mv.gap, () => cast(E, g, m, { sh: "seg", x: p[0], y: p[1], x1: q[0], y1: q[1], w: mv.w, warn }, mul, { quiet: i % 2 })); }
      C(...at(tg.x, tg.y), mv.r, warn, mul, { quiet: 1 }, { star: 1 });              // 가운데 별 — 서 있던 자리도 비켜야 한다
      later(n * mv.gap, () => P.forEach((p, i) => C(p[0], p[1], mv.r, warn, mul, { quiet: i > 0 }, { star: 1 })));
      return true;
    }
    case "rails": {                                // 선로가 깔리고 열차가 차례로 지나간다
      const a = Math.random() < 0.6 ? 0 : rnd(-0.6, 0.6), [x, y] = [tg.x, tg.y];
      const order = Array.from({ length: mv.n }, (_, i) => i).sort(() => Math.random() - 0.5);
      order.forEach((k, i) => later(i * mv.gap, () => { const [lx, ly] = off(x, y, a + Math.PI / 2, (k - (mv.n - 1) / 2) * mv.lane); cast(E, g, m, { sh: "train", x: lx, y: ly, a: a + (k % 2 ? Math.PI : 0), L: mv.L, body: mv.body, w: mv.w, T: mv.T, warn }, mul); }));
      return true;
    }
    case "grid": {
      const [x, y] = [tg.x, tg.y];
      for (let i = 0; i < mv.n; i++) later(i * mv.gap, () => cast(E, g, m, { sh: "tile", x, y, s: mv.s, half: mv.s * mv.cells / 2, par: i & 1, warn }, mul));
      return true;
    }
    case "prism": {                                // 빛이 수정에 닿은 뒤 사람 쪽으로 꺾인다
      const a = rnd(0, TAU), P = Array.from({ length: mv.n }, (_, i) => at(...off(X, Y, a + (i / mv.n) * TAU, mv.ring)));
      P.forEach((p, i) => {
        cast(E, g, m, { sh: "seg", x: X, y: Y, x1: p[0], y1: p[1], w: mv.w, warn }, mul, { quiet: i > 0 });
        later(mv.gap, () => { const L = people(), h = L[i % L.length]; if (!h) return; const b = aim(p[0], p[1], h); for (let j = 0; j < mv.rays; j++) { const [x1, y1] = off(p[0], p[1], b + (j - (mv.rays - 1) / 2) * mv.fan, mv.len); cast(E, g, m, { sh: "seg", x: p[0], y: p[1], x1, y1, w: mv.w, warn, gem: 1 }, mul, { quiet: i || j }); } });
      });
      return true;
    }
    case "petal": {
      const a = rnd(0, TAU);
      for (let i = 0; i < mv.n; i++) later(i * mv.gap, () => cast(E, g, m, { sh: "petal", x: X, y: Y, r: mv.r, n1: mv.petals, a: a + (i & 1) * Math.PI / mv.petals, warn }, mul));
      return true;
    }
    case "spin": {                                 // 작은 해가 떠서 햇살이 돈다
      cast(E, g, m, { sh: "spin", x: X, y: Y, n1: mv.n, L: mv.L, w: mv.w, inner: 50, a: ta + Math.PI / mv.n, om: mv.om * (Math.random() < 0.5 ? -1 : 1), T: mv.T, warn }, mul);
      return true;
    }
    case "safe": {                                 // 일식 — 그늘 안만 안전하다
      const [x, y] = [tg.x, tg.y], a = rnd(0, TAU);
      const pts = Array.from({ length: mv.n }, (_, i) => at(...off(x, y, a + (i / mv.n) * TAU, rnd(130, mv.far))));
      cast(E, g, m, { sh: "safe", x, y, r: mv.r, rs: mv.rs, pts, warn }, mul);
      return true;
    }
    case "orrery": {
      cast(E, g, m, { sh: "orb", path: "orbit", x: X, y: Y, n: mv.n, a: rnd(0, TAU), da: 2.4, r0: mv.r0, dr: mv.dr, v: mv.v, T: mv.T, r: mv.r, warn }, mul);
      return true;
    }
  }
  m.hbusy = 0;
  return false;
}
// combo 에서 다음 기술까지 — 여러 번 나누어 까는 기술은 다 깔린 뒤에 잇는다
export const astralMore = (s) => (s.gap && s.n && !["wall", "wave", "coil", "nova"].includes(s.k) ? (s.n - 1) * s.gap : s.gap && s.n ? (s.n - 1) * s.gap * 0.6 : 0);
