/* ── Weapon Master 008 획득 루트 「산에 남은 검」 그림(12월 11일) — 임시 도형 그림 ─────────────
   Codex 그림(유품 검 · 맵 바닥 · 소품 시트)이 오기 전의 자리표시다. 판정과 상관없다 — 내 화면(me)의 진행만 그린다.
   바닥은 story/ground/wm_*.webp(storyArt.js drawStoryBackdrop, 없으면 어두운 격자). */
import { textUp } from "./bodyScale.js";
import { WMQ_SPOTS, wmqSpotMap } from './wmQuestData.js';
import { wmqSpotShown, wmqHas, wmqOn } from './wmQuest.js';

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
  return WMQ_SPOTS.filter((s) => s.map === mapId && wmqSpotShown(me, s));
}
export function drawWmqSpot(ctx, me, s, time, near) {
  const [x, y] = s.at, k = s.act.k;
  let top = 90;
  if (k === 'elder' || k === 'rodern') {            // 노인 — 낡은 겉옷 · 지팡이(임시)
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
  if (DONE[s.id] && wmqHas(me, DONE[s.id]) && k !== 'rack') disc(ctx, x, y - top - 16, 6, '#9fe0b0', 0.85);
  label(ctx, s.name, x, y - top - 8);   // 임시 그림이라 이름을 늘 보여 준다(그림이 오면 가까울 때만)
}
