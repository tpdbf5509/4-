/* ── 히든 직업 Engineer 003(엔지니어) 그리기(11월 17일) ─────────────
   판정은 하지 않는다. 시각 · 크기는 연출에 실려 온 판정 수치(engineerData.js 에서 나온 값)로 맞춘다 — 보이는 범위와 실제 판정이 같다.
   연출은 직접 그린 도트 시트(hidden-jobs/engineer/px/*.webp, engineerPxData.js)로만 그린다(Gambler 002 와 같은 방식).
   코드로 그리는 것은 예고 · 범위를 보이는 1px 선뿐이다. 시트를 못 불러오면 그 연출은 범위 선만 남는다.
   픽셀 그림은 정수 배로만 키운다(보통 2배). 연마 합계 색(청록 · 청백 · 금빛 윤곽)은 기계 시트의 줄로 고른다.
   연출 종류: sk_en_pulse · hit(펄스 발진) · zap(기계 사격) · place · fold(터렛 · 드론 · 수호자) · hexsum(드론 소환) · pad · punch · boom(수호자)
              · magnet(자기장 포획) · rail(직선 레일포) · oc · heat(오버클럭 · 과열) · orbit(궤도 섬멸 명령).
   설치물 몸(터렛 · 드론 · 수호자)은 연출이 아니라 상태(engineerView(h).units)라 rpgArt 가 사람 · 몹과 앞뒤를 맞춰 drawEngineerUnit 으로 그린다 */
import { ENGINEER_COLORS as C, EN_TURRET as TU, EN_MECH as MC, EN_DRONE as DR, EN_MARK as MK, EN_BLAST as BL, EN_SWARM as SW, EN_HYPER as HY } from "./engineerData.js";
import { engineerView } from "./engineerJob.js";
import { ENGINEER_PX_SRC, ENGINEER_PX, ENGINEER_TWIN, ENGINEER_PFX, ENGINEER_PFX2, ENGINEER_HYPER, ENGINEER_ICON, EN_TWIN_ICON, EN_HYPER_ICON } from "./engineerPxData.js";
const SH = { ...ENGINEER_PX, ...ENGINEER_TWIN, ...ENGINEER_HYPER };   // 패러독스 쌍포 시트도 같은 도구로 그린다
const PF = { ...ENGINEER_PFX, ...ENGINEER_PFX2 };   // pixelfx 시트(12월 4일 쌍포 신규 스킬 것 포함)

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const K = 2;
// 군중·연출 줄이기에서 장식 잔상만 덜고 공격 본체·예고선은 남긴다.
let DETAIL = 1;
const nq = n => Math.max(1, Math.round(n * DETAIL));
const ROW = { teal: 0, pale: 1, gold: 2 };
const rnd = (a, b = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };

const imgs = {};
function sheet(name) {
  if (typeof Image === "undefined") return null;
  let im = imgs[name];
  if (im === undefined) { im = imgs[name] = new Image(); im.onerror = () => { imgs[name] = null; }; im.src = `${ENGINEER_PX_SRC}${name}.webp`; }
  return im && im.complete && im.naturalWidth ? im : null;
}
let warmed = 0;
export function warmEngineer() { if (warmed) return; warmed = 1; for (const k of [...Object.keys(SH), ...Object.keys(PF)]) sheet(k); }

// 한 칸 — i 칸 · row 색 줄 · k 정수 배 · flip 좌우 뒤집기
function cell(ctx, name, i, x, y, k = K, alpha = 1, row = 0, flip = false) {
  const T = SH[name], im = sheet(name); if (!im || alpha <= 0) return false;
  const j = clamp(i | 0, 0, T.n - 1), kk = Math.max(1, Math.round(k));
  const sx = (j % T.cols) * T.w, sy = (Math.floor(j / T.cols) + (T.rows ? row : 0)) * T.h;
  ctx.save(); ctx.globalAlpha *= clamp(alpha); ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x), Math.round(y)); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(im, sx, sy, T.w, T.h, -T.cx * kk, -T.cy * kk, T.w * kk, T.h * kk);
  ctx.restore();
  return true;
}
// 가로로 늘려 그리는 띠(레이저 · 레일포) — 세로는 정수 배, 가로는 길이에 맞춘다. (x, y) 에서 각 ang 으로 len
function strip(ctx, name, i, x, y, ang, len, kh, alpha = 1) {
  const T = SH[name], im = sheet(name); if (!im || alpha <= 0 || len < 1) return;
  const j = clamp(i | 0, 0, T.n - 1), kk = Math.max(1, Math.round(kh));
  ctx.save(); ctx.globalAlpha *= clamp(alpha); ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(ang);
  ctx.drawImage(im, (j % T.cols) * T.w, Math.floor(j / T.cols) * T.h, T.w, T.h, 0, -T.cy * kk, len, T.h * kk);
  ctx.restore();
}
let NOW = 0;
const once = (name, u, n = SH[name].n) => Math.min(n - 1, Math.floor(clamp(u) * n));
const loop = (n, spin, off = 0) => Math.floor((((NOW + off) / spin) % 1 + 1) % 1 * n) % n;
function ring(ctx, x, y, r, sq, color, a, dash = 0) {
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.strokeStyle = color; ctx.lineWidth = 1; if (dash) ctx.setLineDash([dash, dash]);
  ctx.beginPath(); ctx.ellipse(Math.round(x) + 0.5, Math.round(y) + 0.5, r, r * sq, 0, 0, TAU); ctx.stroke(); ctx.restore();
}
function line(ctx, x0, y0, x1, y1, color, a, dash = 0) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.strokeStyle = color; ctx.lineWidth = 1; if (dash) ctx.setLineDash([dash, dash]);
  ctx.beginPath(); ctx.moveTo(Math.round(x0) + 0.5, Math.round(y0) + 0.5); ctx.lineTo(Math.round(x1) + 0.5, Math.round(y1) + 0.5); ctx.stroke(); ctx.restore();
}

/* ── 작은 입자(11월 17일 사용자 — "범위는 큰데 이펙트가 작고 자잘한 것이 없어 비어 보인다") ─────────────
   en_bits 시트 한 칸을 범위 안에 여러 개 뿌린다. 자리 · 속도 · 늦게 나오는 정도는 연출마다 정해진 씨앗(seed)으로 정해져
   같은 연출은 매 프레임 같은 입자가 이어서 움직인다. 판정과는 상관없는 장식이라 DETAIL(군중 · 연출 줄이기)에 따라 줄고,
   한 연출 · 한 프레임에 그리는 수에 상한을 둔다(EN_BITS). */
const BIT = { spk: 0, spkg: 1, emb: 2, deb: 3, smk: 4, arc: 5 };
export const EN_BITS = { perFx: 56, perFrame: 360 };   // 한 연출 최대 · 한 프레임 전체 최대(넘으면 그 프레임은 더 그리지 않는다)
let bitFrame = -1, bitLeft = EN_BITS.perFrame;
function bitBudget(n) {
  if (NOW !== bitFrame) { bitFrame = NOW; bitLeft = EN_BITS.perFrame; }
  const k = Math.max(0, Math.min(n, bitLeft)); bitLeft -= k; return k;
}
/* spec — { kind: 개수 }. o: r 퍼질 반지름 · out 바깥으로 나는 거리(반지름 비율) · up 위로 뜨는 높이 · lift 그리는 높이 · gold 금빛 스파크 비율 · k 배율 · spread 시작 시각 흩어짐(0~1) */
function bits(ctx, seed, x, y, sq, u, spec, o = {}) {
  if (u < 0 || u > 1) return;
  const R = o.r || 40, out = o.out ?? 0.6, lift = o.lift ?? 0, spread = o.spread ?? 0.35, kk = o.k || K;
  let total = 0; for (const n of Object.values(spec)) total += nq(n);
  let left = bitBudget(Math.min(EN_BITS.perFx, total)), idx = 0;
  for (const [kind, n0] of Object.entries(spec)) {
    const n = nq(n0);
    for (let i = 0; i < n && left > 0; i++, idx++) {
      const s0 = seed * 7.13 + idx;
      const st = rnd(s0, 1) * spread, len = 1 - spread * 0.5;            // 늦게 나오는 정도 · 사는 길이(연출 비율)
      const v = (u - st) / len; if (v < 0 || v > 1) continue;
      left--;
      const a = rnd(s0, 2) * TAU, d0 = Math.sqrt(rnd(s0, 3)) * R;          // 범위 안 고른 자리
      const go = (kind === "smk" ? 0.25 : out) * R * (0.5 + rnd(s0, 4)) * (1 - (1 - v) ** 2);
      let px = x + Math.cos(a) * (d0 + go), py = y + Math.sin(a) * (d0 + go) * sq - lift;
      if (kind === "deb" || kind === "emb") { const up = (o.up ?? 40) * (0.5 + rnd(s0, 5)); py -= up * 4 * v * (1 - v) * (kind === "emb" ? 1.4 : 1); }   // 튀어 올랐다 떨어진다
      if (kind === "smk") py -= (o.up ?? 40) * 0.6 * v;                      // 연기는 천천히 오른다
      if (kind === "deb") cell(ctx, "en_bits", (loop(8, 0.25, rnd(s0, 6)) + idx) % 8, px, py, kk, 1 - v * v, BIT.deb);
      else if (kind === "arc") cell(ctx, "en_bits", once("en_bits", v), px, py, kk, 1, BIT.arc, rnd(s0, 7) < 0.5);
      else {
        const row = kind === "spk" && rnd(s0, 8) < (o.gold || 0) ? BIT.spkg : BIT[kind];
        cell(ctx, "en_bits", once("en_bits", v), px, py, kind === "smk" ? kk + 1 : kk, kind === "smk" ? 0.75 : 1, row);
      }
    }
  }
}
/* ── 빛 연출(11월 21일 사용자 "빛나는 이펙트를 넣어줘" → "pixelfx를 통해서 이팩트만 바꿔봐") ─────────────
   pixelfx(MIT)로 뽑은 시트 셋(engineerPxData.js ENGINEER_PFX, 다시 묶기 design/effects/pixelfx/engineer/pack.py)을 빛 더하기(lighter)로 얹는다.
   바닥 진 = rune-circle · 빛 기둥 = magic-circle-cast(진이 번쩍이고 흰 기둥이 솟아 흩어짐) · 번짐 = collect-burst(섬광 · 고리 · 반짝이).
   판정과는 상관없는 장식 — 크기만 판정 수치(r 등)를 따르고, 3배(GLOW_K)까지만 키운다. 시트를 못 불러오면 그리지 않는다. */
const GLOW_K = 3;
function pf(ctx, name, i, x, y, k, a, row) {
  const T = PF[name], im = sheet(name); if (!im || a <= 0) return;
  const j = clamp(i | 0, 0, T.n - 1), kk = clamp(Math.round(k), 1, GLOW_K);
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= clamp(a); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(im, (j % T.cols) * T.w, ((row || 0) * T.per + Math.floor(j / T.cols)) * T.h, T.w, T.h,
    Math.round(x - T.cx * kk), Math.round(y - T.cy * kk), T.w * kk, T.h * kk);
  ctx.restore();
}
/* 은은한 빛 번짐(11월 21일 사용자 "이거처럼 빛이 은은하게 퍼지는 이펙트") — en_pf_halo 를 매끈하게 늘려 빛 더하기로 깐다.
   도트 시트 둘레로 넓게 퍼지는 부드러운 빛이라 이것만 흐림(smoothing)을 켠다. 천천히 숨 쉬듯 밝기가 오르내린다(HALO.breath) */
const HALO = { a: 1, breath: .15, speed: 2.4 };   // a 전체 세기 · breath 숨쉬기 폭 · speed 숨 빠르기
function halo(ctx, i, x, y, w, h, a, row) {
  const T = PF.en_pf_halo, im = sheet("en_pf_halo"); if (!im || a <= 0 || w < 1 || h < 1) return;
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.imageSmoothingEnabled = true;
  ctx.globalAlpha *= clamp(a * HALO.a * (1 - HALO.breath + HALO.breath * Math.sin(NOW * HALO.speed + x * .01)));
  ctx.drawImage(im, i * T.w, (row || 0) * T.h, T.w, T.h, x - w / 2, i ? y - h : y - h / 2, w, h);
  ctx.restore();
}
const softRound = (ctx, x, y, r, a, row, sqk = 1) => halo(ctx, 0, x, y, r * 2, r * 2 * sqk, a, row);   // sqk < 1 이면 바닥에 눕힌 번짐
const softColumn = (ctx, x, y, w, h, a, row) => halo(ctx, 1, x, y, w, h, a, row);
const pfOnce = (name, u) => Math.min(PF[name].n - 1, Math.floor(clamp(u) * PF[name].n));
// 번짐 — size 화면 반지름, u 0~1 생애(0 이면 흰 섬광 칸). 그림 속 빛 가운데가 바닥 기준점보다 30 위라 그만큼 내린다
const BURST_R = 36, BURST_UP = 30;
function glow(ctx, x, y, size, u, row = 0) {
  if (u < 0 || u > 1 || size <= 0) return;
  const k = clamp(Math.round(size / BURST_R), 1, GLOW_K);
  softRound(ctx, x, y, size * 1.6, (1 - u) ** 1.5 * .8, row);
  pf(ctx, "en_pf_burst", pfOnce("en_pf_burst", u), x, y + BURST_UP * k, k, 1, row);
}
// 바닥 진 — r 화면 반지름, t 연출이 시작된 뒤 초
const RUNE_R = 46;
function sigil(ctx, x, y, r, t, a, row = 0) {
  const T = PF.en_pf_rune;
  softRound(ctx, x, y, r * 1.5, a * .55, row, .45);
  pf(ctx, "en_pf_rune", Math.floor(t * T.fps + x * .01) % T.n, x, y, r / RUNE_R, a, row);
}
// 빛 기둥 — u 0~1 생애, k 정수 배
function pillar(ctx, x, y, u, k, a, row = 0) {
  if (u < 0 || u > 1) return;
  const env = Math.min(1, u * 5) * (1 - u) ** .6;   // 솟을 때 번지고 흩어질 때 잦아든다
  softColumn(ctx, x, y, 170 * k, 240 * k, a * env, row);
  softRound(ctx, x, y, 80 * k, a * env, row, .45);
  pf(ctx, "en_pf_cast", pfOnce("en_pf_cast", u), x, y, k, a, row);
}
const seedOf = (f) => (f.x0 ?? f.x ?? 0) * 0.37 + (f.y0 ?? f.y ?? 0) * 0.61 + (f.pi || 0) * 3.1;

/* ── 스킬 본체(11월 21일 사용자 "pixelfx로 새롭게 다시 그려줘") ─────────────
   펄스 · 명중 · 사격 · 착지 · 주먹 · 폭발 · 자기장 · 레일포 · 오버클럭 · 궤도 섬멸을 pixelfx 시트(ENGINEER_PFX)로 그린다.
   남은 손 그림은 설치물 몸 · 아이콘 · 레이저 · 레일포 띠(길이에 맞춰 늘리는 줄)뿐. 1px 예고 · 범위 선과 입자(bits)는 그대로다. */
const R1 = (f) => f.row || 0;
// pixelfx 칸 하나를 ang 으로 돌려 그린다(나는 탄) — 기준점이 (x, y)
function pfRot(ctx, name, i, x, y, ang, k, a, row) {
  const T = PF[name], im = sheet(name); if (!im || a <= 0) return;
  const j = clamp(i | 0, 0, T.n - 1), kk = clamp(Math.round(k), 1, GLOW_K);
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= clamp(a); ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(ang);
  ctx.drawImage(im, (j % T.cols) * T.w, ((row || 0) * T.per + Math.floor(j / T.cols)) * T.h, T.w, T.h, -T.cx * kk, -T.cy * kk, T.w * kk, T.h * kk);
  ctx.restore();
}
const pfLoop = (name, off = 0) => Math.floor((NOW + off) * PF[name].fps) % PF[name].n;

/* 펄스 발진 — 손목에 섬광이 모였다가 플라즈마 탄이 날아간다 */
function pulse(ctx, f, t, sq) {
  const ax = f.ax || 1, ay = f.ay || 0, row = R1(f);
  // 쌍포 구성이면 번갈아 입을 벌린 포의 총구에서 나간다(f.tw 0 A · 1 B)
  const [x0, y0] = f.tw === 0 || f.tw === 1 ? twinMouth(f, f.tw, sq, Math.atan2(ay * sq, ax)) : [f.x0, f.y0];
  if (t < f.d) return void glow(ctx, x0 + ax * 14, y0 + ay * 14 * sq, 18, t / f.d * .3, row);
  // 총구에서 노린 적 몸(판정 길 위 hd 거리)으로 곧게 날아가 닿으면 끝난다. 노린 적이 없으면 판정 길 끝(손 높이)으로 —
  // 예전엔 총구 높이에서 나란히 날아가 쌍포일 때 포인터 · 적 머리 위로 지나가 보였다(12월 4일 사용자 "눈으로 봐도 안 맞는다")
  const d = Math.min(f.len, f.v * (t - f.d)), hd = f.hd || 0, span = hd || f.len;
  let tx = f.x0 + ax * span, ty = f.y0 + ay * span * sq;
  // 포인터로 빈 곳을 쐈으면 총구에서 포인터 자리를 지나 사거리 끝까지(쌍포 총구는 손보다 높아 판정 길과 나란히 그리면 포인터 위로 지나간다)
  if (!hd && Number.isFinite(f.px)) {
    const vx = f.px - x0, vy = f.py - y0, vn = Math.hypot(vx, vy), L = Math.hypot(tx - f.x0, ty - f.y0);
    if (vn > 1) { tx = x0 + vx / vn * L; ty = y0 + vy / vn * L; }
  }
  if (hd && d > hd + 4) return;
  const u = clamp(d / (span || 1)), x = x0 + (tx - x0) * u, y = y0 + (ty - y0) * u, ang = Math.atan2(ty - y0, tx - x0);
  softRound(ctx, x, y, 30, .55, row);
  pfRot(ctx, "en_pf_shot", pfLoop("en_pf_shot", x0 * .01), x, y, ang, 1, 1, row);
}
function hit(ctx, f, t, sq) {
  const u = t / f.life;
  pf(ctx, "en_pf_zap", pfOnce("en_pf_zap", u), f.x, f.y - 24, f.big ? 2 : 1, 1, R1(f));
  bits(ctx, seedOf(f), f.x, f.y, sq, u, f.big ? { spk: 8, deb: 4 } : { spk: 4 }, { r: f.big ? 26 : 16, lift: 24, up: 26, spread: .2 });
}

/* 기계 사격 — 짧은 레이저 + 총구 섬광 + 맞은 자리 전기 명중. 터렛은 포신 끝, 드론은 몸 아래 렌즈에서 나간다 */
function zap(ctx, f, t, sq) {
  const u = t / f.life, a = f.a || 0;
  let x0 = f.x0, y0 = f.y0;
  if (f.k === 0) { const sa = Math.atan2(Math.sin(a) * sq, Math.cos(a)); x0 += Math.cos(sa) * 24; y0 += -36 + Math.sin(sa) * 24 * 0.6; }
  else y0 += 2;
  const x1 = f.x1, y1 = f.y1 - 22, ang = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0);
  strip(ctx, "en_laser", once("en_laser", u), x0, y0, ang, len, f.k === 0 ? K : 1, f.oc ? 1 : 0.9);
  if (u < .5) glow(ctx, x0, y0, 20, u * .4, R1(f));
  pf(ctx, "en_pf_zap", pfOnce("en_pf_zap", u), x1, y1, 1, 1, R1(f));
}
/* 터렛 자리 — 설치 가능 위치에 1px 녹색 사각 외곽(기획안) */
function place(ctx, f, t, sq) {
  const u = t / f.life, s = 22 + 6 * (1 - u);
  sigil(ctx, f.x, f.y, 46, t, (1 - u) * .9, R1(f));
  glow(ctx, f.x, f.y - 16, 36, u, R1(f));
  ctx.save(); ctx.globalAlpha *= 1 - u * 0.7; ctx.strokeStyle = "#8FE0A6"; ctx.lineWidth = 1;
  ctx.strokeRect(Math.round(f.x - s) + 0.5, Math.round(f.y - s * sq) + 0.5, Math.round(s * 2), Math.round(s * 2 * sq)); ctx.restore();
}
function hexSum(ctx, f, t, sq) {
  const u = t / f.life;
  sigil(ctx, f.x, f.y, 64, t, u > .75 ? (1 - u) / .25 : 1, R1(f));
  pillar(ctx, f.x, f.y, u, 1, .9, R1(f));
  bits(ctx, seedOf(f), f.x, f.y, sq, u, { spk: 8, arc: 4 }, { r: 40, lift: 30, up: 20, gold: .25 });
}
// 수호자 착지 자리 — 내려오는 동안 바닥 진 · 빛 기둥 · 1px 원, 닿으면 땅 충격
function pad(ctx, f, t, sq) {
  const u = t / f.life;
  sigil(ctx, f.x, f.y, 128, t, u > 0.7 ? (1 - u) / 0.3 : 1, R1(f));
  if (t < f.d) { pillar(ctx, f.x, f.y, t / f.d * .4, 2, .85, R1(f)); ring(ctx, f.x, f.y, 70 * (1 - t / f.d) + 20, sq, C.bright, 0.7, 3); }
  else {
    const v = (t - f.d) / (f.life - f.d);
    pf(ctx, "en_pf_slam", pfOnce("en_pf_slam", v), f.x, f.y, 1, 1, R1(f));
    bits(ctx, seedOf(f), f.x, f.y, sq, v, { deb: 10, spk: 8 }, { r: 70, out: .5, up: 50, spread: .25 });
  }
}
function fold(ctx, f, t) {
  const u = t / f.life;
  if (f.k === 0) cell(ctx, "en_turret", 12 + once("en_turret", u, 3), f.x, f.y, K, 1, f.row || 0);
  else pf(ctx, "en_pf_zap", pfOnce("en_pf_zap", u), f.x, f.y + (f.hz || 0) - (f.k === 2 ? 40 : 0), f.k === 2 ? 2 : 1, 1, R1(f));
}
function punch(ctx, f, t, sq) {
  const u = t / f.life;
  pf(ctx, "en_pf_crit", pfOnce("en_pf_crit", u), f.x, f.y - 4, 1, 1, R1(f));
  bits(ctx, seedOf(f), f.x, f.y, sq, u, { spk: 6, deb: 6 }, { r: 30, lift: 30, up: 34, spread: .15, gold: .3 });
}
function boom(ctx, f, t, sq) {
  const u = t / f.life;
  softRound(ctx, f.x, f.y - f.r * .3, f.r * 1.8, (1 - u) ** 1.2, R1(f));
  pf(ctx, "en_pf_plasma", pfOnce("en_pf_plasma", u), f.x, f.y - f.r * .3, f.r / 60, 1, R1(f));
  bits(ctx, seedOf(f), f.x, f.y, sq, u, { deb: 12, spk: 10 }, { r: f.r * 0.75, out: .45, up: 70, spread: .3, gold: .4 });
}

/* 자기장 포획 — 0.00 청록 안내 원 → 판정 앞뒤로 전자기 거품이 부풀었다가 끊어진다 */
const EMP_R = 56;   // emp-blast 그림 속 거품 반지름
function magnet(ctx, f, t, sq) {
  if (t < f.hit) ring(ctx, f.x, f.y, f.r, sq, C.base, 0.5 + 0.4 * (t / f.hit), 4);
  sigil(ctx, f.x, f.y, f.r, t, 1 - (t / f.life) ** 3, R1(f));
  softRound(ctx, f.x, f.y - f.r * .3, f.r * 1.3, (1 - t / f.life) * .6, R1(f));
  pf(ctx, "en_pf_emp", pfOnce("en_pf_emp", t / f.life), f.x, f.y, f.r / EMP_R, 1, R1(f));
  const grow = f.hit - 0.05;
  if (t >= grow) bits(ctx, seedOf(f), f.x, f.y, sq, (t - grow) / (f.life - grow), { arc: 16, spk: 16 }, { r: f.r * 0.92, out: -0.25, lift: 8, up: 30, spread: .6, gold: .2, k: 3 });
}

/* 직선 레일포 — 0.00~0.25 가는 청백색 직선 예고(1px, 판정 폭 가장자리 점선) → 0.25 굵은 직선 · 0.25~0.50 잔광 */
function rail(ctx, f, t, sq) {
  const ax = f.ax || 1, ay = (f.ay || 0) * sq, n = Math.hypot(ax, ay) || 1, ang = Math.atan2(ay, ax);
  const x1 = f.x0 + ax * f.len, y1 = f.y0 + (f.ay || 0) * f.len * sq;
  if (t < f.d) {
    const u = t / f.d, ox = -ay / n * f.w / 2, oy = ax / n * f.w / 2 * sq;
    line(ctx, f.x0, f.y0, x1, y1, C.bright, 0.5 + 0.5 * u);
    line(ctx, f.x0 + ox, f.y0 + oy, x1 + ox, y1 + oy, C.base, 0.55, 3);
    line(ctx, f.x0 - ox, f.y0 - oy, x1 - ox, y1 - oy, C.base, 0.55, 3);
    return void glow(ctx, f.x0 + ax * 12, f.y0 + (f.ay || 0) * 12 * sq, 36, u * .3, R1(f));
  }
  const u = (t - f.d) / (f.life - f.d), len = Math.hypot(x1 - f.x0, y1 - f.y0);
  for (let i = 0, m = nq(Math.max(3, Math.round(len / 60))); i <= m; i++) glow(ctx, f.x0 + (x1 - f.x0) * i / m, f.y0 + (y1 - f.y0) * i / m, 36, u, R1(f));
  strip(ctx, "en_rail", once("en_rail", u), f.x0, f.y0, ang, len, f.w / SH.en_rail.h, 1);
  glow(ctx, f.x0, f.y0, 72, u, R1(f));
  pf(ctx, "en_pf_crit", pfOnce("en_pf_crit", u), x1, y1 + 26, 1, 1, R1(f));
  for (let i = 0, m = nq(7); i < m; i++) {
    const d = (i + 0.5) / m;
    bits(ctx, seedOf(f) + i * 13, f.x0 + (x1 - f.x0) * d, f.y0 + (y1 - f.y0) * d, sq, u, { spk: 3, arc: 1 }, { r: f.w * 0.6, lift: 0, up: 24, spread: .25, gold: f.oc ? .5 : .15 });
  }
}

/* 센트리 터렛 작은 레일포 — 포신 끝에서 사거리 끝까지 가는 띠 · 빛 번짐 · 끝 섬광(큰 레일포의 줄인 판, 예고 없음) */
const MRAIL = { k: .45, glow: 16, step: 90, bits: 3 };
function mrail(ctx, f, t, sq) {
  const u = t / f.life, a = f.a || 0, sa = Math.atan2(Math.sin(a) * sq, Math.cos(a));
  const x0 = f.x0 + Math.cos(sa) * 24, y0 = f.y0 - 36 + Math.sin(sa) * 24 * 0.6;   // 포신 끝(sk_en_zap 터렛과 같은 자리)
  const x1 = f.x0 + f.ax * f.len, y1 = f.y0 + f.ay * f.len * sq - 22, ang = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0);
  for (let i = 0, m = nq(Math.max(2, Math.round(len / MRAIL.step))); i <= m; i++) glow(ctx, x0 + (x1 - x0) * i / m, y0 + (y1 - y0) * i / m, MRAIL.glow, u, R1(f));
  strip(ctx, "en_rail", once("en_rail", u), x0, y0, ang, len, f.w / SH.en_rail.h, 1);
  if (u < .5) glow(ctx, x0, y0, MRAIL.glow * 1.6, u * .5, R1(f));
  pf(ctx, "en_pf_crit", pfOnce("en_pf_crit", u), x1, y1 + 12, MRAIL.k, 1, R1(f));
  for (let i = 0, m = nq(MRAIL.bits); i < m; i++) {
    const d = (i + 0.5) / m;
    bits(ctx, seedOf(f) + i * 13, x0 + (x1 - x0) * d, y0 + (y1 - y0) * d, sq, u, { spk: 2 }, { r: f.w * 0.6, lift: 0, up: 14, spread: .25, gold: f.oc ? .5 : .15 });
  }
}

/* 오버클럭 — 시작 때 내 발밑에 바닥 진 · 빛 기둥 · 갈래 번개와 땅 충격 고리. 기계 테두리는 drawEngineerUnit 이 상태로 그린다 */
function oc(ctx, f, t, sq) {
  const u = t / f.life;
  sigil(ctx, f.x, f.y, 64, t, 1 - u, R1(f));
  pillar(ctx, f.x, f.y, u, 1, .8, R1(f));
  softRound(ctx, f.x, f.y - 30, 110, (1 - u) * .7, R1(f));
  pf(ctx, "en_pf_clap", pfOnce("en_pf_clap", u), f.x, f.y, 1, 1, R1(f));
}
// 과열 — 붉은 경고선(1px)과 주황 전류
function heat(ctx, f, t, sq) {
  const u = t / f.life, blink = Math.floor(t / 0.1) % 2 ? 0.4 : 1;
  ring(ctx, f.x, f.y, 46, sq, C.warn, (1 - u) * blink); ring(ctx, f.x, f.y - 40, 34, 1, C.warn, (1 - u) * blink, 3);
  cell(ctx, "en_zap", loop(4, 0.1), f.x, f.y - 46, K, 1 - u, 1);
  cell(ctx, "en_exhaust", loop(SH.en_exhaust.n,.25), f.x, f.y-48, 1, 1-u, 1);
  bits(ctx, seedOf(f), f.x, f.y, sq, u, { emb: 10, smk: 6 }, { r: 28, lift: 44, up: 40, spread: .6 });
}

/* 궤도 섬멸 명령 — 0~0.55 1px 십자 예고 → 0.55부터 0.18초 간격 5번 궤도 번개 → 1.65 빛 기둥 하강 → 1.75 플라즈마 폭발 · 땅 충격.
   중앙 제어면 첫 포격 전에 전방 안내 레이저 3개(장식). 카메라는 그대로 */
const BOLT_HIT = 2;   // en_pf_bolt 에서 번개가 땅에 닿는 칸
function orbit(ctx, f, t, sq) {
  const R = f.r;
  if (t < f.life) sigil(ctx, f.x, f.y, R, t, t < f.end ? .9 : .9 * (1 - (t - f.end) / (f.life - f.end)), R1(f));
  if (t < f.end) {
    const a = t < f.d ? 0.5 + 0.5 * (t / f.d) : 0.8;
    ring(ctx, f.x, f.y, R, sq, C.bright, a, 4);
    line(ctx, f.x - R, f.y, f.x + R, f.y, C.bright, a); line(ctx, f.x, f.y - R * sq, f.x, f.y + R * sq, C.bright, a);
    ring(ctx, f.x, f.y, 18, sq, C.gold, a);
  }
  if (f.guide && t < f.d) {
    const u = t / f.d;
    for (let i = 0; i < 3; i++) {
      const ox = (i - 1) * R * 0.45, x = f.x + ox, y = f.y + (i === 1 ? 0 : 0.2 * R * sq);
      line(ctx, x - (f.ax || 0) * 0.4, y - 900, x, y - 900 + 900 * Math.min(1, u * 1.6), C.gold, 0.8);
    }
  }
  const T = PF.en_pf_bolt;
  for (let i = 0; i < f.n; i++) {
    // 번개가 내려오는 두 칸은 미리 보여 주고 실제 포격 시각에 땅에 닿게 맞춘다
    const at = f.d + i * f.gap, dt = t - at; if (dt < -BOLT_HIT / T.fps || dt > (T.n - BOLT_HIT) / T.fps) continue;
    const a = rnd(i, 3) * TAU, d = R * 0.65 * Math.sqrt(rnd(i, 7));
    const sx = f.x + Math.cos(a) * d, sy = f.y + Math.sin(a) * d * sq;
    if (dt >= 0) softRound(ctx, sx, sy - 20, 90, Math.max(0, 1 - dt / .5) * .8, R1(f));
    pf(ctx, "en_pf_bolt", BOLT_HIT + Math.floor(dt * T.fps), sx, sy, 1, 1, R1(f));
    if (dt >= 0) bits(ctx, seedOf(f) + i * 31, sx, sy, sq, dt / 0.6, { spk: 6, deb: 5 }, { r: 44, out: .5, up: 46, spread: .2, gold: .3 });
  }
  if (t >= f.d * 0.5 && t < f.end + 0.3) bits(ctx, seedOf(f) + 7, f.x, f.y, sq, (t - f.d * 0.5) / (f.end + 0.3 - f.d * 0.5), { arc: 18, spk: 22 }, { r: R * 0.95, out: .05, lift: 6, spread: .85, gold: .3, k: 3 });
  if (t >= f.beam) pillar(ctx, f.x, f.y, Math.min(1, (t - f.beam) / (f.life - f.beam)), 3, 1, R1(f));
  if (t >= f.end) {
    const v = (t - f.end) / (f.life - f.end);
    pf(ctx, "en_pf_clap", pfOnce("en_pf_clap", v), f.x, f.y, R / 104, 1, R1(f));
    softRound(ctx, f.x, f.y - 40, R * 1.4, (1 - v) ** 1.2, R1(f));
    pf(ctx, "en_pf_plasma", pfOnce("en_pf_plasma", v), f.x, f.y - 40, 2, 1, R1(f));
    bits(ctx, seedOf(f) + 3, f.x, f.y, sq, v, { deb: 16, spk: 12 }, { r: R * 0.7, out: .35, up: 90, spread: .3, gold: .4 });
  }
}

/* ── 패러독스 쌍포(11월 29일 사용자 기획안 · 참고 그림의 분홍은 엔지니어 파랑으로) ─────────────
   두 포는 캐릭터 양옆 내장 병기 — 파란 포(좌표 각인)는 보는 쪽 허리, 노란 포(역행 포격)는 반대쪽 어깨 뒤에 세워 둔다.
   포 몸 · 표식은 상태(engineerView(h).form · marks · tw)로 rpgArt 가 사람과 앞뒤를 맞춰 drawEngineerUnit 으로 그린다. 연출 셋은 아래 KINDS.
   스크린 각 — 판정 방향(땅 기준 ax, ay)을 화면 각으로(세로 sq 누름) */
/* 11월 30일 사용자 — 두 포(A · B)는 같은 무기이고 늘 캐릭터 뒤에 떠 있다.
   기본(평타 · 스킬을 10초 안 씀): 둘 다 입을 다물고 총구가 위 · 싸우는 중: 머리 뒤 위에서 마지막 공격 쪽을 겨눈다
   평타 · 좌표 각인: A · B 가 번갈아 입을 벌려 그 입에서 쏜다 · 역행 포격: 둘이 캐릭터 앞으로 나와 함께 입을 벌려 쏜다.
   자리는 포 한가운데 [뒤 → 앞(보는 쪽 +), 위(-)] 화면 단위 — 포는 제 가운데를 축으로 돈다(떠 있는 포탑처럼, 겨눌 때 몸을 가로지르지 않는다).
   len 은 뒤 끝 → 총구, 총구는 가운데에서 len × 0.45 앞 */
const TW = { len: 120,
  rest: [[-24, -82], [-70, -70]],     // 기본 — 등 뒤에 서서 총구가 위
  aim: [[-22, -132], [-70, -110]],     // 싸우는 중 — 머리 뒤 위에서 겨눈다(쏘는 쪽의 뒤)
  front: [[70, -88], [70, -46]],      // 역행 포격 — 앞으로 나와 위아래로 나란히
  // 앞이나 위를 볼 때(기본 자세) — 두 포가 어깨 양옆(A 오른쪽 · B 왼쪽)에 선다. 앞을 보면 몸 뒤, 위를 보면 등 쪽이라 몸 앞에 그린다
  restFB: [[44, -90], [-44, -90]],
  kick: 14, kickBig: 20, kickT: 0.2, kickRise: 0.16,   // 쏠 때 반동 — 뒤로 밀리는 거리 · 시간 · 총구가 들리는 각
  aimD: 320, aimMin: 160, lift: 34,  // 겨눌 때 — 노린 거리가 없으면 aimD 앞 · 너무 가까우면 aimMin · 몸 높이(EN.lift)
  join: 46,                           // 역행 포격 — 두 총구 레이저가 모이는 점(총구 가운데에서 앞으로)
  lean: 0.1,                          // 기본 자세에서 앞으로 살짝 기운다(라디안)
  idle: 10,                           // 이 초 동안 평타 · 스킬이 없으면 기본 자세
  frontFor: 0.9,                      // 역행 포격 뒤 이만큼 앞에 머문다
  follow: 12, snap: 30,               // 자세 따라가기 빠르기(쏘는 포는 snap)
  sky: "#70CFFF", gold: "#FFD84F", ice: "#E7F7FF" };
const scrAng = (a, sq) => Math.atan2(Math.sin(a) * sq, Math.cos(a));
// 매끈한 그림 시트(s = 화면 1단위당 픽셀) — 돌려서 매끈하게 그린다. upright 면 위를 향한 그림(노란 포)
function cellHi(ctx, name, i, x, y, ang, a = 1, row = 0, mirror = false, upright = false, scale = 1) {
  const T = SH[name], im = sheet(name); if (!im || a <= 0) return;
  const j = clamp(i | 0, 0, T.n - 1), k = scale / (T.s || 1);
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.imageSmoothingEnabled = true;
  ctx.translate(x, y); ctx.rotate(upright ? ang + Math.PI / 2 : ang);
  if (!upright && Math.cos(ang) < -1e-3) ctx.scale(1, -1);
  if (mirror) ctx.scale(-1, 1);
  ctx.drawImage(im, (j % T.cols) * T.w, (Math.floor(j / T.cols) + (T.rows ? row : 0)) * T.h, T.w, T.h, -T.cx * k, -T.cy * k, T.w * k, T.h * k);
  ctx.restore();
}
// 실수 배로 그린 한 칸(고리 크기를 판정 반지름에 맞춘다)
function cellK(ctx, name, i, x, y, k, a = 1, row = 0) {
  const T = SH[name], im = sheet(name); if (!im || a <= 0) return;
  const j = clamp(i | 0, 0, T.n - 1);
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(im, (j % T.cols) * T.w, (Math.floor(j / T.cols) + (T.rows ? row : 0)) * T.h, T.w, T.h, Math.round(x - T.cx * k), Math.round(y - T.cy * k), Math.round(T.w * k), Math.round(T.h * k));
  ctx.restore();
}
// 전류 — en_tw_bolt 마디를 길이만큼 이어 그린다(늘리지 않아 꺾임이 그대로)
function volt(ctx, x0, y0, x1, y1, a, row, off = 0) {
  const T = SH.en_tw_bolt, im = sheet("en_tw_bolt"), len = Math.hypot(x1 - x0, y1 - y0); if (!im || a <= 0 || len < 2) return;
  const seg = T.w * K, n = Math.ceil(len / seg);
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x0), Math.round(y0)); ctx.rotate(Math.atan2(y1 - y0, x1 - x0));
  for (let i = 0; i < n; i++) {
    const w = Math.min(seg, len - i * seg), j = (loop(4, 0.12, off + i * 0.37)) % 4;
    ctx.drawImage(im, j * T.w, row * T.h, T.w * (w / seg), T.h, i * seg, -T.cy * K, w, T.h * K);
  }
  ctx.restore();
}
// 손님 화면은 스냅샷 사이에 포 자세 시각을 이 기기 시계로 이어 센다
const twClock = new Map();
function twAge(key, i, v) {
  const k = `${key}:${i}`, c = twClock.get(k);
  if (!c || c.v !== v) { twClock.set(k, { v, at: NOW }); return v; }
  return v + (NOW - c.at);
}
const lerpAng = (a, b, u) => { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return a + d * clamp(u); };
// 한 포의 이번 자세 — v.tw: [각인 뒤, 포격 뒤, 각인 각, 포격 각, 평타 뒤, 평타 포, 평타 각, 각인 포, 평타 적까지 거리]
// 싸우는 중엔 쏘는 쪽(겨눈 방향)의 뒤에 서서 그 적을 겨눈다 — 걷는 방향(앞 · 위 · 옆)이 바뀌어도 자리가 흔들리지 않는다(11월 30일 사용자 "움직이면 어긋나")
function twinState(o, c, sq) {
  const { side, v, key } = o, fb = o.view !== "side", w = v.tw || [], mk = twAge(key, 0, w[0] ?? 12), bl = twAge(key, 1, w[1] ?? 12), bs = twAge(key, 4, w[4] ?? 12);
  const acts = [[mk, w[2] || 0, 0], [bl, w[3] || 0, 0], [bs, w[6] || 0, w[8] || 0]], recent = [...acts].sort((p, q) => p[0] - q[0])[0];
  const combat = recent[0] < TW.idle, blast = bl < TW.frontFor, hold = v.oc > 0;   // hold — 오버클럭 동안 두 포 모두 입을 벌린 채(11월 30일 사용자)
  let open = -1, fire = 0, act = recent;
  if (blast) { open = bl; fire = BL.wind; act = acts[1]; }
  else if (((w[5] | 0) === c || hold) && bs < 0.26) { open = bs; act = acts[2]; }   // 오버클럭 중엔 두 포가 함께 쏜다
  else if ((w[7] | 0) === c && mk < MK.wind + 0.22) { open = mk; fire = MK.wind; act = acts[0]; }
  if (open > fire + 0.3) open = -1;
  if (!combat && open < 0) {                          // 기본 — 입을 다물고 총구가 위. 앞 · 위를 보면 어깨 양옆, 옆을 보면 등 뒤
    const pose = fb ? TW.restFB : TW.rest, sd = fb ? (c ? -1 : 1) : side;
    return { dx: pose[c][0] * (fb ? 1 : side), dy: pose[c][1], ang: -Math.PI / 2 + sd * TW.lean, open, fire, big: false, front: false, combat, hold };
  }
  const cs = Math.cos(recent[1]), aside = Math.abs(cs) > 0.15 ? (cs < 0 ? -1 : 1) : side;   // 겨눈 쪽 — 위아래로 곧게 겨누면 보는 쪽
  const pose = blast ? TW.front : TW.aim, dx = pose[c][0] * aside, dy = pose[c][1];
  // 포 자리에서 그 적(평타는 노린 거리, 아니면 aimD 앞) 몸 높이를 곧게 겨눈다
  const D = Math.max(TW.aimMin, act[2] || TW.aimD), tx = Math.cos(act[1]) * D, ty = -TW.lift + Math.sin(act[1]) * D * sq;
  return { dx, dy, ang: Math.atan2(ty - dy, tx - dx), open, fire, big: open >= 0 && fire === BL.wind, front: blast, combat, hold };
}
// 자세는 바로 바꾸지 않고 따라간다(사람 자리 기준 상대값이라 걸을 때 밀리지 않는다). 총구 자리는 탄 연출이 가져다 쓴다
const twPose = new Map();
const twMouth = (p, x, y) => [x + p.dx + Math.cos(p.a) * TW.len * 0.45, y + p.dy + Math.sin(p.a) * TW.len * 0.45];
function twinPose(o, c, sq) {
  const k = `${o.key}:${c}`, S = twinState(o, c, sq);
  let p = twPose.get(k);
  if (!p) twPose.set(k, (p = { dx: S.dx, dy: S.dy, a: S.ang, at: NOW }));
  const dt = clamp(NOW - p.at, 0, 0.1), u = 1 - Math.exp(-dt * (S.open >= 0 ? TW.snap : TW.follow));
  p.dx += (S.dx - p.dx) * u; p.dy += (S.dy - p.dy) * u; p.a = lerpAng(p.a, S.ang, u); p.at = NOW;
  p.mouth = twMouth(p, o.x, o.y); p.front = S.front;
  return { p, S };
}
// 반동 — 쏜 순간 0.03초에 뒤로 밀렸다가 천천히 제자리로. 총구도 살짝 들린다
function twKick(S) {
  const t = S.open - S.fire; if (S.open < 0 || t < 0 || t > TW.kickT) return 0;
  return t < 0.03 ? t / 0.03 : (1 - (t - 0.03) / (TW.kickT - 0.03)) ** 2;
}
function drawTwinCannon(ctx, o, c, sq) {
  const { p, S } = twinPose(o, c, sq), k = twKick(S), up = Math.cos(p.a) >= 0 ? -1 : 1;
  const a = p.a + up * TW.kickRise * k, r = (S.big ? TW.kickBig : TW.kick) * k;
  const x = o.x + p.dx - Math.cos(p.a) * r, y = o.y + p.dy - Math.sin(p.a) * r + Math.round(Math.sin(NOW * 2.2 + c * 1.7) * 2);
  let i = S.combat ? 1 : 0;
  if (S.open >= 0) i = S.open < 0.04 && !S.hold ? 2 : Math.abs(S.open - S.fire) < 0.07 ? 5 : S.open < S.fire ? 3 : 4;
  else if (S.hold) i = 4;                                                       // 오버클럭 — 입을 벌린 채
  if (DETAIL > .4) softRound(ctx, x, y, 60, S.open >= 0 ? .45 : .16, 0, .7);   // 네온이 주변에 번진다
  cellHi(ctx, "en_tw_blue", i, x - Math.cos(a) * TW.len * .5, y - Math.sin(a) * TW.len * .5, a);   // 시트 기준점은 포 뒤 끝
}
// 탄 연출이 시작할 총구 — 그 포가 그려진 적이 있으면 그 자리, 없으면 겨눈 자세로 셈한다. fid 마다 처음 한 번만 정한다
const twStart = new Map();
function twinMouth(f, c, sq, ang) {
  const k = f.fid ? `${f.fid}:${c}` : null;
  if (k && twStart.has(k)) return twStart.get(k);
  const p = twPose.get(`${f.pi}:${c}`), side = (f.ax || 1) < 0 ? -1 : 1;
  const m = p && NOW - p.at < 0.2 ? p.mouth : twMouth({ dx: TW.aim[c][0] * side, dy: TW.aim[c][1], a: ang }, f.x, f.y);
  if (k) { twStart.set(k, m); if (twStart.size > 64) twStart.delete(twStart.keys().next().value); }
  return m;
}
// 바닥 표식 — 모서리 조준틀 + 번호. 새로 잠기면 잠김 칸, 1초 아래면 느리게 깜박인다
function drawTwinMark(ctx, m, sq) {
  const age = MK.life - m.left;
  if (m.left < MK.blink && Math.floor(NOW / 0.35) % 2) return;
  const i = age < 0.24 ? Math.floor(age / 0.06) : Math.floor(NOW / 0.6 + m.n) % 4 === 0 ? 5 : 4;
  cell(ctx, "en_tw_mark", i, m.x, m.y, K);
  cell(ctx, "en_tw_num", m.n - 1, m.x + 26, m.y + 14, K, 1, 0);
}
function drawTwinTag(ctx, m) {
  if (m.left < MK.blink && Math.floor(NOW / 0.35) % 2) return;
  cell(ctx, "en_tw_num", m.n - 1, m.tx, m.ty - 78, K, 1, 1);
}
// 좌표 각인 — 0.18초 포신이 열리며 전류가 차오르고(포 몸은 자세 그림) · 발사 때 총구 섬광 · 가느다란 관통탄
function twinMark(ctx, f, t, sq) {
  const ang = Math.atan2((f.ay || 0) * sq, f.ax || 1), [x0, y0] = twinMouth(f, f.c | 0, sq, ang);   // 입을 벌린 포의 총구
  if (t < f.d) return void bits(ctx, seedOf(f), x0, y0, 1, t / f.d, { arc: 4 }, { r: 14, out: -0.4, spread: .5, k: 1 });
  const u = (t - f.d) / (f.life - f.d), x1 = f.x0 + f.ax * f.len, y1 = f.y0 + f.ay * f.len * sq;
  const len = Math.hypot(x1 - x0, y1 - y0), a2 = Math.atan2(y1 - y0, x1 - x0);
  strip(ctx, "en_tw_tracer", once("en_tw_tracer", u), x0, y0, a2, len, Math.max(1, Math.round(f.w / 14)), 1 - u * .3);
  softRound(ctx, x0, y0, 30, (1 - u) * .7, 1);
  cell(ctx, "en_tw_flash", once("en_tw_flash", u * 1.6), x0, y0, 1, 1, 0);
}
// 표식이 잠긴다 — 청백 섬광과 1px 고리가 조여 든다
function twinLock(ctx, f, t, sq) {
  if (t < f.d) return;
  const u = (t - f.d) / (f.life - f.d);
  cell(ctx, "en_tw_flash", once("en_tw_flash", u), f.x, f.y - 26, 1, 1, 0);
  ring(ctx, f.x, f.y, 34 * (1 - u) + 14, sq, TW.sky, 1 - u);
}
// 구성 전환 — 두 포가 펼쳐질 때 짧은 섬광
function twinForm(ctx, f, t, sq) {
  const u = t / f.life;
  if (!f.on) return void glow(ctx, f.x, f.y - 30, 26, u, 0);
  for (const [dx, dy] of TW.rest) cell(ctx, "en_tw_flash", once("en_tw_flash", u), f.x + dx, f.y + dy, 1, 1, 0);
}
/* 역행 포격 — 0~0.30 표식이 차례로 잠기며 경로가 가는 노란 선(1px)으로 · 0.25 두 포 사이 전기 한 번 →
   0.30 청백 섬광 → 노란 전류(움직인 적 · 직선) 또는 바닥 충격 고리(제자리) → 파란 표식 파편. p: [[k, x, y, ax, ay, len, w, n]] */
function twinBlast(ctx, f, t, sq) {
  const side = (f.ax || 1) < 0 ? -1 : 1, P = f.p || [];
  const path = (q) => [q[1], q[2] - 18, q[1] + q[3] * q[5], q[2] + q[4] * q[5] * sq - 18];
  const aim = Math.atan2((f.ay || 0) * sq, f.ax || 1), mouths = () => [0, 1].map((c) => {   // 앞으로 나온 두 포의 총구
    const p = twPose.get(`${f.pi}:${c}`);
    return p && p.front && NOW - p.at < 0.2 ? p.mouth : twMouth({ dx: TW.front[c][0] * side, dy: TW.front[c][1], a: aim }, f.x, f.y);
  });
  if (t < f.d) {
    P.forEach((q, i) => {
      const on = t >= i * 0.06; if (!on) return;
      if (q[0] === 0) { ring(ctx, q[1], q[2], f.r, sq, TW.gold, .5 + .5 * t / f.d, 3); cell(ctx, "en_tw_mark", 5, q[1], q[2], K, 1); }
      else {
        const [x0, y0, x1, y1] = path(q), n = Math.hypot(q[3], q[4] * sq) || 1, ox = -q[4] * sq / n * q[6] / 2, oy = q[3] / n * q[6] / 2 * sq;
        line(ctx, x0, y0, x1, y1, TW.gold, .7 + .3 * t / f.d);
        line(ctx, x0 + ox, y0 + oy, x1 + ox, y1 + oy, TW.gold, .45, 3); line(ctx, x0 - ox, y0 - oy, x1 - ox, y1 - oy, TW.gold, .45, 3);
        if (q[0] === 1) cell(ctx, "en_tw_mark", 5, q[1], q[2], K, 1);
      }
    });
    if (t > f.d - 0.06) { const [a, b] = mouths(); volt(ctx, a[0], a[1], b[0], b[1], 1, 0); }   // 두 총구 사이 전기 한 번
    return;
  }
  const u = (t - f.d) / (f.life - f.d), M = mouths(), k = 1 - Math.max(0, u - .55) / .45;
  // 두 총구의 레이저가 앞에서 한 점(J)으로 모여 하나의 빛줄기가 된다 — 판정 길은 그대로, 보이는 시작만 총구
  const J = [(M[0][0] + M[1][0]) / 2 + Math.cos(aim) * TW.join, (M[0][1] + M[1][1]) / 2 + Math.sin(aim) * TW.join];
  const beam = (x0, y0, x1, y1, kh, a, off) => {
    const len = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0);
    strip(ctx, "en_tw_tracer", once("en_tw_tracer", u), x0, y0, ang, len, kh, a);
    volt(ctx, x0, y0, x1, y1, a, 1, off);
  };
  M.forEach(([mx, my], c) => {
    beam(mx, my, J[0], J[1], 3, k, c * 5);                                     // 총구 → 모이는 점
    if (u < .4) cell(ctx, "en_tw_flash", once("en_tw_flash", u / .4), mx, my, 3, 1, 1);
  });
  softRound(ctx, J[0], J[1], 46, k * .8, 1);                                     // 합쳐지는 자리의 빛
  if (u < .5) cell(ctx, "en_tw_flash", once("en_tw_flash", u / .5), J[0], J[1], 3, 1, 1);
  P.forEach((q, i) => {
    const seed = seedOf(f) + i * 17;
    if (u < .25) cell(ctx, "en_tw_flash", once("en_tw_flash", u / .25), q[1], q[2] - 24, 2, 1, 0);   // 청백 섬광 한 번
    if (q[0] === 0) {
      softRound(ctx, q[1], q[2], f.r * 1.4, (1 - u) * .8, 2, .5);
      cellK(ctx, "en_tw_ring", once("en_tw_ring", u), q[1], q[2], f.r / SH.en_tw_ring.r, 1);
      bits(ctx, seed, q[1], q[2], sq, u, { spkg: 10, deb: 4 }, { r: f.r * .8, out: .5, up: 30, spread: .2 });
    } else {
      let [x0, y0, x1, y1] = path(q);
      if (q[0] === 2) [x0, y0] = J; else beam(J[0], J[1], x0, y0, 5, k, i + 7);   // 표식 없는 직선은 J 에서, 표식 직선은 J → 표식으로 잇는다
      beam(x0, y0, x1, y1, 5, k, i);
      for (let j = 0, m = nq(Math.max(2, Math.round(q[5] / 90))); j <= m; j++) glow(ctx, x0 + (x1 - x0) * j / m, y0 + (y1 - y0) * j / m, 22, u, 2);
      if (q[6] > 50 && DETAIL > .5) volt(ctx, x0, y0 - 6, x1, y1 + 6, k * .6, 1, i + 3);
      cell(ctx, "en_tw_flash", once("en_tw_flash", u), x1, y1, K, 1, 1);
    }
    if (q[0] !== 2) cell(ctx, "en_tw_shard", once("en_tw_shard", u * 1.3), q[1], q[2], K, 1);   // 파란 표식 파편
  });
  // 표식 자리 고리(k 0)도 J 에서 한 줄기로 잇는다
  P.forEach((q, i) => { if (q[0] === 0 && u < .45) beam(J[0], J[1], q[1], q[2] - 18, 4, 1 - u / .45, i + 11); });
}

/* ── 쌍포 구성 신규 스킬(12월 4일 사용자 기획 · "이팩트는 pixelfx를 통해서 만들어") ─────────────
   불꽃 · 연기 · 광선 · 충전 · 적중 · 증기는 pixelfx 시트(ENGINEER_PFX2, pack_twin2.py)이고, 미사일 발사기 · 포신 몸만 직접 그린 도트(ENGINEER_HYPER).
   미사일 · 레일 캐논은 연출이 아니라 상태(engineerView(h).ms · hr)라 engineerUnits 가 사람과 함께 줄 세워 그린다. 판정과는 상관없다 */
// pixelfx 칸 하나 — 실수 배 · 회전 · 합성 방식(빛 더하기가 아니면 연기 · 미사일 몸처럼 그대로)
function pfX(ctx, name, i, x, y, k, a = 1, o = {}) {
  const T = PF[name], im = sheet(name); if (!im || a <= 0 || k <= 0) return;
  const j = clamp(i | 0, 0, T.n - 1);
  ctx.save(); if (o.add !== false) ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= clamp(a); ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x), Math.round(y)); if (o.ang) ctx.rotate(o.ang);
  ctx.drawImage(im, (j % T.cols) * T.w, ((o.row || 0) * T.per + Math.floor(j / T.cols)) * T.h, T.w, T.h, -T.cx * k, -T.cy * k, T.w * k, T.h * k);
  ctx.restore();
}
// 장치 몸(직접 그린 도트) — 실수 배 · 회전. 왼쪽을 겨누면 위아래를 뒤집어 윗면이 늘 위
function cellRot(ctx, name, i, x, y, ang, k, a = 1) {
  const T = SH[name], im = sheet(name); if (!im || a <= 0) return;
  const j = clamp(i | 0, 0, T.n - 1);
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(ang); if (Math.cos(ang) < -1e-3) ctx.scale(1, -1);
  ctx.drawImage(im, j * T.w, 0, T.w, T.h, -T.cx * k, -T.cy * k, T.w * k, T.h * k);
  ctx.restore();
}
// 손님 화면은 스냅샷 사이를 이 기기 시계로 잇는다(값이 바뀐 때부터 지난 시간)
const hyClock = new Map();
function since(key, v) {
  const c = hyClock.get(key);
  if (!c || c.v !== v) { hyClock.set(key, { v, at: NOW }); if (hyClock.size > 256) hyClock.delete(hyClock.keys().next().value); return 0; }
  return Math.min(0.12, NOW - c.at);
}
// 미사일 연기 꼬리 — 지나간 자리에 흰 연기 뭉치를 남긴다(이 기기에서만, 미사일이 터져도 잠깐 남는다)
const PUFFS = [], PUFF = { gap: 0.035, life: 0.75, k: 0.2, max: 260 };
const lastPuff = new Map();
function puffAt(id, x, y) {
  const p = lastPuff.get(id);
  if (p && NOW - p < PUFF.gap / Math.max(.3, DETAIL)) return;
  lastPuff.set(id, NOW); if (lastPuff.size > 128) lastPuff.delete(lastPuff.keys().next().value);
  PUFFS.push({ x, y, at: NOW, r: rnd(x, y) });
  if (PUFFS.length > PUFF.max) PUFFS.shift();
}
let puffDrawn = -1;
function drawPuffs(ctx) {
  if (puffDrawn === NOW) return;                       // 엔지니어가 여럿이어도 한 프레임에 한 번
  puffDrawn = NOW;
  while (PUFFS.length && NOW - PUFFS[0].at > PUFF.life) PUFFS.shift();
  for (const p of PUFFS) {
    const u = (NOW - p.at) / PUFF.life;
    pfX(ctx, "en_pf_puff", 3 + Math.floor(u * 14), p.x, p.y - u * 10, PUFF.k * (0.8 + p.r * 0.5 + u * 0.6), (1 - u) * 0.85, { add: false });
  }
}
// 등 뒤 발사기 두 대 — b 뒤쪽(-1 왼쪽 · 1 오른쪽), 왼쪽 · 오른쪽 어깨
const POD = { back: 14, side: 18, up: 68, k: 1.5 };
const podAt = (x, y, b, side) => [x + b * POD.back + side * POD.side, y - POD.up];
function drawPods(ctx, o) {
  const age = o.v.ml, b = o.side, fold = SW.pod - 0.2;
  const i = age < 0.12 ? Math.floor(age / 0.04) : age < SW.n * SW.gap + 0.2 ? 3 : age < fold ? 2 : Math.max(0, 2 - Math.floor((age - fold) / 0.07));
  for (const side of [-1, 1]) {
    const [x, y] = podAt(o.x, o.y, b, side);
    cellK(ctx, "en_hy_pod", i, x, y, POD.k, age > SW.pod - 0.05 ? 0 : 1);
    if (i === 3) softRound(ctx, x, y - 14, 22, .5, 1);
  }
}
function drawMissile(ctx, o, sq) {
  const m = o.m, dt = since(`${o.key}:m${m.id}`, `${m.x},${m.y}`), x = m.x + Math.cos(m.a) * m.v * dt, y = m.y + Math.sin(m.a) * m.v * dt * sq;
  const sx = x, sy = y - m.z, ang = Math.atan2(Math.sin(m.a) * sq, Math.cos(m.a));
  puffAt(`${o.key}:${m.id}`, sx - Math.cos(ang) * 14, sy - Math.sin(ang) * 14);
  softRound(ctx, sx - Math.cos(ang) * 8, sy - Math.sin(ang) * 8, 16, .55, 1);
  pfX(ctx, "en_pf_rocket", pfLoop("en_pf_rocket", m.id * .13), sx, sy, 0.55, 1, { add: false, ang });
}
// 레일 캐논 — 시각(손님은 스냅샷 사이를 이어 센다)
function hyTime(o) {
  const q = o.v.hr, d = since(`${o.key}:hr`, `${q.t},${q.et},${q.end}`);
  return q.end ? { t: q.t, et: q.et + d } : { t: q.t + d, et: 0 };
}
// 12월 4일 사용자 "하이퍼 레일 캐논 이미지 쌍포로" — 포신은 쌍포 그림(en_tw_blue)을 k 배로 줄여 쓴다. len 은 뒤 끝 → 총구(화면 단위, 쌍포 TW.len)
const HYD = { chest: 40, side: 38, back: 18, k: 0.8, len: TW.len, kick: 12 };   // 가슴 높이 · 양옆 간격 · 뒤로 · 포 배율 · 포신 길이 · 반동
// 두 포신 자리와 모이는 총구(화면) — sa 화면 각
function hyGeom(o, sa) {
  const cx = o.x, cy = o.y - HYD.chest, px = -Math.sin(sa), py = Math.cos(sa);
  const rears = [-1, 1].map((s) => [cx + px * HYD.side * s - Math.cos(sa) * HYD.back, cy + py * HYD.side * s * 0.7 - Math.sin(sa) * HYD.back]);
  const r = HYD.len * HYD.k * 0.95 - HYD.back;   // 쌍포 총구는 뒤 끝에서 len × 0.95
  return { rears, mouth: [cx + Math.cos(sa) * r, cy + Math.sin(sa) * r] };
}
function drawHyper(ctx, o, sq) {
  const q = o.v.hr, { t, et } = hyTime(o), sa = Math.atan2(Math.sin(q.a) * sq, Math.cos(q.a)), G = hyGeom(o, sa);
  const firing = !q.end && t >= HY.charge, fade = q.end ? clamp(1 - et / HY.fold) : 1;
  const kick = firing && t - HY.charge < 0.2 ? (1 - (t - HY.charge) / 0.2) ** 2 * HYD.kick : 0;   // 0.8초 강한 반동
  // 광선 — 총구에서 판정 끝(바닥 선을 가슴 높이로 올린 점)까지 늘린다. 끝날 때 가늘어지며 사라진다
  const ex = o.x + Math.cos(q.a) * q.len, ey = o.y + Math.sin(q.a) * q.len * sq - HYD.chest;
  const [mx, my] = G.mouth, L = Math.hypot(ex - mx, ey - my), ba = Math.atan2(ey - my, ex - mx);
  if ((firing || (q.end && q.n > 0)) && L > 4) {
    const T = PF.en_pf_beam, im = sheet("en_pf_beam"), thin = q.end ? fade : 1, yk = 3 * thin, xk = L / T.bl;
    for (let j = 0, n = nq(Math.max(3, Math.round(L / 90))); j <= n; j++) softRound(ctx, mx + (ex - mx) * j / n, my + (ey - my) * j / n, 46 * thin + 8, .5 * fade, 1);
    if (im) {
      const fi = pfLoop("en_pf_beam");
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= fade; ctx.imageSmoothingEnabled = false;
      ctx.translate(Math.round(mx), Math.round(my)); ctx.rotate(ba);
      ctx.drawImage(im, (fi % T.cols) * T.w, Math.floor(fi / T.cols) * T.h, T.w, T.h, -T.bx * xk, -T.by * yk, T.w * xk, T.h * yk);
      ctx.restore();
    }
    if (firing) {
      // 둘레 전류 — 광선을 따라 짧은 번개가 튄다(zap-hit) · 적중 지점 · 끝에서 불꽃이 이어진다(hit-spark)
      for (let j = 0, n = nq(3); j < n; j++) {
        const u = (rnd(Math.floor(NOW / 0.12), j) * 0.85 + 0.1), x = mx + (ex - mx) * u, y = my + (ey - my) * u;
        pfX(ctx, "en_pf_zap", pfOnce("en_pf_zap", (NOW / 0.12) % 1), x, y + (j % 2 ? -14 : 14), 0.6, .9, { row: 1, ang: ba });
      }
      const hits = [[ex, ey]];
      if (q.hd > 0 && q.hd < q.len - 20) hits.push([o.x + Math.cos(q.a) * q.hd, o.y + Math.sin(q.a) * q.hd * sq - HYD.chest]);
      hits.forEach(([x, y], j) => {
        softRound(ctx, x, y, 40, .7, 1);
        pfX(ctx, "en_pf_spark", Math.floor(((NOW + j * .13) % 0.27) / 0.27 * 9), x, y, 1.5, 1, { ang: ba + Math.PI });
        pfX(ctx, "en_pf_spark", Math.floor(((NOW + j * .13 + .13) % 0.27) / 0.27 * 9), x, y, 1.2, .8, { ang: ba + Math.PI * .7 });
      });
    }
  }
  // 포 둘(양옆) — 겨눈 쪽으로 돌고 반동에 뒤로 밀린다
  // 쌍포 칸 — 펼칠 때 닫힌 채 나타나 충전 동안 입을 벌리고, 쏘는 순간 섬광 · 쏘는 동안 벌린 채 · 냉각 뒤 다물며 접힌다
  const ti = q.end ? (et < HY.fold * .5 ? 4 : 1) : t < HY.open ? 0 : !firing ? 3 : t - HY.charge < 0.08 ? 5 : 4;
  const ta = q.end ? (et > HY.fold * .6 ? clamp((1 - et / HY.fold) / .4) : 1) : clamp(t / HY.open * 1.5);
  G.rears.forEach(([x, y]) => {
    const rx = x - Math.cos(sa) * kick, ry = y - Math.sin(sa) * kick;
    if (DETAIL > .4) softRound(ctx, rx + Math.cos(sa) * HYD.len * HYD.k * .5, ry + Math.sin(sa) * HYD.len * HYD.k * .5, 54, (firing ? .45 : .2) * ta, 0, .7);
    cellHi(ctx, "en_tw_blue", ti, rx, ry, sa, ta, 0, false, false, HYD.k);
  });
  // 0.3~0.8 충전 — 총구 사이에 푸른 에너지가 모이고 전자기 고리가 돈다
  if (!q.end && t >= HY.open * .5 && t < HY.charge + 0.1) {
    const u = clamp((t - HY.open * .5) / (HY.charge - HY.open * .5));
    softRound(ctx, mx, my, 20 + 50 * u, .4 + .5 * u, 1);
    pfX(ctx, "en_pf_charge", pfLoop("en_pf_charge"), mx, my, 0.8 + 1.2 * u, 1, { row: 0 });
  }
  if (firing && t - HY.charge < 0.25) glow(ctx, mx, my, 60, (t - HY.charge) / 0.25, 1);   // 발사 섬광
  // 5.8~6.2 냉각 — 포신 틈에서 증기가 뿜어 나온다
  if (q.end) for (const [x, y] of G.rears) for (const s of [-1, 1]) {
    const u = clamp(et / HY.fold);
    pfX(ctx, "en_pf_puff", 2 + Math.floor(u * 12), x + Math.cos(sa) * 30 * HYD.k * .5, y + s * 14 - u * 20, 0.35 + u * .3, 1 - u * .6, { add: false });
  }
}
function swarmFx(ctx, f, t) {   // 발사 — 미사일이 나갈 때마다 발사기 관에서 섬광(collect-burst)
  for (let i = 0; i < SW.n; i++) {
    const u = (t - i * SW.gap) / 0.18; if (u < 0 || u > 1) continue;
    const [x, y] = podAt(f.x, f.y, f.b || -1, i % 2 ? 1 : -1);
    pfX(ctx, "en_pf_burst", pfOnce("en_pf_burst", u), x, y - 4, 0.35, 1, { row: 1 });
  }
}
function missileHit(ctx, f, t, sq) {   // 미사일 적중 — 작은 청백 플라즈마 · 불꽃 · 연기
  const u = t / f.life, y = f.y - (f.z || 26);
  softRound(ctx, f.x, y, 34, (1 - u) * .7, 1);
  pfX(ctx, "en_pf_plasma", pfOnce("en_pf_plasma", u), f.x, y, 0.45, 1, { row: 1 });
  pfX(ctx, "en_pf_spark", pfOnce("en_pf_spark", u * 1.6), f.x, y, 1, 1, { ang: rnd(f.x, f.y) * TAU });
  if (u > .15) pfX(ctx, "en_pf_puff", 3 + Math.floor(u * 14), f.x, y - 6, 0.3, 1 - u, { add: false });
}
const ventFx = () => {};   // 레일 캐논 냉각 — 증기는 상태(drawHyper)가 그린다. 소리만 낸다

const KINDS = { sk_en_pulse: pulse, sk_en_hit: hit, sk_en_zap: zap, sk_en_place: place, sk_en_hexsum: hexSum, sk_en_pad: pad, sk_en_fold: fold, sk_en_punch: punch,
  sk_en_boom: boom, sk_en_magnet: magnet, sk_en_rail: rail, sk_en_mrail: mrail, sk_en_oc: oc, sk_en_heat: heat, sk_en_orbit: orbit,
  sk_en_mark: twinMark, sk_en_lock: twinLock, sk_en_blast: twinBlast, sk_en_form: twinForm, sk_en_swarm: swarmFx, sk_en_mhit: missileHit, sk_en_vent: ventFx };
// 같은 종류는 최근 몇 개만 그린다(rpgArt FX_LOD.cap)
export const ENGINEER_CAP = { sk_en_pulse: 10, sk_en_hit: 14, sk_en_zap: 16, sk_en_place: 4, sk_en_hexsum: 4, sk_en_pad: 2, sk_en_fold: 6, sk_en_punch: 4,
  sk_en_boom: 3, sk_en_magnet: 3, sk_en_rail: 3, sk_en_mrail: 8, sk_en_oc: 2, sk_en_heat: 2, sk_en_orbit: 2, sk_en_mark: 3, sk_en_lock: 9, sk_en_blast: 3, sk_en_form: 2, sk_en_swarm: 3, sk_en_mhit: 24, sk_en_vent: 2 };
const FOLLOW = new Set(["sk_en_oc", "sk_en_heat", "sk_en_form", "sk_en_swarm"]);
// 땅에 깔리는 연출 — 사람 · 몹 아래에 그린다(skillArt GROUND_FX)
export const ENGINEER_GROUND = new Set(["sk_en_place", "sk_en_hexsum", "sk_en_pad", "sk_en_magnet"]);

function rowOf(h) { const v = h ? engineerView(h) : null; return v ? ROW[v.tint] || 0 : 0; }

export function drawEngineerFx(ctx, f, p, sq, g, time, quality = 1) {
  const fn = KINDS[f.kind]; if (!fn) return false;
  NOW = Number.isFinite(time) ? time : performance.now() / 1000;
  DETAIL = clamp(quality, .15, 1);
  warmEngineer();
  const h = g && Number.isInteger(f.pi) ? g.heroes && g.heroes[f.pi] : null;
  if (FOLLOW.has(f.kind) && h && h.map === f.map && Number.isFinite(h.x)) f = { ...f, x: h.x, y: h.y };
  if (f.row === undefined) { const row = rowOf(h); if (row) f = { ...f, row }; }
  ctx.save(); ctx.imageSmoothingEnabled = false;
  try { fn(ctx, f, clamp(p) * f.life, sq); } finally { ctx.restore(); }
  return true;
}

/* ── 설치물 몸 — rpgArt 가 발 높이(y)로 줄 세워 부른다. u 는 engineerView(h).units 한 칸, v 는 그 사람의 engineerView ── */
/* 패러독스 쌍포 — 구성이 켜져 있으면 포 둘(파란 포는 사람 앞 · 노란 포는 뒤), 표식(바닥 — 맨 앞에 줄 세워 사람 · 몹 아래) · 적 위 번호(그 적 바로 뒤)를 더한다.
   oy 는 줄 서는 높이(없으면 u.y) */
export function engineerUnits(h) {
  const v = engineerView(h); if (!v) return null;
  const out = v.units.map((u) => ({ u, v }));
  const busy = v.hr || v.ml < SW.pod;   // 레일 캐논 · 미사일 발사기가 나온 동안은 쌍포를 거둔다
  if (v.form && !(h.down > 0)) {
    const side = h.dir < 0 ? -1 : 1, key = h.pi, view = h.face === 2 ? "back" : h.face === 1 ? "side" : "front";
    if (v.ml < SW.pod) out.push({ u: { k: "pods", x: h.x, y: h.y }, v, side: -side, x: h.x, y: h.y, oy: h.y + (view === "back" ? 0.5 : -0.5) });
    if (v.hr) out.push({ u: { k: "hyper", x: h.x, y: h.y }, v, key, x: h.x, y: h.y, oy: 1e9 - 1 });
  }
  for (const m of v.ms || []) if (!m.wait) out.push({ u: { k: "msl", x: m.x, y: m.y }, v, m, key: h.pi, oy: 1e9 });
  if (v.ms && v.ms.length || PUFFS.length) out.push({ u: { k: "smoke", x: h.x, y: h.y }, v, oy: 1e9 - 2 });
  if (v.form && !(h.down > 0) && !busy) {
    const side = h.dir < 0 ? -1 : 1, key = h.pi, view = h.face === 2 ? "back" : h.face === 1 ? "side" : "front";
    // 역행 포격 때 · 위를 볼 때(등 쪽)는 사람 앞, 평소엔 뒤
    const front = view === "back" || (v.tw && (v.tw[1] ?? 12) < TW.frontFor);
    for (const c of [0, 1]) out.push({ u: { k: "twin", x: h.x, y: h.y }, v, side, key, view, c, x: h.x, y: h.y, oy: h.y + (front ? 0.5 : -0.5) - c * 0.01 });
  }
  for (const m of v.marks || []) {
    out.push({ u: { k: "mark", x: m.x, y: m.y }, v, m, oy: -1e9 });
    out.push({ u: { k: "tag", x: m.tx, y: m.ty }, v, m, oy: m.ty + 0.5 });
  }
  return out.length ? out : null;
}
const dirOf = (a, sq) => { const s = Math.atan2(Math.sin(a) * sq, Math.cos(a)); return ((Math.round(s / (TAU / 8)) % 8) + 8) % 8; };
export function drawEngineerUnit(ctx, o, time, sq, quality = 1) {
  NOW = Number.isFinite(time) ? time : performance.now() / 1000;
  DETAIL = clamp(quality, .15, 1);
  warmEngineer();
  const { u, v } = o, row = ROW[v.tint] || 0;
  if (u.k === "twin" || u.k === "mark" || u.k === "tag" || u.k === "pods" || u.k === "hyper" || u.k === "msl" || u.k === "smoke") {   // 패러독스 쌍포
    ctx.save(); ctx.imageSmoothingEnabled = false;
    try {
      if (u.k === "twin") drawTwinCannon(ctx, o, o.c, sq); else if (u.k === "mark") drawTwinMark(ctx, o.m, sq); else if (u.k === "tag") drawTwinTag(ctx, o.m);
      else if (u.k === "pods") drawPods(ctx, o); else if (u.k === "hyper") drawHyper(ctx, o, sq); else if (u.k === "msl") drawMissile(ctx, o, sq); else drawPuffs(ctx);
    }
    finally { ctx.restore(); }
    return;
  }
  ctx.save(); ctx.imageSmoothingEnabled = false;
  let cx = u.x, cy = u.y - 30;
  if (u.k === "turret") {
    let i = u.t < TU.ready ? once("en_turret", u.t / TU.ready, 4) : 4 + dirOf(u.a, sq);
    if (u.left < 0.3) i = 12 + Math.min(2, Math.floor((0.3 - u.left) / 0.1));
    const recoil = u.t >= TU.ready && u.f < .12 ? 4*(1-u.f/.12) : 0;
    cell(ctx, "en_turret", i, u.x-Math.cos(u.a)*recoil, u.y-Math.sin(u.a)*recoil*sq, K, 1, row);
    if (DETAIL > .6 && u.t >= TU.ready && u.left > .3) cell(ctx,"en_charge",loop(SH.en_charge.n,.9,u.x*.001),u.x,u.y-35,1,.25,row);
    if (u.f < 0.12 && u.t >= TU.ready) { const s = Math.atan2(Math.sin(u.a) * sq, Math.cos(u.a)); cell(ctx, "en_flash", 0, u.x + Math.cos(s) * 24, u.y - 36 + Math.sin(s) * 14, 1); }
  } else if (u.k === "drone") {
    const a = u.t < DR.appear ? u.t / DR.appear : u.left < 0.25 ? u.left / 0.25 : 1;
    ring(ctx, u.x, u.y, 10, sq, "#000", 0.25 * a);                              // 땅의 자리(1px)
    for (let j=0,n=nq(2);j<n;j++) cell(ctx,"en_exhaust",loop(SH.en_exhaust.n,.16,j*.03),u.x+(n===1?0:j?14:-14),u.y+u.hz+3,1,a*.85,v.hot?1:0);
    cell(ctx, "en_drone", loop(SH.en_drone.n, 0.12, u.x * 0.001), u.x, u.y + u.hz + Math.sin(NOW * 4 + u.x) * 2, K, a, row, !!u.fl);
    cy = u.y + u.hz;
  } else {
    const flip = Math.cos(u.a) < 0;
    let i = 0, y = u.y;
    if (u.t < MC.land) y -= (1 - u.t / MC.land) ** 2 * 320;
    else if (u.f < 0.3) i = 5 + Math.min(2, Math.floor(u.f / 0.1));
    else if (u.mv) i = 1 + loop(4, 0.5);
    if (u.t < MC.land || v.oc > 0) for (const dx of [-21,21]) cell(ctx,"en_exhaust",loop(SH.en_exhaust.n,.15,dx*.01),u.x+dx,y-8,1,.9,v.hot?1:0);
    cell(ctx, "en_mech", i, u.x, y, K, u.left < 0.2 ? u.left / 0.2 : 1, row, flip);
    cy = y - 60;
  }
  if (v.oc > 0) cell(ctx, "en_zap", loop(4, 0.1, u.x * 0.01), cx + Math.sin(NOW * 9 + u.y) * 6, cy, K, 0.9, v.hot ? 1 : 0);
  ctx.restore();
}

/* 아이콘 한 칸(스킬 단추 · 연습장) — CSS background. 한 칸 24px 을 size 픽셀로 */
export function engineerIconStyle(i, size = 48, name = "en_icons") {   // name "en_tw_icons" — 패러독스 쌍포 아이콘
  const T = SH[name], k = size / T.w;
  return { width: size, height: size, backgroundImage: `url(${ENGINEER_PX_SRC}${name}.webp)`, backgroundSize: `${T.w * T.cols * k}px ${T.h * k}px`,
    backgroundPosition: `${-i * T.w * k}px 0`, imageRendering: "pixelated", backgroundRepeat: "no-repeat" };
}
// 스킬 이름으로 아이콘 — 패러독스 쌍포 기술은 en_tw_icons
export const engineerSkillIcon = (s, size = 48) => (s in EN_HYPER_ICON ? engineerIconStyle(EN_HYPER_ICON[s], size, "en_hy_icons") : s in EN_TWIN_ICON ? engineerIconStyle(EN_TWIN_ICON[s], size, "en_tw_icons") : engineerIconStyle(ENGINEER_ICON[s], size));

/* 얼굴 홀로그램(11월 29일 사용자 「얼굴에 홀로그램 진 거도 같이」) — 쌍포 구성일 때 눈을 가리는 반투명 파란 판.
   rpgArt drawHero 가 몸 그림 바로 뒤에 부른다(뒤집기 · 몸 크기가 걸린 몸 좌표). 눈 자리는 몸 그림 픽셀(남 · 여, 앞 · 옆) */
const VISOR_AT = { m: { front: [56, 64], turn: [56, 64], side: [30, 62] }, f: { front: [54, 63], turn: [54, 63], side: [27, 60] } };
export function drawEngineerVisor(ctx, h, view, ww, hh, top, im, time) {
  const v = engineerView(h); if (!v || !v.form || view === "back" || !im) return;
  const P = (VISOR_AT[h.gender === "f" ? "f" : "m"] || VISOR_AT.m)[view]; if (!P) return;
  const k = ww / im.naturalWidth, x = -ww / 2 + P[0] * k, y = top + P[1] * k;
  NOW = Number.isFinite(time) ? time : performance.now() / 1000;
  warmEngineer();
  const f = Math.floor(NOW / 0.12) % 4, a = 0.85 + 0.15 * Math.sin(NOW * 7);
  cellHi(ctx, "en_tw_visor", f, x, y, 0, a, view === "side" ? 1 : 0);
}
