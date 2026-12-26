/* ── 별의 순례길(1600~2200) 새 기술의 모양 — 판정(astralSkills.js)과 그림(astralFxArt.js)이 같은 셈을 쓴다 ─────────────
   12월 26일 사용자 「스킬 재탕하지말고 새롭게 해」 — 앞 사냥터의 원 · 줄 · 부채꼴 · 돌진 · 도약 대신 새로 만들었다.
   좌표는 땅 기준: 중심(f.x, f.y)에서 dx 그대로, dy 는 squash 로 나눈 값. e = 시작한 뒤 지난 시간(초), warn 까지는 예고다.
   한 번 치는 모양(ONE): c 원 · seg 두 점을 잇는 띠 · half 반원 · petal 꽃잎 · tile 바둑판 · safe 안전한 원만 빼고 전부 · cross 십자 · gaze 움직이면 맞는 원
   움직이는 모양: orb 알 여러 개 · wave 틈 있는 고리(커지거나 조여든다) · spin 도는 빛줄기 · wall 틈 있는 벽 · train 선로 위 열차 · grow 부푸는 원 · pool 남는 웅덩이 */
const TAU = Math.PI * 2;
export const ONE = new Set(["c", "seg", "half", "petal", "tile", "safe", "cross", "gaze"]);

const fold = (v, a, b) => { const L = b - a; let q = (v - a) % (2 * L); if (q < 0) q += 2 * L; return a + (q > L ? 2 * L - q : q); };   // 벽에 튕기기
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

// i 번째 알의 자리(중심에서의 땅 거리) — 아직 안 나왔거나 사라졌으면 null
export function orbAt(f, i, e) {
  const s = e - f.warn - i * (f.dt || 0);
  if (s < 0 || s > f.T) return null;
  const a = f.a + i * (f.da || 0), ca = Math.cos(a), sa = Math.sin(a);
  let al = 0, sd = 0;
  switch (f.path) {
    case "boom": { const u = (s / f.T) * TAU; al = f.L * (1 - Math.cos(u)) / 2; sd = f.W * Math.sin(u); break; }   // 나갔다 돌아온다
    case "sine": al = f.v * s; sd = f.W * Math.sin(s * f.om + i * 2.1); break;                                       // 비틀거리며 간다
    case "bounce": return [fold(ca * f.v * s, -f.bx, f.bx), fold(sa * f.v * s, -f.by, f.by)];
    case "orbit": { const R = f.r0 + i * f.dr, w = a + (i % 2 ? -1 : 1) * (f.v / R) * s; return [Math.cos(w) * R, Math.sin(w) * R]; }
    case "conv": al = f.L * (1 - s / f.T); break;                                                                    // 바깥에서 가운데로
    default: al = (f.r0 || 0) + f.v * s;
  }
  return [ca * al - sa * sd, sa * al + ca * sd];
}
export const waveR = (f, e) => f.r0 + (f.r1 - f.r0) * Math.max(0, Math.min(1, (e - f.warn) / f.T));
export const spinA = (f, e) => f.a + f.om * Math.max(0, e - f.warn);
export const wallD = (f, e) => -f.D + 2 * f.D * Math.max(0, Math.min(1, (e - f.warn) / f.T));
export const trainD = (f, e) => -f.L / 2 - f.body / 2 + (f.L + f.body) * Math.max(0, Math.min(1, (e - f.warn) / f.T));
export const growR = (f, e) => f.r0 + (f.r - f.r0) * Math.max(0, Math.min(1, (e - f.warn) / f.T));
export const lifeOf = (f) => f.warn + (f.T || 0) + ((f.n || 1) - 1) * (f.dt || 0);

const strip = (dx, dy, a, half, w) => { const ca = Math.cos(a), sa = Math.sin(a); return Math.abs(dx * ca + dy * sa) <= half && Math.abs(-dx * sa + dy * ca) <= w / 2; };

// (x, y) 에 선 사람이 e 초에 닿는가 — 알은 닿은 번호(0부터), 아니면 0 · -1. pad 는 여유(시험용)
export function touch(f, e, x, y, sq, pad = 0) {
  const dx = x - f.x, dy = (y - f.y) / sq, d = Math.hypot(dx, dy);
  switch (f.sh) {
    case "c": return d <= f.r + pad && d >= (f.inner ? f.inner - pad : 0) ? 0 : -1;
    case "gaze": return d <= f.r + pad ? 0 : -1;
    case "seg": {
      const ex = f.x1 - f.x, ey = (f.y1 - f.y) / sq, L = Math.hypot(ex, ey) || 1, al = (dx * ex + dy * ey) / L, sd = Math.abs(-dx * ey + dy * ex) / L;
      return al >= -pad && al <= L + pad && sd <= f.w / 2 + pad ? 0 : -1;
    }
    case "half": return d <= f.r + pad && dx * Math.cos(f.a) + dy * Math.sin(f.a) >= -pad ? 0 : -1;
    case "petal": return d <= f.r * Math.max(0, Math.cos(f.n1 * (Math.atan2(dy, dx) - f.a))) + pad ? 0 : -1;
    case "tile": {
      if (Math.abs(dx) > f.half + pad || Math.abs(dy) > f.half + pad) return -1;
      const on = (u, v) => Math.abs(u) <= f.half && Math.abs(v) <= f.half && ((Math.floor((u + f.half) / f.s) + Math.floor((v + f.half) / f.s)) & 1) === f.par;
      return on(dx, dy) || (pad && (on(dx + pad, dy) || on(dx - pad, dy) || on(dx, dy + pad) || on(dx, dy - pad))) ? 0 : -1;
    }
    case "safe": return d <= f.r + pad && !f.pts.some((p) => Math.hypot(x - p[0], (y - p[1]) / sq) <= f.rs - pad) ? 0 : -1;
    case "cross": return strip(dx, dy, f.a, f.len + pad, f.w + pad * 2) || strip(dx, dy, f.a + Math.PI / 2, f.len + pad, f.w + pad * 2) ? 0 : -1;
  }
  if (e < f.warn) return -1;                       // 움직이는 모양은 예고 동안 맞지 않는다
  switch (f.sh) {
    case "orb": {
      for (let i = 0; i < f.n; i++) { const o = orbAt(f, i, e); if (o && Math.hypot(dx - o[0], dy - o[1]) <= f.r + pad) return i; }
      return -1;
    }
    case "wave": {
      if (Math.abs(d - waveR(f, e)) > f.w / 2 + pad) return -1;
      const a = Math.atan2(dy, dx), cut = pad / Math.max(40, d);
      for (let k = 0; k < f.ng; k++) if (Math.abs(angDiff(a, f.ga + (k / f.ng) * TAU)) <= f.gw - cut) return -1;   // 틈 — 여기 서면 지나간다
      return 0;
    }
    case "spin": {
      if (d > f.L + pad || d < f.inner - pad) return -1;
      const a = spinA(f, e);
      for (let k = 0; k < f.n1; k++) { const b = a + (k / f.n1) * TAU, al = dx * Math.cos(b) + dy * Math.sin(b), sd = Math.abs(-dx * Math.sin(b) + dy * Math.cos(b)); if (al > 0 && sd <= f.w / 2 + pad) return 0; }
      return -1;
    }
    case "wall": {
      const ca = Math.cos(f.a), sa = Math.sin(f.a), al = dx * ca + dy * sa, sd = -dx * sa + dy * ca;
      return Math.abs(al - wallD(f, e)) <= f.w / 2 + pad && Math.abs(sd) <= f.H + pad && Math.abs(sd - f.go) > f.gw - pad ? 0 : -1;
    }
    case "train": {
      const ca = Math.cos(f.a), sa = Math.sin(f.a), al = dx * ca + dy * sa, sd = -dx * sa + dy * ca;
      return Math.abs(al - trainD(f, e)) <= f.body / 2 + pad && Math.abs(al) <= f.L / 2 + pad && Math.abs(sd) <= f.w / 2 + pad ? 0 : -1;
    }
    case "grow": return d <= growR(f, e) + pad ? 0 : -1;
    case "pool": return d <= f.r + pad ? 0 : -1;
  }
  return -1;
}
