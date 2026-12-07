/* ── Leviathan 007 획득 루트 「가라앉은 항구」 그림(12월 5일) ─────────────
   바닥은 Codex 로 뽑은 story/ground/levi_*.webp(storyArt.js drawStoryBackdrop). 건축물 · 장치는 바닥과 따로 뽑은 낱장 시트
   rpg/levi-quest/{harbor, sluice, lab, misc}.webp(3열 × 2줄, 칸 512, 발은 칸 아래 0.94)라 열림 · 닫힘 · 수위가 바뀐다.
   숲 나무는 별이슬숲 낱장(story/places/prop-dew-*.webp), 상어 · 고래 · 레비아탄 머리는 직업 시트(LEVIATHAN_ART)를 그대로 쓴다.
   못 불러오면 코드 도형으로 대신한다. 판정과 상관없다 — 내 화면(me)의 진행만 그린다(다른 사람 진행은 보이지 않는다). */
import { textUp } from "./bodyScale.js";
import { LQ_SPOTS, LQ_LEVIATHAN, LQ_TREES, LQ_FOREST, LQ_TANKS, LQ_LEVERS, LQ_PASSAGE, LQ_CONT, LQ_ESCAPE as ES, LQ_SCENE, LQ_BENCH, LQ_ROWEN_MAP, LQ_SLUICE, lqSpotMap } from './leviQuestData.js';
import { lqSpotShown, lqView, lqHas, lqOn, raftUp } from './leviQuest.js';
import { LEVIATHAN_ART } from './leviathanPxData.js';
import { WILD_FADE } from './wildsData.js';

const SQ = 0.78;
const CHART_W = 380;   // 낡은 항만 도면 너비 — 옆 마을 지도 받침대(그림 안 약 380)와 비슷하게
const C = { line: 'rgba(168,219,230,.6)', ink: 'rgba(14,26,32,.86)', text: '#e4f1f2', warn: '#f0c98a', red: '#ff8a8a', water: '#3f8a98' };
const SHEET = { harbor: 'levi-quest/harbor', sluice: 'levi-quest/sluice', lab: 'levi-quest/lab', misc: 'levi-quest/misc' };
const imgs = new Map();
function img(path) {
  if (typeof Image === 'undefined') return null;
  if (!imgs.has(path)) { const im = new Image(); imgs.set(path, im); im.onerror = () => imgs.set(path, null); im.src = `/assets/game/rpg/${path}.webp`; }
  const im = imgs.get(path);
  return im && im.complete && im.naturalWidth ? im : null;
}
// 시트 한 칸을 발(x, y) 기준으로 — w 는 그릴 너비
function cell(ctx, sheet, i, x, y, w, a = 1) {
  const im = img(SHEET[sheet]); if (!im) return false;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.drawImage(im, (i % 3) * 512, Math.floor(i / 3) * 512, 512, 512, x - w / 2, y - w * 0.94, w, w);
  ctx.restore();
  return true;
}
// 레비아탄 직업 시트 한 칸 — 기준점(cx, cy)을 (x, y)에, k 배
// 관측창 너머로 지나가는 레비아탄 머리 — 스킬의 파란 해룡과 같은 종(12월 5일 사용자, Codex 그림 두 칸: 옆얼굴 · 멀어지는 뒷모습)
const WIN_HEAD = { w: 640, h: 427, cx: 563, cy: 226, k: 1.3 };   // 예전 머리 그림(320 칸 × 2.6)과 같은 화면 크기 · 기준점
function windowHead(ctx, i, x, y, a) {
  const im = img('levi-quest/window-head'), A = WIN_HEAD;
  if (!im) return lvCell(ctx, 'leviathan-head', i ? 5 : 0, x, y, 2.6, a);
  ctx.save(); ctx.globalAlpha *= a;
  ctx.drawImage(im, i * A.w, 0, A.w, A.h, x - A.cx * A.k, y - A.cy * A.k, A.w * A.k, A.h * A.k);
  ctx.restore();
}
function lvCell(ctx, name, i, x, y, k, a = 1, flip = false) {
  const A = LEVIATHAN_ART[name], im = img(`effects/hidden-jobs/leviathan/${name}`); if (!A || !im) return false;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(im, (i % A.cols) * A.w, Math.floor(i / A.cols) * A.h, A.w, A.h, -A.cx * k, -A.cy * k, A.w * k, A.h * k);
  ctx.restore();
  return true;
}
function label(ctx, text, x, y, color = C.text) {
  ctx.save(); textUp(ctx, x, y); ctx.font = "14px 'Do Hyeon', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 18;
  ctx.fillStyle = C.ink; ctx.fillRect(x - w / 2, y - 11, w, 22);
  ctx.strokeStyle = 'rgba(168,219,230,.45)'; ctx.lineWidth = 1; ctx.strokeRect(x - w / 2 + .5, y - 10.5, w - 1, 21);
  ctx.fillStyle = color; ctx.fillText(text, x, y); ctx.restore();
}
const disc = (ctx, x, y, r, color, a) => { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, r, r * SQ, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); };
// 부드러운 빛 웅덩이(땅) — 아직 안 본 곳 · 안전지대
function glow(ctx, x, y, r, rgb, a) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, SQ * 0.7);
  const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
function fresh(ctx, x, y, time) {
  const k = 0.5 + Math.sin(time * 2.2 + x * 0.01) * 0.5;
  glow(ctx, x, y, 70, '170,226,236', 0.28 + 0.16 * k);
  disc(ctx, x, y - 40 - k * 10, 3, '#e6fbff', 0.35 + 0.35 * k);
}
function block(ctx, x, y, w, h, c) { ctx.save(); ctx.fillStyle = c; ctx.strokeStyle = 'rgba(20,30,36,.7)'; ctx.lineWidth = 2; ctx.fillRect(x - w / 2, y - h, w, h); ctx.strokeRect(x - w / 2, y - h, w, h); ctx.restore(); }

/* ── 조사 자리 — 사람과 앞뒤를 맞춘다(rpgArt 가 y 로 줄 세움) ── */
export function lqSpotsOn(me, mapId) {
  if (!me || !me.bag || !lqSpotMap(mapId) || !lqOn(me)) return [];
  return LQ_SPOTS.filter((s) => s.map === mapId && !s.npc && lqSpotShown(me, s));
}
const SEEN = { 'fr-anchor': 't_anchor', 'fr-pillar': 't_pillar', 'fr-sign': 't_sign', 'sl-memo': 's_memo', 'pt-tavern': 'p_tavern', 'pt-repair': 'p_repair', 'pt-house': 'p_house',
  'pt-office': 'p_office', 'pt-guard': 'p_guard', 'pt-wall': 'p_wall', 'ob-gauge': 'o_gauge', 'ob-approve': 'o_approve', 'ob-term': 'o_terminal', 'lb-chart': 'm_sign', 'ct-window': 'c_sight', 'vl-photo': 'x_photo' };
export function drawLqSpot(ctx, me, s, time, near) {
  const [x, y] = s.at, L = s.look;
  let top = 70;
  if (SEEN[s.id] && !lqHas(me, SEEN[s.id])) fresh(ctx, x, y, time);
  if (L === 'chart') { if (!cell(ctx, 'misc', 0, x, y, CHART_W)) block(ctx, x, y, 140, 170, '#b9a27a'); top = CHART_W * 0.9; }   // 12월 7일 사용자 「안 보여」 — 230 은 옆 마을 지도(받침대)보다 너무 작아 묻혔다. 크게 그리고 처음에는 이름도 늘 보인다
  else if (L === 'rowen') { drawRowen(ctx, x, y, time); top = 96; }
  else if (L === 'leviathan') { drawLeviathanNpc(ctx, x, y, time); top = LQ_LEVIATHAN.size * 0.92; }
  else if (L === 'photo') { if (!cell(ctx, 'misc', 5, x - 10, y - 46, 90)) block(ctx, x, y - 46, 50, 30, '#d8c9a8'); top = 110; }
  else if (L === 'anchor') { if (!cell(ctx, 'harbor', 0, x, y + 30, 280)) block(ctx, x, y, 200, 120, '#6f7470'); top = 230; }
  else if (L === 'pillars') top = 170;                                  // 기둥 셋은 몸으로 그린다(lqBodies)
  else if (L === 'sign') { if (!cell(ctx, 'harbor', 2, x, y + 20, 190)) block(ctx, x, y, 120, 50, '#7a5c3c'); top = 120; }
  else if (L === 'vine') top = 300;
  else if (L === 'memo') { if (!cell(ctx, 'sluice', 5, x, y, 170)) block(ctx, x, y, 110, 120, '#5c6a66'); top = 170; }
  else if (L === 'valve') { if (!cell(ctx, 'sluice', 4, x, y + 10, 120)) disc(ctx, x, y - 40, 34, '#b0473c', 1); top = 120; }
  else if (L === 'pump') { if (!cell(ctx, 'lab', 2, x, y + 20, 260)) block(ctx, x, y, 180, 160, '#6c7c84'); if (lqHas(me, 'r_pump')) lamp(ctx, x, y - 200, '#7ee0c2', time); top = 230; }
  else if (L === 'press') { if (!cell(ctx, 'lab', 3, x, y + 20, 260)) block(ctx, x, y, 180, 160, '#6c7c84'); if (lqHas(me, 'r_press')) lamp(ctx, x, y - 200, '#7ee0c2', time); top = 230; }
  else if (L === 'bulk') { if (!cell(ctx, 'lab', 0, x, y + 10, 230)) block(ctx, x, y, 160, 180, '#56636a'); top = 210; }
  else if (L === 'rubble') { if (!cell(ctx, 'misc', 1, x, y + 10, 270)) block(ctx, x, y, 200, 90, '#5d5850'); top = 200; }
  else if (s.act.k === 'talk' || s.act.k === 'steps' || s.act.k === 'cards' || s.act.k === 'sluice' || s.act.k === 'lock' || s.act.k === 'window') disc(ctx, x, y - 30, 5 + Math.sin(time * 3 + x) * 1.5, '#e6fbff', 0.55);
  if (near || (s.id === 'lb-chart' && !lqHas(me, 'm_sign'))) label(ctx, s.name, x, y - top - 8);
}
function lamp(ctx, x, y, c, time) { const a = 0.6 + Math.sin(time * 4) * 0.3; disc(ctx, x, y, 7, c, a); glow(ctx, x, y + 6, 26, '126,224,194', 0.25 * a); }
// 방파제 바다의 레비아탄(Codex 그림, 발밑 = 물에 닿는 자리). 천천히 숨 쉬듯 오르내린다
function drawLeviathanNpc(ctx, x, y, time) {
  const im = img('levi-quest/leviathan'), S = LQ_LEVIATHAN.size, yy = y + Math.sin(time * 0.9) * 6;
  glow(ctx, x, y - 6, S * 0.32, '150,220,236', 0.16 + Math.sin(time * 1.4) * 0.04);
  if (im) { const w = S * im.naturalWidth / im.naturalHeight; ctx.drawImage(im, x - w / 2, yy - S, w, S); return; }
  block(ctx, x, yy, 70, S * 0.7, '#2f4b5c'); disc(ctx, x - 20, yy - S * 0.62, 6, '#7ff0ff', 1);
}
function drawRowen(ctx, x, y, time) {
  const im = img('village/rowen');
  disc(ctx, x, y + 1, 18, 'rgba(25,32,20,.3)', 1);
  if (im) { const k = 86 / 512, yy = y + Math.sin(time * 2 + x) * 1.2; ctx.drawImage(im, x - 256 * k, yy - 496 * k, 86, 86); return; }
  block(ctx, x, y, 26, 44, '#5e6a74'); disc(ctx, x, y - 54, 12, '#d9b896', 1);
}

/* ── 몸 — 나무 · 기둥 · 덩굴벽 · 수조 · 레버 · 고정 장치 · 발판 · 수문 · 작업대(사람과 앞뒤를 맞춘다) ── */
export function lqBodies(me, mapId) {
  if (!me || !lqOn(me) || me.map !== mapId) return [];
  const o = [], B = (y, b) => o.push({ y, lqBody: { ...b, me } });
  if (mapId === LQ_ROWEN_MAP) B(LQ_BENCH[1] - 4, { k: 'bench', at: LQ_BENCH });
  if (mapId === 'levi_forest') {
    LQ_TREES.forEach(([art, x, y, s]) => B(y, { k: 'tree', art, x, y, s }));
    LQ_FOREST.pillars.forEach(([x, y]) => B(y, { k: 'pillar', x, y }));
    B(LQ_FOREST.wall[1], { k: 'vine', x: LQ_FOREST.wall[0], y: LQ_FOREST.wall[1] });
  }
  if (mapId === 'levi_sluice') {
    ['A', 'B', 'C'].forEach((n) => B(LQ_TANKS[n][1], { k: 'tank', n, x: LQ_TANKS[n][0], y: LQ_TANKS[n][1] }));
    LQ_LEVERS.forEach(([x, y], i) => B(y, { k: 'lever', i, x, y }));
  }
  if (mapId === 'levi_containment') B(LQ_CONT.lock[1], { k: 'lock', x: LQ_CONT.lock[0], y: LQ_CONT.lock[1] });
  if (mapId === 'levi_escape') {
    ES.rafts.forEach(([x, y], i) => B(y - 200, { k: 'raft', i, x, y }));   // 발판은 바닥처럼 — 올라선 사람보다 먼저 그린다
    B(ES.gate[1], { k: 'gate', x: ES.gate[0], y: ES.gate[1] });
  }
  return o;
}
const hiddenBehind = (me, x, y, s) => me.y < y - 4 && me.y > y - s * 0.9 && Math.abs(me.x - x) < s * 0.36;
export function drawLqBody(ctx, b, time) {
  const me = b.me, v = lqView(me);
  if (b.k === 'tree') {
    const fade = hiddenBehind(me, b.x, b.y, b.s), im = img(`story/places/prop-${b.art}`);
    disc(ctx, b.x, b.y, b.s * 0.12, 'rgba(14,24,12,.18)', 1);
    if (!im) return;
    ctx.save(); if (fade) ctx.globalAlpha = WILD_FADE.alpha;
    const h = b.s * im.naturalHeight / im.naturalWidth;
    ctx.drawImage(im, b.x - b.s / 2, b.y - h * 0.96, b.s, h); ctx.restore();
    return;
  }
  if (b.k === 'bench') { if (!cell(ctx, 'harbor', 5, b.at[0], b.at[1] + 16, 210)) block(ctx, b.at[0], b.at[1], 150, 60, '#7a5c3c'); return; }
  if (b.k === 'pillar') { if (!cell(ctx, 'harbor', 1, b.x, b.y + 20, 170)) block(ctx, b.x, b.y, 60, 150, '#868a84'); return; }
  if (b.k === 'vine') {
    const open = lqHas(me, 't_open');
    if (!cell(ctx, 'harbor', open ? 4 : 3, b.x, b.y + 40, 420)) { block(ctx, b.x, b.y, 360, 260, '#59644c'); if (open) block(ctx, b.x, b.y, 110, 170, '#1c1d1a'); }
    return;
  }
  if (b.k === 'tank') return void drawTank(ctx, me, v, b, time);
  if (b.k === 'lever') {
    const last = v && v.R && v.R[1] === 1 && v.R[3] === b.i && v.R[0] >= 0;   // 방금 당긴 레버는 내려간 모습
    const i = b.i === 3 ? 3 : last || lqHas(me, 's_done') ? 2 : 1;
    if (!cell(ctx, 'sluice', i, b.x, b.y + 12, 120)) block(ctx, b.x, b.y, 30, 90, b.i === 3 ? '#7a4a3a' : '#8a8f8a');
    label(ctx, `${LQ_SLUICE.levers[b.i].n}`, b.x, b.y + 22, b.i === 3 ? C.red : C.text);
    return;
  }
  if (b.k === 'lock') {
    const free = lqHas(me, 'r_release'), sc = v && v.sc && v.sc.k === 'release' ? v.sc.t : 9;
    const open = free && sc >= 0.8;
    if (!cell(ctx, 'lab', open ? 5 : 4, b.x, b.y + 30, 380)) block(ctx, b.x, b.y, 260, 240, open ? '#4c5a60' : '#6c7c84');
    const L = v && v.pz && v.pz.lk;
    if (!free && L) { [0, 1].forEach((i) => disc(ctx, b.x + (i ? 70 : -70), b.y - 150, 9, L.p[i] ? '#7ee0c2' : '#f0c98a', 0.9)); if (L.hold >= 0) holdArc(ctx, b.x, b.y - 300, L.hold / 1.5); }
    return;
  }
  if (b.k === 'raft') {
    const tr = v && v.tr, t = tr ? tr.t : time, up = raftUp(t, b.i), ph = ((t - b.i * ES.gap) % ES.cycle + ES.cycle) % ES.cycle;
    const lift = up ? Math.min(1, ph / 0.35, (ES.up - ph) / 0.35) : 0;
    if (!up && ph > ES.cycle - 1.2) glow(ctx, b.x, b.y, 130, '10,30,40', 0.5 * (1 - (ES.cycle - ph) / 1.2));   // 떠오르기 전 그림자
    if (lift > 0) lvCell(ctx, 'whale-parts', 4 + (Math.floor(time * 6) % 4), b.x, b.y + 60 - lift * 26, 1.2, lift);
    if (!cell(ctx, 'misc', 2, b.x, b.y + 117 - lift * 34, 300, up ? 1 : 0.45)) block(ctx, b.x, b.y - lift * 34, 180, 30, '#7a5c3c');   // 발판 그림 가운데가 판정 원 가운데에 오게
    if (up) glow(ctx, b.x, b.y + 6, 150, '200,240,255', 0.18 * lift);
    return;
  }
  if (b.k === 'gate') {
    const done = lqHas(me, 'e_gate'), lift = !done ? 0 : v && v.lift != null ? Math.min(1, v.lift / LQ_SCENE.lift) : 1;
    if (!cell(ctx, 'misc', lift > 0.5 ? 4 : 3, b.x, b.y + 20 - lift * 70, 300)) block(ctx, b.x, b.y - lift * 70, 240, 200, '#5c6468');
  }
}
function holdArc(ctx, x, y, k) {
  ctx.save(); ctx.strokeStyle = '#7ee0c2'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 18, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, k)); ctx.stroke(); ctx.restore();
}
// 수조 — 빈 수조 그림 위에 물 높이만큼 반투명 물(수위 눈금은 그림에 있다). 퍼즐 전 · 끝난 뒤 값도 보인다
function drawTank(ctx, me, v, b, time) {
  const w = 290, L = (v && v.pz ? v.pz.sl : lqHas(me, 's_done') ? { A: 60, B: 20, C: 0 } : LQ_SLUICE.start)[b.n];
  if (!cell(ctx, 'sluice', 0, b.x, b.y + 30, w)) block(ctx, b.x, b.y, 220, 180, '#56636a');
  const top = b.y + 30 - w * 0.94, x0 = b.x - w * 0.26, x1 = b.x + w * 0.23, y1 = top + w * 0.69, y0 = top + w * 0.26,   // 그림 속 수조 안쪽(바닥 → 위 테두리)
    h = (y1 - y0) * L / 100;
  if (h > 0) {
    ctx.save(); const gr = ctx.createLinearGradient(0, y1 - h, 0, y1); gr.addColorStop(0, 'rgba(120,200,214,.62)'); gr.addColorStop(1, 'rgba(36,96,110,.72)');
    ctx.fillStyle = gr; ctx.fillRect(x0, y1 - h, x1 - x0, h);
    ctx.fillStyle = 'rgba(220,250,255,.5)'; ctx.fillRect(x0, y1 - h + Math.sin(time * 3 + b.x) * 1.5, x1 - x0, 2); ctx.restore();
  }
  label(ctx, `${b.n} ${L}`, b.x, b.y + 30, C.text);
}

/* ── 땅 층 — 물 찬 통로 · 관측창 장면 · 탈출 예고 · 안전지대(사람 아래) ── */
const WINDOW = { x0: 500, y0: 40, x1: 1910, y1: 310 };   // 격리시설 바닥 그림의 큰 관측창(타원으로 자른다)
export function drawLqGround(ctx, me, M, time) {
  if (!me || me.map !== M.id || !lqOn(me)) return;
  const v = lqView(me);
  if (M.id === 'levi_sluice') drawPassage(ctx, me, v, time);
  else if (M.id === 'levi_containment') drawWindow(ctx, me, v, time);
  else if (M.id === 'levi_escape') drawEscape(ctx, me, v, time);
}
function drawPassage(ctx, me, v, time) {
  const [x0, y0, x1, y1] = LQ_PASSAGE, sc = v && v.sc && v.sc.k === 'drain' ? v.sc.t : null;
  if (lqHas(me, 's_done') && sc == null) return;
  const a = sc == null ? 1 : Math.max(0, 1 - sc / 2.0);
  ctx.save(); ctx.globalAlpha = a;
  const gr = ctx.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, 'rgba(46,110,120,.82)'); gr.addColorStop(1, 'rgba(70,140,150,.7)');
  ctx.fillStyle = gr; ctx.fillRect(x0, y0 + (sc == null ? 0 : (y1 - y0) * (1 - a) * 0.6), x1 - x0, (y1 - y0) * (sc == null ? 1 : 0.4 + 0.6 * a));
  ctx.fillStyle = 'rgba(210,245,250,.35)';
  for (let i = 0; i < 9; i++) { const yy = y0 + ((i * 83 + time * 40) % (y1 - y0)); ctx.fillRect(x0 + 20 + (i * 47) % (x1 - x0 - 60), yy, 40, 2); }
  ctx.restore();
  if (sc != null && sc > 1.2 && sc < 2.4) {                          // 먼 수면의 지느러미 — 잔물결만 남기고 사라진다(기획서 4.1)
    const k = (sc - 1.2) / 1.2;
    lvCell(ctx, 'shark', 4, x0 + 40 + k * 140, y0 + 90, 0.5, Math.sin(k * Math.PI) * 0.8);
  }
}
function drawWindow(ctx, me, v, time) {
  const W = WINDOW, sc = v && v.sc, free = lqHas(me, 'r_release');
  const cx = (W.x0 + W.x1) / 2, cy = (W.y0 + W.y1) / 2;
  ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, (W.x1 - W.x0) / 2, (W.y1 - W.y0) / 2, 0, 0, Math.PI * 2); ctx.clip();
  for (let i = 0; i < 10; i++) { const t = (time * 0.4 + i * 0.13) % 1; disc(ctx, W.x0 + 60 + (i * 97) % (W.x1 - W.x0 - 120), W.y1 - t * (W.y1 - W.y0), 3 + (i % 3), '#cfeff6', 0.35 * (1 - t)); }   // 기포
  if (sc && sc.k === 'sight') {
    const t = sc.t;
    ctx.fillStyle = `rgba(4,10,16,${Math.min(0.55, t * 0.5)})`; ctx.fillRect(W.x0, W.y0, W.x1 - W.x0, W.y1 - W.y0);
    if (t >= 2.4 && t < 4.6) { const k = (t - 2.4) / 2.2; windowHead(ctx, 0, W.x0 - 200 + k * (W.x1 - W.x0 + 500), cy + 40, Math.min(1, Math.sin(k * Math.PI) * 1.4) * 0.85); }   // 창보다 큰 머리가 지나간다
    if (t >= 1.2 && t < 4.6) eye(ctx, me, cx, cy, Math.min(1, (t - 1.2) / 0.6) * (t > 4.2 ? (4.6 - t) / 0.4 : 1), time);
    if (t >= 4.5) chains(ctx, W, (t - 4.5) / 1.5, 0);
  } else if (sc && sc.k === 'release') {
    const t = sc.t;
    if (t < 0.8) { ctx.fillStyle = 'rgba(4,10,16,.5)'; ctx.fillRect(W.x0, W.y0, W.x1 - W.x0, W.y1 - W.y0); }
    if (t >= 0.8 && t < 1.8) chains(ctx, W, 1, (t - 0.8) / 1.0);
    if (t >= 1.8 && t < 3.0) { const k = (t - 1.8) / 1.2; windowHead(ctx, 1, cx + k * 500, cy + 60 + k * 80, (1 - k) * 0.8); }
  } else if (lqHas(me, 'c_sight') && !free && Math.sin(time * 0.7) > 0.93) eye(ctx, me, cx + Math.sin(time * 0.3) * 200, cy, 0.4, time);   // 가끔 어둠 속 눈빛
  ctx.restore();
  if (sc && sc.k === 'release' && sc.t >= 3.0) {                      // 벽 균열에서 물이 샌다 · 남쪽 비상등
    [[260, 560], [2140, 520], [700, 380], [1780, 400]].forEach(([x, y], i) => { const k = Math.min(1, (sc.t - 3 - i * 0.2) / 0.8); if (k > 0) { ctx.save(); ctx.fillStyle = 'rgba(120,200,214,.55)'; ctx.fillRect(x - 4, y, 8, 120 * k); ctx.restore(); disc(ctx, x, y + 120 * k + 10, 22 * k, '#78c8d6', 0.35); } });
  }
  if (free) glow(ctx, LQ_CONT.south[0], LQ_CONT.south[1] - 30, 150, '255,150,110', 0.16 + Math.sin(time * 5) * 0.08);
}
function eye(ctx, me, x, y, a, time) {
  if (a <= 0) return;
  const look = Math.max(-1, Math.min(1, (me.x - x) / 700)), ex = x + look * 26;
  ctx.save(); ctx.globalAlpha = a;
  glow(ctx, x, y + 10, 110, '220,190,90', 0.25);
  ctx.fillStyle = '#d9b24a'; ctx.beginPath(); ctx.ellipse(x, y, 46, 18 + Math.sin(time * 0.8) * 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#120c08'; ctx.beginPath(); ctx.ellipse(ex, y, 7, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function chains(ctx, W, taut, fall) {
  ctx.save(); ctx.fillStyle = '#7a8086';
  [W.x0 + 120, W.x1 - 120].forEach((x0, side) => {
    for (let i = 0; i < 9; i++) {
      const k = i / 8, x = x0 + (side ? -1 : 1) * k * 280, sag = (1 - taut) * 40 * Math.sin(k * Math.PI), y = W.y0 + 70 + k * 120 + sag + fall * fall * 300 * (0.5 + k);
      ctx.fillRect(x - 6, y - 4, 12, 8);
    }
  });
  ctx.restore();
}
function drawEscape(ctx, me, v, time) {
  const tr = v && v.tr;
  if (!tr) return;
  if (tr.cp === 0) {
    ES.currents.forEach((c) => {                                       // 물살 — 바닥 화살표(왼쪽으로)
      ctx.save(); ctx.fillStyle = 'rgba(160,226,236,.45)';
      for (let i = 0; i < 4; i++) {
        const x = c.r[2] - ((time * 90 + i * 50) % (c.r[2] - c.r[0])), y = (c.r[1] + c.r[3]) / 2 + (i % 2 ? 40 : -40);
        ctx.beginPath(); ctx.moveTo(x - 18, y); ctx.lineTo(x + 6, y - 12); ctx.lineTo(x + 6, y + 12); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    });
    tr.deb.forEach((d) => {                                            // 낙석 예고 — 먼지 + 원(0.8초)
      if (d.t < 0) return;
      const k = Math.min(1, d.t / ES.debris.warn);
      disc(ctx, d.x, d.y, ES.debris.r, '#2a1e16', 0.18 + 0.25 * k);
      disc(ctx, d.x, d.y, ES.debris.r * k, '#c8a87a', 0.25);
      ctx.save(); ctx.strokeStyle = 'rgba(240,201,138,.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(d.x, d.y, ES.debris.r, ES.debris.r * SQ, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    });
  } else if (tr.cp === 1) {
    const S = ES.shark, k = tr.sk;
    if (k.ph === 1) {                                                  // 돌진 1초 전 — 등지느러미 · 물살
      ctx.save(); ctx.fillStyle = `rgba(255,138,138,${0.08 + 0.1 * (k.t / S.warn)})`; ctx.fillRect(250, k.lane - S.lane * SQ, S.from - 250, S.lane * 2 * SQ); ctx.restore();
      lvCell(ctx, 'shark', 4, S.from - 40 - k.t * 60, k.lane + 10, 0.5, 0.9, true);
    } else if (k.t < 0.5 && tr.t > 1) {                                // 지나간 직후 — 몸과 사라지는 흔적
      const x = S.from - (k.t / 0.5) * (S.from - 200);
      lvCell(ctx, 'shark', 0, x, k.lane, 0.6, 1 - k.t * 1.6, true);
    }
  } else if (tr.cp === 3) {
    const busy = tr.rt >= 0;
    glow(ctx, ES.mark[0], ES.mark[1], ES.markR * 1.4, '150,220,236', busy ? 0.18 : 0.5 + Math.sin(time * 3) * 0.12);
    ctx.save(); ctx.strokeStyle = 'rgba(190,236,244,.95)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.ellipse(ES.mark[0], ES.mark[1], ES.markR, ES.markR * SQ, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    if (busy && tr.aim) {                                              // 고래의 도약 — 0.65초에 정점
      const k = tr.rt / 1.3, f = Math.min(5, Math.floor(k * 6));
      if (k < 1) lvCell(ctx, 'whale-breach', f, tr.aim[0], tr.aim[1] + 20, 0.75, Math.min(1, (1 - k) * 3));
      if (k < 0.6) disc(ctx, tr.aim[0], tr.aim[1], 90 * (0.4 + k), '#cfeff6', 0.35 * (1 - k));
    }
  }
}
