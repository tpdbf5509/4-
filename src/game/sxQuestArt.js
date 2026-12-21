/* ── 총사 2차 각성 「사라진 부대」 그림(12월 21일) ─────────────
   바닥은 Codex 그림(rpg/story/ground/sx_*.webp — rpgArt.js drawStoryBackdrop), 사람 · 적 · 소품은 Codex 낱장(rpg/sx-quest/*.webp, 512칸 · 발 472).
   못 불러오면 코드 도형으로 그린다. 판정과 상관없다 — 내 화면(me)의 진행(sxqView · sxHas)만 그린다.
   스페셜리스트 기술 연출(kind "sk_sp")은 연습장과 같은 specialistArt.js 로 그린다(drawSpFx). 색은 톤다운 — 코발트 · 회청 · 경고 주황 한 곳. */
import { textUp } from './bodyScale.js';
import { SX_SPOTS, SX_COMMS as CM, SX_RANGE as RG, sxMap } from './sxQuestData.js';
import { sxSpotShown, sxqView, sxLightAng } from './sxQuest.js';
import { drawSpecialistFx, warmSpecialistPx, warmSpecialistBody } from './specialistArt.js';

const SQ = 0.78;
const PIC = {};
const pic = (id) => { if (typeof Image === 'undefined') return null; let im = PIC[id]; if (!im) { im = PIC[id] = new Image(); im.src = `/assets/game/rpg/sx-quest/${id}.webp`; } return im.complete && im.naturalWidth ? im : null; };
// 발밑(x, y)에 키 h 로 — flip 은 왼쪽을 보던 그림을 오른쪽으로, tone 은 캔버스 필터
function drawPic(ctx, id, x, y, h, flip, tone) {
  const im = pic(id); if (!im) return false;
  const k = h / 432;
  ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
  if (tone) ctx.filter = tone;
  ctx.drawImage(im, -256 * k, -472 * k, 512 * k, 512 * k);
  ctx.restore(); return true;
}
function label(ctx, text, x, y) {
  ctx.save(); textUp(ctx, x, y); ctx.font = "14px 'Do Hyeon', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 18;
  ctx.fillStyle = 'rgba(16,20,28,.86)'; ctx.fillRect(x - w / 2, y - 11, w, 22);
  ctx.strokeStyle = 'rgba(150,190,230,.5)'; ctx.lineWidth = 1; ctx.strokeRect(x - w / 2 + .5, y - 10.5, w - 1, 21);
  ctx.fillStyle = '#e4eef6'; ctx.fillText(text, x, y); ctx.restore();
}
const ellipse = (ctx, x, y, r, fill, stroke, lw = 2) => {
  ctx.beginPath(); ctx.ellipse(x, y, r, r * SQ, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
};
const shadow = (ctx, x, y, r) => ellipse(ctx, x, y, r, 'rgba(6,8,14,.32)');

/* ── 조사 자리 · 소품 — 사람과 앞뒤를 맞춘다(rpgArt.js order) ── */
export function sxSpotsOn(me, mapId) {
  if (!me || !me.bag || !sxMap(mapId) || me.map !== mapId) return [];
  const out = SX_SPOTS.filter((s) => s.map === mapId && sxSpotShown(me, s));
  if (mapId === 'sx_comms') CM.lights.forEach((L0, i) => out.push({ deco: 'light', i, at: [L0.at[0], L0.at[1] - 6], map: mapId }));
  return out;
}
export function drawSxSpot(ctx, me, s, time) {
  const [x, y] = s.at;
  if (s.deco === 'light') { shadow(ctx, x, y, 26); if (!drawPic(ctx, 'light', x, y, 150)) { ctx.fillStyle = '#4a5866'; ctx.fillRect(x - 6, y - 140, 12, 140); ellipse(ctx, x, y - 140, 18, '#f3e6b4'); } return; }
  const k = s.act.k, near = Math.hypot(me.x - x, (me.y - y) / SQ) <= s.r;
  let top = 50;
  if (k === 'npc') {
    shadow(ctx, x, y, 34);
    if (!drawPic(ctx, 'raven', x, y + Math.sin(time * 1.4) * 1.5, 150, true)) { ctx.fillStyle = '#2a3342'; ctx.fillRect(x - 16, y - 120, 32, 120); ellipse(ctx, x, y - 132, 14, '#d8dde4'); }
    top = 160;
  } else if (k === 'power') {
    shadow(ctx, x, y, 30);
    if (!drawPic(ctx, 'junction', x, y, 120)) { ctx.fillStyle = '#56606c'; ctx.fillRect(x - 24, y - 70, 48, 56); }
    if (Math.sin(time * 9) > 0.4) ellipse(ctx, x + 18, y - 50, 6, 'rgba(255,236,160,.9)');
    top = 130;
  } else if (k === 'crate') {
    shadow(ctx, x, y, 50);
    if (!drawPic(ctx, 'crate', x, y, 110)) { ctx.fillStyle = '#39424d'; ctx.fillRect(x - 60, y - 50, 120, 50); }
    top = 120;
  } else if (k === 'bomb') {
    shadow(ctx, x, y, 34);
    const v = sxqView(me), live = v && v.a && v.a.bomb > 0;
    if (!drawPic(ctx, 'bomb', x, y, 80)) { ctx.fillStyle = '#7a6448'; ctx.fillRect(x - 30, y - 40, 60, 40); }
    if (live && Math.sin(time * 12) > 0) ellipse(ctx, x, y - 30, 30, null, 'rgba(255,110,90,.85)', 3);
    top = 100;
  } else {
    const out = k === 'out' || (k === 'door' && /^(ops-up|.*-back)$/.test(s.id));
    ellipse(ctx, x, y, 44 + Math.sin(time * 2) * 3, null, k === 'escape' ? 'rgba(150,230,180,.8)' : out ? 'rgba(200,210,220,.5)' : 'rgba(120,180,240,.8)', 2);
    ellipse(ctx, x, y, 30, 'rgba(90,140,200,.12)');
  }
  if (k === 'npc' || near || k === 'door' || k === 'out' || k === 'escape') label(ctx, s.name, x, y - top);
}

/* ── 바닥 위 — 사격선 · 감시등 ── */
export function drawSxGround(ctx, me, M, time) {
  if (!me || me.map !== M.id || !sxMap(M.id)) return;
  const v = sxqView(me), a = v && v.a;
  if (M.id === 'sx_range') {
    ctx.save(); ctx.strokeStyle = 'rgba(240,190,110,.55)'; ctx.lineWidth = 3; ctx.setLineDash([18, 12]);
    ctx.beginPath(); ctx.moveTo(RG.line, 240); ctx.lineTo(RG.line, 1260); ctx.stroke(); ctx.restore();
  }
  if (M.id === 'sx_comms' && a && !a.done) {
    const t = a.t + 0;   // 판정과 같은 시계(스냅샷 a.t) — 사이는 그대로 둔다
    CM.lights.forEach((L0, i) => {
      const ang = sxLightAng(i, t), [x, y] = L0.at;
      ctx.save(); ctx.translate(x, y); ctx.scale(1, SQ);
      const gr = ctx.createRadialGradient(0, 0, 10, 0, 0, L0.r);
      gr.addColorStop(0, 'rgba(255,240,190,.38)'); gr.addColorStop(1, 'rgba(255,240,190,.04)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, L0.r, ang - L0.w, ang + L0.w); ctx.closePath(); ctx.fill();
      ctx.restore();
    });
  }
}

/* ── 과녁 · 병사 · 보스 ── 1 고정 · 2 이동 · 3 약점 · 4 미끼 · 10~15 병사 · 20 통신 장치 · 30 그레이브 · 31 방어 장치 */
function hpBar(ctx, m, y, w = 60) {
  const p = m.shpP ?? -1;
  if (p < 0 || p >= 100) return;
  ctx.fillStyle = 'rgba(10,12,18,.8)'; ctx.fillRect(m.x - w / 2, y, w, 5);
  ctx.fillStyle = m.sx >= 30 ? '#d8846a' : '#9cc4e4'; ctx.fillRect(m.x - w / 2, y, (w * p) / 100, 5);
}
export function drawSxMob(ctx, m, time) {
  const k = m.sx, fl = m.flash > 0 ? 'brightness(2.2)' : '';
  if (k <= 4) {
    shadow(ctx, m.x, m.y, 24);
    const ok = k === 3 ? drawPic(ctx, 'weak', m.x, m.y, 120, false, fl) : k === 4 ? drawPic(ctx, 'weak', m.x, m.y, 120, false, fl || 'grayscale(1) brightness(.75)') : drawPic(ctx, 'target', m.x, m.y, 110, false, fl);
    if (!ok) { ctx.fillStyle = k === 3 ? '#5c86b8' : '#b98a5a'; ctx.fillRect(m.x - 22, m.y - 100, 44, 90); ellipse(ctx, m.x, m.y - 64, 12, k === 4 ? '#6a6a6a' : '#e0e8f0'); }
    if (k === 3) ellipse(ctx, m.x, m.y - 74, 16 + Math.sin(time * 6) * 3, null, 'rgba(140,200,255,.9)', 2);
    return;
  }
  if (k >= 10 && k <= 15) {
    const i = k - 10, big = i === 5, hh = big ? 200 : 128;
    shadow(ctx, m.x, m.y, big ? 52 : 26);
    if (!drawPic(ctx, `foe-${i}`, m.x, m.y, hh, (m.ax || -1) > 0, fl)) { ctx.fillStyle = '#2c2f36'; ctx.fillRect(m.x - 18, m.y - hh, 36, hh); ellipse(ctx, m.x, m.y - hh + 8, 10, '#c04848'); }
    if (m.sxOpen) ellipse(ctx, m.x, m.y - hh * 0.55, 30 + Math.sin(time * 8) * 4, null, 'rgba(140,200,255,.9)', 3);
    hpBar(ctx, m, m.y - hh - 12, big ? 120 : 54);
    return;
  }
  if (k === 20) { shadow(ctx, m.x, m.y, 26); if (!drawPic(ctx, 'radio', m.x, m.y, 120, false, fl)) { ctx.fillStyle = '#4a5562'; ctx.fillRect(m.x - 24, m.y - 90, 48, 60); } hpBar(ctx, m, m.y - 130); return; }
  if (k === 31) { shadow(ctx, m.x, m.y, 30); if (!drawPic(ctx, 'pylon', m.x, m.y, 130, false, fl)) { ctx.fillStyle = '#5a2a30'; ctx.fillRect(m.x - 20, m.y - 110, 40, 110); } ellipse(ctx, m.x, m.y - 60, 14 + Math.sin(time * 7) * 3, 'rgba(255,90,80,.35)'); return; }
  if (k === 30) {
    shadow(ctx, m.x, m.y, 44);
    if (!drawPic(ctx, 'grave', m.x, m.y, 210, (m.ax || -1) > 0, fl)) { ctx.fillStyle = '#1e1a1e'; ctx.fillRect(m.x - 26, m.y - 200, 52, 200); ellipse(ctx, m.x, m.y - 190, 12, '#d84848'); }
  }
}

/* ── 연출 ── sk_sx_warn(e: line · cone · ring · mark · aim) · sk_sx_shot · sk_sx_boom · sk_sx_smoke · sk_sx_flash · sk_sx_spark · sk_sp_awaken */
export function drawSxFx(ctx, f, time) {
  const life = f.life || 1, left = Math.max(0, f.t), p = 1 - left / life;
  ctx.save();
  if (f.kind === 'sk_sx_warn') {
    const red = f.red ? '255,110,90' : f.white ? '240,240,255' : '255,180,110';
    ctx.globalAlpha = 0.35 + 0.45 * p;
    if (f.e === 'line') {
      ctx.translate(f.x, f.y); ctx.scale(1, SQ); ctx.rotate(f.ang);
      ctx.fillStyle = `rgba(${red},.16)`; ctx.fillRect(0, -f.w, f.len, f.w * 2);
      ctx.fillStyle = `rgba(${red},.85)`; ctx.fillRect(0, -1, f.len * Math.min(1, p * 1.4), 2);
    } else if (f.e === 'cone') {
      ctx.translate(f.x, f.y); ctx.scale(1, SQ);
      ctx.fillStyle = `rgba(${red},.18)`; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, f.len, f.ang - f.arc / 2, f.ang + f.arc / 2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = `rgba(${red},.8)`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, f.len * p, f.ang - f.arc / 2, f.ang + f.arc / 2); ctx.stroke();
    } else if (f.e === 'ring') {
      ellipse(ctx, f.x, f.y, f.r, `rgba(${red},.14)`, `rgba(${red},.75)`, 2);
      ellipse(ctx, f.x, f.y, f.r * p, null, `rgba(${red},.9)`, 2);
    } else if (f.e === 'mark') {
      ctx.fillStyle = `rgba(${red},.95)`; ctx.font = "bold 22px 'Do Hyeon', sans-serif"; ctx.textAlign = 'center'; ctx.fillText('!', f.x, f.y);
    } else if (f.e === 'aim') {
      ctx.globalAlpha = 0.85;
      ellipse(ctx, f.x, f.y, f.r, 'rgba(120,190,255,.12)', 'rgba(150,210,255,.9)', 2);
      ctx.strokeStyle = 'rgba(190,230,255,.9)'; ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + time; ctx.beginPath(); ctx.moveTo(f.x + Math.cos(a) * 20, f.y + Math.sin(a) * 20 * SQ); ctx.lineTo(f.x + Math.cos(a) * 46, f.y + Math.sin(a) * 46 * SQ); ctx.stroke(); }
    }
  } else if (f.kind === 'sk_sx_shot') {
    ctx.globalAlpha = left / life;
    ctx.strokeStyle = f.red ? (f.heavy ? '#ff8a6a' : '#ffb08a') : '#bfe6ff'; ctx.lineWidth = f.heavy ? 4 : 2;
    ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + f.dx, f.y + f.dy); ctx.stroke();
  } else if (f.kind === 'sk_sx_boom') {
    const r = (f.small ? 70 : 150) * (0.4 + p);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - p;
    ellipse(ctx, f.x, f.y - 10, r, 'rgba(255,150,80,.45)');
    ellipse(ctx, f.x, f.y - 10, r * 0.5, 'rgba(255,230,180,.6)');
  } else if (f.kind === 'sk_sx_smoke') {
    ctx.globalAlpha = Math.min(1, left / 0.6) * 0.75;
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + p * 0.6; ellipse(ctx, f.x + Math.cos(a) * f.r * 0.5, f.y - 30 + Math.sin(a) * f.r * 0.3, f.r * 0.55, 'rgba(70,74,82,.45)'); }
  } else if (f.kind === 'sk_sx_flash') {
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - p;
    ellipse(ctx, f.x, f.y, f.r, 'rgba(240,245,255,.55)');
  } else if (f.kind === 'sk_sx_spark') {
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - p;
    for (let i = 0; i < 10; i++) { const a = i * 0.63, d = 10 + 50 * p; ctx.fillStyle = i % 2 ? '#bfe6ff' : '#ffe0a0'; ctx.fillRect(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, 3, 3); }
  } else if (f.kind === 'sk_sp_awaken') {   // 각성 — 발밑 청색 불씨 · 조준선이 모인다 · 마지막 섬광
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) { const a = i * 2.4, rise = ((p * 1.6 + i * 0.07) % 1) * 160; ctx.globalAlpha = 0.8 * (1 - p * 0.5); ctx.fillStyle = i % 3 ? '#6fb8ff' : '#dff2ff'; ctx.fillRect(f.x + Math.cos(a) * (20 + (i % 5) * 9), f.y - rise, 3, 3); }
    const r = 140 * (1 - Math.min(1, p * 1.4)) + 16;
    ctx.globalAlpha = 0.9; ctx.strokeStyle = '#bfe6ff'; ctx.lineWidth = 2;
    ellipse(ctx, f.x, f.y - 60, r, null, '#bfe6ff', 2);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; ctx.beginPath(); ctx.moveTo(f.x + Math.cos(a) * (r + 30), f.y - 60 + Math.sin(a) * (r + 30)); ctx.lineTo(f.x + Math.cos(a) * r * 0.6, f.y - 60 + Math.sin(a) * r * 0.6); ctx.stroke(); }
    if (p > 0.72) { ctx.globalAlpha = (1 - p) / 0.28; ellipse(ctx, f.x, f.y - 60, 120, 'rgba(220,240,255,.55)'); }
    if (p > 0.6) { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, (p - 0.6) * 4); label(ctx, f.big ? '완성된 스페셜리스트' : '스페셜리스트', f.x, f.y - 190); }
  }
  ctx.restore();
}

/* ── 스페셜리스트 기술 연출(sk_sp) — 판정이 내보낸 연출을 연습장 그림 함수로(시간은 남은 시간을 지난 시간으로 돌린다) ── */
let warm = false;
export function drawSpFx(ctx, list, g) {
  if (!list.length) return;
  if (!warm) { warm = true; warmSpecialistPx(); warmSpecialistBody(); }
  const effects = list.map((f) => ({ ...f, kind: f.e, skill: f.sk, t: Math.max(0, f.life - f.t), target: f.tid ? g.mobs.find((m) => m.id === f.tid) || null : null }));
  drawSpecialistFx(ctx, { effects }, { x: 0, y: 0, z: 1 });
}
