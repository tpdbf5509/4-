/* ── 히든 직업 010 화염의 무희 · 011 설화의 무희 그림(12월 18일 — 격자 연습장에만) ─────────────
   판정은 dancerJob.js. 여기서는 그림만 그린다(피해 · 꽃 생성 없음). 좌표는 맵 좌표(rpgArt 가 카메라를 이미 옮겼다).
   - drawDancerGround: 바닥의 피안화(봉오리 · 피는 중 · 만개 · 시듦) — 몸보다 먼저
   - drawDancerOver: 나비 · 서리거울 · 얼어붙은 적 — 몸 위
   - drawDancerHero: 손의 홍연 · 허리의 월백 · 체온 기운 · 변신 후광
   - drawDancerFx: 기술 연출(sk_dc_*). 코드 도형(판정 자리 · 꽃잎) 위에 pixelfx 시트(dancerPxData.js)를 크게 겹친다(12월 18일 사용자 「엄청난 화려함, pixelfx 로」) */
import { dancerView } from "./dancerJob.js";
import { FL_FLOWER as FF, FR_TIERS as TI, FLAME_ID, FROST_ID, FL_SKILLS, FR_SKILLS } from "./dancerData.js";
import { DC_SRC, DC_PFX as PFX } from "./dancerPxData.js";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => 1 - (1 - clamp(u)) ** 3;
const RED = "#B81731", FIRE = "#FF592E", GOLD = "#FFD27A", BLADE = "#F5FCFF", ICE = "#99E0FF", CRACK = "#4585BB";
const SRC = "/assets/game/dancer/";
const IMG = {};
function img(n) {
  if (typeof Image === "undefined") return null;
  let im = IMG[n];
  if (!im) { im = IMG[n] = new Image(); im.src = `${SRC}${n}.webp`; }
  return im.complete && im.naturalWidth ? im : null;
}
const heroOf = (g, f) => g?.heroes?.[f.pi];

/* pixelfx 한 칸 — 지난 시간 t 로 칸을 고른다(한 번짜리는 끝에서 사라진다). (x, y) 에 기준점(mid 면 그림 한가운데), k 배, rot 회전.
   fx 는 좌우 뒤집기(왼쪽을 볼 때 그림이 거꾸로 서지 않게). 못 불러오면 그리지 않는다(코드 도형만 남는다) */
const PIMG = {};
function pimg(n) {
  if (typeof Image === "undefined") return null;
  let im = PIMG[n];
  if (im === undefined) { im = PIMG[n] = new Image(); im.onerror = () => { PIMG[n] = null; }; im.src = `${DC_SRC}${n}.webp`; }
  return im && im.complete && im.naturalWidth ? im : null;
}
const PX_KMAX = 3.2;   // 이보다 키우면 도트가 뭉개져 보인다(12월 18일 연습장 화면으로 정함)
let warmed = 0;
export function warmDancer() { if (warmed) return; warmed = 1; Object.keys(PFX).forEach(pimg); }
function pfx(ctx, name, t, x, y, k = 1, { a = 1, rot = 0, fy = false, fx = false, sx = 1, sy = 1, mid = false, op = "lighter" } = {}) {
  const T = PFX[name], im = pimg(name);
  if (!im || a <= 0.01 || k <= 0 || t < 0) return;
  k = Math.min(k, PX_KMAX);
  let i = Math.floor(t * T.fps);
  if (T.loop) i %= T.n; else if (i >= T.n) return;
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  if (op) ctx.globalCompositeOperation = op;
  ctx.imageSmoothingEnabled = false;
  ctx.translate(x, y); if (fx) ctx.scale(-1, 1); if (rot) ctx.rotate(rot); if (fy || sx !== 1 || sy !== 1) ctx.scale(sx, (fy ? -1 : 1) * sy);
  const px = mid ? T.mx : T.cx, py = mid ? T.my : T.cy;
  ctx.drawImage(im, (i % T.cols) * T.w, Math.floor(i / T.cols) * T.h, T.w, T.h, -px * k, -py * k, T.w * k, T.h * k);
  ctx.restore();
}
// 조준 방향으로 눕힌 그림 — 왼쪽이면 좌우를 뒤집어 그림의 위가 늘 위를 본다
const aimOpt = (ax, ay, sq) => (ax < 0 ? { fx: true, rot: Math.atan2(ay * sq, -ax) } : { rot: Math.atan2(ay * sq, ax) });

function glow(ctx, x, y, r, c, a) {
  if (a <= 0.01 || r <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = clamp(a);
  const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, c); gr.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
function ring(ctx, x, y, r, sq, c, w, a) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.strokeStyle = c; ctx.lineWidth = w;
  ctx.beginPath(); ctx.ellipse(x, y, r, r * sq, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
}
// 꽃잎 하나 — 끝이 휜 가는 잎(피안화) 또는 둥근 잎(매화)
function petal(ctx, x, y, len, wid, ang, c, round) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = c;
  ctx.beginPath();
  if (round) ctx.ellipse(len * 0.5, 0, len * 0.5, wid, 0, 0, Math.PI * 2);
  else { ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.5, -wid, len, -wid * 0.6); ctx.quadraticCurveTo(len * 0.55, wid * 0.4, 0, 0); }
  ctx.fill(); ctx.restore();
}
/* 피안화 — stage 0 봉오리 · 0~1 피는 중 · 1 만개(가운데 금빛) · wilt 0~1 시듦(바깥 잎이 떨어진다) */
function lily(ctx, x, y, s, stage, wilt, time, sq = 0.6) {
  const open = clamp(stage);
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = GOLD; ctx.globalAlpha = 0.55 * (1 - wilt); ctx.lineWidth = 1.2;   // 땅의 금빛 줄기
  for (let i = 0; i < 4; i++) { const a = i * 1.6 + 0.4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.cos(a) * s * 0.5, Math.sin(a) * s * 0.2, Math.cos(a) * s * 0.9, Math.sin(a) * s * 0.9 * sq); ctx.stroke(); }
  ctx.globalAlpha = 1 - wilt * 0.6;
  if (open <= 0.02) { ctx.fillStyle = RED; ctx.beginPath(); ctx.ellipse(0, -s * 0.3, s * 0.14, s * 0.26, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); return; }
  const n = 6, L = s * (0.25 + 0.6 * open);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.sin(time * 1.5 + i) * 0.05, fall = wilt > 0 && i % 2 ? wilt * s * 0.6 : 0;
    petal(ctx, Math.cos(a) * fall, -s * 0.25 + Math.sin(a) * fall * sq + fall * 0.4, L, s * 0.12, a - Math.PI / 2 * 0.15, i % 2 ? "#d42a3f" : RED);
    if (open > 0.6) { ctx.strokeStyle = "#ff7a6a"; ctx.globalAlpha = (1 - wilt) * (open - 0.6) * 2; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(0, -s * 0.25); ctx.quadraticCurveTo(Math.cos(a) * L * 1.1, -s * 0.25 + Math.sin(a) * L * 0.6 - 6, Math.cos(a) * L * 1.35, -s * 0.25 + Math.sin(a) * L * 0.8 - 10); ctx.stroke(); ctx.globalAlpha = 1 - wilt * 0.6; }
  }
  ctx.fillStyle = open >= 1 ? GOLD : "#7a1020";
  ctx.beginPath(); ctx.arc(0, -s * 0.25, s * (open >= 1 ? 0.13 : 0.08), 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (open >= 1) glow(ctx, x, y - s * 0.25, s * 0.9, "rgba(255,180,90,0.9)", 0.18 + Math.sin(time * 4 + x) * 0.05);
}
function plum(ctx, x, y, s, a = 1) {   // 백매화 — 둥근 잎 다섯
  ctx.save(); ctx.globalAlpha = clamp(a);
  for (let i = 0; i < 5; i++) { const an = (i / 5) * Math.PI * 2 - Math.PI / 2; ctx.fillStyle = "#f7fbff"; ctx.beginPath(); ctx.arc(x + Math.cos(an) * s * 0.55, y + Math.sin(an) * s * 0.55, s * 0.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = "#cfe9ff"; ctx.beginPath(); ctx.arc(x, y, s * 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8c96a"; ctx.beginPath(); ctx.arc(x, y, s * 0.12, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function butterfly(ctx, x, y, t, s = 9, a = 1) {
  const flap = 0.35 + Math.abs(Math.sin(t * 22)) * 0.65;
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = clamp(a);
  for (const sd of [-1, 1]) {
    ctx.fillStyle = FIRE; ctx.beginPath(); ctx.ellipse(sd * s * 0.55 * flap, -s * 0.2, s * 0.6 * flap, s * 0.5, sd * 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.ellipse(sd * s * 0.4 * flap, s * 0.3, s * 0.35 * flap, s * 0.3, -sd * 0.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  glow(ctx, x, y, s * 2.4, "rgba(255,120,60,0.9)", 0.35 * a);
}
function sword(ctx, x, y, len, ang, a = 1) {   // 얼음 검
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = clamp(a);
  const gr = ctx.createLinearGradient(0, 0, len, 0); gr.addColorStop(0, "#dff4ff"); gr.addColorStop(1, ICE);
  ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(len, 0); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#cfe0ee"; ctx.fillRect(-8, -5, 4, 10); ctx.restore();
}

/* ── 바닥 — 피안화 ── */
export function drawDancerGround(ctx, g, M, time) {
  for (const h of g.heroes || []) {
    if (!h || h.map !== M.id) continue;
    const v = dancerView(h);
    if (!v || v.job !== FLAME_ID || !v.fl.length) continue;
    const mine = h.pi === g.mySeat;
    ctx.save(); ctx.globalAlpha = mine ? 1 : 0.75;
    for (const [, x, y, ms] of v.fl) {
      const age = ms / 1000, stage = age < FF.bud ? 0 : clamp((age - FF.bud) / (FF.mature - FF.bud)), left = FF.mature + FF.life - age;
      lily(ctx, x, y, 22, stage, left < FF.wilt ? 1 - left / FF.wilt : 0, time);
    }
    ctx.restore();
  }
}
/* ── 몸 위 — 나비 · 서리거울 · 얼어붙은 적 ── */
export function drawDancerOver(ctx, g, M, time) {
  for (const h of g.heroes || []) {
    if (!h || h.map !== M.id) continue;
    const v = dancerView(h);
    if (!v) continue;
    for (const [x, y, fly] of v.bf || []) butterfly(ctx, x, y, time + x * 0.01, fly ? 9 : 7, fly ? 1 : 0.8);
    if (v.mirror) {
      const M2 = v.mirror, a = 0.7 * (1 - clamp((M2.t - M2.win + 0.15) / 0.15)), base = Math.atan2(M2.ay, M2.ax), span = M2.all ? Math.PI : Math.PI / 3;
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = BLADE; ctx.lineWidth = 3; ctx.shadowColor = ICE; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.ellipse(h.x, h.y - 26, 46, 46 * 0.9, 0, base - span, base + span); ctx.stroke();
      ctx.globalAlpha = a * 0.25; ctx.fillStyle = ICE; ctx.beginPath(); ctx.moveTo(h.x, h.y - 26); ctx.ellipse(h.x, h.y - 26, 46, 41, 0, base - span, base + span); ctx.fill();
      ctx.restore();
    }
  }
  const now = g.t || 0;
  for (const o of g.mobs || []) {
    if (!o || o.map !== M.id || o.dead || !(o.dcIce > now)) continue;
    const r = (o.rad || 16) * 1.3;
    ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = "#bfe7ff"; ctx.strokeStyle = BLADE; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(o.x - r, o.y); ctx.lineTo(o.x - r * 0.7, o.y - r * 2.2); ctx.lineTo(o.x, o.y - r * 2.6); ctx.lineTo(o.x + r * 0.8, o.y - r * 2); ctx.lineTo(o.x + r, o.y); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}

/* ── 몸 — back 이면 몸 뒤, 아니면 몸 앞. ww · hh · top 은 캐릭터 그림 크기(rpgArt drawHero 와 같은 좌표, 발밑이 0) ── */
export function drawDancerHero(ctx, h, ww, hh, top, back, time, view) {
  const v = dancerView(h);
  if (!v) return;
  const sw = v.swing, su = sw ? clamp(sw.t / Math.max(0.1, sw.dur)) : 0, mid = top + hh * 0.5;
  if (v.job === FLAME_ID) {
    if (back && (v.ult > 0 || v.ultCast > 0)) {                       // 화신강림 — 등 뒤 큰 피안화(끝 2초 전부터 접힌다)
      const k = v.ultCast > 0 ? 1 - v.ultCast / 0.8 : clamp(v.ult / 2);
      glow(ctx, 0, top + hh * 0.35, 90 * k, "rgba(255,90,46,0.9)", 0.5 * k);
      lily(ctx, 0, top + hh * 0.42, 70 * k, 1, 0, time, 0.9);
      pfx(ctx, "fl_storm", time, 0, 4, (hh / 120) * k, { a: 0.45 * k });   // 몸을 감아 오르는 홍련 불길
    }
    if (!back && (v.ult > 0 || v.ultCast > 0)) pfx(ctx, "fl_leaf", time, 0, 6, (hh / 80) * (v.ultCast > 0 ? 1 - v.ultCast / 0.8 : clamp(v.ult / 2)), { a: 0.85 });   // 앞으로 도는 꽃잎
    if (back) return;
    const fan = img(view === "back" ? "fan-r" : "fan-l"), fan2 = img("fan-r");
    if (!fan || !fan2) return;
    const S = 30, open = sw ? 1 : 0.55;
    const pose = (side) => {                                         // 손 자리 — 앞 · 뒤는 양손, 옆은 앞손 하나
      const spin = sw ? Math.sin(su * Math.PI) * (side < 0 ? -1.4 : 1.4) * (sw.k === "basic" ? 0.6 : 1) : Math.sin(time * 2 + side) * 0.08;
      return { x: side * ww * 0.27, y: mid + hh * 0.06, a: spin + side * 0.3 };
    }
    const draw = (im, p) => { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(open, 1); ctx.drawImage(im, -S * 0.5, -S * 0.72, S, S * im.naturalHeight / im.naturalWidth); ctx.restore(); };
    if (view === "side") draw(fan, pose(-1));
    else { draw(fan, pose(-1)); draw(fan2, pose(1)); }
    if (sw) glow(ctx, 0, mid, 40, "rgba(255,120,60,0.9)", 0.25 * Math.sin(su * Math.PI));
    return;
  }
  // 011 — 체온 기운(발밑 서리 · 성에 · 흰 잔상) · 설화월백 꽃 고리
  const tier = v.tier || 0;
  if (back) {
    if (v.ult > 0 || v.ultCast > 0) {
      const k = v.ultCast > 0 ? 1 - v.ultCast / 0.8 : clamp(v.ult / 1.5);
      for (let i = 0; i < 6; i++) { const a = time * 0.6 + (i / 6) * Math.PI * 2; plum(ctx, Math.cos(a) * 34, top + hh * 0.33 + Math.sin(a) * 34, 6, 0.85 * k); }
    }
    if (tier >= 5) pfx(ctx, "fr_vortex", time, 0, 4, hh / 110, { a: 0.2 + (tier - 5) * 0.15 });   // −200℃ 부터 몸을 감는 눈보라
    if (tier >= 1) { ctx.save(); ctx.globalAlpha = 0.25 + tier * 0.05; ctx.fillStyle = "#e6f6ff"; ctx.beginPath(); ctx.ellipse(0, -2, 22 + tier * 3, 7 + tier, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    return;
  }
  if (tier >= 7) pfx(ctx, "fr_flake", time % 2.3, 0, -hh * 0.45, hh / 90, { mid: true, a: 0.7 });
  if (tier >= 4) glow(ctx, 0, mid, 30 + tier * 6, tier >= 7 ? "rgba(255,255,255,0.95)" : "rgba(153,224,255,0.9)", 0.12 + (tier - 4) * 0.06 + Math.sin(time * 3) * 0.03);
  if (tier >= 6) for (let i = 0; i < (tier >= 7 ? 7 : 4); i++) { const a = time * 1.3 + i * 1.7; ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = BLADE; ctx.fillRect(Math.cos(a) * ww * 0.4, mid - hh * 0.3 + ((time * 30 + i * 23) % (hh * 0.8)), 2, 2); ctx.restore(); }
  const kat = img("katana"), sh = img("sheath");
  if (!kat || !sh) return;
  const side = view === "side" ? -1 : 1, hx = side * ww * 0.18, hy = mid + hh * 0.1;
  ctx.save();                                                       // 허리의 검집(뒤를 볼 때는 몸이 가린다 — 그래도 끝은 보인다)
  ctx.translate(hx, hy); ctx.rotate(view === "side" ? 0.25 : 0.55);
  ctx.drawImage(sh, -6, -4, 62, 62 * sh.naturalHeight / sh.naturalWidth); ctx.restore();
  if (sw) {                                                         // 베는 동안 칼날을 뽑아 휘두른다
    const a = -2.2 + su * 3.2 * (sw.i % 2 ? -1 : 1) + (sw.i % 2 ? 2.2 : 0);
    ctx.save(); ctx.translate(side * ww * 0.22, mid); ctx.rotate(a); ctx.drawImage(kat, -6, -6, 70, 70 * kat.naturalHeight / kat.naturalWidth); ctx.restore();
    glow(ctx, side * ww * 0.22, mid, 34, "rgba(200,240,255,0.9)", 0.3 * Math.sin(su * Math.PI));
  }
}

/* ── 기술 연출 ── */
const KINDS = {
  sk_dc_ember(ctx, f, t) {
    const u = clamp(t / f.at), x = f.x + (f.tx - f.x) * u, y = f.y + (f.ty - f.y) * u - Math.sin(u * Math.PI) * 18;
    if (t < f.at) { glow(ctx, x, y, 16, "rgba(255,110,50,0.95)", 0.9); ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill(); }
    else { const k = (t - f.at) / 0.25; glow(ctx, f.tx, f.ty, 26 * (1 + k), "rgba(255,90,46,0.9)", 0.8 * (1 - k)); }
  },
  sk_dc_fan(ctx, f, t, sq) {
    const u = clamp((t - f.at * 0.3) / (f.at * 0.9)), fade = 1 - clamp((t - f.at) / 0.3), base = Math.atan2(f.ay, f.ax), span = (f.arc * Math.PI) / 360;
    ctx.save(); ctx.translate(f.x, f.y - 20); ctx.scale(1, sq);
    ctx.globalAlpha = 0.35 * fade; ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, f.r * ease(u), base - span, base + span); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.9 * fade; ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, f.r * ease(u), base - span, base + span); ctx.stroke();
    for (let i = -3; i <= 3; i++) { const a = base + (i / 3) * span; ctx.globalAlpha = 0.5 * fade; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * f.r * ease(u), Math.sin(a) * f.r * ease(u)); ctx.stroke(); }
    ctx.restore();
  },
  sk_dc_wave(ctx, f, t, sq) {
    const u = t - f.delay;
    if (u < 0) return;
    const d = Math.min(f.len, u * f.speed), done = u * f.speed >= f.len, fade = done ? 1 - clamp((u - f.len / f.speed) / 0.2) : 1;
    const x = f.x + f.ax * d, y = f.y + f.ay * d * sq - 24, base = Math.atan2(f.ay * sq, f.ax), ice = f.tone === "ice";
    ctx.save(); ctx.translate(x, y); ctx.rotate(base); ctx.globalAlpha = fade;
    ctx.shadowColor = ice ? ICE : FIRE; ctx.shadowBlur = 14;
    ctx.fillStyle = ice ? BLADE : f.side === 2 ? FIRE : RED;
    const w = f.w / 2;
    ctx.beginPath(); ctx.moveTo(-10, -w); ctx.quadraticCurveTo(16, 0, -10, w); ctx.quadraticCurveTo(4, 0, -10, -w); ctx.fill();
    ctx.strokeStyle = ice ? ICE : GOLD; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    if (!ice) for (let i = 0; i < 3; i++) petal(ctx, x - f.ax * (10 + i * 14), y - f.ay * (10 + i * 14) * sq + (i - 1) * 8, 8, 3, base + i, RED);
    if (ice && f.crys) {                                             // −200℃ 이하 — 지나간 자리에 0.25초 뒤 얼음 결정
      for (let c = 40; c <= d; c += 40) {
        const k = clamp((u - c / f.speed - 0.25) / 0.15), out = 1 - clamp((u - c / f.speed - 0.6) / 0.3);
        if (k <= 0 || out <= 0) continue;
        const cx = f.x + f.ax * c, cy = f.y + f.ay * c * sq;
        ctx.save(); ctx.globalAlpha = out; ctx.fillStyle = "#cfeeff"; ctx.strokeStyle = CRACK; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(cx - 7, cy); ctx.lineTo(cx, cy - 26 * k); ctx.lineTo(cx + 7, cy); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      }
    }
  },
  sk_dc_boom(ctx, f, t, sq) {
    const p = t / f.life, k = ease(p), fade = 1 - p, tone = f.tone;
    if (tone === "spark") { glow(ctx, f.x, f.y - 20, f.r * (0.6 + k), "rgba(255,180,90,0.9)", fade); return; }
    if (tone === "shatter") {
      ring(ctx, f.x, f.y, f.r * k, sq, BLADE, 3, fade);
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; ctx.save(); ctx.globalAlpha = fade; ctx.fillStyle = ICE; ctx.translate(f.x + Math.cos(a) * f.r * k, f.y - 20 + Math.sin(a) * f.r * k * sq); ctx.rotate(a); ctx.fillRect(-6, -2, 12, 4); ctx.restore(); }
      glow(ctx, f.x, f.y - 20, f.r, "rgba(200,240,255,0.95)", fade * 0.7); return;
    }
    const big = tone === "burn" ? 1 : tone === "burnLow" ? 0.6 : 0.8;
    glow(ctx, f.x, f.y - 14, f.r * (0.7 + k * 0.5), tone === "bloom" ? "rgba(255,70,70,0.9)" : "rgba(255,110,46,0.95)", fade * big);
    ring(ctx, f.x, f.y, f.r * k, sq, tone === "bloom" ? "#ff6a7a" : GOLD, 2.5, fade * big);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + f.x; petal(ctx, f.x + Math.cos(a) * f.r * k * 0.8, f.y - 10 + Math.sin(a) * f.r * k * 0.8 * sq - k * 12, 10 * fade + 2, 3, a, i % 2 ? RED : FIRE); }
  },
  sk_dc_pillar(ctx, f, t, sq) {
    const p = t / f.life, up = ease(p * 2.5), fade = 1 - clamp((p - 0.4) / 0.6), H = 220 * up, w = f.r * 0.55;
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = fade;
    const gr = ctx.createLinearGradient(0, f.y, 0, f.y - H); gr.addColorStop(0, "rgba(255,90,46,0.95)"); gr.addColorStop(0.6, "rgba(255,180,90,0.7)"); gr.addColorStop(1, "rgba(255,230,160,0)");
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(f.x - w, f.y); ctx.quadraticCurveTo(f.x - w * 0.6, f.y - H * 0.6, f.x, f.y - H); ctx.quadraticCurveTo(f.x + w * 0.6, f.y - H * 0.6, f.x + w, f.y); ctx.fill();
    ctx.restore();
    ring(ctx, f.x, f.y, f.r * ease(p * 2), sq, GOLD, 3, fade);
  },
  sk_dc_cross(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f, p = t / f.life;
    for (const sd of [-1, 1]) { ctx.save(); ctx.globalAlpha = 1 - p; ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(h.x + sd * 10, h.y - 34, 26 * ease(p * 2), sd < 0 ? Math.PI * 0.6 : -Math.PI * 0.4, sd < 0 ? Math.PI * 1.4 : Math.PI * 0.4); ctx.stroke(); ctx.restore(); }
  },
  sk_dc_stem(ctx, f, t, sq) {
    const p = t / f.life;
    ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5; ctx.globalAlpha = 1 - clamp((p - 0.6) / 0.4);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + Math.cos(a) * f.r * ease(p * 1.6), f.y + Math.sin(a) * f.r * ease(p * 1.6) * sq); ctx.stroke(); }
    ctx.restore();
  },
  sk_dc_whirl(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f, fade = 1 - clamp((t - f.life + 0.25) / 0.25);
    ring(ctx, h.x, h.y - 6, f.r, sq, GOLD, 3, 0.8 * fade);                          // 바깥 테두리만 밝게 — 적의 예고가 보이게
    for (let i = 0; i < 14; i++) { const a = t * 9 + (i / 14) * Math.PI * 2, r = f.r * (0.55 + 0.4 * ((i * 7) % 5) / 5); petal(ctx, h.x + Math.cos(a) * r, h.y - 20 + Math.sin(a) * r * sq, 11, 4, a + Math.PI / 2, i % 2 ? RED : FIRE); }
  },
  sk_dc_close(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f, p = t / f.life;
    glow(ctx, h.x, h.y - 32, 40 * (1 - p) + 10, "rgba(255,210,122,0.95)", 1 - p);
  },
  sk_dc_phoenix(ctx, f, t, sq) {
    const u = t - f.delay;
    if (u < 0) { const k = clamp(t / f.delay); glow(ctx, f.x, f.y - 50, 60 * k, "rgba(255,90,46,0.9)", 0.6 * k); return; }
    const d = Math.min(f.len, u * f.speed), x = f.x + f.ax * d, y = f.y + f.ay * d * sq - 36, base = Math.atan2(f.ay * sq, f.ax), fade = d >= f.len ? 1 - clamp((u - f.len / f.speed) / 0.4) : 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(base); ctx.globalAlpha = fade;
    const flap = Math.sin(u * 16) * 0.3;
    for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) petal(ctx, -i * 4, 0, f.w * 0.5 - i * 3, 6, sd * (1.9 + flap - i * 0.12), i % 2 ? FIRE : RED);
    for (let i = 0; i < 5; i++) petal(ctx, -6, 0, 40 + i * 6, 4, Math.PI + (i - 2) * 0.12, i % 2 ? GOLD : FIRE);
    ctx.restore();
    glow(ctx, x, y, f.w * 0.7, "rgba(255,110,46,0.95)", 0.6 * fade);
  },
  sk_dc_petals(ctx, f, t) {
    const u = clamp(t / f.move);
    for (let i = 0; i < 16; i++) { const k = i / 16, x = f.x + (f.x1 - f.x) * Math.min(u, k), y = f.y + (f.y1 - f.y) * Math.min(u, k); petal(ctx, x + Math.sin(i * 3) * 12, y - 30 + Math.cos(i * 5) * 14, 9, 3, i + t * 6, i % 2 ? RED : FIRE); }
    if (t < f.boom) { ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = "#ff9b7a"; ctx.beginPath(); ctx.ellipse(f.x, f.y - 34, 13, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); if (f.emp) { ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = "#ff9b7a"; ctx.beginPath(); ctx.ellipse(f.x1, f.y1 - 34, 13, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); } }
  },
  sk_dc_fans(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f, fan = img("fan-l");
    if (t < f.wing - 0.3 && fan) {
      const out = t < f.from ? t / f.from : t < f.from + f.span ? 1 : 1 - clamp((t - f.from - f.span) / 0.5);
      for (const sd of [-1, 1]) {
        const a = t * 7 * sd + (sd < 0 ? Math.PI : 0), r = 170 * out;
        const x = h.x + Math.cos(a) * r, y = h.y - 30 + Math.sin(a) * r * sq;
        ctx.save(); ctx.translate(x, y); ctx.rotate(t * 18 * sd); ctx.drawImage(fan, -18, -14, 36, 27); ctx.restore();
        glow(ctx, x, y, 30, "rgba(255,120,60,0.9)", 0.4);
      }
    }
    if (t >= f.wing - 0.1) {
      const p = clamp((t - f.wing + 0.1) / 0.5), base = Math.atan2(f.ay, f.ax), span = (f.arc * Math.PI) / 360;
      ctx.save(); ctx.translate(h.x, h.y - 20); ctx.scale(1, sq); ctx.globalAlpha = 1 - p;
      for (const sd of [-1, 1]) for (let i = 0; i < 9; i++) petal(ctx, 0, 0, f.r * ease(p * 2) * (1 - i * 0.05), 10, base + sd * span * (i / 9), i % 2 ? GOLD : RED);
      ctx.restore();
    }
  },
  sk_dc_ring(ctx, f, t, sq) {
    const pre = f.at || 0, u = t - pre;
    if (u < 0) { const k = clamp(t / Math.max(0.1, pre)); ring(ctx, f.x, f.y, f.r * k, sq, f.tone === "ice" ? ICE : GOLD, 1, 0.4); return; }
    const p = clamp(u / Math.max(0.2, f.life - pre)), k = ease(p);
    if (f.tone === "ice") {
      ring(ctx, f.x, f.y, f.r * k, sq, BLADE, 4, 1 - p);
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; plum(ctx, f.x + Math.cos(a) * f.r * k, f.y + Math.sin(a) * f.r * k * sq, 7, 1 - p); }
      if ((f.tier || 0) >= 7) glow(ctx, f.x, f.y - 30, f.r * 1.6, "rgba(255,255,255,0.9)", 0.4 * (1 - p));
      return;
    }
    ring(ctx, f.x, f.y, f.r * k, sq, GOLD, 3, 1 - p);
    glow(ctx, f.x, f.y - 20, f.r * k, "rgba(255,90,46,0.9)", 0.5 * (1 - p));
  },
  sk_dc_cut(ctx, f, t, sq) {
    const u = clamp((t - f.at * 0.4) / (f.at * 0.8)), fade = 1 - clamp((t - f.at) / 0.25), base = Math.atan2(f.ay, f.ax), span = Math.min(Math.PI, (f.arc * Math.PI) / 360);
    const dir = f.side % 2 ? -1 : 1, a0 = base - span * dir, a1 = a0 + 2 * span * dir * ease(u);
    ctx.save(); ctx.translate(f.x, f.y - 24); ctx.scale(1, sq * 1.2);
    ctx.shadowColor = ICE; ctx.shadowBlur = 12; ctx.globalAlpha = fade; ctx.strokeStyle = BLADE; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, f.r * 0.85, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke();
    ctx.strokeStyle = ICE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, f.r * 0.7, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke();
    ctx.restore();
  },
  sk_dc_dance(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f;
    for (let i = 0; i < f.n; i++) {
      const at = (f.span * i) / f.n, k = (t - at) / 0.18;
      if (k < 0 || k > 1.4) continue;
      const a = i * 2.4;
      ctx.save(); ctx.translate(h.x, h.y - 24); ctx.scale(1, sq * 1.2); ctx.globalAlpha = 1 - clamp(k - 0.4); ctx.strokeStyle = BLADE; ctx.lineWidth = 4; ctx.shadowColor = ICE; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(0, 0, f.r * 0.85, a, a + 2.2 * ease(k)); ctx.stroke(); ctx.restore();
    }
    if (t >= f.moon - 0.1) { const p = clamp((t - f.moon + 0.1) / 0.4); ring(ctx, h.x, h.y - 10, f.mr * ease(p), sq, BLADE, 6, 1 - p); glow(ctx, h.x, h.y - 20, f.mr, "rgba(230,248,255,0.9)", 0.4 * (1 - p)); }
  },
  sk_dc_icebloom(ctx, f, t, sq) {
    if (t < f.at) {
      const k = clamp((t - 0.1) / (f.at - 0.1));
      ctx.save(); ctx.strokeStyle = ICE; ctx.lineWidth = 2; ctx.globalAlpha = 0.8;
      for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + Math.cos(a) * f.r * k, f.y + Math.sin(a) * f.r * k * sq); ctx.stroke(); }
      ctx.restore(); ring(ctx, f.x, f.y, f.r, sq, ICE, 1, 0.35 * k); return;
    }
    const p = clamp((t - f.at) / (f.life - f.at)), fade = 1 - p;
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; ctx.save(); ctx.globalAlpha = 0.3 * fade; ctx.fillStyle = "#eef8ff"; ctx.beginPath(); ctx.ellipse(f.x + Math.cos(a) * f.r * 0.55, f.y + Math.sin(a) * f.r * 0.55 * sq, f.r * 0.45, f.r * 0.45 * sq, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    ring(ctx, f.x, f.y, f.r, sq, BLADE, 4, fade);
    glow(ctx, f.x, f.y - 10, f.r, "rgba(200,240,255,0.9)", 0.5 * fade);
  },
  sk_dc_shard(ctx, f, t) {
    const u = clamp(t / f.life), x = f.x + (f.tx - f.x) * u, y = f.y + (f.ty - f.y) * u;
    for (let i = 0; i < 4; i++) sword(ctx, x - i * 6, y + (i - 1.5) * 6, 18, Math.atan2(f.ty - f.y, f.tx - f.x), 1 - u * 0.5);
  },
  sk_dc_rain(ctx, f, t, sq) {
    const fade = 1 - clamp((t - f.boom) / 0.6);
    ring(ctx, f.x, f.y, f.r, sq, ICE, 1.5, 0.5 * fade);
    for (const s of f.sw) {
      const pre = clamp(t / 0.5);
      plum(ctx, s.x, s.y - 150, 8 * pre, 0.9 * fade * (t < s.at ? 1 : 0.5));
      if (t < s.at - 0.3) { ring(ctx, s.x, s.y, f.sr * pre, sq, BLADE, 1, 0.3); continue; }
      const k = clamp((t - s.at + 0.3) / 0.3);
      if (k < 1) sword(ctx, s.x, s.y - 150 + 150 * k, 46, Math.PI / 2, 1);
      else { ctx.save(); ctx.globalAlpha = fade; ctx.strokeStyle = BLADE; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x, s.y - 40); ctx.stroke(); ctx.restore(); }
      if (k >= 1 && t < s.at + 0.2) glow(ctx, s.x, s.y, f.sr, "rgba(200,240,255,0.9)", 0.6);
    }
    if (t >= f.boom) { const p = clamp((t - f.boom) / 0.6); ring(ctx, f.x, f.y, f.r * ease(p * 1.5), sq, BLADE, 5, 1 - p); glow(ctx, f.x, f.y - 20, f.r, "rgba(220,246,255,0.95)", 0.6 * (1 - p)); }
  },
  sk_dc_execute(ctx, f, t) {
    if (t < f.dash + 0.15) { ctx.save(); ctx.globalAlpha = 0.7; ctx.strokeStyle = BLADE; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(f.hx, f.hy - 30); ctx.lineTo(f.hx + (f.px - f.hx) * clamp(t / f.dash), f.hy - 30 + (f.py - f.hy) * clamp(t / f.dash)); ctx.stroke(); ctx.restore(); }
    if (t >= f.dash && t < f.at) {                                    // 상처를 따라 번지는 얼음
      const k = clamp((t - f.dash) / (f.at - f.dash));
      ctx.save(); ctx.strokeStyle = ICE; ctx.lineWidth = 2; ctx.globalAlpha = 0.9;
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(f.x, f.y - 24); ctx.lineTo(f.x + Math.cos(a) * 30 * k, f.y - 24 + Math.sin(a) * 30 * k); ctx.stroke(); }
      ctx.restore(); glow(ctx, f.x, f.y - 24, 30 * k + 10, "rgba(153,224,255,0.9)", 0.5);
    }
  },
  sk_dc_mist(ctx, f, t) {
    const u = clamp(t / f.move), fade = 1 - clamp((t - f.move) / f.trail);
    for (let i = 0; i < 10; i++) { const k = (i / 10) * u; glow(ctx, f.x + (f.x1 - f.x) * k, f.y - 26 + (f.y1 - f.y) * k, 22, "rgba(230,246,255,0.9)", 0.35 * fade); }
    if (t >= f.hit && t < f.hit + 0.25) { ctx.save(); ctx.globalAlpha = 1 - (t - f.hit) / 0.25; ctx.strokeStyle = BLADE; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(f.x, f.y - 26); ctx.lineTo(f.x1, f.y1 - 26); ctx.stroke(); ctx.restore(); }
  },
  sk_dc_iai(ctx, f, t, sq) {
    const tier = f.tier || 0;
    if (t >= f.from && t < f.to + 0.1) { ctx.save(); ctx.globalAlpha = 0.8; ctx.strokeStyle = BLADE; ctx.lineWidth = 5; ctx.shadowColor = ICE; ctx.shadowBlur = 14; ctx.beginPath(); ctx.moveTo(f.x, f.y - 26); ctx.lineTo(f.x + (f.x1 - f.x) * clamp((t - f.from) / (f.to - f.from)), f.y - 26 + (f.y1 - f.y) * clamp((t - f.from) / (f.to - f.from))); ctx.stroke(); ctx.restore(); }
    if (tier >= 1 && t >= f.to) { ctx.save(); ctx.globalAlpha = 0.25 * (1 - clamp((t - f.at) / 0.6)); ctx.fillStyle = "#e6f6ff"; ctx.lineWidth = f.w * sq; ctx.strokeStyle = "#e6f6ff"; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x1, f.y1); ctx.stroke(); ctx.restore(); }   // 0℃ 부터 길에 서리
    if (t >= f.to && t < f.at + 0.3) {                               // 흰 선 — 시전 온도 줄 수(판정은 경로 안만)
      const k = clamp((t - f.to) / (f.at - f.to)), px = -f.ay, py = f.ax, n = f.n, spread = n >= 24 ? f.w * 2.2 : f.w * 0.5, fade = t > f.at ? 1 - (t - f.at) / 0.3 : 1;
      for (let i = 0; i < n; i++) {
        const o = n === 1 ? 0 : (i / (n - 1) - 0.5) * spread, tilt = n === 1 ? 0 : ((i * 37) % 11 - 5) * 0.012, ex = f.x1 + f.ax * 40, ey = f.y1 + f.ay * 40 * sq;
        ctx.save(); ctx.globalAlpha = fade * (0.4 + 0.6 * clamp(k * n - i * 0.6)); ctx.strokeStyle = BLADE; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(f.x - f.ax * 40 + px * o, f.y - 26 - f.ay * 40 * sq + py * o * sq + tilt * 100); ctx.lineTo(ex + px * o, ey - 26 + py * o * sq - tilt * 100); ctx.stroke(); ctx.restore();
      }
    }
    if (t >= f.at) {                                                  // 납도 — 일제히 파쇄
      const p = clamp((t - f.at) / 0.6);
      for (let i = 0; i <= 6; i++) { const k = i / 6, x = f.x + (f.x1 - f.x) * k, y = f.y + (f.y1 - f.y) * k; glow(ctx, x, y - 20, f.w * 0.6, "rgba(220,246,255,0.95)", 0.6 * (1 - p)); }
      if (tier >= 5) { ctx.save(); ctx.globalAlpha = 1 - p; ctx.strokeStyle = CRACK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(f.x, f.y); for (let i = 1; i <= 8; i++) ctx.lineTo(f.x + (f.x1 - f.x) * (i / 8) + Math.sin(i * 7) * 10, f.y + (f.y1 - f.y) * (i / 8) + Math.cos(i * 5) * 6); ctx.stroke(); ctx.restore(); }
      if (tier >= 6) glow(ctx, f.x1, f.y1 - 20, 90, "rgba(230,248,255,0.95)", 0.8 * (1 - p));
    }
  },
};
/* ── pixelfx 겹 — 코드 도형 위에 크게 겹친다. 판정 시각(at · boom …)에 맞춘다 ── */
const pos = (f, d, sq) => [f.x + f.ax * d, f.y + f.ay * d * sq];
const LAYER = {
  sk_dc_ember(ctx, f, t) {
    const u = clamp(t / f.at), x = f.x + (f.tx - f.x) * u, y = f.y + (f.ty - f.y) * u - Math.sin(u * Math.PI) * 18;
    if (t < f.at) pfx(ctx, "fl_bolt", t, x, y, 0.75, { rot: Math.atan2(f.ty - f.y, f.tx - f.x), mid: true });
    else { pfx(ctx, "fl_cross", t - f.at, f.tx, f.ty, 0.75, { mid: true, fy: f.side === 1 }); pfx(ctx, "fl_slash", t - f.at, f.tx, f.ty, 0.6, { mid: true, fx: f.side === 1 }); }
  },
  sk_dc_fan(ctx, f, t, sq) {
    const [x, y] = pos(f, f.r * 0.45, sq), o = aimOpt(f.ax, f.ay, sq);
    pfx(ctx, "fl_slash", t - f.at * 0.3, x, y - 20, f.r / 120, { ...o, mid: true });
    pfx(ctx, "fl_breath", t, f.x, f.y - 20, f.r / 150, { ...o, a: 0.85 * (1 - clamp((t - f.at) / 0.3)) });
    pfx(ctx, "fl_cross", t - f.at, x, y - 20, f.r / 90, { mid: true });
  },
  sk_dc_wave(ctx, f, t, sq) {
    const u = t - f.delay;
    if (u < 0) return;
    const d = Math.min(f.len, u * f.speed), [x, y0] = pos(f, d, sq), y = y0 - 24, o = aimOpt(f.ax, f.ay, sq), ice = f.tone === "ice";
    const fade = u * f.speed >= f.len ? 1 - clamp((u - f.len / f.speed) / 0.25) : 1;
    pfx(ctx, ice ? "fr_lance" : "fl_bolt", u, x, y, f.w / (ice ? 34 : 30), { rot: Math.atan2(f.ay * sq, f.ax), mid: true, a: fade });
    pfx(ctx, ice ? "fr_slash" : "fl_slash", (u * 0.6) % 0.4, x, y, f.w / 55, { ...o, mid: true, a: fade, fy: f.side === 1 });
    if (ice && f.crys) pfx(ctx, "fr_spikes", u - 0.2, f.x, f.y, Math.min(f.len, 260) / 230, { ...o, a: 0.9 });
  },
  sk_dc_boom(ctx, f, t, sq) {
    const tone = f.tone;
    if (tone === "spark") { pfx(ctx, "fl_cross", t, f.x, f.y - 20, 0.6, { mid: true, fx: f.x % 2 > 1 }); return; }
    if (tone === "shatter") { pfx(ctx, "fr_shatter", t, f.x - f.r * 0.3, f.y, f.r / 70); pfx(ctx, "fr_flake", t, f.x, f.y - 20, f.r / 50, { mid: true }); pfx(ctx, "fr_cross", t, f.x, f.y - 24, f.r / 60, { mid: true }); return; }
    if (tone === "bloom") { pfx(ctx, "fl_firework", t * 1.6, f.x, f.y - 30, f.r / 85, { mid: true }); pfx(ctx, "fl_bloom", 0.6 + t * 2, f.x, f.y, f.r / 70, { a: 0.9 }); return; }
    const big = tone === "burn" ? 1 : 0.7;
    pfx(ctx, "fl_firework", t * 1.8, f.x, f.y - 30, (f.r / 80) * big, { mid: true });
    pfx(ctx, "fl_ring", t * 1.5, f.x, f.y, (f.r / 100) * big, { sy: sq / 0.6, a: 0.9 });
    pfx(ctx, "fl_storm", t, f.x, f.y, (f.r / 120) * big, { a: 0.7 * (1 - clamp(t / 0.5)) });
  },
  sk_dc_pillar(ctx, f, t) {
    pfx(ctx, "fl_pillar", t, f.x, f.y, f.r / 75);
    pfx(ctx, "fl_storm", t, f.x, f.y, f.r / 70, { a: 0.6 * (1 - clamp(t / 0.8)) });
  },
  sk_dc_cross(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f;
    pfx(ctx, "fl_cross", t, h.x, h.y - 34, 1.5, { mid: true });
    pfx(ctx, "fl_cross", t - 0.06, h.x, h.y - 34, 1.5, { mid: true, fx: true });
    pfx(ctx, "fl_leaf", t, h.x, h.y, 1.2, { a: 1 - t / f.life });
  },
  sk_dc_stem(ctx, f, t) { pfx(ctx, "fl_bloom", t * 1.4, f.x, f.y, 1.1); },
  sk_dc_whirl(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f, fade = 1 - clamp((t - f.life + 0.25) / 0.25);
    pfx(ctx, "fl_leaf", t, h.x, h.y + 4, f.r / 48, { a: fade, sy: 0.85 });
    pfx(ctx, "fl_storm", t, h.x, h.y, f.r / 95, { a: 0.55 * fade });
    pfx(ctx, "fl_spin", t % 0.35, h.x, h.y - 20, f.r / 88, { mid: true, a: fade, fx: Math.floor(t / 0.35) % 2 === 1 });
  },
  sk_dc_close(ctx, f, t, sq, g) { const h = heroOf(g, f) || f; pfx(ctx, "fl_out", t, h.x, h.y, 1.4); pfx(ctx, "fl_firework", t * 2 + 0.3, h.x, h.y - 40, 0.9, { mid: true }); },
  sk_dc_phoenix(ctx, f, t, sq, g) {
    const u = t - f.delay, h = heroOf(g, f) || f;
    if (u < 0) { pfx(ctx, "fl_storm", t, h.x, h.y, 1.4, { a: clamp(t / f.delay) }); pfx(ctx, "fl_leaf", t, h.x, h.y, 1.6); return; }
    const d = Math.min(f.len, u * f.speed), [x, y0] = pos(f, d, sq), y = y0 - 36, end = u - f.len / f.speed, fade = end > 0 ? 1 - clamp(end / 0.4) : 1;
    pfx(ctx, "fl_bolt", u, x, y, f.w / 30, { rot: Math.atan2(f.ay * sq, f.ax), mid: true, a: fade });
    pfx(ctx, "fl_breath", u, x, y, f.w / 60, { ...aimOpt(-f.ax, -f.ay, sq), a: 0.7 * fade });
    if (end > 0) pfx(ctx, "fl_firework", end * 1.6, x, y, f.w / 60, { mid: true });
  },
  sk_dc_petals(ctx, f, t) {
    pfx(ctx, "fl_out", t, f.x, f.y, 1.5);
    pfx(ctx, "fl_in", t - f.move * 0.6, f.x1, f.y1, 1.5);
    const u = clamp(t / f.move); pfx(ctx, "fl_leaf", t, f.x + (f.x1 - f.x) * u, f.y + (f.y1 - f.y) * u, 1.1, { a: 1 - clamp((t - f.move) / 0.3) });
    if (t >= f.boom) pfx(ctx, "fl_firework", (t - f.boom) * 2, f.x, f.y - 30, f.r / 80, { mid: true });
  },
  sk_dc_fans(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f;
    if (t < f.wing) { pfx(ctx, "fl_spin", t % 0.3, h.x, h.y - 24, 1.8, { mid: true, fx: Math.floor(t / 0.3) % 2 === 1 }); pfx(ctx, "fl_leaf", t, h.x, h.y, 2.2, { a: 0.8 }); }
    else {
      const o = aimOpt(f.ax, f.ay, sq), u = t - f.wing;
      pfx(ctx, "fl_breath", u, h.x, h.y - 24, f.r / 140, o);
      pfx(ctx, "fl_firework", u * 1.6, h.x + f.ax * f.r * 0.5, h.y - 30 + f.ay * f.r * 0.5 * sq, f.r / 110, { mid: true });
    }
  },
  sk_dc_ring(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f, pre = f.at || 0, u = t - pre;
    if (f.tone === "ice") {
      if (u < 0) { pfx(ctx, "fr_vortex", t, h.x, h.y, 1.4, { a: clamp(t / Math.max(0.1, pre)) }); return; }
      pfx(ctx, "fr_nova", u, f.x, f.y, f.r / 140, { sy: sq / 0.6, a: 0.85 });
      pfx(ctx, "fr_flake", u, f.x, f.y - 30, f.r / 110, { mid: true, a: 0.75 });
      if ((f.tier || 0) >= 7) pfx(ctx, "fr_vortex", u, f.x, f.y, f.r / 70, { a: 0.7 * (1 - clamp(u / 0.7)) });
      return;
    }
    pfx(ctx, "fl_ring", t * 1.4, f.x, f.y, f.r / 85, { sy: sq / 0.6 });
    pfx(ctx, "fl_storm", t, h.x, h.y, 1.8, { a: 0.8 * (1 - clamp(t / f.life)) });
    pfx(ctx, "fl_firework", t * 1.4, h.x, h.y - 60, f.r / 90, { mid: true });
  },
  sk_dc_cut(ctx, f, t, sq) {
    const [x, y] = pos(f, f.r * 0.4, sq), o = aimOpt(f.ax, f.ay, sq);
    pfx(ctx, "fr_slash", t - f.at * 0.4, x, y - 24, f.r / 52, { ...o, mid: true, fy: f.side % 2 === 1 });
    if (f.side === 2) pfx(ctx, "fr_cross", t - f.at * 0.6, x, y - 24, f.r / 70, { mid: true });
  },
  sk_dc_dance(ctx, f, t, sq, g) {
    const h = heroOf(g, f) || f;
    for (let i = 0; i < f.n; i++) {
      const at = (f.span * i) / f.n, a = i * 2.4;
      if (t < at || t > at + 0.5) continue;
      pfx(ctx, i % 2 ? "fr_slash" : "fr_flurry", t - at, h.x + Math.cos(a) * f.r * 0.45, h.y - 24 + Math.sin(a) * f.r * 0.45 * sq, f.r / 70, { mid: true, rot: a, fy: i % 2 === 1 });
    }
    if (t >= f.moon - 0.1) { const u = t - f.moon + 0.1; pfx(ctx, "fr_spin", u, h.x, h.y - 10, f.mr / 85, { mid: true }); pfx(ctx, "fr_nova", u, h.x, h.y, f.mr / 130, { sy: sq / 0.6 }); }
  },
  sk_dc_icebloom(ctx, f, t, sq) {
    if (t < f.at) { pfx(ctx, "fr_crystal", t, f.x, f.y, 1.3, { a: clamp(t / f.at) }); return; }
    const u = t - f.at;
    pfx(ctx, "fr_nova", u, f.x, f.y, f.r / 120, { sy: sq / 0.6, a: 0.85 });
    pfx(ctx, "fr_flake", u, f.x, f.y - 20, f.r / 85, { mid: true, a: 0.8 });
  },
  sk_dc_shard(ctx, f, t) {
    const u = clamp(t / f.life);
    pfx(ctx, "fr_lance", t, f.x + (f.tx - f.x) * u, f.y + (f.ty - f.y) * u, 0.7, { rot: Math.atan2(f.ty - f.y, f.tx - f.x), mid: true });
  },
  sk_dc_rain(ctx, f, t, sq) {
    if (t < f.boom) pfx(ctx, "fr_star", t % 2, f.x, f.y, f.r / 100, { a: 0.9 });
    for (const s of f.sw) { pfx(ctx, "fr_icicle", t - s.at + 0.5, s.x, s.y, f.sr / 45); pfx(ctx, "fr_shatter", t - s.at, s.x - f.sr * 0.3, s.y, f.sr / 70, { a: 0.9 }); }
    if (t >= f.boom) { pfx(ctx, "fr_nova", t - f.boom, f.x, f.y, f.r / 115, { sy: sq / 0.6 }); pfx(ctx, "fr_flake", t - f.boom, f.x, f.y - 30, f.r / 55, { mid: true }); }
  },
  sk_dc_execute(ctx, f, t, sq) {
    const ax = f.px - f.hx, ay = f.py - f.hy, d = Math.hypot(ax, ay) || 1;
    pfx(ctx, "fr_thrust", t, f.hx, f.hy - 30, Math.max(0.8, d / 150), { ...aimOpt(ax / d, ay / d / (sq || 1), sq) });
    if (t >= f.dash) pfx(ctx, "fr_crystal", t, f.x, f.y - 10, 1.2, { a: 1 - clamp((t - f.at) / 0.2) });
  },
  sk_dc_mist(ctx, f, t) {
    pfx(ctx, "fr_out", t, f.x, f.y, 1.6);
    pfx(ctx, "fr_in", t - f.move * 0.5, f.x1, f.y1, 1.6);
    if (t >= f.hit) { const dx = f.x1 - f.x, dy = f.y1 - f.y, d = Math.hypot(dx, dy) || 1; pfx(ctx, "fr_line", t - f.hit, (f.x + f.x1) / 2, (f.y + f.y1) / 2 - 26, Math.max(0.5, d / 300), { rot: Math.atan2(dy, dx), sy: 1.4, mid: true }); }
  },
  sk_dc_iai(ctx, f, t, sq) {
    const tier = f.tier || 0, dx = f.x1 - f.x, dy = f.y1 - f.y, d = Math.hypot(dx, dy) || 1, rot = Math.atan2(dy, dx), mx = (f.x + f.x1) / 2, my = (f.y + f.y1) / 2 - 26;
    if (t >= f.from && t < f.to + 0.3) { pfx(ctx, "fr_out", t - f.from, f.x, f.y, 1.5); pfx(ctx, "fr_in", t - f.to + 0.2, f.x1, f.y1, 1.5); }
    if (t >= f.to) {
      const lines = Math.min(3, 1 + Math.floor(f.n / 8));   // 시전 온도가 낮을수록 줄이 늘어난다(가는 흰 선은 코드가 따로 긋는다)
      for (let i = 0; i < lines; i++) pfx(ctx, "fr_line", t - f.to - i * 0.05, mx, my + (i - (lines - 1) / 2) * f.w * 0.3 * sq, d / 330, { rot: rot + (i - (lines - 1) / 2) * 0.03, sy: 0.7, mid: true, a: 0.75 });
    }
    if (t >= f.at) {
      const u = t - f.at;
      for (let i = 0; i <= 4; i++) { const k = i / 4; pfx(ctx, "fr_shatter", u - i * 0.03, f.x + dx * k - 20, f.y + dy * k, f.w / 110, { a: 0.85 }); }
      if (tier >= 5) pfx(ctx, "fr_nova", u, f.x1, f.y1, 1.2 + tier * 0.1, { sy: sq / 0.6 });
      if (tier >= 6) pfx(ctx, "fr_flake", u, f.x1, f.y1 - 30, 1.6, { mid: true, a: 0.8 });
    }
  },
};
export function drawDancerFx(ctx, f, p, sq, g) {
  const fn = KINDS[f.kind]; if (!fn) return false;
  warmDancer();
  const t = clamp(p) * f.life;
  ctx.save();
  try { fn(ctx, f, t, sq, g); } finally { ctx.restore(); }
  const L = LAYER[f.kind];
  if (L) { ctx.save(); try { L(ctx, f, t, sq, g); } finally { ctx.restore(); } }
  return true;
}
// 땅에 깔리는 연출 — 몸보다 먼저
export const DANCER_GROUND = ["sk_dc_stem", "sk_dc_icebloom", "sk_dc_rain"];

/* ── 칸 아이콘 — 첫 시험용 코드 그림(기술 이름 첫 글자 · 직업 색). 그림 시트가 오면 바꾼다 ── */
const ICON_CACHE = {};
export function dancerIconStyle(job, s, size = 48) {
  const id = `${job}:${s}`;
  if (!ICON_CACHE[id] && typeof document !== "undefined") {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const x = c.getContext("2d"), fl = job === FLAME_ID;
    const gr = x.createLinearGradient(0, 0, 64, 64); gr.addColorStop(0, fl ? "#4a1418" : "#1c2d44"); gr.addColorStop(1, fl ? "#7a2a1c" : "#33557a");
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    x.strokeStyle = fl ? GOLD : ICE; x.globalAlpha = 0.7; x.lineWidth = 2; x.strokeRect(3, 3, 58, 58); x.globalAlpha = 1;
    const D = (fl ? FL_SKILLS : FR_SKILLS)[s], name = s === "fire" ? (fl ? "홍" : "월") : D ? D.name.slice(0, 2) : "?";
    x.fillStyle = fl ? "#ffe3cf" : BLADE; x.font = `bold ${name.length > 1 ? 22 : 30}px 'Do Hyeon', sans-serif`; x.textAlign = "center"; x.textBaseline = "middle";
    x.shadowColor = fl ? FIRE : ICE; x.shadowBlur = 8;
    x.fillText(name, 32, 34);
    ICON_CACHE[id] = c.toDataURL();
  }
  return { width: size, height: size, backgroundImage: ICON_CACHE[id] ? `url(${ICON_CACHE[id]})` : undefined, backgroundSize: "cover", borderRadius: 4 };
}
export const tierColor = (t) => (t >= 7 ? "#ffffff" : t >= 5 ? "#cfeeff" : t >= 2 ? ICE : t === 1 ? "#bfe0f0" : "#f0dcb4");
export { TI as DANCER_TIERS, FROST_ID as DANCER_FROST };
