/* ── 히든 직업 Weapon Master 008 획득 루트 「산에 남은 검」 판정(12월 11일) ─────────────
   자리 · 대사 · 수치는 wmQuestData.js. 판정은 방장 · 전용 서버만 하고 화면(WmQuestPanel.jsx)은 같은 함수로 조사 칸을 띄운다.
   Leviathan 007 루트(leviQuest.js)와 같은 틀 — 진행은 가방 bag.wk = { f: [깃발 비트], t: 두 자루만 골랐을 때 남긴 한 자루 } (저장 · protectWk).
   통로 철문 · 습격 장면 같은 중간 값은 h.wmqRun(저장하지 않는다) = { R, gt, sc, hand, ws(함께 걷는 산길 — 노인이 향하는 쉬는 자리) }.
   12월 12일 v7: 깃발이 24개를 넘어 두 번째 칸 f[1] 을 쓴다(깃발 i → 칸 i/24 의 i%24 번째 비트). 장면 sc.k: amb 습격 · bye 배웅.
   공개: WMQ_ROUTE.live — false 면 테스트 서버(g.test)에서만. 판정이 h.wmqt 를 세우고 영웅 줄 72 로 화면에 알린다.
   입력 kind "wmq": { op: 'act', id, v } · { op: 'ack' }(습격 장면을 다 읽었다).
   shortcut: 전투 · 퍼즐은 실제 조작 대신 무기 고르기 창으로 대신했다(기획서 「무기를 알맞게 고른다」). 연출 · 맵 그림은 임시, 그림이 오면 바꾼다.
   E(엔진, rpg.js eqEngine): fx · say · sys · goMap · place */
import { WMQ_ROUTE, WMQ_FLAGS, WMQ_SPOTS, WMQ_STAGES, WMQ_MAP_NEED, WMQ_TRIAL, WMQ_FIGHT, WMQ_WID, WMQ_WNAME, WMQ_LESSON, WMQ_FOREST, WMQ_FOREST_BACK, WMQ_SCENE, wmqMap, wmqSpotMap } from './wmQuestData.js';
import { unlockWeaponmaster } from './weaponmasterJob.js';
import { WEAPONMASTER_ID } from './weaponmasterData.js';
import { hiddenEnforced, hiddenTaken, hiddenAsk, hiddenReply } from './hiddenUnique.js';
import { waStart, waReset, waRun, tickWa, packWa, unpackWa, waIsWm, waSyncOwn } from './wmAwaken.js';   // 전설 무기 각성 시험(12월 13일)

const SQ = 0.78, CH = 24;
const FI = Object.fromEntries(WMQ_FLAGS.map((n, i) => [n, i]));
const SPOT_I = Object.fromEntries(WMQ_SPOTS.map((s, i) => [s.id, i]));
export const wmqSpotById = (id) => WMQ_SPOTS[SPOT_I[id]] || null;
export const wmqSpotIndex = (id) => (id in SPOT_I ? SPOT_I[id] : -1);
export const wmqOn = (h) => !!(WMQ_ROUTE.live || (h && h.wmqt));

/* ── 저장 값 ── */
const NCH = Math.ceil(WMQ_FLAGS.length / CH);
const chunkMask = (c) => (1 << Math.min(CH, WMQ_FLAGS.length - c * CH)) - 1;
export function cleanWk(d) {
  if (!d || typeof d !== 'object') return null;
  const src = Array.isArray(d.f) ? d.f : [];
  const f = Array.from({ length: NCH }, (_, c) => Math.max(0, Math.floor(Number(src[c]) || 0)) & chunkMask(c));
  while (f.length > 1 && !f[f.length - 1]) f.pop();   // 옛 기록과 같은 꼴 — 빈 뒤 칸은 두지 않는다
  const t = Object.keys(WMQ_WID).includes(d.t) ? d.t : '';
  if (!f.some(Boolean) && !t) return null;
  return t ? { f, t } : { f };
}
// 화면 저장 · 계정 만들기로는 진행을 만들 수 없다 — 장부에 이미 있는 기록만 남긴다(protectLu 와 같은 꼴)
export function protectWk(data, old) {
  if (!data || typeof data !== 'object' || !data.bag || typeof data.bag !== 'object') return data;
  const bag = { ...data.bag }, keep = cleanWk(old && old.bag && old.bag.wk);
  if (keep) bag.wk = keep; else delete bag.wk;
  // 각성품 표시(aw)도 전용 서버만 적는다 — 장부에 같은 번호 · 같은 무기로 이미 각성해 있던 것만 남긴다(12월 13일)
  if (Array.isArray(bag.w)) {
    const was = new Set((Array.isArray(old?.bag?.w) ? old.bag.w : []).filter((w) => w && w.aw).map((w) => `${w.u}:${w.sp}`));
    bag.w = bag.w.map((w) => (w && w.aw && !was.has(`${w.u}:${w.sp}`) ? (({ aw, ...rest }) => (void aw, rest))(w) : w));
  }
  return { ...data, bag };
}
const wk = (h) => h.bag.wk || (h.bag.wk = { f: [0] });
export function wmqHas(h, name) {
  const i = FI[name];
  if (i == null || !h || !h.bag || !h.bag.wk) return false;
  return !!(((h.bag.wk.f || [])[Math.floor(i / CH)] || 0) & (1 << (i % CH)));
}
function setFlag(h, name) {
  const i = FI[name];
  if (i == null || wmqHas(h, name)) return false;
  const f = wk(h).f, c = Math.floor(i / CH);
  while (f.length <= c) f.push(0);
  f[c] |= 1 << (i % CH);
  return true;
}
const save = (h) => { h.bag.v = (h.bag.v || 0) + 1; };
function setAll(h, names) {
  let any = false;
  for (const n of [].concat(names || [])) if (n && setFlag(h, n)) any = true;
  if (any) save(h);
  return any;
}
// v7 장면이 생기기 전에 더 나아간 기록 — 새 장면은 건너뛴 것으로 친다(진행이 막히지 않게)
function catchUp(h) {
  if (!h.bag.wk) return;
  if (wmqHas(h, 'pin') && !wmqHas(h, 'walk')) setAll(h, ['hut', 'walk']);
  if (wmqHas(h, 'picked') && !wmqHas(h, 'lesson')) setAll(h, ['tale', 'l1', 'l2', 'l3', 'lesson', 'ask', 'bye']);
}
export function wmqCond(h, c) {
  if (!c) return true;
  return [].concat(c).every((n) => (n[0] === '!' ? !wmqHas(h, n.slice(1)) : wmqHas(h, n)));
}
export const wmqThird = (h) => (h && h.bag && h.bag.wk && h.bag.wk.t) || '';
const holder = (h) => !!(h && h.bag && h.bag.hj && h.bag.hj.jobs && h.bag.hj.jobs[WEAPONMASTER_ID]);

/* ── 조사 자리 ── */
const dist = (h, at) => Math.hypot(h.x - at[0], (h.y - at[1]) / SQ);
export function wmqSpotShown(h, s) {
  if (!wmqOn(h) || !h || !h.bag || h.map !== s.map) return false;
  if (WMQ_MAP_NEED[s.map] && !wmqHas(h, WMQ_MAP_NEED[s.map])) return false;   // 문을 거치지 않고 들어온 맵(이동 도구 등)에서는 아무것도 하지 않는다
  if (s.id === 'elder' && (wmqHas(h, 'picked') || wmqHas(h, 'rescued'))) return false;   // 구해 준 뒤 노인은 안쪽 훈련장에 있다
  if (s.id === 'relic' && !(wmqHas(h, 'picked') && holder(h))) return false;   // 유품 검은 계승한 사람에게만 보인다
  if (s.act.k === 'walk' && s.act.i !== wmqWalkStop(h)) return false;          // 함께 걷는 산길 — 노인이 향하는 쉬는 자리만
  if (s.id === 'hall-rodern' && wmqScene(h) === 'bye') return false;            // 배웅 장면 동안은 장면 그림이 그린다
  if (s.act.k === 'smith' && !holder(h)) return false;                         // 각성 의식 — 웨폰마스터를 계승한 사람만
  return wmqCond(h, s.show);
}
// 판정 세계는 h.wmqRun, 손님 화면은 스냅샷 값(h.wmqv)
export const wmqWalkStop = (h) => (h.wmqRun ? h.wmqRun.ws || 0 : (h.wmqv && h.wmqv.ws) || 0);
export const wmqScene = (h) => { const sc = h.wmqRun ? h.wmqRun.sc : h.wmqv && h.wmqv.sc; return (sc && sc.k) || ''; };
export function wmqSpotNear(h, npcOk) {
  if (!h || !h.bag || h.down > 0 || !wmqOn(h) || !wmqSpotMap(h.map)) return null;
  let best = null, bd = 1e9;
  for (const s of WMQ_SPOTS) {
    if (s.map !== h.map || (s.npc && !npcOk)) continue;
    const d = dist(h, s.at);
    if (d <= s.r && d < bd && wmqSpotShown(h, s)) { best = s; bd = d; }
  }
  return best;
}
export function wmqSpotLine(h, s) {
  if (s.npc) return [s.name, s.btn];
  return [s.name, s.btn];
}

/* ── 결과 — 화면 창이 읽는다(영웅 줄 72 의 R = [자리 차례, 결과, 번호, 덧붙인 수]) ── 1 됨 · 2 틀림 · 3 잠김 · 4 이미 다른 사람 · 5 서버 계정 없음 · 6 이미 함 · 7 장부 오류 */
const run = (h) => h.wmqRun || (h.wmqRun = { R: [-1, 0, 0, 0], gt: 0, sc: null, hand: 0 });
function res(h, s, code, extra = 0) { const r = run(h); r.R = [s ? wmqSpotIndex(s.id) : -1, code, (r.R[2] + 1) % 1000, extra]; r.keep = 3; }
const go = (E, g, h, to, at) => { run(h).gt = 0; run(h).hand = 0; E.goMap(g, h, to, at); };
const WN = { sword: 0, bow: 1, staff: 2 };

/* ── 입력 ── */
export function wmqInput(E, g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !h.bag || h.down > 0 || !req || typeof req !== 'object') return;
  h.wmqt = g.test ? 1 : 0;
  if (!wmqOn(h)) return;
  catchUp(h);
  if (req.op === 'ack') {
    const r = h.wmqRun;
    if (r && r.sc && r.sc.k === 'amb') { r.sc = null; setAll(h, 'rescued'); }
    if (r && r.sc && r.sc.k === 'bye') { r.sc = null; setAll(h, 'bye'); go(E, g, h, WMQ_FOREST, WMQ_FOREST_BACK); }   // 배웅을 다 보면 숲 돌문 앞으로
    return;
  }
  if (req.op !== 'act') return;
  const s = wmqSpotById(req.id);
  if (!s || s.map !== h.map || !wmqSpotShown(h, s) || dist(h, s.at) > s.r * 1.6) return;
  act(E, g, h, s, req.v);
}

function act(E, g, h, s, v) {
  const a = s.act, k = a.k;
  const need = s.need || a.need;   // 조건은 자리에 적는다(s.need) — 12월 12일까지는 a.need 만 봐서 듣지 않았다
  if (need && !wmqCond(h, need)) return void res(h, s, 3);
  if (k === 'elder') { setAll(h, 'met'); return void res(h, s, 1); }
  if (k === 'relic') return void res(h, s, 1);
  if (k === 'door') return void go(E, g, h, a.to, a.back);
  if (k === 'rack') { setAll(h, ['pin', 'rack']); return void res(h, s, 1); }
  if (k === 'device') return void device(h, s, v);
  if (k === 'pass') {
    if (!(wmqHas(h, 't_sword') && wmqHas(h, 't_bow') && wmqHas(h, 't_staff'))) return void res(h, s, 3);
    setAll(h, 'pass_ok');
    return void go(E, g, h, 'wm_passage', [220, 820]);
  }
  if (k === 'panel') return void panel(h, s, v);
  if (k === 'desk') { setAll(h, 'desk'); return void res(h, s, 1); }
  if (k === 'rodern') return void rodern(E, g, h, s, v);
  if (k === 'guard') return void guard(h, s, v);
  if (k === 'pick') return void pick(E, g, h, s, v);
  // ── v7 은둔 노인 장면 ──
  if (k === 'hutelder') { setAll(h, 'hut'); return void res(h, s, 1); }
  if (k === 'look' || k === 'elderdoor') return void res(h, s, 1);
  if (k === 'walk') {
    const r = run(h);
    if (a.i !== (r.ws || 0)) return void res(h, s, 3);
    if (a.i >= 3) { r.ws = 0; setAll(h, 'walk'); } else r.ws = a.i + 1;
    return void res(h, s, 1);
  }
  if (k === 'watch') { setAll(h, [['t_sword', 'sh_sword'], ['t_bow', 'sh_bow'], ['t_staff', 'sh_staff']].filter(([t]) => wmqHas(h, t)).map(([, f]) => f)); return void res(h, s, 1); }
  if (k === 'mark') { setAll(h, 'mark'); return void res(h, s, 1); }
  // ── 12월 13일 전설 무기 각성 시험 ──
  if (k === 'smith') {
    if (!waIsWm(h)) return void res(h, s, 3);
    setAll(h, 'aw_met'); waSyncOwn(h);
    if (typeof v === 'string' && v.startsWith('aw:')) {
      run(h);
      if (!waStart(E, g, h, Math.floor(Number(v.slice(3))))) return void res(h, s, 2);
      run(h).gt = 0; run(h).hand = 0;
      return void res(h, s, 1, 1);
    }
    return void res(h, s, 1);
  }
  if (k === 'fire') {
    if (v === 'retry') { waReset(h); return void res(h, s, 1, 1); }
    if (v === 'leave') { run(h).aw = null; res(h, s, 1, 2); const up = wmqSpotById('aw-exit').act; return void go(E, g, h, up.to, up.back); }
    return void res(h, s, 1);
  }
}
/* 로데른 — 옛이야기(tale) → 대련 세 판(v 'les:h:sword,c:bow') → (계승 뒤) 고른 말 → 배웅. 결과 덧붙인 수: 대련 판 번호 + 1, 다 끝나면 4 */
const lessonPair = (m) => m.map((x) => x.slice(2)).sort().join(',');
function lessonOk(L, m) {
  if (m.length !== 2 || !m.every((x) => /^[hc]:(sword|bow|staff)$/.test(x))) return false;
  if (L.free) return m[0][0] !== m[1][0] && m[0].slice(2) !== m[1].slice(2);   // 손 하나 · 명령 하나 · 서로 다른 무기
  return m[0] === L.ans[0] && m[1] === L.ans[1];
}
function rodern(E, g, h, s, v) {
  if (typeof v === 'string' && v.startsWith('say:')) return void pick(E, g, h, s, v);   // 계승 고르기 창을 닫았다가 로데른에게 말을 걸어 고른 말
  if (!wmqHas(h, 'g3')) return void res(h, s, 1);
  if (v === 'tale') { setAll(h, 'tale'); return void res(h, s, 1); }
  if (typeof v === 'string' && v.startsWith('les:')) {
    if (!wmqHas(h, 'tale')) return void res(h, s, 3);
    const i = WMQ_LESSON.findIndex((q) => !wmqHas(h, q.flag));
    if (i < 0) return void res(h, s, 6);
    const m = v.slice(4).split(',');
    if (!lessonOk(WMQ_LESSON[i], m)) return void res(h, s, 2, i + 1);
    setAll(h, WMQ_LESSON[i].flag);
    if (i === WMQ_LESSON.length - 1) setAll(h, 'lesson');
    return void res(h, s, 1, i === WMQ_LESSON.length - 1 ? 4 : i + 1);
  }
  if (wmqHas(h, 'ask') && !wmqHas(h, 'bye')) return void startBye(E, g, h);   // 배웅을 보다 나간 사람 — 다시 보여 준다
  res(h, s, 1);
}
function startBye(E, g, h) {
  const r = run(h);
  if (r.sc) return;
  r.sc = { k: 'bye', t: 0 };
  E.place(g, h, WMQ_SCENE.byeMe[0], WMQ_SCENE.byeMe[1]);   // 문 앞 계단까지 함께 걸어 나온다
}
function device(h, s, v) {
  const a = s.act;
  if (wmqHas(h, a.flag)) return void res(h, s, 6);
  if (v == null) return void res(h, s, 1);           // 단서만 읽는다
  if (v !== a.ans) return void res(h, s, 2);
  setAll(h, a.flag);
  if (wmqHas(h, 't_sword') && wmqHas(h, 't_bow') && wmqHas(h, 't_staff')) setAll(h, 'pass_ok');
  res(h, s, 1, 1);
}
// 통로 철문 — 검을 든 채 지팡이 → 열린 동안 활. 결과 덧붙인 수: 1 검을 듦 · 2 철문 올라감 · 3 고정됨 · 10 검을 먼저 · 11 철문이 내려와 있다 · 12 다시 내려왔다
function panel(h, s, v) {
  const r = run(h);
  if (wmqHas(h, 'gate_fixed')) return void res(h, s, 6);
  if (v === 'hand') { r.hand = 1; return void res(h, s, 1, 1); }
  if (v === 'staff') {
    if (!r.hand) return void res(h, s, 2, 10);
    r.gt = WMQ_TRIAL.gateUp; return void res(h, s, 1, 2);
  }
  if (v === 'bow') {
    if (!r.hand) return void res(h, s, 2, 10);
    if (r.gt <= 0) return void res(h, s, 2, 11);
    r.gt = 0; setAll(h, ['gate_up', 'gate_fixed']); return void res(h, s, 1, 3);
  }
  res(h, s, 1);
}
// 공동 전투 — 단계마다 알맞은 무기. 결과 덧붙인 수: 단계 번호(0~2) + 1, 다 끝나면 4
function guard(h, s, v) {
  const i = WMQ_FIGHT.findIndex((f) => !wmqHas(h, f.flag));
  if (i < 0) return void res(h, s, 6);
  if (v == null) return void res(h, s, 1, i + 1);
  if (v !== WMQ_FIGHT[i].ans) return void res(h, s, 2, i + 1);
  setAll(h, WMQ_FIGHT[i].flag);
  res(h, s, 1, i === WMQ_FIGHT.length - 1 ? 4 : i + 1);
}

/* ── 계승 — 두 자루를 고른다. 유일 규칙(hiddenUnique.js)을 거쳐 직업을 켜고 한 번만 저장한다 ── */
function pick(E, g, h, s, v) {
  if (!wmqHas(h, 'g3') || !wmqHas(h, 'lesson')) return void res(h, s, 3);
  if (typeof v === 'string' && v.startsWith('say:')) {   // 계승 뒤 로데른에게 하는 말 — 0 · 1 · 2(배웅 대사 한 줄만 바뀐다)
    if (!wmqHas(h, 'picked') || wmqHas(h, 'ask')) return void res(h, s, 6);
    const n = Math.floor(Number(v.slice(4)));
    if (!(n >= 0 && n <= 2)) return void res(h, s, 1);
    setAll(h, ['ask', ...(n === 0 ? ['say_a'] : n === 1 ? ['say_b'] : [])]);
    res(h, s, 1, 2);
    return void startBye(E, g, h);
  }
  if (wmqHas(h, 'picked')) return void res(h, s, 6);
  const ids = typeof v === 'string' ? v.split(',') : [];
  if (ids.length !== 2 || ids[0] === ids[1] || !ids.every((x) => x in WMQ_WID)) return void res(h, s, 1);   // 고르기만 연다
  const r = run(h);
  if (r.ask) return;
  if (!hiddenEnforced(g, h)) return void inherit(h, s, ids);
  if (hiddenTaken(g, h, WEAPONMASTER_ID)) return void res(h, s, 4);
  r.ask = { t: 0, s: s.id, ids };
  hiddenAsk(g, h, WEAPONMASTER_ID);
}
function tickAsk(h, dt) {
  const r = h.wmqRun, a = r && r.ask;
  if (!a) return;
  const s = WMQ_SPOTS[SPOT_I[a.s]], rep = hiddenReply(h, WEAPONMASTER_ID);
  if (rep) { r.ask = null; return void (rep.ok ? inherit(h, s, a.ids) : res(h, s, rep.err === 'taken' ? 4 : rep.err === 'account' ? 5 : 7)); }
  if ((a.t += dt) > 10) { r.ask = null; res(h, s, 7); }
}
function inherit(h, s, ids) {
  const third = Object.keys(WMQ_WID).find((x) => !ids.includes(x));
  unlockWeaponmaster(h, { own: ids.map((x) => WMQ_WID[x]), slots: ids.map((x) => WMQ_WID[x]) });
  wk(h).t = third;                                   // 남은 한 자루 — 훗날 대장장이의 시험 몫
  setAll(h, ['picked', 'relic']);
  res(h, s, 1, 1);
}

/* ── 시간 — 영웅마다(rpg.js 영웅 반복) ── */
export function tickWmq(E, g, h, dt) {
  if (!h || !h.bag) return;
  h.wmqt = g.test ? 1 : 0;
  if (!wmqOn(h)) { h.wmqRun = null; return; }
  if (h.bag.wk && wmqSpotMap(h.map)) catchUp(h);
  // 숲에서 노인과 함께 걷는 동안(오두막 뒤 · 돌문 앞 전)도 중간 값을 둔다
  const walking = h.map === WMQ_FOREST && wmqHas(h, 'hut') && !wmqHas(h, 'walk');
  if (!h.wmqRun) { if (wmqMap(h.map) || walking) run(h); else return; }
  const r = h.wmqRun;
  if (r.gt > 0) r.gt = Math.max(0, r.gt - dt);
  tickAsk(h, dt);
  // 통로 — 철문이 고정되기 전에는 건너편으로 갈 수 없다(밀려 나온다)
  if (h.map === 'wm_passage' && !wmqHas(h, 'gate_fixed') && h.x > 1230) { E.place(g, h, 1200, h.y); E.say(g, h.map, h.x, h.y - 90, '철문이 내려와 있다', '#f0c98a'); }
  // 훈련장에 처음 들어서면 수호자 습격 장면 — 다 읽으면 구해진 것으로 저장
  if (h.map === 'wm_hall' && !wmqHas(h, 'rescued') && !r.sc) r.sc = { k: 'amb', t: 0 };
  if (r.sc) r.sc.t += dt;
  tickWa(E, g, h, dt);                               // 각성 시험장 — 장치 · 시간(시험장을 떠나면 비운다)
  if (!wmqMap(h.map) && !walking && !((r.keep = (r.keep || 0) - dt) > 0)) h.wmqRun = null;
}

/* ── 단계 건너뛰기 — 테스트 서버 「도구」 ── */
export function wmqStage(h, n) {
  const k = Math.max(0, Math.min(WMQ_STAGES.length - 1, Math.floor(Number(n) || 0)));
  h.bag.wk = { f: [0] };
  for (const f of WMQ_STAGES[k].set) setFlag(h, f);
  h.wmqRun = null;
  save(h);
  const S = WMQ_STAGES[k];
  h.map = S.map; h.x = S.at[0]; h.y = S.at[1];
  h.hold = []; h.dest = null; h.dash = 0; h.gateCd = 1.5;
  return S.name;
}

/* ── 스냅샷 영웅 줄 72 ── 0 이면 아무것도 없다 */
const r1 = (v) => Math.round(v * 10) / 10;
export function packWmq(h) {
  const r = h.wmqRun;
  if (!r && !h.wmqt) return 0;
  return [h.wmqt ? 1 : 0, r ? r.R : 0, r ? r1(r.gt) : 0, r && r.sc ? [r.sc.k, r1(r.sc.t)] : 0, r ? r.ws || 0 : 0, packWa(h)];   // 여섯째 — 각성 시험(wmAwaken.js, 없으면 0)
}
export function applyWmq(h, a) {
  if (!a) { h.wmqv = null; h.wmqt = 0; return; }
  const [t, R, gt, sc, ws, aw] = a;
  h.wmqt = t;
  h.wmqv = { R: R || [-1, 0, 0, 0], gt: gt || 0, sc: sc ? { k: sc[0], t: sc[1] } : null, ws: ws || 0, aw: unpackWa(aw) };
}
// 화면 값 — 판정 세계는 h.wmqRun, 손님 화면은 스냅샷 값
export function wmqView(h) {
  if (!h) return null;
  if (h.wmqRun || (h.wmqt && !h.wmqv)) { const o = {}; applyWmq(o, packWmq(h)); return o.wmqv; }
  return h.wmqv || null;
}
export { WMQ_WNAME, lessonPair };
