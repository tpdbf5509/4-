/* ── Weapon Master 008 전설 무기 각성 시험장 그림(12월 13일) — 코드 도형 임시 그림 ─────────────
   12월 13일: 바닥 story/ground/wm_forge.webp · 장치는 Codex 임시 그림 story/places/wa-temp(WA_ART). 그림을 못 불러오면 도형 그림.
   판정과 상관없다. 내 화면(me)의 시험 값(wmqView(me).aw, 영웅 줄 72 여섯째)만 그린다.
   바닥(drawWaFloor) — 홈 · 심지 · 빙판 · 구덩이 · 벽 · 짧게 남는 기술 그림. 선 물건(waActors) — 쇠추 · 종 · 석상 · 과녁 · 기둥 …(앞뒤 차례로 섞인다).
   shortcut: 연출은 1px 선과 둥근 빛 위주의 임시 그림 — 사용자가 시험을 확인하면 pixelfx 시트 · Codex 그림으로 바꾼다 */
import { textUp } from './bodyScale.js';
import { WA_TRIALS, WA_MAP, WA_COLOR, WA_FIRE, waName } from './wmAwakenData.js';
import { wmqView } from './wmQuest.js';
import { SPECIALS } from './shopData.js';
import { STORY_ART, storyArtPath } from './storyData.js';

const SQ = 0.78;
const C = { ink: 'rgba(26,22,18,.88)', line: 'rgba(212,190,140,.55)', text: '#f0e6cf', iron: '#6e737c', ironD: '#3e4248', wood: '#7a5c3c', stone: '#7d7a72', gold: '#d9c48a', dim: 'rgba(240,230,207,.35)' };
const KIND_C = { sword: WA_COLOR.sword, bow: WA_COLOR.bow, staff: WA_COLOR.staff };
const SP_NAME = Object.fromEntries(SPECIALS.map((s) => [s.id, s.name]));

// 무기별 바닥(12월 15일 사용자 「각 무기에 맞는 배경으로」, Codex) — story/ground/wa_<무기 id>.webp. 시험 전 · 그림이 없으면 wm_forge
export const waGround = (me) => { const a = waView(me); return a && a.sp && WA_TRIALS[a.sp] ? `wa_${a.sp}` : null; };
export const waView = (me) => (me && me.map === WA_MAP.id ? wmqView(me)?.aw || null : null);

/* ── 바닥 그리기 도구 ── */
function ell(ctx, x, y, r, fill, stroke, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.ellipse(x, y, r, r * SQ, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
  ctx.restore();
}
function seg(ctx, x1, y1, x2, y2, color, w = 1, dash = null, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.lineWidth = w; if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
}
function glow(ctx, x, y, r, rgb, a) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, SQ);
  const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
function box(ctx, x, y, w, h, fill) {
  ctx.save(); ctx.fillStyle = fill; ctx.strokeStyle = 'rgba(20,16,12,.75)'; ctx.lineWidth = 1;
  ctx.fillRect(x - w / 2, y - h, w, h); ctx.strokeRect(x - w / 2 + .5, y - h + .5, w - 1, h - 1); ctx.restore();
}
function star5(ctx, x, y, r, color, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = color; ctx.beginPath();
  for (let i = 0; i < 10; i++) { const an = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr * SQ); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
function label(ctx, text, x, y) {
  ctx.save(); textUp(ctx, x, y); ctx.font = "13px 'Do Hyeon', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 14;
  ctx.fillStyle = C.ink; ctx.fillRect(x - w / 2, y - 10, w, 20);
  ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.strokeRect(x - w / 2 + .5, y - 9.5, w - 1, 19);
  ctx.fillStyle = C.text; ctx.fillText(text, x, y); ctx.restore();
}
const laneY = (T, q, t) => T.y + T.amp * Math.sin((2 * Math.PI * t) / q.p);

/* ── 바닥 ── */
export function drawWaFloor(ctx, me, time) {
  const a = waView(me);
  if (!a || !a.sp) return;
  const T = WA_TRIALS[a.sp], v = a.v || [], col = KIND_C[T.kind];
  glow(ctx, WA_FIRE[0], WA_FIRE[1] + 30, 240, a.ok ? '243,194,122' : '210,150,100', a.ok ? 0.35 : 0.16 + Math.sin(time * 2) * 0.03);
  switch (a.sp) {
    case 'frost': {
      T.rails.forEach((R, i) => {
        seg(ctx, T.x0, R.y, T.x1, R.y, 'rgba(200,210,225,.35)', 1); seg(ctx, T.x0, R.y + 14, T.x1, R.y + 14, 'rgba(200,210,225,.18)', 1);
        ell(ctx, T.x1 + 30, R.y + 6, 34, 'rgba(10,10,14,.7)');
        const lock = v[0]?.[i]?.[1];
        ctx.save(); ctx.strokeStyle = lock ? WA_COLOR.ok : 'rgba(240,220,170,.7)'; ctx.lineWidth = 1; ctx.strokeRect(R.mark - T.tol, R.y - 12, T.tol * 2, 30); ctx.restore();
      });
      const ice = v[1];
      if (ice) { const k = Math.min(1, ice[2] / 0.6); ell(ctx, ice[0], ice[1], T.ice.r, 'rgba(170,215,240,.28)', 'rgba(210,235,250,.8)', k); glow(ctx, ice[0], ice[1], T.ice.r, '200,235,255', 0.25 * k); }
      break;
    }
    case 'flame': {
      const joined = v[0] || [], pts = [T.start, ...T.gaps.flat(), T.brazier];
      for (let i = 0; i + 1 < pts.length; i += 2) seg(ctx, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], '#a0603a', 4);
      T.gaps.forEach((p, i) => seg(ctx, p[0][0], p[0][1], p[1][0], p[1][1], joined[i] ? '#f0a060' : 'rgba(240,200,160,.35)', joined[i] ? 4 : 1, joined[i] ? null : [6, 8]));
      T.gaps.forEach((p, i) => { if (joined[i]) { glow(ctx, p[0][0], p[0][1], 50, '240,140,80', 0.3); glow(ctx, p[1][0], p[1][1], 50, '240,140,80', 0.3); } });
      break;
    }
    case 'star':
      T.marks.forEach((p) => { star5(ctx, p[0], p[1], 28, '#cfd8f0', 0.85); glow(ctx, p[0], p[1], 50, '170,190,240', 0.18); });
      break;
    case 'holy': {
      const raise = v[0];
      ell(ctx, T.statue[0], T.statue[1], T.hitR, raise ? 'rgba(220,150,110,.12)' : null, raise ? 'rgba(240,170,120,.8)' : 'rgba(240,220,170,.3)');
      if (v[1] > 0) ell(ctx, me.x, me.y, 64, 'rgba(240,220,160,.18)', 'rgba(250,230,170,.9)');
      break;
    }
    case 'lava_bow':
      T.targets.forEach((q) => seg(ctx, q.x, T.y - T.amp, q.x, T.y + T.amp, 'rgba(240,200,150,.22)', 1, [4, 6]));
      break;
    case 'star_bow': {
      const lit = v[1] || [];
      T.sets.forEach((set, i) => {
        if (lit[i]) for (let j = 0; j + 1 < set.length; j++) seg(ctx, set[j][0], set[j][1], set[j + 1][0], set[j + 1][1], '#cfe0ff', 2);   // 이은 별자리만 선을 긋는다(줄은 직접 찾는다)
        set.forEach((p) => { star5(ctx, p[0], p[1], lit[i] ? 30 : 24, lit[i] ? '#eef3ff' : '#a8b8e0', lit[i] ? 1 : 0.85); glow(ctx, p[0], p[1], 50, '190,210,255', lit[i] ? 0.35 : 0.12); });
      });
      if (v[0]) ell(ctx, me.x, me.y, 46 + Math.sin(time * 8) * 4, null, 'rgba(200,215,255,.9)');
      break;
    }
    case 'gold_bow': {
      ctx.save(); ctx.fillStyle = 'rgba(8,8,10,.78)'; ctx.fillRect(T.pit, 300, 170, 950); ctx.strokeStyle = 'rgba(212,190,140,.35)'; ctx.lineWidth = 1; ctx.strokeRect(T.pit + .5, 300.5, 169, 949); ctx.restore();
      break;
    }
    case 'flame_staff': {
      const windy = (v[1] || 0) % (T.calm + T.wind) >= T.calm;
      if (windy) for (let i = 0; i < 18; i++) { const y = 340 + ((i * 53) % 880), x = ((time * 900 + i * 211) % 2100) - 50; seg(ctx, x, y, x + 120, y - 6, 'rgba(210,225,235,.35)', 1); }
      break;
    }
    case 'thunder_staff': {
      const lit = v[1] || [];
      for (let i = 0; i + 1 < T.poles.length; i++) seg(ctx, T.poles[i][0], T.poles[i][1] - 4, T.poles[i + 1][0], T.poles[i + 1][1] - 4, lit[i] && lit[i + 1] ? '#a8cff8' : 'rgba(150,170,200,.3)', 1, lit[i] && lit[i + 1] ? null : [5, 6]);
      break;
    }
    case 'galaxy_staff': {
      ctx.save(); ctx.fillStyle = 'rgba(40,36,46,.95)'; ctx.fillRect(T.wall, 300, 34, 950); ctx.strokeStyle = 'rgba(170,150,210,.4)'; ctx.lineWidth = 1; ctx.strokeRect(T.wall + .5, 300.5, 33, 949); ctx.restore();
      seg(ctx, T.ball.x, T.ball.y0, T.ball.x, T.ball.y1, 'rgba(180,160,230,.25)', 1, [4, 6]);
      const rift = v[2];
      if (rift) { glow(ctx, rift[0], rift[1], 60, '160,120,230', 0.5); ell(ctx, rift[0], rift[1], 26, 'rgba(20,10,30,.9)', 'rgba(200,170,255,.9)'); }
      break;
    }
    case 'holy_staff':
      if (v[0] > 0) ell(ctx, me.x, me.y, T.r0 + T.rPer * v[0], null, 'rgba(250,235,180,.45)');
      break;
    default: break;
  }
  // 짧게 남는 기술 그림
  for (const f of a.fl || []) {
    const [k, x, y, p, q, t] = f, k1 = Math.min(1, t / 0.3);
    if (k === 0) { seg(ctx, x, y - 30, p, q - 30, col, 3, null, 0.25 * k1); seg(ctx, x, y - 30, p, q - 30, '#fff8e8', 1, null, 0.9 * k1); }
    else if (k === 1) ell(ctx, x, y, p, q ? null : 'rgba(255,255,255,.08)', col, k1);
    else if (k === 2) { ctx.save(); ctx.globalAlpha = 0.35 * k1; ctx.translate(x, y); ctx.scale(1, SQ); ctx.fillStyle = '#e8805a'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, q, p - 0.49, p + 0.49); ctx.closePath(); ctx.fill(); ctx.restore(); }
    else if (k === 3) { ell(ctx, x, y, p * (1.1 - 0.1 * k1), 'rgba(255,240,210,.1)', col, k1); glow(ctx, x, y, p, '255,230,190', 0.25 * k1); }
  }
}

/* ── 선 물건 — 앞뒤 차례(order)에 들어간다 ── */
export function waActors(me) {
  const a = waView(me);
  if (!a || !a.sp) return [];
  const T = WA_TRIALS[a.sp], v = a.v || [], out = [];
  const add = (k, x, y, o = {}) => out.push({ wa: 1, k, at: [x, y], ...o });
  switch (a.sp) {
    case 'frost': T.rails.forEach((R, i) => add('weight', v[0]?.[i]?.[0] ?? T.x0, R.y, { on: v[0]?.[i]?.[1] })); break;
    case 'flame': add('brazier', T.brazier[0], T.brazier[1], { on: a.ok }); break;
    case 'star': add('dummy', T.dummy[0], T.dummy[1]); break;
    case 'shadow': T.devs.forEach((d, i) => add(d.k, d.at[0], d.at[1], { on: v[2]?.[i], n: d.need, name: ['종 · 1타', '수레 · 2타', '말뚝 · 3타'][i] })); break;
    case 'holy': add('statue', T.statue[0], T.statue[1], { up: v[0] }); T.doors.forEach((p, i) => add('door', p[0], p[1], { on: v[3]?.[i], n: i, name: i ? '밀기 문양 · 평타' : '내려치기 문양 · 기술' })); break;
    case 'lava_bow': T.targets.forEach((q) => add('target', q.x, laneY(T, q, a.t || 0))); break;
    case 'shadow_bow': add('dummy', T.dummy[0], T.dummy[1], { up: v[0] > 0 }); T.bells.forEach((p, i) => add('bell', p[0], p[1], { on: v[1]?.[i], n: 0 })); break;
    case 'gold_bow': add('target', T.low[0], T.low[1], { on: v[2], name: '낮은 과녁 · 1단' }); add('target', T.high[0], T.high[1], { pole: 1, name: '높은 과녁 · 2단' }); add('target', T.far[0], T.far[1], { on: a.ok, name: '구덩이 너머' }); break;
    case 'flame_staff': T.braziers.forEach((p, i) => add('brazier', p[0], p[1], { on: (v[0]?.[i] || 0) >= 1, half: (v[0]?.[i] || 0) > 0 })); break;
    case 'thunder_staff': T.poles.forEach((p, i) => add('pole', p[0], p[1], { on: v[1]?.[i], ch: v[0]?.[i] > 0 })); T.ends.forEach((p, i) => add('device', p[0], p[1], { on: v[3]?.[i] })); break;
    case 'galaxy_staff': add('ball', T.ball.x, v[0] ?? T.ball.y0, { on: v[1] > 0 }); add('switch', T.sw[0], T.sw[1], { on: a.ok }); break;
    case 'holy_staff': add('dummy', T.dummy[0], T.dummy[1]); T.altars.forEach((p, i) => add('altar', p[0], p[1], { on: v[1]?.[i] })); break;
    default: break;
  }
  return out;
}

/* Codex 임시 그림(12월 13일) — story/places/wa-temp/<id>.webp(512칸 · 발밑 256,496). 상태(켜짐 · 내려앉음 · 팔 듦)는 그림을 바꾸거나 빛을 얹는다.
   값: [켜지기 전 그림, 켜진 뒤 그림(없으면 같은 그림), 화면 크기(512칸 한 장)]. 그림을 못 불러오면 아래 도형 그림을 그린다 */
const WA_ART = {
  weight: ['weight', null, 120], brazier: ['brazier', null, 120], dummy: ['dummy', null, 160], bell: ['bell', null, 190], cart: ['cart', null, 150],
  stake: ['stake', 'stake-down', 150], statue: ['statue', 'statue-up', 280], door: ['door', 'door-open', 180], target: ['target', null, 130],
  pole: ['pole', null, 170], device: ['device', null, 130], ball: ['ball', null, 170], switch: ['switch', null, 160], altar: ['altar', null, 120], fire: ['fire', null, 300],
};
const waImgs = new Map();
export function waImg(id) {
  if (typeof Image === 'undefined' || !id) return null;
  if (!waImgs.has(id)) { const im = new Image(); waImgs.set(id, im); im.onerror = () => waImgs.set(id, null); im.src = storyArtPath('places', `wa-temp/${id}`); }
  const im = waImgs.get(id);
  return im?.complete && im.naturalWidth ? im : null;
}
// 발밑(x, y)에 그림 한 장 — 그렸으면 true
export function drawWaImg(ctx, id, x, y, size) {
  const im = waImg(id); if (!im) return false;
  const k = size / STORY_ART.size;
  ctx.drawImage(im, x - STORY_ART.feet[0] * k, y - STORY_ART.feet[1] * k, size, size);
  return true;
}
function drawWaArt(ctx, o, x, y, time) {
  const A = WA_ART[o.k]; if (!A) return false;
  const on = o.k === 'statue' ? o.up : o.on;
  let size = A[2];
  if (o.k === 'target' && o.pole) size = 220;            // 높은 과녁 — 긴 기둥
  const dy = o.k === 'dummy' && o.up ? -46 : 0;           // 떠오른 표적
  if (!drawWaImg(ctx, (on && A[1]) || A[0], x, y + dy, size)) return false;
  switch (o.k) {   // 켜짐 빛
    case 'weight': case 'cart': case 'stake': if (o.on) glow(ctx, x, y - 10, 60, '160,224,176', 0.35); break;
    case 'brazier': if (o.on || o.half) { glow(ctx, x, y - 70, o.on ? 80 : 40, '240,150,80', o.on ? 0.6 : 0.3); ell(ctx, x, y - 72 - Math.sin(time * 9) * 3, o.on ? 16 : 8, '#f6b06a'); } break;
    case 'bell': if (o.on) glow(ctx, x, y - 70, 70, '190,150,240', 0.45); break;
    case 'statue': if (o.up) glow(ctx, x + 20, y - 250, 60, '240,170,120', 0.45); break;
    case 'target': if (o.on) { const h0 = (o.pole ? 220 : 130) * 0.52; ell(ctx, x, y - h0, 30, null, WA_COLOR.ok); glow(ctx, x, y - h0, 50, '160,224,176', 0.35); } break;
    case 'pole': if (o.ch) { glow(ctx, x, y - 125, 50, '150,200,255', 0.6); ell(ctx, x, y - 128, 9, '#dff0ff'); } if (o.on) glow(ctx, x, y - 60, 60, '150,200,255', 0.3); break;
    case 'device': glow(ctx, x, y - 70, o.on ? 50 : 20, o.on ? '190,225,255' : '120,130,140', o.on ? 0.6 : 0.15); break;
    case 'ball': if (o.on) ell(ctx, x, y - 60, 44 + Math.sin(time * 6) * 4, null, '#cdb8ff'); glow(ctx, x, y - 60, 60, '170,140,240', o.on ? 0.4 : 0.15); break;
    case 'switch': if (o.on) glow(ctx, x, y - 30, 60, '160,224,176', 0.4); break;
    case 'altar': glow(ctx, x, y - 50, o.on ? 70 : 30, '250,235,180', o.on ? 0.5 : 0.12); break;
    default: break;
  }
  return true;
}
export function drawWaActor(ctx, o, time) {
  const [x, y] = o.at;
  ell(ctx, x, y + 1, 22, 'rgba(15,12,10,.3)');
  if (drawWaArt(ctx, o, x, y, time)) { if (o.name) label(ctx, o.name, x, y + 26); return; }
  switch (o.k) {
    case 'weight': box(ctx, x, y + 6, 46, 40, o.on ? '#8fa8b8' : C.iron); seg(ctx, x - 14, y - 28, x + 14, y - 28, '#2a2c30', 2); if (o.on) glow(ctx, x, y, 50, '160,224,176', 0.3); break;
    case 'brazier': box(ctx, x, y, 56, 34, C.stone); box(ctx, x, y - 34, 70, 10, '#5a5650');
      if (o.on || o.half) { glow(ctx, x, y - 50, o.on ? 70 : 36, '240,150,80', o.on ? 0.55 : 0.3); ell(ctx, x, y - 52 - Math.sin(time * 9) * 3, o.on ? 14 : 7, '#f6b06a'); }
      break;
    case 'dummy': { const up = o.up ? 46 : 0; seg(ctx, x, y, x, y - 60 - up, C.wood, 5); box(ctx, x, y - 52 - up, 40, 50, '#9a8460'); ell(ctx, x, y - 112 - up, 16, '#b09670'); break; }
    case 'bell': seg(ctx, x - 28, y - 120, x + 28, y - 120, C.wood, 4); seg(ctx, x - 24, y, x - 24, y - 120, C.wood, 3); seg(ctx, x + 24, y, x + 24, y - 120, C.wood, 3);
      box(ctx, x, y - 64, 34, 40, o.on ? '#c9a8f0' : '#4a3e5a'); if (o.on) glow(ctx, x, y - 80, 60, '190,150,240', 0.4); break;
    case 'cart': box(ctx, x, y - 10, 90, 36, C.wood); ell(ctx, x - 30, y, 12, '#3a3028'); ell(ctx, x + 30, y, 12, '#3a3028'); if (o.on) glow(ctx, x, y - 20, 60, '160,224,176', 0.3); break;
    case 'stake': box(ctx, x, y, 20, o.on ? 34 : 90, '#5a4a3a'); box(ctx, x, y - (o.on ? 34 : 90), 30, 10, C.iron); if (o.on) glow(ctx, x, y, 50, '160,224,176', 0.3); break;
    case 'statue': box(ctx, x, y, 110, 40, C.stone); box(ctx, x, y - 40, 70, 120, '#8a867c'); ell(ctx, x, y - 176, 22, '#9a968c');
      box(ctx, x + 58, y - (o.up ? 210 : 70), 22, o.up ? 90 : 70, '#76726a'); if (o.up) glow(ctx, x + 58, y - 220, 50, '240,170,120', 0.4); break;
    case 'door': box(ctx, x, y, 110, 150, o.on ? '#2a2622' : '#6a6458');
      if (!o.on) { ctx.save(); ctx.strokeStyle = 'rgba(240,220,170,.7)'; ctx.lineWidth = 1; ctx.beginPath();
        if (o.n === 0) { ctx.moveTo(x, y - 120); ctx.lineTo(x, y - 40); ctx.moveTo(x - 16, y - 58); ctx.lineTo(x, y - 40); ctx.lineTo(x + 16, y - 58); }   // 내려치기 문양 — 아래 화살
        else { ctx.moveTo(x - 30, y - 80); ctx.lineTo(x + 30, y - 80); ctx.moveTo(x + 14, y - 94); ctx.lineTo(x + 30, y - 80); ctx.lineTo(x + 14, y - 66); }   // 밀기 문양 — 옆 화살
        ctx.stroke(); ctx.restore(); }
      break;
    case 'target': { const h0 = o.pole ? 160 : 70; seg(ctx, x, y, x, y - h0, C.wood, 3); ell(ctx, x, y - h0, 24, o.on ? '#9fe0b0' : '#d8c8a0', '#4a3a2a'); ell(ctx, x, y - h0, 12, '#a85a4a'); ell(ctx, x, y - h0, 4, '#f0e6cf'); break; }
    case 'pole': box(ctx, x, y, 22, 130, o.on ? '#8fa8c8' : C.iron); if (o.ch) { glow(ctx, x, y - 130, 50, '150,200,255', 0.6); ell(ctx, x, y - 134, 10, '#dff0ff'); } if (o.on) glow(ctx, x, y - 60, 60, '150,200,255', 0.2); break;
    case 'device': box(ctx, x, y, 70, 60, o.on ? '#8fb8e0' : C.ironD); ell(ctx, x, y - 70, 10, o.on ? '#dff0ff' : '#5a5e66'); break;
    case 'ball': glow(ctx, x, y - 40, 60, '170,140,240', o.on ? 0.5 : 0.25); ell(ctx, x, y - 40, 30, '#4a3a6a', o.on ? '#e0d0ff' : 'rgba(200,180,240,.5)'); if (o.on) ell(ctx, x, y - 60, 44 + Math.sin(time * 6) * 4, null, '#cdb8ff'); break;
    case 'switch': box(ctx, x, y, 60, 80, o.on ? '#9fe0b0' : '#5a5e66'); seg(ctx, x, y - 80, x + 18, y - 110, '#2a2c30', 4); break;
    case 'altar': box(ctx, x, y, 80, 46, o.on ? '#e8dcb0' : '#9a9384'); if (o.on) glow(ctx, x, y - 50, 70, '250,235,180', 0.5); else glow(ctx, x, y - 50, 30, '250,235,180', 0.12); break;
    default: break;
  }
  if (o.name) label(ctx, o.name, x, y + 26);
}

/* ── 화면 위 안내(RpgView) — 무기 · 할 일 · 진행 ── */
export function waHud(a) {
  if (!a || !a.sp) return null;
  const T = WA_TRIALS[a.sp], v = a.v || [];
  const title = `${SP_NAME[a.sp] || a.sp} → ${waName(a.sp)}`;
  if (a.ok) return { title, goal: '각성했다. 계단으로 올라가 대장간으로 돌아가자.', prog: '' };
  const cnt = (arr) => `${(arr || []).filter(Boolean).length}/${(arr || []).length}`;
  const prog = {
    frost: () => `선 쇠추 ${cnt((v[0] || []).map((s) => s[1]))}`,
    flame: () => `이은 심지 ${cnt(v[0])} · 불똥 ${v[1] || 0}`,
    star: () => `별빛 ${v[0] || 0}/${T.full} · 유성 반경 ${Math.min(T.rMax, T.r0 + T.per * (v[0] || 0))}${(v[0] || 0) < T.min ? ` · ${T.min}부터 유성` : ''}`,   // 12월 19일 — 다섯을 다 덮는 별빛을 보인다
    shadow: () => `${v[0] > 0 ? `연격 ${v[0]}초 · 다음 ${(v[1] || 0) + 1}타` : '연격 꺼짐'} · ${cnt(v[2])}`,
    holy: () => `${v[2] > 0 ? '반격 기회!' : v[0] ? '석상이 팔을 들었다' : ''} 문 ${cnt(v[3])}`,
    lava_bow: () => (v[0] > 0 ? '지금 다시!' : '과녁 하나를 먼저 맞힌다'),
    shadow_bow: () => `${v[0] > 0 ? '떴다 — 평타! · ' : ''}종 ${cnt(v[1])}`,
    star_bow: () => `${v[0] ? '조준 중 · ' : ''}별자리 ${cnt(v[1])}`,
    gold_bow: () => (v[0] ? `2단 기회 ${v[1]}초${v[2] ? ' · 낮은 과녁 맞음' : ''}` : '1단부터'),
    flame_staff: () => `${(v[1] || 0) % (T.calm + T.wind) >= T.calm ? '바람!' : '바람이 멎었다'} · 점화대 ${cnt((v[0] || []).map((x) => x >= 1))}`,
    thunder_staff: () => `기둥 ${cnt(v[1])} · 전류 ${v[2] || 0}/3 · 장치 ${cnt(v[3])}`,
    galaxy_staff: () => `${v[1] > 0 ? `구슬 묶임 ${v[1]}초` : '구슬이 움직인다'}${v[2] ? ' · 균열 있음, 지금 친다' : ''}`,
    holy_staff: () => `보호막 ${v[0] || 0}% · 방출 반경 ${T.r0 + T.rPer * (v[0] || 0)}`,
  }[a.sp];
  return { title, goal: T.goal, how: T.how || '', prog: prog ? prog() : '' };
}
