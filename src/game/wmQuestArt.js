/* ── Weapon Master 008 획득 루트 「산에 남은 검」 그림(12월 11일) — 임시 도형 그림 ─────────────
   Codex 그림(유품 검 · 맵 바닥 · 소품 시트)이 오기 전의 자리표시다. 판정과 상관없다 — 내 화면(me)의 진행만 그린다.
   바닥은 story/ground/wm_*.webp(storyArt.js drawStoryBackdrop, 없으면 어두운 격자).
   12월 12일: 조사 자리 소품 · 노인 · 수호자에 Codex 임시 그림을 얹었다 — story/places/wm-temp/<id>.webp(512칸 · 발밑 256,496).
   정식 그림이 오면 이 폴더 파일만 바꾸면 된다. 그림을 못 불러오면 아래 도형 그림을 그린다. */
import { textUp } from "./bodyScale.js";
import { WMQ_SPOTS, wmqSpotMap } from './wmQuestData.js';
import { wmqSpotShown, wmqHas, wmqOn } from './wmQuest.js';
import { STORY_ART, storyArtPath } from './storyData.js';
import { wmqSceneActors, drawWmqActor, drawWmqGuardSpot, drawWmqRodernSpot } from './wmQuestScene.js';   // 안쪽 훈련장 수호자 장면 연출(12월 12일)
import { wmqElderActors, drawWmqElderActor, drawWmqElderSpot, wmqWalkLabelOk } from './wmQuestElder.js';   // 은둔 노인 장면(12월 12일 v7)
import { waActors, drawWaActor, drawWaImg } from './wmAwakenArt.js';   // 전설 무기 각성 시험장 장치(12월 13일)
import { WA_MAP } from './wmAwakenData.js';

// 임시 그림 — 자리 id(없으면 종류 k)로 고른다. 값: [그림 id, 그릴 크기(512칸 한 장의 화면 크기)]
const TEMP_ART = {
  elder: ['elder', 86], rodern: ['rodern', 86], relic: ['relic', 190], 'stone-door': ['stone-door', 190],
  rack: ['rack', 200], pick: ['rack', 200], chain: ['chain', 130], clasp: ['clasp', 170], glyph: ['glyph', 120],
  panel: ['panel', 170], desk: ['desk', 140], guard: ['guard', 280], door: [null, 40], pass: [null, 40],   // 드나드는 길은 바닥 그림에 이미 있어 이름표만 둔다
  // v7 — 오두막은 루엔 마을 「장작 집」 그림을 빌린다('/' 로 시작하면 places 바로 아래). 노인 몸은 wmQuestElder.js 가 그리고 여기는 이름표 높이만
  'hut-door': ['/luen-cottage-b', 300], hutelder: [null, 96], look: [null, 70], walk: [null, 100], elderdoor: [null, 84], watch: [null, 80], mark: [null, 210],
};
const tempImgs = new Map();
function tempArt(id) {
  if (typeof Image === 'undefined') return null;
  if (!tempImgs.has(id)) { const im = new Image(); tempImgs.set(id, im); im.onerror = () => tempImgs.set(id, null); im.src = storyArtPath('places', id[0] === '/' ? id.slice(1) : `wm-temp/${id}`); }
  const im = tempImgs.get(id);
  return im?.complete && im.naturalWidth ? im : null;
}
// 그림이 있으면 그리고 머리 위 높이를 돌려준다. 없으면 0
function drawTemp(ctx, s, x, y) {
  const t = TEMP_ART[s.id] || TEMP_ART[s.act.k]; if (!t) return 0;
  if (!t[0]) return t[1];
  const im = tempArt(t[0]); if (!im) return 0;
  const size = t[1], k = size / STORY_ART.size;
  ctx.save(); ctx.fillStyle = 'rgba(20,18,12,.25)'; ctx.beginPath(); ctx.ellipse(x, y + 1, size * 0.22, size * 0.06, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.drawImage(im, x - STORY_ART.feet[0] * k, y - STORY_ART.feet[1] * k, size, size);
  return size * 0.92;
}

const SQ = 0.78;
const C = { ink: 'rgba(26,22,18,.88)', line: 'rgba(212,190,140,.55)', text: '#f0e6cf', iron: '#7c8088', wood: '#7a5c3c', stone: '#8d8a80', gold: '#d9c48a' };
function label(ctx, text, x, y) {
  ctx.save(); textUp(ctx, x, y); ctx.font = "14px 'Do Hyeon', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 18;
  ctx.fillStyle = C.ink; ctx.fillRect(x - w / 2, y - 11, w, 22);
  ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.strokeRect(x - w / 2 + .5, y - 10.5, w - 1, 21);
  ctx.fillStyle = C.text; ctx.fillText(text, x, y); ctx.restore();
}
function block(ctx, x, y, w, h, c) { ctx.save(); ctx.fillStyle = c; ctx.strokeStyle = 'rgba(20,16,12,.7)'; ctx.lineWidth = 2; ctx.fillRect(x - w / 2, y - h, w, h); ctx.strokeRect(x - w / 2, y - h, w, h); ctx.restore(); }
function disc(ctx, x, y, r, color, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, r, r * SQ, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
function glow(ctx, x, y, r, rgb, a) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, SQ * 0.7);
  const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
// 풀린 장치는 불이 켜진다
const DONE = { chain: 't_sword', clasp: 't_bow', glyph: 't_staff', 'pass-panel': 'gate_fixed', 'pass-desk': 'desk', rack: 'rack' };

export function wmqSpotsOn(me, mapId) {
  if (!me || !me.bag || !wmqSpotMap(mapId) || !wmqOn(me)) return [];
  return [...WMQ_SPOTS.filter((s) => s.map === mapId && wmqSpotShown(me, s)), ...(mapId === 'wm_hall' ? wmqSceneActors(me, wmqHas) : []), ...wmqElderActors(me, mapId, wmqHas), ...(mapId === WA_MAP.id ? waActors(me) : [])];
}
export function drawWmqSpot(ctx, me, s, time, near) {
  if (s.wa) return drawWaActor(ctx, s, time);                 // 각성 시험장 장치
  if (s.elder) return drawWmqElderActor(ctx, me, s, wmqHas);   // 은둔 노인 장면 배우(걷는 노인 · 오두막 · 그림자 · 배웅) — 이름표 없음
  if (s.scene) return drawWmqActor(ctx, me, s, time, wmqHas);   // 장면 배우(수호자 · 로데른 · 잔해 · 무기) — 이름표 없음
  const [x, y] = s.at, k = s.act.k;
  let top = 90;
  if (s.id === 'elder' || (s.id === 'hall-rodern' && wmqHas(me, 'g3'))) {   // 노인 · 로데른 — 대사에 맞춰 움직인다
    top = drawWmqElderSpot(ctx, me, s, wmqHas);
    if (top) label(ctx, s.name, x, y - top - 8);
    return;
  }
  if (k === 'walk') { if (wmqWalkLabelOk(me, s)) label(ctx, s.name, x, y - 108); return; }   // 함께 걷는 노인 — 그 자리에 닿았을 때만 이름표
  if (s.id === 'hall-guard' || s.id === 'hall-rodern') {   // 공동 전투 — 움직이는 수호자 · 팔을 붙잡은 로데른
    top = s.id === 'hall-guard' ? drawWmqGuardSpot(ctx, me, wmqHas) : drawWmqRodernSpot(ctx, me, s, wmqHas);
    return void label(ctx, s.name, x, y - top - 8);
  }
  const relicX = k === 'relic' ? x - 80 : x;   // 바위 검은 노인 왼쪽에 둔다(자리 at 은 노인과 같다)
  const art = drawTemp(ctx, s, relicX, k === 'relic' ? y + 20 : y);
  if (art) {
    top = k === 'relic' ? art - 20 : art;
    if (k === 'relic') glow(ctx, relicX, y, 60, '210,200,150', 0.12 + Math.sin(time * 1.6) * 0.05);
  } else if (k === 'elder' || k === 'rodern') {            // 노인 — 낡은 겉옷 · 지팡이(임시)
    disc(ctx, x, y + 1, 18, 'rgba(20,18,12,.3)'); block(ctx, x, y, 28, 52, k === 'rodern' ? '#5e6a74' : '#6a5a46'); disc(ctx, x, y - 62, 12, '#d9b896'); disc(ctx, x, y - 70, 13, '#cfcfc8', 0.9); top = 100;
  } else if (k === 'relic') {                       // 바위에 박힌 검(임시)
    block(ctx, x - 80, y + 20, 60, 36, C.stone); ctx.save(); ctx.fillStyle = '#b8bcc4'; ctx.fillRect(x - 84, y - 90, 8, 80); ctx.fillStyle = C.wood; ctx.fillRect(x - 96, y - 20, 32, 6); ctx.restore(); glow(ctx, x - 80, y, 60, '210,200,150', 0.18 + Math.sin(time * 1.6) * 0.05); top = 110;
  } else if (k === 'door') { block(ctx, x, y, 90, 130, C.stone); block(ctx, x, y - 6, 52, 90, '#2a2824'); top = 140; }
  else if (k === 'rack' || k === 'pick') { block(ctx, x, y, 170, 24, C.wood); [-60, -20, 20, 60].forEach((o, i) => { ctx.save(); ctx.fillStyle = ['#b8bcc4', '#d9c48a', '#a85a4a', '#7c8088'][i]; ctx.fillRect(x + o - 3, y - 110, 6, 90); ctx.restore(); }); top = 130; }
  else if (k === 'device') { block(ctx, x, y, 80, 60, C.iron); top = 70; }
  else if (k === 'panel') { block(ctx, x, y, 120, 150, C.iron); block(ctx, x, y - 20, 90, 70, wmqHas(me, 'gate_fixed') ? '#2a2824' : '#5a5e66'); top = 160; }
  else if (k === 'desk') { block(ctx, x, y, 130, 60, C.wood); top = 70; }
  else if (k === 'guard') { disc(ctx, x, y + 2, 60, 'rgba(20,18,12,.3)'); block(ctx, x, y, 110, 190, '#5a5e66'); block(ctx, x - 80, y - 60, 50, 120, '#4c5058'); block(ctx, x + 80, y - 60, 50, 120, '#4c5058'); disc(ctx, x, y - 200, 16, '#c85a4a', 0.9); top = 230; }
  else if (k === 'pass') { block(ctx, x, y, 70, 120, '#2a2824'); top = 130; }
  else if (k === 'fire') {                               // 각성의 화로(12월 13일 임시 그림 — Codex 그림이 있으면 그것)
    const art = drawWaImg(ctx, 'fire', x, y, 300);
    if (!art) { block(ctx, x, y, 200, 70, C.stone); block(ctx, x, y - 70, 150, 60, '#5a5650'); }
    glow(ctx, x, y - (art ? 70 : 100), 140, '240,150,80', 0.35 + Math.sin(time * 3) * 0.06); top = art ? 240 : 150;
  } else if (k === 'smith') top = 40;                     // 대장간 옛 화로 — 마을 대장간 그림의 화로 앞, 이름표만
  if (DONE[s.id] && wmqHas(me, DONE[s.id]) && k !== 'rack') disc(ctx, x, y - top - 16, 6, '#9fe0b0', 0.85);
  label(ctx, s.name, x, y - top - 8);   // 임시 그림이라 이름을 늘 보여 준다(그림이 오면 가까울 때만)
}
