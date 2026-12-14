/* 크리스마스 트리 꾸미기 · 크리스마스 펫 판정(테스트 서버 전용) — 수치는 christmasData.js.
   가방 bag.xt = { o 단 장식 수, s 별 1, g 받은 기부 별 1 } · bag.pt = { o 가진 펫 비트, e 데리고 다니는 펫 차례+1, l [강화], s [[부가 [차례, 값×10] …]] }.
   입력은 rpgTrain { op: "xmas", act, … }. 펫 능력치는 룬 합(rune.js runeSum)에 더해 같은 곳에서 듣는다(결투장에서는 꺼진다) */
import { XMAS_TREE as T, XMAS_PETS as P, XMAS_PET as PET, XMAS_ARMOR, XMAS_ACCS, XMAS_ACC_MAX, petVal, petFeedCost } from "./christmasData.js";
import { RUNE_SUBS } from "./runeData.js";
import { rollSub } from "./rune.js";
import { armorCap, ARMOR_SLOTS } from "./armorData.js";
import { XMAS_WEAPONS, XMAS_WEAPON_PRICE, XMAS_ORN_PRICE, XMAS_ORN_BUY_MAX, XMAS_TITLE_PRICE, XMAS_SKIN_PRICE } from "./xmasGearData.js";
import { SKIN_BY_ID, SKIN_BIT, skinBits, skinOwned, skinSeen, skinFits, skinGenderText } from "./skinData.js";
import { TITLES } from "./socialData.js";
import { weaponCap } from "./shopData.js";

const int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.floor(Number(v) || 0)));
const won = (n) => n.toLocaleString("ko-KR");

/* ── 저장 다듬기(santaGift.js cleanXmas 가 부른다) ── */
export function cleanXt(d) {
  if (!d || typeof d !== "object") return undefined;
  const o = int(d.o, 0, T.max), s = o >= T.max && d.s ? 1 : 0, g = d.g ? 1 : 0;
  return o || s || g ? { o, s, g } : undefined;
}
export function cleanPt(d) {
  if (!d || typeof d !== "object") return undefined;
  const o = int(d.o, 0, (1 << P.length) - 1);
  if (!o) return undefined;
  const l = P.map((_, i) => (o & (1 << i) ? int(d.l && d.l[i], 0, PET.max) : 0));
  const s = P.map((_, i) => (o & (1 << i) ? (Array.isArray(d.s && d.s[i]) ? d.s[i] : []).slice(0, PET.subs)
    .filter((x) => Array.isArray(x) && x[0] >= 0 && x[0] < RUNE_SUBS.length)
    .map(([j, v]) => [Math.floor(j), int(v, RUNE_SUBS[Math.floor(j)].lo * 10, RUNE_SUBS[Math.floor(j)].hi * 10)]) : []));
  const e = int(d.e, 0, P.length);
  return { o, e: e && o & (1 << (e - 1)) ? e : 0, l, s };
}

// 산타 장신구 가방 bag.xa — 차례마다 가진 수. 옛 이벤트 보관함 개수(xm.acc)는 차례대로 나눠 옮긴다
export const cleanXw = (w, xa) => (xa ? int(w, 0, (1 << XMAS_ACCS.length) - 1) & xa.reduce((m, n, i) => (n > 0 ? m | (1 << i) : m), 0) : 0);
export function cleanXa(d, oldAcc = 0) {
  const xa = XMAS_ACCS.map((_, i) => int(Array.isArray(d) ? d[i] : 0, 0, XMAS_ACC_MAX));
  for (let i = 0; i < int(oldAcc, 0, XMAS_ACC_MAX); i++) xa[i % xa.length] = Math.min(XMAS_ACC_MAX, xa[i % xa.length] + 1);
  return xa.some(Boolean) ? xa : undefined;
}
/* 「산타 장신구」를 얻으면 다섯 가운데 하나를 고르게 뽑아 bag.xa 에 넣는다(산타 보스 · 선물 상자).
   items 의 {k:'xmas', id:'acc', n} 을 {k:'xacc', id, n:1} 여러 개로 바꿔 돌려준다 — 보상 창이 뽑힌 장신구를 보여 준다 */
export function grantXmasAcc(bag, items, rnd = Math.random) {
  const out = [];
  for (const x of items) {
    if (x.k !== "xmas" || x.id !== "acc") { out.push(x); continue; }
    const xa = bag.xa || (bag.xa = XMAS_ACCS.map(() => 0));
    for (let i = 0; i < (x.n || 1); i++) {
      const k = Math.floor(rnd() * XMAS_ACCS.length);
      xa[k] = Math.min(XMAS_ACC_MAX, (xa[k] || 0) + 1);
      out.push({ k: "xacc", id: XMAS_ACCS[k].id, n: 1 });
    }
  }
  return out;
}

/* ── 펫 능력치 — 데리고 다니는 펫 하나의 본 · 부가 능력치를 룬 합 s 에 더한다 ── */
export const petOn = (bag) => (bag && bag.pt && bag.pt.e) || 0;
export function petAdd(bag, s) {
  const e = petOn(bag); if (!e) return;
  const k = e - 1, pt = bag.pt;
  s[P[k].key] = (s[P[k].key] || 0) + petVal(k, pt.l[k] || 0);
  (pt.s[k] || []).forEach(([j, v]) => { const id = RUNE_SUBS[j].id; s[id] = (s[id] || 0) + v / 10; });
}

/* ── 입력 — 돌려주는 값 { ok, msg, loot } ── */
export function xmasInput(h, req, rnd = Math.random, mkWeapon = null, hidden = "") {   // mkWeapon(sp) — 가방에 넣을 무기 한 자루(rpg.js 가 준다 · shop.js 를 여기서 부르면 서로 물린다) · hidden — 켜진 히든 직업 id(rpg.js hiddenOf)
  const b = h.bag, xm = b.xm || (b.xm = {});
  const bump = () => { b.v += 1; };
  if (req.act === "hang") {                       // 트리에 장식 하나
    const t = b.xt || { o: 0, s: 0, g: 0 };
    if (t.o >= T.max) return { ok: false, msg: "장식은 모두 달았습니다. 이제 별을 달아 주세요" };
    if (!(xm.orn > 0)) return { ok: false, msg: "트리 장식이 없습니다" };
    const mark = T.marks.find((m) => m.n === t.o + 1);
    if (mark && (b.a || []).length >= armorCap(h)) return { ok: false, msg: "방어구 가방이 가득 찼습니다. 한 칸 비워 주세요" };
    xm.orn -= 1; t.o += 1; b.xt = t;
    let loot = null, msg = `트리 장식을 달았습니다 · ${t.o}/${T.max}`;
    if (mark) {
      (b.a || (b.a = [])).push({ u: b.n++, s: mark.slot, g: T.armorGrade, set: XMAS_ARMOR.set });
      loot = [{ k: "armor", id: mark.slot, g: T.armorGrade, set: XMAS_ARMOR.set, n: 1 }];
      msg = `장식 ${t.o}개 · ${XMAS_ARMOR.name} ${ARMOR_SLOTS.find((q) => q.id === mark.slot).name}을 받았습니다`;
    }
    bump();
    return { ok: true, msg, loot };
  }
  if (req.act === "star") {                       // 마지막 별 — 한정 칭호
    const t = b.xt || { o: 0, s: 0, g: 0 };
    if (t.s) return { ok: false, msg: "이미 별을 달았습니다" };
    if (t.o < T.max) return { ok: false, msg: `장식 ${T.max}개를 먼저 달아 주세요` };
    if (!(xm.star > 0)) return { ok: false, msg: "트리 별이 없습니다. 얼음 낚시 어부에게 물고기 100마리를 기부하면 받습니다" };
    xm.star -= 1; t.s = 1; b.xt = t;
    bump();
    return { ok: true, msg: "트리에 별을 달았습니다", title: T.title };
  }
  if (req.act === "accWear") {                    // 산타 장신구 달기 · 빼기 — 세트 효과는 단 종류 수(xmasGear.js)
    const i = XMAS_ACCS.findIndex((a) => a.id === req.id);
    if (i < 0 || !((b.xa || [])[i] > 0)) return { ok: false, msg: "가지고 있지 않은 장신구입니다" };
    b.xw = (b.xw || 0) ^ (1 << i); bump();
    return { ok: true, msg: `${XMAS_ACCS[i].name}을 ${b.xw & (1 << i) ? "달았습니다" : "뺐습니다"}` };
  }
  if (req.act === "wpnBuy") {                     // 크리스마스 무기 — 양말로 산다(같은 무기는 한 자루만)
    const sp = XMAS_WEAPONS.find((w) => w.id === req.id);
    if (!sp) return { ok: false, msg: "" };
    if ((b.w || []).some((w) => w.sp === sp.id)) return { ok: false, msg: "이미 가진 무기입니다" };
    if (!mkWeapon) return { ok: false, msg: "" };
    if ((b.w || []).length >= weaponCap(h)) return { ok: false, msg: "무기 가방이 가득 찼습니다" };
    if (!h.admin && (b.xs || 0) < XMAS_WEAPON_PRICE) return { ok: false, msg: `크리스마스 양말이 모자랍니다(${XMAS_WEAPON_PRICE}개)` };
    if (!h.admin) b.xs -= XMAS_WEAPON_PRICE;
    b.w.push(mkWeapon(sp));
    bump();
    return { ok: true, msg: `${sp.name}을 샀습니다`, loot: [{ k: "weapon", id: sp.id, n: 1 }] };
  }
  if (req.act === "ornBuy") {                     // 트리 장식 — 양말로 산다(n 개, 한 번에 XMAS_ORN_BUY_MAX 까지)
    const n = Math.max(1, Math.min(XMAS_ORN_BUY_MAX, Math.floor(Number(req.n) || 1)));
    const cost = n * XMAS_ORN_PRICE;
    if ((xm.orn || 0) + n > XMAS_ACC_MAX) return { ok: false, msg: "트리 장식을 더 가질 수 없습니다" };
    if (!h.admin && (b.xs || 0) < cost) return { ok: false, msg: `크리스마스 양말이 모자랍니다(${cost}개)` };
    if (!h.admin) b.xs -= cost;
    xm.orn = (xm.orn || 0) + n; bump();
    return { ok: true, msg: `트리 장식 ${n}개를 샀습니다` };
  }
  if (req.act === "skinBuy") {                   // 히든 직업 크리스마스 스킨 — 양말로 산다(skinData.js 의 xs 스킨). 그 직업이 켜진 사람만(관리자는 늘)
    const k = SKIN_BY_ID[req.id];
    if (!k || !k.xs || !skinSeen(h, k, hidden)) return { ok: false, msg: "살 수 없는 스킨입니다" };
    if (skinOwned(h, k.id)) return { ok: false, msg: "이미 가진 스킨입니다" };
    if (!skinFits(h, k)) return { ok: false, msg: skinGenderText(k) };
    if (!h.admin && (b.xs || 0) < XMAS_SKIN_PRICE) return { ok: false, msg: `크리스마스 양말이 모자랍니다(${XMAS_SKIN_PRICE}개)` };
    if (!h.admin) b.xs -= XMAS_SKIN_PRICE;
    b.sk = skinBits(b) + SKIN_BIT[k.id];
    b.sw = k.i + 1;                               // 산 스킨은 바로 입는다(황금 진열장과 같다)
    bump();
    return { ok: true, msg: `스킨 「${k.name}」을 샀습니다. 바로 입었습니다` };
  }
  if (req.act === "titleBuy") {                   // 크리스마스 칭호 — 양말로 산다(socialData.js 의 xs 칭호)
    const t = TITLES.find((q) => q.xs && q.id === req.id);
    if (!t) return { ok: false, msg: "" };
    if ((h.titles || []).includes(t.id)) return { ok: false, msg: "이미 가진 칭호입니다" };
    if (!h.admin && (b.xs || 0) < XMAS_TITLE_PRICE) return { ok: false, msg: `크리스마스 양말이 모자랍니다(${XMAS_TITLE_PRICE}개)` };
    if (!h.admin) b.xs -= XMAS_TITLE_PRICE;
    bump();
    return { ok: true, msg: `칭호 「${t.name}」을 샀습니다`, title: t.id };
  }
  const k = P.findIndex((q) => q.id === req.id);
  const pt = b.pt || { o: 0, e: 0, l: P.map(() => 0), s: P.map(() => []) };
  const has = k >= 0 && pt.o & (1 << k);
  if (req.act === "petBuy") {
    if (k < 0 || has) return { ok: false, msg: has ? "이미 가진 펫입니다" : "" };
    if (!h.admin && (b.xs || 0) < PET.price) return { ok: false, msg: `크리스마스 양말이 모자랍니다(${PET.price}개)` };
    if (!h.admin) b.xs -= PET.price;
    pt.o |= 1 << k; pt.l[k] = 0; pt.s[k] = [];
    for (let i = 0; i < PET.subs; i++) pt.s[k].push(rollSub(pt.s[k].map((x) => x[0]), rnd));
    if (!pt.e) pt.e = k + 1;                      // 처음 얻은 펫은 바로 데리고 다닌다
    b.pt = pt; bump();
    return { ok: true, msg: `${P[k].name}를 얻었습니다` };
  }
  if (!has) return { ok: false, msg: "" };
  if (req.act === "petOn") { pt.e = pt.e === k + 1 ? 0 : k + 1; b.pt = pt; bump(); return { ok: true, msg: pt.e ? `${P[k].name}와 함께합니다` : "펫을 쉬게 했습니다" }; }
  if (req.act === "petFeed") {
    if (pt.l[k] >= PET.max) return { ok: false, msg: `이미 +${PET.max}입니다` };
    const c = petFeedCost(pt.l[k]);
    if (!h.admin && (xm.ginger || 0) < c) return { ok: false, msg: `진저쿠키가 모자랍니다(${c}개)` };
    if (!h.admin) xm.ginger -= c;
    pt.l[k] += 1; b.pt = pt; bump();
    return { ok: true, msg: `${P[k].name} +${pt.l[k]} · ${P[k].stat} ${Math.round(petVal(k, pt.l[k]) * 100) / 100}${P[k].p ? "%p" : "%"}` };
  }
  if (req.act === "petReroll") {
    const line = Math.floor(Number(req.line));
    if (!(line >= 0 && line < pt.s[k].length)) return { ok: false, msg: "" };
    if (!h.admin && h.coins < PET.reroll) return { ok: false, msg: `코인이 모자랍니다(${won(PET.reroll)}코인)` };
    if (!h.admin) h.coins -= PET.reroll;
    pt.s[k][line] = rollSub(pt.s[k].filter((_, i) => i !== line).map((x) => x[0]), rnd);
    b.pt = pt; bump();
    return { ok: true, msg: `부가 능력치를 다시 뽑았습니다 — ${RUNE_SUBS[pt.s[k][line][0]].name}` };
  }
  return { ok: false, msg: "" };
}
