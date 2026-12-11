/* 산타 보스 그림(크리스마스 이벤트) — 바닥 예고 위의 선물 상자 · 눈덩이 · 썰매 길 · 눈보라, 맞는 순간 연출.
   판정 범위는 worldBossArt.js 가 점선으로 칠하고, 여기서는 알아보기 쉬운 표식만 더한다. 알갱이 수는 quality 를 곱한다 */
import { WORLD_BOSS as C } from './worldBossData.js';
import { bloom, sparks, ring } from './combatFx.js';
const TAU = Math.PI * 2;
export const SANTA_TONE = ['#8e3b3b', '#f1ddd6', '#ffffff'];   // 짙은 산타 빨강 · 눈빛 · 흰빛(톤다운)
const BOX = [['#c76f6a', '#f0d9a0'], ['#6f9a7b', '#f3e3b8'], ['#7f8fc4', '#f6e2a8']];   // 상자 · 리본(톤다운 파스텔)
const SAFE_EDGE = '#ffd978';   // 안전지대 테 — 눈밭(흰 · 파랑) 위에서 잘 보이게 금빛
const hash = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

function giftBox(ctx, x, y, s, k) {
  const [body, rib] = BOX[k % BOX.length];
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = body; ctx.strokeStyle = '#3a2420'; ctx.lineWidth = 2;
  ctx.fillRect(-s, -s * 1.6, s * 2, s * 1.6); ctx.strokeRect(-s, -s * 1.6, s * 2, s * 1.6);
  ctx.fillRect(-s * 1.1, -s * 2, s * 2.2, s * .45); ctx.strokeRect(-s * 1.1, -s * 2, s * 2.2, s * .45);
  ctx.fillStyle = rib; ctx.fillRect(-s * .18, -s * 2, s * .36, s * 2);
  ctx.beginPath(); ctx.ellipse(-s * .35, -s * 2.15, s * .35, s * .2, -.5, 0, TAU); ctx.ellipse(s * .35, -s * 2.15, s * .35, s * .2, .5, 0, TAU); ctx.fill();
  ctx.restore();
}
function snowball(ctx, x, y, r) {
  ctx.save(); ctx.fillStyle = '#f4f8fb'; ctx.strokeStyle = '#9fb4c8'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x - r * .3, y - r * .35, r * .3, 0, TAU); ctx.fill(); ctx.restore();
}
const along = (s, d) => [s.x + Math.cos(s.a) * d, s.y + Math.sin(s.a) * d * C.squash];
function safeLabel(ctx, x, y) {
  ctx.save(); ctx.fillStyle = '#fff3cf'; ctx.strokeStyle = '#2a1e10'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.textAlign = 'center';
  ctx.font = "28px 'Do Hyeon',sans-serif"; ctx.strokeText('안전지대', x, y); ctx.fillText('안전지대', x, y); ctx.restore();
}
// 눈보라 — 내 화면 둘레에만 비스듬한 눈발(보스 둘레 넓게)
function blizzard(ctx, a, t, q) {
  const n = Math.max(30, Math.round(110 * q)); ctx.save(); ctx.strokeStyle = '#eef6ff'; ctx.lineWidth = 2; ctx.globalAlpha = .55;
  for (let i = 0; i < n; i++) {
    const fx = (hash(i) + t * (.35 + hash(i + 9) * .25)) % 1, fy = (hash(i + 3) + t * .5) % 1;
    const x = a.x - 1100 + fx * 2200, y = a.y - 800 + fy * 1300;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 22, y + 12); ctx.stroke();
  }
  ctx.restore();
}

export function drawSantaGround(ctx, a, attack, p, t, q = 1) {
  const kind = attack.kind;
  if (kind === 'santa_bomb') attack.areas.forEach((s, i) => {   // 하늘에서 떨어지는 상자 — 예고 끝에 땅에 닿는다
    const drop = (1 - p) * 320; ctx.save(); ctx.globalAlpha = Math.min(1, p * 4);
    ctx.fillStyle = 'rgba(30,20,20,.25)'; ctx.beginPath(); ctx.ellipse(s.x, s.y, 26 + p * 10, 8 + p * 3, 0, 0, TAU); ctx.fill();
    giftBox(ctx, s.x, s.y - drop, 18, i); ctx.restore();
  });
  if (kind === 'santa_snow') attack.areas.forEach((s) => { const [x, y] = along(s, 90); snowball(ctx, x, y - 40, 10 + p * 4); });
  if (kind === 'santa_sleigh' && !attack.dashing) {   // 썰매 길 — 화살 표식이 앞으로 흐른다
    const s = attack.areas[0]; if (!s) return;
    ctx.save(); ctx.translate(s.x, s.y); ctx.scale(1, C.squash); ctx.rotate(s.a); ctx.strokeStyle = '#ffe6c9'; ctx.lineWidth = 4; ctx.globalAlpha = .45 + p * .5;
    const n = Math.max(4, Math.round(s.len / 120));
    for (let j = 0; j < n; j++) { const x = ((j + (t * 1.6) % 1) / n) * s.len; ctx.beginPath(); ctx.moveTo(x - 18, -20); ctx.lineTo(x, 0); ctx.lineTo(x - 18, 20); ctx.stroke(); }
    ctx.restore();
  }
  if (kind === 'santa_sleigh' && attack.dashing) {   // 돌진 중 — 썰매 자국
    const s = attack.areas[0]; ctx.save(); ctx.translate(a.x, a.y); ctx.scale(1, C.squash); ctx.rotate(s.a);
    for (const side of [-1, 1]) { ctx.strokeStyle = '#f6efe6'; ctx.lineWidth = 5; ctx.globalAlpha = .7; ctx.beginPath(); ctx.moveTo(-220, side * 34); ctx.lineTo(10, side * 30); ctx.stroke(); }
    ctx.restore();
  }
  if (kind === 'santa_blizzard') {   // 안전지대 — 바깥을 어둡게 덮고(구멍), 금빛 고리 · 빛기둥 · 큰 글씨로 눈에 띄게(12월 12일 사용자)
    const s = attack.areas[0], pulse = .75 + .25 * Math.sin(t * 6), safes = s?.safes || [];
    ctx.save();                                      // 바깥 어둠 — 눈보라가 몰아칠수록 짙게
    ctx.fillStyle = `rgba(18,28,52,${(attack.step > 0 ? .42 : .2 + p * .2).toFixed(3)})`;
    ctx.beginPath(); ctx.rect(0, 0, C.w, C.h);
    safes.forEach((z) => { ctx.moveTo(z.x + z.r, z.y); ctx.ellipse(z.x, z.y, z.r, z.r * C.squash, 0, 0, TAU, true); });
    ctx.fill('evenodd'); ctx.restore();
    if (attack.step > 0 || p > .97) blizzard(ctx, a, t, q);
    safes.forEach((z, i) => {
      ctx.save(); ctx.translate(z.x, z.y); ctx.scale(1, C.squash);
      const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, z.r); gr.addColorStop(0, 'rgba(255,240,190,.75)'); gr.addColorStop(.7, 'rgba(255,226,150,.35)'); gr.addColorStop(1, 'rgba(255,214,120,.2)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, z.r, 0, TAU); ctx.fill();
      ctx.rotate(t * .8 + i); ctx.setLineDash([22, 14]); ctx.strokeStyle = SAFE_EDGE; ctx.lineWidth = 3; ctx.globalAlpha = .9;   // 도는 점선 테
      ctx.beginPath(); ctx.arc(0, 0, z.r + 14, 0, TAU); ctx.stroke(); ctx.restore();
      ring(ctx, z.x, z.y, z.r, C.squash, SAFE_EDGE, pulse, 6); ring(ctx, z.x, z.y, z.r * .84, C.squash, '#fff6dc', .55, 2);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';   // 하늘로 오르는 빛기둥 — 멀리서도 보인다
      const bw = z.r * .55, bg = ctx.createLinearGradient(z.x - bw, 0, z.x + bw, 0);
      bg.addColorStop(0, 'rgba(255,226,150,0)'); bg.addColorStop(.5, `rgba(255,236,180,${(.28 * pulse).toFixed(3)})`); bg.addColorStop(1, 'rgba(255,226,150,0)');
      ctx.fillStyle = bg; ctx.fillRect(z.x - bw, z.y - 520, bw * 2, 520); ctx.restore();
      const bob = Math.sin(t * 4 + i) * 6;                 // 위에서 가리키는 화살표
      ctx.save(); ctx.fillStyle = SAFE_EDGE; ctx.strokeStyle = '#3a2a14'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(z.x, z.y - z.r * C.squash - 8 + bob); ctx.lineTo(z.x - 18, z.y - z.r * C.squash - 34 + bob); ctx.lineTo(z.x + 18, z.y - z.r * C.squash - 34 + bob); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
      safeLabel(ctx, z.x, z.y + 10);
    });
  }
}

// 썰매를 다 달리고 숨을 고르는 2초 — 머리 위 별 셋
export function drawSantaRest(ctx, a, t) {
  for (let i = 0; i < 3; i++) {
    const ang = t * 3 + i * TAU / 3, x = a.x + Math.cos(ang) * 60, y = a.y - 330 + Math.sin(ang) * 16;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = '#ffe6a3'; ctx.beginPath();
    for (let j = 0; j < 10; j++) { const r = j % 2 ? 4 : 10, th = j * Math.PI / 5; ctx.lineTo(Math.cos(th) * r, Math.sin(th) * r); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.save(); ctx.fillStyle = '#ffe6a3'; ctx.strokeStyle = '#2d1b13'; ctx.lineWidth = 5; ctx.font = "bold 22px 'Do Hyeon',sans-serif"; ctx.textAlign = 'center';
  ctx.strokeText('숨 고르는 중 · 공격 기회', a.x, a.y + 65); ctx.fillText('숨 고르는 중 · 공격 기회', a.x, a.y + 65); ctx.restore();
}

// 맞는 순간 — 눈가루 · 선물 조각. 범위를 옅게 한 번 더 칠한다
export function drawSantaImpact(ctx, f, p, q = 1) {
  const s = f.area, T = SANTA_TONE; if (!s) return;
  ctx.save();
  if (f.pattern === 'santa_snow' && s.shape === 'line') {   // 눈덩이가 줄을 따라 날아간다
    const [x, y] = along(s, 90 + (s.len - 90) * Math.min(1, p * 1.6));
    if (p < .62) snowball(ctx, x, y - 30 * (1 - p), 14); else sparks(ctx, x, y, 90, (p - .62) / .38, T, q, 10, f.seed || 1);
  } else if (f.pattern === 'santa_bomb' && s.shape === 'circle') {   // 선물 폭발 — 색 조각과 눈가루
    bloom(ctx, s.x, s.y - 20, s.r * 1.1, '#fff2e0', .7 * (1 - p)); ring(ctx, s.x, s.y, s.r * (.4 + p * .7), C.squash, '#f6d9c8', 1 - p, 4);
    const n = Math.max(6, Math.round(16 * q));
    for (let i = 0; i < n; i++) {
      const ang = i * TAU / n + hash(i + f.seed) * .4, d = s.r * (.2 + p * .9) * (.6 + hash(i) * .5);
      ctx.globalAlpha = 1 - p; ctx.fillStyle = BOX[i % 3][i % 2];
      ctx.fillRect(s.x + Math.cos(ang) * d - 4, s.y + Math.sin(ang) * d * C.squash - 30 * (1 - p) - 4, 8, 8);
    }
    ctx.globalAlpha = 1; sparks(ctx, s.x, s.y - 20, s.r, p, T, q, 14, f.seed || 2);
  } else if (s.shape === 'cone') {   // 보따리 휘두르기 — 흰 궤적
    ctx.translate(s.x, s.y); ctx.scale(1, C.squash); ctx.strokeStyle = '#fff4ea'; ctx.globalAlpha = 1 - p; ctx.lineWidth = 14 * (1 - p) + 2;
    ctx.beginPath(); ctx.arc(0, 0, s.len * (.55 + p * .35), s.a - s.arc, s.a - s.arc + s.arc * 2 * Math.min(1, p * 2.5)); ctx.stroke();
  } else if (s.shape === 'line') {   // 썰매가 지나간 길 — 눈보라처럼 흩어지는 눈가루
    const n = Math.max(4, Math.round(9 * q));
    for (let i = 0; i < n; i++) { const [x, y] = along(s, s.len * (i + .5) / n); sparks(ctx, x, y, 70, p, T, q, 6, i + (f.seed || 0)); }
  } else if (s.shape === 'shelter') {   // 눈보라 한 번 — 화면 전체 대신 안전 구역 둘레만 반짝
    (s.safes || []).forEach((z) => ring(ctx, z.x, z.y, z.r * (1 + p * .2), C.squash, SAFE_EDGE, .7 * (1 - p), 3));
  }
  ctx.restore();
}

/* 눈 덮인 성역(12월 12일 사용자) — 산타가 있는 동안 바닥 전체를 눈밭으로. 눈 더미 · 발자국 결 · 반짝임은 한 번 그려 두고(캐시) 덮는다.
   내리는 눈은 보스 둘레에 가볍게. 서버 묶음에서는 document 가 없어 그리지 않는다 */
let snowCache = null;
function snowSheet() {
  if (snowCache || typeof document === 'undefined') return snowCache;
  const cv = document.createElement('canvas'); cv.width = C.w; cv.height = C.h;
  const x = cv.getContext('2d');
  x.fillStyle = 'rgba(238,244,250,.93)'; x.fillRect(0, 0, C.w, C.h);          // 바탕 눈 — 풀밭이 아주 살짝 비친다
  for (let i = 0; i < 70; i++) {                                               // 눈 더미 — 그늘(푸른빛) 위에 흰 봉우리
    const px = hash(i) * C.w, py = 170 + hash(i + 40) * (C.h - 170), r = 50 + hash(i + 80) * 140;
    x.save(); x.translate(px, py); x.scale(1, .32);
    let gr = x.createRadialGradient(r * .15, r * .35, 0, r * .15, r * .35, r); gr.addColorStop(0, 'rgba(170,192,218,.35)'); gr.addColorStop(1, 'rgba(170,192,218,0)');
    x.fillStyle = gr; x.beginPath(); x.arc(r * .15, r * .35, r, 0, TAU); x.fill();          // 그늘(푸른빛, 가장자리는 스며든다)
    gr = x.createRadialGradient(-r * .2, -r * .3, 0, 0, 0, r * .9); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr; x.beginPath(); x.arc(0, 0, r * .9, 0, TAU); x.fill(); x.restore();  // 봉우리
  }
  x.strokeStyle = 'rgba(160,184,210,.35)'; x.lineWidth = 2;                    // 바람 결
  for (let i = 0; i < 90; i++) { const px = hash(i + 200) * C.w, py = 170 + hash(i + 300) * (C.h - 170), l = 30 + hash(i + 400) * 70; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + l / 2, py - 6, px + l, py); x.stroke(); }
  x.fillStyle = '#ffffff';                                                     // 반짝이는 눈 알갱이
  for (let i = 0; i < 260; i++) x.fillRect(hash(i + 500) * C.w, 170 + hash(i + 900) * (C.h - 170), 2, 2);
  snowCache = cv;
  return cv;
}
export function drawSantaSnowField(ctx, a, t, q = 1) {
  const sheet = snowSheet(); if (sheet) ctx.drawImage(sheet, 0, 0);
  const n = Math.max(14, Math.round(60 * q));                                  // 내리는 눈 — 느리게
  ctx.save(); ctx.fillStyle = '#ffffff'; ctx.globalAlpha = .8;
  for (let i = 0; i < n; i++) {
    const fy = (hash(i + 70) + t * (.05 + hash(i + 7) * .05)) % 1, sw = Math.sin(t * 1.3 + i) * 18;
    ctx.beginPath(); ctx.arc(a.x - 1000 + hash(i + 33) * 2000 + sw, a.y - 900 + fy * 1300, 1.6 + hash(i + 5) * 2.2, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
