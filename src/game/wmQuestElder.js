/* ── Weapon Master 008 획득 루트 — 은둔 노인 장면 연출(12월 12일, 획득 루트 기획서 v7 B안) ─────────────
   사용자 「은둔 노인과 교류가 너무 적어 비중을 많이 늘리고 싶어」. 그림만 — 판정 · 저장과 상관없다(내 화면에서만 그린다).
   대사 창이 보이는 대사를 알려 주면(wmQuestScene.js wmqCueLine) 그 대사에 맞춰 노인 · 로데른 · 무기가 맵에서 움직인다.
   장면: 첫 만남 끝(오두막으로) · 오두막(화로 · 찻잔 · 검집 매듭) · 함께 걷는 산길(노인이 앞장서 걷고 기다린다 · 저절로 돌아오는 나뭇가지)
   · 돌문 앞 바위에 앉은 노인 · 바깥마당 울타리 밖 그림자와 흔적 · 통로 기둥 키 눈금 · 옛이야기(수련생 그림자) · 대련 세 판 · 배웅(쇠창살).
   자리는 wmQuestData.js(WMQ_WALK · WMQ_HUT_AT · WMQ_SCENE). 사람 그림은 wm-temp 임시 그림을 기울이고 눌러 움직인다. 나머지는 코드 그림 · pixelfx 시트. */
import { WMQ_SCENE as S, WMQ_WALK as WK, WMQ_HUT_AT as HA, WMQ_ELDER, WMQ_HUT_DOOR, WMQ_FOREST } from './wmQuestData.js';
import { wmqWalkStop, wmqScene, wmqOn } from './wmQuest.js';
import { STORY_ART, storyArtPath } from './storyData.js';
import { setStorySeeThru } from './storyArt.js';
import { load, place, fx, glow, streak, weapon, arrow, bolt, drawDoor, wmqCueNow, wmqKick } from './wmQuestScene.js';

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const easeO = (u) => 1 - (1 - u) ** 3;
const ease = (u) => u * u * (3 - 2 * u);
const mix = (a, b, u) => a + (b - a) * u;
const mixP = (p, q, u) => [mix(p[0], q[0], u), mix(p[1], q[1], u)];
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
const rnd = (a, b = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
const prop = (id) => load(storyArtPath('places', id));
// 지금 대사 열쇠가 pre 로 시작하면 [뒤 글자, 지난 초], 아니면 null. 대사가 바뀐 뒤 오래 지나면(창을 닫았다) 장면을 끝낸다
const cueOf = (pre, maxT = 1e9) => { const c = wmqCueNow(); return c && c.k.startsWith(pre) && c.t < maxT ? [c.k.slice(pre.length), c.t] : null; };

/* ── 사람 그리기 — 임시 그림(512칸 · 발밑 256,496)을 자세대로. sy 앉음(세로 눌림) · lean 기울기 · flip 왼쪽 보기 · dark 실루엣 ── */
function person(ctx, id, x, y, { size = 86, sy = 1, lean = 0, flip = false, a = 1, dark = 0, lift = 0 } = {}) {
  const im = place(id); if (!im || a <= 0) return;
  const k = size / STORY_ART.size;
  ctx.save(); ctx.globalAlpha *= clamp(a);
  if (!dark) { ctx.fillStyle = 'rgba(20,18,12,.25)'; ctx.beginPath(); ctx.ellipse(x, y + 1, size * 0.22, size * 0.06, 0, 0, TAU); ctx.fill(); }
  ctx.translate(x, y - lift); ctx.rotate(lean); ctx.scale(flip ? -1 : 1, sy);
  if (dark) ctx.filter = `brightness(${1 - dark}) contrast(${1 - dark * 0.5})`;
  ctx.drawImage(im, -STORY_ART.feet[0] * k, -STORY_ART.feet[1] * k, size, size);
  ctx.restore();
}
const SIT = 0.8;   // 앉은 자세 — 세로를 누른다
const walkBob = (t) => ({ lift: Math.abs(Math.sin(t * 7)) * 3, lean: Math.sin(t * 7) * 0.03 });

// 나뭇가지 지팡이 — 손(x+16, y-44)에서 땅으로
function stick(ctx, x, y, rot = 0.12, a = 1, glowA = 0) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
  if (glowA > 0) glow(ctx, 0, -26, 40, '230,220,170', glowA);
  ctx.strokeStyle = '#5c4128'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.quadraticCurveTo(3, -26, -1, 0); ctx.stroke();
  ctx.strokeStyle = '#7a5838'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(1, -50); ctx.lineTo(4, -58); ctx.stroke();
  ctx.restore();
}
// 검집 — 매듭이 감긴 낡은 칼집(가운데 기준, 길이 len)
function scabbard(ctx, x, y, rot, len = 120, knot = 1, tm = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = '#4c3020'; ctx.strokeStyle = 'rgba(16,10,6,.85)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-6, -len / 2); ctx.lineTo(6, -len / 2); ctx.lineTo(8, len / 2 - 8); ctx.lineTo(0, len / 2); ctx.lineTo(-8, len / 2 - 8); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b89a62'; ctx.fillRect(-7, -len / 2, 14, 7); ctx.fillRect(-8, len / 2 - 14, 16, 5);
  if (knot > 0) {   // 매듭 — knot 0~1(1 다 묶임), 풀리면 끈이 흔들린다
    const loose = 1 - knot, cy = -len / 2 + 22;
    ctx.strokeStyle = '#d6bf8a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(-2, cy, 9 + loose * 4, 5, 0.3, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, cy + 3); ctx.quadraticCurveTo(14 + loose * 10, cy + 14 + Math.sin(tm * 9) * 6 * loose, 10 + loose * 16, cy + 26 + loose * 10); ctx.stroke();
  }
  ctx.restore();
}

/* ════════ 너덜재 숲 ════════ */
// 함께 걷는 산길 — 노인 자리(내 화면에서만). ws 가 바뀌면 지금 자리에서 다음 쉬는 자리까지 꺾임점을 따라 걷는다
const W = { x: WK.stops[0][0], y: WK.stops[0][1], ws: -1, path: [], last: 0, flip: false, moving: false, walkT: 0 };
function walkUpdate(me) {
  const ws = wmqWalkStop(me), tn = now(), dt = W.last ? Math.min(0.1, tn - W.last) : 0;
  W.last = tn;
  if (ws !== W.ws) {
    if (W.ws < 0 || ws < W.ws || ws === 0) { [W.x, W.y] = WK.stops[ws]; W.path = []; }   // 처음 · 다시 시작 — 바로 그 자리
    else W.path = [...WK.way[ws], WK.stops[ws]].map((p) => [...p]);
    W.ws = ws;
  }
  W.moving = false;
  if (!W.path.length) return;
  const goal = WK.stops[W.ws], far = (p) => Math.hypot(goal[0] - p[0], (goal[1] - p[1]) / 0.78);
  if (Math.hypot(me.x - W.x, (me.y - W.y) / 0.78) > WK.wait && far([me.x, me.y]) > far([W.x, W.y])) return;   // 내가 뒤처져 멀면 멈춰 기다린다(앞서가면 따라온다)
  let step = WK.speed * dt;
  while (step > 0 && W.path.length) {
    const [tx, ty] = W.path[0], d = Math.hypot(tx - W.x, ty - W.y);
    if (d > 0.5) W.flip = tx < W.x;
    if (d <= step) { W.x = tx; W.y = ty; W.path.shift(); step -= d; } else { W.x += (tx - W.x) / d * step; W.y += (ty - W.y) / d * step; step = 0; }
  }
  W.moving = W.path.length > 0;
  if (W.moving) W.walkT += dt;
}
const walkArrived = () => !W.path.length;

function drawForestProps(ctx) {
  // ① 쓰러진 나무 — 통나무
  const [lx, ly] = WK.log;
  ctx.save(); ctx.fillStyle = 'rgba(20,16,10,.3)'; ctx.beginPath(); ctx.ellipse(lx, ly + 6, 96, 14, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#6b4c32'; ctx.strokeStyle = 'rgba(20,12,6,.85)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(lx - 90, ly - 34, 180, 34, 16); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#86603e'; ctx.fillRect(lx - 80, ly - 30, 150, 6);
  ctx.fillStyle = '#b08a5e'; ctx.beginPath(); ctx.ellipse(lx + 88, ly - 17, 9, 16, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#7a5838'; ctx.beginPath(); ctx.ellipse(lx + 88, ly - 17, 4, 8, 0, 0, TAU); ctx.stroke();
  ctx.restore();
}
function rockAt(ctx, at, size) {
  const im = prop('prop-scree-rock'), k = size / STORY_ART.size;
  if (im) ctx.drawImage(im, at[0] - STORY_ART.feet[0] * k, at[1] - STORY_ART.feet[1] * k, size, size);
  else { ctx.save(); ctx.fillStyle = '#8d8a80'; ctx.beginPath(); ctx.ellipse(at[0], at[1] - size * 0.15, size * 0.3, size * 0.18, 0, 0, TAU); ctx.fill(); ctx.restore(); }
}
// 첫 만남 노인 — 매듭을 고쳐 묶다가, 마지막 대사에서 오두막으로 걸어 들어간다
function drawFirstElder(ctx, has, me) {
  const c = cueOf('first', 30), tm = now();
  if (c && c[0] === 'Go') {
    const u = ease(seg(c[1], 0.2, 2.4)), [x, y] = mixP(WMQ_ELDER, WMQ_HUT_DOOR, u), b = walkBob(c[1]);
    person(ctx, 'elder', x, y, { flip: true, lift: u > 0 && u < 1 ? b.lift : 0, lean: u > 0 && u < 1 ? b.lean : 0, a: 1 - seg(c[1], 2.3, 2.8) });
    if (u < 1) stick(ctx, x - 16, y, -0.12, 1 - seg(c[1], 2.3, 2.8));
    return 100;
  }
  if (has(me, 'met')) return 0;
  person(ctx, 'elder', WMQ_ELDER[0], WMQ_ELDER[1], { lean: Math.sin(tm * 1.3) * 0.02, sy: 1 - 0.01 * Math.sin(tm * 2) });
  return 96;
}
// 함께 걷는 산길 · 돌문 앞 — 노인 한 사람
function drawWalkElder(ctx, me, has) {
  const tm = now();
  if (has(me, 'walk')) {   // 돌문 앞 바위에 앉아 있다 — 가끔 고개를 끄덕인다
    const [x, y] = WK.stops[3], nod = cueOf('walk3_', 6) ? 0 : Math.max(0, Math.sin(tm * 0.9)) ** 20 * 0.08;
    person(ctx, 'elder', x, y, { sy: SIT, lean: nod });
    stick(ctx, x + 22, y + 2, 0.3);
    return 80;
  }
  walkUpdate(me);
  const ws = W.ws, here = walkArrived();
  const sitting = here && (ws === 1 || ws === 3);
  const b = W.moving ? walkBob(W.walkT) : { lift: 0, lean: Math.sin(tm * 1.4) * 0.015 };
  let stk = { rot: W.flip ? -0.12 : 0.12, a: 1, glowA: 0, dx: W.flip ? -16 : 16, dy: 0 };
  const c2 = cueOf('walk2_', 20);
  if (ws === 2 && here && c2) {   // 갈라진 바위 앞 — 나뭇가지를 놓친다 → 땅에 닿기 전에 저절로 손으로 돌아온다
    const [j, t] = [Number(c2[0]), c2[1]];
    if (j === 0) { const u = easeO(seg(t, 0.3, 0.9)); stk = { ...stk, rot: mix(stk.rot, 1.35, u), dx: stk.dx + 24 * u, dy: 0 }; }
    else if (j === 1) {
      const up = easeO(seg(t, 0.15, 0.9));
      stk = { ...stk, rot: mix(1.35, stk.rot, up), dx: mix(stk.dx + 24, stk.dx, up), dy: -10 * Math.sin(up * Math.PI), glowA: 0.6 * Math.sin(seg(t, 0.1, 1.2) * Math.PI) };
      if (t > 0.1 && t < 1.2) for (let i = 0; i < 6; i++) { const q = (t * 1.5 + i / 6) % 1; glow(ctx, W.x + stk.dx + (rnd(i, 3) - 0.5) * 30, W.y - q * 60, 6, '240,230,180', 0.7 * (1 - q)); }
    }
  }
  person(ctx, 'elder', W.x, W.y, { flip: W.flip, sy: sitting ? SIT : 1, lift: b.lift, lean: b.lean });
  stick(ctx, W.x + stk.dx, W.y + 2 + stk.dy, stk.rot, stk.a, stk.glowA);
  return sitting ? 80 : 100;
}
// 걷는 자리 이름표 — 노인이 그 자리에 닿았을 때만
export function wmqWalkLabelOk(me, s) { return wmqWalkStop(me) === s.act.i && walkArrived() && W.ws === s.act.i; }

/* ════════ 노인의 오두막 ════════ */
let scabbardT = -1;   // 검집을 걸이에서 내린 때(대사 hut5) — 다시 걸지 않는다(오두막을 나갈 때까지)
function drawHut(ctx, me, has) {
  const tm = now(), c = cueOf('hut', 60), j = c ? Number(c[0]) : -1, t = c ? c[1] : 0;
  // 화로 — 솥 · 불빛 · 김
  const im = prop('prop-d-campfire'), size = 170, k = size / STORY_ART.size, [hx, hy] = HA.hearth;
  glow(ctx, hx, hy - 30, 140 + 10 * Math.sin(tm * 9), '255,150,70', 0.35 + 0.06 * Math.sin(tm * 13));
  if (im) ctx.drawImage(im, hx - STORY_ART.feet[0] * k, hy - STORY_ART.feet[1] * k, size, size);
  const steam = j >= 0 ? 1 : 0.5;
  ctx.save(); ctx.fillStyle = 'rgba(235,235,230,1)';
  for (let i = 0; i < 7; i++) { const q = (tm * 0.35 + i / 7) % 1; ctx.globalAlpha = 0.28 * steam * (1 - q); ctx.beginPath(); ctx.arc(hx + Math.sin(q * 6 + i) * 14, hy - 150 - q * 140, 8 + q * 18, 0, TAU); ctx.fill(); }
  ctx.restore();
  // 낮은 탁자와 찻잔 둘 — 하나를 이쪽으로 민다(hut2)
  const [tx, ty] = HA.table;
  ctx.save(); ctx.fillStyle = 'rgba(20,14,8,.3)'; ctx.beginPath(); ctx.ellipse(tx, ty + 4, 110, 22, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#6e4e32'; ctx.strokeStyle = 'rgba(20,12,6,.85)'; ctx.lineWidth = 1.5;
  ctx.fillRect(tx - 90, ty - 36, 10, 36); ctx.fillRect(tx + 80, ty - 36, 10, 36);
  ctx.beginPath(); ctx.ellipse(tx, ty - 40, 110, 26, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#86603e'; ctx.beginPath(); ctx.ellipse(tx, ty - 44, 96, 20, 0, 0, TAU); ctx.fill(); ctx.restore();
  const cups = has(me, 'hut') || j >= 2 ? 1 : j < 0 ? 0 : 0;
  const slide = has(me, 'hut') ? 1 : j === 2 ? easeO(seg(t, 0.5, 1.3)) : j > 2 ? 1 : 0;
  const pour = j === 2 ? seg(t, 0, 0.5) : 1;
  if (cups || j === 2) [[tx - 40, ty - 46], mixP([tx + 10, ty - 46], [tx + 60, ty - 40], slide)].forEach(([x, y], i) => {
    ctx.save(); ctx.globalAlpha *= j === 2 && i === 0 ? pour : 1;
    ctx.fillStyle = '#d8d0bc'; ctx.strokeStyle = 'rgba(40,30,20,.8)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x - 9, y - 16); ctx.lineTo(x + 9, y - 16); ctx.lineTo(x + 7, y); ctx.lineTo(x - 7, y); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8a6a3a'; ctx.beginPath(); ctx.ellipse(x, y - 16, 9, 3, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(240,240,236,1)';
    for (let s = 0; s < 3; s++) { const q = (tm * 0.5 + s / 3 + i * 0.4) % 1; ctx.globalAlpha = 0.3 * (1 - q); ctx.beginPath(); ctx.arc(x + Math.sin(q * 7) * 4, y - 22 - q * 30, 3 + q * 4, 0, TAU); ctx.fill(); }
    ctx.restore();
  });
  // 검집 — 일곱째 고리에 걸려 있다가 노인 무릎으로
  if (j === 5 && scabbardT < 0) scabbardT = tm;
  const [sx, sy] = HA.seat, rackAt = [1273, 340], lap = [sx + 4, sy - 34];
  const taken = has(me, 'hut') || j >= 6 || (scabbardT >= 0 && (j !== 5 || t > 1.5));   // 대사 hut5 의 1.5초에 걸이에서 내린다
  if (!taken) scabbard(ctx, rackAt[0], rackAt[1], 0, 140, 1, tm);
  // 노인 — 앉아서 주전자를 올리고(hut0), 걸이로 가서 검집을 내려(hut5) 돌아와 매듭을 묶는다
  if (has(me, 'hut') && !c) return 0;   // 대화를 마쳤다 — 노인은 밖에서 기다린다
  let ex = sx, ey = sy, sit = true, lean = Math.sin(tm * 1.2) * 0.015, flip = false, lift = 0;
  if (j === 0) lean = 0.18 * Math.sin(seg(t, 0.2, 1.4) * Math.PI);
  if (j === 3 || j === 4) lean = -0.05;
  let lapA = taken ? 1 : 0, knot = 1;
  if (j === 5) {
    const go = ease(seg(t, 0, 1.4)), back = ease(seg(t, 1.8, 3.2));
    [ex, ey] = t < 1.8 ? mixP([sx, sy], [rackAt[0] - 60, 520], go) : mixP([rackAt[0] - 60, 520], [sx, sy], back);
    sit = t > 3.2; flip = t > 1.6; const b = walkBob(t); if (!sit && (go < 1 || t > 1.8)) { lift = b.lift; lean = b.lean; }
    if (t < 1.5) lapA = 0;
    else if (t < 1.8) { scabbard(ctx, mix(rackAt[0], ex + 20, seg(t, 1.5, 1.8)), mix(rackAt[1], ey - 60, seg(t, 1.5, 1.8)), 0.3, 100, 1, tm); lapA = 0; }
    else if (!sit) { scabbard(ctx, ex + (flip ? -18 : 18), ey - 50, 0.3, 100, 1, tm); lapA = 0; }
    knot = t > 3.4 ? 1 - 0.8 * Math.sin(seg(t, 3.4, 5) * Math.PI) : 1;   // 손이 떨려 한 번 풀린다
  }
  if (j === 6 || j === 7) knot = ease(seg(t, 0, 2.2));
  person(ctx, 'elder', ex, ey, { sy: sit ? SIT : 1, lean, flip, lift });
  if (lapA > 0) {
    scabbard(ctx, lap[0], lap[1], 1.45, 96, knot, tm);
    if ((j === 6 || j === 7) && t < 2.4) glow(ctx, lap[0] - 30, lap[1] - 4, 22, '240,220,160', 0.5 * Math.sin(seg(t, 0, 2.4) * Math.PI));
  }
  return 84;
}

/* ════════ 바깥마당 — 울타리 밖 그림자와 흔적 ════════ */
const DEV_TRACE = [['t_sword', 'sword'], ['t_bow', 'bow'], ['t_staff', 'staff']];
function drawWatch(ctx, me, has) {
  const tm = now(), [x, y] = S.watch;
  DEV_TRACE.forEach(([f, w], i) => {
    if (!has(me, f)) return;
    if (w === 'sword') { ctx.save(); ctx.strokeStyle = '#8fae5a'; ctx.lineWidth = 2; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(x - 50 + k * 3, y - 64); ctx.lineTo(x - 52 + k * 3.4, y - 80); ctx.stroke(); } ctx.fillStyle = '#c9b98a'; ctx.fillRect(x - 54, y - 66, 30, 3); ctx.restore(); }
    if (w === 'bow') { ctx.save(); ctx.translate(x + 70, y - 140); ctx.rotate(-0.4); ctx.fillStyle = '#7a5838'; ctx.fillRect(-26, -1.5, 52, 3); ctx.fillStyle = '#e8e0d0'; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-34, -5); ctx.lineTo(-30, 0); ctx.lineTo(-34, 5); ctx.fill(); ctx.restore(); }
    if (w === 'staff') glow(ctx, x + 10, y - 70, 26, '240,130,80', 0.25 + 0.1 * Math.sin(tm * 3 + i));
  });
  const c = cueOf('seen_', 3.4);
  if (c) {   // 장치를 풀자마자 — 바위 위에 사람 그림자가 잠깐 섰다가 사라진다
    const t = c[1], a = seg(t, 0.4, 0.8) * (1 - seg(t, 2.6, 3.2));
    person(ctx, 'elder', x - 6, y - 60, { dark: 0.92, a: a * 0.75, size: 92 });
  }
  return 60;
}

/* ════════ 연결 통로 — 기둥의 키 눈금 ════════ */
function drawMarks(ctx, me, has) {
  const [x0, y0] = [1500, 600];
  ctx.save(); ctx.strokeStyle = 'rgba(230,214,180,.75)'; ctx.lineWidth = 2;
  const H = [118, 132, 141, 150, 156, 168, 175, 184];
  H.forEach((h, i) => { const x = x0 + (i % 2 ? 10 : -6); ctx.beginPath(); ctx.moveTo(x, y0 - h); ctx.lineTo(x + 22, y0 - h + 1); ctx.stroke(); });
  ctx.fillStyle = has(me, 'mark') ? 'rgba(255,232,180,.95)' : 'rgba(230,214,180,.8)'; ctx.font = "15px 'Do Hyeon', sans-serif"; ctx.textAlign = 'left';
  ctx.fillText('로', x0 - 30, y0 - H[0] + 6);
  ctx.restore();
  return 200;
}

/* ════════ 안쪽 훈련장 — 옛이야기 · 대련 · 배웅 ════════ */
// 로데른 자리 — 대사(tale · taleEnd · les · lok · lpair · lwr)마다
function rodernPose(me) {
  const tm = now(), home = S.rodern;
  const p = { x: home[0], y: home[1], flip: false, lean: Math.sin(tm * 1.2) * 0.012, lift: 0, orbit: 0, ready: 0 };
  const c = wmqCueNow(); if (!c) return p;
  const { k, t } = c;
  const walk = (a, b, t0, t1) => { const u = ease(seg(t, t0, t1)); [p.x, p.y] = mixP(a, b, u); p.flip = b[0] < a[0]; if (u > 0 && u < 1) Object.assign(p, walkBob(t)); };
  if (k === 'tale0') { walk(home, S.touch, 0, 1.4); p.orbit = 1; if (t > 1.4) p.lean = 0.08; }
  else if (k === 'tale1') { [p.x, p.y] = S.touch; p.lean = 0.08; p.orbit = 1; }
  else if (k === 'tale2') { walk(S.touch, S.wall, 0, 1.6); p.orbit = 1; }
  else if (/^tale[349]$/.test(k)) { [p.x, p.y] = S.wall; p.orbit = 1; p.flip = false; }
  else if (k === 'taleEnd0') { walk(S.wall, home, 0.2, 1.8); p.orbit = 1 - seg(t, 1.6, 2.2); }
  else if (/^(taleEnd1|les\d)$/.test(k)) { p.ready = k === 'les1' ? 2 : k === 'les2' ? 3 : 1; }
  // 대련 — 나에게 달려들었다 물러난다
  const dash = (t0, t1, back0, back1) => {
    const to = mixP(home, [me.x, me.y], 0.78), u = easeO(seg(t, t0, t1)), b = ease(seg(t, back0, back1));
    [p.x, p.y] = mixP(mixP(home, to, u), home, b); p.flip = me.x < home[0]; p.lean = 0.12 * u * (1 - b);
  };
  if (k === 'lok0_0') { dash(0, 0.35, 0.9, 1.5); p.ready = 1; }
  if (k === 'lok1_0') { [p.x, p.y] = [home[0], home[1] - 150]; p.ready = 2; p.lean = -0.1 * Math.sin(seg(t, 1.0, 1.4) * Math.PI); }
  if (k === 'lok1_1') { const u = ease(seg(t, 0, 1)); [p.x, p.y] = mixP([home[0], home[1] - 150], home, u); p.lean = Math.sin(t * 10) * 0.03 * (1 - u); }
  if (k === 'les1') { const u = ease(seg(t, 0, 0.8)); [p.x, p.y] = mixP(home, [home[0], home[1] - 150], u); }
  if (k.startsWith('lpair_')) { p.ready = 3; p.lean = -0.06 * Math.sin(seg(t, 0.5, 0.9) * Math.PI); }
  if (k === 'lwr') { dash(0, 0.3, 0.6, 1.1); p.ready = 1; }
  return p;
}
const DAY = (me) => [me.x, me.y - 60];
// 로데른과 그 둘레(옛이야기 무기 돌기 · 대련 칼날 벽 · 세 자루)
function drawRodern(ctx, me, has) {
  const tm = now(), p = rodernPose(me), c = wmqCueNow(), k = c ? c.k : '', t = c ? c.t : 0;
  person(ctx, 'rodern', p.x, p.y, { flip: p.flip, lean: p.lean, lift: p.lift });
  // 등 뒤 무기 — 평소엔 셋이 떠 있고, 옛이야기 동안 천천히 돈다
  const ids = ['bow', 'sword', 'staff'];
  ids.forEach((id, i) => {
    let x, y, H = 60, rot = [0.4, 0, -0.4][i];
    if (p.orbit > 0) { const a = tm * 0.9 + i / 3 * TAU; x = p.x + Math.cos(a) * 54; y = p.y - 70 + Math.sin(a) * 18; rot = Math.cos(a) * 0.3; }
    else { x = p.x + [-30, 0, 30][i]; y = p.y - 100 + Math.sin(tm * 2 + i) * 4; }
    if (p.ready === 1 && id === 'sword') { x = p.x + (p.flip ? -46 : 46); y = p.y - 60; H = 104; rot = p.flip ? -0.8 : 0.8; }
    if (p.ready === 3) { const a = i / 3 * TAU - Math.PI / 2 + Math.sin(tm) * 0.1; x = p.x + Math.cos(a) * 80; y = p.y - 80 + Math.sin(a) * 40; H = 90; glow(ctx, x, y, 40, '240,220,170', 0.25); }
    weapon(ctx, id, x, y, H, rot);
  });
  // 1판 — 맞부딪침 · 화살이 소매를 스친다
  if (k === 'lok0_0') {
    const hit = [p.x, p.y - 60];
    if (t > 0.3 && t < 0.6) { fx(ctx, 'cross', t - 0.3, mix(hit[0], me.x, 0.4), hit[1] + 20, 1.8); wmqKick(t, 0.32, 0.35); }
    arrow(ctx, DAY(me), [p.x + 18, p.y - 70], seg(t, 0.45, 0.78), tm);
    if (t > 0.78 && t < 1.2) fx(ctx, 'hit', t - 0.78, p.x + 18, p.y - 40, 1.2);
  }
  // 2판 — 칼날 벽을 세우고, 마력이 벽을 흩고, 검 끝이 목 앞에서 멈춘다
  const wallAt = (i) => [mix(p.x - 160, p.x + 160, i / 4), p.y + 110];
  if (k === 'les1' || k === 'lok1_0' || (k === 'lwr' && has(me, 'l1') && !has(me, 'l2'))) {
    for (let i = 0; i < 5; i++) {
      let [x, y] = wallAt(i), a = k === 'les1' ? seg(t, 0.3 + i * 0.12, 0.6 + i * 0.12) : 1, rot = 0;
      if (k === 'lok1_0') { const u = easeO(seg(t, 0.35, 1.0)); x += (i - 2) * 90 * u; y -= 160 * u * (1 - u) * 2; rot = (i - 2) * u * 1.4; a = 1 - seg(t, 0.8, 1.2); }
      weapon(ctx, 'sword', x, y - 40 + Math.sin(tm * 3 + i) * 3, 90, rot + Math.PI, a);
    }
    if (k === 'lok1_0') {
      bolt(ctx, DAY(me), [p.x, p.y + 70], seg(t, 0, 0.35));
      if (t > 0.35 && t < 0.8) glow(ctx, p.x, p.y + 70, 160 * seg(t, 0.35, 0.8), '255,170,120', 0.7 * (1 - seg(t, 0.35, 0.8)));
      wmqKick(t, 0.4, 0.3);
      const u = easeO(seg(t, 0.95, 1.15));
      if (u > 0) { streak(ctx, me.x, me.y - 60, mix(me.x, p.x + 30, u), mix(me.y - 60, p.y - 70, u), 12, '220,226,240', 1 - seg(t, 1.1, 1.4)); weapon(ctx, 'sword', mix(me.x, p.x + 34, u), mix(me.y - 60, p.y - 72, u), 100, Math.atan2(p.y - me.y, p.x - me.x) + Math.PI / 2); }
    }
  }
  if (k === 'lok1_1') weapon(ctx, 'sword', p.x + 34, p.y - 72, 100, -0.9, 1 - seg(t, 0.6, 1.2));
  // 3판 — 고른 두 자루가 날아가 로데른의 세 자루와 맞부딪친다
  if (k.startsWith('lpair_')) {
    k.slice(6).split(',').forEach((id, i) => {
      const u = easeO(seg(t, 0.1 + i * 0.25, 0.5 + i * 0.25)), back = ease(seg(t, 1.2, 1.8));
      const to = [p.x + (i ? 40 : -40), p.y - 80], [x, y] = mixP(mixP(DAY(me), to, u), DAY(me), back);
      if (u > 0) weapon(ctx, id, x, y, 90, Math.atan2(to[1] - me.y, to[0] - me.x) + Math.PI / 2, 1 - seg(t, 1.6, 1.9));
      if (t > 0.5 + i * 0.25 && t < 0.9 + i * 0.25) fx(ctx, 'cross', t - 0.5 - i * 0.25, to[0], to[1] + 30, 1.6);
    });
    wmqKick(t, 0.5, 0.3); wmqKick(t, 0.75, 0.3);
  }
  // 틀림 — 무딘 칼등으로 툭
  if (k === 'lwr' && t > 0.25 && t < 0.6) fx(ctx, 'hit', t - 0.25, me.x, me.y - 30, 0.9);
  return 100;
}
// 옛 수련생 그림자 — 줄지어 서서 검을 휘두르는 시늉(흐린 코드 그림)
function drawGhosts(ctx) {
  const c = wmqCueNow(); if (!c) return;
  const { k, t } = c, G = S.ghosts;
  let a = 0;
  if (k === 'tale2') a = seg(t, 0.8, 2.2); else if (/^tale[349]$/.test(k)) a = 1; else if (k === 'taleEnd0') a = 1 - seg(t, 0, 1.2);
  if (a <= 0) return;
  const tm = now();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < G.n; i++) {
    const row = Math.floor(i / 4), col = i % 4, x = mix(G.x0, G.x1, (col + 0.5 * (row % 2)) / 4), y = mix(G.y0, G.y1, row / 2);
    const h = 64 + rnd(i, 2) * 26 - (i === G.n - 1 ? 18 : 0), sw = Math.sin(tm * 2.6 + i * 0.7), ia = a * (0.22 + 0.08 * Math.sin(tm * 1.7 + i)) * seg(a * G.n, i * 0.6, i * 0.6 + 2);
    ctx.globalAlpha = ia; ctx.fillStyle = 'rgb(170,190,220)'; ctx.strokeStyle = 'rgb(200,215,240)';
    ctx.beginPath(); ctx.ellipse(x, y - h * 0.32, h * 0.13, h * 0.3, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - h * 0.78, h * 0.11, 0, TAU); ctx.fill();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 6, y - h * 0.55); ctx.lineTo(x + 6 + Math.cos(-1.2 + sw * 0.9) * h * 0.6, y - h * 0.55 + Math.sin(-1.2 + sw * 0.9) * h * 0.6); ctx.stroke();
  }
  ctx.restore();
}
// 배웅 — 문까지 함께 걸어 나와 돌아서고, 창살이 내려오고, 수호자 곁에 앉는다
function drawBye(ctx, me, which) {
  const c = cueOf('bye', 60), j = c ? Number(c[0]) : -1, t = c ? c[1] : 0, tm = now();
  let [x, y] = S.byeFrom, flip = false, sit = false, lean = Math.sin(tm * 1.2) * 0.012, lift = 0, swordLap = 0;
  if (j === 0) { const u = ease(seg(t, 0, 2.2)); [x, y] = mixP(S.byeFrom, S.byeDoor, u); if (u > 0 && u < 1) lift = walkBob(t).lift; }
  else if (j === 1) { [x, y] = S.byeDoor; lean = 0.1 * Math.sin(seg(t, 0.3, 1.1) * Math.PI); }
  else if (j === 2) { const u = ease(seg(t, 0.6, 2.8)); [x, y] = mixP(S.byeDoor, S.byeSit, u); flip = true; if (u > 0 && u < 1) lift = walkBob(t).lift; }
  else if (j === 3) { [x, y] = S.byeSit; sit = true; swordLap = ease(seg(t, 0.2, 1.4)); }
  const bars = j < 2 ? 0 : j === 2 ? ease(seg(t, 0.3, 1.0)) : 1;
  if (j === 2) wmqKick(t, 1.0, 0.35);
  if (which === 'rod') {
    person(ctx, 'rodern', x, y, { flip, sy: sit ? SIT : 1, lean, lift });
    const sw = mixP([x, y - 104 + Math.sin(tm * 2) * 4], [x + 2, y - 40], swordLap);
    weapon(ctx, 'sword', sw[0], sw[1], mix(64, 84, swordLap), mix(0, 1.5, swordLap));
    return;
  }
  drawDoor(ctx, bars, S.byeBars);
  if (j === 3) {   // 장면이 어두워진다 — 화면을 덮는 옅은 어둠(내 앞에 그린다)
    ctx.save(); ctx.globalAlpha = 0.45 * ease(seg(t, 1.2, 3.2)); ctx.fillStyle = '#0c0906';
    ctx.fillRect(me.x - 2400, me.y - 2000, 4800, 4000); ctx.restore();
  }
}

/* ── 배우 목록 — wmQuestArt wmqSpotsOn 이 조사 자리와 함께 y 순서로 줄 세운다 ── */
export function wmqElderActors(me, mapId, has) {
  if (!me || !me.bag || me.map !== mapId || !wmqOn(me)) return [];
  const out = [], actor = (id, at) => out.push({ id, map: mapId, at, scene: 1, elder: 1, name: '', act: { k: 'scene' } });
  if (mapId !== 'wm_hut') scabbardT = -1;   // 오두막을 나가면 검집 장면을 처음으로
  setStorySeeThru(mapId === WMQ_FOREST && has(me, 'hut') && !has(me, 'walk') ? [{ x: W.x, y: W.y }] : []);
  if (mapId === WMQ_FOREST && has(me, 'met') && !has(me, 'picked')) {
    actor('el-log', WK.log); actor('el-rock', WK.rock); actor('el-seat', WK.seat);
    if (has(me, 'hut') && !has(me, 'rescued')) { if (!has(me, 'walk')) walkUpdate(me); actor('el-walk', has(me, 'walk') ? WK.stops[3] : [W.x, W.y]); }
  }
  if (mapId === WMQ_FOREST && !has(me, 'hut') && cueOf('firstGo', 30)) actor('el-first', WMQ_HUT_DOOR);
  if (mapId === 'wm_hut') actor('el-hut', HA.seat);
  if (mapId === 'wm_yard') actor('el-watch', S.watch);
  if (mapId === 'wm_passage') actor('el-marks', [1500, 610]);
  if (mapId === 'wm_hall' && has(me, 'g3')) {
    if (wmqScene(me) === 'bye') { actor('el-bye-rod', S.byeSit); actor('el-bye-bars', S.byeBars); }
    actor('el-ghosts', [S.ghosts.x0, S.ghosts.y1 + 1]);
  }
  return out;
}
export function drawWmqElderActor(ctx, me, s, has) {
  const id = s.id;
  if (id === 'el-log') return void drawForestProps(ctx);
  if (id === 'el-rock') return void rockAt(ctx, WK.rock, 190);
  if (id === 'el-seat') return void rockAt(ctx, WK.seat, 120);
  if (id === 'el-walk') return void drawWalkElder(ctx, me, has);
  if (id === 'el-first') return void drawFirstElder(ctx, has, me);
  if (id === 'el-hut') return void drawHut(ctx, me, has);
  if (id === 'el-watch') return void drawWatch(ctx, me, has);
  if (id === 'el-marks') return void drawMarks(ctx, me, has);
  if (id === 'el-ghosts') return void drawGhosts(ctx);
  if (id === 'el-bye-rod') return void drawBye(ctx, me, 'rod');
  if (id === 'el-bye-bars') return void drawBye(ctx, me, 'bars');
}
// 조사 자리 몸 그리기 — 노인 · 로데른이 선 자리. 머리 위 높이를 돌려준다(이름표 자리)
export function drawWmqElderSpot(ctx, me, s, has) {
  if (s.id === 'elder') return cueOf('firstGo', 30) ? 0 : drawFirstElder(ctx, has, me);
  if (s.id === 'hall-rodern' && has(me, 'g3')) return drawRodern(ctx, me, has);
  return 0;
}
/* ── 카메라 — rpgArt follow 가 매 프레임 부른다(대사가 뜬 뒤 잠깐만) ── */
export function wmqElderCam(g, me, M) {
  if (!me || me.map !== M.id) return;
  const c = wmqCueNow(); if (!c) return;
  const { k, t } = c, focus = (x, y) => { g.camFocus = { x, y, map: M.id, lift: 0, until: performance.now() + 250 }; };
  if (M.id === 'wm_hut' && /^hut[345]$/.test(k) && t < 6) return focus(mix(me.x, 1100, 0.6), 520);
  if (M.id === WMQ_FOREST && k === 'firstGo' && t < 3) return focus(mix(me.x, WMQ_HUT_DOOR[0], 0.5), mix(me.y, WMQ_HUT_DOOR[1], 0.5));
  if (M.id === 'wm_yard' && k.startsWith('seen_') && t < 3) return focus(mix(me.x, S.watch[0], 0.55), mix(me.y, S.watch[1] - 60, 0.55));
  if (M.id === 'wm_hall' && /^(tale[0-49]|taleEnd0)$/.test(k) && t < 8) { const p = rodernPose(me); return focus(mix(me.x, p.x, 0.5), mix(me.y, p.y, 0.5) - 40); }
  if (M.id === 'wm_hall' && /^(lok|lpair|lwr|les)/.test(k) && t < 3) return focus(mix(me.x, S.rodern[0], 0.5), mix(me.y, S.rodern[1], 0.5) - 40);
  if (M.id === 'wm_hall' && k.startsWith('bye') && wmqScene(me) === 'bye') return focus(1200, k === 'bye3' ? mix(1300, 900, seg(t, 0, 2)) : 1240);
}
