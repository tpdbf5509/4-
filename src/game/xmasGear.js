/* 크리스마스 장비 판정(테스트 서버 전용) — 산타 장신구 세트 효과 · 크리스마스 무기 6종 전용 스킬. 수치는 xmasGearData.js.
   방장(전용 서버)만 판정한다. 무기 스킬 진행은 h.ws.xmas(스냅샷 줄 46 끝), 세트 상태는 h.xg, 빙판 · 눈밭은 g.xz.
   E 는 rpg.js 의 xmasEngine — 피해 · 대상 찾기 · 이동 · 상태 이상을 그대로 빌려 쓴다. */
import { XMAS_SET as XS, XMAS_SKILLS as SK } from "./xmasGearData.js";
import { xmasOn } from "./xmasLive.js";
import { XMAS_ARMOR } from "./christmasData.js";
import { worldSetCount } from "./armor.js";
import { duelHealing } from "./duelBalance.js";
import { foeAt } from "./combatRules.js";
const SQ = 0.78;                                  // 땅 비율(rpg.js RPG.squash 와 같다)

/* ── 산타 방어구 세트(12월 13일 사용자 정정 — 장신구가 아니라 산타 방어구 2 · 4부위) ── */
// 입은 산타 방어구 부위 수. 테스트 서버에서만 켠다(정한 해석)
export function xmasSetN(g, h) {
  if (!xmasOn(g) || !h || !h.bag) return 0;
  return worldSetCount(h, XMAS_ARMOR.set);
}
const xg = (h) => h.xg || (h.xg = { n: 0, cd2: 0, coat: 0, coatCd: 0, aspdT: 0, gCd: 0, fr: 0 });
// 공격 속도 배수(heroCd 가 나눈다) — 눈사람 외투가 깨진 뒤 4초
export const xmasAspdMul = (h) => (h.xg && h.xg.aspdT > 0 ? 1 + XS.duel4.aspd : 1);
// 손님 화면 그림용 — [외투, 공격 속도 남은 초](스냅샷 영웅 줄 54 extra.xc)
export const xmasPack = (h) => (h.xg && (h.xg.coat || h.xg.aspdT > 0) ? [h.xg.coat ? 1 : 0, Math.round(h.xg.aspdT * 10) / 10] : 0);

// 매 틱 — 쿨타임 · 외투 · 빙판 · 눈밭
export function xmasTick(E, g, h, dt) {
  const n = xmasSetN(g, h);
  if (!n) { if (h.xg) h.xg = null; return; }
  const s = xg(h);
  s.cd2 = Math.max(0, s.cd2 - dt); s.aspdT = Math.max(0, s.aspdT - dt); s.gCd = Math.max(0, s.gCd - dt); s.fr = Math.max(0, s.fr - dt);
  if (n >= XS.need[1] && E.isPvp(h.map)) {
    if (h.dph !== 2) { s.coat = 1; s.coatCd = XS.duel4.every; }   // 결투 시작 전 — 바로 두른다
    else if (!s.coat && (s.coatCd -= dt) <= 0) { s.coat = 1; s.coatCd = XS.duel4.every; E.fx(g, h.map, { kind: "sk_xg_coat_on", x: h.x, y: h.y, follow: h.pi, t: 0.6, life: 0.6, snd: "ice" }); }
  } else if (s.coat) s.coat = 0;
}
// 빙판 · 눈밭 — 한 번에 모두(rpgStep 이 부른다)
export function xmasZones(E, g, dt) {
  if (!g.xz || !g.xz.length) return;
  g.xz = g.xz.filter((z) => (z.t -= dt) > 0);
  for (const z of g.xz) {
    const h = g.heroes[z.pi];
    if (!h || h.who !== z.who || h.map !== z.map) { z.t = 0; continue; }
    if (z.k === "ice") {                          // 빙판 — 결투 상대만 느리게
      if ((z.acc -= dt) > 0) continue;
      z.acc = XS.duel2.tick;
      E.duelFoes(g, h, z.x, z.y, z.r).forEach((o) => {
        E.ccHero(o, { slow: XS.duel2.tick + 0.15, slowAmt: XS.duel2.slowAmt });
        const q = o.xgFr || 0; if (g.t - q > 0.6) { o.xgFr = g.t; E.fx(g, o.map, { kind: "sk_xg_frost", x: o.x, y: o.y, follow: o.pi, t: 0.7, life: 0.7 }); }
      });
    } else {                                      // 눈밭 — 위에 선 나와 파티원 회복
      E.allies(g, h, z.x, z.y, z.r).forEach((o) => { if (o.down <= 0 && o.hp < o.max) o.hp = Math.min(o.max, o.hp + duelHealing(o, o.max * XS.field2.heal * dt)); });
    }
  }
}
// 눈밭 위 몬스터 — 받는 피해 +8%(hitMob 이 곱한다)
export function xmasMobTake(g, m) {
  if (!g.xz || !g.xz.length) return 1;
  for (const z of g.xz) if (z.k === "snow" && z.map === m.map && Math.hypot(m.x - z.x, (m.y - z.y) / SQ) <= z.r + (m.rad || 16) * 0.5) return 1 + XS.field2.take;
  return 1;
}
// 몬스터를 쳤다(hitMob) — 2세트 눈밭(스킬) · 4세트 선물 상자
export function xmasMobHit(E, g, h, m, skill) {
  const n = xmasSetN(g, h); if (n < XS.need[0] || E.isPvp(h.map)) return;
  const s = xg(h);
  if (skill && h.cast && !h.cast.xgSnow) {
    h.cast.xgSnow = 1;
    const mine = (g.xz || []).filter((z) => z.k === "snow" && z.pi === h.pi);
    if (mine.length >= XS.field2.max) mine[0].t = 0;
    (g.xz || (g.xz = [])).push({ k: "snow", pi: h.pi, who: h.who, map: h.map, x: m.x, y: m.y, r: XS.field2.r, t: XS.field2.dur });
    E.fx(g, h.map, { kind: "sk_xg_snow", x: m.x, y: m.y, r: XS.field2.r, t: XS.field2.dur, life: XS.field2.dur, snd: "ice" });
  }
  if (n >= XS.need[1] && s.gCd <= 0) {
    s.gCd = XS.field4.every;
    const F = XS.field4, x = m.x, y = m.y, map = h.map, who = h.who;
    E.fx(g, map, { kind: "sk_xg_gift", x, y, r: F.r, fall: F.delay, t: F.delay + 0.7, life: F.delay + 0.7 });
    // shortcut: 떨어지는 0.7초는 later 로 기다린다 — 방장이 바뀌면 그 상자는 사라진다, 서버 판정만 쓰는 지금은 그대로 둔다
    E.later(g, F.delay, () => {
      if (g.heroes[h.pi] !== h || h.who !== who || h.map !== map || h.down > 0) return;
      const c = E.newCast(h); c.sid = "sk_xg_gift";
      const base = E.base(h) * F.mul;
      E.noProc(() => E.near(g, h, x, y, F.r).forEach((o) => { const p = h.cast; h.cast = c; try { E.strike(g, h, o, base); } finally { h.cast = p; } }));
      E.cdCut(h, F.cdCut);
      g.shake = Math.max(g.shake || 0, 0.3);
    });
  }
}
// 결투 상대를 쳤다(hitFoe) — 2세트 빙판(3번마다)
export function xmasFoeHit(E, g, h, o) {
  if (!E.isPvp(h.map) || xmasSetN(g, h) < XS.need[0]) return;
  const s = xg(h);
  if (s.cd2 > 0) return;
  if (++s.n < XS.duel2.hits) return;
  s.n = 0; s.cd2 = XS.duel2.cd;
  (g.xz || (g.xz = [])).push({ k: "ice", pi: h.pi, who: h.who, map: h.map, x: o.x, y: o.y, r: XS.duel2.r, t: XS.duel2.dur, acc: 0 });
  E.fx(g, h.map, { kind: "sk_xg_ice", x: o.x, y: o.y, r: XS.duel2.r, t: XS.duel2.dur, life: XS.duel2.dur, snd: "ice" });
}
// 결투에서 맞았다(hurtHero) — 외투가 있으면 이번 피해를 줄이고 깨진다. 돌려주는 값: 피해 배수
export function xmasCoatTake(E, g, h, source) {
  const s = h.xg;
  if (!s || !s.coat || !E.isPvp(h.map) || h.dph !== 2 || !source || !source.hero) return 1;
  const D = XS.duel4;
  s.coat = 0; s.coatCd = D.every; s.aspdT = D.aspdT;
  E.duelFoes(g, h, h.x, h.y, D.r).forEach((o) => {
    const dx = o.x - h.x, dy = (o.y - h.y) / SQ, d = Math.hypot(dx, dy) || 1;
    E.ccHero(o, { kb: [dx / d, dy / d, D.push] });
    E.ccHero(o, { stun: D.freeze + 0.2 });       // 밀려나는 0.2초 뒤 0.8초 빙결
    E.fx(g, o.map, { kind: "sk_xg_freeze", x: o.x, y: o.y, follow: o.pi, t: D.freeze + 0.2, life: D.freeze + 0.2 });
  });
  E.fx(g, h.map, { kind: "sk_xg_coat_break", x: h.x, y: h.y, r: D.r, t: 0.7, life: 0.7, snd: "crit" });
  E.say(g, h.map, h.x, h.y - 100, "눈사람 외투", "#dff4ff");
  return 1 - D.cut;
}

/* ── 무기 전용 스킬 — X 키 ── */
const key = (o) => (o.type ? `m${o.id}` : `h${o.who || o.pi}`);
const stop = (h) => { if (h.ws) h.ws.xmas = null; };
const valid = (E, g, h, c) => h.loaded && h.down <= 0 && h.map === c.map && E.held(h) === c.id && !E.safe(h.map) && !E.trading(h);
function hit(E, g, h, c, o, mul, once) {
  if (!E.alive(g, h, o, c.map)) return;
  if (once) { const k = key(o); if (c.hits.includes(k)) return; c.hits.push(k); }
  const p = h.cast; h.cast = c.cap;
  try { E.strike(g, h, o, c.base * mul); } finally { h.cast = p; }
}
const fxOf = (E, g, h, c, kind, extra) => E.fx(g, c.map, { kind, x: c.x, y: c.y, ax: c.ax, ay: c.ay, ox: c.ox, oy: c.oy, pi: h.pi, ...extra });
const pt = (c, along, side, sq) => [c.ox + c.ax * along - c.ay * side, c.oy + (c.ay * along + c.ax * side) * sq];

export function castXmasWeapon(E, g, h, id) {
  const W = SK[id]; if (!W) return false;
  if (h.ws.xmas && h.ws.xmas.id === id) return true;
  const S = W.skill, [ax, ay] = id === "xmas_staff" || id === "xmas_tome" ? E.aim(g, h, S.reach) : E.aim(g, h, S.len || S.r || 300);
  const c = { id, map: h.map, t: 0, ax, ay, ox: h.x, oy: h.y, x: h.x, y: h.y, base: E.base(h), cap: h.cast, hits: [], ev: 0,
    token: `${h.who || h.pi}:${g.t}:${id}` };
  if (id === "xmas_staff" || id === "xmas_tome") {   // 지정한 곳 — 겨눈 쪽 가장 가까운 적, 없으면 reach 끝
    const [o] = E.near(g, h, h.x, h.y, S.reach);
    [c.x, c.y] = o ? [o.x, o.y] : E.end(h, ax, ay, S.reach * 0.7);
  }
  h.ws.xmas = c; h.ws.wcd = S.cd * E.cooldown(h); h.swing = 0.3;
  E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 104, text: W.name, color: "#dff4ff", who: h.pi, t: 0.8, life: 0.8 });
  if (id === "xmas_staff") fxOf(E, g, h, c, "sk_xg_flower", { r: S.r, t: S.life, life: S.life, snd: "ice" });
  else if (id === "xmas_great") {
    [c.x, c.y] = E.end(h, ax, ay, S.ahead);
    E.arc(g, h, ax, ay, S.r, S.half).forEach((o) => hit(E, g, h, c, o, S.mul));
    fxOf(E, g, h, c, "sk_xg_crown", { r: S.r, cr: S.crownR, half: S.half, delay: S.delay, t: S.life, life: S.life, snd: "boom" });
    g.shake = Math.max(g.shake || 0, 0.25);
  } else if (id === "xmas_katana") {
    const [o] = E.near(g, h, h.x, h.y, S.dist);  // 겨눈 쪽 가장 가까운 적 — 없으면 dist 끝까지
    const [x, y] = o ? [o.x - Math.sign(o.x - h.x || 1) * 30, o.y] : E.end(h, ax, ay, S.dist);
    c.ph = "go"; c.lx = h.x; c.ly = h.y; c.t2 = 0;
    E.move(h, { x, y }, S.dash);
    fxOf(E, g, h, c, "sk_xg_sled", { tx: x, ty: y, dash: S.dash, t: S.dash + 0.1, life: S.dash + 0.1, snd: "dash" });
  } else if (id === "xmas_xbow") {
    const L = E.lineFrom(g, h, h.x, h.y, ax, ay, S.len, S.width);
    const o = L.sort((a, b) => ((a.x - h.x) * ax + (a.y - h.y) / E.squash * ay) - ((b.x - h.x) * ax + (b.y - h.y) / E.squash * ay))[0];
    const along = o ? Math.max(30, (o.x - h.x) * ax + ((o.y - h.y) / E.squash) * ay) : S.len;
    c.tgt = o ? (o.type ? { m: o.id } : { h: o.pi }) : null; c.along = along;
    [c.x, c.y] = pt(c, along, 0, E.squash);
    fxOf(E, g, h, c, "sk_xg_bolt", { along, fl: S.flight, delay: S.delay, back: S.back, bw: S.backW, t: S.life, life: S.life, snd: "shot" });
  } else if (id === "xmas_tome") {
    c.in = [];
    fxOf(E, g, h, c, "sk_xg_ward", { r: S.r, dur: S.dur, t: S.life, life: S.life, snd: "bless" });
  } else if (id === "xmas_bow") {
    fxOf(E, g, h, c, "sk_xg_deer", { len: S.len, fl: S.flight, split: S.split, len2: S.len2, fl2: S.flight2, t: S.life, life: S.life, snd: "shot" });
  }
  return true;
}
export function tickXmasWeapon(E, g, h, dt) {
  const c = h.ws && h.ws.xmas; if (!c) return;
  if (!valid(E, g, h, c)) { stop(h); return; }
  const S = SK[c.id] && SK[c.id].skill; if (!S) { stop(h); return; }
  c.t += dt;
  if (c.id === "xmas_staff") {
    if (c.ev === 0 && c.t >= S.open) { c.ev = 1; E.near(g, h, c.x, c.y, S.r).forEach((o) => hit(E, g, h, c, o, S.mulOpen)); }
    if (c.ev === 1 && c.t >= S.close) {
      c.ev = 2;
      E.near(g, h, c.x, c.y, S.r).forEach((o) => { hit(E, g, h, c, o, S.mulClose); if (!o.cc && o.type) E.ccAny(g, h, o, { ps: S.slow }); });
    }
    if (c.t >= S.life) stop(h);
  } else if (c.id === "xmas_great") {
    if (c.ev === 0 && c.t >= S.delay) { c.ev = 1; E.near(g, h, c.x, c.y, S.crownR).forEach((o) => hit(E, g, h, c, o, S.mul2)); g.shake = Math.max(g.shake || 0, 0.3); }
    if (c.t >= S.life) stop(h);
  } else if (c.id === "xmas_katana") {
    if (c.ph === "go") {                         // 설매 돌진 — 지나는 길의 적을 한 번씩
      c.t2 += dt;
      const dx = h.x - c.lx, dy = (h.y - c.ly) / E.squash, len = Math.hypot(dx, dy);
      if (len > 0.5) E.lineFrom(g, h, c.lx, c.ly, dx / len, dy / len, len, S.width).forEach((o) => hit(E, g, h, c, o, S.mul, true));
      c.lx = h.x; c.ly = h.y;
      if (c.t2 >= S.dash && !(h.dash > 0)) {
        c.ph = "cut"; c.t2 = 0; c.ev = 0; c.x = h.x; c.y = h.y;
        fxOf(E, g, h, c, "sk_xg_katana", { r: S.r, n: S.cuts, gap: S.gap, t: S.life, life: S.life, snd: "slash" });
      }
    } else if (c.ph === "cut") {                 // 설야 잔영 — gap 초마다 한 방향씩 여덟 번
      c.t2 += dt;
      while (c.ev < S.cuts && c.t2 >= c.ev * S.gap) { c.ev++; E.near(g, h, c.x, c.y, S.r).forEach((o) => hit(E, g, h, c, o, S.mulCut)); }
      if (c.ev >= S.cuts && c.t2 >= S.cuts * S.gap + 0.2) stop(h);
    }
  } else if (c.id === "xmas_xbow") {
    if (c.ev === 0 && c.t >= S.flight) {
      c.ev = 1;
      const o = c.tgt && (c.tgt.m != null ? E.mob(g, c.tgt.m) : foeAt(g, c.tgt.h));
      if (o && E.alive(g, h, o, c.map)) { hit(E, g, h, c, o, S.mul); c.x = o.x; c.y = o.y; }
    }
    if (c.ev === 1 && c.t >= S.flight + S.delay) {   // 표적 자리에서 뒤쪽으로 터진다 — 표적도 맞는다
      c.ev = 2; c.hits = [];
      E.lineFrom(g, h, c.x - c.ax * 20, c.y - c.ay * 20 * E.squash, c.ax, c.ay, S.back, S.backW).forEach((o) => hit(E, g, h, c, o, S.mul2, true));
      g.shake = Math.max(g.shake || 0, 0.2);
    }
    if (c.t >= S.life) stop(h);
  } else if (c.id === "xmas_tome") {
    if (c.t < S.dur && !E.isPvp(h.map)) {         // 처음 들어간 아군에게 보호막(사냥에서만)
      E.allies(g, h, c.x, c.y, S.r).forEach((o) => {
        if (c.in.includes(o.pi)) return;
        c.in.push(o.pi);
        if (E.shield(o, o.max * S.shield, S.shieldT)) E.fx(g, o.map, { kind: "sk_xg_star_shield", x: o.x, y: o.y, follow: o.pi, t: 0.8, life: 0.8 });
      });
    }
    if (c.ev === 0 && c.t >= S.dur) { c.ev = 1; E.near(g, h, c.x, c.y, S.r).forEach((o) => hit(E, g, h, c, o, S.mul)); }
    if (c.t >= S.life) stop(h);
  } else if (c.id === "xmas_bow") {
    const go = Math.min(1, c.t / S.flight) * S.len;
    if (go > (c.go || 0)) {
      const [x0, y0] = pt(c, c.go || 0, 0, E.squash);
      E.lineFrom(g, h, x0, y0, c.ax, c.ay, go - (c.go || 0), S.width).forEach((o) => hit(E, g, h, c, o, S.mul, true));
      c.go = go;
    }
    if (c.t >= S.flight) {                        // 끝에서 두 갈래 — 갈라진 화살끼리는 같은 적을 한 번만
      if (!c.br) { c.br = 0; c.hits2 = []; }
      const k = Math.min(1, (c.t - S.flight) / S.flight2) * S.len2;
      if (k > c.br) {
        const [ex, ey] = pt(c, S.len, 0, E.squash);
        [-S.split, S.split].forEach((a) => {
          const cs = Math.cos(a), sn = Math.sin(a), bx = c.ax * cs - c.ay * sn, by = c.ay * cs + c.ax * sn;
          const sx = ex + bx * c.br, sy = ey + by * c.br * E.squash;
          E.lineFrom(g, h, sx, sy, bx, by, k - c.br, S.width2).forEach((o) => {
            const q = key(o); if (c.hits2.includes(q)) return; c.hits2.push(q);
            hit(E, g, h, c, o, S.mul2);
          });
        });
        c.br = k;
      }
    }
    if (c.t >= S.life) stop(h);
  }
}
export const xmasBusy = (h) => !!(h && h.ws && h.ws.xmas && h.ws.xmas.id === "xmas_katana" && h.ws.xmas.ph !== "cut");
