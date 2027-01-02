/* ── 총사 2차 각성 섬멸자 — 실제 게임 직업(12월 21일, 「최종 기획서 v1.0」 4 · 5장) ─────────────
   전투 판정은 격자 연습장과 같은 specialist.js 를 그대로 쓴다(o 로 연출 내보내기 · 배율 · 대기 · 진화만 끼운다).
   켜지는 때: 각성(bag.sx 깃발 aw)한 총사 · 또는 각성 시험 맵(SX_KIT — 시험마다 빌린 기술만).
   저장 bag.sx = { f: [깃발 비트], c: [문서, 군번줄, 기사], lv, xp, tr: [[연마 레벨, 경험치] × 3] } — 장부는 화면 저장으로 만들 수 없게 지킨다(protectSx).
   싸우는 동안의 판정 객체는 h.spec(저장 · 스냅샷 안 함), 손님 화면은 영웅 줄 78(packSx → h.spec 그림 값).
   전직 초기화 물약을 마셔도 직업 레벨 · 연마는 bag.sx 에 남는다 — 다시 총사가 되면 그대로 이어진다(정한 해석). */
import { acBase, acFar } from './abyssCards.js';   // 심연의 탑 강화 카드 — 탑 밖이면 값 그대로
import { growMul } from './jobGrow.js';
import { kit, specialist } from './specialist.js';
import { SX, SX_FLAGS, SX_KIT, SX_TRIAL_MAPS, sxMap } from './sxQuestData.js';

/* ── 직업 성장 수치(정한 값 — 기획서 「실측 후 확정」 칸) ── */
export const SX_JOB = {
  maxLv: 200,
  xp: { base: 10, per: 1, mob: 1, boss: 10, raid: 20, perMin: 120 },   // 다른 직업 레벨과 같은 곡선 — 레벨 L 에서 다음까지 10 + L
  train: { max: 50, base: 100, per: 20, kill: 10 },                      // 적 한 마리 · 계열마다 10(연사 수와 관계없이)
  trainLv: [20, 30, 40],                                                 // 정밀 사격 · 화력 집중 · 전술 운용이 열리는 직업 레벨
  tint: [50, 100, 150],                                                  // 연마 합계 — 스코프 · 총기 발광 / 사격 잔광 / 전술 오라
};
// 기술 피해 배율 — 12월 22일 사용자 「스킬 전반적 데미지를 늘리자」 → 1.3(정한 값, 권총 평타는 그대로). 숫자는 여기 한 곳만 고친다
export const SX_SKILL_DMG = 1.3;
export const SX_TRAIN_NAMES = ['정밀 사격 연마', '화력 집중 연마', '전술 운용 연마'];
// 기술 계열 — 0 정밀(트리플 팽 · 블루 랜서 · 레드라인) · 1 화력(브리치 러시 · 리버스 킬 · 크로스 파이어) · 2 전술(집속 수류탄 · 섬광 돌파 · 킬 존). 권총은 없음
export const SX_FAM = [-1, 0, 1, 2, 0, 1, 1, 2, 0, 2];
// 레벨당 효과 — 정밀 · 화력: 그 계열 피해 +0.8% · 전술: 피해 +0.6% 와 대기 −0.4% · 직업 레벨: 모든 피해 +0.1%
export const SX_TRAIN_FX = { dmg: [0.008, 0.008, 0.006], cd: 0.004, job: 0.001 };
export const SX_PASSIVE = {
  swap: { lv: 10, mul: 1.15 },                    // 전술 숙련 — 무기 계열을 바꿔 쓴 다음 기술 +15%
  weak: { lv: 50, n: 6, t: 4 },                   // 약점 포착 — 같은 대상 6연속 명중이면 4초 약점 노출(받는 피해 +25%)
  evo: 100,                                       // 주력기 9종 진화
  dom: { lv: 125, n: 5, boss: 12, mul: 1.15, t: 5 },   // 전장의 지배자 — 한 기술로 5명 이상 · 보스 12연속 명중이면 5초 +15%
  wide: 175,                                      // 킬 존 최종 사격 범위 확장
  look: [75, 150],                                // 총기 외형 단계
};

/* ── 저장 값 ── */
const CH = 24, FI = Object.fromEntries(SX_FLAGS.map((n, i) => [n, i]));
const clampN = (v, a, b) => Math.max(a, Math.min(b, Math.floor(Number(v) || 0)));
export const sxJobNeed = (lv) => SX_JOB.xp.base + SX_JOB.xp.per * lv;
export const sxTrainNeed = (l) => SX_JOB.train.base + SX_JOB.train.per * l;
export function cleanSx(d) {
  if (!d || typeof d !== 'object') return null;
  const f = [clampN(Array.isArray(d.f) ? d.f[0] : 0, 0, (1 << Math.min(CH, SX_FLAGS.length)) - 1)];
  const c = [0, 1, 2].map((i) => clampN(Array.isArray(d.c) ? d.c[i] : 0, 0, 99));
  const lv = clampN(d.lv, 1, SX_JOB.maxLv) || 1;
  const tr = [0, 1, 2].map((i) => {
    const q = Array.isArray(d.tr) && Array.isArray(d.tr[i]) ? d.tr[i] : [0, 0];
    const l = clampN(q[0], 0, SX_JOB.train.max);
    return [l, l >= SX_JOB.train.max ? 0 : clampN(q[1], 0, sxTrainNeed(l) - 1)];
  });
  if (!f[0] && !c.some(Boolean)) return null;
  return { f, c, lv, xp: lv >= SX_JOB.maxLv ? 0 : clampN(d.xp, 0, sxJobNeed(lv) - 1), tr };
}
// 화면 저장 · 계정 만들기로는 진행을 만들 수 없다 — 장부에 이미 있는 기록만 남긴다(protectDq 와 같은 꼴)
export function protectSx(data, old) {
  if (!data || typeof data !== 'object' || !data.bag || typeof data.bag !== 'object') return data;
  const bag = { ...data.bag }, keep = cleanSx(old && old.bag && old.bag.sx);
  if (keep) bag.sx = keep; else delete bag.sx;
  return { ...data, bag };
}
export const sxBag = (h) => h.bag.sx || (h.bag.sx = { f: [0], c: [0, 0, 0], lv: 1, xp: 0, tr: [[0, 0], [0, 0], [0, 0]] });
export function sxHas(h, name) {
  const i = FI[name];
  return i != null && !!(h && h.bag && h.bag.sx && ((h.bag.sx.f || [])[0] || 0) & (1 << i));
}
export const sxSave = (h) => { h.bag.v = (h.bag.v || 0) + 1; };
export function sxSet(h, ...names) {
  let any = false;
  for (const n of names) { const i = FI[n]; if (i == null || sxHas(h, n)) continue; const b = sxBag(h); b.f[0] = (b.f[0] || 0) | (1 << i); any = true; }
  if (any) sxSave(h);
  return any;
}
// 깃발 끄기 — 관리자 명령어 /섬멸자 끄기(각성만 끄고 직업 레벨 · 연마는 남긴다)
export function sxClear(h, name) {
  const i = FI[name];
  if (i == null || !sxHas(h, name)) return false;
  h.bag.sx.f[0] &= ~(1 << i);
  sxSave(h);
  return true;
}
export const sxCond = (h, c) => !c || [].concat(c).every((n) => (n[0] === '!' ? !sxHas(h, n.slice(1)) : sxHas(h, n)));

/* ── 켜졌나 ── */
export const sxGunner = (h) => !!h && h.advClass === SX.adv;
export const sxAwake = (h) => sxGunner(h) && sxHas(h, 'aw');
export const sxTrial = (h) => !!h && SX_TRIAL_MAPS.includes(h.map) && sxGunner(h);
export const sxOn = (h) => sxAwake(h) || sxTrial(h);
// 이 시험에서 쓸 수 있는 기술 — 킬 존은 그레이브 10% 에서만(h.sxKz)
export const sxAllowed = (h, s) => !sxMap(h.map) || (SX_KIT[h.map] || []).includes(s) || (s === 9 && h.sxKz > 0);

/* ── 직업 값(성장 효과) — 시험 맵 · 연습장에서는 성장 효과를 쓰지 않는다 ── */
const job = (h) => (h.bag && h.bag.sx) || null;
const trL = (h, i) => { const J = job(h); return J && J.lv >= SX_JOB.trainLv[i] ? (J.tr[i] || [0])[0] || 0 : 0; };
const grows = (h) => sxAwake(h) && !sxMap(h.map);
export const sxLv = (h) => (grows(h) ? job(h).lv : 0);
export const sxTrainSum = (h) => { const J = job(h); return J ? J.tr.reduce((n, q, i) => n + (J.lv >= SX_JOB.trainLv[i] ? q[0] : 0), 0) : 0; };
export function sxDmgMul(h, s) {
  if (!grows(h)) return 1;
  const f = SX_FAM[s];
  return (1 + SX_TRAIN_FX.job * job(h).lv) * (f >= 0 ? 1 + SX_TRAIN_FX.dmg[f] * trL(h, f) : 1);
}
export const sxCdMul = (h, s) => (grows(h) && SX_FAM[s] === 2 ? 1 - SX_TRAIN_FX.cd * trL(h, 2) : 1);

/* ── 판정 객체 h.spec — 실제 게임 것(sx 표시)만 여기서 만들고 지운다(연습장 것은 Sandbox.jsx 가 맡는다) ── */
function px(h) { return h.spx || (h.spx = { fam: -2, boost: 1, chain: null, n: 0, dom: 0, bossN: 0, cast: 0, hitN: 0 }); }
function make(E, g, h) {
  const P = px(h);
  const castOf = (s, no) => {
    if (!E.cast) return;
    const C = P.cs || (P.cs = new Map());
    if (!C.has(no)) { const c = E.cast(h, s ? (s === 9 ? 'ult' : 'sx') : 'basic'); C.set(no, c); if (h.spec) h.spec.live = c; if (C.size > 6) C.delete(C.keys().next().value); }
    h.cast = C.get(no);
  };
  const spec = specialist(E, g, h, E.squash, {
    emit: true,
    allow: (s) => sxAllowed(h, s) || (E.say(g, h.map, h.x, h.y - 110, '이 시험에서 쓸 수 없는 기술이다', '#f0dcb4'), false),
    cdMul: (s) => sxCdMul(h, s),
    evo: () => grows(h) && job(h).lv >= SX_PASSIVE.evo,
    wide: () => grows(h) && job(h).lv >= SX_PASSIVE.wide,
    reach: (s, v) => (s ? acFar : acBase)(h, v),
    onCast: (s, no) => {
      castOf(s, no);                                      // 쏘기 시작할 때 만든다 — 강화 카드가 이 입력의 시전으로 알아본다
      const f = SX_FAM[s], lv = sxLv(h);
      P.boost = lv >= SX_PASSIVE.swap.lv && f >= 0 && P.fam >= 0 && f !== P.fam ? SX_PASSIVE.swap.mul : 1;
      if (f >= 0) P.fam = f;
      P.hitN = 0;
      if (s) E.fx(g, h.map, { kind: 'call', x: h.x, y: h.y - 104, text: kit[s].name, color: '#bfe6ff', who: h.pi, t: 0.7, life: 0.7 });   // 기술 이름 — 다른 직업처럼 머리 위에(12월 22일 사용자)
    },
    mul: (s, m) => sxDmgMul(h, s) * (s ? P.boost * SX_SKILL_DMG : 1) * ((g.t || 0) < P.dom ? SX_PASSIVE.dom.mul : 1),
    onHit: (m, s, part, cast, mul) => {
      // 결투 상한은 시전 객체마다 센다(rpg.js hitFoe) — 기술 한 번마다 새 객체. 없으면 남은 h.cast 하나에 모든 피해가 쌓여 상한을 다 쓰고 0 이 됐다(12월 22일)
      castOf(s, cast);
      h.spTag = { s, part, cast, mul };                   // 각성 시험 과녁이 읽는다(sxQuest.js sxMobHit)
      if (SX_FAM[s] >= 0 && !m.hero) m.spf = (m.spf || 0) | (1 << SX_FAM[s]);   // 연마 — 이 적에 닿은 계열
      const lv = sxLv(h);
      if (lv >= SX_PASSIVE.weak.lv) {
        if (P.chain !== m.id) { P.chain = m.id; P.n = 0; }
        if (++P.n >= SX_PASSIVE.weak.n) { P.n = 0; spec.expose(m, SX_PASSIVE.weak.t); }
      }
      if (lv >= SX_PASSIVE.dom.lv) {
        if (P.cast !== cast) { P.cast = cast; P.hitN = 0; P.seen = new Set(); }
        if (!P.seen.has(m.id)) { P.seen.add(m.id); if (++P.hitN >= SX_PASSIVE.dom.n) P.dom = (g.t || 0) + SX_PASSIVE.dom.t; }
        if (m.boss) { if (++P.bossN >= SX_PASSIVE.dom.boss) { P.bossN = 0; P.dom = (g.t || 0) + SX_PASSIVE.dom.t; } } else P.bossN = 0;
      }
    },
  });
  Object.defineProperty(spec, 'sx', { value: 1 });
  Object.defineProperty(h, 'spec', { value: spec, writable: true, configurable: true, enumerable: false });   // 저장 · 복사에 끼지 않는다
  return spec;
}
const mine = (h) => !!(h.spec && h.spec.sx);
export function dropSx(h) { if (mine(h)) delete h.spec; h.spx = null; h.sxKz = 0; }
export function tickSx(E, g, h, dt) {
  if (!sxOn(h)) { if (mine(h)) dropSx(h); return; }
  const spec = mine(h) ? h.spec : make(E, g, h);
  if (h.sxKz > 0) h.sxKz = Math.max(0, h.sxKz - dt);
  spec.tick(dt);
}
export function sxBasic(E, g, h, force) {
  if (!sxOn(h)) return false;
  const spec = mine(h) ? h.spec : make(E, g, h);
  spec.basic(force);
  return true;
}
// 입력 kind "hidden" { op: 'use', s: 1~9, x?, y? }
export function sxInput(E, g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !req || typeof req !== 'object' || !sxOn(h) || req.op !== 'use') return false;
  const s = Math.floor(Number(req.s));
  if (!(s >= 1 && s <= 9)) return false;
  const w = E.fight ? E.fight(h) : '';             // 광장 · 마을 · 결투 준비 — 다른 직업처럼 막는다(rpg.js bloodJobEngine.fight)
  if (w) { if (w !== '-') E.say(g, h.map, h.x, h.y - 90, w, '#d9c9a6'); return false; }
  if (E.locked && E.locked(h)) return false;       // 결투 경직 · 띄움
  const spec = mine(h) ? h.spec : make(E, g, h);
  const pt = Number.isFinite(req.x) && Number.isFinite(req.y) ? [req.x, req.y] : Array.isArray(h.inputPt) ? [h.inputPt[0], h.inputPt[1]] : undefined;   // 포인터 자리(rpgInput.js h.inputPt)
  spec.cast(s, pt);
  return true;
}
export function sxDown(h) { if (mine(h)) { h.spec.roll = 0; h.spec.pose = 0; } }

/* ── 직업 경험치 · 연마 — 적격 사냥(시험 맵 · 연습장 허수아비 제외). 캐릭터 만렙에서도 준다 ── */
function jobXp(E, g, h, n) {
  const J = job(h);
  if (J.lv >= SX_JOB.maxLv || !(n > 0)) return;
  const P = px(h);
  if (!P.xm || (g.t || 0) - P.xm[0] >= 60) P.xm = [g.t || 0, 0];
  n = Math.min(n, SX_JOB.xp.perMin - P.xm[1]);
  if (n <= 0) return;
  P.xm[1] += n; J.xp += n * growMul(h);
  let up = 0;
  while (J.lv < SX_JOB.maxLv && J.xp >= sxJobNeed(J.lv)) { J.xp -= sxJobNeed(J.lv); J.lv += 1; up = 1; }
  if (J.lv >= SX_JOB.maxLv) J.xp = 0;
  sxSave(h);
  if (up) E.fx(g, h.map, { kind: 'call', x: h.x, y: h.y - 140, text: `${SX.name} 직업 레벨 ${J.lv}`, color: '#bfe6ff', t: 1.4, life: 1.4, snd: 'lvup', who: h.pi });
  sxDone(E, g, h);
}
function trainXp(E, g, h, i) {
  const J = job(h), q = J.tr[i];
  if (!q || q[0] >= SX_JOB.train.max || J.lv < SX_JOB.trainLv[i]) return;
  q[1] += SX_JOB.train.kill * growMul(h);
  let up = 0;
  while (q[0] < SX_JOB.train.max && q[1] >= sxTrainNeed(q[0])) { q[1] -= sxTrainNeed(q[0]); q[0] += 1; up = 1; }
  if (q[0] >= SX_JOB.train.max) q[1] = 0;
  sxSave(h);
  if (up) E.fx(g, h.map, { kind: 'call', x: h.x, y: h.y - 160, text: `${SX_TRAIN_NAMES[i]} ${q[0]}`, color: '#bfe6ff', t: 1.2, life: 1.2, who: h.pi });
  sxDone(E, g, h);
}
// 직업 Lv.200 · 연마 합계 150 — 완성 칭호 · 연출 한 번(h.rec.sx2max)
export function sxDone(E, g, h) {
  const J = job(h);
  if (sxHas(h, 'max') || J.lv < SX_JOB.maxLv || sxTrainSum(h) < SX_JOB.train.max * 3) return;
  sxSet(h, 'max');
  h.rec = h.rec || {}; h.rec.sx2max = 1;
  E.fx(g, h.map, { kind: 'sk_sp_awaken', x: h.x, y: h.y, big: 1, t: 3.2, life: 3.2, snd: 'bless', who: h.pi });
}
export function sxKill(E, g, m, got) {
  if (!m || m.type === 'dummy' || m.sx || m.sum) return;
  const n = m.boss ? (m.dg || m.raid ? SX_JOB.xp.raid : SX_JOB.xp.boss) : SX_JOB.xp.mob;
  for (const h of got) {
    if (!grows(h)) continue;
    jobXp(E, g, h, n);
    for (let i = 0; i < 3; i++) if ((m.spf || 0) & (1 << i)) trainXp(E, g, h, i);
  }
}
// 각성 확정 — 직업 Lv.1 · 연마 0 으로 시작(이미 있던 성장 값은 그대로 — 물약 뒤 다시 각성한 경우)
export function sxAwaken(h) {
  sxSet(h, 'aw');
  h.rec = h.rec || {}; h.rec.sx2 = 1;
}

/* ── 스냅샷 영웅 줄 78 — 그림 값 [대기 10, 자세, 반동, 구르기, 열기, 보는 쪽, 겨눈 위아래, 외형 단계, 쓸 수 있는 기술 비트, 킬 존 남은 초] ── */
const r1 = (v) => Math.round((v || 0) * 10) / 10;
export function packSx(h) {
  if (!mine(h)) return 0;
  const s = h.spec, J = job(h);
  const look = sxAwake(h) ? (J.lv >= SX_PASSIVE.look[1] ? 2 : J.lv >= SX_PASSIVE.look[0] ? 1 : 0) + 3 * SX_JOB.tint.filter((t) => sxTrainSum(h) >= t).length : 0;
  let allow = 0;
  for (let i = 0; i < 10; i++) if (sxAllowed(h, i)) allow |= 1 << i;
  return [s.cd.map(r1), s.pose, r1(s.kick), r1(s.roll), r1(s.heat), s.face || 1, Math.round((s.aimV || 0) * 100) / 100, look, allow, r1(h.sxKz)];
}
export function applySx(h, x) {
  if (mine(h) && typeof h.spec.cast === 'function') return;   // 판정 세계(방장 브라우저) — 제 값을 그대로 그린다
  if (!x) { if (h.spec && !h.spec.cast) delete h.spec; h.sxView = null; return; }
  const [cd, pose, kick, roll, heat, face, aimV, look, allow, kz] = x;
  h.spec = { cd: cd || [], pose, kick, roll, heat, face, aimV, range: kit[0].range, look, allow, kz };
  h.sxView = h.spec;
}
// 화면 값 — 스킬 칸 · 대기 · 쓸 수 있는 기술
export function sxView(h) {
  if (!h || !h.spec) return null;
  if (typeof h.spec.cast === 'function') { if (!h.spec.sx) return null; const o = {}; applySx(o, packSx(h)); return o.spec; }
  return h.spec.allow !== undefined ? h.spec : null;
}
// 스탯 창 직업 성장 값(HiddenStat.jsx) — { lv, xp, tr }
export const sxGrowView = (h) => (sxAwake(h) && job(h) ? { lv: job(h).lv, xp: job(h).xp, tr: job(h).tr } : null);
