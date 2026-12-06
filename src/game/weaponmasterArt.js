/* ── 히든 직업 Weapon Master 008(웨폰마스터) 그리기(12월 6일 — 격자 연습장) ─────────────
   - 무기 그림: 각성 13종은 사용자 그림, 계승 셋은 코드로 그린 임시 그림(weaponmasterPxData.js).
   - 등 뒤 무기: 슬롯 자리마다 세워 부채꼴로 둔다. 손에 든 무기 · 날아간 무기 자리는 빈다. 표시를 끄면 숨긴다(날아간 무기는 보인다).
   - 연출은 pixelfx(MIT) 시트(참격 · 화살 · 낙인 마법진 · 광선 · 타격 섬광)에 코드로 그린 빛(lighter)을 섞는다.
   판정은 weaponmasterJob.js. 그림을 못 불러와도 코드 빛만으로 보인다. */
import { WM_BY_ID, WM_COLORS as C, WM_SEVER as SV } from "./weaponmasterData.js";
import { WM_SRC, WM_PFX as PFX, WM_BACK, WM_LOOK } from "./weaponmasterPxData.js";
import { weaponmasterView } from "./weaponmasterJob.js";

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => 1 - (1 - clamp(u)) ** 3;
const rnd = (a, b = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
let DETAIL = 1;
const nq = (n) => Math.max(1, Math.round(n * DETAIL));

const imgs = {};
function load(path) {
  if (typeof Image === "undefined") return null;
  let im = imgs[path];
  if (im === undefined) { im = imgs[path] = new Image(); im.onerror = () => { imgs[path] = null; }; im.src = WM_SRC + path; }
  return im && im.complete && im.naturalWidth ? im : null;
}
export const wmWeaponImg = (id) => load(`weapons/${id}.webp`);
export const wmWeaponSrc = (id) => `${WM_SRC}weapons/${id}.webp`;
let warmed = 0;
export function warmWeaponmaster() { if (warmed) return; warmed = 1; Object.keys(PFX).forEach((n) => load(`px/${n}.webp`)); Object.keys(WM_BY_ID).forEach(wmWeaponImg); }

/* pixelfx 한 칸 — 지난 시간 t 로 칸을 고른다(한 번짜리는 끝에서 사라진다). (x, y) 에 기준점, k 배, rot 회전 */
function pfx(ctx, name, t, x, y, k = 1, { a = 1, rot = 0, fy = false, op = null, sy = 1, cy = null } = {}) {
  const T = PFX[name], im = load(`px/${name}.webp`);
  if (!im || a <= 0 || t < 0) return false;
  let i = Math.floor(t * T.fps);
  if (T.loop) i %= T.n; else if (i >= T.n) return false;
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  if (op) ctx.globalCompositeOperation = op;
  ctx.imageSmoothingEnabled = false;
  ctx.translate(x, y); if (rot) ctx.rotate(rot); if (fy || sy !== 1) ctx.scale(1, (fy ? -1 : 1) * sy);
  ctx.drawImage(im, (i % T.cols) * T.w, Math.floor(i / T.cols) * T.h, T.w, T.h, -T.cx * k, -(cy ?? T.cy) * k, T.w * k, T.h * k);
  ctx.restore();
  return true;
}
// 부드러운 둥근 빛(lighter)
function glow(ctx, x, y, r, color, a = 1) {
  if (r <= 0 || a <= 0) return;
  const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, color); gr.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= clamp(a); ctx.fillStyle = gr;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
// 곧은 빛 띠(시작 → 끝, 폭 w) — 가운데가 밝고 가장자리로 흐려진다
function streak(ctx, x0, y0, x1, y1, w, outer, inner, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
  ctx.globalAlpha *= clamp(a) * 0.45; ctx.strokeStyle = outer; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.globalAlpha = clamp(a); ctx.strokeStyle = inner; ctx.lineWidth = Math.max(1, w * 0.28);
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.restore();
}
/* 무기 그림 한 자루 — 바닥 가운데(손잡이 끝)를 (x, y) 에, 높이 H, 바닥 기준 rot 기울기. 넓은 무기는 폭 상한에 맞춰 줄인다 */
function weapon(ctx, id, x, y, H, rot = 0, { a = 1, aura = 0, center = false } = {}) {
  const w = WM_BY_ID[id], im = wmWeaponImg(id);
  if (!w || a <= 0) return;
  let h = H, wd = im ? H * im.naturalWidth / im.naturalHeight : H * 0.3;
  if (wd > H * WM_LOOK.maxW) { const k = H * WM_LOOK.maxW / wd; wd *= k; h *= k; }
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  ctx.translate(x, y); if (rot) ctx.rotate(rot);
  const oy = center ? -h / 2 : 0;
  if (aura) glow(ctx, 0, -h * 0.55 - oy, h * 0.55, w.color, 0.35 * aura);
  if (im) ctx.drawImage(im, -wd / 2, -h - oy, wd, h);
  else { ctx.fillStyle = w.color; ctx.fillRect(-2, -h - oy, 4, h); }
  ctx.restore();
}
const dirRot = (ax, ay, sq) => Math.atan2(ay * sq, ax);

/* ── 캐릭터에 붙는 무기 ── drawHero 가 몸 좌표(발밑 0, 뒤집기 적용)에서 부른다. back 이면 몸 뒤, 아니면 몸 앞 */
export function drawWeaponmasterHero(ctx, h, ww, hh, top, back, time, view) {
  const v = weaponmasterView(h);
  if (!v) return;
  const behind = view !== "back";                    // 뒤를 볼 때는 등 뒤 무기가 몸 앞에 보인다
  if (back === behind && v.show) {
    v.slots.forEach((id, i) => {
      if (i === v.hand || v.away[i]) return;
      const P = WM_BACK[i] || WM_BACK.at(-1), bob = Math.sin(time * 1.6 + i * 1.3) * 1.4;
      weapon(ctx, id, P.x * ww * 1.4, -hh * P.y + bob, hh * WM_LOOK.backH * P.k, P.a * Math.PI / 180, { aura: WM_BY_ID[id].inherit ? 0.5 : 1 });
    });
  }
  if (back) return;
  // 손에 든 무기 — 검은 휘두를 때 크게 돈다, 활 · 지팡이는 세워 든다
  const id = v.slots[v.hand], w = WM_BY_ID[id];
  if (!w) return;
  const side = view === "side", hx = side ? -ww * 0.22 : ww * 0.3, hy = -hh * 0.34, H = hh * WM_LOOK.handH;
  if (w.kind === "sword") {
    const u = v.sw > 0 ? 1 - v.sw / 0.22 : 1;
    const rot = (side ? -1 : 1) * (v.sw > 0 ? (-1.9 + u * 3.1) : 0.5);
    weapon(ctx, id, hx, hy, H * 0.95, rot, { aura: 0.6 });
  } else if (w.kind === "bow") weapon(ctx, id, hx, hy + H * 0.48, H * 0.95, side ? -0.1 : 0.1, { aura: 0.6 });
  else weapon(ctx, id, hx, -hh * 0.02, H * 1.15, side ? -0.12 : 0.12, { aura: 0.6 });
}

/* ── 연출 ── f 는 fx, t 는 지난 시간(초), sq 는 세로 눌림 */
const heroOf = (g, f) => g?.heroes?.[f.pi];
// 등 뒤 자리(맵 좌표) — 날아간 무기가 떠나고 돌아오는 곳
function backSpot(g, f, i) {
  const h = heroOf(g, f), P = WM_BACK[i] || WM_BACK[0];
  const x = h ? h.x : f.x, y = h ? h.y : f.y, flip = h && h.dir > 0 ? -1 : 1;
  return [x + P.x * 32 * flip, y - 40];
}

// 검 평타 — 은백 참격(pixelfx) + 둥근 빛
function cut(ctx, f, t, sq) {
  const rot = dirRot(f.ax, f.ay, sq), left = f.ax < 0;
  const k = f.r / 92;
  pfx(ctx, "wm_pf_slash", t + 0.05, f.x, f.y - 18, k, { rot, fy: left, op: "lighter" });
  glow(ctx, f.x + f.ax * f.r * 0.55, f.y - 18 + f.ay * f.r * 0.55 * sq, f.r * 0.45, "rgba(200,220,245,0.55)", 1 - t / f.life);
}
// 화살 · 마탄 — 날아가다 끝에서 터진다
function shot(ctx, f, t, sq, bow) {
  const u = clamp(t / f.fly), x0 = f.x, y0 = f.y - 26, x = x0 + f.ax * f.len * u, y = y0 + f.ay * f.len * u * sq;
  const rot = dirRot(f.ax, f.ay, sq), w = WM_BY_ID[f.w], col = w ? w.color : C.gold;
  if (t < f.fly) {
    const tx = x0 + f.ax * f.len * Math.max(0, u - 0.25), ty = y0 + f.ay * f.len * Math.max(0, u - 0.25) * sq;
    streak(ctx, tx, ty, x, y, bow ? 5 : 12, col, "#fff6e6", 0.7);
    if (bow) pfx(ctx, "wm_pf_arrow", t, x, y, 1.3, { rot, op: "lighter" });
    else { glow(ctx, x, y, 22, col, 0.9); glow(ctx, x, y, 8, "#fbe6da", 1); }
  } else {
    const e = t - f.fly;
    pfx(ctx, "wm_pf_hit", e, x, y + 6, bow ? 0.32 : 0.42, { op: "lighter" });
    glow(ctx, x, y, (bow ? 18 : 30) * (1 + e * 3), col, 1 - e / 0.25);
  }
}
/* 슬롯 명령 — 무기가 등 뒤에서 날아가 기술을 쓰고 돌아온다 */
function fly(ctx, f, t, sq, g) {
  const h = heroOf(g, f), pts = f.path.map(([px, py]) => (f.rel && h ? [h.x + px, h.y + py] : [px, py]));
  const home = backSpot(g, f, f.slot), first = pts[0], last = pts.at(-1);
  let x, y, rot = 0, k = 1, a = 1;
  const busyEnd = f.out + f.busy;
  if (t < f.out) { const u = ease(t / f.out); x = home[0] + (first[0] - home[0]) * u; y = home[1] + (first[1] - home[1]) * u; rot = (1 - u) * 0.6; }
  else if (t < busyEnd) {
    const e = t - f.out, u = pts.length > 1 ? clamp(e / Math.max(0.12, SV.dash)) : 1;
    x = first[0] + (last[0] - first[0]) * u; y = first[1] + (last[1] - first[1]) * u;
    if (pts.length > 1) rot = dirRot(last[0] - first[0], (last[1] - first[1]) / sq, sq) + Math.PI / 2;
    k = 1 + ((f.grow || 1) - 1) * ease(e / 0.3);
  } else { const u = ease((t - busyEnd) / f.back); x = last[0] + (home[0] - last[0]) * u; y = last[1] + (home[1] - last[1]) * u; rot = (1 - u) * 0.8; k = (f.grow || 1) + (1 - (f.grow || 1)) * u; a = 1; }
  const id = f.w, col = WM_BY_ID[id]?.color || C.silver;
  glow(ctx, x, y, 26 * k, col, 0.55);
  weapon(ctx, id, x, y, 42 * k, rot, { center: true, aura: 1, a });
}

/* 검 일섬·천단 — 돌진 잔상 → 경로의 은백 검기 교차(후속 6) → 마지막 거대한 수평 참격 */
function sever(ctx, f, t, sq) {
  const rot = dirRot(f.ax, f.ay, sq), x1 = f.x + f.ax * f.len, y1 = f.y + f.ay * f.len * sq, yo = -24;
  if (t < f.dash + 0.25) {                            // 돌진 — 지나간 길에 잔상 · 빛줄
    const u = clamp(t / f.dash), ex = f.x + (x1 - f.x) * u, ey = f.y + (y1 - f.y) * u, fade = 1 - clamp((t - f.dash) / 0.25);
    streak(ctx, f.x, f.y + yo, ex, ey + yo, 26, "#9fb8d8", "#f6f8fb", fade);
    if (f.hand) for (let i = 0; i < nq(4); i++) { const s = (i + 1) / 5 * u; glow(ctx, f.x + (x1 - f.x) * s, f.y + (y1 - f.y) * s + yo, 20, "rgba(210,225,245,0.6)", fade * 0.7); }
  }
  for (let i = 0; i < f.n; i++) {                     // 후속 참격 — 경로 위 여러 자리에서 교차
    const at = f.at0 + i * f.gap, e = t - at;
    if (e < 0) break;
    const last = i === f.n - 1;
    if (last) {
      // 거대한 수평 참격 — 경로를 따라 참격 셋을 이어 그리고, 가운데에 얇은 은빛 선
      const k = Math.min(3, Math.max(1.6, f.len / 150));
      for (let j = 0; j < 3; j++) {
        const s = 0.15 + j * 0.33;
        pfx(ctx, "wm_pf_slash", e * 1.2 + 0.04 + j * 0.03, f.x + (x1 - f.x) * s, f.y + (y1 - f.y) * s + yo + 20, k, { rot, fy: f.ax < 0, op: "lighter", sy: 0.55 });
      }
      streak(ctx, f.x, f.y + yo, x1, y1 + yo, 18, "#9fb8d8", "#f6f8fb", 0.8 * (1 - e / 0.4));
      continue;
    }
    for (let j = 0; j < nq(3); j++) {
      const s = rnd(i, j), px = f.x + (x1 - f.x) * s + (rnd(j, i) - 0.5) * 30, py = f.y + (y1 - f.y) * s + yo + (rnd(i + 3, j) - 0.5) * 24;
      pfx(ctx, "wm_pf_cross", e * 1.6, px, py, 0.7, { rot: rot + (rnd(i, j + 7) - 0.5) * 2.2, op: "lighter" });
    }
  }
}

/* 활 천궁의 낙인 — 앞에 거대한 활(손에서 쓸 때) · 화살촉에 금빛이 모인다 → 긴 궤적의 관통 화살 */
function brand(ctx, f, t, sq, g) {
  const h = heroOf(g, f), hx = h ? h.x : f.x, hy = h ? h.y : f.y;
  const rot = dirRot(f.ax, f.ay, sq), bx = hx + f.ax * 46, by = hy - 30 + f.ay * 46 * sq;
  if (t < f.prep + 0.2) {
    const u = clamp(t / f.prep), fade = 1 - clamp((t - f.prep) / 0.2);
    if (f.hand) weapon(ctx, f.w, bx, by, 42 * (1 + 1.4 * ease(u / 0.5)), 0, { center: true, aura: 1, a: fade });   // 손에 든 활이 커진다(슬롯이면 날아온 활이 sk_wm_fly 에서 커진다)
    for (let i = 0; i < nq(10); i++) {               // 금빛 마력이 화살촉으로
      const a = rnd(i) * TAU, r = 70 * (1 - ((u + rnd(i, 2)) % 1));
      glow(ctx, bx + Math.cos(a) * r, by + Math.sin(a) * r * sq, 5, C.gold, fade * 0.9);
    }
    glow(ctx, bx + f.ax * 18, by + f.ay * 18 * sq, 10 + 26 * u, C.gold, fade);
  }
  if (t >= f.prep) {
    const e = t - f.prep, u = clamp(e / f.fly), x0 = f.x + f.ax * 40, y0 = f.y - 30 + f.ay * 40 * sq;
    const x = x0 + f.ax * f.len * u, y = y0 + f.ay * f.len * u * sq, fade = 1 - clamp((e - f.fly) / 0.4);
    streak(ctx, x0, y0, x, y, 14, C.amber, "#fff2cf", fade);
    if (u < 1) { pfx(ctx, "wm_pf_arrow", e, x, y, 2.2, { rot, op: "lighter" }); glow(ctx, x, y, 34, C.gold, 0.8); }
  }
}
// 낙인 — 대상 머리 위 금빛 마법진, 화살이 연달아 떨어진다(대상을 따라간다)
function mark(ctx, f, t, sq, g) {
  const o = f.mob != null ? g?.mobs?.find((m) => m.id === f.mob && !m.dead) : f.hp != null ? g?.heroes?.[f.hp] : null;
  const x = o ? o.x : f.x, y = o ? o.y : f.y, top = y - (o?.rad || 18) * 2 - 46, fade = 1 - clamp((t - (f.life - 0.3)) / 0.3);
  pfx(ctx, "wm_pf_rune", t, x, top + 18, 0.62, { a: fade, op: "lighter", sy: 0.55 });
  glow(ctx, x, top + 10, 30, C.gold, 0.4 * fade);
  for (let i = 0; i < f.n; i++) {
    const e = t - (f.rainAt + i * f.rainGap);
    if (e < 0 || e > 0.35) continue;
    const u = clamp(e / 0.12), ox = (rnd(i, f.mob ?? 1) - 0.5) * 18;
    const fy = top + 8 + (y - 20 - top) * u;
    streak(ctx, x + ox, top + 8, x + ox, fy, 4, C.amber, "#fff2cf", 1 - clamp((e - 0.12) / 0.2));
    if (u < 1) pfx(ctx, "wm_pf_arrow", e, x + ox, fy, 1.1, { rot: Math.PI / 2, op: "lighter" });
    else pfx(ctx, "wm_pf_hit", e - 0.12, x + ox, y - 12, 0.28, { op: "lighter" });
  }
}

/* 지팡이 트리니티 캐논 — 머리 위에 세 마법진(300 · 210 · 120)이 차례로 펼쳐지고, 그 가운데를 꿰는 진홍 광선(가운데 백색) */
function ring(ctx, x, y, r, rot, spin, a) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(0.3, 1);
  ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= clamp(a);
  ctx.strokeStyle = "#c9423a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  ctx.strokeStyle = "#e0703a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0, TAU); ctx.stroke();
  ctx.fillStyle = "#f09a6a";
  const n = nq(12);
  for (let i = 0; i < n; i++) { const q = spin + i / n * TAU; ctx.fillRect(Math.cos(q) * r * 0.89 - 3, Math.sin(q) * r * 0.89 - 3, 6, 6); }
  ctx.strokeStyle = "rgba(240,154,106,0.6)"; ctx.lineWidth = 1.5;
  ctx.beginPath(); for (let i = 0; i < 3; i++) { const q = -spin * 0.7 + i / 3 * TAU; ctx.lineTo(Math.cos(q) * r * 0.76, Math.sin(q) * r * 0.76); } ctx.closePath(); ctx.stroke();
  ctx.restore();
}
const BEAM_CY = 58;   // pixelfx arcane-beam 칸에서 광선이 지나는 높이(칸 위에서 잼)
function trinity(ctx, f, t, sq, g) {
  const h = heroOf(g, f), ox = h ? h.x : f.x, oy = (h ? h.y : f.y) - 40;   // 머리 위 — 판정 띠(발밑 기준 폭 140)와 많이 어긋나지 않게
  const rot = dirRot(f.ax, f.ay, sq), fireEnd = f.prep + f.fire, out = 1 - clamp((t - fireEnd - f.fade) / 0.3);
  const R = [150, 105, 60], at = [0.4, 0.55, 0.65], gap = [0, 36, 66];
  if (t < 0.4) { const u = t / 0.4; for (let i = 0; i < nq(8); i++) { const a = rnd(i) * TAU, r = 80 * (1 - u); glow(ctx, ox + Math.cos(a) * r, oy + Math.sin(a) * r, 5, "#7a1a20", 0.9); } glow(ctx, ox, oy, 14 + 20 * u, "#d4503a", u); }
  for (let i = 0; i < 3; i++) {                     // 마법진 — 차례로 펼쳐지고 끝나면 차례로 사라진다
    const e = t - at[i], end = fireEnd + f.fade + i * 0.1;
    if (e < 0) continue;
    const a = clamp(e / 0.12) * (1 - clamp((t - end) / 0.25));
    ring(ctx, ox + f.ax * gap[i], oy + f.ay * gap[i] * sq, R[i] * ease(e / 0.15), rot, t * (i % 2 ? -3 : 3), a * 0.9);
  }
  if (t < f.prep || out <= 0) return;
  const e = t - f.prep, thin = t > fireEnd ? 1 - clamp((t - fireEnd) / f.fade) : 1, swell = ease(e / 0.12);
  const sx = ox + f.ax * 66, sy = oy + f.ay * 66 * sq, ex = sx + f.ax * f.len, ey = sy + f.ay * f.len * sq;
  // 판정 폭 140 — 바깥은 옅은 진홍, 안쪽은 붉은 띠, 가운데만 흰빛(색 구성: 외곽 붉은색 · 중심 백색)
  const pulse = 0.85 + Math.sin(e * 40) * 0.15;
  streak(ctx, sx, sy, ex, ey, 140 * swell * thin, "rgba(110,24,34,0.55)", "rgba(156,34,48,0.5)", thin * 0.8);
  streak(ctx, sx, sy, ex, ey, 54 * swell * thin * pulse, "#9c2230", "#e0603a", thin * 0.85);
  streak(ctx, sx, sy, ex, ey, 16 * swell * thin * pulse, "#e0703a", "#fff1e6", thin);
  // pixelfx 광선 — 길이를 따라 칸을 이어 붙인다(불똥 · 맥동 무늬)
  const seg = 204 * 2.2, n = Math.ceil(f.len / seg);
  for (let i = 0; i < n; i++) pfx(ctx, "wm_pf_beam", e + i * 0.13, sx + f.ax * seg * i, sy + f.ay * seg * i * sq, 2.2, { rot, a: thin, op: "lighter", cy: BEAM_CY });
  glow(ctx, sx, sy, 60 * thin, "#f09a6a", 0.8);
  glow(ctx, ex, ey, 70 * thin, "#d4503a", 0.7);
  for (let i = 0; i < nq(10); i++) {                // 검붉은 입자
    const s = (rnd(i) + e * 0.8) % 1, side = (rnd(i, 4) - 0.5) * 150 * thin;
    glow(ctx, sx + f.ax * f.len * s - f.ay * side, sy + (f.ay * f.len * s + f.ax * side) * sq, 6, "#7a1a20", thin);
  }
}

const KINDS = { sk_wm_cut: cut, sk_wm_arrow: (c, f, t, s) => shot(c, f, t, s, true), sk_wm_bolt: (c, f, t, s) => shot(c, f, t, s, false),
  sk_wm_fly: fly, sk_wm_sever: sever, sk_wm_brand: brand, sk_wm_mark: mark, sk_wm_trinity: trinity };
export const WEAPONMASTER_CAP = Object.fromEntries(Object.keys(KINDS).map((k) => [k, k === "sk_wm_mark" ? 10 : k === "sk_wm_arrow" || k === "sk_wm_bolt" || k === "sk_wm_cut" ? 8 : 4]));
export const WEAPONMASTER_GROUND = new Set();

export function drawWeaponmasterFx(ctx, f, p, sq, g, _time, quality = 1) {
  const fn = KINDS[f.kind]; if (!fn) return false;
  DETAIL = clamp(quality, 0.15, 1);
  warmWeaponmaster();
  ctx.save();
  try { fn(ctx, f, clamp(p) * f.life, sq, g); } finally { ctx.restore(); }
  return true;
}

/* 슬롯 아이콘 — 무기 그림을 칸에 맞춰 보인다(모양 · 번호로 구분, 부록 D 10) */
export function wmIconStyle(id, size = 40) {
  return { width: size, height: size, backgroundImage: `url(${wmWeaponSrc(id)})`, backgroundSize: "contain", backgroundPosition: "center", backgroundRepeat: "no-repeat" };
}
