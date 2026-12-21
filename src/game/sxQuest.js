/* ── 총사 2차 각성 「사라진 부대」 판정(12월 21일, 사용자 「총사 2차 각성 — 스페셜리스트 최종 기획서 v1.0」) ─────────────
   자리 · 대사 · 수치는 sxQuestData.js, 직업 · 저장은 sxJob.js. 판정은 방장 · 전용 서버만 하고 화면(SxQuestPanel.jsx · AdvPanel.jsx)은 같은 함수로 창을 띄운다.
   진행은 가방 bag.sx(깃발 · 단서 수) — 장부가 지킨다(protectSx). 중간 값은 h.sxRun(저장하지 않는다) = { R, a(지금 시험 상태), keep }.
   시험 맵 넷(사격장 · 야드 · 통신실 · 훈련장)에서는 스페셜리스트 기술을 빌린다(sxJob.js sxTrial — 시험마다 SX_KIT 만).
   과녁 · 적 · 보스는 허수아비 몸(E.dummyAt)에 m.sx 를 단다 — rpg.js hitMob 이 sxMobHit 로 보낸다. 체력은 「시험 피해」 단위(기술 배율 그대로, 레벨 · 장비와 관계없이).
   쓰러지면 경험치 · 물건 손실 없이 시험마다 정한 자리로(sxRescue — rpg.js hurtHero 가 먼저 부른다).
   입력 kind "sx": { op: 'accept' | 'report' | 'go' | 'awaken' | 'act', id, v }. E(엔진, rpg.js sxEngine): fx · say · goMap · place · dummyAt · hurt */
import { SX, SX_CLUES, SX_SPOTS, SX_STAGES, SX_NEED, SX_HOME, SX_RANGE as RG, SX_YARD as YD, SX_FOES, SX_COMMS as CM, SX_BOSS as BS, SX_LINES as L,
  SX_MAPS, sxMap, sxMapOf } from './sxQuestData.js';
import { sxHas, sxSet, sxBag, sxSave, sxCond, sxGunner, sxAwaken, cleanSx } from './sxJob.js';
import { ADV } from './advData.js';
import { eliteId } from './highData.js';

const SQ = 0.78, BLUE = '#bfe6ff', WARN = '#f0dcb4', RED = '#ff9a8a';
const SPOT_I = Object.fromEntries(SX_SPOTS.map((s, i) => [s.id, i]));
export const sxSpotById = (id) => SX_SPOTS[SPOT_I[id]] || null;
export const sxSpotIndex = (id) => (id in SPOT_I ? SPOT_I[id] : -1);
const dist = (h, at) => Math.hypot(h.x - at[0], (h.y - at[1]) / SQ);
const d2 = (ax, ay, bx, by) => Math.hypot(ax - bx, (ay - by) / SQ);

/* ── 조건 ── */
export const sxClues = (h) => { const c = (h && h.bag && h.bag.sx && h.bag.sx.c) || []; return SX_CLUES.map((q, i) => Math.min(q.need, c[i] || 0)); };
export const sxCluesDone = (h) => sxClues(h).every((n, i) => n >= SX_CLUES[i].need);
// 받을 수 없는 까닭(없으면 빈 배열) — 교관 창이 그대로 보여 준다
export function sxWhy(h) {
  const out = [];
  if (!h) return out;
  if (!sxGunner(h)) out.push('1차 전직이 총사여야 합니다');
  if ((h.lv || 0) < SX.lv && !h.admin) out.push(`캐릭터 Lv.${SX.lv} 이상이어야 합니다 · 지금 Lv.${h.lv || 0}`);
  return out;
}
const nearNpc = (h) => !!h && h.map === 'plaza' && Math.hypot(h.x - ADV.npc.x, h.y - ADV.npc.y) <= ADV.reach * 1.6;
// 지금 단계 — 교관 창 · 작전실 안내(0 수락 전 · 1 단서 · 2 기지 · 3 각성 확정 · 4 각성함)
export const sxStep = (h) => (sxHas(h, 'aw') ? 4 : sxHas(h, 'boss') ? 3 : sxHas(h, 'rep') ? 2 : sxHas(h, 'acc') ? 1 : 0);

/* ── 조사 자리 ── */
export function sxSpotShown(h, s) {
  if (!h || !h.bag || h.map !== s.map || !sxGunner(h)) return false;
  if (sxMap(s.map) && !sxHas(h, SX_NEED[s.map])) return false;
  return sxCond(h, s.show);
}
export function sxSpotNear(h) {
  if (!h || !h.bag || h.down > 0 || !sxMap(h.map)) return null;
  let best = null, bd = 1e9;
  for (const s of SX_SPOTS) {
    if (s.map !== h.map) continue;
    const d = dist(h, s.at);
    if (d <= s.r && d < bd && sxSpotShown(h, s)) { best = s; bd = d; }
  }
  return best;
}

/* ── 결과 — 화면 창이 읽는다(영웅 줄 79 의 R = [자리 차례, 결과, 번호, 덧붙인 수]) ── 1 됨 · 3 잠김 · 9 조건 미달 */
const run = (h) => h.sxRun || (h.sxRun = { R: [-1, 0, 0, 0], a: null, keep: 0 });
function res(h, s, code, extra = 0) { const r = run(h); r.R = [s ? sxSpotIndex(s.id) : -1, code, (r.R[2] + 1) % 1000, extra]; r.keep = 3; }
const tell = (E, g, h, text, color = BLUE, big) => E.fx(g, h.map, { kind: 'call', x: h.x, y: h.y - 130, text, color, t: big ? 2.2 : 1.6, life: big ? 2.2 : 1.6, who: h.pi, ...(big ? { snd: 'lvup' } : {}) });
const home = (E, g, h) => { clearMobs(g, h); E.goMap(g, h, SX_HOME.map, SX_HOME.at); };

/* ── 1장 단서 — 사냥(rpg.js killMob). 수락 뒤 · 보고 전만, 적격 처치마다 1 ── */
export function sxClueKill(E, g, m, got) {
  if (!m || m.type === 'dummy' || m.sx || m.sum) return;
  for (const h of got) {
    if (!h || !h.bag || !sxHas(h, 'acc') || sxHas(h, 'rep') || !sxGunner(h)) continue;
    const c = sxBag(h).c, was = sxClues(h);
    SX_CLUES.forEach((q, i) => {
      if (m.map !== q.map || (c[i] || 0) >= q.need) return;
      if (q.elite && m.type !== eliteId(q.map)) return;   // 설탕 갑옷 쿠키 기사 — 진저브레드 골목 정예
      c[i] = (c[i] || 0) + 1;
    });
    const now = sxClues(h);
    if (now.some((n, i) => n !== was[i])) {
      sxSave(h);
      const i = now.findIndex((n, k) => n !== was[k]);
      E.fx(g, h.map, { kind: 'text', x: h.x, y: h.y - 100, text: `${SX_CLUES[i].name} ${now[i]}/${SX_CLUES[i].need}`, color: BLUE, t: 1, life: 1 });
      if (sxCluesDone(h)) tell(E, g, h, '단서를 모두 모았다 — 전직 교관에게 보고', BLUE, 1);
    }
  }
}

/* ── 입력 ── */
export function sxQuestInput(E, g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !h.bag || h.down > 0 || !req || typeof req !== 'object') return;
  const op = req.op;
  if (op === 'accept') { if (nearNpc(h) && !sxWhy(h).length && !sxHas(h, 'acc')) { sxSet(h, 'acc'); tell(E, g, h, '임무 「사라진 부대」'); } return; }
  if (op === 'report') { if (nearNpc(h) && sxHas(h, 'acc') && sxCluesDone(h) && sxGunner(h)) { sxSet(h, 'rep'); tell(E, g, h, '암호 해독 — 군사기지 이동이 열렸다', BLUE, 1); } return; }
  if (op === 'go') { if (nearNpc(h) && sxHas(h, 'rep') && !sxHas(h, 'boss') && sxGunner(h)) E.goMap(g, h, sxHas(h, 'power') ? 'sx_ops' : 'sx_gate', sxHas(h, 'power') ? sxMapOf('sx_ops').spawn : sxMapOf('sx_gate').spawn); return; }
  if (op === 'awaken') {
    if (!sxHas(h, 'boss') || sxHas(h, 'aw') || !sxGunner(h) || !(nearNpc(h) || h.map === 'sx_ops')) return;
    sxAwaken(h);
    E.fx(g, h.map, { kind: 'sk_sp_awaken', x: h.x, y: h.y, t: 3.2, life: 3.2, snd: 'bless', who: h.pi });
    tell(E, g, h, `${SX.name} 각성`, BLUE, 1);
    return;
  }
  if (op !== 'act') return;
  const s = sxSpotById(req.id);
  if (!s || s.map !== h.map || !sxSpotShown(h, s) || dist(h, s.at) > s.r * 1.6) return;
  const k = s.act.k, a = h.sxRun && h.sxRun.a && h.sxRun.a.map === h.map ? h.sxRun.a : null;
  if (k === 'out') return void home(E, g, h);
  if (k === 'door') {
    if (!sxHas(h, SX_NEED[s.act.to])) return void res(h, s, 3);
    clearMobs(g, h);
    return void E.goMap(g, h, s.act.to, sxMapOf(s.act.to).spawn);
  }
  if (k === 'power') { sxSet(h, 'power'); E.fx(g, h.map, { kind: 'sk_sx_spark', x: s.at[0], y: s.at[1] - 40, t: 1, life: 1, snd: 'lvCall' }); return void res(h, s, 1); }
  if (k === 'npc') { const first = sxSet(h, 'raven'); return void res(h, s, 1, first ? 1 : 0); }
  if (k === 'crate') {
    if (!a || a.radios.some((m) => m)) { tell(E, g, h, '통신 장치가 살아 있어 잠금이 풀리지 않는다', WARN); return void res(h, s, 3); }
    if (sxSet(h, 'wpn')) { E.fx(g, h.map, { kind: 'sk_sx_spark', x: s.at[0], y: s.at[1] - 30, t: 1, life: 1, snd: 'lvCallBurst' }); tell(E, g, h, '전용 저격총 · 돌격소총 회수'); }
    return void res(h, s, 1);
  }
  if (k === 'bomb') {
    if (!a || a.bomb > 0) return;
    a.bomb = CM.escape;
    E.fx(g, h.map, { kind: 'sk_sx_spark', x: s.at[0], y: s.at[1] - 30, t: 1, life: 1, snd: 'lvCall' });
    tell(E, g, h, `폭파 장치 가동 — ${CM.escape}초 안에 탈출구로`, RED, 1);
    alarm(E, g, h, a, true);
    return void res(h, s, 1);
  }
  if (k === 'escape') {
    if (!a || !(a.bomb > 0)) { tell(E, g, h, '탄약고에 폭파 장치를 먼저 설치한다', WARN); return void res(h, s, 3); }
    a.bomb = 0;
    sxSet(h, 't3');
    clearMobs(g, h);
    E.goMap(g, h, 'sx_ops', sxMapOf('sx_ops').spawn);
    E.fx(g, 'sx_ops', { kind: 'call', x: 1000, y: 760, text: '탈출 성공 — 보급고가 무너졌다', color: BLUE, t: 2.2, life: 2.2, snd: 'lvup', who: h.pi });
    return void res(h, s, 1);
  }
}

/* ── 과녁 · 적 · 보스(허수아비 몸 + m.sx 종류) ── 1 고정 표적 · 2 이동 표적 · 3 약점 표적 · 4 미끼 표적 · 10~15 병사(SX_FOES 차례) · 20 통신 장치 · 30 그레이브 · 31 방어 장치 */
export const FOE_IDS = Object.keys(SX_FOES);
const myMobs = (g, h) => g.mobs.filter((m) => m.sx && m.own === h.pi && !m.dead);
function clearMobs(g, h, kind) { g.mobs = g.mobs.filter((m) => !(m.sx && m.own === h.pi && (!kind || kind(m)))); }
function mob(E, g, h, kind, x, y, o = {}) {
  const m = E.dummyAt(g, h.map, x, y);
  Object.assign(m, { sx: kind, own: h.pi, sxOwner: h.who, hp: 1e9, max: 1e9, rad: kind >= 30 ? 44 : 26, boss: 0, sxf: 0, ax: -1, shp: 0, smax: 0, ...o });
  return m;
}
const poof = (E, g, m) => E.fx(g, m.map, { kind: 'poof', x: m.x, y: m.y - 10, t: 0.45, life: 0.45, color: 'rgba(200,220,236,1)' });
function kill(E, g, h, m) { m.dead = true; poof(E, g, m); g.mobs = g.mobs.filter((q) => q !== m); }

/* ── 시험 시작 ── */
function initAct(E, g, h) {
  clearMobs(g, h);
  const a = { map: h.map, k: 0, n: 0, m2: 0, t: 0, cd: 0, done: 0 };
  if (h.map === 'sx_range') rangeSub(E, g, h, a, 0);
  if (h.map === 'sx_yard') Object.assign(a, { k: 0, t: 0, wait: 3 });
  if (h.map === 'sx_comms') {
    a.alarmCd = 0; a.bomb = 0;
    a.radios = sxHas(h, 'wpn') ? [null, null, null] : CM.radios.map(([x, y]) => mob(E, g, h, 20, x, y, { shp: CM.radioHp, smax: CM.radioHp, rad: 30 }));
  }
  if (h.map === 'sx_arena') bossStart(E, g, h, a);
  return a;
}
const clearTrial = (E, g, h, a, flag, text) => {
  sxSet(h, flag);
  clearMobs(g, h);
  a.done = 1;
  E.fx(g, h.map, { kind: 'call', x: h.x, y: h.y - 150, text, color: BLUE, t: 2.4, life: 2.4, snd: 'lvup', who: h.pi });
};

/* ── 3장 정밀 사격 ── 소단계 k: 0 영점 · 1 이동 · 2 식별 · 3 관통. n 진행, m2 나온 수 */
const RANGE_NAMES = ['영점 확인', '이동 사격', '표적 식별', '관통 사격'];
function rangeSub(E, g, h, a, k) {
  clearMobs(g, h);
  Object.assign(a, { k, n: 0, m2: 0, t: 0, cd: 0.6, last: -1 });
  if (k === 0) RG.zero.forEach(([x, y]) => mob(E, g, h, 1, x, y));
  if (k === 2) weakRoll(E, g, h, a);
  if (k === 3) RG.pierce.at.forEach(([x, y]) => mob(E, g, h, 1, x, y));
  tell(E, g, h, `${RANGE_NAMES[k]} 시작`, BLUE);
}
function weakRoll(E, g, h, a) {
  clearMobs(g, h);
  const pool = RG.weak.spots.slice(), pick = [];
  for (let i = 0; i < RG.weak.show; i++) pick.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  const w = Math.floor(Math.random() * pick.length);
  pick.forEach(([x, y], i) => mob(E, g, h, i === w ? 3 : 4, x, y));
}
function rangeHit(E, g, h, a, m, tag) {
  if (tag.part !== 'shot') return;                  // 폭발 · 추가타는 명중 수에서 뺀다
  if (h.x > RG.line) { say(E, g, m, '사격선 뒤에서 쏜다'); return; }
  if (a.k === 0 && m.sx === 1 && !m.sxf) {
    m.sxf = 1; a.n++; kill(E, g, h, m);
    if (a.n >= RG.zero.length) rangeSub(E, g, h, a, 1);
    return;
  }
  if (a.k === 1 && m.sx === 2) { a.n++; kill(E, g, h, m); return; }
  if (a.k === 2 && (m.sx === 3 || m.sx === 4)) {
    if (a.last === tag.cast) return;                // 한 번 시전의 첫 명중만 — 3연발이 다음 표적을 잘못 맞히지 않게
    a.last = tag.cast;
    if (m.sx === 3) {
      if (++a.n >= RG.weak.need) return void rangeSub(E, g, h, a, 3);
      E.fx(g, h.map, { kind: 'text', x: m.x, y: m.y - 110, text: `${a.n}/${RG.weak.need}`, color: BLUE, t: 0.8, life: 0.8 });
    } else { a.n = 0; tell(E, g, h, '미끼 표적 — 처음부터', WARN); }
    weakRoll(E, g, h, a);
    return;
  }
  if (a.k === 3 && m.sx === 1) {
    if (tag.s !== 4) { say(E, g, m, '블루 랜서의 관통탄으로'); return; }
    if (!a.pc || a.pc.cast !== tag.cast) a.pc = { cast: tag.cast, ids: new Set() };
    a.pc.ids.add(m.id); m.sxf = 1;
    if (a.pc.ids.size >= RG.pierce.at.length) clearTrial(E, g, h, a, 't1', '정밀 사격 합격');
  }
}
function tickRange(E, g, h, a, dt) {
  a.t += dt;
  if (a.k === 1) {
    for (const m of myMobs(g, h)) if (m.sx === 2) {
      m.sxT = (m.sxT || 0) + dt;
      const u = m.sxT / RG.move.life;
      m.x = m.sxDir > 0 ? RG.move.x[0] + (RG.move.x[1] - RG.move.x[0]) * u : RG.move.x[1] - (RG.move.x[1] - RG.move.x[0]) * u;
      m.ax = m.sxDir; m.moving = 1;
      if (u >= 1) { g.mobs = g.mobs.filter((q) => q !== m); }
    }
    if (a.m2 < RG.move.n && (a.cd -= dt) <= 0) {
      a.cd = RG.move.gap;
      const dir = a.m2 % 2 ? -1 : 1, y = RG.move.lanes[(a.m2 * 3) % RG.move.lanes.length];
      mob(E, g, h, 2, dir > 0 ? RG.move.x[0] : RG.move.x[1], y, { sxDir: dir, sxT: 0 });
      a.m2++;
    }
    if (a.m2 >= RG.move.n && !myMobs(g, h).some((m) => m.sx === 2)) {
      if (a.n >= RG.move.need) rangeSub(E, g, h, a, 2);
      else { tell(E, g, h, `이동 표적 ${a.n}/${RG.move.n} — 다시`, WARN); rangeSub(E, g, h, a, 1); }
    }
  }
}

/* ── 병사 AI(야드 · 통신실 증원) ── */
function foe(E, g, h, id, x, y) {
  const F = SX_FOES[id];
  return mob(E, g, h, 10 + FOE_IDS.indexOf(id), x, y, { sxFoe: id, shp: F.hp, smax: F.hp, rad: F.boss ? 46 : 26, sxCd: 0.8 + Math.random() * 1.2, sxFace: Math.PI, boss: F.boss ? 1 : 0 });
}
function hurtHero(E, g, h, pct, src, text) {
  if (h.inv > 0) { E.say(g, h.map, h.x, h.y - 80, '회피', BLUE); return; }
  E.hurt(g, h, Math.max(1, h.max * pct), src);
  if (text) E.say(g, h.map, h.x, h.y - 90, text, RED);
}
const segDist = (px, py, x0, y0, ang, len) => {   // 선분까지 거리(세로는 SQ 로 편다)
  const u = Math.cos(ang), v = Math.sin(ang), dx = px - x0, dy = (py - y0) / SQ, t = Math.max(0, Math.min(len, dx * u + dy * v));
  return Math.hypot(dx - u * t, dy - v * t);
};
const inCone = (px, py, x0, y0, ang, len, arc) => { const dx = px - x0, dy = (py - y0) / SQ, d = Math.hypot(dx, dy); if (d > len) return false; let da = Math.atan2(dy, dx) - ang; da = Math.atan2(Math.sin(da), Math.cos(da)); return Math.abs(da) <= arc / 2; };
const warnFx = (E, g, h, o) => E.fx(g, h.map, { kind: 'sk_sx_warn', t: o.d, life: o.d, who: h.pi, ...o });
function tickFoes(E, g, h, dt, bounds) {
  for (const m of myMobs(g, h)) {
    if (!m.sxFoe) continue;
    const F = SX_FOES[m.sxFoe], dx = h.x - m.x, dy = (h.y - m.y) / SQ, d = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
    m.flash = Math.max(0, (m.flash || 0) - dt);
    // 방패병은 천천히 돈다 — 옆으로 돌면 등이 열린다
    let da = ang - m.sxFace; da = Math.atan2(Math.sin(da), Math.cos(da));
    m.sxFace += Math.max(-dt * (F.guard ? 0.7 : 6), Math.min(dt * (F.guard ? 0.7 : 6), da));
    m.ax = Math.cos(m.sxFace) < 0 ? -1 : 1;
    if (m.sxOpen > 0) m.sxOpen -= dt;
    if (m.sxCh) {                                    // 돌격대장 돌진
      const c = m.sxCh;
      if (c.w > 0) { c.w -= dt; continue; }
      const step = Math.min(F.charge.speed * dt, c.left);
      m.x += Math.cos(c.ang) * step; m.y += Math.sin(c.ang) * step * SQ; c.left -= step; m.moving = 1;
      m.x = Math.max(bounds[0], Math.min(bounds[1], m.x)); m.y = Math.max(bounds[2], Math.min(bounds[3], m.y));
      if (!c.hit && d2(h.x, h.y, m.x, m.y) < 80) { c.hit = 1; hurtHero(E, g, h, 0.15, m, '돌진!'); }
      if (c.left <= 0) { m.sxCh = null; m.sxOpen = F.charge.open; m.sxCd = 1.2; E.say(g, m.map, m.x, m.y - 150, '약점 노출!', BLUE); }
      continue;
    }
    if (m.sxW) {                                     // 예고 중
      m.sxW.t -= dt;
      if (m.sxW.t > 0) continue;
      const w = m.sxW; m.sxW = null;
      if (F.line) { if (segDist(h.x, h.y, w.x, w.y, w.ang, w.len) <= 36) hurtHero(E, g, h, F.dmg, m, '저격!'); }
      else if (d2(h.x, h.y, m.x, m.y) <= F.range * 1.15) hurtHero(E, g, h, F.dmg, m);
      E.fx(g, h.map, { kind: 'sk_sx_shot', x: m.x, y: m.y - 40, dx: (w.tx ?? h.x) - m.x, dy: (w.ty ?? h.y) - m.y, t: 0.18, life: 0.18, red: 1, snd: 'shot' });
      continue;
    }
    if (F.charge && (m.sxChCd = (m.sxChCd ?? F.charge.gap) - dt) <= 0) {
      m.sxChCd = F.charge.gap;
      m.sxCh = { w: F.charge.warn, ang, left: F.charge.len };
      warnFx(E, g, h, { e: 'line', x: m.x, y: m.y, ang, len: F.charge.len, w: 80, d: F.charge.warn });
      continue;
    }
    // 걷기 — 사거리의 0.8 까지 다가온다(저격병은 제자리)
    if (!F.stay && d > F.range * 0.8) {
      const sp = F.spd * (m.slow > 0 ? 0.5 : 1) * (m.stun > 0 ? 0 : 1);
      m.x += Math.cos(ang) * sp * dt; m.y += Math.sin(ang) * sp * dt * SQ; m.moving = 1;
      m.x = Math.max(bounds[0], Math.min(bounds[1], m.x)); m.y = Math.max(bounds[2], Math.min(bounds[3], m.y));
    } else m.moving = 0;
    if (m.stun > 0) continue;
    if ((m.sxCd -= dt) > 0 || d > F.range) continue;
    m.sxCd = F.gap * (0.85 + Math.random() * 0.3);
    if (F.line) { const len = F.range; m.sxW = { t: F.warn, x: m.x, y: m.y, ang, len, tx: m.x + Math.cos(ang) * len, ty: m.y + Math.sin(ang) * len * SQ }; warnFx(E, g, h, { e: 'line', x: m.x, y: m.y - 30, ang, len, w: 8, d: F.warn, red: 1 }); }
    else { m.sxW = { t: F.warn }; warnFx(E, g, h, { e: 'mark', x: m.x, y: m.y - 120, d: F.warn }); }
  }
}
// 병사 맞음 — 방패(정면 사격) · 장갑(관통 아니면) · 대장(노출 아니면)
const PIERCE = [1, 4, 5, 8, 9];
function foeHit(E, g, h, a, m, tag, mul) {
  const F = SX_FOES[m.sxFoe];
  let k = 1;
  if (F.guard && tag.part === 'shot') {
    let da = Math.atan2((h.y - m.y) / SQ, h.x - m.x) - m.sxFace; da = Math.atan2(Math.sin(da), Math.cos(da));
    if (Math.abs(da) < 1.1) { k = F.guard; say(E, g, m, '방패 — 옆으로 돌아라'); }
  }
  if (m.sxFoe === 'armored' && !(tag.part === 'shot' && PIERCE.includes(tag.s))) k = 0.35;
  if (F.armor && !(m.sxOpen > 0)) { k = F.armor; say(E, g, m, '돌진을 피하면 약점이 열린다'); }
  if (m.sxOpen > 0) k = 1.5;
  m.shp -= mul * k;
  if (m.shp <= 0) kill(E, g, h, m);
}

/* ── 4장 돌격 및 섬멸 ── k 차례(0~4) · t 남은 시간 */
const YARD_B = [380, 1950, 300, 1260];
function yardWave(E, g, h, a) {
  const list = YD.waves[a.k];
  let i = 0;
  for (const [id, n] of list) for (let j = 0; j < n; j++, i++) {
    const x = id === 'sniper' ? 1820 : YD.spawnX[0] + ((i * 137) % (YD.spawnX[1] - YD.spawnX[0]));
    foe(E, g, h, id, x, 340 + ((i * 211) % 900));
  }
  tell(E, g, h, `${a.k + 1}차 공격`, WARN, 1);
}
function yardReset(E, g, h, a, why) {
  clearMobs(g, h);
  Object.assign(a, { k: 0, t: 0, wait: 3 });
  if (why) tell(E, g, h, why, WARN, 1);
}
function tickYard(E, g, h, a, dt) {
  if (a.wait > 0) { a.wait -= dt; if (a.wait <= 0) { a.t = YD.limit; yardWave(E, g, h, a); } return; }
  a.t -= dt;
  if (a.t <= 0) return void yardReset(E, g, h, a, '시간 초과 — 1차부터 다시');
  tickFoes(E, g, h, dt, YARD_B);
  if (!myMobs(g, h).some((m) => m.sxFoe)) {
    if (++a.k >= YD.waves.length) return void clearTrial(E, g, h, a, 't2', '돌격 및 섬멸 합격');
    yardWave(E, g, h, a);
  }
}

/* ── 5장 전술 침투 ── 감시등 셋(a.t 로 돈다 — 화면도 같은 식) */
export const sxLightAng = (i, t) => CM.lights[i].spd * t + i * 2.1;
function alarm(E, g, h, a, force) {
  if (!force && a.alarmCd > 0) return;
  a.alarmCd = CM.alarm.cd;
  if (!force) tell(E, g, h, '발각 — 증원이 온다', RED, 1);
  for (let i = 0; i < CM.alarm.n; i++) foe(E, g, h, 'assault', i % 2 ? 1900 : 1250, 300 + i * 160);
}
function tickComms(E, g, h, a, dt) {
  a.t += dt;
  a.alarmCd = Math.max(0, a.alarmCd - dt);
  CM.lights.forEach((L0, i) => { if (inCone(h.x, h.y, L0.at[0], L0.at[1], sxLightAng(i, a.t), L0.r, L0.w * 2)) alarm(E, g, h, a); });
  tickFoes(E, g, h, dt, [140, 1950, 300, 1260]);
  if (a.bomb > 0 && (a.bomb -= dt) <= 0) {
    a.bomb = 0;
    E.fx(g, h.map, { kind: 'sk_sx_boom', x: CM.bomb[0], y: CM.bomb[1], t: 1.2, life: 1.2, snd: 'cannon' });
    commsBack(E, g, h, a, '탈출 실패 — 무기 회수 직후로');
  }
}
function commsBack(E, g, h, a, text) {
  clearMobs(g, h, (m) => !!m.sxFoe);
  a.bomb = 0; a.alarmCd = 2;
  if (sxHas(h, 'wpn')) E.place(g, h, CM.crate[0] - 120, CM.crate[1]); else E.place(g, h, ...sxMapOf('sx_comms').spawn);
  tell(E, g, h, text, WARN, 1);
}

/* ── 최종시험 그레이브 ── a.ph 쪽(0~3) · a.bh 남은 체력 · a.kz 킬 존 단계 { st: 'radio'|'aim'|'open', t } */
function bossStart(E, g, h, a) {
  clearMobs(g, h);
  Object.assign(a, { ph: 0, bh: BS.hp, cd: 2.5, warn: null, kz: null, smoke: 0, fallen: 0 });
  a.boss = mob(E, g, h, 30, BS.at[0], BS.at[1], { boss: 1, rad: 48 });
  h.sxKz = 0;
}
const PHASE_MOVES = [['pistol', 'roll', 'spray'], ['snipe', 'pierce', 'smoke'], ['cluster', 'front', 'flash']];
function bossHit(E, g, h, a, m, tag, mul) {
  if (a.fallen) return;
  if (m.sx === 31) {                                 // 방어 장치 — 킬 존 마지막 폭파가 한 번에 셋을 끊어야 한다
    if (!a.kz || a.kz.st !== 'aim' || tag.s !== 9 || tag.part !== 'blast' || mul < 6) return;
    if (!a.kz.hit || a.kz.hit.cast !== tag.cast) a.kz.hit = { cast: tag.cast, ids: new Set() };
    a.kz.hit.ids.add(m.id);
    if (a.kz.hit.ids.size >= 3) {
      clearMobs(g, h, (q) => q.sx === 31);
      a.kz = { st: 'open', t: 0 }; h.sxKz = 0;
      E.fx(g, h.map, { kind: 'sk_sx_boom', x: a.boss.x, y: a.boss.y, t: 1.2, life: 1.2, snd: 'cannon' });
      tell(E, g, h, '방어 장치 파괴 — 마무리!', BLUE, 1);
    }
    return;
  }
  if (a.kz && a.kz.st !== 'open') { say(E, g, m, a.kz.st === 'aim' ? '킬 존으로 장치 셋을 한 번에' : '방어 장치 가동 중'); return; }
  const floor = BS.hp * BS.p[2];
  a.bh -= mul * (a.smoke > 0 ? 0.5 : 1);
  if (!a.kz && a.bh <= floor) { a.bh = floor; return void kzStart(E, g, h, a); }
  const ph = a.bh > BS.hp * BS.p[0] ? 0 : a.bh > BS.hp * BS.p[1] ? 1 : 2;
  if (!a.kz && ph !== a.ph) { a.ph = ph; tell(E, g, h, ph === 1 ? '그레이브가 저격총을 든다' : '그레이브가 수류탄 벨트를 푼다', RED); }
  if (a.bh <= 0) bossDown(E, g, h, a);
}
function kzStart(E, g, h, a, quick) {
  a.ph = 3; a.warn = null;
  a.kz = { st: 'radio', t: quick ? 1 : BS.kz.radio };
  clearMobs(g, h, (q) => q.sx === 31);
  if (!quick) E.fx(g, h.map, { kind: 'call', x: h.x, y: h.y - 150, text: L.kz[0].split('|')[1], color: BLUE, t: BS.kz.radio, life: BS.kz.radio, snd: 'lvCall', who: h.pi });
}
function bossDown(E, g, h, a) {
  a.fallen = 1; a.t2 = 3.5; h.sxKz = 0;
  sxSet(h, 'boss');
  E.fx(g, h.map, { kind: 'sk_sx_boom', x: a.boss.x, y: a.boss.y, t: 1.4, life: 1.4, snd: 'clear' });
  tell(E, g, h, '그레이브 처치 — 작전실에서 각성을 확정한다', BLUE, 1);
  kill(E, g, h, a.boss);
}
function tickBoss(E, g, h, a, dt) {
  if (a.fallen) { if ((a.t2 -= dt) <= 0) { a.done = 1; E.goMap(g, h, 'sx_ops', [1000, 820]); } return; }
  const B = a.boss;
  if (!B || !g.mobs.includes(B)) return void bossStart(E, g, h, a);
  B.flash = Math.max(0, (B.flash || 0) - dt);
  a.smoke = Math.max(0, a.smoke - dt);
  const ang = Math.atan2((h.y - B.y) / SQ, h.x - B.x);
  B.ax = Math.cos(ang) < 0 ? -1 : 1;
  if (a.kz) {                                       // 마지막 구간 — 공격하지 않는다
    const K = a.kz; K.t -= dt; B.moving = 0;
    if (K.st === 'radio' && K.t <= 0) {
      K.st = 'aim'; K.t = BS.kz.win; h.sxKz = BS.kz.win;
      if (h.spec && h.spec.cd) h.spec.cd[9] = 0;
      [0, 1, 2].forEach((i) => { const t = -Math.PI / 2 + i * 2.094; mob(E, g, h, 31, B.x + Math.cos(t) * BS.kz.dev, B.y + Math.sin(t) * BS.kz.dev * SQ, { shp: 1, smax: 1, rad: 30 }); });
      E.fx(g, h.map, { kind: 'sk_sx_warn', e: 'aim', x: B.x, y: B.y, r: BS.kz.aim, t: BS.kz.win, life: BS.kz.win, who: h.pi });
      tell(E, g, h, '킬 존 개방 — 장치 셋의 가운데를 겨눈다', BLUE, 1);
    }
    if (K.st === 'aim' && K.t <= 0) { tell(E, g, h, '조준 실패 — 다시', WARN, 1); kzStart(E, g, h, a, true); }
    return;
  }
  // 걷기 — 거리 400 언저리를 유지하며 중앙 둘레를 돈다
  const d = d2(h.x, h.y, B.x, B.y), want = a.ph === 1 ? 620 : 380;
  const mv = (d > want + 60 ? 1 : d < want - 60 ? -1 : 0) * BS.spd * dt;
  B.x += Math.cos(ang) * mv; B.y += Math.sin(ang) * mv * SQ; B.moving = mv ? 1 : 0;
  B.x = Math.max(BS.at[0] - BS.roam * 2, Math.min(BS.at[0] + BS.roam * 2, B.x)); B.y = Math.max(320, Math.min(1180, B.y));
  if (a.warn) {
    const w = a.warn; w.t -= dt;
    if (w.t > 0) return;
    a.warn = null;
    return void bossResolve(E, g, h, a, w);
  }
  if ((a.cd -= dt) > 0) return;
  a.cd = BS.gap[a.ph];
  const pick = PHASE_MOVES[a.ph][Math.floor(Math.random() * 3)];
  bossCast(E, g, h, a, pick, ang);
}
function bossCast(E, g, h, a, k, ang) {
  const B = a.boss, P = BS[k];
  if (k === 'roll') {
    const side = Math.random() < 0.5 ? -1 : 1, nx = B.x - Math.sin(ang) * P.len * side, ny = B.y + Math.cos(ang) * P.len * side * SQ;
    E.fx(g, h.map, { kind: 'poof', x: B.x, y: B.y - 10, t: 0.4, life: 0.4, color: 'rgba(60,60,70,1)' });
    B.x = Math.max(300, Math.min(1700, nx)); B.y = Math.max(320, Math.min(1180, ny));
    a.cd = 0.5;
    return;
  }
  if (k === 'smoke') {
    a.smoke = P.t;
    E.fx(g, h.map, { kind: 'sk_sx_smoke', x: B.x, y: B.y, r: P.r, t: P.t, life: P.t });
    B.x = BS.at[0] + (Math.random() - 0.5) * BS.roam * 2; B.y = BS.at[1] + (Math.random() - 0.5) * 300;
    return;
  }
  const w = { k, t: P.warn, x: B.x, y: B.y, ang };
  if (k === 'pistol' || k === 'snipe' || k === 'pierce') warnFx(E, g, h, { e: 'line', x: B.x, y: B.y - 30, ang, len: P.len, w: P.w, d: P.warn, red: k === 'snipe' ? 1 : 0 });
  if (k === 'spray' || k === 'front') warnFx(E, g, h, { e: 'cone', x: B.x, y: B.y, ang, len: P.len, arc: P.arc, d: P.warn });
  if (k === 'cluster') { w.pts = []; for (let i = 0; i < P.n; i++) { const t = i * 1.047 + Math.random(), r = 60 + Math.random() * 130; w.pts.push([h.x + Math.cos(t) * r, h.y + Math.sin(t) * r * SQ]); } w.pts.forEach(([x, y]) => warnFx(E, g, h, { e: 'ring', x, y, r: P.r, d: P.warn })); }
  if (k === 'flash') { w.x = h.x; w.y = h.y; warnFx(E, g, h, { e: 'ring', x: h.x, y: h.y, r: P.r, d: P.warn, white: 1 }); }
  a.warn = w;
}
function bossResolve(E, g, h, a, w) {
  const P = BS[w.k], B = a.boss;
  if (w.k === 'pistol' || w.k === 'snipe' || w.k === 'pierce') {
    E.fx(g, h.map, { kind: 'sk_sx_shot', x: w.x, y: w.y - 40, dx: Math.cos(w.ang) * P.len, dy: Math.sin(w.ang) * P.len * SQ, heavy: w.k !== 'pistol' ? 1 : 0, red: 1, t: 0.25, life: 0.25, snd: w.k === 'pistol' ? 'shot' : 'cannon' });
    if (segDist(h.x, h.y, w.x, w.y, w.ang, P.len) <= P.w) hurtHero(E, g, h, P.dmg, B, w.k === 'snipe' ? '저격!' : '');
    return;
  }
  if (w.k === 'spray' || w.k === 'front') {
    for (let i = 0; i < 6; i++) { const t = w.ang + (i / 5 - 0.5) * P.arc; E.fx(g, h.map, { kind: 'sk_sx_shot', x: w.x, y: w.y - 40, dx: Math.cos(t) * P.len, dy: Math.sin(t) * P.len * SQ, red: 1, t: 0.2, life: 0.2, ...(i ? {} : { snd: 'shot' }) }); }
    if (inCone(h.x, h.y, w.x, w.y, w.ang, P.len, P.arc)) hurtHero(E, g, h, P.dmg, B);
    return;
  }
  if (w.k === 'cluster') {
    let hit = false;
    w.pts.forEach(([x, y], i) => { E.fx(g, h.map, { kind: 'sk_sx_boom', x, y, small: 1, t: 0.6, life: 0.6, ...(i ? {} : { snd: 'cannon' }) }); if (d2(h.x, h.y, x, y) <= P.r) hit = true; });
    if (hit) hurtHero(E, g, h, P.dmg, B);
    return;
  }
  if (w.k === 'flash') {
    E.fx(g, h.map, { kind: 'sk_sx_flash', x: w.x, y: w.y, r: P.r, t: 0.5, life: 0.5, snd: 'cannon' });
    if (d2(h.x, h.y, w.x, w.y) <= P.r) { hurtHero(E, g, h, 0.05, B, '섬광!'); if (!(h.inv > 0)) h.slow = Math.max(h.slow || 0, P.stun); }
  }
}

/* 맞았다 — 시험 주인만. rpg.js hitMob 이 먼저 부른다(피해 숫자는 판정에 쓰지 않는다 — 기술 배율을 시험 피해로) */
function say(E, g, m, text) { if (!(m.numT > 0)) { E.say(g, m.map, m.x, m.y - 120, text, WARN); m.numT = 1; } }
export function sxMobHit(E, g, h, m, raw) {
  if (!h || m.own !== h.pi || m.sxOwner !== h.who || m.map !== h.map || !h.sxRun || !h.sxRun.a || h.sxRun.a.map !== h.map) return 1;
  const a = h.sxRun.a, tag = h.spTag || { s: 0, part: 'shot', cast: -1, mul: 0.65 };
  if (a.done || !m.sx) return 1;
  m.flash = 0.12;
  const mul = tag.mul || 0.65;
  if (h.map === 'sx_range') rangeHit(E, g, h, a, m, tag);
  else if (m.sxFoe) foeHit(E, g, h, a, m, tag, mul);
  else if (m.sx === 20) { m.shp -= mul; if (m.shp <= 0) { const i = a.radios.indexOf(m); if (i >= 0) a.radios[i] = null; kill(E, g, h, m); tell(E, g, h, `통신 장치 ${a.radios.filter((q) => !q).length}/3`, BLUE); } }
  else if (m.sx === 30 || m.sx === 31) bossHit(E, g, h, a, m, tag, mul);
  return 1;
}

/* 쓰러졌다 — 전용 맵이면 손실 없이(체력 가득). 시험마다 정한 자리로 */
export function sxRescue(E, g, h) {
  if (!h || !sxMap(h.map)) return false;
  h.hp = h.max;
  h.inv = Math.max(h.inv || 0, 1.5);
  const a = h.sxRun && h.sxRun.a && h.sxRun.a.map === h.map ? h.sxRun.a : null;
  if (h.spec && h.spec.cd) h.spec.cd.fill(0);       // 재시작 — 스킬 대기 초기화
  if (h.map === 'sx_yard' && a) { yardReset(E, g, h, a, '쓰러졌다 — 1차부터 다시'); E.place(g, h, ...sxMapOf('sx_yard').spawn); return true; }
  if (h.map === 'sx_comms' && a) { commsBack(E, g, h, a, sxHas(h, 'wpn') ? '쓰러졌다 — 무기 회수 직후로' : '쓰러졌다 — 입구로'); return true; }
  if (h.map === 'sx_arena' && a) {
    if (a.kz) { kzStart(E, g, h, a, true); tell(E, g, h, '쓰러졌다 — 마지막 구간부터', WARN, 1); E.place(g, h, ...sxMapOf('sx_arena').spawn); return true; }
    bossStart(E, g, h, a); E.place(g, h, ...sxMapOf('sx_arena').spawn); tell(E, g, h, '쓰러졌다 — 보스전 입구로', WARN, 1); return true;
  }
  E.place(g, h, ...sxMapOf(h.map).spawn);
  tell(E, g, h, L.back, WARN);
  return true;
}

/* ── 시간 — 영웅마다(rpg.js 영웅 반복, 스페셜리스트 판정 앞) ── */
export function tickSxQuest(E, g, h, dt) {
  if (!h || !h.bag) return;
  const onMap = sxMap(h.map);
  if (onMap && (!sxHas(h, SX_NEED[h.map]) || !sxGunner(h))) { clearMobs(g, h); h.sxRun = null; E.goMap(g, h, 'plaza', [1200, 900]); return; }   // 닫힌 맵 — 광장으로
  if (!onMap) {
    if (h.sxRun) { if (h.sxRun.a) { clearMobs(g, h); h.sxRun.a = null; } h.sxKz = 0; if (!((h.sxRun.keep -= dt) > 0)) h.sxRun = null; }
    return;
  }
  const r = run(h);
  if (r.a && r.a.map !== h.map) { clearMobs(g, h); r.a = null; h.sxKz = 0; }
  if (['sx_range', 'sx_yard', 'sx_comms', 'sx_arena'].includes(h.map) && !r.a && !(h.map === 'sx_arena' && sxHas(h, 'boss'))) r.a = initAct(E, g, h);
  const a = r.a;
  if (!a || a.done || h.down > 0) return;
  if (h.map === 'sx_range') tickRange(E, g, h, a, dt);
  if (h.map === 'sx_yard') tickYard(E, g, h, a, dt);
  if (h.map === 'sx_comms') tickComms(E, g, h, a, dt);
  if (h.map === 'sx_arena') tickBoss(E, g, h, a, dt);
}

/* ── 단계 건너뛰기 — 테스트 서버 「도구」 ── */
export function sxStage(g, h, n) {
  const k = Math.max(0, Math.min(SX_STAGES.length - 1, Math.floor(Number(n) || 0)));
  const S = SX_STAGES[k], keep = cleanSx(h.bag.sx);
  h.bag.sx = { f: [0], c: S.full ? SX_CLUES.map((q) => q.need) : [0, 0, 0], lv: keep ? keep.lv : 1, xp: keep ? keep.xp : 0, tr: keep ? keep.tr : [[0, 0], [0, 0], [0, 0]] };
  sxSet(h, ...S.set);
  clearMobs(g, h);
  h.sxRun = null; h.sxKz = 0;
  sxSave(h);
  h.map = S.map; h.x = S.at[0]; h.y = S.at[1];
  h.hold = []; h.dest = null; h.dash = 0; h.gateCd = 1.5;
  return S.name;
}

/* ── 스냅샷 영웅 줄 79 ── [R, 시험(없으면 0) [k, n, m2, t, 보스 체력 %, 킬 존 단계, 킬 존 남은 초, 폭파 남은 초]] */
const r1 = (v) => Math.round((v || 0) * 10) / 10;
const KZ_ST = { radio: 1, aim: 2, open: 3 };
export function packSxq(h) {
  const r = h.sxRun;
  if (!r) return 0;
  const a = r.a;
  return [r.R, a ? [a.k || 0, a.map === 'sx_arena' ? a.ph : a.map === 'sx_comms' ? (a.radios || []).filter(Boolean).length : a.n || 0, a.m2 || 0,
    r1(a.t), a.map === 'sx_arena' ? Math.round((Math.max(0, a.bh) / BS.hp) * 1000) / 10 : 0, a.kz ? KZ_ST[a.kz.st] : 0, r1(a.kz ? a.kz.t : 0), r1(a.bomb), a.done ? 1 : 0, r1(a.wait)] : 0];
}
export function applySxq(h, x) {
  if (!x) { h.sxqv = null; return; }
  const [R, a] = x;
  h.sxqv = { R: R || [-1, 0, 0, 0], a: a ? { k: a[0], n: a[1], m2: a[2], t: a[3], hp: a[4], kz: a[5], kzT: a[6], bomb: a[7], done: a[8], wait: a[9] } : null };
}
export function sxqView(h) {
  if (!h) return null;
  if (h.sxRun) { const o = {}; applySxq(o, packSxq(h)); return o.sxqv; }
  return h.sxqv || null;
}
export const SX_MAP_LIST = SX_MAPS;
