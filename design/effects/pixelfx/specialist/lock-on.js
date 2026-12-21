// 네 갈래 방어선용 새 이펙트(12월 21일): 저격 조준이 표적에 잠기는 표시.
import { Lights, fit, WHITE, clamp } from "../../core/index.js";

export const meta = {
  name: "Lock-on",
  desc: "Four corner brackets snap inward in stepped jumps round a turning dotted ring, a split crosshair tightens, and on lock the brackets flash white with a ring pop before blinking out.",
  tags: ["scifi", "ui", "aim", "target", "one-shot"],
  size: [96, 96],
  origin: [48, 48],
  duration: 1,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: ["#0b1a2a", "#163a5a", "#2c6c96", "#4aa0c8", "#86d0e6", "#cdeef6", "#ffffff"], lock: 0.7, seed: 1 },
};

function bracket(p, x, y, sx, sy, L, c) {
  for (let i = 0; i < L; i++) {
    p.px(x + sx * i, y, c);
    p.px(x, y + sy * i, c);
  }
}

export function create(o) {
  const C = fit(o.palette, 7), lights = new Lights(), LOCK = o.lock;
  let t = 0, popped = false;
  return {
    update(dt) {
      t += dt;
      lights.update(dt);
      if (!popped && t >= LOCK) { popped = true; lights.add(0, 0, 30, C[4], 0.8, 0.25); }
    },
    draw(p) {
      if (t >= meta.duration - 0.04) return;
      const u = clamp(t / LOCK, 0, 1), step = Math.floor(u * 5) / 5;          // 다섯 번 끊어 조인다
      const after = t - LOCK, lit = after >= 0 && after < 0.07;
      const fade = after > 0 ? clamp(1 - after / (meta.duration - LOCK), 0, 1) : clamp(t / 0.08, 0, 1);
      const blink = after > 0.12 && Math.floor(after * 20) % 2 === 0;
      if (after > 0.24 || (blink && after > 0.12)) return;
      const r = Math.round(30 - 17 * step), main = lit ? WHITE : step >= 1 ? C[5] : C[4];
      // 도는 점선 고리
      const rr = 21 - 4 * step, turn = t * 3.2;
      for (let j = 0; j < 24; j++) {
        if (j % 3 === 2) continue;
        const a = turn + (j / 24) * Math.PI * 2;
        p.dot(Math.round(Math.cos(a) * rr), Math.round(Math.sin(a) * rr), j % 6 === 0 ? C[5] : C[3], 0.85 * fade);
      }
      // 네 모서리 꺾쇠
      const L = lit ? 9 : 7;
      for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        bracket(p, -sx * r, -sy * r, sx, sy, L, main);
        if (lit) bracket(p, -sx * (r + 1), -sy * (r + 1), sx, sy, L + 1, C[5]);
      }
      // 가운데가 빈 십자선
      const gap = Math.round(6 - 3 * step), arm = Math.round(14 + 8 * (1 - step));
      for (let i = gap; i < gap + arm; i++) {
        const c = i < gap + 3 ? C[5] : C[3];
        p.dot(i, 0, c, fade); p.dot(-i, 0, c, fade); p.dot(0, i, c, fade); p.dot(0, -i, c, fade);
      }
      if (Math.floor(t * 12) % 2 === 0 || after >= 0) p.px(0, 0, lit ? WHITE : C[5]);
      if (after >= 0 && after < 0.22) {
        const k = after / 0.22;
        p.ring(0, 0, 8 + 22 * k, 1, C[5], 1 - k);
        p.glow(0, 0, 26, C[4], 0.5 * (1 - k));
      } else p.glow(0, 0, 14, C[3], 0.18 * fade);
      lights.draw(p);
    },
  };
}
