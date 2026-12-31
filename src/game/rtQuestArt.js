/* ── 히든 직업 012 · 013 · 014 획득 루트 그림(12월 31일) ─────────────
   바닥 · 사람 · 적 · 소품은 Codex 낱장(바닥 rpg/story/ground/<맵 id>.webp, 나머지 rpg/route-quest/<이름>.webp — 512칸 · 발 472 · 오른쪽을 본다).
   못 불러오면 게임에 이미 있는 그림(FB), 그것도 없으면 코드 도트로 그린다. 판정과 상관없다 — 내 화면(me)의 진행(rtView)만 그린다. */
import { textUp } from './bodyScale.js';
import { drawBdDrake } from './blackdragonArt.js';
import { RT_FOES, RT_FOE_N, RT_VILLAGE, rtMap, rtMapOf } from './rtData.js';
import { rtSpots, rtNow, rtView, RT_DOORS } from './rtQuest.js';

const SQ = 0.78, TAU = Math.PI * 2, A = '/assets/';
const IMG = {};
const img = (src) => { if (typeof Image === 'undefined') return null; let im = IMG[src]; if (!im) { im = IMG[src] = new Image(); im.src = src; } return im.complete && im.naturalWidth ? im : null; };
const PC = (c, i) => [`game/rpg/effects/hidden-jobs/checkmater/pc_${c}.webp`, i * 96, 0, 96, 160, 154, 130];
const HI = (id, i) => [`game/rpg/high/${id}-mobs.webp`, i * 512, 0, 512, 512, 480, 420];
const WU = ['characters/rpg/wukong-m/side.webp', 0, 0, 0, 0, 360, 360], DQ = ['game/rpg/dancer-quest/dq_swordsman.webp', 0, 0, 512, 512, 472, 432];
// 대신 쓰는 그림 — [파일, 자를 칸 x y w h(0 은 그림 전체), 발 높이, 몸 높이]
const FB = {
  pawn: PC('b', 0), knight: PC('b', 1), siege: PC('b', 3), guard: PC('b', 2), exec: PC('b', 5), captain: PC('b', 3), king: PC('w', 5), kingW: PC('w', 5), pawnW: PC('w', 0),
  imp: HI('ast_eclipse', 1), soldier: HI('ast_eclipse', 0), archer: HI('ast_eclipse', 1), general: HI('ast_eclipse', 2), keeper: HI('ast_forge', 2), crab: HI('ast_coral', 1),
  guardian: ['game/rpg/boss/sea-turtle.webp', 0, 0, 768, 768, 600, 520], sage: WU, clone: WU, shade: DQ, sword: DQ, self: ['characters/rpg/blackdragon-m/side.webp', 0, 0, 0, 0, 386, 386],
  dragon: HI('ast_serpent', 2), mark: ['game/rpg/dancer-quest/dq_straw.webp', 0, 0, 512, 512, 472, 432],
};
const SAME = { seal: 'sealstone', imagoe: 'pillar', clone: 'sage' };   // 같은 그림을 쓰는 것
// 그림 한 장 — 발 (x, y) · 몸 높이 h. 그렸으면 true
export function rtPic(ctx, id, x, y, h, o = {}) {
  let im = img(`${A}game/rpg/route-quest/${SAME[id] || id}.webp`), c = [0, 0, 512, 512, 472, 432];
  if (!im && FB[id]) { im = img(A + FB[id][0]); if (im) { const [, a, b, w, hh, foot, body] = FB[id]; c = [a, b, w || im.naturalWidth, hh || im.naturalHeight, foot, body]; } }
  if (!im) return false;
  const k = h / c[5];
  ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1);
  if (o.a) ctx.globalAlpha *= o.a;
  if (o.flash) ctx.filter = 'brightness(2.4)'; else if (o.dark) ctx.filter = `brightness(${o.dark}) saturate(.6)`;
  ctx.drawImage(im, c[0], c[1], c[2], c[3], (-c[2] / 2) * k, -c[4] * k, c[2] * k, c[3] * k);
  ctx.restore();
  return true;
}

/* ── 도트 붓 ── */
const R4 = (v) => Math.round(v / 4) * 4;
function ring(ctx, x, y, r, color, P = 4, n) { ctx.fillStyle = color; const k = n || Math.max(12, Math.round(r / 3)); for (let i = 0; i < k; i++) { const a = (i / k) * TAU; ctx.fillRect(R4(x + Math.cos(a) * r), R4(y + Math.sin(a) * r * SQ), P, P); } }
function disc(ctx, x, y, r, color, P = 4) { ctx.fillStyle = color; for (let d = -r * SQ; d <= r * SQ; d += P) { const w = Math.sqrt(Math.max(0, 1 - (d / (r * SQ)) ** 2)) * r; ctx.fillRect(R4(x - w), Math.round((y + d) / P) * P, R4(2 * w), P); } }
function sprite(ctx, x, y, rows, pal, P, flip) {
  const w = rows[0].length, x0 = Math.round(x - (w * P) / 2), y0 = Math.round(y - rows.length * P);
  rows.forEach((row, r) => { for (let c = 0; c < w; c++) { const col = pal[row[flip ? w - 1 - c : c]]; if (col) { ctx.fillStyle = col; ctx.fillRect(x0 + c * P, y0 + r * P, P, P); } } });
}
function label(ctx, text, x, y, color = '#f4ecdc') {
  ctx.save(); textUp(ctx, x, y); ctx.font = "14px 'Do Hyeon', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 18;
  ctx.fillStyle = 'rgba(30,24,20,.86)'; ctx.fillRect(x - w / 2, y - 11, w, 22);
  ctx.strokeStyle = 'rgba(220,196,150,.5)'; ctx.lineWidth = 1; ctx.strokeRect(x - w / 2 + .5, y - 10.5, w - 1, 21);
  ctx.fillStyle = color; ctx.fillText(text, x, y); ctx.restore();
}
const shadow = (ctx, x, y, r, a = 0.3) => disc(ctx, x, y, r, `rgba(8,8,14,${a})`);
const TONE = { ck: '#e8cf94', wk: '#f0c860', bd: '#c8504a' };

/* ── 바닥 대신 그림 — [바탕, 무늬, 이음매, 포인트, 꼴] ── check 체스 칸 · tile 돌 · soft 흙 · 물 · 구름 */
const G = {
  ck_hall: ['#3a3834', '#4a463f', '#2c2a27', '#b9a06a', 'check'], ck_border: ['#45423d', '#5a564e', '#2a2927', '#b9a06a', 'check'], ck_field: ['#4a4a38', '#55543f', '#3b3b2d', '#8a4a3c', 'soft'],
  ck_maze: ['#33363c', '#3f434a', '#25282d', '#8f9aa8', 'check'], ck_church: ['#3d3a44', '#494551', '#2d2b33', '#b9a06a', 'tile'], ck_castle: ['#46423c', '#545048', '#33302b', '#9a8a68', 'tile'],
  ck_garden: ['#3c4a3a', '#475644', '#2e3a2d', '#c89aa0', 'soft'], ck_palace: ['#4a4038', '#5a4e44', '#332c26', '#c8a860', 'check'], ck_last: ['#26262a', '#d8d2c4', '#1c1c20', '#c8a860', 'check'],
  wk_cloud: ['#8fa9b8', '#a6bdc9', '#7f9aa9', '#f3efe2', 'soft'], wk_mount: ['#5d6a45', '#69774f', '#4b5738', '#d8b070', 'soft'], wk_cave: ['#3b4c50', '#46595d', '#2d3b3e', '#a9cdd2', 'tile'],
  wk_sea: ['#2c5560', '#36646f', '#22444d', '#d8b878', 'tile'], wk_deep: ['#1c3742', '#23434f', '#152a33', '#7fb8b0', 'soft'], wk_under: ['#2b2832', '#35313d', '#1f1d25', '#8f7fa8', 'tile'],
  wk_gate: ['#b9ad98', '#c7bca8', '#a3977f', '#c8a050', 'tile'], wk_heaven: ['#c2b59c', '#d0c4ac', '#a99c82', '#c8903c', 'tile'], wk_five: ['#6a5644', '#766150', '#574636', '#c89058', 'soft'],
  bd_town: ['#34363a', '#3e4045', '#27292c', '#7a8088', 'soft'], bd_grove: ['#2c3630', '#35403a', '#212a25', '#6f8a74', 'soft'], bd_dojo: ['#4a3c30', '#554638', '#382d24', '#a08058', 'tile'],
  bd_tomb: ['#36343a', '#403e45', '#28262b', '#a84a44', 'tile'], bd_memory: ['#38323a', '#443c46', '#2a252c', '#b06860', 'soft'], bd_seven: ['#302e33', '#3a383e', '#232126', '#b8bcc8', 'tile'],
  bd_abyss: ['#1c1719', '#271d20', '#130f11', '#b03a34', 'soft'], bd_court: ['#2c2024', '#38282d', '#1e1619', '#c0503c', 'tile'], bd_edge: ['#24242a', '#2d2d34', '#1b1b20', '#c8ccd8', 'soft'],
};
export function paintRtGround(M) {
  if (typeof document === 'undefined') return null;
  const D = 8, W = Math.ceil(M.w / D), H = Math.ceil(M.h / D), top = Math.round(M.top / D), [base, alt, line, dot, k] = G[M.id] || G.ck_hall;
  const s = document.createElement('canvas'); s.width = W; s.height = H;
  const c = s.getContext('2d'); let seed = M.id.split('').reduce((n, q) => n * 31 + q.charCodeAt(0), 7) >>> 0;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  c.fillStyle = base; c.fillRect(0, 0, W, H);
  if (k === 'soft') for (let i = 0; i < 700; i++) { c.fillStyle = i % 3 ? alt : line; c.globalAlpha = 0.5; c.fillRect(Math.floor(rnd() * W), top + Math.floor(rnd() * (H - top)), 2 + Math.floor(rnd() * 9), 1 + Math.floor(rnd() * 2)); }
  else { const tw = k === 'check' ? 12 : 9, th = k === 'check' ? 9 : 5; for (let y = top; y < H; y += th) for (let x = 0; x < W; x += tw) { const on = ((x / tw) + Math.floor((y - top) / th)) % 2; c.globalAlpha = k === 'check' ? 1 : 0.55; if (on) { c.fillStyle = alt; c.fillRect(x, y, tw, th); } c.fillStyle = line; c.fillRect(x, y, tw, 1); c.fillRect(x, y, 1, th); } }
  c.globalAlpha = 1;
  c.fillStyle = line; c.fillRect(0, 0, W, top); c.fillStyle = dot; c.fillRect(0, top, W, 1);
  for (let i = 0; i < 260; i++) { c.fillStyle = i % 4 ? line : dot; c.globalAlpha = 0.6; c.fillRect(Math.floor(rnd() * W), top + 2 + Math.floor(rnd() * (H - top - 2)), 1, 1); }
  const big = document.createElement('canvas'); big.width = M.w; big.height = M.h;
  const g = big.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, M.w, M.h);
  return big;
}

/* ── 조사 자리 ── 소품 그림이 없을 때 쓰는 도트 */
const S = {
  table: { rows: ['wwwwwwwwwwww', 'wkwkwkwkwkww', 'wwkwkwkwkwkw', 'oooooooooooo', '..oo....oo..', '..oo....oo..'], pal: { w: '#cfc3a8', k: '#5a4f40', o: '#4a3c2e' }, P: 7 },
  corner: { rows: ['wkwk', 'kwkw', 'wkwk', 'kkkg'], pal: { w: '#cfc3a8', k: '#4a443a', g: '#c8a050' }, P: 14 },
  note: { rows: ['.wwwwww.', 'wwllllww', 'wwwwwwww', 'wwllllww', '.wwwwww.'], pal: { w: '#d8cdb2', l: '#7a6a52' }, P: 5 },
  sealstone: { rows: ['..sss..', '.sssss.', '.srrrs.', '.ssrss.', '.srrrs.', 'sssssss'], pal: { s: '#6a6a70', r: '#b8504a' }, P: 9 },
  sluice: { rows: ['ooooooooo', 'o.iiiii.o', 'o.iiiii.o', 'o.iiiii.o', 'ooooooooo'], pal: { o: '#7a6a4a', i: '#4a90a0' }, P: 9 },
  monkey: { rows: ['.bbbb.', 'bfffb.', 'bfkfkb', '.bffb.', '.bbbb.', 'bbbbbb', '.b..b.'], pal: { b: '#7a5a3a', f: '#d8b088', k: '#2a2020' }, P: 10 },
  bell: { rows: ['...g...', '..ggg..', '.ggggg.', '.ggggg.', '.ggggg.', 'ggggggg', '...k...'], pal: { g: '#b08a4a', k: '#5a4428' }, P: 10 },
  sheath: { rows: ['.........gg', '......kkkk.', '...kkkk....', 'kkkk.......', 'k..........'], pal: { k: '#2a2a30', g: '#c8ccd8' }, P: 7 },
  katana: { rows: ['..s..', '..s..', '..s..', '..s..', '.ggg.', '..r..', '..r..'], pal: { s: '#c8ccd8', g: '#b08a4a', r: '#7a2a2a' }, P: 9 },
  talisman: { rows: ['yyyyy', 'yrrry', 'yyryy', 'yrrry', 'yyryy', 'yyyyy', '.yyy.'], pal: { y: '#d8bc70', r: '#a83a30' }, P: 9 },
  egg: { rows: ['..sss..', '.sshss.', 'sshssss', 'sssssss', 'sssssss', '.sssss.'], pal: { s: '#8a8478', h: '#b8b0a0' }, P: 11 },
  pillar: { rows: ['ggg', 'ppp', 'php', 'ppp', 'php', 'ppp', 'php', 'ppp', 'ggg'], pal: { g: '#c8a050', p: '#7a4a38', h: '#94604a' }, P: 16 },
  brokenblade: { rows: ['......s', '....ss.', '..ss...', '.bs....', 'k......'], pal: { s: '#8a8e96', b: '#3a2a30', k: '#4a3a2c' }, P: 3 },
  dragonhead: { rows: ['...s...', '..sss..', '.srsrs.', '.sssss.', '..sss..', '.ss.ss.'], pal: { s: '#a8acb8', r: '#b03a34' }, P: 9 },
  bodyfall: { rows: ['wwwwww', 'wiwiwi', 'iwiwiw', 'wiwiwi', 'iwiwiw', 'wiwiwi', 'wwwwww'], pal: { w: '#d8e8ec', i: '#8fb8c4' }, P: 14 },
  rock: { rows: ['..ssss..', '.sshhss.', 'sshsssss', 'ssssssss', 'ssssssss'], pal: { s: '#7a6a5a', h: '#94836f' }, P: 22 },
  gate: { rows: ['oooooooo', 'ow.ww.wo', 'owwwwwwo', 'owwggwwo', 'owwwwwwo', 'owwwwwwo'], pal: { o: '#5a5044', w: '#8a7a64', g: '#c8a050' }, P: 22 },
  mark: { rows: ['..rrr..', '.rwwwr.', 'rwwrwwr', '.rwwwr.', '..rrr..', '...o...', '...o...'], pal: { r: '#a84a40', w: '#d8cdb8', o: '#5a4a3a' }, P: 11 },
  scale: { rows: ['..k..', '.krk.', 'krrrk', '.krk.', '..k..'], pal: { k: '#2a2226', r: '#7a2a2a' }, P: 13 },
  man: { rows: ['..hhh..', '..hsh..', '..sss..', '.ccccc.', 'c.ccc.c', '..ccc..', '..c.c..', '..k.k..'], pal: { h: '#2a2626', s: '#c8a88c', c: '#5a5450', k: '#2a2626' }, P: 14 },
};
S.seal = S.sealstone; S.imagoe = S.pillar; S.fall = S.bodyfall;
const H0 = { table: 74, note: 40, corner: 70, sealstone: 84, sluice: 92, monkey: 84, bell: 100, sheath: 60, katana: 100, talisman: 74, egg: 96, pillar: 180, brokenblade: 26, dragonhead: 70, fall: 150, statue0: 130, statue1: 130, statue2: 130, pawnW: 104, kingW: 170, sage: 160, sword: 160, drake: 270 };
function prop(ctx, id, x, y, o = {}) {
  if (id === 'none' || id === 'rain') return;
  if (rtPic(ctx, id, x, y, H0[id] || 90, o)) return;
  const q = S[id] || S.man; sprite(ctx, x, y, q.rows, q.pal, q.P, o.flip);
}
export const rtSpotsOn = (me, map) => (me && me.map === map && (map === RT_VILLAGE || rtMap(map)) ? rtSpots(me).filter((s) => !s.npc) : []);
export function drawRtSpot(ctx, me, s, time) {
  const [x, y] = s.at, near = Math.hypot(me.x - x, (me.y - y) / SQ) <= s.r, a = rtView(me)?.a, T = s.T, v = a && T && a.id === T.id ? a.v : [];
  if (s.map === RT_VILLAGE) {                              // 마을의 시작 단서는 은근하게 — 가까이 가야 이름이 보인다
    if (s.art === 'rain') { for (let i = 0; i < 9; i++) { const q = (time * 0.7 + i * 0.37) % 1; ctx.fillStyle = `rgba(26,28,36,${0.5 * (1 - q)})`; ctx.fillRect(R4(x - 40 + ((i * 53) % 84)), R4(y - 46 + q * 46), 2, 8); } disc(ctx, x, y, 34, 'rgba(20,22,30,.28)'); }
    else prop(ctx, s.art, x, y + 4, s.art === 'table' ? {} : { a: 0.9 });
    if (near) label(ctx, s.name, x, y - (s.art === 'table' ? 84 : 52));
    return;
  }
  const col = TONE[s.route];
  if (s.k === 'door') { ring(ctx, x, y, (s.to === 'out' ? 40 : 52) + Math.sin(time * 2) * 3, s.to === 'out' ? 'rgba(220,210,200,.5)' : col, 4, 24); return void label(ctx, s.name, x, y - 56); }
  if (T && T.k === 'rot') {
    ctx.save(); ctx.translate(x, y - 24); ctx.rotate((((v[s.i] || 0) + (s.art === 'corner' ? s.i : 0)) * Math.PI) / 2); prop(ctx, s.art, 0, (H0[s.art] || 70) / 2); ctx.restore();
    if (v.length && v[s.i] === T.want[s.i]) ring(ctx, x, y, 48, col, 4, 20);
    return void label(ctx, s.name, x, y - 82);
  }
  if (T && T.k === 'quiet') {                              // 물줄기 — 소리가 끊기는 동안만 멎는다
    const still = a && a.k === s.i, fy = y - 60;
    if (!still) for (let i = 0; i < 26; i++) { const q = (time * 1.3 + i * 0.137) % 1; ctx.fillStyle = i % 3 ? 'rgba(216,232,236,.75)' : 'rgba(143,184,196,.7)'; ctx.fillRect(R4(x - 44 + ((i * 37) % 88)), R4(fy - 170 + q * 170), 4, 16); }
    disc(ctx, x, fy, 54, still ? 'rgba(120,150,160,.35)' : 'rgba(216,232,236,.4)');
    return void label(ctx, s.name, x, y + 26);
  }
  shadow(ctx, x, y, 30, 0.22);
  const b = ['sage', 'sword', 'kingW', 'pawnW'].includes(s.art) ? Math.sin(time * 1.6) * 2 : 0;
  if (s.art === 'drake') { if (!drakeAt(ctx, s.id, x, y - 60, [me.x, me.y], time)) rtPic(ctx, 'dragon', x, y, 240); }
  else prop(ctx, s.art || 'note', x, y + b, { a: s.seen ? 0.55 : 1, flip: s.k !== 'use' && x > me.x });
  if (s.lit) ring(ctx, x, y, 46, col, 4, 20);
  if (s.art === 'sluice' && s.flow) for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(200,232,236,.8)'; ctx.fillRect(R4(x - 30 + ((time * 40 * s.flow + i * 14) % 60)), R4(y + 14), 8, 4); }
  label(ctx, s.seen ? `${s.name} · 봄` : s.name, x, y - (H0[s.art] || 60) - 14, near ? '#fff4d8' : undefined);
}

/* ── 바닥 위 — 지금 시험의 발판 · 갈림길 · 빈 틈 · 도착 자리 ── */
export function drawRtGround(ctx, me, M, time) {
  if (!M.rt || !me || me.map !== M.id) return;
  const T = rtNow(me), v = rtView(me), a = v && v.a, col = TONE[(rtMapOf(M.id) || {}).route];
  if (!T || !a || a.id !== T.id) return;
  if (T.step) T.items.forEach((q, i) => {
    const on = T.order.slice(0, a.n).includes(i), [x, y] = q.at;
    disc(ctx, x, y + 6, T.r + 8, 'rgba(70,96,112,.35)', 8); disc(ctx, x, y, T.r + 4, on ? '#f6e6b8' : '#e6eef0', 8); ring(ctx, x, y, T.r - 8, on ? '#c8a050' : '#a9bcc4', 4, 30);
    ctx.save(); textUp(ctx, x, y); ctx.font = "30px 'Do Hyeon', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = on ? '#8a6420' : '#5a6c74'; ctx.fillText(q.sym, x, y); ctx.restore();
  });
  if (T.k === 'path') RT_DOORS.forEach(([x, y], i) => { const w = (T.art || [])[a.v[i]] || ''; ring(ctx, x, y, 62, 'rgba(220,214,200,.6)', 4, 30); drawClue(ctx, w, x, y); });
  if (T.k === 'cross') {
    const sky = M.id === 'wk_gate';                        // 남천문은 끊긴 자리 아래로 하늘이 보인다
    for (const [x0, x1] of T.gaps) { ctx.fillStyle = sky ? '#7f9db2' : 'rgba(8,8,14,.88)'; ctx.fillRect(x0, M.top, x1 - x0, M.h - M.top);
      if (sky) for (let i = 0; i < 9; i++) { const w = 60 + ((i * 47) % 70), cy = M.top + ((i * 137 + time * 14) % (M.h - M.top - 40)), cx = x0 + 12 + ((i * 89) % Math.max(1, x1 - x0 - w - 24)); ctx.fillStyle = 'rgba(232,238,240,.42)'; ctx.fillRect(R4(cx), R4(cy), w, 12); ctx.fillRect(R4(cx + 16), R4(cy - 8), w - 36, 8); ctx.fillRect(R4(cx + 10), R4(cy + 12), w - 28, 8); }
      ctx.fillStyle = col; for (let y = M.top; y < M.h; y += 20) { ctx.fillRect(R4(x0 - 4 + ((y * 7) % 9)), y, 4, 12); ctx.fillRect(R4(x1 - 4 + ((y * 5) % 9)), y, 4, 12); } }
    for (let y = M.top + 10; y < M.h; y += 28) { ctx.fillStyle = col; ctx.globalAlpha = 0.7; ctx.fillRect(T.goalX, y, 4, 14); } ctx.globalAlpha = 1;
  }
  if (T.k === 'follow') { const [x, y] = T.dest; disc(ctx, x, y, T.r, 'rgba(255,240,200,.12)', 8); ring(ctx, x, y, T.r, col, 4, 44); }
  if (T.k === 'pose') T.seals.forEach((q, i) => { const [x, y] = q.at, p = a.v[i] || 0; disc(ctx, x, y, T.r * Math.min(1, p), 'rgba(240,200,96,.25)', 8); ring(ctx, x, y, T.r, p >= 1 ? '#fff0c0' : col, 4, 36); prop(ctx, `statue${q.form}`, x, y - 70); label(ctx, p >= 1 ? '봉인이 풀렸다' : q.name, x, y - 212); });
  if (T.k === 'lure') { const [x, y] = T.gate; ring(ctx, x, y, 130, a.v.every((q) => q > 0) ? '#fff0c0' : 'rgba(220,214,200,.5)', 4, 50); label(ctx, '남천문', x, y - 40); }
  if (T.k === 'flee') {
    ctx.fillStyle = 'rgba(8,6,14,.86)'; ctx.fillRect(-200, M.top, a.x + 200, M.h);
    for (let y = M.top; y < M.h; y += 16) { const w = 20 + Math.sin(y * 0.05 + time * 3) * 18 + Math.sin(y * 0.13 - time * 2) * 10; ctx.fillStyle = 'rgba(8,6,14,.6)'; ctx.fillRect(R4(a.x), y, R4(w + 24), 16); ctx.fillStyle = 'rgba(120,96,150,.35)'; ctx.fillRect(R4(a.x + w + 20), y, 8, 8); }
    for (const [x, , n] of T.block) if (a.n < n) for (let y = M.top; y < M.h; y += 24) { ctx.fillStyle = 'rgba(143,127,168,.7)'; ctx.fillRect(R4(x + Math.sin(y * 0.04 + time * 2) * 6), y, 8, 14); }
  }
}
function drawClue(ctx, w, x, y) {                          // 갈림길 표시 — foot 맨발 · shoe 신발 자국 · in 안쪽으로 난 칼자국 · out 바깥쪽 · none 아무것도 없다
  if (w === 'foot' || w === 'shoe') {
    for (let i = 0; i < 5; i++) {
      const px = x - 120 + i * 26, py = y + (i % 2 ? 9 : -9);
      ctx.fillStyle = 'rgba(220,212,196,.78)'; ctx.fillRect(px, py, 12, 7);
      if (w === 'foot') for (let j = 0; j < 3; j++) ctx.fillRect(px + 14, py - 2 + j * 4, 3, 3); else ctx.fillRect(px - 6, py + 1, 4, 5);
    }
    return;
  }
  if (w !== 'in' && w !== 'out') return;
  const d = w === 'in' ? 1 : -1;                           // 칼끝이 빠져나간 쪽으로 자국이 가늘어진다
  for (let i = 0; i < 3; i++) {
    const bx = x - 44 + i * 40; ctx.fillStyle = '#7f9a84'; ctx.fillRect(bx, y - 110, 12, 106); ctx.fillStyle = '#5f7a64'; ctx.fillRect(bx, y - 74, 12, 4); ctx.fillRect(bx, y - 34, 12, 4);
    ctx.fillStyle = '#efe9da'; for (let j = 0; j < 7; j++) { const t = d > 0 ? j : 6 - j; ctx.fillRect(bx - 6 + j * 4, y - 60 + i * 4 - j * 2, 4, Math.max(2, 9 - t * 1.2)); }
  }
}

/* ── 흑룡 — 히든 직업 스킬에 나오는 그 용(blackdragonArt.js drake). 머리가 사람을 바라보고, 몸은 머리가 지나간 길을 물결치며 따라온다(12월 31일 사용자)
   몸의 마디는 화면마다 셈하는 그림일 뿐이라 저장하거나 보내지 않는다. st 는 rtQuest.js pose 의 자세 ── */
const DR = { n: 38, len: 25, k: 1.3, lift: 86 };             // 마디 수 · 간격 · 크기 · 떠 있는 높이
const DRAKES = new Map();
const isDrake = (m) => !!RT_FOES[RT_FOE_N[m.rt]]?.fly;
export const rtMobFar = (m) => !!m.rt && isDrake(m);           // 머리가 화면 밖이어도 몸이 보인다
export const rtMobY = (m, g) => { const h = isDrake(m) && g.heroes[m.own]; return h && h.map === m.map ? Math.min(m.y, h.y - 6) : m.y; };   // 용이 사람을 가리지 않게 늘 뒤에 선다
function drakeAt(ctx, key, x, y, to, time, { st = 0, red = 0, seal = 0 } = {}) {
  let D = DRAKES.get(key), dt = D ? time - D.t : 0;
  const fresh = !D || dt < 0 || dt > 0.6 || Math.hypot(x - D.x, y - D.y) > 900;
  if (fresh) {                                               // 하늘에서 내려온 듯 뒤 위로 길게 늘어선다
    const s = to[0] < x ? 1 : -1; if (DRAKES.size > 40) DRAKES.clear();
    D = { x, y, t: time, a: Math.atan2(to[1] - y, to[0] - x), ox: 0, oy: 0, p: Array.from({ length: DR.n }, (_, i) => [x + s * i * DR.len * 0.75, y - DR.lift - i * DR.len * 0.55 + Math.sin(i * 0.45) * 40]) };
    DRAKES.set(key, D); dt = 0;
  }
  dt = Math.min(dt, 0.1);
  const vx = dt ? (x - D.x) / dt : 0, vy = dt ? (y - D.y) / dt : 0, fast = Math.hypot(vx, vy) > 700, dx = to[0] - x, dy = to[1] - y, l = Math.hypot(dx, dy);
  if (dt && (fast || l > 30)) { const w = fast ? Math.atan2(vy, vx) : Math.atan2(dy, dx), d = Math.atan2(Math.sin(w - D.a), Math.cos(w - D.a)); D.a += d * (1 - Math.exp(-dt * (fast ? 26 : 7))); }
  D.x = x; D.y = y; D.t = time;
  const c = Math.cos(D.a), s = Math.sin(D.a);
  // 머리의 움직임 — 맴돌 때는 흔들흔들, 모을 때는 뒤로 젖히고, 달려들 때는 사람 쪽으로 쭉 뻗고, 똬리는 원을 그린다
  const push = st === 1 ? -56 : st === 2 && !fast ? Math.min(170, Math.max(0, l - 30)) : 0, side = st ? 0 : Math.sin(time * 1.3) * 20;
  const tx = st === 3 ? Math.cos(time * 7.5) * 135 : c * push - s * side, ty = st === 3 ? Math.sin(time * 7.5) * 135 * SQ : s * push + c * side + (st ? 0 : Math.sin(time * 1.9) * 12), e = 1 - Math.exp(-dt * (st === 2 ? 26 : 8));
  D.ox += (tx - D.ox) * e; D.oy += (ty - D.oy) * e;
  const p = D.p, lx = st === 3 ? -Math.sin(time * 7.5) : c, ly = st === 3 ? Math.cos(time * 7.5) : s, step = dt * 60;
  p[0] = [x + D.ox, y - DR.lift + D.oy];
  for (let i = 1; i < DR.n; i++) {                            // 앞 마디에 끌려온다. 목은 머리가 보는 쪽으로 곧게 선다
    const q = p[i - 1], neck = i < 7 ? (1 - i / 7) * Math.min(1, 0.35 * step) : 0; let ux = p[i][0] - q[0], uy = p[i][1] - q[1]; const d = Math.hypot(ux, uy) || 1;
    ux = ux / d * (1 - neck) - lx * neck; uy = uy / d * (1 - neck) - ly * neck; const n = Math.hypot(ux, uy) || 1;
    p[i] = [q[0] + ux / n * DR.len, q[1] + uy / n * DR.len];
  }
  const wave = p.map(([a, b], i) => { const q = p[Math.max(0, i - 1)], r = p[Math.min(DR.n - 1, i + 1)], nx = -(r[1] - q[1]), ny = r[0] - q[0], n = Math.hypot(nx, ny) || 1, w = Math.sin(time * 3.4 - i * 0.42) * 24 * Math.min(1, Math.max(0, i - 2) / 9); return [a + nx / n * w, b + ny / n * w]; });
  for (let i = 0; i < DR.n; i += 3) shadow(ctx, wave[i][0], wave[i][1] + DR.lift + 14, 34 - i * 0.6, 0.1);
  const ok = drawBdDrake(ctx, wave.slice().reverse(), { k: DR.k, open: st > 0, red, look: [lx, ly] }, SQ);
  if (ok && seal) { const q = wave[4], u = Math.sin(time * 8); disc(ctx, q[0], q[1] + 34, 26 + u * 3, 'rgba(255,110,70,.4)'); ring(ctx, q[0], q[1] + 34, 40 + u * 4, '#ffd8c0', 4, 22); }   // 목 아래 사슬이 드러났다
  return ok;
}

/* ── 적 · 과녁 ── */
const HUE = ['', '#d8c088', '#a8c0d8', '#c8a0a8', '#a8c8a8', '#c0a8d0', '#90b8c8', '#d89080'];   // 칠검 — 검마다 발밑 고리 색
export function drawRtMob(ctx, m, time, g) { ctx.save(); rtMobBody(ctx, m, time, g); ctx.restore(); }
function rtMobBody(ctx, m, time, g) {
  const id = RT_FOE_N[m.rt], K = RT_FOES[id]; if (!K) return;
  const flip = (m.ax || 1) < 0, bob = m.moving ? Math.sin(time * 9 + m.x * 0.01) * 3 : 0, f = m.rtf || 0, fl = m.flash > 0;
  shadow(ctx, m.x, m.y, K.rad * 1.05, 0.32);
  if (m.rtz) ring(ctx, m.x, m.y, K.rad + 14, HUE[m.rtz] || '#d8c088', 4, 24);
  if (id === 'scale') { if (f) { disc(ctx, m.x, m.y - 26, 34 + Math.sin(time * 5) * 3, 'rgba(216,72,56,.28)'); ring(ctx, m.x, m.y - 26, 42, '#e8b0a0', 4, 18); } }
  const y = m.y + bob, o = { flip, flash: fl, a: id === 'shade' || id === 'self' ? 0.88 : 1, dark: id === 'self' ? 0.6 : 0 };
  const own = g?.heroes?.[m.own];
  if (K.fly && g && m.own !== g.mySeat) ctx.globalAlpha *= 0.3;   // 같은 맵에 있는 다른 사람의 용은 흐리게
  const drake = K.fly && drakeAt(ctx, m.id, m.x, m.y, own && own.map === m.map ? [own.x, own.y] : [m.x + (m.ax || 1) * 200, m.y], time, { st: m.rti || 0, red: fl, seal: f });
  if (!drake && !rtPic(ctx, id, m.x, y, K.size, o)) { const q = S[id] || S.man, P = K.size / q.rows.length; sprite(ctx, m.x, y, q.rows, fl ? Object.fromEntries(Object.keys(q.pal).map((k) => [k, '#fff'])) : q.pal, P, flip); }
  const top = m.y - K.size - 16;
  if (id === 'clone' && f === 1) for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(8,8,14,.34)'; ctx.fillRect(R4(m.x + (flip ? -1 : 1) * (30 + i * 16)), m.y + i * 3, 16, 6); }   // 본체만 그림자가 길다
  if (['mark', 'bell', 'seal', 'imagoe', 'rock'].includes(id) && f === 1) ring(ctx, m.x, m.y, K.rad + 12, '#fff0c0', 4, 22);
  if (id === 'monkey' && f) label(ctx, f === 2 ? '도착' : '따라오는 중', m.x, top);
  if (id === 'captain' && f) ring(ctx, m.x, m.y, K.rad + 16, '#e8cf94', 4, 26);                  // 갑옷이 벌어졌다
  if (id === 'exec') { if (f < 2) ring(ctx, m.x, m.y - 80, 96 + Math.sin(time * 3) * 3, f ? 'rgba(232,207,148,.9)' : 'rgba(150,150,170,.8)', 4, f ? 20 : 48); else label(ctx, '마지막 한 수', m.x, top - 20); }
  if (id === 'dragon' && f && !drake) { ring(ctx, m.x, m.y - 120, 46 + Math.sin(time * 8) * 4, '#ffd8c0', 4, 22); }   // 목 아래 사슬이 드러났다
  if (id === 'self' && f) ring(ctx, m.x, m.y, K.rad + 20, '#e0584a', 4, 26);                     // 기술을 읽는 자세
  if (m.hp < m.max && m.max < 5e8 && !K.calm) { const w = K.boss ? 150 : 60, p = Math.max(0, m.hp / m.max); ctx.fillStyle = 'rgba(20,16,14,.8)'; ctx.fillRect(m.x - w / 2 - 1, top - 1, w + 2, 7); ctx.fillStyle = '#c8605a'; ctx.fillRect(m.x - w / 2, top, w * p, 5); }
}

/* ── 연출(fx kind sk_rt_*) ── 예고 · 타격 · 흩어짐 · 열림 · 반짝임 · 닫히는 원(받아치기) · 울림 · 눈속임 */
const RGB = { ck: '232,207,148', wk: '240,184,80', bd: '216,72,56' };
function crescent(ctx, x, y, ang, r, wid, a0, a1, col) {     // 휘는 칼바람 — 볼록한 쪽이 앞
  ctx.fillStyle = col; const n = Math.max(10, Math.round(r / 5));
  for (let i = 0; i <= n; i++) { const q = i / n, t = a0 + (a1 - a0) * q, w = Math.sin(q * Math.PI) * wid; for (let d = 0; d < w; d += 4) ctx.fillRect(R4(x + Math.cos(ang + t) * (r - d)), R4(y + Math.sin(ang + t) * (r - d) * SQ), 4, 4); }
}
export function drawRtFx(ctx, f, time, g) {
  const p = Math.max(0, Math.min(1, 1 - f.t / f.life)), a = 1 - p, hot = RGB[f.rt] || RGB.ck, k = f.kind.slice(6);
  if (k === 'snd') return;
  ctx.save();
  if (k === 'warn') {
    if (f.k === 'ring') { disc(ctx, f.x, f.y, f.r * p, `rgba(${hot},.2)`, 8); ring(ctx, f.x, f.y, f.r, `rgba(${hot},.9)`, 4, Math.max(24, Math.round(f.r / 3))); }
    else {
      const ang = Math.atan2(f.dy, f.dx), c = Math.cos(ang), s = Math.sin(ang), P = (d, q) => [f.x + c * d - s * q, f.y + (s * d + c * q) * SQ], poly = (l) => { ctx.beginPath(); [[0, -f.w / 2], [l, -f.w / 2], [l, f.w / 2], [0, f.w / 2]].forEach(([d, q], i) => { const [x, y] = P(d, q); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.closePath(); };
      poly(f.len); ctx.fillStyle = `rgba(${hot},.12)`; ctx.fill(); ctx.strokeStyle = `rgba(${hot},.7)`; ctx.lineWidth = 2; ctx.stroke();
      poly(f.len * p); ctx.fillStyle = `rgba(${hot},.2)`; ctx.fill();
    }
  } else if (k === 'hit') {
    if (f.k === 'ring') { ctx.globalAlpha = a; disc(ctx, f.x, f.y, f.r, `rgba(${hot},.26)`, 8); ring(ctx, f.x, f.y, f.r * (0.7 + p * 0.35), `rgb(${hot})`, 8, Math.round(f.r / 4)); for (let i = 0; i < 12; i++) { const t = i * 2.4; ctx.fillStyle = 'rgba(214,200,180,.8)'; ctx.fillRect(R4(f.x + Math.cos(t) * f.r * (0.3 + p * 0.7)), R4(f.y + Math.sin(t) * f.r * SQ * (0.3 + p * 0.7) - Math.sin(p * Math.PI) * 40), 6, 6); } }
    else {
      const ang = Math.atan2(f.dy, f.dx), d = f.len * p;
      ctx.globalAlpha = Math.min(1, a * 1.6);
      for (let i = 0; i < 3; i++) { const q = Math.max(0, d - i * 34); crescent(ctx, f.x + Math.cos(ang) * (q - f.w * 0.4), f.y + Math.sin(ang) * (q - f.w * 0.4) * SQ - 30, ang, f.w * 0.62, 18 - i * 5, -1.1, 1.1, i ? `rgba(${hot},${0.6 - i * 0.2})` : '#fbf2de'); }
    }
  } else if (k === 'poof') { ctx.globalAlpha = a; for (let i = 0; i < 16; i++) { const t = i * 0.9, r = 14 + p * (40 + (i % 4) * 14); ctx.fillStyle = f.rt === 'bd' ? (i % 4 ? '#2a2226' : '#a83a34') : i % 3 ? '#cfc6b4' : '#8a8272'; ctx.fillRect(R4(f.x + Math.cos(t) * r), R4(f.y - 46 + Math.sin(t) * r * 0.8 - p * 24), 8, 8); } }
  else if (k === 'open') { ctx.globalAlpha = a; for (let j = 0; j < 2; j++) ring(ctx, f.x, f.y, 40 + p * (150 - j * 50), j ? '#fbf2de' : `rgb(${hot})`, 4, 44); for (let i = 0; i < 18; i++) { const t = i * 2.4 + p * 1.6, r = 30 + ((i * 23) % 80); ctx.fillStyle = i % 3 ? `rgb(${hot})` : '#fbf2de'; ctx.fillRect(R4(f.x + Math.cos(t) * r), R4(f.y - p * (70 + (i % 5) * 16) + Math.sin(t) * r * SQ), 4, 4); } }
  else if (k === 'glint') { ctx.globalAlpha = a; for (let i = 0; i < 10; i++) { const t = i * 0.63 + p; ctx.fillStyle = i % 2 ? '#fbf2de' : `rgb(${hot})`; const r = 18 + p * 44; ctx.fillRect(R4(f.x + Math.cos(t) * r), R4(f.y - 44 + Math.sin(t) * r * 0.8), 6, 6); } }
  else if (k === 'close') { const h = g && g.heroes[f.pi], x = h ? h.x : f.x, y = h ? h.y : f.y, r = 46 + (1 - p) * 150; ring(ctx, x, y, 46, 'rgba(251,242,222,.8)', 4, 26); ring(ctx, x, y, r, p > 0.82 ? '#fff4d8' : `rgba(${hot},.95)`, 4, 46); }   // 두 원이 겹칠 때 받아친다
  else if (k === 'cue') { ctx.globalAlpha = Math.min(1, a * 2); for (let j = 0; j < 3; j++) ring(ctx, f.x, f.y - 70, 26 + ((p * 90 + j * 30) % 90), '#f5dfa0', 4, 30); }
  else if (k === 'feint') { ctx.globalAlpha = a * 0.8; for (let i = 0; i < 8; i++) { ctx.fillStyle = 'rgba(170,166,160,.7)'; ctx.fillRect(R4(f.x - 30 + i * 8), R4(f.y - 60 - Math.sin(i + time * 6) * 6), 6, 6); } }
  ctx.restore();
}
