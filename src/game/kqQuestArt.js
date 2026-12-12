/* ── Kitsune 009 획득 루트 「꺼진 청월의 아홉 번째 문」 그림(12월 12일) ─────────────
   바닥은 Codex 로 뽑은 story/ground/kq_*.webp(storyArt.js drawStoryBackdrop). 소품 · 그림자 셋 · 청하는 kq-quest/*.webp(512칸 · 발 488).
   판정과 상관없다 — 내 화면(me)의 진행(kqView · kqHas)만 그린다. 그림을 못 불러오면 코드 도형으로 대신한다.
   장면은 대화만 나오지 않게 맵에서 움직인다: 숲길 불씨가 앞서 날며 석등을 켜고 · 다리 위 여우불 · 실이 끊기고 · 달이 떠오르고 · 회랑 등이 켜지고 · 부적이 가면으로 날아간다. */
import { textUp } from './bodyScale.js';
import { KQ_CUE, KQ_SPOTS, KQ_PATH, KQ_BRIDGE, KQ_PILLARS, KQ_POND, KQ_HALL, KQ_SANCTUM, KQ_TRIAL as TR, kqSpotMap } from './kqQuestData.js';
import { kqSpotShown, kqHas, kqOn, kqView } from './kqQuest.js';

const SQ = 0.78, CW = 512, FEET = 488 / 512, BASE = '/assets/game/rpg/kq-quest/';
const C = { blue: '#9fdcff', pale: '#e0f8ff', deep: '#2685ff', night: '#0a173f', red: '#c8504a', ink: 'rgba(14,22,40,.86)', line: 'rgba(159,220,255,.55)', text: '#e8f4ff' };
const SHEETS = { props: 4, foes: 3, chungha: 2, talisman: 3 };   // talisman: 0 온전한 부적 · 1 위쪽 반 · 2 아래쪽 반(한 장을 찢어 만들어 맞물리면 0 과 같다)
const imgs = new Map();
function img(name) {
  if (typeof Image === 'undefined') return null;
  if (!imgs.has(name)) { const im = new Image(); imgs.set(name, im); im.onerror = () => imgs.set(name, null); im.src = `${BASE}${name}.webp`; }
  const im = imgs.get(name);
  return im && im.complete && im.naturalWidth ? im : null;
}
// 시트 한 칸을 발(x, y) 기준으로 — size 는 그릴 너비. part: 칸 안 세로 [위, 아래](0~1) 만 그린다
function cell(ctx, sheet, i, x, y, size, flip, alpha = 1, part) {
  const im = img(sheet); if (!im) return false;
  const cols = SHEETS[sheet], sx = (i % cols) * CW, sy = Math.floor(i / cols) * CW;
  const [p0, p1] = part || [0, 1];
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(im, sx, sy + CW * p0, CW, CW * (p1 - p0), -size / 2, -size * FEET + size * p0, size, size * (p1 - p0));
  ctx.restore();
  return true;
}
function label(ctx, text, x, y) {
  ctx.save(); textUp(ctx, x, y); ctx.font = "14px 'Do Hyeon', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 18;
  ctx.fillStyle = C.ink; ctx.fillRect(x - w / 2, y - 11, w, 22);
  ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.strokeRect(x - w / 2 + .5, y - 10.5, w - 1, 21);
  ctx.fillStyle = C.text; ctx.fillText(text, x, y); ctx.restore();
}
function glow(ctx, x, y, r, rgb, a, flat = SQ) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(1, flat);
  const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
function shadow(ctx, x, y, rx, a = 0.3) { ctx.save(); ctx.fillStyle = `rgba(8,12,24,${a})`; ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.28, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
// 여우불 — 위로 일렁이는 푸른 불꽃 한 송이
function foxfire(ctx, x, y, r, time, a = 1) {
  glow(ctx, x, y, r * 2.6, '80,170,255', 0.35 * a, 1);
  ctx.save(); ctx.globalAlpha *= a; ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) {
    const k = 1 - i * 0.28, sway = Math.sin(time * 6 + i * 1.7) * r * 0.25;
    ctx.fillStyle = i === 2 ? 'rgba(230,248,255,.9)' : i === 1 ? 'rgba(130,200,255,.75)' : 'rgba(40,120,255,.55)';
    ctx.beginPath(); ctx.moveTo(x - r * k, y); ctx.quadraticCurveTo(x - r * k * 0.8, y - r * 1.4 * k, x + sway, y - r * 2.4 * k);
    ctx.quadraticCurveTo(x + r * k * 0.8, y - r * 1.4 * k, x + r * k, y); ctx.arc(x, y, r * k, 0, Math.PI); ctx.fill();
  }
  ctx.restore();
}

/* ── 조사 자리 · 장식 — 사람과 앞뒤를 맞춘다(rpgArt.js order) ── */
export function kqSpotsOn(me, mapId) {
  if (!me || !me.bag || !kqOn(me) || !kqSpotMap(mapId) || me.map !== mapId) return [];
  const out = KQ_SPOTS.filter((s) => s.map === mapId && !s.npc && kqSpotShown(me, s));
  if (mapId === 'kq_path') KQ_PATH.lamps.forEach((at, i) => out.push({ deco: 'lamp', i, at }));
  if (mapId === 'kq_thread' && kqHas(me, 'thread')) KQ_PILLARS.forEach((p, i) => out.push({ deco: 'pillar', i, at: p.at }));   // 다 푼 뒤에도 기둥은 남는다
  if (mapId === 'kq_hall' && kqHas(me, 'pages')) out.push({ deco: 'gate', at: KQ_HALL.door });
  if (mapId === 'kq_sanctum' && !out.some((s) => s.id === 'chungha')) out.push({ deco: 'chungha', at: KQ_SANCTUM.chungha });
  if (mapId === 'kq_bridge') { const v = kqView(me); if (v && v.sc && v.sc.k === 'ghost') out.push({ deco: 'ghost', at: KQ_BRIDGE.ghost, t: v.sc.t }); }
  return out;
}

// 숲길 — 내가 지난 길 차례. 불씨는 그보다 한 칸 앞에서 기다린다(화면만)
const ember = { x: 0, y: 0, map: '' };
function pathIndex(me) {
  let bi = 0, bd = 1e9;
  KQ_PATH.way.forEach(([x, y], i) => { const d = Math.hypot(me.x - x, me.y - y); if (d < bd) { bd = d; bi = i; } });
  return bi;
}
function lampLit(me, i) {
  if (kqHas(me, 'path')) return true;
  const [lx, ly] = KQ_PATH.lamps[i];
  let li = 0, bd = 1e9;
  KQ_PATH.way.forEach(([x, y], j) => { const d = Math.hypot(lx - x, ly - y); if (d < bd) { bd = d; li = j; } });
  return pathIndex(me) + 1 >= li;
}

export function drawKqSpot(ctx, me, s, time) {
  const [x, y] = s.at;
  if (s.deco === 'lamp') { const lit = lampLit(me, s.i); shadow(ctx, x, y, 50); cell(ctx, 'props', lit ? 1 : 0, x, y, 170); if (lit) glow(ctx, x, y - 110, 70, '90,180,255', 0.3 + Math.sin(time * 3 + s.i) * 0.06, 1); return; }
  if (s.deco === 'pillar') { shadow(ctx, x, y, 55); cell(ctx, 'props', 3, x, y, 240); return; }
  if (s.deco === 'gate') { cell(ctx, 'props', 6, x, y, 330); glow(ctx, x, y - 140, 120, '80,170,255', 0.25 + Math.sin(time * 2) * 0.05, 1); return; }
  if (s.deco === 'chungha') return void drawChungha(ctx, me, x, y, time);
  if (s.deco === 'ghost') { const a = Math.min(1, s.t / 1.2) * 0.55; cell(ctx, 'chungha', 1, x, y, 280, true, a) || glow(ctx, x, y - 120, 60, '200,240,255', a, 1); glow(ctx, x, y - 140, 110, '120,200,255', a * 0.4, 1); return; }
  const k = s.act.k, v = kqView(me);
  let top = 60;
  if (k === 'rite') {
    const open = kqHas(me, 'open'), lit = open || (v && v.rite && v.rite.st >= 2);
    shadow(ctx, x, y, 70);
    if (cell(ctx, 'props', lit ? 1 : 0, x, y, 190)) top = 175; else { ctx.save(); ctx.fillStyle = '#7d7a6e'; ctx.fillRect(x - 30, y - 160, 60, 160); ctx.restore(); top = 170; }
    if (lit) { const f = 0.3 + Math.sin(time * (open ? 2 : 9)) * 0.08; glow(ctx, x, y - 150, 90, '80,170,255', f, 1); foxfire(ctx, x, y - 150 + Math.sin(time * 2) * 4, 7, time, 0.9); }
    if (!lit && v && v.rite && v.rite.st === 1) glow(ctx, x, y - 150, 50, '80,170,255', 0.08 + Math.min(1, v.rite.t / 10) * 0.18, 1);   // 기다릴수록 안에서 불씨가 비친다
  } else if (k === 'door') {
    if (s.id === 'stone-way') { for (let i = 0; i < 5; i++) glow(ctx, x - 40 + Math.sin(time + i) * 20, y + 80 - i * 40, 50, '80,170,255', 0.22, SQ); top = 40; }
    else if (s.id === 'hall-door') { cell(ctx, 'props', kqHas(me, 'pages') ? 6 : 5, x, y, 330); top = 300; }
    else if (s.id === 'arena-in') { cell(ctx, 'props', 6, x, y, 300); glow(ctx, x, y - 130, 120, '80,170,255', 0.3, 1); top = 280; }
    else { glow(ctx, x, y, 60, '120,200,255', 0.22 + Math.sin(time * 2) * 0.06); top = 30; }
  } else if (k === 'pillar') {
    const done = v && v.thr.includes(s.act.i);
    shadow(ctx, x, y, 55); cell(ctx, 'props', done ? 3 : 2, x, y, 240); top = 230;
  } else if (k === 'half') {
    const b = Math.sin(time * 2) * 6;
    glow(ctx, x, y - 40, 90, '200,235,255', 0.35, 1);
    cell(ctx, 'talisman', 1, x, y + 10 + b, 150); top = 110;
  } else if (k === 'page') {
    const read = kqHas(me, `p${s.act.i + 1}`);
    shadow(ctx, x, y, 70); cell(ctx, 'props', 4, x, y, 170); top = 150;
    if (!read) glow(ctx, x, y - 90, 70, '200,235,255', 0.25 + Math.sin(time * 3) * 0.08, 1);
  } else if (k === 'altar') {
    glow(ctx, x, y - 60, 160, '80,170,255', 0.18 + Math.sin(time * 1.6) * 0.06, 1); foxfire(ctx, x, y - 80, 10, time, 0.8); top = 120;
  } else if (k === 'chungha') { top = drawChungha(ctx, me, x, y, time); }
  if (k === 'rite' && Math.hypot(me.x - x, (me.y - y) / SQ) > s.r) return;   // 숲에 숨은 석등 — 가까이 가야 이름이 보인다
  if (k !== 'chungha' || !kqHas(me, 'claim')) label(ctx, s.name, x, y - top - 10);
}

// 대사에 맞춘 연출 단계 — 조사 창이 지금 줄을 알려 준다(KQ_CUE). 내 화면만, 판정과 상관없다
const cue = { p: '', at: 0 };
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
export function kqCueLine(line) { const p = KQ_CUE[line]; if (p && p !== cue.p) { cue.p = p; cue.at = now(); } }
export function kqCueEnd() { cue.p = ''; }
const JOIN = ['hold', 'rise', 'meet', 'mask'], CLAIM = ['hand', 'drop', 'orbit', 'tail', 'fade', 'gone'];
const ease = (p) => { p = Math.max(0, Math.min(1, p)); return p * p * (3 - 2 * p); };

// 청하 — 결합 전에는 앉아 가면을 안고 · 가면이 메워지면 선다 · 계승하며 옅어지고 가면만 남는다
function drawChungha(ctx, me, x, y, time) {
  img('talisman');   // 장면에 쓸 부적 그림을 미리 불러 둔다
  const claim = kqHas(me, 'claim'), inClaim = CLAIM.includes(cue.p), tp = now() - cue.at;
  const gone = claim && (!inClaim || cue.p === 'gone');
  if (gone) { cell(ctx, 'talisman', 0, KQ_SANCTUM.mask[0], KQ_SANCTUM.mask[1], 110, false, 0.85); glow(ctx, KQ_SANCTUM.mask[0], KQ_SANCTUM.mask[1] - 20, 60, '200,235,255', 0.25, 1); return 60; }
  const stand = kqHas(me, 'join') && !(JOIN.includes(cue.p) && cue.p !== 'mask');
  const fade = cue.p === 'fade' ? Math.max(0, 1 - tp / 3.5) : 1;
  const bright = inClaim ? 0.45 : cue.p === 'mask' ? 0.35 + Math.max(0, 1 - tp / 2) * 0.4 : 0.25;
  const a = (0.82 + Math.sin(time * 1.3) * 0.08) * fade;   // 투명하게 바래 간다
  glow(ctx, x, y - 140, 200 + (inClaim ? 40 : 0), '160,220,255', bright * fade, 1);
  if (!cell(ctx, 'chungha', stand ? 1 : 0, x, y, stand ? 320 : 300, false, a)) glow(ctx, x, y - 120, 80, '224,248,255', a, 1);
  if (cue.p === 'fade') for (let i = 0; i < 10; i++) { const k = (i / 10) * Math.PI * 2 + time; foxfire(ctx, x + Math.cos(k) * 120, y - 150 - ((tp * 60 + i * 30) % 220), 6, time + i, 0.6 * (1 - fade * 0.5)); }   // 흩어지는 빛
  return stand ? 300 : 200;
}

// 내실 장면 — 결합: 부적 두 쪽이 손에서 떠올라 맞물리고 가면으로 · 계승: 꼬리 불빛 아홉이 내 둘레를 돌다 등 뒤로 감긴다
function drawSanctumScene(ctx, me, time) {
  const [mx, my] = KQ_SANCTUM.mask, [cx, cy] = KQ_SANCTUM.chungha, tp = now() - cue.at;
  const hx = me.x, hy = me.y - 70, midX = (hx * 2 + cx) / 3, midY = me.y - 175;   // 맞물리는 자리 — 내 머리 위, 청하 쪽으로 조금
  // 부적 두 쪽 — (x, y) 는 부적 한가운데. gap 만큼 위아래로 벌어져 있고 0 이면 온전한 한 장으로 그린다
  const S = 150, C0 = S * (488 - 268) / 512;
  const pair = (x, y, gap, a = 1, tilt = 0) => {
    if (gap <= 0.5) return cell(ctx, 'talisman', 0, x, y + C0, S, false, a);
    cell(ctx, 'talisman', 1, x - tilt, y + C0 - gap, S, false, a); cell(ctx, 'talisman', 2, x + tilt, y + C0 + gap, S, false, a);
  };
  if (cue.p === 'hold') { const b = Math.sin(time * 3) * 3; pair(hx, hy - 40 + b, 10, 1, 12); glow(ctx, hx, hy - 40, 80, '200,235,255', 0.25, 1); }
  else if (cue.p === 'rise') {
    const e = ease(tp / 2.2), x = hx + (midX - hx) * e, y = hy - 40 + (midY - hy + 40) * e, b = Math.sin(time * 2) * 5;
    pair(x, y + b, 10 + e * 8, 1, 12 * (1 - e)); glow(ctx, x, y, 100, '200,235,255', 0.3, 1);
  } else if (cue.p === 'meet') {
    const e = ease(tp / 1.2);
    pair(midX, midY, 18 * (1 - e));
    if (e >= 1) glow(ctx, midX, midY, 120 + Math.sin(time * 4) * 20, '230,248,255', 0.55, 1);
    if (tp > 1.1 && tp < 2.4) glow(ctx, midX, midY, 500 * (tp - 1.1), '200,235,255', 0.45 * (2.4 - tp), 1);   // 맞물리는 순간 번지는 달빛
  } else if (cue.p === 'mask') {
    const e = ease(tp / 1.3), x = midX + (mx - midX) * e, y = midY + (my - 150 - midY) * e;
    if (e < 1) pair(x, y, 0, 1 - e * 0.4);
    if (tp > 1.1 && tp < 3) glow(ctx, mx, my - 150, 320 * (tp - 1.1), '230,248,255', 0.5 * (3 - tp) / 1.9, 1);   // 가면의 금이 메워지는 빛
  } else if (cue.p === 'drop' || cue.p === 'orbit' || cue.p === 'tail') {
    for (let i = 0; i < 9; i++) {
      const a0 = (i / 9) * Math.PI * 2, from = [cx + Math.cos(-Math.PI / 2 + (i - 4) * 0.32) * 150, cy - 150 + Math.sin(-Math.PI / 2 + (i - 4) * 0.32) * 120];
      const orb = (k) => [me.x + Math.cos(a0 + time * 1.4) * 110 * k, me.y - 50 + Math.sin(a0 + time * 1.4) * 110 * SQ * k];
      let p;
      if (cue.p === 'drop') { const e = ease((tp - i * 0.18) / 1.6), o = orb(1); p = [from[0] + (o[0] - from[0]) * e, from[1] + (o[1] - from[1]) * e - Math.sin(e * Math.PI) * 60]; }
      else if (cue.p === 'orbit') p = orb(1);
      else { const e = ease(tp / 1.6); p = orb(1 - e); p[1] -= e * 20; }
      foxfire(ctx, p[0], p[1], 9, time + i, cue.p === 'tail' ? 1 - ease((tp - 1.2) / 0.8) * 0.8 : 1);
    }
    if (cue.p === 'tail' && tp > 1.2 && tp < 2.6) glow(ctx, me.x, me.y - 60, 260 * (tp - 1.2), '80,170,255', 0.6 * (2.6 - tp), 1);
    glow(ctx, me.x, me.y - 50, 150, '80,170,255', 0.25, 1);
  }
}

/* ── 땅 층 — 맵 장식(사람 아래) ── */
export function drawKqGround(ctx, me, M, time) {
  if (!me || me.map !== M.id || !kqOn(me) || !kqSpotMap(M.id)) return;
  const v = kqView(me);
  if (M.id === 'kq_path') {
    // 불씨가 한 칸 앞에서 기다리다 내가 오면 다음 석등으로 날아간다
    const want = kqHas(me, 'path') ? KQ_PATH.end : KQ_PATH.way[Math.min(KQ_PATH.way.length - 1, pathIndex(me) + 1)];
    if (ember.map !== M.id) { ember.x = want[0]; ember.y = want[1]; ember.map = M.id; }
    const dx = want[0] - ember.x, dy = want[1] - ember.y, d = Math.hypot(dx, dy), step = KQ_PATH.speed / 60;
    if (d > step) { ember.x += (dx / d) * step; ember.y += (dy / d) * step; } else { ember.x = want[0]; ember.y = want[1]; }
    foxfire(ctx, ember.x, ember.y - 70 + Math.sin(time * 3) * 8, 16, time);
    shadow(ctx, ember.x, ember.y, 14, 0.15);
  } else ember.map = '';
  if (M.id === 'lantern-forest' && v && v.rite && v.rite.st === 1) glow(ctx, me.x, me.y, 40, '255,255,255', 0.18);   // 등 뒤 — 발밑 그림자가 지워진 자리
  if (M.id === 'kq_bridge' && !kqHas(me, 'bridge')) {
    const B = KQ_BRIDGE;
    for (let c = 0; c < B.cols; c++) {
      const cx = B.x0 + B.cw * (c + 0.5);
      for (let r = 0; r < B.rows; r++) { if (r !== B.safe[c]) { ctx.save(); ctx.fillStyle = 'rgba(6,10,30,.42)'; ctx.fillRect(B.x0 + B.cw * c + 3, B.y0 + B.rh * r + 3, B.cw - 6, B.rh - 6); ctx.restore(); } }   // 그림자가 진 판 — 판정 칸 전체를 덮는다
      const sy = B.y0 + B.rh * (B.safe[c] + 0.5);
      glow(ctx, cx, sy, 90, '120,200,255', 0.3);                                 // 여우불 아래 — 그림자가 없는 판
      foxfire(ctx, cx, sy - 130 + Math.sin(time * 2 + c) * 8, 14, time, 0.95);
    }
  }
  if (M.id === 'kq_thread' && !kqHas(me, 'thread')) {
    // 묶은 차례대로 기둥을 잇는 붉은 실 — 푼 기둥의 실은 끊긴다
    const done = new Set(v ? v.thr : []), ord = KQ_PILLARS.map((p, i) => ({ ...p, i })).sort((a, b) => a.n - b.n);
    ctx.save(); ctx.strokeStyle = 'rgba(200,70,64,.8)'; ctx.lineWidth = 2;
    for (let j = 0; j + 1 < ord.length; j++) {
      const a = ord[j], b = ord[j + 1]; if (done.has(a.i) || done.has(b.i)) continue;
      const sag = 40 + Math.sin(time * 1.5 + j) * 6, ax = a.at[0], ay = a.at[1] - 130, bx = b.at[0], by = b.at[1] - 130;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + sag, bx, by); ctx.stroke();
    }
    ctx.restore();
  }
  if (M.id === 'kq_pond' && !kqHas(me, 'half1')) {
    const P = KQ_POND;
    P.path.forEach(([c, r], i) => { const cx = P.x0 + P.cw * (c + 0.5), cy = P.y0 + P.rh * (r + 0.5); glow(ctx, cx, cy, 88, '220,240,255', 0.34 + Math.sin(time * 1.4 + i * 0.6) * 0.06); });   // 얼음에 비친 달
  }
  if (M.id === 'kq_pond' && kqHas(me, 'half1')) glow(ctx, KQ_POND.island[0], KQ_POND.island[1] - 260, 120, '230,245,255', 0.35, 1);   // 떠오른 달
  if (M.id === 'kq_hall') {
    const n = kqHas(me, 'p3') ? 8 : kqHas(me, 'p2') ? 6 : kqHas(me, 'p1') ? 3 : 0;
    KQ_HALL.lamps.forEach(([x, y], i) => { if (i < n) foxfire(ctx, x, y - 60, 12, time + i, 0.9); });
  }
  if (M.id === 'kq_arena' && v && v.tr && !(kqHas(me, 'won'))) glow(ctx, TR.bossAt[0], TR.bossAt[1], 300, '20,40,100', 0.25);
}

/* ── 사람 위 층 — 내실 장면(부적 · 불빛은 사람과 청하 앞에 보여야 한다) ── */
export function drawKqOver(ctx, me, M, time) {
  if (me && me.map === M.id && M.id === 'kq_sanctum' && cue.p) drawSanctumScene(ctx, me, time);
}

/* ── 그림자 보스 — 막마다 다른 그림 · 갈수록 어둡게. kqf: 1 자세 깨짐 · 2 결계 · 4 감싸는 자세 ── */
export function drawKqMob(ctx, m, time) {
  const act = m.kq || 1, i = act >= 5 ? 2 : act === 4 ? 1 : 0, flip = (m.ax || 1) < 0, f = m.kqf || 0;
  const size = act >= 5 ? 380 : act === 4 ? 360 : 300, bob = m.moving ? Math.sin(time * 10) * 3 : 0;
  shadow(ctx, m.x, m.y, size * 0.3, 0.4);
  glow(ctx, m.x, m.y - size * 0.35, size * 0.55, act >= 4 ? '20,60,180' : '38,133,255', 0.22 + act * 0.03, 1);
  if (!cell(ctx, 'foes', i, m.x, m.y + bob, size, flip, 1 - (act - 1) * 0.04)) { ctx.save(); ctx.fillStyle = C.night; ctx.beginPath(); ctx.ellipse(m.x, m.y - 80, 110, 70, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }   // 시트는 오른쪽을 본다
  if (m.flash > 0) glow(ctx, m.x, m.y - size * 0.35, size * 0.4, '230,248,255', 0.4, 1);
  if (f & 1) { glow(ctx, m.x, m.y - size * 0.3, size * 0.45, '255,140,120', 0.2 + Math.sin(time * 12) * 0.08, 1); }   // 자세가 깨졌다 — 지금 친다
  if (f & 4) {   // 감싸는 자세 — 앞을 가린 꼬리 방패
    ctx.save(); ctx.strokeStyle = 'rgba(160,220,255,.7)'; ctx.lineWidth = 3; const d = flip ? -1 : 1;
    ctx.beginPath(); ctx.ellipse(m.x + d * size * 0.32, m.y - size * 0.3, size * 0.12, size * 0.3, 0, -Math.PI / 2, Math.PI / 2, d < 0); ctx.stroke(); ctx.restore();
  }
  if (f & 2) {   // 결계 — 아홉 개의 부적 고리
    ctx.save(); ctx.strokeStyle = `rgba(150,215,255,${0.55 + Math.sin(time * 4) * 0.2})`; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(m.x, m.y - size * 0.35, size * 0.55, size * 0.55, 0, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 9; k++) { const a = time * 0.8 + (k / 9) * Math.PI * 2; ctx.fillStyle = 'rgba(225,245,255,.85)'; ctx.fillRect(m.x + Math.cos(a) * size * 0.55 - 5, m.y - size * 0.35 + Math.sin(a) * size * 0.55 - 8, 10, 16); }
    ctx.restore();
  }
  // 체력 — 5막은 20% 줄을 긋는다(청월종언으로 끝낸다)
  const w = 220, bx = m.x - w / 2, by = m.y - size * 0.95, p = Math.max(0, m.hp / (m.max || 1));
  ctx.save(); ctx.fillStyle = 'rgba(8,12,24,.8)'; ctx.fillRect(bx - 1, by - 1, w + 2, 9);
  ctx.fillStyle = act >= 4 ? '#4a7dff' : '#7cc4ff'; ctx.fillRect(bx, by, w * p, 7);
  if (act >= 5) { ctx.fillStyle = C.pale; ctx.fillRect(bx + w * TR.floor - 1, by - 3, 2, 13); }
  ctx.restore();
}

/* ── 연출(fx kind sk_kq_*) ── */
export function drawKqFx(ctx, f, time) {
  const p = 1 - f.t / f.life;
  if (f.kind === 'sk_kq_warn' || f.kind === 'sk_kq_hit') {
    const warn = f.kind === 'sk_kq_warn';
    ctx.save(); ctx.globalAlpha = warn ? 0.9 : 1 - p;
    const fill = warn ? 'rgba(120,190,255,.12)' : 'rgba(200,235,255,.45)', fill2 = 'rgba(120,190,255,.22)', line = warn ? 'rgba(160,220,255,.9)' : '#e8fbff';
    const rect = (a, len, w, k) => {
      const dx = Math.cos(a), dy = Math.sin(a), ex = f.x + dx * len, ey = f.y + dy * len * SQ, nx = -dy * (w / 2) * k, ny = dx * (w / 2) * SQ * k;
      ctx.beginPath(); ctx.moveTo(f.x + nx, f.y + ny); ctx.lineTo(ex + nx, ey + ny); ctx.lineTo(ex - nx, ey - ny); ctx.lineTo(f.x - nx, f.y - ny); ctx.closePath();
    };
    const a0 = Math.atan2(f.dy, f.dx), angs = f.k === 'tails' ? Array.from({ length: f.n }, (_, i) => a0 + (i - (f.n - 1) / 2) * f.sp) : [a0];
    ctx.lineWidth = 1;
    if (f.k === 'ring') {
      ctx.fillStyle = fill; ctx.strokeStyle = line; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r, f.r * SQ, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (warn) { ctx.fillStyle = fill2; const k = Math.min(1, p); ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * k, f.r * SQ * k, 0, 0, Math.PI * 2); ctx.fill(); }
    } else angs.forEach((a) => {
      ctx.fillStyle = fill; ctx.strokeStyle = line; rect(a, f.len, f.w, 1); ctx.fill(); ctx.stroke();
      if (warn) { ctx.fillStyle = fill2; rect(a, f.len * Math.min(1, p), f.w, 1); ctx.fill(); }
    });
    ctx.restore();
    if (!warn) foxfire(ctx, f.x, f.y - 20, 14 * (1 - p), time, 1 - p);
    return;
  }
  const a = 1 - p;
  if (f.kind === 'sk_kq_moon') { const y = f.y - 260 * Math.min(1, p * 1.4); glow(ctx, f.x, y, 140, '235,248,255', 0.6 * a + 0.2, 1); ctx.save(); ctx.fillStyle = `rgba(240,250,255,${0.9 * Math.min(1, p * 3)})`; ctx.beginPath(); ctx.arc(f.x, y, 34, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  else if (f.kind === 'sk_kq_ember') { for (let i = 0; i < 9; i++) { const k = (i / 9) * Math.PI * 2 + p * 3; foxfire(ctx, f.x + Math.cos(k) * 60 * p, f.y - 150 - p * 160 + Math.sin(k) * 30, 6, time + i, a); } glow(ctx, f.x, f.y - 150, 160 * (0.5 + p), '80,170,255', 0.5 * a, 1); }
  else if (f.kind === 'sk_kq_thread') { ctx.save(); ctx.strokeStyle = `rgba(200,70,64,${a})`; ctx.lineWidth = 2; for (let i = 0; i < 8; i++) { const k = (i / 8) * Math.PI * 2, r = 30 + p * 140; ctx.beginPath(); ctx.moveTo(f.x + Math.cos(k) * r * 0.4, f.y - 130 + Math.sin(k) * r * 0.3); ctx.lineTo(f.x + Math.cos(k) * r, f.y - 130 + Math.sin(k) * r * 0.6 + p * 60); ctx.stroke(); } ctx.restore(); }
  else if (f.kind === 'sk_kq_rise') { glow(ctx, f.x, f.y - 160, 220, '38,133,255', 0.6 * a, 0.5); for (let i = 0; i < 6; i++) foxfire(ctx, f.x - 120 + i * 48, f.y - p * 200, 10, time + i, a); }
  else if (f.kind === 'sk_kq_break') { for (let i = 0; i < 9; i++) { const k = (i / 9) * Math.PI * 2, r = 170 + p * 140; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = C.pale; ctx.translate(f.x + Math.cos(k) * r, f.y - 120 + Math.sin(k) * r * 0.6); ctx.rotate(k + p * 4); ctx.fillRect(-5, -8, 10, 16); ctx.restore(); } glow(ctx, f.x, f.y - 120, 260, '200,235,255', 0.4 * a, 1); }
  else if (f.kind === 'sk_kq_fade') { for (let i = 0; i < 14; i++) { const k = (i / 14) * Math.PI * 2; foxfire(ctx, f.x + Math.cos(k) * (40 + p * 160), f.y - 100 - p * 180 + Math.sin(k) * 40, 7, time + i, a); } glow(ctx, f.x, f.y - 120, 240, '38,133,255', 0.5 * a, 1); }
  else if (f.kind === 'sk_kq_half') { const y = f.y - 200 + Math.min(1, p * 2) * 190; glow(ctx, f.x, y, 120, '230,248,255', 0.5, 1); cell(ctx, 'talisman', 2, f.x, y + 60, 150); }
}

/* 대화 창 큰 그림(TalkFace) — 청하 얼굴: 0 금 간 가면 · 1 되찾은 가면 */
export const KQ_FACE = (restored) => ({ crop: { src: `${BASE}chungha_face.webp`, W: 1024, H: 512, x: restored ? 512 : 0, y: 0, s: 512 } });
