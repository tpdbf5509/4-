/* 솔로 아레나 그림 — 맵 · 장애물 · 사냥 대상은 도트(1월 1일 사용자 「맵과 장애물은 도트로」). 자리는 soloData.js, 그림은 tools/pixel-solo.py 가 그 자리를 읽어 뽑는다.
   <맵>.webp 바닥 · props.webp 선 물건 · mobs.webp 사냥 대상. 상대 네 유형만 게임 캐릭터 그림을 그대로 쓴다(1월 2일 사용자 「도트 캐릭터는 빼자」). 못 불러오면 단색 도형으로 그린다.
   수호전 적은 게임에 있는 사냥터 · 던전 그림, 기술 연출은 skill-px · void-weapon · xmas-weapon 시트를 다시 쓴다(1월 2일 v4) */
import { mapImg } from './art.js';
import { SOLO, SOLO_MAPS, SOLO_ZONE, SOLO_HUNT, SOLO_FOES, SOLO_GUARD, soloBlocks } from './soloData.js';
import { SKILL_PX_SHEETS } from './skillPxData.js';
import { VOID_PX_SHEETS } from './voidWeaponPxData.js';
import { XMAS_PX_SHEETS } from './xmasWeaponPxData.js';
import { armyOf } from './soloGuard.js';
import { soloBits } from './soloArena.js';

const ROOT = '/assets/game/rpg/solo', PX = 3, SQ = 0.78, TAU = Math.PI * 2;
const BASE = { ring: '#c0ab85', ruin: '#8e8c80', cross: '#79839a', fort: '#565163' };
const CELL = { w: 64, h: 80, x: 32, y: 68 };                // 물건 한 칸과 발밑
const PROP = { pillar: [0, 118, 32], low: [1, 42, 30], urn: [2, 74, 26], wall: [3, 62, 32], wall2: [8, 54, 32], broken: [4, 48, 34], statue: [5, 134, 36], crystal: [6, 110, 36], lamp: [7, 100, 24], stone: [9, 84, 22] };   // 칸 · 땅 높이 · 반 너비
const SIDE = ['#d9cdb4', '#9fc0d6', '#d69a86', '#dfc27c'];  // 거점 — 빔 · 나 · 상대 · 겨루는 중
const BODY = 66 / 280;                                     // 영웅 그림과 같은 축척(rpgArt.js HERO_K)
export const soloFoeArt = (F, view) => `/assets/characters/rpg/${F.body}/${view}.webp`;
const img = (n) => mapImg(`${ROOT}/${n}.webp`);

// 도트로 찍은 고리 · 호 — 3px 네모를 늘어놓는다
function dots(ctx, x, y, r, { a0 = 0, a1 = TAU, gap = 9, s = PX, turn = 0 } = {}) {
  const n = Math.max(6, Math.round(r * Math.abs(a1 - a0) / gap));
  for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n + turn; ctx.fillRect(Math.round((x + Math.cos(a) * r) / PX) * PX, Math.round((y + Math.sin(a) * r * SQ) / PX) * PX, s, s); }
}
const oval = (ctx, x, y, r) => { ctx.beginPath(); ctx.ellipse(x, y, r, r * SQ, 0, 0, TAU); ctx.fill(); };

export function drawSoloFloor(ctx, M, me, time) {
  const im = img(M.solo);
  ctx.save(); ctx.imageSmoothingEnabled = false;
  if (im) ctx.drawImage(im, 0, 0, M.w, M.h);
  else { ctx.fillStyle = BASE[M.solo]; ctx.fillRect(0, 0, M.w, M.h); ctx.fillStyle = 'rgba(20,26,40,.5)'; M.blocks.forEach((b) => { if (b.k === 'pit') oval(ctx, b.x, b.y, b.r); }); }
  const S = me?.sa;
  if (S && S.md === 1) {                            // 거점 쟁탈전 — 지금 거점과 다음 거점 예고
    const Z = SOLO_MAPS[S.mp].zones, at = (i) => [SOLO.cx + Z[i][0], SOLO.cy + Z[i][1]], [x, y] = at(S.z), c = SIDE[S.zs || 0];
    ctx.fillStyle = c; ctx.globalAlpha = 0.16; oval(ctx, x, y, SOLO_ZONE.r); ctx.globalAlpha = 0.95;
    dots(ctx, x, y, SOLO_ZONE.r, { s: 6, gap: 15, turn: time * 0.12 }); dots(ctx, x, y, SOLO_ZONE.r - 12, { gap: 12 });
    if (S.zw && Z[S.z + 1]) { const [nx, ny] = at(S.z + 1); ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(time * 5)); ctx.fillStyle = '#f0e6cc'; dots(ctx, nx, ny, SOLO_ZONE.r, { s: 6, gap: 20 }); }
  }
  if (S && S.md === 2) {                            // 사냥 경쟁전 — 교전 구역. 이 안에서만 서로 피해를 준다
    const on = me.map === M.id && Math.hypot(me.x - SOLO.cx, (me.y - SOLO.cy) / SQ) <= SOLO_HUNT.ring, c = on ? '#cf8571' : '#8f7a63';
    ctx.fillStyle = c; ctx.globalAlpha = on ? 0.13 : 0.07; oval(ctx, SOLO.cx, SOLO.cy, SOLO_HUNT.ring); ctx.globalAlpha = 0.9;
    dots(ctx, SOLO.cx, SOLO.cy, SOLO_HUNT.ring, { s: 6, gap: 22, turn: time * 0.05 }); label(ctx, on ? '교전 구역 — 서로 피해를 줍니다' : '교전 구역', SOLO.cx, SOLO.cy - SOLO_HUNT.ring * SQ - 10, on ? '#f0c2b2' : '#e0d2b8', 13);
  }
  if (S?.md === 1) { const [x, y] = SOLO_MAPS[S.mp].zones[S.z]; label(ctx, ['빈 거점', '내 거점', '상대 거점', '겨루는 중'][S.zs || 0], SOLO.cx + x, SOLO.cy + y + SOLO_ZONE.r * SQ + 20, SIDE[S.zs || 0], 14); }
  const G = S?.g;
  if (G?.st) { ctx.globalAlpha = 0.6; ctx.fillStyle = '#d3b57c'; dots(ctx, G.st.x, G.st.y, SOLO_GUARD.stone.lure, { s: 3, gap: 24, turn: -time * 0.1 }); ctx.globalAlpha = 0.1; oval(ctx, G.st.x, G.st.y, 70); ctx.globalAlpha = 1; }
  if (G && pv) {                                    // 공명석 놓을 자리 미리 보기 — 놓을 수 있는 거리 · 끌어들이는 범위
    const c = pv.why ? '#c9705e' : '#e6cf98'; ctx.fillStyle = '#efe4c8'; ctx.globalAlpha = 0.5; dots(ctx, me.x, me.y, SOLO_GUARD.stone.reach, { gap: 20 });
    ctx.fillStyle = c; ctx.globalAlpha = 0.08; oval(ctx, pv.x, pv.y, SOLO_GUARD.stone.lure); ctx.globalAlpha = 0.9; dots(ctx, pv.x, pv.y, SOLO_GUARD.stone.lure, { s: 6, gap: 24 }); dots(ctx, pv.x, pv.y, 22, { s: 6, gap: 10 }); label(ctx, pv.why || '공명석', pv.x, pv.y - 26, c, 14);
  }
  ctx.restore();
}
let pv = null;                                      // 화면(RpgView)이 넣는 미리 보기 {x, y, why}
export const setStonePreview = (v) => { pv = v; };
function label(ctx, text, x, y, c, size = 13) { ctx.save(); ctx.globalAlpha = 1; ctx.font = `${size}px 'Do Hyeon', sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(28,22,24,.85)'; ctx.fillStyle = c; ctx.strokeText(text, x, y); ctx.fillText(text, x, y); ctx.restore(); }

/* ── 이펙트 시트 — 이름마다 [시트, 크기 배수, 놓는 법]. s 겨눈 쪽으로 돌린다 · c 한가운데 · g 발밑(기준점) ── */
const DIR = { sk: 'skill-px', vw: 'void-weapon', xg: 'xmas-weapon' };
const PXS = { rose: ['sk', 'sh_cut2', 1.5, 's'], rose2: ['sk', 'sh_cut2', 1.5, 's', 1], lav: ['sk', 'sh_cut1', 1.5, 's'], lav2: ['sk', 'sh_cut1', 1.6, 's', 1], ice: ['xg', 'xg_cut', 1.5, 's'], heavy: ['xg', 'xg_cleave', 1.6, 's'], smash: ['sk', 'smash', 1.9, 'g'],
  rush: ['sk', 'pierce', 2, 's'], dash: ['sk', 'spark_ice', 1.8, 's'], spin: ['sk', 'spin', 2.3, 'g'], quake: ['sk', 'cleave', 2.2, 'g'], judge: ['xg', 'xg_stars', 2.3, 'g'], pull: ['vw', 'vw_crush', 1.9, 'c'], shade: ['vw', 'vw_cut', 2, 'c'], void: ['vw', 'vw_burst', 2.3, 'c'],
  burst: ['sk', 'boom_flame', 2.2, 'c'], fall: ['sk', 'boom_bolt', 2.1, 'c'], nova: ['sk', 'boom_gravity', 2.3, 'c'], boom: ['sk', 'boom_gravity', 2.2, 'c'], mist: ['vw', 'vw_set', 2.2, 'g'], ward: ['sk', 'circle', 2, 'g'], claim: ['sk', 'circle', 1.1, 'g'], block: ['sk', 'spark_ice', 1.8, 'c'] };
const SHOT = { orb: ['sk', 'orb_gravity', 13], bolt: ['sk', 'orb_flame', 13], wave: ['sk', 'orb_frost', 15], knife: ['sk', 'arrow', 9] };
const SHEETS = { sk: SKILL_PX_SHEETS, vw: VOID_PX_SHEETS, xg: XMAS_PX_SHEETS };
// 시트 한 칸을 그린다 — k 배율 · u 지난 몫(0~1). 못 불러왔으면 거짓
function cell(ctx, set, name, u, k, ax, ay, rot = 0, flip = 1) {
  const A = SHEETS[set][name], im = A && mapImg(`/assets/game/rpg/effects/${DIR[set]}/${name}.webp`); if (!im) return false;
  const i = Math.min(A.n - 1, Math.floor(u * A.n)); ctx.save(); ctx.rotate(rot); ctx.scale(1, flip); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(im, (i % A.cols) * A.w, Math.floor(i / A.cols) * A.h, A.w, A.h, -ax * k, -ay * k, A.w * k, A.h * k); ctx.restore(); return true;
}
function drawPx(ctx, f) {
  const P = PXS[f.s], u = 1 - f.t / f.life; if (!P) return false; const [set, name, mul, how, back] = P, A = SHEETS[set][name], k = f.r * mul / A.w;
  ctx.save(); ctx.globalAlpha = Math.min(1, f.t / f.life * 3); let ok;
  if (how === 's') { ctx.translate(f.x, f.y - 24); ok = cell(ctx, set, name, u, k, A.w / 2, A.h / 2, Math.atan2((f.ay || 0) * SQ, f.ax || 1), ((f.ax || 1) < 0 ? -1 : 1) * (back ? -1 : 1)); }
  else if (how === 'c') { ctx.translate(f.x, f.y - 8); ok = cell(ctx, set, name, u, k, A.w / 2, A.h / 2); }
  else { ctx.translate(f.x, f.y + 4); ok = cell(ctx, set, name, u, k, A.cx ?? A.px, A.cy ?? A.py); }
  ctx.globalAlpha = 1 - u; ctx.fillStyle = f.c || '#e6dcc8'; if (how !== 's') dots(ctx, f.x, f.y, f.r * (0.7 + 0.35 * u), { s: 6, gap: 14 }); ctx.restore(); return ok;
}
const propsOf = {};
export const soloProps = (M) => (propsOf[M.solo] ||= soloBlocks(SOLO_MAPS.find((m) => m.id === M.solo)).filter((b) => b.k !== 'pit').map((b, i) => (b.k === 'wall' && i % 2 ? { ...b, k: 'wall2' } : b)));
export function drawSoloProp(ctx, M, p, g) {
  const im = img('props'), [i, h, w] = PROP[p.k];
  ctx.save();
  const behind = (q) => q && q.map === M.id && !q.dead && q.y < p.y && q.y > p.y - h && Math.abs(q.x - p.x) < w + 8;
  if (g.heroes.some(behind) || g.mobs.some((m) => m.sa && behind(m))) ctx.globalAlpha = 0.5;   // 뒤에 선 사람이 비쳐 보인다
  ctx.fillStyle = 'rgba(20,16,22,0.3)'; ctx.beginPath(); ctx.ellipse(p.x + 4, p.y + 3, p.r * 1.15, p.r * 0.7, 0, 0, TAU); ctx.fill();
  if (im) { ctx.imageSmoothingEnabled = false; ctx.drawImage(im, i * CELL.w, 0, CELL.w, CELL.h, Math.round(p.x) - CELL.x * PX, Math.round(p.y + p.r * 0.35) - CELL.y * PX, CELL.w * PX, CELL.h * PX); }
  else { ctx.fillStyle = '#6b6660'; ctx.fillRect(p.x - p.r, p.y - h * 0.7, p.r * 2, h * 0.7); }
  ctx.restore();
}

function bar(ctx, x, y, w, k, c) { ctx.fillStyle = 'rgba(28,22,24,.85)'; ctx.fillRect(x - w / 2 - 2, y - 2, w + 4, 10); ctx.fillStyle = '#4b3f42'; ctx.fillRect(x - w / 2, y, w, 6); ctx.fillStyle = c; ctx.fillRect(x - w / 2, y, Math.round(w * Math.max(0, Math.min(1, k))), 6); }

// 수호병 · 공명석(수호전) — h.sa.g 의 값으로 그린다. body 는 게임의 해골 그림 함수(rpgArt.js)
export function drawSoloAlly(ctx, a, time, body) {
  const x = a.x, y = a.y; ctx.save(); ctx.fillStyle = 'rgba(20,16,22,0.34)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 26, 13, 0, 0, TAU); ctx.fill();
  if (!(a.hp > 0)) { ctx.fillStyle = '#b9b09a'; [[-14, -4, 14], [2, -8, 12], [-4, -1, 18]].forEach(([dx, dy, w]) => ctx.fillRect(x + dx, y + dy, w, 4)); ctx.restore(); return label(ctx, '전사', x, y - 18, '#d9a695', 13); }
  ctx.fillStyle = '#b9a87e'; ctx.globalAlpha = 0.85; dots(ctx, x, y + 1, 28, { gap: 9 }); ctx.globalAlpha = 1;
  ctx.save(); ctx.translate(x, y + Math.sin(time * 2 + a.i) * 1.2); ctx.scale((a.ax === -1 ? -1 : 1) * 1.35, 1.35); body(ctx, 0, false, false, false, 0);
  ctx.fillStyle = '#6a7f8f'; ctx.beginPath(); ctx.moveTo(-15, -33); ctx.lineTo(-4, -33); ctx.lineTo(-4, -20); ctx.lineTo(-9.5, -14); ctx.lineTo(-15, -20); ctx.fill(); ctx.fillStyle = '#d8c48e'; ctx.fillRect(-10.5, -31, 2, 13); ctx.fillRect(-13, -27, 7, 2); ctx.restore();   // 방패
  if (a.w) { ctx.strokeStyle = '#b7dccb'; ctx.fillStyle = 'rgba(183,220,203,.16)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y - 30, 32, 42, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#dff2e8'; dots(ctx, x, y - 30, 34, { gap: 26, s: 6, turn: time }); }
  ctx.restore(); bar(ctx, x, y - 84, 60, a.hp / SOLO_GUARD.hp, a.hp > 50 ? '#a9c49d' : a.hp > 25 ? '#dfc27c' : '#d68a76'); label(ctx, a.w ? '결계' : '수호병', x, y - 90, a.w ? '#cdeedd' : '#e8dfc8', 13);
}
export function drawSoloStone(ctx, M, s, time, g) { drawSoloProp(ctx, M, { k: 'stone', x: s.x, y: s.y + Math.sin(time * 5) * 1.5, r: 18 }, g); bar(ctx, s.x, s.y - 92, 54, s.hp / SOLO_GUARD.stone.hp, '#e6cf98'); label(ctx, `공명석 ${Math.max(0, s.t).toFixed(1)}`, s.x, s.y - 98, '#f0dfb2', 13); }
// 군단 — 게임에 있는 사냥터 · 던전 그림을 다시 쓴다. [그림, 칸, 키, 발밑 비율]
const ARMY = { 4: [0, 74], 5: [1, 78], 7: [2, 146] };
function drawArmy(ctx, m, time, bits) {
  const x = m.x + (m.flash > 0 ? Math.sin(time * 90) * 2 : 0), y = m.y, K = armyOf(m), B = ARMY[m.sa], ph = Math.sin(time * 9 + m.id), up = m.moving ? Math.abs(ph) * 3 : 0;
  ctx.fillStyle = 'rgba(20,16,22,0.36)'; ctx.beginPath(); ctx.ellipse(x, y + 2, K.rad * 1.3, K.rad * 0.62, 0, 0, TAU); ctx.fill();
  const im = B ? mapImg('/assets/game/rpg/high/origin_command-mobs.webp') : mapImg(`/assets/game/rpg/boss/argas-${m.moving ? `walk${Math.floor(time * 6) % 4}` : 'idle'}.webp`), H = B ? B[1] : 104;
  ctx.save(); ctx.translate(x, y - up); ctx.scale(m.ax < 0 ? -1 : 1, 1); if (bits & 8) ctx.rotate(-0.07); else if (m.moving) ctx.rotate(ph * 0.03); if (m.flash > 0) ctx.filter = 'brightness(1.5)'; ctx.imageSmoothingEnabled = true;
  if (!im) { ctx.fillStyle = '#5d4b52'; ctx.fillRect(-K.rad, -H * 0.8, K.rad * 2, H * 0.8); }
  else if (B) { const C = im.naturalHeight, h = H * 1.12; ctx.drawImage(im, B[0] * C, 0, C, C, -h / 2, -h * 0.95, h, h); } else { const w = im.naturalWidth * H / im.naturalHeight; ctx.drawImage(im, -w / 2, -H + 2, w, H); }
  ctx.filter = 'none'; ctx.restore();
  const big = m.sa >= 6; if (big || m.hp < m.max) bar(ctx, x, y - H - 6, m.sa === 7 ? 110 : big ? 66 : 38, m.hp / m.max, '#d69a86');
  if (big) label(ctx, bits & 4 ? '빈틈' : K.name, x, y - H - 12, bits & 4 ? '#f3e3a6' : '#f0d6c8', m.sa === 7 ? 16 : 13);
}
export function drawSoloMob(ctx, m, time) {
  const x = Math.round(m.x + (m.flash > 0 ? Math.sin(time * 90) * 2 : 0)), y = Math.round(m.y), bits = soloBits(m);   // 맞는 동안 몸이 떨린다
  if (m.sa > 3) { ctx.save(); drawArmy(ctx, m, time, bits); return ctx.restore(); }
  ctx.save(); ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(20,16,22,0.34)'; ctx.beginPath(); ctx.ellipse(x, y + 2, m.sa === 1 ? 24 : 26, m.sa === 1 ? 13 : 15, 0, 0, TAU); ctx.fill();
  if (m.sa > 1) {                                   // 사냥 대상
    const im = img('mobs'), el = m.sa === 3, f = m.moving && Math.sin(time * 8 + m.id) > 0 ? 1 : 0, k = PX;
    ctx.translate(x, y); if (m.ax < 0) ctx.scale(-1, 1);
    if (im) ctx.drawImage(im, ((el ? 2 : 0) + f) * 32, 0, 32, 32, -16 * k, -29 * k, 32 * k, 32 * k); else { ctx.fillStyle = el ? '#8c6a8f' : '#739676'; ctx.fillRect(-20, -34, 40, 34); }
    if (m.flash > 0) { ctx.globalAlpha = 0.5; ctx.fillStyle = '#fff'; ctx.fillRect(-15, -30, 30, 6); }
    ctx.restore(); return bar(ctx, x, y - (el ? 92 : 68), el ? 64 : 44, m.hp / m.max, el ? '#c9a5c6' : '#a9c49d');
  }
  const F = SOLO_FOES[m.ty0 || 0], fc = m.fc || 0, im = mapImg(soloFoeArt(F, ['turn', 'side', 'back'][fc])), wind = bits & 8;
  ctx.fillStyle = F.color; ctx.globalAlpha = 0.75; dots(ctx, x, y + 1, 27, { gap: 10 }); ctx.globalAlpha = 1;
  ctx.save(); ctx.translate(x, y - (bits & 64 ? 64 : m.moving ? Math.abs(Math.sin(time * 11)) * 3 : 0)); if (fc === 1 && m.ax > 0) ctx.scale(-1, 1);   // 옆모습 그림은 왼쪽을 본다
  if (wind) ctx.rotate(0.1); else if (m.moving) ctx.rotate(Math.sin(time * 11) * 0.04);   // 예고 동안 몸을 젖힌다
  if (bits & 1) ctx.globalAlpha = 0.6 + 0.3 * Math.sin(time * 14); if (bits & 16) ctx.globalAlpha = 0.4;
  if (im) { const b = m.flash > 0, w = im.naturalWidth * BODY, h = im.naturalHeight * BODY; ctx.imageSmoothingEnabled = true; if (b) ctx.filter = 'brightness(1.5)'; ctx.drawImage(im, -w / 2, -h + 2, w, h); if (b) ctx.filter = 'none'; }
  else { ctx.fillStyle = F.color; ctx.fillRect(-14, -52, 28, 52); }
  ctx.restore();
  if (bits & 2) { ctx.fillStyle = '#cfe0d2'; ctx.globalAlpha = 0.7; const a = fc === 1 ? (m.ax > 0 ? 0 : Math.PI) : fc === 2 ? -Math.PI / 2 : Math.PI / 2; dots(ctx, x, y - 18, 40, { a0: a - 1.1, a1: a + 1.1, s: 6, gap: 8 }); ctx.globalAlpha = 1; }
  if (bits & 32) { ctx.strokeStyle = '#cfc4ee'; ctx.fillStyle = 'rgba(190,178,232,.18)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y - 32, 36, 46, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e8e1ff'; dots(ctx, x, y - 32, 38, { gap: 24, s: 6, turn: -time * 1.4 }); }
  if (bits & 4) { ctx.fillStyle = '#e9dca8'; for (let i = 0; i < 3; i++) { const a = time * 4 + i * 2.1; ctx.fillRect(Math.round(x + Math.cos(a) * 18) - 3, Math.round(y - 74 + Math.sin(a) * 5), 6, 6); } }
  bar(ctx, x, y - 88, 76, m.hp / m.max, '#d69a86');
  const tag = bits & 1 ? '보호' : bits & 2 ? '막기' : bits & 32 ? '방벽' : bits & 4 ? '빈틈' : F.who;
  ctx.font = "13px 'Do Hyeon', sans-serif"; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(28,22,24,.85)'; ctx.fillStyle = bits & 4 ? '#f3e3a6' : '#f0e6d8';
  ctx.strokeText(tag, x, y - 95); ctx.fillText(tag, x, y - 95);
  ctx.restore();
}

/* ── 연출 — 예고는 땅에(몸보다 먼저), 나머지는 몸 위에 ── */
// 위험 표시 — 색 · 굵은 테두리 · 빗금 · 글자를 함께 쓴다(색만으로 알리지 않는다). soft 약한 공격은 옅게, big 큰 공격은 글자까지
function hatch(ctx, r, k) { ctx.strokeStyle = '#f0cdb9'; ctx.lineWidth = 2; ctx.globalAlpha = 0.28; ctx.beginPath(); for (let i = -r * 2; i < r * 2; i += 22) { const o = i + (k * 44) % 22; ctx.moveTo(o, -r); ctx.lineTo(o + r * 2, r); } ctx.stroke(); }
export function drawSoloWarn(ctx, f) {
  const k = 1 - f.t / f.life, q = f.soft ? 0.5 : 1, hot = k > 0.72 && !f.soft ? '#e08a6a' : '#c9705e';
  ctx.save(); ctx.fillStyle = hot;
  if (f.shape === 'ring') {
    ctx.globalAlpha = 0.16; oval(ctx, f.x, f.y, f.r); ctx.globalAlpha = 0.26; oval(ctx, f.x, f.y, f.r * (f.pull ? 1 - k : k));
    ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1, SQ); ctx.beginPath(); ctx.arc(0, 0, f.r, 0, TAU); ctx.clip(); hatch(ctx, f.r, k); ctx.restore();
    ctx.globalAlpha = 0.95; dots(ctx, f.x, f.y, f.r, { gap: f.big ? 9 : 12, s: f.big ? 9 : 6 });
  } else if (f.shape === 'arc') {
    const a = Math.atan2(f.ay, f.ax), h = f.h || 1.25; ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1, SQ);
    for (const [r, o] of [[f.r, 0.15], [f.r * k, 0.24]]) { ctx.globalAlpha = o * q; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, a - h, a + h); ctx.fill(); }
    if (f.big) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, f.r, a - h, a + h); ctx.clip(); hatch(ctx, f.r, k); }
    ctx.restore(); ctx.globalAlpha = 0.9 * q; dots(ctx, f.x, f.y, f.r, { a0: a - h, a1: a + h, gap: 11, s: 6 });
  } else {
    const a = Math.atan2(f.ay, f.ax), w = f.half; ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1, SQ); ctx.rotate(a);
    ctx.globalAlpha = 0.15 * q; ctx.fillRect(0, -w, f.r, w * 2); ctx.globalAlpha = 0.26 * q; ctx.fillRect(0, -w, f.r * k, w * 2);
    ctx.globalAlpha = 0.9 * q; for (let i = 0; i < f.r; i += 14) { ctx.fillRect(i, -w - 3, 6, 6); ctx.fillRect(i, w - 3, 6, 6); }
    if (!f.soft) { ctx.globalAlpha = 0.6; for (let i = 20; i < f.r - 12; i += 46) { ctx.beginPath(); ctx.moveTo(i, -w * 0.5); ctx.lineTo(i + 14, 0); ctx.lineTo(i, w * 0.5); ctx.lineTo(i + 6, 0); ctx.fill(); } }   // 나아가는 쪽 화살촉
    ctx.restore();
  }
  ctx.restore(); if (f.big || f.pull) label(ctx, f.pull ? '끌어당김' : f.big > 1 ? '위험!' : '위험', f.shape === 'ring' ? f.x : f.x + f.ax * 70, f.shape === 'ring' ? f.y + 5 : f.y + f.ay * 54, '#f7ddc9', f.big > 1 ? 20 : 15);
}
export function drawSoloFx(ctx, f) {
  const k = 1 - f.t / f.life, q = (v) => Math.round(v / PX) * PX;
  if (f.kind === 'sk_solo_px') return void drawPx(ctx, f);
  ctx.save(); ctx.fillStyle = f.c || '#e6dcc8';
  if (f.kind === 'sk_solo_zone') {                  // 남는 불길 — 테두리 · 일렁이는 네모 · 글자
    ctx.fillStyle = '#c4674e'; ctx.globalAlpha = 0.2 * Math.min(1, f.t * 2); oval(ctx, f.x, f.y, f.r); ctx.globalAlpha = 0.9 * Math.min(1, f.t * 2); dots(ctx, f.x, f.y, f.r, { s: 6, gap: 15, turn: k * 2 });
    for (let i = 0; i < 26; i++) { const a = i * 2.4, d = f.r * 0.9 * Math.sqrt((i + 0.5) / 26), b = (k * f.life * 1.6 + i * 0.37) % 1, s = (3 - Math.floor(b * 3)) * PX; ctx.globalAlpha = (1 - b) * 0.85; ctx.fillStyle = i % 3 ? '#e09a66' : '#f2d08c'; ctx.fillRect(q(f.x + Math.cos(a) * d), q(f.y + Math.sin(a) * d * SQ - b * 30), s, s); }
    ctx.restore(); return label(ctx, '불길', f.x, f.y + f.r * SQ + 16, '#f2c3a2', 13);
  }
  if (f.kind === 'sk_solo_trail') {                 // 돌진이 지나간 자리 — 끌린 줄과 잔상
    const u = Math.min(1, k * 2.2); ctx.translate(f.x, f.y - 18); ctx.rotate(Math.atan2(f.ay * SQ, f.ax)); const L = f.r * Math.hypot(f.ax, f.ay * SQ);
    for (let i = 0; i < 9; i++) { const y = (i - 4) / 4 * f.half * 0.8, a = L * Math.max(0, k * 1.3 - 0.3 + (i % 3) * 0.05), b = L * u; if (b <= a) continue; ctx.globalAlpha = (1 - k) * (i % 2 ? 0.5 : 0.85); ctx.fillStyle = i % 4 === 0 ? '#f6ecd9' : f.c; ctx.fillRect(a, y, b - a, i % 2 ? 3 : 6); }
    return ctx.restore();
  }
  if (f.kind === 'sk_solo_call') {                  // 궁극기 · 소집 준비 — 좁아지는 고리와 솟는 빛, 머리 위 이름
    for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.9 - i * 0.25; dots(ctx, f.x, f.y, f.r * (1.9 - k * 1.1) + i * 14, { s: 6, gap: 13, turn: k * (i % 2 ? -3 : 3) }); }
    for (let i = 0; i < 18; i++) { const a = i * 2.4, b = (k * 2 + i * 0.17) % 1; ctx.globalAlpha = 1 - b; ctx.fillRect(q(f.x + Math.cos(a) * f.r * 0.8), q(f.y + Math.sin(a) * f.r * 0.8 * SQ - b * 90), 6, 9); }
    ctx.restore(); return label(ctx, `${f.text}!`, f.x, f.y - 120, '#f7e0b4', 22);
  }
  if (f.kind === 'sk_solo_arc') {
    const a = Math.atan2(f.ay, f.ax), h = f.full ? Math.PI : 1.2, a0 = a - h, a1 = a0 + h * 2 * Math.min(1, k * 1.7); ctx.globalAlpha = 1 - k * 0.8;
    dots(ctx, f.x, f.y, f.r * 0.92, { a0, a1, s: 9, gap: 8 }); ctx.fillStyle = '#f4ecdc'; dots(ctx, f.x, f.y, f.r * 0.78, { a0: a0 + (a1 - a0) * 0.3, a1, s: 6, gap: 8 });
  } else if (f.kind === 'sk_solo_shot') {
    const x = f.x + (f.x1 - f.x) * k, y = f.y + (f.y1 - f.y) * k, P = SHOT[f.s];
    if (P) { const A = SHEETS[P[0]][P[1]]; ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = '#1c1618'; ctx.beginPath(); ctx.ellipse(x, y + 26, f.rad, f.rad * 0.5, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; ctx.translate(x, y); const ok = cell(ctx, P[0], P[1], (k * f.life * 2.4) % 1, f.rad / P[2], A.px, A.py, Math.atan2(f.y1 - f.y, f.x1 - f.x)); ctx.restore(); if (ok) return ctx.restore(); }
    const L = Math.hypot(f.x1 - f.x, f.y1 - f.y) || 1, ux = (f.x1 - f.x) / L, uy = (f.y1 - f.y) / L;
    ctx.globalAlpha = 0.3; ctx.fillStyle = '#1c1618'; ctx.fillRect(q(x) - 9, q(y) + 24, 18, 6); ctx.fillStyle = f.c;
    for (let i = 4; i > 0; i--) { ctx.globalAlpha = 0.7 - i * 0.13; const s = 15 - i * 3; ctx.fillRect(q(x - ux * i * 13 - s / 2), q(y - uy * i * 13 - s / 2), s, s); }
    ctx.globalAlpha = 1; ctx.fillRect(q(x) - 12, q(y) - 6, 24, 12); ctx.fillRect(q(x) - 6, q(y) - 12, 12, 24); ctx.fillRect(q(x) - 9, q(y) - 9, 18, 18); ctx.fillStyle = '#f4ecdc'; ctx.fillRect(q(x) - 6, q(y) - 6, 9, 9);
  } else if (f.kind === 'sk_solo_dust') {
    ctx.fillStyle = '#e6dcc8'; for (let i = 0; i < 7; i++) { const s = (i % 3 + 2) * PX * (1 - k); ctx.globalAlpha = 0.6 * (1 - k); ctx.fillRect(q(f.x - f.ax * (i * 9 + k * 20) + (i % 2 ? 9 : -9)), q(f.y - f.ay * (i * 9 + k * 20) * SQ - k * 18), s, s); }
  } else {                                          // 터짐 — 네모 조각이 퍼진다
    const n = f.kind === 'sk_solo_boom' ? 26 : 12, r = f.r * (0.35 + 0.75 * k); ctx.globalAlpha = 1 - k;
    if (f.kind === 'sk_solo_boom') { ctx.globalAlpha = 0.4 * (1 - k); oval(ctx, f.x, f.y, f.r); ctx.globalAlpha = 1 - k; }
    for (let i = 0; i < n; i++) { const a = i / n * TAU + (i % 3) * 0.2, d = r * (0.6 + (i * 7 % 5) / 10), s = (3 - Math.floor(k * 2)) * PX; ctx.fillStyle = i % 3 ? f.c : '#f4ecdc'; ctx.fillRect(q(f.x + Math.cos(a) * d), q(f.y + Math.sin(a) * d * SQ - (i % 4) * 6 * k), s, s); }
  }
  ctx.restore();
}
