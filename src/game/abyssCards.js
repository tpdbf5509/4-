/* ── RPG 심연의 탑 강화 카드 — 판정 (수치는 abyssCardData.js) ─────────────
   h.ac 가 있는 동안(탑 안)만 듣는다. 탑을 나오면 지운다(acEnd).
   h.ac = { c 번호 → 등급(1 브론즈 · 2 골드 · 3 다이아, 저주 포함), o 보이는 선택지, ok 0 강화 · 1 저주,
            q 남은 강화 카드 고르기, cq 남은 저주 선택, rr 새로고침, sh · shT 카드 보호막,
            gr 숙성 { a 공격 · h 체력 · p 성장통 · pend [[남은 층, 몫]] }, ch 여분 대시, ls 마지막 버팀목을 썼는가,
            ph 탑 단계(go · next · fail), big 정예 · 보스가 있는가, t 판정용 시계 · 셈(손님에게 가지 않는다) }
   스냅샷은 rpg.js rpgPack 의 ac 줄(acPack · acUnpack). 방장만 판정하고 손님은 고른 카드 · 선택지 · 보호막만 받는다.
   rpg.js 의 함수(피해 · 몹 찾기 · 연출)는 acBind 로 받는다 — 서로 불러오면 고리가 생긴다.
   「기본 공격 사용 · 적중」「스킬 사용 · 적중」「설치형」「근접」 같은 말의 뜻과 카드마다의 기준은 docs/규칙/심연의-탑-카드-판정.md */
import { shieldAbsorption } from "./combatRules.js";
import { duelHealing } from "./duelBalance.js";
import { GRACE, CARDS, CARD_BY_N, CURSE_FROM, isCurse, ELITE } from "./abyssCardData.js";

let E = null;
export function acBind(e) { E = e; }

/* ── 값 ───────────────────────────────────────────── */
// 그 카드의 지금 등급 값(없으면 0) — 다이아 기준 수치를 등급으로 낮춘 값. 단위는 카드 글과 같다(대개 %)
export function V(h, n) {
  const t = h && h.ac && h.ac.c[n];
  return t ? CARD_BY_N[n].tv[t - 1] : 0;
}
const P = (h, n) => V(h, n) / 100;
const hpR = (h) => (h.max > 0 ? h.hp / h.max : 1);
const runGo = (h) => h.ac && h.ac.ph === "go";

/* 스탯 배율 — 방장 · 손님이 같이 쓴다(손님은 대쉬를 먼저 그린다) */
export function acAtkMul(h) {
  if (!h || !h.ac) return 1;
  const r = hpR(h);
  let p = V(h, 1) - V(h, 171) + (h.ac.gr ? h.ac.gr.a : 0);
  if (r >= 0.9) p += V(h, 21);
  if (r <= 0.3) p += V(h, 22);
  return Math.max(0.1, 1 + p / 100);
}
export function acAspdMul(h) {
  if (!h || !h.ac) return 1;
  const t = h.ac.t || {};
  let p = V(h, 2) + V(h, 94) - V(h, 172);
  if ((t.killT ?? 99) < 5) p += V(h, 27);
  if (V(h, 36) && acShieldSum(h) > 0) p += V(h, 36);
  if (t.moving) p += V(h, 95);
  if ((t.dodgeT ?? 99) < 3) p += V(h, 99);
  return Math.max(0.2, 1 + p / 100);
}
export function acRangeMul(h) { return h && h.ac ? Math.max(0.3, 1 + (V(h, 3) - V(h, 173)) / 100) : 1; }
export function acAreaMul(h) { return h && h.ac ? Math.max(0.3, 1 + (V(h, 4) - V(h, 174)) / 100) : 1; }
export function acHpMul(h) {
  if (!h || !h.ac) return 1;
  const gr = h.ac.gr || {};
  const p = V(h, 41) - V(h, 177) + (gr.h || 0) + (gr.p || 0) + (h.ac.big ? V(h, 158) : 0);
  return Math.max(0.2, 1 + p / 100);
}
export function acSpeedMul(h) {
  if (!h || !h.ac) return 1;
  const t = h.ac.t || {};
  let p = V(h, 81) - V(h, 180);
  if (hpR(h) <= 0.3) p += V(h, 87);
  if ((t.killT ?? 99) < 3) p += V(h, 88);
  if (runGo(h) && (t.ft ?? 99) < 8) p += V(h, 89);
  return Math.max(0.3, 1 + p / 100);
}
export const acDashDist = (h) => (h && h.ac ? Math.max(0.3, 1 + (V(h, 82) - V(h, 182)) / 100) : 1);
export const acDashCd = (h) => (h && h.ac ? Math.max(0.2, 1 - (V(h, 83) - V(h, 181)) / 100) : 1);
// 스킬 대기 — 값만 셈한다. 민첩한 준비(98)는 쓰기에 성공했을 때 비운다(commit)
export const acCdMul = (h) => (h && h.ac ? Math.max(0.3, 1 - (V(h, 101) + V(h, 93) - V(h, 183)) / 100) : 1);
export function acSkillCd(h, cd) {
  if (!h || !h.ac) return cd;
  return cd * acCdMul(h) * (h.ac.t?.agile ? 1 - P(h, 98) : 1);
}
export const acSkArea = (h) => (h && h.ac ? 1 + P(h, 102) : 1);
export const acSkReach = (h) => (h && h.ac ? 1 + P(h, 104) : 1);
export const acZoneDur = (h) => (h && h.ac ? 1 + P(h, 103) : 1);   // 설치형 스킬(바닥 · 공간에 남아 초 단위로 가는 것)의 지속시간
/* 사거리 도우미 — 직업 파일이 제 상수에 곱한다. 탑 밖(h.ac 없음)이면 값 그대로.
   acFar 스킬 사거리(104) · acFarOf 스킬 수치 묶음의 len · reach · range 를 한꺼번에 · acBase 날아가는 평타 사거리(003 · 173)
   · acSwing 둘레를 베는 평타의 반경(사거리 × 범위 003 · 004 · 173 · 174, 전사 평타와 같은 셈) */
const scaled = (v, k) => (k === 1 ? v : Math.round(v * k));
export const acFar = (h, v) => scaled(v, acSkReach(h));
export function acFarOf(h, D) {
  const k = acSkReach(h);
  return k === 1 || !D ? D : farAll(D, k);
}
const FAR_KEYS = ["len", "reach", "range"];
const farAll = (D, k) => Object.fromEntries(Object.entries(D).map(([key, v]) => [key, FAR_KEYS.includes(key) && typeof v === "number" ? Math.round(v * k) : v && v.constructor === Object ? farAll(v, k) : v]));
export const acWide = (h, v) => scaled(v, acSkArea(h));          // 스킬 범위(102)만 — 룬 범위 능력치(wide)를 안 듣던 곳에 쓴다. 탑 밖 수치를 바꾸지 않는다
export const acBase = (h, v) => scaled(v, acRangeMul(h));
export const acSwing = (h, v) => scaled(v, acRangeMul(h) * acAreaMul(h));
export const acFly = (h) => (h && h.ac ? 1 / (1 + P(h, 105)) : 1);
// 치명타 — hitMob 이 더한다
export function acCritAdd(h, m, skill) {
  if (!h || !h.ac) return 0;
  let p = V(h, 5) - V(h, 175);
  if (m && m.hp <= m.max * 0.5) p += V(h, 40);
  if (skill) p += V(h, 109);
  if ((h.ac.t?.stillT || 0) >= 2) p += V(h, 156);
  return p / 100;
}
export function acCdmgAdd(h, skill) {
  if (!h || !h.ac) return 0;
  return (V(h, 6) - V(h, 176) + (skill ? V(h, 110) : 0)) / 100;
}
// 내가 거는 상태이상 — soak · 카드가 같이 쓴다
export const acBurnMul = (h) => (h && h.ac ? 1 + P(h, 126) : 1);
export const acPoisonMul = (h) => (h && h.ac ? 1 + P(h, 127) : 1);
export const acDotDur = (h) => (h && h.ac ? 1 + P(h, 131) : 1);
export const acSlowDur = (h) => (h && h.ac ? 1 + P(h, 129) : 1);
export const acStunDur = (h) => (h && h.ac ? 1 + P(h, 130) : 1);
/* 내가 기절을 건다 — 늘린 시간을 돌려준다. 새로 기절한 적이면 충격의 여파(138)로 둘레를 늦춘다.
   직업 · 무기 · 원소가 m.stun 을 직접 쓰는 곳도 이 함수를 거친다(탑 밖이면 sec 그대로) */
export function acStun(g, h, m, sec) {
  if (!h || !h.ac || !m || !m.dg || m.dead) return sec;
  if (V(h, 138) && !(m.stun > 0)) others(g, h, m, 160, 6).forEach((q) => { q.slow = Math.max(q.slow, V(h, 138) * acSlowDur(h)); });
  return sec * acStunDur(h);
}
// 내가 몹에게 거는 군중 제어 묶음 — ccAny 가 부른다. 보스 저항 · 면역은 그 뒤 ccMob 이 그대로 셈한다
export function acMobCc(g, h, m, c) {
  if (!h || !h.ac || !m.dg) return c;
  const o = { ...c };
  if (o.stun) o.stun = acStun(g, h, m, o.stun);
  if (o.slow) o.slow *= acSlowDur(h);
  if (o.ps) o.ps = [o.ps[0] * acSlowDur(h), o.ps[1]];
  return o;
}
/* 지속 피해를 건다 — 화상 · 중독 · 출혈이 함께 쓴다.
   같은 사람이 다시 걸면 긴 시간 · 센 피해로 이어 가고, 끝난 뒤에는 새 값으로 시작한다.
   다른 사람이 건 것이 남아 있으면 더 센 쪽의 피해 · 시간 · 주인만 남는다(센 피해의 주인이 약한 사람으로 바뀌지 않게) */
const DOTS = { burn: ["burn", "bdps", "bby"], poison: ["poison", "pdps", "pby"], bleed: ["acB", "acBd", "acBby"] };
export function acDot(m, kind, pi, dur, dps) {
  const [T, D, W] = DOTS[kind], on = m[T] > 0, mine = on && m[W] === pi;
  if (on && !mine && m[D] > dps) return false;
  m[D] = mine ? Math.max(m[D], dps) : dps;
  m[T] = mine ? Math.max(m[T], dur) : dur;
  m[W] = pi;
  return true;
}
// 내게 걸리는 상태이상 — ccHero 가 부른다
export function acCc(h, c) {
  if (!h || !h.ac) return c;
  const o = { ...c };
  if (o.slow) o.slow *= 1 - P(h, 90);
  const st = 1 - P(h, 91);
  if (o.stun) o.stun *= st;
  if (o.bind) o.bind *= st;
  if (o.air) o.air *= st;
  if (o.kb) o.kb = [o.kb[0], o.kb[1], o.kb[2] * (1 - P(h, 92))];
  return o;
}

/* ── 상태 ─────────────────────────────────────────── */
/* 판정용 시계 · 셈 — 유효 기간으로 나눈다
   RUN_KEEP 등반당(층이 바뀌어도 이어진다) · FLOOR_KEEP 층당(층이 열릴 때 처음으로). 둘 다 스냅샷 · 저장 기록에 실려 방장 승계 · 서버 재시작 · 이어 오르기 뒤에도 남는다.
   나머지(몇 초짜리 시계 · 몹마다 맞힌 수 · 시전 기록)는 이어지지 않는다 — 몹과 날아가던 것이 사라지거나 곧 끝나는 값이다 */
const RUN_KEEP = ["atkN", "hitN", "skN", "kills", "flow", "nextAfterSk", "nextDash", "nextCharged", "agile", "walk", "chT", "flaw"];
const FLOOR_KEEP = ["ft", "first", "eliteBuff", "flawOn", "hurtN", "emerg", "aid", "crisis"];
const freshT = () => ({ ft: 0, hurtT: 99, healT: 99, killT: 99, dashT: 99, dodgeT: 99, stillT: 0, moveT: 0, moving: 0, walk: 0,
  nearN: 0, last1: 0, scanT: 0, kills: 0, atkN: 0, hitN: 0, skN: 0, flow: 0,
  nextAfterSk: 0, nextDash: 0, nextCharged: 0, lastB: null, chain: new Map(), hm: new Map(), bm: new Map(), first: -1, eliteBuff: 0, flaw: 0, flawOn: 0, hurtN: 0, emerg: 0, aid: 0, crisis: 0,
  rep: {}, lastSk: "", rdy: {}, up: 0, use: {}, wait: {}, stage: {}, held: null, open: new Set(), regenT: 0, fullT: 0, spikeT: 0, bleedT: 0, chT: 0, agile: 0, px: null, py: null, healFx: 0 });
// fee — 이 사람이 실제로 낸 입장료(같이 들어온 파티원 · 관리자 · /탑 은 0)
export function acStart(g, h, fee = 0) {
  h.ac = { fee, c: {}, o: [], ok: 0, q: GRACE.start, cq: 0, rr: 0, sh: 0, shT: 0, gr: { a: 0, h: 0, p: 0, pend: [] }, ch: 0, ls: 0, ph: "next", big: 0, v: 1, t: freshT() };
  acNext(g, h);
}
const tOf = (h) => h.ac.t || (h.ac.t = freshT());
// 체력 비율을 지키며 최대 체력을 다시 셈한다
function refreshKeep(h) {
  const r = hpR(h);
  E.refreshHp(h, false);
  if (h.down <= 0) h.hp = Math.max(1, Math.min(h.max, Math.round(r * h.max)));
}
/* 탑을 나왔다 — 입장료 환급 · 추가를 셈하고 카드를 지운다.
   환급(164)은 실제로 낸 입장료 몫만 — 내지 않은 파티원에게 없던 코인이 생기지 않는다.
   추가(191)는 정해진 입장료 기준 — 저주로 카드를 한 장 더 받았으니 무료 참가자도 값을 치른다 */
export function acEnd(g, h) {
  if (!h || !h.ac) return;
  const d = Math.round((h.ac.fee || 0) * P(h, 164) - E.fee * P(h, 191));
  h.ac = null;
  E.refreshHp(h, false);
  if (!d || h.admin || !h.loaded) return;
  h.coins = Math.max(0, h.coins + d);
  E.sys(g, h.pi, d > 0 ? `검소한 등반가 — 입장료 ${d.toLocaleString("ko-KR")}코인을 돌려받았습니다.` : `탐욕스러운 상인 — 입장료 ${(-d).toLocaleString("ko-KR")}코인을 더 냈습니다.`);
}

/* ── 선택지 ───────────────────────────────────────── */
const canHave = (h, c) => (h.ac.c[c.n] || 0) < 3 && (!c.jobs || E.ranged(h));   // jobs — 투사체 평타 카드(105 · 106). 히든 직업은 바탕 직업이 아니라 제 평타로 가린다
function pickN(list, n) {
  const a = list.slice(), out = [];
  while (out.length < n && a.length) out.push(a.splice(Math.floor(Math.random() * a.length), 1)[0]);
  return out;
}
function cardOffer(h) {
  const pool = CARDS.filter((c) => !c.curse && canHave(h, c));
  const out = pickN(pool, GRACE.offer).map((c) => c.n);
  const up = P(h, 166);
  if (up > 0) {                                   // 높은 안목 — 가진 카드의 다음 등급으로 바꾼다
    const own = pool.filter((c) => h.ac.c[c.n] && !out.includes(c.n));
    for (let i = 0; i < out.length && own.length; i++) {
      if (h.ac.c[out[i]] || Math.random() >= up) continue;
      out[i] = own.splice(Math.floor(Math.random() * own.length), 1)[0].n;
    }
  }
  return out;
}
const curseOffer = (h) => pickN(CARDS.filter((c) => c.curse && canHave(h, c)), GRACE.curseOffer).map((c) => c.n);
// 다음 선택지 — 저주가 남았으면 저주부터
export function acNext(g, h) {
  const A = h.ac;
  if (!A || A.o.length) return;
  if (A.cq > 0) {
    const o = curseOffer(h);
    if (o.length) { A.o = o; A.ok = 1; A.dl = GRACE.pickTime; A.v++; return; }
    A.cq = 0;
  }
  if (A.q > 0) {
    const o = cardOffer(h);
    if (o.length) { A.o = o; A.ok = 0; A.dl = GRACE.pickTime; A.v++; return; }
    A.q = 0;
  }
}
// 고르기 — op "card" i(선택지 차례) · "curse" i(-1 은 거절) · "reroll"
// 고르는 시간 — 탑이 카드 단계(pick)일 때 tickAbyss 가 부른다. 시간이 지나면 강화 카드는 무작위, 저주는 거절
export function acPickTick(g, h, dt) {
  const A = h && h.ac;
  if (!A || !A.o.length) return false;
  A.dl = (A.dl ?? GRACE.pickTime) - dt;
  if (A.dl <= 0) acChoose(g, h, A.ok === 1 ? "curse" : "card", A.ok === 1 ? -1 : Math.floor(Math.random() * A.o.length));
  return !!(h.ac && h.ac.o.length);
}
export function acChoose(g, h, op, i) {
  const A = h && h.ac;
  if (!A) return false;
  if (op === "reroll") {
    if (A.ok !== 0 || !A.o.length || A.rr <= 0) return false;
    A.rr -= 1; A.o = []; acNext(g, h);
    return true;
  }
  if (!A.o.length || (op === "curse") !== (A.ok === 1)) return false;
  if (op === "curse" && i === -1) {               // 저주 거절 — 더 고르는 카드도 없다
    A.cq = Math.max(0, A.cq - 1); A.o = []; A.v++;
    acNext(g, h);
    return true;
  }
  const n = A.o[i | 0];
  const c = CARD_BY_N[n];
  if (!c || !canHave(h, c)) return false;
  const was = A.c[n] || 0, tier = was + 1;
  A.c[n] = tier;
  A.o = []; A.v++;
  if (c.curse) { A.cq = Math.max(0, A.cq - 1); A.q += GRACE.curseBonus; }
  else A.q = Math.max(0, A.q - 1);
  onPick(g, h, n, was, tier);
  E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 130, text: `${c.name} · ${["", "브론즈", "골드", "다이아"][tier]}`, color: c.curse ? "#d8a0c8" : ["", "#e0b48a", "#f0d27a", "#bfe8f6"][tier], t: 1.3, life: 1.3, snd: c.curse ? "over" : "coin", who: h.pi });
  acNext(g, h);
  return true;
}
/* 관리자 명령 /카드 — 흡혈의 이빨(66) 다이아 + 무작위 강화 카드 30번을 곧바로 얹는다(11월 17일 사용자 요청).
   층 · 단계와 상관없이 탑 안이면 된다. 같은 카드가 또 걸리면 등급이 오르고(최대 다이아) 저주는 뽑지 않는다.
   선택지 차례(q)는 건드리지 않는다. 돌려주는 값: 무작위로 얹은 번수 */
export const ADMIN_CARD = { fixed: 66, random: 30 };
export function acGrant(g, h) {
  if (!h || !h.ac) return -1;
  const fx = CARD_BY_N[ADMIN_CARD.fixed];
  while ((h.ac.c[fx.n] || 0) < 3) giveCard(g, h, fx);
  return acGrantRandom(g, h, ADMIN_CARD.random);
}
function giveCard(g, h, c) { const A = h.ac, was = A.c[c.n] || 0; A.c[c.n] = was + 1; onPick(g, h, c.n, was, was + 1); }
// 무작위 강화 카드 num 번(저주 없음) — 관리자 /카드 와 층 이동 주문서(건너뛴 층만큼)가 쓴다. 얹은 번수를 돌려준다
export function acGrantRandom(g, h, num) {
  const A = h.ac;
  let done = 0;
  for (; done < num; done++) {
    const pool = CARDS.filter((c) => !c.curse && canHave(h, c));
    if (!pool.length) break;
    giveCard(g, h, pool[Math.floor(Math.random() * pool.length)]);
  }
  if (A.ok === 0 && A.o.some((n) => !canHave(h, CARD_BY_N[n]))) { A.o = []; acNext(g, h); }   // 떠 있던 선택지가 방금 다이아가 됐으면 고를 수 없다 — 다시 뽑는다
  A.v++;
  refreshKeep(h);
  return done;
}
function onPick(g, h, n, was, tier) {
  const A = h.ac, c = CARD_BY_N[n];
  const tv = (t) => (t > 0 ? c.tv[t - 1] : 0);
  if (n === 165) A.rr += 1;
  if (n === 84 && was === 0) A.ch = 1;
  if (n === 167) A.gr.pend.push([5, tv(tier) - tv(was)]);
  if ([41, 177, 158, 167, 169].includes(n)) refreshKeep(h);
}

/* ── 회복 · 보호막 ─────────────────────────────────── */
export function acHealMul(h) {
  if (!h || !h.ac) return 1;
  let p = V(h, 68) - V(h, 185) + V(h, 76) * (1 - hpR(h));
  if (h.ac.ph === "next") p += V(h, 69) - V(h, 189);
  return Math.max(0, 1 + p / 100);
}
/* 받는 회복에 카드 배율을 곱하고, 넘친 몫은 보호막(73)으로 바꾼다. 돌려준 값을 부른 쪽이 체력에 더한다.
   물약 · 응급 처치 · 직업 · 룬 · 방어구 · 흡혈 회복은 duelHealing(duelBalance.js)이, 자연 회복 · 무희 회복은 그 자리에서 한 번만 부른다.
   탑 밖이면 그대로 돌려준다 */
export function acHealed(h, amt) {
  if (!h || !h.ac || !(amt > 0)) return amt;
  const got = amt * acHealMul(h), over = got - Math.max(0, h.max - h.hp);
  if (over > 0 && V(h, 73) && h.down <= 0) {
    const cap = h.max * 0.15;                     // 이 카드로 쌓는 보호막 상한 — 최대 체력의 15%
    if ((h.ac.sh || 0) < cap) { h.ac.sh = Math.min(cap, (h.ac.sh || 0) + over * P(h, 73) * acShieldMul(h)); h.ac.shT = Math.max(h.ac.shT || 0, shieldLife(h)); }
  }
  return got;
}
// 카드 회복 — amt 는 체력 수치
function heal(g, h, amt) {
  if (!(amt > 0) || h.down > 0) return;
  const room = h.max - h.hp, got = duelHealing(h, amt);   // 카드 배율 · 룬 · BLOOD-001 탈진(-95%)
  h.hp = Math.min(h.max, h.hp + got);
  const t = tOf(h);
  t.healT = 0;
  t.healFx += Math.min(got, room);
  if (t.healFx >= h.max * 0.02) {
    E.fx(g, h.map, { kind: "heal", x: h.x, y: h.y - 56, text: `+${Math.round(t.healFx)}`, t: 0.7, life: 0.7, who: h.pi });
    t.healFx = 0;
  }
}
// 얻는 보호막 양 · 지속시간 배율 — 카드 · 직업 · 룬 · 방어구 보호막이 모두 쓴다
export const acShieldMul = (h) => (h && h.ac ? Math.max(0, 1 + P(h, 53) - P(h, 186)) : 1);
export const acShieldDur = (h) => (h && h.ac ? 1 + P(h, 54) : 1);
const shieldLife = (h) => GRACE.shieldTime * acShieldDur(h);
/* 지금 몸에 둘린 보호막들 — 카드 · 직업(h.jb) · 룬 · 방어구 세트 둘 · 도박꾼 칩 장막. 탑 카드가 말하는 「보호막」은 이 전부다.
   반격 자세 · 한 대 막기(무효화 방어막) · 철벽처럼 양이 없는 방어는 보호막이 아니다 */
export function acShields(h) {
  const S = h.arm?.sets, rn = h.rnT;
  return [h.ac?.sh || 0, h.jb?.sh || 0, rn && rn.shT > (rn.now || 0) ? rn.sh || 0 : 0, S && S.shieldT > 0 ? S.shield || 0 : 0, S && S.turtleT > 0 ? S.turtleShield || 0 : 0, h.gm?.sh?.v || 0];
}
export const acShieldSum = (h) => acShields(h).reduce((a, b) => a + b, 0);
/* 맞기 전(was) 있던 보호막이 이번 피해로 0 이 됐으면 복수의 파편(143). 여럿이 한꺼번에 깨져도 한 번 — hurtHero 가 부른다.
   시간이 다 되거나 스킬로 써 버린 보호막은 깨진 것이 아니다 */
export function acShieldBreak(g, h, was) {
  if (!h.ac || !V(h, 143) || !was) return;
  const now = acShields(h);
  if (!was.some((v, i) => v > 0.5 && now[i] <= 0.5)) return;
  E.fx(g, h.map, { kind: "nova", x: h.x, y: h.y - 10, r: 180, color: "#bfe0ff", n: 12, t: 0.5, life: 0.5, snd: "boom" });
  E.nearMobs(g, h.map, h.x, h.y, 180).forEach((q) => proc(g, h, q, E.atk(h) * P(h, 143)));
}
// 카드 보호막 — frac 은 최대 체력 몫, top 은 이 카드로 쌓을 수 있는 상한 몫(배율을 곱한 뒤에도 넘지 않는다)
function shield(g, h, frac, top = 0.5) {
  if (!(frac > 0) || h.down > 0) return;
  const amt = h.max * frac * acShieldMul(h), cap = h.max * top;
  if (amt <= 0 || (h.ac.sh || 0) >= cap) return;
  h.ac.sh = Math.min(cap, (h.ac.sh || 0) + amt);
  h.ac.shT = shieldLife(h);
  E.fx(g, h.map, { kind: "ring", x: h.x, y: h.y - 30, r: 42, color: "#bfe0ff", t: 0.45, life: 0.45, who: h.pi });
}

/* ── 시전 기록 — 스킬 한 번 · 평타 한 번을 끝까지 따라간다 ─────────────────
   h.cast(duelBalance.js makeCast)는 시전마다 새로 생기고, 늦게 닿는 타격 · 투사체 · 장판 · 소환수가 그 객체를 들고 있다가 칠 때 h.cast 로 되돌린다.
   그 객체에 기록을 물려 두면 몇 초 뒤에 맞아도, 그사이 다른 스킬을 써도 제 시전으로 센다.
   스킬 기록 { key 대기 칸 이름, n 몇 번째 사용(0 은 아직 성공 전), bonus 이번 스킬 피해 %, full 이번에 걸린 대기, hits 적중 수, all 맞은 적 모두,
             ids · sum · last 아직 셈하지 않은 묶음의 적 · 피해 · 마지막 자리, back 환급했는가 }
   평타 기록 { basic 1, no 몇 번째 평타, beat · afterSk · dash · charged 이번 평타에 붙은 강화 }.
   WeakMap 이라 스냅샷에 실리지 않고 시전이 사라지면 함께 사라진다 */
const REC = new WeakMap();
let cur = null, curB = null;                      // 지금 처리하는 스킬 입력 { h, rec, made, on } · 평타 { h, b }
const newRec = (h, key) => ({ key, n: 0, bonus: key ? bonusOf(h, key) : 0, full: 0, hits: 0, all: new Set(), ids: new Set(), sum: 0, last: null, at: 0, back: 0, pet: 0 });
// 이 스킬을 지금 쓰면 붙는 피해 % — 흐름 연결 · 반복 학습 · 연계 주문 · 힘의 비축. 셈만 하고 아무것도 쓰지 않는다
function bonusOf(h, key) {
  const t = tOf(h);
  return (t.flow ? V(h, 39) : 0) + V(h, 115) * Math.min(5, t.rep[key] || 0) + (t.lastSk && t.lastSk !== key ? V(h, 116) : 0)
    + ((t.rdy[key] ?? t.up) >= 5 ? V(h, 120) : 0);   // 한 번도 안 쓴 스킬은 탑에 들어온 때부터 아낀 것이다
}
/* 스킬 입력 하나를 감싼다(rpg.js skillInput). hint 는 그 스킬의 대기 칸 이름, fn 이 실제 스킬.
   쓰기에 성공했는지는 직업마다 묻지 않고 「대기 칸이 늘었는가」로 안다(trimCds → acSlotUp). 대기 · 자원 부족 · 조건 미달이면 칸이 그대로라 아무것도 쓰지 않는다.
   stage — 히든 직업처럼 여러 번 쓴 뒤에야 대기가 걸리는 스킬이 있는 입력. 새 시전이 생겼으면 그 한 번을 사용으로 친다 */
export function acUse(g, h, hint, fn, stage) {
  if (!h || !h.ac || cur) return fn();
  const t = tOf(h);
  E.sync(g, h);
  const on = !!hint && (h.cdSeen?.[hint] || 0) > 0 && t.use[hint];   // 대기가 도는 스킬을 다시 눌렀다 — 앞 시전의 후속 입력
  const wait = hint && t.wait[hint];              // 조준만 잡아 둔 스킬 — 같은 시전을 이어 쓴다
  const rec = on || wait || newRec(h, hint);
  if (wait) rec.bonus = bonusOf(h, hint);
  cur = { h, rec, made: 0, done: 0 };
  try { return fn(); } finally {
    E.sync(g, h);
    const c = cur;
    cur = null;
    if (c.made && !c.rec.n && !t.held) {
      if (stage && hint) { t.stage[hint] = 1; commit(g, h, c.rec, hint, 0); } else if (hint) t.wait[hint] = c.rec;
    }
  }
}
// 새 시전이 생겼다 — rpg.js 의 시전을 만드는 곳이 모두 부른다
export function acCast(h) {
  const c = h && h.ac && h.cast;
  if (!c) return;
  if (c.basic) { if (curB && curB.h === h) REC.set(c, curB.b); return; }
  if (cur && cur.h === h) { REC.set(c, cur.rec); cur.made = 1; } else tOf(h).fresh = c;
}
// 소환수가 따로 드는 시전 — 부른 스킬에 잇고, 소환수의 타격은 때마다 한 묶음으로 센다
export function acPet(h, c, parent) {
  if (!h || !h.ac || !c) return c;
  c.pet = 1;
  if (parent) return acLink(h, c, parent);
  if (cur && cur.h === h && !REC.has(c)) REC.set(c, cur.rec);
  return c;
}
// 한 스킬이 타격마다 새 시전을 만들 때(결투 한도를 나눠 쓰려고) — 카드는 부모 시전으로 센다
export function acLink(h, c, parent) {
  if (h && h.ac && c && parent && REC.has(parent)) REC.set(c, REC.get(parent));
  return c;
}
// 대기 칸은 늘지만 스킬을 쓴 것이 아니다(차징 취소) — 바로 뒤의 acSlotUp 하나를 세지 않는다
export function acUnused(h, key) { if (h && h.ac) tOf(h).skip = key; }
const WEAPON_SLOT = "ws.wcd";
/* 스킬 대기 칸이 늘었다(trimCds) — 쓰기에 성공했다. raw 줄이기 전 값 · left 지금 걸린 값.
   1초 안 되는 대기(적혈탄 · 연속 입력 틈)는 룬과 같이 스킬 사용으로 세지 않는다 */
export function acSlotUp(g, h, key, raw, left) {
  const t = tOf(h), c = cur && cur.h === h ? cur : null;
  if (raw < 1) return;
  if (t.skip === key) { t.skip = ""; return; }
  if (!c) {
    if (t.stage[key]) { delete t.stage[key]; const r = t.use[key]; if (r) { r.full = left; refund(h, r); } return; }   // 이미 센 단계 스킬의 대기가 이제 걸렸다
    if (key === WEAPON_SLOT) { delete t.wait[key]; return; }   // 무기 스킬은 누를 때만 쓴다 — 틱에서 거는 대기는 조준 취소 · 연격 끝이다
    const r = newRec(h, key);                     // 차징 자동 발사 · 미리 누른 기술처럼 틱에서 나간 스킬
    if (t.fresh) { const was = REC.get(t.fresh); if (!was || !was.n) { if (was) { r.hits = was.hits; r.all = was.all; r.ids = was.ids; r.sum = was.sum; r.last = was.last; r.at = was.at; t.open.delete(was); if (r.ids.size) t.open.add(r); } REC.set(t.fresh, r); } t.fresh = null; }
    return commit(g, h, r, key, left);
  }
  delete t.stage[key];
  if (c.done) return;                             // 한 번 눌러 칸이 둘 늘어도 사용은 한 번
  if (c.rec.n && c.rec.key === key) { c.rec.full = left; return; }   // 후속 입력이 대기만 다시 걸었다
  if (c.rec.n) { c.rec = newRec(h, key); if (c.made && h.cast && !h.cast.basic) REC.set(h.cast, c.rec); }
  c.done = 1;
  if (h.cast && h.cast.hold) { c.rec.full = left; t.held = { rec: c.rec, key, cast: h.cast }; return; }   // 차징 — 쏘았을 때 센다
  commit(g, h, c.rec, key, left);
}
// 사용을 확정한다 — 횟수 · 조건부 강화 · 보호막은 여기서만 바뀐다
function commit(g, h, r, key, left) {
  const t = tOf(h);
  if (t.use[key] && t.use[key] !== r) settle(g, h, t.use[key]);
  if (r.key !== key) { r.key = key; r.bonus = bonusOf(h, key); }
  t.skN += 1;
  r.n = t.skN; r.full = left;
  if (V(h, 39)) t.flow = 0;
  t.rep[key] = (t.rep[key] || 0) + 1;
  t.lastSk = key; t.rdy[key] = 0; t.nextAfterSk = 1; t.agile = 0;
  t.use[key] = r;
  delete t.wait[key];
  if (V(h, 154) && t.skN % 5 === 0) shield(g, h, P(h, 154));
  refund(h, r);
}
// 차징 스킬 — 쏘았으면(hold 0) 사용으로 세고, 쏘지 못하고 사라졌으면 버린다
function tickHeld(g, h) {
  const t = tOf(h), q = t.held;
  if (!q) return;
  if (!q.cast.hold) { t.held = null; commit(g, h, q.rec, q.key, q.rec.full); }
  else if (!castHeld(g, h, q.rec)) t.held = null;
}
// 다중 타격(118) — 서로 다른 적 넷째를 맞힌 순간, 그 스킬에 걸린 대기 전체의 몫을 한 번 돌려준다. 대기가 아직 안 걸렸으면 걸릴 때
function refund(h, r) {
  if (!V(h, 118) || r.back || r.all.size < 4 || !r.key || !(r.full > 0)) return;
  r.back = 1;
  E.cutSlot(h, r.key, r.full * P(h, 118));
}
// 지금 치고 있는 스킬의 기록 — 기록 없는 시전(직업 패시브 · 서버 재시작 전 스킬)은 보너스 없이 새로 연다
function recOf(h) {
  const c = h.cast;
  if (!c || c.basic) return null;
  let r = REC.get(c);
  if (!r) { r = cur && cur.h === h ? cur.rec : newRec(h, ""); REC.set(c, r); }
  return r;
}
// 지금 치고 있는 평타의 기록 — 섬멸자처럼 맞힐 때 시전을 만드는 평타는 마지막으로 쓴 평타를 쓴다
function basicOf(h) {
  const c = h.cast, r = c && c.basic && REC.get(c);
  return r || (curB && curB.h === h ? curB.b : c && c.basic ? tOf(h).lastB : null);
}
/* 스킬 한 번(소환수는 한 번의 공격)이 끝났다 — 맞은 적이 하나뿐이면 집중 폭격(117) · 주문 관통(107).
   첫 대상이 쓰러졌어도 마지막으로 맞은 자리에서 가까운 적을 찾는다 */
function settle(g, h, r) {
  const t = tOf(h), q = r.last;
  t.open.delete(r);
  const one = r.ids.size === 1, sum = r.sum;
  r.ids = new Set(); r.sum = 0; r.last = null;
  if (!one || !q || q.map !== h.map || h.down > 0) return;
  if (V(h, 117) && !q.m.dead) extra(g, h, q.m, sum * P(h, 117));
  if (V(h, 107)) extra(g, h, E.nearMobs(g, h.map, q.x, q.y, 200).find((m) => m !== q.m), sum * P(h, 107), q.m);
}
// 그 시전을 아직 들고 있는 것이 있는가 — 날아가는 것 · 장판 · 예약 타격 · 진행 중인 기술
function castHeld(g, h, r) {
  const mine = (c) => !!c && REC.get(c) === r;
  return ["hits", "zones", "missiles", "rifts", "later"].some((k) => (g[k] || []).some((q) => mine(q.cast)))
    || E.states(h).some((o) => holds(o, mine, 4));
}
function holds(o, mine, deep) {
  if (!o || typeof o !== "object" || deep < 0) return false;
  if (mine(o)) return true;
  if (o.hitBy || o.bag) return false;             // 몹 · 영웅을 가리키는 칸은 따라가지 않는다
  for (const v of o instanceof Map ? o.values() : Object.values(o)) if (v && typeof v === "object" && holds(v, mine, deep - 1)) return true;
  return false;
}
/* 평타 한 번을 감싼다(stepHeroes). 평타가 나갔으면(h.cd 가 걸렸다) 그때 횟수를 세고 강화를 쓴다.
   대상이 없어 나가지 않은 자동 평타는 아무것도 바꾸지 않는다. 스페이스로 허공을 친 것은 실제로 쓴 평타다 */
export function acBasic(g, h, fn) {
  if (!h || !h.ac) return fn();
  const t = tOf(h), no = t.atkN + 1;
  curB = { h, b: { basic: 1, no, beat: no % 6 === 0 ? 1 : 0, afterSk: t.nextAfterSk, dash: t.nextDash, charged: t.nextCharged }, not: 0 };   // 5회마다 다음(6번째) 평타
  const was = h.cd || 0;
  try { return fn(); } finally {
    const q = curB;
    curB = null;
    if (h.cd > was && !q.not) {
      t.atkN = no; t.lastB = q.b;
      t.nextAfterSk = 0; t.nextDash = 0; t.nextCharged = 0;
      if (V(h, 144) && no % 10 === 0) {           // 충격파 — 앞쪽 둘레
        const x = h.x + (h.dir || 1) * 140;
        E.fx(g, h.map, { kind: "nova", x, y: h.y - 10, r: 150, color: "#e8dcc0", n: 10, t: 0.4, life: 0.4, snd: "boom" });
        E.nearMobs(g, h.map, x, h.y, 150).forEach((m) => proc(g, h, m, E.atk(h) * P(h, 144)));
      }
    }
  }
}
// 평타 키를 썼지만 공격이 아니었다 — 치유사 치유 평타 · 신성검 밀어내기
export function acNoBasic() { if (curB) curB.not = 1; }
// 평타에서 튄 피해(번개 원소) — 피해는 평타로 셈하고 적중 횟수로는 세지 않는다
let quiet = 0;
export function acQuiet(fn) { quiet++; try { return fn(); } finally { quiet--; } }

/* ── 주는 피해 — hitMob 이 치명타 전에 곱한다 ─────────────────
   % 보너스는 모두 더한 뒤 한 번 곱한다(카드가 쌓여도 곱절로 불지 않게). 공격력 카드는 physMul 쪽 따로 */
let procOn = 0;                                   // 카드가 만든 피해 — 다시 카드 효과를 부르지 않는다
// 걸린 상태이상 가짓수 — 화상 · 중독 · 출혈 · 둔화(얼음 포함) · 기절(띄움 · 속박 포함) · 부식 · 공포
const slowed = (m) => m.slow > 0 || m.vslow > 0 || m.ps > 0 || m.freeze > 0;
const stunned = (m) => m.stun > 0 || m.air > 0 || m.bind > 0;
const statusOf = (m) => (m.burn > 0 ? 1 : 0) + (m.poison > 0 ? 1 : 0) + (m.acB > 0 ? 1 : 0) + (slowed(m) ? 1 : 0) + (stunned(m) ? 1 : 0) + (m.shred > 0 ? 1 : 0) + (m.fear > 0 ? 1 : 0);
// 적 최대 체력이 늘어나는 저주 — 내 피해를 그만큼 나눈다
const hpCurse = (h, m) => 1 / ((1 + P(h, 192)) * (m.elite ? 1 + P(h, 195) / 2 : 1) * (m.boss ? 1 + P(h, 196) : 1));
/* hitMob 이 부르는 피해 배율. dot — "z" 스킬의 지속 공격(장판 · 독 안개) · "s" 스킬이 건 화상 · 중독 · 그 밖의 참은 상태이상 피해.
   side — "sp" 평타가 터지며 둘레에 준 피해(마법사) · 그 밖의 참은 패시브로 튄 피해 */
export function acDeal(g, h, m, skill, dot, side) {
  if (!h || !h.ac || !m) return m && m.acMk > 0 ? 1 + m.acMkV : 1;
  const t = tOf(h);
  if (dot === "z") skill = true;
  const b = !skill && !dot && (!side || side === "sp") && !procOn ? basicOf(h) || {} : null;   // 평타인가
  const isElite = !!m.elite, isBoss = !!m.boss;
  let p = V(h, 7) + V(h, 10);
  if (b) p += V(h, 8);
  if (skill || dot === "s") p += V(h, 9) - V(h, 184);
  if (m.hp >= m.max) p += V(h, 11);
  if (m.hp <= m.max * 0.25) p += V(h, 12);
  if (m.max > h.max) p += V(h, 13);
  if (isElite) p += V(h, 14);
  if (isBoss) p += V(h, 15);
  if (!isElite && !isBoss) p += V(h, 16);
  const d = E.dist(h.x, h.y, m.x, m.y);
  if (d <= GRACE.near) p += V(h, 17);
  if (d >= GRACE.far) p += V(h, 18);
  if (b) {
    if (V(h, 19)) p += V(h, 19) * chainOf(t, m, b);
    if (b.beat) p += V(h, 20);
    if (b.afterSk) p += V(h, 38);
    if (b.dash) p += V(h, 86) + V(h, 152);
    if (b.charged) p += V(h, 155);
  }
  if (t.hurtT < 4) p += V(h, 23);
  if (t.hurtT >= 8) p += V(h, 24);
  if (t.nearN === 1) p += V(h, 25) - V(h, 198);
  if (t.nearN >= 4) p += V(h, 26);
  if (t.eliteBuff) p += V(h, 28);
  if (runGo(h)) { if (t.ft < 10) p += V(h, 29); if (t.ft > 30) p += V(h, 30); }
  if (slowed(m)) p += V(h, 31);
  if (stunned(m) || m.freeze > 0) p += V(h, 32);
  if (m.acB > 0) p += V(h, 33);
  if (m.burn > 0) p += V(h, 34);
  if (m.poison > 0) p += V(h, 35);
  if (m.wall > 0) p += V(h, 37);
  const st = statusOf(m);
  if (st >= 1) p += V(h, 132);
  if (st >= 2) p += V(h, 133);
  if (m.id === t.first || (t.first < 0 && !dot && !side && !procOn)) p += V(h, 149);   // 처음 친 그 한 대부터
  if ((t.hm.get(m.id) || 0) >= 10) p += V(h, 150);
  if (t.last1) p += V(h, 159);
  if (t.flawOn) p += V(h, 160);
  if (skill && !procOn) p += recOf(h)?.bonus || 0;
  let mul = Math.max(0.1, 1 + p / 100);
  if (m.acMk > 0) mul *= 1 + m.acMkV;             // 저주받은 표식 — 누가 쳐도
  return mul * hpCurse(h, m);
}
// 멈추지 않는 손(19) — 같은 적을 잇달아 친 평타 중첩. 여럿을 한꺼번에 치는 평타도 적마다 따로 센다
function chainOf(t, m, b) { const q = t.chain.get(m.id); return q && q.no >= (b.no || t.atkN + 1) - 1 ? q.n : 0; }
/* 카드가 만든 피해 두 가지 — 어느 쪽도 흡혈 · 적중 횟수 · 다른 카드의 추가 타격을 부르지 않는다(무한 연쇄 없음).
   proc 공격력의 몫(가시 · 폭발 · 번개 …) — 새 피해라 피해 배율과 치명타를 한 번 받는다.
   extra 원래 피해의 몫(106 · 107 · 108 · 117 · 119 · 147 · 148) — 원래 피해에 배율 · 치명타가 이미 들어 있어 그대로 준다.
     다른 적에게는 그 적의 철벽 · 체력 저주만 본다(src 는 원래 맞은 적) */
function proc(g, h, m, raw) {
  if (!m || m.dead || !(raw > 0)) return;
  procOn++;
  try { E.hitMob(g, h.pi, m, raw, false, false, false, true); } finally { procOn--; }
}
function extra(g, h, m, amt, src) {
  if (!m || m.dead || !(amt > 0) || !(m.hp > 0)) return;
  if (src && src !== m) { amt *= hpCurse(h, m) / hpCurse(h, src); if (m.wall > 0) amt *= 1 - m.wallCut; }
  procOn++;
  try { E.flat(g, h, m, amt); } finally { procOn--; }
}
const others = (g, h, m, r, n) => E.nearMobs(g, h.map, m.x, m.y, r).filter((q) => q !== m).slice(0, n);
// 평타 투사체가 날아간 쪽으로 m 뒤에 있는 적 — 관통의 힘(106)
const PIERCE = { len: 160, half: 40 };            // 뒤로 꿰뚫는 길이 · 폭 절반(px)
function behind(g, h, m) {
  const sq = E.squash, dx = m.x - h.x, dy = (m.y - h.y) / sq, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  return others(g, h, m, PIERCE.len + PIERCE.half, 99).map((q) => { const x = q.x - m.x, y = (q.y - m.y) / sq; return { q, along: x * ux + y * uy, off: Math.abs(x * uy - y * ux) }; })
    .filter((o) => o.along > 0 && o.along <= PIERCE.len && o.off <= PIERCE.half + (o.q.rad || 0) * 0.5).sort((a, b) => a.along - b.along)[0]?.q;
}
function stunMob(g, h, m, sec) {
  if (!m || m.dead) return;
  m.stun = Math.max(m.stun, acStun(g, h, m, sec));
}
/* 맞힌 뒤 — 흡혈 · 셈 · 확률 효과. dmg 는 이번 타격 피해, real 은 실제로 깎인 체력(남은 체력보다 큰 피해는 남은 체력까지).
   flying — 투사체로 친 평타인가. 셈에서 빼는 것: 상태이상 피해 · 튄 피해(side) · 패시브가 낳은 피해(noProc, 소환수 제외) · 카드가 만든 피해 */
export function acAfterHit(g, h, m, dmg, real, skill, dot, side, crit, off) {
  if (!h || !h.ac || !m || procOn) return;
  const t = tOf(h);
  if (dot === "z") skill = true; else if (dot) return;
  heal(g, h, real * (P(h, skill ? 67 : 66) + (t.hurtT < 3 ? P(h, 72) : 0)));   // 흡혈
  if (side || quiet || (off && !h.cast?.pet)) return;
  if (t.first < 0) t.first = m.id;
  t.hm.set(m.id, (t.hm.get(m.id) || 0) + 1);
  const atk = E.atk(h), alive = m.hp > 0;
  if (skill) {
    if (V(h, 140) && (!(m.acMk > 0) || P(h, 140) >= m.acMkV)) { m.acMk = 5; m.acMkV = P(h, 140); }   // 끝난 표식은 새 값으로 · 남아 있으면 더 센 쪽만
    const r = recOf(h);
    if (r) {
      if (h.cast.pet) { r.pet = 1; if (r.at !== g.t) settle(g, h, r); }   // 소환수 — 때가 다르면 다른 공격이다
      r.hits += 1; r.all.add(m.id); r.ids.add(m.id); r.sum += dmg; r.at = g.t;
      r.last = { m, x: m.x, y: m.y, map: m.map };
      t.open.add(r);
      refund(h, r);
    }
    if (V(h, 108)) extra(g, h, others(g, h, m, 180, 1)[0], dmg * P(h, 108), m);
    if (V(h, 119)) others(g, h, m, 80, 5).forEach((q) => extra(g, h, q, dmg * P(h, 119), m));
  } else {
    const no = (basicOf(h) || {}).no || t.atkN + 1, q = t.chain.get(m.id);
    t.chain.set(m.id, { no, n: q && q.no >= no - 1 ? Math.min(10, q.n + 1) : 1 });
    t.bm.set(m.id, (t.bm.get(m.id) || 0) + 1);
    t.hitN += 1;
    if (V(h, 39) && t.hitN % 8 === 0) t.flow = 1;
    if (V(h, 78) && t.hitN % 20 === 0) heal(g, h, h.max * P(h, 78));
    if (V(h, 145) && t.hitN % 15 === 0) {
      const list = E.nearMobs(g, h.map, h.x, h.y, 900);
      const q2 = list[Math.floor(Math.random() * list.length)];
      if (q2) { E.fx(g, h.map, { kind: "zap", x0: q2.x, y0: q2.y - 240, x1: q2.x, y1: q2.y - 10, color: "#ffe27a", t: 0.3, life: 0.3, snd: "zap" }); proc(g, h, q2, atk * P(h, 145)); }
    }
    if (V(h, 151) && t.bm.get(m.id) % 12 === 0) stunMob(g, h, m, V(h, 151));
    if (V(h, 121) && Math.random() < 0.1) {       // 불씨 — 3초 화상(0.5초마다 깎는 기존 불 피해를 쓴다)
      if (acDot(m, "burn", h.pi, 3 * acDotDur(h), (atk * P(h, 121) / 3) * acBurnMul(h)) && !(m.bst > 0)) m.bsk = 0;
    }
    if (V(h, 122) && Math.random() < 0.1) {
      if (acDot(m, "poison", h.pi, 5 * acDotDur(h), (atk * P(h, 122) / 5) * acPoisonMul(h)) && !(m.pst > 0)) m.psk = 0;
    }
    if (V(h, 124) && Math.random() < P(h, 124)) m.slow = Math.max(m.slow, 2 * acSlowDur(h));
    if (V(h, 125) && Math.random() < P(h, 125)) stunMob(g, h, m, 0.5);
    if (alive && V(h, 147) && Math.random() < 0.1) extra(g, h, m, dmg * P(h, 147));
    if (V(h, 106) && E.ranged(h)) extra(g, h, behind(g, h, m), dmg * P(h, 106), m);
  }
  if (crit) {
    if (V(h, 123)) { acDot(m, "bleed", h.pi, 3 * acDotDur(h), (atk * P(h, 123) / 3) * (1 + P(h, 128))); m.acBt = m.acBt || 0.5; }
    if (alive && V(h, 137) && slowed(m)) proc(g, h, m, atk * P(h, 137));
    if (V(h, 148)) extra(g, h, others(g, h, m, 180, 1)[0], dmg * P(h, 148), m);
  }
}
export function acOnDash(g, h) {
  if (!h || !h.ac) return;
  const t = tOf(h);
  t.dashT = 0; t.nextDash = 1;
}
// 대시 무적(DASH.inv)으로 공격을 피했다 — hurtHero 가 부른다. 부활 · 마지막 버팀목 같은 다른 무적은 회피가 아니다
export function acDodged(h) {
  if (!h || !h.ac) return;
  const t = tOf(h);
  if (t.dashT <= E.dashInv) t.dodgeT = 0;
}
// 대시 충전 — startDash 가 대기 중일 때 여분을 쓴다
export function acUseCharge(h) {
  if (!h || !h.ac || !(h.ac.ch > 0)) return false;
  h.ac.ch -= 1;
  if (h.ac.t) h.ac.t.chT = 0;
  return true;
}

/* ── 받는 피해 — hurtHero 가 부른다 ────────────────────────────
   차례: 무적 · 대시 회피 → 기존 감소 → acDodge 확률 회피 → 방어구 · 직업 보호막 → acTake(감소 · 한 번에 받는 피해 제한 · 카드 보호막) → 룬 · 직업 방어 → 체력 → acAfterHurt */
// 확률 회피(58 · 85) — 보호막이 깎이기 전에 따진다. 피했으면 피격 카드도 켜지지 않는다
export function acDodge(g, h) {
  const t = tOf(h), p = (V(h, 58) + (t.dashT < 2 ? V(h, 85) : 0)) / 100;
  if (!(p > 0) || Math.random() >= p) return false;
  t.dodgeT = 0;
  E.say(g, h.map, h.x, h.y - 80, "회피", "#cfe6ff");
  return true;
}
// 지금 방어력 %(카드 몫) — 전투와 능력치 창이 같이 쓴다
export function acDef(h) {
  if (!h || !h.ac) return 0;
  const t = tOf(h);
  let def = V(h, 42) - V(h, 178);
  if (t.hurtT < 3) def += V(h, 57);
  if (t.healT < 3) def += V(h, 79);
  if (t.hurtN >= 5) def += V(h, 157);
  return def;
}
/* 받는 피해 배율 — 방어력 × (감소 · 증가를 모두 더한 값). src 가 없으면 상대와 상관없는 몫만(능력치 창)
   kind: "ml" 근접 공격(몸으로 물기 · 들이받기 · 내려찍기) · "sk" 예고 기술 · "el" 브레스 · 독액 · 저주 기술(이것도 예고 기술이다) */
export function acTakeMul(h, src, kind) {
  if (!h || !h.ac) return 1;
  const t = tOf(h), def = acDef(h);
  const dm = def >= 0 ? 1 / (1 + def / 100) : 1 - def / 100;
  let p = V(h, 179) - V(h, 43) + V(h, 193);
  const mob = src && src.type !== undefined ? src : null;
  if (mob) {
    if (mob.elite) p += V(h, 195) - V(h, 44);
    else if (mob.boss) p -= V(h, 45);
    else p += V(h, 194) - V(h, 46);
    const d = E.dist(h.x, h.y, mob.x, mob.y);
    if (d <= GRACE.near) p -= V(h, 47);
    if (d >= GRACE.far) { p -= V(h, 48); if (t.dashT < 2) p -= V(h, 100); }
  } else if (src && src.boss) p -= V(h, 45);
  if (kind === "sk" || kind === "el") p -= V(h, 97);
  if (kind === "el") p -= V(h, 49);
  if (hpR(h) <= 0.3) p -= V(h, 50);
  if (t.stillT >= 2) p -= V(h, 55);
  if (t.moving) p -= V(h, 56);
  if (runGo(h)) {
    if (t.ft < 10) p += V(h, 197);
    if (V(h, 200) && t.ft > 45) { const [a, b] = V(h, 200); p += Math.min(b, a * Math.floor((t.ft - 45) / 15)); }
  }
  if (t.nearN >= 4) p += V(h, 199);
  return dm * Math.max(0.1, 1 + p / 100);
}
// 남은 피해를 돌려준다
export function acTake(g, h, dmg, src, kind, pierce) {
  if (!h || !h.ac || !(dmg > 0)) return dmg;
  dmg *= acTakeMul(h, src, kind);
  if (V(h, 59)) dmg = Math.min(dmg, h.max * P(h, 59));
  if (h.ac.sh > 0) {                              // 카드 보호막이 먼저 받는다
    const take = shieldAbsorption(h.ac.sh,dmg,pierce);
    if(!take)return dmg;
    h.ac.sh -= take; dmg -= take;
    if (h.ac.sh <= 0.5) { h.ac.sh = 0; h.ac.shT = 0; }   // 깨졌다 — 복수의 파편은 hurtHero 가 모든 보호막을 견줘 부른다(acShieldBreak)
  }
  return dmg;
}
// 맞은 뒤(h.hp 를 깎은 바로 뒤) — 마지막 버팀목 · 비상 장벽 · 응급처치 · 위기 대응 · 되받아치기
export function acAfterHurt(g, h, dmg, src, kind) {
  if (!h || !h.ac) return;
  const t = tOf(h);
  t.hurtT = 0; t.hurtN += 1;
  if (h.hp <= 0 && V(h, 60) && !h.ac.ls) {
    h.ac.ls = 1; h.hp = 1; h.inv = Math.max(h.inv || 0, V(h, 60));
    E.say(g, h.map, h.x, h.y - 96, "마지막 버팀목!", "#ffe3a0");
    return;
  }
  if (h.hp <= 0) return;
  const r = hpR(h);
  if (r < 0.3 && V(h, 52) && !t.emerg) { t.emerg = 1; shield(g, h, P(h, 52)); }
  if (r < 0.5 && V(h, 75) && !t.aid) { t.aid = 1; heal(g, h, h.max * P(h, 75)); }
  if (r < 0.3 && V(h, 114) && !t.crisis) {
    t.crisis = 1;
    E.cutCds(h, P(h, 114));
    E.say(g, h.map, h.x, h.y - 110, "위기 대응 주문", "#cfe0ff");
  }
  const mob = src && src.type !== undefined && !src.dead ? src : null;
  if (mob && kind === "ml" && V(h, 141)) proc(g, h, mob, E.atk(h) * P(h, 141));
}

const shardKeep = (h) => 1 - P(h, 190);            // 금빛 족쇄 — 탑 안에서 얻는 모든 파편(층 · 정예 · 처치)에 한 번
/* ── 처치 — killMob 이 부른다. got 은 그 몹을 한 번이라도 친 사람들(소환수 · 지속 피해는 주인이 친 것), pi 는 막타 ──
   회복 · 대기 감소 · 파편 · 코인은 친 사람 저마다 제 카드로 받고, 시체에서 번지는 효과(134 · 135 · 136 · 146)는 막타를 친 사람만 낸다 */
export function acOnKill(g, m, pi, got) {
  (got || []).forEach((h) => {
    if (!h || !h.ac) return;
    const t = tOf(h);
    t.killT = 0; t.kills += 1;
    if (V(h, 63) && t.kills % 10 === 0) heal(g, h, h.max * P(h, 63));
    if (m.elite) {
      t.eliteBuff = 1;
      heal(g, h, h.max * P(h, 64));
      if (V(h, 113)) E.cutCds(h, P(h, 113));
      if (V(h, 163) && Math.random() < P(h, 163) * shardKeep(h)) E.shard(g, h, 1);
    }
    if (m.boss) heal(g, h, h.max * P(h, 65));
    if (V(h, 112)) E.cutLongest(h, V(h, 112));
    if (statusOf(m) > 0) heal(g, h, h.max * P(h, 139));
    if (V(h, 161) && Math.random() < P(h, 161) * shardKeep(h)) E.shard(g, h, 1);
    if (V(h, 96)) h.coins += Math.round(E.killCoins(h, m) * P(h, 96));   // 길드 · 레벨 보정까지 들어간 실제 처치 코인의 몫
  });
  const h = g.heroes[pi];
  if (!h || !h.ac) return;
  const atk = E.atk(h);
  if (V(h, 134) && m.poison > 0) {               // 전염
    const k = h.ac.c[134], pow = [0, 0.6, 0.75, 1][k];
    others(g, h, m, 200, V(h, 134)).forEach((q) => { acDot(q, "poison", h.pi, m.poison, m.pdps * pow); });
  }
  if (V(h, 135) && m.burn > 0) {
    E.fx(g, m.map, { kind: "burst", x: m.x, y: m.y - 10, r: 90, color: "#ffb070", n: 10, t: 0.4, life: 0.4, snd: "boom" });
    others(g, h, m, 120, 8).forEach((q) => proc(g, h, q, atk * P(h, 135)));
  }
  if (V(h, 136) && m.acB > 0) {
    const q = others(g, h, m, 220, 1)[0];
    if (q) { acDot(q, "bleed", h.pi, m.acB, m.acBd * P(h, 136)); q.acBt = q.acBt || 0.5; }
  }
  if (V(h, 146) && Math.random() < 0.1) {
    E.fx(g, m.map, { kind: "nova", x: m.x, y: m.y - 10, r: 130, color: "#f0c890", n: 10, t: 0.4, life: 0.4, snd: "boom" });
    others(g, h, m, 130, 8).forEach((q) => proc(g, h, q, atk * P(h, 146)));
  }
}
// 몹의 카드 상태 — 출혈(0.5초마다) · 표식 시간. tickMob 이 부른다
export function acMobTick(g, m, dt) {
  if (m.acMk > 0 && (m.acMk -= dt) <= 0) { m.acMk = 0; m.acMkV = 0; }   // 끝난 표식의 수치를 남기지 않는다
  if (!(m.acB > 0)) return;
  m.acB -= dt; m.acBt = (m.acBt || 0.5) - dt;
  if (m.acBt <= 0) { m.acBt = 0.5; const h = g.heroes[m.acBby]; if (h) { procOn++; try { E.hitMob(g, h.pi, m, m.acBd * 0.5, false, false, true); } finally { procOn--; } } }
  if (m.acB <= 0) { m.acB = 0; m.acBd = 0; }
}

/* ── 층 ───────────────────────────────────────────── */
export function acFloorStart(g, h) {
  if (!h || !h.ac) return;
  const t = tOf(h);
  t.ft = 0; t.first = -1; t.eliteBuff = 0; t.hurtN = 0; t.emerg = 0; t.aid = 0; t.crisis = 0; t.rep = {}; t.hm = new Map(); t.bm = new Map(); t.chain = new Map();
  t.open.clear();                                 // 앞 층 시전의 남은 셈은 버린다 — 맞은 몹이 이미 없다
  t.flawOn = t.flaw; t.flaw = 0;
  h.ac.ph = "go";
  if (h.down > 0) return;
  shield(g, h, P(h, 51));
  if (V(h, 188)) h.hp = Math.max(1, h.hp * (1 - P(h, 188)));
  if (V(h, 111)) E.cutCds(h, P(h, 111));
}
// 층을 깼다 — 회복 · 숙성 · 다음 카드. 살아 있는 사람만 카드를 받는다
export function acFloorClear(g, h, f) {
  if (!h || !h.ac) return;
  const A = h.ac, t = tOf(h);
  A.ph = "next";
  t.flaw = hpR(h) >= 0.8 && h.down <= 0 ? 1 : 0;
  if (h.down > 0) return;
  heal(g, h, h.max * P(h, 62));
  if (V(h, 74)) heal(g, h, acShieldSum(h) * P(h, 74));   // 카드 · 직업 · 룬 · 방어구 보호막을 모두 더한 값
  let hp = false;
  if (V(h, 168)) { const [a, b] = V(h, 168); A.gr.a = Math.min(b, A.gr.a + a); }
  if (V(h, 169)) { const [a, b] = V(h, 169); const was = A.gr.h; A.gr.h = Math.min(b, A.gr.h + a); hp = hp || A.gr.h !== was; }
  A.gr.pend = A.gr.pend.filter((q) => { q[0] -= 1; if (q[0] > 0) return true; A.gr.p += q[1]; hp = true; return false; });
  if (hp) refreshKeep(h);
  A.q += 1;
  if (f % GRACE.curseEvery === 0) A.cq += 1;
  acNext(g, h);
}
// 층 파편 — 층계 수당 · 거물의 전리품 · 금빛 족쇄 · 심연의 이자. 소수는 확률로 끊는다
export function acFloorShards(h, n, guard, f, held) {
  if (!h || !h.ac) return n;
  let x = n * (1 + P(h, 162) + (guard ? P(h, 163) : 0));
  if (V(h, 170)) x += Math.min(GRACE.interestCap(f), held * P(h, 170));
  return acKeepShards(h, x);
}
// 파편 x 개를 받는다 — 금빛 족쇄를 곱하고 소수는 확률로 끊는다. 이번 주 처음 넘은 수호자 층 보너스도 여기를 거친다
export function acKeepShards(h, x) {
  if (!h || !h.ac) return x;
  x *= shardKeep(h);
  const k = Math.floor(x + 1e-9);                 // 1e-9 — 0.8 × 5 같은 곱이 3.999… 로 끊기지 않게
  return k + (Math.random() < x - k ? 1 : 0);
}

/* ── 매 틱 — 시계 · 재생 · 가시 · 보호막 시간 ─────────────── */
export function acTick(g, h, dt, run) {
  const A = h.ac, t = tOf(h);
  A.ph = run ? run.phase : A.ph;
  for (const k of ["hurtT", "healT", "killT", "dashT", "dodgeT"]) t[k] += dt;
  if (runGo(h)) t.ft += dt;
  if (A.shT > 0) { A.shT -= dt; if (A.shT <= 0) { A.sh = 0; A.shT = 0; } }
  t.up += dt;
  if (t.held) tickHeld(g, h);
  for (const r of [...t.open]) if ((r.pet && r.at < g.t) || (!r.pet && !castHeld(g, h, r))) settle(g, h, r);
  // 힘의 비축 — 쓸 수 있는 스킬을 아낀 시간. 필살기 · 상점 · 무기 · 전직 · 히든 스킬 칸을 모두 본다
  if (V(h, 120)) for (const k in h.cdSeen || {}) t.rdy[k] = h.cdSeen[k] > 0 ? 0 : (t.rdy[k] ?? t.up - dt) + dt;
  if (h.down > 0) return;
  // 움직임 — 제자리 · 계속 이동 · 걸은 거리
  if (t.px === null) { t.px = h.x; t.py = h.y; }
  const moved = Math.hypot(h.x - t.px, h.y - t.py);
  t.px = h.x; t.py = h.y;
  if (moved > 0.5) {
    t.moving = 1; t.stillT = 0; t.moveT += dt;
    if (V(h, 98) && t.moveT >= 3) t.agile = 1;    // 민첩한 준비 — 다음 스킬을 쓸 때까지 남는다
    if (V(h, 155)) { t.walk += moved; if (t.walk >= 30 * GRACE.meter) { t.walk = 0; t.nextCharged = 1; } }
  } else { t.moving = 0; t.stillT += dt; t.moveT = 0; }
  // 둘레 몹 수 · 마지막 적 · 정예/보스 — 0.25초마다(몹이 많으면 매 틱 세기가 무겁다)
  t.scanT -= dt;
  if (t.scanT <= 0) {
    t.scanT = 0.25;
    let near = 0, alive = 0, big = 0;
    for (const m of g.mobs) {
      if (m.dead || m.map !== h.map) continue;
      alive++;
      if (m.elite || m.boss) big = 1;
      if (E.dist(h.x, h.y, m.x, m.y) <= GRACE.around) near++;
    }
    t.nearN = near; t.last1 = alive === 1 ? 1 : 0;
    if (big !== A.big) { A.big = big; if (V(h, 158)) refreshKeep(h); }
  }
  // 재생
  if (V(h, 61)) { t.regenT += dt; if (t.regenT >= 5) { t.regenT = 0; heal(g, h, h.max * P(h, 61)); } }
  if (V(h, 70) && hpR(h) <= 0.25) heal(g, h, h.max * P(h, 70) * dt);
  if (V(h, 71) && t.hurtT >= 6) heal(g, h, h.max * P(h, 71) * dt);
  if (V(h, 77) && runGo(h) && t.ft < 10) heal(g, h, h.max * P(h, 77) * dt);
  if (V(h, 80) && h.hp >= h.max) {
    t.fullT += dt;
    if (t.fullT >= 5) { t.fullT = 0; shield(g, h, P(h, 80), P(h, 80) * 5); }
  } else t.fullT = 0;
  // 가시 갑옷
  if (V(h, 142) && runGo(h)) {
    t.spikeT += dt;
    if (t.spikeT >= 2) { t.spikeT = 0; E.nearMobs(g, h.map, h.x, h.y, 140).forEach((q) => proc(g, h, q, E.atk(h) * P(h, 142))); }
  }
  // 멈추지 않는 출혈(저주) — 쓰러지지 않는다
  if (V(h, 187) && runGo(h)) {
    t.bleedT += dt;
    if (t.bleedT >= 5) { t.bleedT = 0; h.hp = Math.max(1, h.hp - h.max * P(h, 187)); }
  }
  if (V(h, 153) && hpR(h) <= 0.2 && h.dashCd > 0) h.dashCd = Math.max(0, h.dashCd - dt * P(h, 153));
  if (V(h, 84) && A.ch < 1) { t.chT += dt; if (t.chT >= V(h, 84)) { A.ch = 1; t.chT = 0; } }
}

/* ── 스냅샷 ───────────────────────────────────────── */
const r1 = (v) => Math.round(v * 10) / 10;
export function acPack(h) {
  const A = h.ac;
  return [Object.entries(A.c).map(([n, t]) => `${n}.${t}`).join(","), A.o, A.ok, A.q, A.cq, A.rr, Math.round(A.sh || 0), A.gr, A.ch, A.ls, A.big, r1(A.shT || 0), r1(Math.max(0, A.dl || 0)), A.fee || 0, packT(A.t), packNow(A.t)];
}
/* 지금 켜진 조건 — 손님의 능력치 창 · 이동 속도가 방장과 같은 값을 내게. [이름, 이 초부터는 다 지난 것으로 본다]. 초 단위로 내려 짧게 싣는다 */
const NOW = [["killT", 5], ["hurtT", 8], ["healT", 3], ["dashT", 2], ["dodgeT", 3], ["stillT", 2], ["moving", 1], ["nearN", 4]];
const packNow = (t) => (t ? NOW.map(([k, top]) => Math.min(top, Math.floor(t[k] || 0))).join("") : "");
const unpackNow = (t, s) => { if (typeof s === "string" && s.length === NOW.length) NOW.forEach(([k, top], i) => { const v = +s[i] || 0; t[k] = i < 5 && v >= top ? 99 : v; }); };   // 앞 다섯은 「지난 초」라 다 지났으면 99
// 이어져야 하는 셈 — [등반당, 층당, 같은 스킬 사용 횟수(층당), 마지막 스킬]. 줄 끝에만 더한다
const packT = (t) => (t ? [RUN_KEEP.map((k) => Math.round(t[k])), FLOOR_KEEP.map((k) => Math.round(t[k])), t.rep, t.lastSk] : 0);
function unpackT(t, row) {
  if (!Array.isArray(row)) return;                // 옛 기록 — 처음 값 그대로
  RUN_KEEP.forEach((k, i) => { t[k] = Number(row[0]?.[i]) || 0; });
  FLOOR_KEEP.forEach((k, i) => { t[k] = Number(row[1]?.[i] ?? (k === "first" ? -1 : 0)) || 0; });
  t.rep = row[2] && typeof row[2] === "object" ? { ...row[2] } : {};
  t.lastSk = String(row[3] || "");
}
export function acUnpack(h, row) {
  if (!Array.isArray(row)) { h.ac = null; return; }
  const [cs, o, ok, q, cq, rr, sh, gr, ch, ls, big, shT, dl, fee, tk, now] = row;
  const A = h.ac || (h.ac = { c: {}, t: freshT(), ph: "go" });
  if (A.cs !== cs) {
    A.cs = cs; A.c = {};
    String(cs || "").split(",").filter(Boolean).forEach((s) => { const [n, t] = s.split(".").map(Number); if (CARD_BY_N[n] && t >= 1 && t <= 3) A.c[n] = t; });
  }
  A.o = Array.isArray(o) ? o.filter((n) => CARD_BY_N[n]) : [];
  A.ok = ok ? 1 : 0; A.q = q | 0; A.cq = cq | 0; A.rr = rr | 0; A.sh = sh || 0; A.shT = shT || 0;
  A.gr = gr && typeof gr === "object" ? { a: +gr.a || 0, h: +gr.h || 0, p: +gr.p || 0, pend: Array.isArray(gr.pend) ? gr.pend : [] } : { a: 0, h: 0, p: 0, pend: [] };
  A.ch = ch | 0; A.ls = ls ? 1 : 0; A.big = big ? 1 : 0; A.dl = dl || 0; A.fee = Number(fee) || 0;
  unpackT(tOf(h), tk);
  unpackNow(tOf(h), now);
}
// 창에 보일 내 카드 — 번호 차례, 저주는 뒤로
export function acOwned(h) {
  if (!h || !h.ac) return [];
  return Object.entries(h.ac.c).map(([n, t]) => ({ n: +n, t })).sort((a, b) => a.n - b.n);
}
/* 능력치 창 — 조건이 맞을 때만(또는 상대 · 공격에 따라) 능력치를 바꾸는 가진 카드. [번호, 등급].
   본 줄의 수치는 전투와 같은 함수로 셈한 「지금 값」이라 켜진 조건까지 들어 있다 */
const SHEET_COND = new Set([21, 22, 27, 36, 40, 44, 45, 46, 47, 48, 49, 50, 55, 56, 57, 69, 76, 79, 87, 88, 89, 95, 97, 98, 99, 100, 109, 110, 156, 157, 158, 189, 194, 195, 197, 199, 200]);
export const acSheetCond = (h) => acOwned(h).filter((q) => SHEET_COND.has(q.n));
export { ELITE, CURSE_FROM, isCurse };
