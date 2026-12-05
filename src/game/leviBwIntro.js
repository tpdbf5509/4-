/* 침몰 방파제 입장 연출(12월 5일 사용자 「카메라 이동과 화면 연출 — 웅장하고 감격」)
   화면에만 있다 — 판정 · 진행 · 조작과 무관하고 스냅샷에 싣지 않는다. 걷기 · 말 걸기는 막지 않는다(진행이 막히지 않게).
   이 기기에서 처음 한 번(LQ_BW_INTRO.key — 테스트 서버는 들어올 때마다), 「장면 넘기기」로 언제든 끝낸다. 시간은 이 기기 시계.
   흐름: 위아래 띠 → 카메라가 바다의 레비아탄으로 천천히 → 머문 동안 빛줄기 · 물빛 번짐 · 자막 → 나에게 돌아옴 → 띠가 걷힘 */
import { W, H } from './world.js';
import { LQ_LEVIATHAN } from './leviQuestData.js';
import { lqHas, lqOn } from './leviQuest.js';

export const LQ_BW_INTRO = {
  key: 'flg:lqBwIntro', map: 'levi_breakwater',
  total: 10.0,                     // 전체 길이(초)
  bar: [0, 0.9], barH: 0.11,       // 위아래 띠 — 들어오는 시간 · 화면 높이 몫
  go: [0.9, 3.8],                  // 나 → 레비아탄(부드럽게)
  hold: [3.8, 7.4],                // 레비아탄에 머묾 — 빛줄기 · 색 보정
  back: [7.4, 9.4],                // 레비아탄 → 나
  cap: [4.3, 7.1],                 // 자막
  look: [-40, -300],               // 레비아탄 발밑(물)에서 머리 쪽으로 옮겨 비춘다
  text: '가라앉은 항구 아래, 오래 묶여 있던 것이 물 위로 올라왔다.',
  sub: '심해의 주인 — 레비아탄',
  music: 0.3,                      // 머무는 동안 배경음악 크기 몫
};
const I = LQ_BW_INTRO;
let st = null;                     // { t0 } — 재생 중
let entered = false;               // 이번에 방파제에 들어와 이미 틀었나(나가면 지운다)

const nowS = () => performance.now() / 1000;
const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const span = (t, [a, b]) => ease((t - a) / (b - a));
const seen = () => { try { return localStorage.getItem(I.key) === '1'; } catch { return true; } };
const markSeen = () => { try { localStorage.setItem(I.key, '1'); } catch { /* 저장 못 함 — 이번만 */ } };
export const bwIntroOn = () => !!st;

// 매 프레임(RpgView) — ready: 불러오기 가림막이 걷힌 뒤. play · music: 효과음 · 배경음악 크기
export function tickBwIntro(g, me, ready, play, music) {
  const here = me && me.map === I.map && lqOn(me);
  if (!here) entered = false;
  if (st && (!here || nowS() - st.t0 >= I.total)) return stopBwIntro(play, music);
  if (!st) {
    // 테스트 서버는 확인용으로 들어올 때마다 튼다. 실제 게임은 이 기기에서 처음 한 번
    if (!here || entered || !ready || !lqHas(me, 'e_gate') || lqHas(me, 'a_unlock') || (!me.lvt && seen())) return;
    st = { t0: nowS(), snd: 0 }; entered = true; markSeen();
    play('wbDuck'); music(I.music, 1.2);
  }
  const t = nowS() - st.t0;
  if (st.snd === 0 && t >= I.go[0]) { st.snd = 1; play('lqRise'); }
  if (st.snd === 1 && t >= I.hold[0] + 0.2) { st.snd = 2; play('lqChord'); }
  // 카메라 — 나와 레비아탄 사이를 부드럽게 오간다(rpgArt follow 의 camFocus)
  const [lx, ly] = LQ_LEVIATHAN.at, tx = lx + I.look[0], ty = ly + I.look[1];
  const k = t < I.back[0] ? span(t, I.go) : 1 - span(t, I.back);
  g.camFocus = { x: me.x + (tx - me.x) * k, y: me.y + (ty - me.y) * k, map: I.map, lift: 0, until: performance.now() + 250 };
}
export function stopBwIntro(play, music) {
  if (!st) return;
  st = null;
  play('wbUnduck'); music(1, 1.5);
}

// 화면 위 덮개(RpgView — drawRpg 뒤, 화면 좌표 W × H)
export function drawBwIntroHud(ctx) {
  if (!st) return;
  const t = nowS() - st.t0;
  const barK = t < I.back[1] ? span(t, I.bar) : 1 - span(t, [I.back[1], I.total]);
  const glow = span(t, [I.go[1] - 0.6, I.hold[0] + 0.4]) * (1 - span(t, [I.hold[1] - 0.3, I.back[0] + 0.8]));
  ctx.save();
  // 색 보정 — 머무는 동안 차가운 바다빛 위로 위쪽에서 따뜻한 빛이 번진다
  if (glow > 0.01) {
    ctx.globalCompositeOperation = 'soft-light';
    ctx.globalAlpha = 0.55 * glow;
    const gr = ctx.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#ffe3a8'); gr.addColorStop(0.55, '#6fb8c8'); gr.addColorStop(1, '#0d2a3a');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    // 빛줄기 — 위에서 비스듬히 바다로, 천천히 흔들린다
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const x = W * (0.42 + i * 0.11) + Math.sin(t * 0.6 + i * 1.7) * 18, w = 40 + (i % 3) * 26;
      const a = (0.13 + 0.05 * Math.sin(t * 1.1 + i)) * glow;
      const ray = ctx.createLinearGradient(x, 0, x - W * 0.12, H * 0.85);
      ray.addColorStop(0, `rgba(255,236,196,${a})`); ray.addColorStop(1, 'rgba(160,220,236,0)');
      ctx.globalAlpha = 1; ctx.fillStyle = ray;
      ctx.beginPath(); ctx.moveTo(x - w / 2, 0); ctx.lineTo(x + w / 2, 0); ctx.lineTo(x + w / 2 - W * 0.12 + w, H * 0.85); ctx.lineTo(x - w / 2 - W * 0.12 - w, H * 0.85); ctx.closePath(); ctx.fill();
    }
    // 떠오르는 물빛 알갱이
    for (let i = 0; i < 28; i++) {
      const s = (i * 97.13) % 1, x = W * (0.3 + ((i * 0.61803) % 1) * 0.65), y = H * (1 - ((t * (0.04 + s * 0.05) + s) % 1));
      ctx.globalAlpha = glow * (0.25 + 0.5 * Math.sin(t * 2 + i) ** 2);
      ctx.fillStyle = i % 3 ? '#bfefff' : '#ffe9b8';
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  // 가장자리 어둠
  const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.7);
  vg.addColorStop(0, 'rgba(4,10,16,0)'); vg.addColorStop(1, `rgba(4,10,16,${0.55 * barK})`);
  ctx.globalAlpha = 1; ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  // 위아래 띠
  const bh = H * I.barH * barK;
  ctx.fillStyle = '#05080b'; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh);
  // 자막 — 아래 띠 위, 천천히 떠오르고 사라진다
  const ca = span(t, [I.cap[0], I.cap[0] + 0.8]) * (1 - span(t, [I.cap[1] - 0.8, I.cap[1]]));
  if (ca > 0.01) {
    ctx.globalAlpha = ca; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#e8f4f2'; ctx.font = "20px 'Do Hyeon', sans-serif";
    const y = H - bh - 26 + (1 - ca) * 6;
    ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 8;
    ctx.fillText(I.text, W / 2, y);
    ctx.fillStyle = '#a8dbe6'; ctx.font = "14px 'Do Hyeon', sans-serif";
    ctx.fillText(I.sub, W / 2, y + 24);
  }
  ctx.restore();
}
