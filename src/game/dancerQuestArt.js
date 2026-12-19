/* ── 히든 직업 010 · 011 획득 루트 그림(12월 19일) — 모두 코드로 찍은 도트(사용자 「맵은 도트로 짜」) ─────────────
   바닥은 맵마다 작은 캔버스(DOT 칸)에 도트로 칠한 뒤 늘려서 한 장으로 둔다(rpgArt.js bigBg). 소품 · 과녁 · 무희 둘도 칸 단위 도트.
   판정과 상관없다 — 내 화면(me)의 진행(dqView · dqHas)과 무희 화면 값(dancerView 꽃 · 체온)만 그린다.
   색은 톤다운: 010 잿빛 · 진홍 · 금빛, 011 남청 · 눈 · 연한 하늘. */
import { textUp } from './bodyScale.js';
import { DQ_SPOTS, FD_GATE, FR_GATE, FD1, FD2, FD4, FD6, FR1, FR2, FR3, FR4, FR6, dqMap, dqSpotMap, dqMapOf } from './dancerQuestData.js';
import { dqSpotShown, dqHas, dqOn, dqView, dqWaveX } from './dancerQuest.js';
import { dancerView } from './dancerJob.js';
import { FL_FLOWER } from './dancerData.js';
import { storyImg } from './storyArt.js';
// Codex 낱장(rpg/dancer-quest/*.webp, 512칸 · 발 472) — 못 불러오면 코드 도트
const PIC = {};
const pic = (id) => { if (typeof Image === 'undefined') return null; let im = PIC[id]; if (!im) { im = PIC[id] = new Image(); im.src = `/assets/game/rpg/dancer-quest/${id}.webp`; } return im.complete && im.naturalWidth ? im : null; };
const drawPic = (ctx, id, x, y, h, flip, flash) => {
  const im = pic(id); if (!im) return false;
  const k = h / 432;
  if (!flip && !flash) { ctx.drawImage(im, x - 256 * k, y - 472 * k, 512 * k, 512 * k); return true; }
  ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
  if (flash) ctx.filter = 'brightness(2.6)';   // 맞은 순간 하얗게
  ctx.drawImage(im, -256 * k, -472 * k, 512 * k, 512 * k);
  ctx.restore(); return true;
};
const baked = (s) => !!storyImg('ground', s.map || '');   // Codex 바닥에 이미 그려진 소품(쟁반 · 발판 · 화로 · 우물 · 쉼터)은 코드 그림을 건너뛴다

const SQ = 0.78, DOT = 8;
const C = { ink: 'rgba(20,16,18,.86)', line: 'rgba(230,200,170,.5)', text: '#f2e6dc', ice: 'rgba(200,230,250,.55)' };

/* ── 도트 붓 ── 한 칸 = P 픽셀. rows 는 글자 줄, pal 은 글자 → 색('.' 은 빈칸) */
function sprite(ctx, x, y, rows, pal, P = 4, flip = false) {
  const w = rows[0].length, h = rows.length, x0 = Math.round(x - (w * P) / 2), y0 = Math.round(y - h * P);
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const ch = rows[r][flip ? w - 1 - c : c], col = pal[ch];
    if (!col) continue;
    ctx.fillStyle = col; ctx.fillRect(x0 + c * P, y0 + r * P, P, P);
  }
}
function dotRing(ctx, x, y, r, color, P = 4, n) {   // 도트 원 — 납작하게
  ctx.fillStyle = color;
  const k = n || Math.max(12, Math.round(r / 3));
  for (let i = 0; i < k; i++) { const a = (i / k) * Math.PI * 2; ctx.fillRect(Math.round((x + Math.cos(a) * r) / P) * P, Math.round((y + Math.sin(a) * r * SQ) / P) * P, P, P); }
}
function dotDisc(ctx, x, y, r, color, P = 4) {
  ctx.fillStyle = color;
  for (let dy = -r * SQ; dy <= r * SQ; dy += P) {
    const w = Math.sqrt(Math.max(0, 1 - (dy / (r * SQ)) ** 2)) * r;
    ctx.fillRect(Math.round((x - w) / P) * P, Math.round((y + dy) / P) * P, Math.round((2 * w) / P) * P, P);
  }
}
function label(ctx, text, x, y) {
  ctx.save(); textUp(ctx, x, y); ctx.font = "14px 'Do Hyeon', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 18;
  ctx.fillStyle = C.ink; ctx.fillRect(x - w / 2, y - 11, w, 22);
  ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.strokeRect(x - w / 2 + .5, y - 10.5, w - 1, 21);
  ctx.fillStyle = C.text; ctx.fillText(text, x, y); ctx.restore();
}
const shadow = (ctx, x, y, rx, a = 0.3) => dotDisc(ctx, x, y, rx, `rgba(8,8,14,${a})`, 4);

/* ── 바닥 — 맵마다 도트 칠(한 칸 DOT 픽셀) ── */
const PAL = {
  ash: { base: '#2a2226', tile: ['#30272b', '#2c2428', '#342a2e'], line: '#221b1e', carpet: '#5e1c27', carpet2: '#6c2430', gold: '#a8834e', ember: '#d8693f', soot: '#3d3236', void: '#120e10' },
  snow: { base: '#26323f', tile: ['#2b3846', '#293543', '#2f3d4b'], line: '#1f2934', snow: '#d9e4ec', snow2: '#c4d3de', ice: '#8fb4c9', ice2: '#a9c9da', wood: '#6a5240', wood2: '#5a4434', plum: '#f2eef0', bark: '#3b2c2c', void: '#141b24' },
};
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
export function paintDqGround(M) {
  if (typeof document === 'undefined') return null;
  const W = Math.ceil(M.w / DOT), H = Math.ceil(M.h / DOT);
  const sm = document.createElement('canvas'); sm.width = W; sm.height = H;
  const c = sm.getContext('2d'), fire = M.id.startsWith('fd_'), P = fire ? PAL.ash : PAL.snow, R = rng(M.id.length * 977 + M.id.charCodeAt(3) * 31);
  const dot = (x, y, col) => { c.fillStyle = col; c.fillRect(x, y, 1, 1); };
  const rect = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x / DOT), Math.round(y / DOT), Math.round(w / DOT), Math.round(h / DOT)); };
  const ell = (x, y, r, col, k = SQ) => { const cx = x / DOT, cy = y / DOT, rr = r / DOT; c.fillStyle = col; for (let j = -rr * k; j <= rr * k; j++) { const w = Math.sqrt(Math.max(0, 1 - (j / (rr * k)) ** 2)) * rr; c.fillRect(Math.round(cx - w), Math.round(cy + j), Math.round(2 * w), 1); } };
  const ring = (x, y, r, col, k = SQ) => { const n = Math.round(r / 3); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; dot(Math.round((x + Math.cos(a) * r) / DOT), Math.round((y + Math.sin(a) * r * k) / DOT), col); } };
  // 바탕 — 돌 바닥 칸(3칸 무늬 · 얇은 이음매)
  c.fillStyle = P.base; c.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const tx = Math.floor(x / 6), ty = Math.floor(y / 4);
    c.fillStyle = P.tile[(tx * 7 + ty * 3 + (ty % 2)) % 3];
    if (x % 6 === 0 || y % 4 === 0) c.fillStyle = P.line;
    c.fillRect(x, y, 1, 1);
  }
  const top = Math.round(M.top / DOT);
  c.fillStyle = P.void; c.fillRect(0, 0, W, top);   // 위 벽
  for (let x = 0; x < W; x += 2) dot(x, top, fire ? P.soot : P.ice);
  if (fire) {
    for (let x = 4; x < W; x += 22) { rect(x * DOT, 40, 40, M.top - 40, '#1c1518'); rect(x * DOT + 8, 60, 24, M.top - 70, '#3a1a20'); }   // 벽의 붉은 휘장
    if (M.id === 'fd_entry') { rect(0, 640, M.w, 240, P.carpet); rect(0, 640, M.w, 8, P.gold); rect(0, 872, M.w, 8, P.gold); for (let x = 0; x < M.w; x += 160) rect(x + 40, 740, 40, 40, P.carpet2); }
    if (M.id === 'fd_gallery') { rect(0, 690, M.w, 140, P.carpet); rect(640, M.top, 120, M.h - M.top, P.carpet); rect(1240, M.top, 120, M.h - M.top, P.carpet); ell(700, 760, 150, P.carpet2); ell(1300, 760, 150, P.carpet2); ring(700, 760, 150, P.gold); ring(1300, 760, 150, P.gold); }
    if (M.id === 'fd_court') { ell(1000, 760, 520, P.soot); ring(1000, 760, 520, P.gold); ring(1000, 760, 500, P.carpet2); ell(1000, 760, 90, P.carpet); }
    if (M.id === 'fd_bridge') {
      c.fillStyle = P.void; c.fillRect(0, top, W, H - top);
      for (let i = 0; i < 260; i++) dot(Math.floor(R() * W), top + Math.floor(R() * (H - top)), R() < 0.3 ? '#3a1414' : '#1d1416');   // 깊은 골짜기 불티
      FD4.segs.forEach(([x0, x1]) => {
        rect(x0, 610, x1 - x0, 280, '#4a3830');
        for (let x = x0; x < x1; x += 32) rect(x, 610, 4, 280, '#3a2c26');   // 널판 이음
        rect(x0, 604, x1 - x0, 8, P.gold); rect(x0, 888, x1 - x0, 8, P.gold);
      });
      for (const gx of [740, 1320]) { rect(gx - 20, 640, 40, 220, '#2a1e1a'); for (let y = 640; y < 860; y += 24) rect(gx - 16, y, 32, 6, '#4a3830'); }   // 끊어진 틈 — 부서진 널
    }
    if (M.id === 'fd_stage' || M.id === 'fd_hearth') {
      ell(1000, 720, 560, '#3a2a2c'); ring(1000, 720, 560, P.gold); ring(1000, 720, 540, P.carpet2);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; ell(1000 + Math.cos(a) * 470, 720 + Math.sin(a) * 470 * SQ, 26, P.carpet); }
      if (M.id === 'fd_hearth') { ell(1000, 700, 120, '#1e1618'); ring(1000, 700, 120, P.gold); ring(1000, 700, 320, '#6c2430'); }
    }
    for (let i = 0; i < 520; i++) { const x = Math.floor(R() * W), y = top + 2 + Math.floor(R() * (H - top - 2)); dot(x, y, R() < 0.18 ? P.ember : P.soot); }   // 재 · 불티
    for (let i = 0; i < 70; i++) { const x = Math.floor(R() * W), y = top + 2 + Math.floor(R() * (H - top - 2)); dot(x, y, '#8a2a32'); dot(x + 1, y, '#a83a3e'); }   // 흩어진 피안화 꽃잎
  } else {
    for (let x = 0; x < W; x += 3) { dot(x, top - 1, P.snow); if (x % 6 === 0) dot(x, top - 2, P.snow2); }   // 벽 위 눈
    if (M.id === 'fr_veranda') { rect(0, 620, M.w, 280, P.wood); for (let x = 0; x < M.w; x += 48) rect(x, 620, 4, 280, P.wood2); rect(1680, 600, 320, 320, '#7a5c44'); ell(1830, 760, 120, '#8a6648'); FR1.doors.forEach((d) => rect(d.at[0] - 12, 560, 24, 400, P.ice)); }
    if (M.id === 'fr_garden') { ell(1000, 760, 620, P.snow2); ell(1000, 760, 250, P.snow); ring(1000, 760, 230, P.ice); for (let i = 0; i < 9; i++) { const x = 180 + i * 210, y = i % 2 ? 420 : 1160; ell(x, y, 70, P.snow); } }
    if (M.id === 'fr_mirror') { rect(0, 640, M.w, 320, '#3b5468'); for (let x = 0; x < M.w; x += 96) { rect(x, 640, 92, 320, '#46627a'); rect(x + 10, 650, 6, 300, P.ice2); } ell(1000, 800, 70, P.ice2); }
    if (M.id === 'fr_well') { ell(1000, 720, 420, P.snow2); ring(1000, 720, 270, P.ice); ell(1000, 720, 110, '#1d2732'); ring(1000, 720, 110, P.ice2); ell(1000, 720, 80, P.ice); }
    if (M.id === 'fr_moon' || M.id === 'fr_sanctum') { ell(1000, 720, 580, '#33475a'); ring(1000, 720, 580, P.ice2); ell(1000, 720, 300, '#3c5468'); ring(1000, 720, 300, P.ice); }
    for (let i = 0; i < 700; i++) { const x = Math.floor(R() * W), y = top + 2 + Math.floor(R() * (H - top - 2)); dot(x, y, R() < 0.5 ? P.snow : P.snow2); }   // 쌓인 눈
    for (let i = 0; i < 60; i++) { const x = Math.floor(R() * W), y = top + 2 + Math.floor(R() * (H - top - 2)); dot(x, y, P.plum); dot(x + 1, y + 1, '#e3c9cf'); }   // 떨어진 백매화
  }
  const big = document.createElement('canvas'); big.width = M.w; big.height = M.h;
  const g = big.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(sm, 0, 0, M.w, M.h);
  return big;
}

/* ── 도트 소품 ── */
const S = {
  // 010 입구 — 대장간 장작더미 옆에 버려진 낮은 재 구덩이(12월 19일 사용자 「너무 대놓고」 — 흙빛 돌 · 회색 재, 불빛 없음)
  brazier: { rows: ['.......ss..ts........', '...sstaaaaaaaats.....', '.staaaaggaaaaaaaast..', 'saaagaaaaaaraaagaaas.', '.taaaaaagaaaaaaaaats.', '..sstaaaaaagaaaatss..', '......ssttttsss......'],
    pal: { s: '#8a8172', t: '#a39a8b', a: '#9b968f', g: '#b9b4ac', r: '#7d4a40' } },
  puddle: { rows: ['..iiiiiiii..', '.iwwiiiiwwi.', 'iiiwwiiiiiii', '.iiiiiwwiii.', '..iiiiiiii..'], pal: { i: '#8fb4c9', w: '#d9e8f2' } },
  pan: { rows: ['ggggggggg', '.gaaaaag.', '..ggggg..', '...gag...', '..ggggg..'], pal: { g: '#a8834e', a: '#3a2a2c' } },
  lamp: { rows: ['..ggg..', '.gfffg.', '.gfefg.', '.gfffg.', '..ggg..', '...g...', '...g...', '..ggg..'], pal: { g: '#7a6040', f: '#5e1c27', e: '#ffb070' } },
  crystal: { rows: ['...w...', '..wiw..', '.wiiiw.', 'wiiwiiw', '.wiiiw.', '.wiiiw.', '..wiw..', '..www..'], pal: { w: '#e6f3fb', i: '#8fb4c9' } },
  doll: { rows: ['..hhh..', '..hhh..', '...b...', '.bbbbb.', 'b.bbb.b', '..bbb..', '..b.b..', '..b.b..'], pal: { h: '#b89a7a', b: '#8a6a50' } },
  ashdoll: { rows: ['..hhh..', '..hrh..', '...b...', '.bbbbb.', 'b.bbb.b', '..bbb..', '..b.b..', '..b.b..'], pal: { h: '#6a5a58', r: '#a83a3e', b: '#4a3c3c' } },
  core: { rows: ['..aaa..', '.aiiia.', 'aiiwiia', 'aiwwwia', 'aiiwiia', '.aiiia.', '..aaa..'], pal: { a: '#4585bb', i: '#99e0ff', w: '#f5fcff' } },
  // 무희 둘 — 서 있는 모습(가칭 잿빛 무희 · 백매의 무희). 기획안 대로 부채를 접고 앉은 · 칼집을 안은 자세
  fdNpc: { rows: ['....hhh.....', '...hhhhh....', '...hsssh....', '...hsssh....', '....sss.....', '...rrrrr....', '..rrgrrgr...', '..rrrrrrr.f.', '..rrrrrrrff.', '..rrrrrrr...', '.rrrrrrrrr..', '.rrrrrrrrr..', 'rrrrgrrgrrr.', '.o.......o..'],
    pal: { h: '#2a1a1c', s: '#e9cdb6', r: '#7a1f2c', g: '#c79a5a', f: '#b81731', o: '#2a2024' } },
  frNpc: { rows: ['....hhh.....', '...hhhhh....', '...hsssh....', '...hsssh....', '....sss.....', '...wwwww....', '..wwiwwiw...', '..wwwwwwwk..', '..wwwwwwkw..', '..wwwwwkww..', '.wwwwwkwwww.', '.wwwwkwwwww.', 'wwwwiwwiwww.', '.o.......o..'],
    pal: { h: '#e8eef4', s: '#efd9c6', w: '#dfe9f2', i: '#8fb4c9', k: '#f5fcff', o: '#26323f' } },
};
const petal = (ctx, x, y, fire, time) => {   // 시각 단서 — 꽃잎 한 장(흔들림: 010 은 떠오름, 011 은 멈춤)
  const yy = fire ? y - 40 - ((time * 18) % 40) : y - 6, a = fire ? 0.5 + 0.5 * Math.sin(time * 2) : 1;
  ctx.save(); ctx.globalAlpha = a;
  sprite(ctx, x, yy, ['.p.', 'ppp', '.p.'], { p: fire ? '#b81731' : '#f2eef0' }, 3);
  ctx.restore();
};

/* ── 조사 자리 · 장식 — 사람과 앞뒤를 맞춘다(rpgArt.js order) ── */
export function dqSpotsOn(me, mapId) {
  if (!me || !me.bag || !dqOn(me) || !dqSpotMap(mapId) || me.map !== mapId) return [];
  const out = DQ_SPOTS.filter((s) => s.map === mapId && !s.npc && dqSpotShown(me, s));
  const deco = (k, at, o = {}) => out.push({ deco: k, at, map: mapId, ...o });
  if (mapId === FD_GATE.map && !out.some((s) => s.id === 'fd-gate')) deco('brazier', FD_GATE.at);
  if (mapId === FR_GATE.map && !out.some((s) => s.id === 'fr-gate')) deco('puddle', FR_GATE.at);
  if (mapId === 'fd_entry') FD1.pans.forEach((at) => deco('pan', [at[0], at[1] + 40]));
  if (mapId === 'fd_gallery') { FD2.plates.forEach((at) => deco('plate', at)); FD2.altars.forEach((at) => deco('pan', at, { gold: 1 })); FD2.seals.forEach((at) => deco('seal', at)); }
  if (mapId === 'fd_hearth') deco('hearth', FD6.hearth);
  if (mapId === 'fr_veranda') deco('rest', FR1.rest);
  if (mapId === 'fr_garden') deco('plate', FR2.plate, { ice: 1 });
  if (mapId === 'fr_mirror') deco('plate', FR3.plate, { ice: 1 });
  if (mapId === 'fr_well') deco('well', FR4.well);
  if (mapId === 'fr_sanctum') deco('mirror', FR6.mirror);
  return out;
}
const ripeNear = (me, at, r) => { const v = dancerView(me); return !!v && (v.fl || []).some((f) => f[3] >= FL_FLOWER.mature * 1000 && Math.hypot(f[1] - at[0], (f[2] - at[1]) / SQ) <= r); };
export function drawDqSpot(ctx, me, s, time) {
  const [x, y] = s.at;
  if (s.deco === 'brazier' || (s.act && s.act.k === 'gate' && s.act.job === 'flameDancer')) {
    ctx.save(); ctx.globalAlpha = 0.85; sprite(ctx, x, y + 6, S.brazier.rows, S.brazier.pal, 2); ctx.restore();
    const v = dqView(me), q = v && v.gate && v.gate.job === 'flameDancer' ? v.gate : null;
    if (q && q.st >= 1) { ctx.save(); ctx.globalAlpha = 0.6 + 0.3 * Math.sin(time * 8); sprite(ctx, x - 4, y + 2, ['.e.', 'eee', '.e.'], { e: '#ff8a50' }, 3); ctx.restore(); petal(ctx, x + 18, y, true, time); }   // 멈춰 선 뒤에만 불씨 · 꽃잎
    if (q && q.st === 3) dotRing(ctx, me.x, me.y, FD_GATE.ring, `rgba(216,80,60,${0.6 + 0.3 * Math.sin(time * 6)})`, 4, 28);
    sprite(ctx, x + 26, y + 12, ['p.', '.p'], { p: '#9a3a40' }, 1);   // 바닥에 떨어진 꽃잎 한 장 — 단우의 말 그대로, 아주 작게
    if (s.deco || Math.hypot(me.x - x, (me.y - y) / SQ) > s.r) return;   // 가까이 가야 이름이 보인다
    return void label(ctx, s.name, x, y - 40);
  }
  if (s.deco === 'puddle' || (s.act && s.act.k === 'gate')) {
    sprite(ctx, x, y + 10, S.puddle.rows, S.puddle.pal, 9);
    const v = dqView(me), q = v && v.gate && v.gate.job === 'frostDancer' ? v.gate : null;
    if (q && q.st >= 1) dotRing(ctx, x, y, 90 + Math.sin(time * 3) * 6, 'rgba(230,245,255,.7)', 4, 30);
    petal(ctx, x - 6, y - 4, false, time);
    if (s.deco || Math.hypot(me.x - x, (me.y - y) / SQ) > s.r) return;
    return void label(ctx, s.name, x, y - 50);
  }
  if (s.deco === 'pan') {
    if (!baked(s) || s.gold || s.map === 'fd_entry') sprite(ctx, x, y + 8, S.pan.rows, S.pan.pal, 5);   // 입장 회랑 쟁반은 그림에 없어 코드로
    if (ripeNear(me, s.at, s.gold ? FD2.near : FD1.near)) dotRing(ctx, x, y, 34, '#ffd27a', 4, 14);
    return;
  }
  if (s.deco === 'seal') { dotRing(ctx, x, y, 22, ripeNear(me, s.at, FD2.near) ? '#ffd27a' : '#8a5a4a', 4, 12); return; }
  if (s.deco === 'plate') { if (baked(s)) return; dotRing(ctx, x, y, 40, s.ice ? '#a9c9da' : '#a8834e', 4, 22); dotRing(ctx, x, y, 28, s.ice ? '#d9e8f2' : '#d8693f', 4, 16); return; }
  if (s.deco === 'hearth') {
    const lit = dqHas(me, 'fd_lit');
    if (!lit && baked(s)) return;
    sprite(ctx, x, y + 20, ['..oooooooooo..', '.oaaaaaaaaaao.', 'oaaeaaeaaeaaao', '.oooooooooooo.'], { o: '#2a2024', a: lit ? '#b84a30' : '#4a3a3a', e: lit ? '#ffd27a' : '#6a5a58' }, 9);
    if (lit) for (let i = 0; i < 10; i++) { const k = (i / 10) * Math.PI * 2 + time; sprite(ctx, x + Math.cos(k) * 40, y - 20 - ((time * 60 + i * 13) % 80), ['.f.', 'fef', '.f.'], { f: '#ff592e', e: '#ffd27a' }, 4); }
    return;
  }
  if (s.deco === 'rest') { if (baked(s)) return; dotRing(ctx, x, y, FR1.restR, 'rgba(255,190,140,.55)', 4, 40); return; }
  if (s.deco === 'well') { if (!baked(s)) dotRing(ctx, x, y, 110, '#d9e8f2', 4, 36); dotRing(ctx, x, y, FR4.orbit, 'rgba(153,224,255,.35)', 4, 60); return; }
  if (s.deco === 'mirror') {
    const lit = dqHas(me, 'fr_lit');
    if (drawPic(ctx, lit ? 'mirror_lit' : 'mirror', x, y + 60, 230)) return;
    sprite(ctx, x, y, ['.kkkkkkkk.', 'kiiiiwiiik', 'kiwiiiiiik', 'kiiiiwiiik', 'kiwiiiiwik', 'kiiiiiiiik', 'kiiwiiiiik', '.kkkkkkkk.', '...kkkk...'],
      { k: '#4585bb', i: lit ? '#dfeef8' : '#6a8aa0', w: lit ? '#f2eef0' : '#2b3846' }, 14);
    return;
  }
  const k = s.act.k;
  let top = 40;
  if (k === 'npc') {
    const fire = s.act.job === 'flameDancer', b = Math.sin(time * 1.5) * 2;
    shadow(ctx, x, y, 40);
    if (!drawPic(ctx, fire ? 'fd_npc' : 'fr_npc', x, y + b, 150)) sprite(ctx, x, y + b, (fire ? S.fdNpc : S.frNpc).rows, (fire ? S.fdNpc : S.frNpc).pal, 9, true);
    top = 150;
  } else if (k === 'door') {
    const fire = (dqMapOf(s.map) || {}).job === 'flameDancer';
    dotRing(ctx, x, y, 46 + Math.sin(time * 2) * 3, s.act.to === 'out' ? 'rgba(220,210,200,.5)' : fire ? '#d8693f' : '#a9c9da', 4, 24);
  }
  label(ctx, s.name, x, y - top - 10);
}

/* ── 바닥 위 — 다리 파동 ── */
export function drawDqGround(ctx, me, M, time) {
  if (!me || me.map !== M.id || !dqOn(me) || !dqMap(M.id)) return;
  const v = dqView(me), a = v && v.a;
  if (M.id === 'fd_bridge' && a && !a.done) {
    FD4.segs.forEach(([x0, x1], k) => {
      if (a.v[k]) return;
      const x = dqWaveX(k, a.t + k * 0.9);
      if (x < 0) return;
      for (let y = 612; y < 888; y += 8) { ctx.fillStyle = (y / 8) % 2 ? '#d8503c' : '#ff8a50'; ctx.fillRect(Math.round(x / 4) * 4 - 8, y, 16, 8); }
    });
  }
}

/* ── 과녁 · 보스 ── 1 허수아비 · 2 잿빛 인형 · 3 등불 · 4 허상 · 5 얼음 수정 · 6 목각 인형 · 7 검객 · 8 봉인핵 · 9 검영 · 10 먼 수정 */
export function drawDqMob(ctx, m, time) {
  const k = m.dq, f = m.dqf || 0, flip = (m.ax || 1) < 0, fl = m.flash > 0;
  if (drawDqMobPic(ctx, m, k, f, flip, fl, time)) return;
  const tone = (pal) => (fl ? Object.fromEntries(Object.keys(pal).map((q) => [q, '#ffffff'])) : pal);
  if (k === 1 || k === 2) { shadow(ctx, m.x, m.y, 26); sprite(ctx, m.x, m.y, (k === 1 ? S.doll : S.ashdoll).rows, tone(k === 1 ? { h: '#8a7a70', b: '#5a4a44' } : S.ashdoll.pal), 9); return; }
  if (k === 3) { shadow(ctx, m.x, m.y, 18); sprite(ctx, m.x, m.y, S.lamp.rows, tone(f ? { ...S.lamp.pal, f: '#d8503c', e: '#ffe8a0' } : S.lamp.pal), 8); return; }
  if (k === 5 || k === 10) { if (f) return void dotRing(ctx, m.x, m.y, 30, '#a9c9da', 4, 12); shadow(ctx, m.x, m.y, 22); sprite(ctx, m.x, m.y, S.crystal.rows, tone(S.crystal.pal), k === 10 ? 11 : 9); return; }
  if (k === 6) { shadow(ctx, m.x, m.y, 26); sprite(ctx, m.x, m.y + (m.moving ? Math.sin(time * 10) * 2 : 0), S.doll.rows, tone(S.doll.pal), 9, flip); return; }
  if (k === 7) { shadow(ctx, m.x, m.y, 30); sprite(ctx, m.x, m.y, S.frNpc.rows, tone({ ...S.frNpc.pal, w: '#6a8aa0', h: '#2b3846', i: '#99e0ff' }), 8, m.dqi === 0); return; }
  if (k === 8) {
    if (f === 1) return void dotRing(ctx, m.x, m.y, 26, '#4585bb', 4, 10);
    const open = f === 2;
    sprite(ctx, m.x, m.y - 30, S.core.rows, tone(open ? { a: '#d8503c', i: '#ffd2c0', w: '#ffffff' } : S.core.pal), 9);
    if (open) dotRing(ctx, m.x, m.y - 60, 44, 'rgba(255,140,120,.7)', 4, 18);
    return;
  }
  if (k === 4 || k === 9) {   // 무희의 허상 · 검영 — 큰 도트 실루엣
    const fire = k === 4, b = m.moving ? Math.sin(time * 6) * 3 : 0, pal = fire ? { ...S.fdNpc.pal, r: '#3a2226', g: '#d8503c', h: '#120e10', s: '#6a5a58' } : { ...S.frNpc.pal, w: '#3c5468', i: '#99e0ff', k: '#f5fcff', h: '#d9e4ec', s: '#8fb4c9' };
    shadow(ctx, m.x, m.y, 60, 0.4);
    ctx.save(); ctx.globalAlpha = 0.9;
    sprite(ctx, m.x, m.y + b, (fire ? S.fdNpc : S.frNpc).rows, tone(pal), 15, flip);
    ctx.restore();
    if (fire) for (let i = 0; i < 3 - f; i++) dotRing(ctx, m.x, m.y - 110, 110 + i * 18 + Math.sin(time * 3 + i) * 4, i ? '#d8693f' : '#ffd27a', 4, 40);   // 남은 화염 결계
    if (!fire && f) for (let i = 0; i < 6; i++) { const y0 = m.y - 200 + i * 30; ctx.fillStyle = '#f5fcff'; ctx.fillRect(m.x - 30 + ((i * 17) % 50), y0, 8, 24); }   // 균열
    return;
  }
}

/* Codex 그림(rpg/dancer-quest/dq_*.webp) — 못 불러오면 false 를 돌려 위 도트로 그린다. 높이는 정한 값 */
const DQ_PIC = {
  1: ['dq_straw', 110, 26], 2: ['dq_ashdoll', 130, 26], 3: ['dq_lamp', 84, 20], 5: ['dq_crystal', 96, 24], 10: ['dq_crystal', 124, 30],
  6: ['dq_wooddoll', 130, 26], 7: ['dq_swordsman', 145, 30], 8: ['dq_core', 92, 22], 4: ['dq_flame_boss', 290, 64], 9: ['dq_frost_boss', 290, 64],
};
function drawDqMobPic(ctx, m, k, f, flip, fl, time) {
  const P = DQ_PIC[k]; if (!P || !pic(P[0])) return false;
  let [id, h, sh] = P, y = m.y, fx = false, a = 1;
  if (k === 3 && f) id = 'dq_lamp_lit';
  if ((k === 5 || k === 10) && f) { dotRing(ctx, m.x, m.y, 30, '#a9c9da', 4, 12); return true; }
  if (k === 8) { if (f === 1) { dotRing(ctx, m.x, m.y, 26, '#4585bb', 4, 10); return true; } if (f === 2) id = 'dq_core_open'; }
  if (k === 6) { fx = flip; if (m.moving) y += Math.sin(time * 10) * 2; }
  if (k === 7) fx = m.dqi === 0;
  if (k === 4 || k === 9) { fx = flip; a = 0.92; if (m.moving) y += Math.sin(time * 6) * 3; }
  shadow(ctx, m.x, m.y, sh, k === 4 || k === 9 ? 0.4 : undefined);
  ctx.save(); ctx.globalAlpha = a;
  drawPic(ctx, id, m.x, y, h, fx, fl);
  ctx.restore();
  if (k === 8 && f === 2) dotRing(ctx, m.x, m.y - 50, 44, 'rgba(255,140,120,.7)', 4, 18);
  if (k === 4) for (let i = 0; i < 3 - f; i++) dotRing(ctx, m.x, m.y - 120, 120 + i * 18 + Math.sin(time * 3 + i) * 4, i ? '#d8693f' : '#ffd27a', 4, 40);   // 남은 화염 결계
  if (k === 9 && f) for (let i = 0; i < 6; i++) { ctx.fillStyle = '#f5fcff'; ctx.fillRect(m.x - 30 + ((i * 17) % 50), m.y - 220 + i * 30, 8, 24); }   // 균열
  return true;
}

/* ── 연출(fx kind sk_dq_*) ── */
export function drawDqFx(ctx, f, time) {
  const p = 1 - f.t / f.life, a = 1 - p, fire = f.job === 'flameDancer';
  const hot = fire ? '216,80,60' : '153,224,255', pale = fire ? '#ffd27a' : '#f5fcff';
  if (f.kind === 'sk_dq_warn' || f.kind === 'sk_dq_hit') {
    const warn = f.kind === 'sk_dq_warn';
    ctx.save(); ctx.globalAlpha = warn ? 0.9 : a;
    if (f.k === 'ring') {
      dotRing(ctx, f.x, f.y, f.r, `rgb(${hot})`, 4, 48);
      if (warn) dotDisc(ctx, f.x, f.y, f.r * Math.min(1, p), `rgba(${hot},.22)`, 8); else dotDisc(ctx, f.x, f.y, f.r, `rgba(${hot},.4)`, 8);
    } else {
      const ang = Math.atan2(f.dy, f.dx), len = warn ? f.len * Math.min(1, p) : f.len;
      for (let d = 0; d < len; d += 8) for (let s2 = -f.w / 2; s2 <= f.w / 2; s2 += 8) {
        if (warn && Math.abs(s2) < f.w / 2 - 8 && d % 24) continue;
        ctx.fillStyle = warn ? `rgba(${hot},.55)` : pale;
        ctx.fillRect(Math.round((f.x + Math.cos(ang) * d - Math.sin(ang) * s2) / 4) * 4, Math.round((f.y + (Math.sin(ang) * d + Math.cos(ang) * s2) * SQ) / 4) * 4, 4, 4);
      }
    }
    ctx.restore();
    return;
  }
  ctx.save(); ctx.globalAlpha = Math.max(0, a);
  if (f.kind === 'sk_dq_ring') dotRing(ctx, f.x, f.y, f.r, `rgb(${hot})`, 4, 28);
  else if (f.kind === 'sk_dq_glint') for (let i = 0; i < 8; i++) { const k = (i / 8) * Math.PI * 2; sprite(ctx, f.x + Math.cos(k) * 30 * p, f.y - 30 - p * 40 + Math.sin(k) * 10, ['.c.', 'ccc', '.c.'], { c: pale }, 3); }
  else if (f.kind === 'sk_dq_open') { const r = (f.big ? 260 : 120) * (0.3 + p); dotRing(ctx, f.x, f.y, r, `rgb(${hot})`, 4, 40); dotRing(ctx, f.x, f.y, r * 0.7, pale, 4, 30); for (let i = 0; i < 14; i++) { const k = (i / 14) * Math.PI * 2; sprite(ctx, f.x + Math.cos(k) * r, f.y - p * 120 + Math.sin(k) * r * SQ, ['.p.', 'ppp', '.p.'], { p: fire ? '#b81731' : '#f2eef0' }, 4); } }
  else if (f.kind === 'sk_dq_shatter') for (let i = 0; i < 12; i++) { const k = (i / 12) * Math.PI * 2, r = 20 + p * 90; ctx.fillStyle = f.fire ? (i % 2 ? '#ff8a50' : '#ffd27a') : (i % 2 ? '#99e0ff' : '#f5fcff'); ctx.fillRect(Math.round((f.x + Math.cos(k) * r) / 4) * 4, Math.round((f.y - 60 + Math.sin(k) * r * 0.7) / 4) * 4, 8, 8); }
  else if (f.kind === 'sk_dq_smoke') for (let i = 0; i < 10; i++) { const k = (i / 10) * Math.PI * 2; ctx.fillStyle = 'rgba(230,230,230,.7)'; ctx.fillRect(Math.round((f.x + Math.cos(k) * 40 * p) / 4) * 4, Math.round((f.y - 40 - p * 60 + Math.sin(k) * 14) / 4) * 4, 8, 8); }
  ctx.restore();
}
