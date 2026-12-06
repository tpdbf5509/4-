/* ── 히든 직업 Leviathan 007 획득 루트 「가라앉은 항구」 판정(12월 5일, 사용자 기획서 1.0) ─────────────
   수치 · 자리 · 대사는 leviQuestData.js. 판정은 방장 · 전용 서버만 하고, 화면(LeviQuestPanel.jsx)은 같은 함수로 조사 칸을 띄운다.
   와이번 「잠든 날개의 서약」(wyvernQuest.js)과 같은 틀이다.
   진행은 가방 bag.lu = { f: [깃발 비트 24개씩], c: 탈출 체크포인트 0~3 } — 저장된다. 서버 전용 기록이라 화면 저장으로는 바꿀 수 없다(protectLu).
   퍼즐 · 탈출 중간 값은 h.lqRun(저장하지 않는다 — 새로 고치면 미완료 퍼즐은 처음 상태) = { R, w, tr, sc, pz }.
   공개: 12월 6일 실제 게임(LQ_ROUTE.live). false 로 되돌리면 테스트 서버(g.test)에서만 — 판정이 h.lvt 를 세우고 영웅 줄 68 로 화면에 알린다.
   입력 kind "lq": { op: 'act', id, v } · { op: 'skill', s: 'R', x, y } · { op: 'skip' }(장면 건너뛰기 — 결과 상태는 이미 저장됐다).
   E(엔진, rpg.js eqEngine): fx · say · sys · goMap · place */
import { LQ_ROUTE, LQ_FLAGS, LQ_SPOTS, LQ_STAGES, LQ_MAPS, LQ_TRACES, LQ_PORT_NEED, LQ_SLUICE as SL, LQ_MATCH, LQ_CARDS, LQ_PIPE, LQ_PRESS, LQ_LOCK,
  LQ_SCENE, LQ_ESCAPE as ES, LQ_WALK_GATES, LQ_PASSAGE, LQ_MAP_NEED, lqMap, lqSpotMap } from './leviQuestData.js';
import { unlockLeviathan } from './leviathanJob.js';
import { LEVIATHAN_ID } from './leviathanData.js';
import { hiddenEnforced, hiddenTaken, hiddenAsk, hiddenReply } from './hiddenUnique.js';

const SQ = 0.78, CH = 24;
const GOLD = '#a8dbe6', WARN = '#f0c98a', RED = '#ff8a8a';
const FI = Object.fromEntries(LQ_FLAGS.map((n, i) => [n, i]));
const SPOT_I = Object.fromEntries(LQ_SPOTS.map((s, i) => [s.id, i]));
export const lqSpotById = (id) => LQ_SPOTS[SPOT_I[id]] || null;
export const lqSpotIndex = (id) => (id in SPOT_I ? SPOT_I[id] : -1);
const MAP_OF = Object.fromEntries(LQ_MAPS.map((m) => [m.id, m]));

/* ── 공개 — 실제 게임은 LQ_ROUTE.live, 그 전에는 테스트 서버만 ── */
export const lqOn = (h) => !!(LQ_ROUTE.live || (h && h.lvt));

/* ── 저장 값 ─────────────────────────────── */
export function cleanLu(d) {
  if (!d || typeof d !== 'object') return null;
  const n = Math.ceil(LQ_FLAGS.length / CH), f = [];
  for (let i = 0; i < n; i++) f.push(Math.max(0, Math.floor(Number(Array.isArray(d.f) ? d.f[i] : 0) || 0)) & 0xffffff);
  const c = Math.max(0, Math.min(3, Math.floor(Number(d.c) || 0)));
  if (!f.some(Boolean) && !c) return null;
  return { f, c };
}
// 화면 저장 · 계정 만들기로는 진행을 만들 수 없다 — 장부에 이미 있는 기록만 남긴다(ledger.js · room.js, requiemData.js protectRq 와 같은 꼴)
export function protectLu(data, old) {
  if (!data || typeof data !== 'object' || !data.bag || typeof data.bag !== 'object') return data;
  const bag = { ...data.bag }, keep = cleanLu(old && old.bag && old.bag.lu);
  if (keep) bag.lu = keep; else delete bag.lu;
  return { ...data, bag };
}
const lu = (h) => h.bag.lu || (h.bag.lu = { f: [0, 0], c: 0 });
export function lqHas(h, name) {
  const i = FI[name];
  if (i == null || !h || !h.bag || !h.bag.lu) return false;
  return !!(((h.bag.lu.f || [])[Math.floor(i / CH)] || 0) & (1 << (i % CH)));
}
function setFlag(h, name) {
  const i = FI[name];
  if (i == null || lqHas(h, name)) return false;
  const u = lu(h), c = Math.floor(i / CH);
  while (u.f.length <= c) u.f.push(0);
  u.f[c] |= 1 << (i % CH);
  return true;
}
const save = (h) => { h.bag.v = (h.bag.v || 0) + 1; };
function setAll(h, names) {
  let any = false;
  for (const n of [].concat(names || [])) if (n && setFlag(h, n)) any = true;
  if (any) save(h);
  return any;
}
export const lqCp = (h) => (h && h.bag && h.bag.lu ? h.bag.lu.c || 0 : 0);
function setCp(h, c) { if (lqCp(h) === c) return; lu(h).c = c; save(h); }
// 조건 — 깃발 이름 배열('!이름' 은 없어야)
export function lqCond(h, c) {
  if (!c) return true;
  return [].concat(c).every((n) => (n[0] === '!' ? !lqHas(h, n.slice(1)) : lqHas(h, n)));
}
export const lqLock = (a) => a.lock || ['|아직 할 수 있는 일이 없다.'];

/* ── 조사 자리 ───────────────────────────── */
const dist = (h, at) => Math.hypot(h.x - at[0], (h.y - at[1]) / SQ);
export function lqSpotShown(h, s) {
  if (!lqOn(h) || !h || !h.bag || h.map !== s.map) return false;
  if (trOf(h)) return false;                                         // 탈출 중에는 조사하지 않는다
  if (LQ_MAP_NEED[s.map] && !lqHas(h, LQ_MAP_NEED[s.map])) return false;   // 문을 거치지 않고 들어온 맵(이동 도구 등)에서는 아무것도 하지 않는다
  return lqCond(h, s.show);
}
const trOf = (h) => (h.lqRun ? h.lqRun.tr : h.lqv ? h.lqv.tr : null);
export function lqSpotNear(h, npcOk) {
  if (!h || !h.bag || h.down > 0 || !lqOn(h) || !lqSpotMap(h.map)) return null;
  let best = null, bd = 1e9;
  for (const s of LQ_SPOTS) {
    if (s.map !== h.map || (s.npc && !npcOk)) continue;
    const d = dist(h, s.at);
    if (d <= s.r && d < bd && lqSpotShown(h, s)) { best = s; bd = d; }
  }
  return best;
}
export const lqStep = (h, a) => (a.steps ? a.steps.find((st) => !lqHas(h, st.flag)) || null : null);
export function lqSpotLine(h, s) {
  const a = s.act, k = a.k;
  if (s.npc) return [s.name, s.btn];
  if (k === 'gate') return [s.name, lqCond(h, a.need) ? '들어가기' : '살펴보기'];
  if (k === 'rowen') return [s.name, '말 걸기'];
  if (k === 'leviathan') return [s.name, s.btn];
  if (k === 'sluice' || k === 'pipe' || k === 'press' || k === 'lock') return [s.name, '조작하기'];
  if (k === 'cards') return [s.name, '기록 맞추기'];
  if (k === 'chart') return [s.name, '도면 보기'];
  return [s.name, '살펴보기'];
}

/* ── 결과 — 화면 창이 읽는다(영웅 줄 68 의 R) ── 1 됨 · 2 틀림 · 3 잠김 · 4 한 단계 · 6 이미 함 · 9 조작 막힘. R[3] 은 덧붙인 수(틀린 자리 · 막힌 레버) */
const run = (h) => h.lqRun || (h.lqRun = { R: [-1, 0, 0, 0], w: {}, tr: null, sc: null, pz: null });
const KEEP = 3;
function res(h, s, code, extra = 0) { const r = run(h); r.R = [s ? lqSpotIndex(s.id) : -1, code, (r.R[2] + 1) % 1000, extra]; r.keep = KEEP; }
// 그 사람에게만 보이는 말(같은 맵의 다른 사람에게는 그리지 않는다 — rpgArt.js here 의 only)
const mine = (E, g, h, x, y, text, color, life = 1.6) => E.fx(g, h.map, { kind: 'call', x, y, text, color, t: life, life, only: h.pi });
const tell = (E, g, h, text, color) => (color ? mine(E, g, h, h.x, h.y - 100, text, color, 2.4) : E.sys(g, h.pi, text));
const call = (E, g, h, text, life = 1.4, snd = 'eqBeep') => E.fx(g, h.map, { kind: 'call', x: h.x, y: h.y - 130, text, color: GOLD, t: life, life, snd, who: h.pi, only: h.pi });
const go = (E, g, h, to, at) => { endTrial(h); E.goMap(g, h, to, at); };
function wrong(h, s, extra = 0) { const w = run(h).w; w[s.id] = (w[s.id] || 0) + 1; res(h, s, 2, extra); }
const scene = (h, k) => { run(h).sc = { k, t: 0 }; };

/* ── 퍼즐 상태 — 처음 만질 때 만든다 ── */
function pz(h) {
  const r = run(h);
  if (!r.pz) r.pz = { sl: { ...SL.start }, pipe: pipeStart(), pr: { res: LQ_PRESS.res, v: [0, 0, 0], cut: 0 }, lk: { p: [0, 0], hold: -1 } };
  return r.pz;
}
// 배관 — 처음 방향은 뒤섞되 이미 맞춰진 상태로 시작하지 않는다
function pipeStart() {
  for (;;) {
    const rot = LQ_PIPE.tiles.map((k) => (k === 'p' ? 0 : Math.floor(Math.random() * 4)));
    if (!pipeSolved(rot)) return rot;
  }
}
const OPEN = { s: [[3, 1], [0, 2]], e: [[3, 2], [0, 3], [1, 0], [2, 1]], c: [[3], [0], [1], [2]], p: [[]] };   // 0 위 · 1 오른쪽 · 2 아래 · 3 왼쪽(방향마다 뚫린 쪽)
export const pipeOpen = (k, r) => { const o = OPEN[k]; return o[r % o.length]; };
export function pipeSolved(rot) {
  let i = LQ_PIPE.inlet, from = 3;                               // 입구 — (2,1) 칸에 왼쪽에서 들어온다
  for (let n = 0; n < 9; n++) {
    const op = pipeOpen(LQ_PIPE.tiles[i], rot[i]);
    if (!op.includes(from)) return false;
    const out = op.find((d) => d !== from);
    if (out == null) return false;
    if (i === LQ_PIPE.outlet && out === 1) return true;          // 출구 — (3,3) 칸 오른쪽으로 나간다
    const r = Math.floor(i / 3) + (out === 2 ? 1 : out === 0 ? -1 : 0), c = (i % 3) + (out === 1 ? 1 : out === 3 ? -1 : 0);
    if (r < 0 || r > 2 || c < 0 || c > 2) return false;
    i = r * 3 + c; from = (out + 2) % 4;
  }
  return false;
}
// 수위 — 레버 한 번에 한 차례만 옮긴다. 0~100 을 벗어나는 조작은 막는다(3번은 남은 만큼 최대 20 배수)
export function sluicePull(sl, n) {
  const L = SL.levers[n];
  if (!L || L.broken) return 'broken';
  if (L.to === 'out') { if (sl[L.from] <= 0) return 'range'; sl[L.from] = Math.max(0, sl[L.from] - L.q); return 'ok'; }
  if (sl[L.from] < L.q || sl[L.to] + L.q > 100) return 'range';
  sl[L.from] -= L.q; sl[L.to] += L.q;
  return 'ok';
}
export const sluiceOpen = (sl) => sl.B <= SL.open.B && sl.C <= SL.open.C;

/* ── 입력 ───────────────────────────────── */
export function lqInput(E, g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !h.bag || h.down > 0 || !req || typeof req !== 'object') return;
  h.lvt = g.test ? 1 : 0;
  if (!lqOn(h)) return;
  if (req.op === 'skip') { if (h.lqRun && h.lqRun.sc) h.lqRun.sc.t = 99; return; }
  if (req.op === 'skill') return void escapeSkill(E, g, h, req);
  if (req.op !== 'act') return;
  const s = lqSpotById(req.id);
  if (!s || s.map !== h.map || !lqSpotShown(h, s) || dist(h, s.at) > s.r * 1.6) return;
  act(E, g, h, s, req.v);
}

function act(E, g, h, s, v) {
  const a = s.act, k = a.k;
  if (a.need && k !== 'gate' && !lqCond(h, a.need)) return void res(h, s, 3);
  if (k === 'talk') { if (a.set) setAll(h, a.set); traceNote(E, g, h, a.set); return void res(h, s, 1); }
  if (k === 'steps') return void steps(E, g, h, s, v);
  if (k === 'gate') {
    if (!lqCond(h, a.need)) return void res(h, s, 3);
    if (a.set) setAll(h, a.set);
    if (a.first && v !== 1) return void res(h, s, 4);
    return void go(E, g, h, a.to, a.back);
  }
  if (k === 'chart') return void chart(h, s, v);
  if (k === 'rowen') return void rowen(E, g, h, s, v);
  if (k === 'leviathan') return void contract(E, g, h, s, v);
  if (k === 'photo') { if (!lqHas(h, 'x_talk')) return void res(h, s, 3); setAll(h, 'x_photo'); return void res(h, s, 1); }
  if (k === 'match') return void match(E, g, h, s, v);
  if (k === 'sluice') return void sluice(E, g, h, s, v);
  if (k === 'cards') return void cards(E, g, h, s, v);
  if (k === 'window') { if (!lqHas(h, 'c_sight')) { setAll(h, 'c_sight'); if (!lqHas(h, 'r_release')) scene(h, 'sight'); } return void res(h, s, 1); }
  if (k === 'pipe') return void pipe(E, g, h, s, v);
  if (k === 'press') return void press(E, g, h, s, v);
  if (k === 'lock') return void lock(E, g, h, s, v);
}
function steps(E, g, h, s, v) {
  const st = lqStep(h, s.act);
  if (v === 'open') return void res(h, s, 4);
  if (!st) return void res(h, s, 6);
  if (!Number.isInteger(v) || !st.opts[v]) return;
  if (!st.any && v !== st.ans) return void wrong(h, s);
  setAll(h, st.flag);
  if (st.flag === 'o_key') call(E, g, h, '격리실 비상 출입 키', 1.8, 'lvup');
  if (st.flag === 'p_board') call(E, g, h, '비상 출입로가 열렸다', 1.6, 'eqClank');
  res(h, s, 1, v);
}
// 숲 흔적 셋 — 하나 볼 때마다 「흔적 n/3」(다음 할 일은 적지 않는다)
function traceNote(E, g, h, set) {
  if (!LQ_TRACES.includes(set)) return;
  const n = LQ_TRACES.filter((f) => lqHas(h, f)).length;
  call(E, g, h, n < 3 ? `흔적 ${n}/3` : '세 흔적을 모두 살폈다', 1.6, n < 3 ? 'eqBeep' : 'lvup');
}
/* 01 도면 — v 0 정박소 · 1 방파제 · 2 관리소 · 3 서명(서명을 보면 MAP) */
function chart(h, s, v) {
  const f = ['m_dock', 'm_wall', 'm_office', 'm_sign'][v];
  if (!f) return;
  setAll(h, f);
  res(h, s, 1, v);
}
/* 02 로웬 — 지도를 보기 전에는 평소 말만. v 0~2 첫 대화 고르기 · 9 추가 질문 · 10~12 후일담 */
function rowen(E, g, h, s, v) {
  if (!lqHas(h, 'm_sign')) return void res(h, s, 1);
  if (!lqHas(h, 'w_talk')) { if (![0, 1, 2].includes(v)) return void res(h, s, 4); setAll(h, 'w_talk'); return void res(h, s, 1, v); }   // 무엇을 골라도 쇠사슬 위치를 알려 준다(B 만 골라도 공통 마무리)
  if (lqHas(h, 'a_unlock') && !lqHas(h, 'x_talk')) { if (![10, 11, 12].includes(v)) return void res(h, s, 4); setAll(h, 'x_talk'); return void res(h, s, 1, v); }
  if (v === 9) { setAll(h, 'w_hint'); return void res(h, s, 1, 9); }
  res(h, s, 6);
}
/* 03 덩굴 덮인 벽 — 흔적 셋을 보고 지도와 맞춘 뒤(v = [시설마다 조사물 차례]) 덩굴을 걷는다(v 'clear') */
function match(E, g, h, s, v) {
  if (!LQ_TRACES.every((f) => lqHas(h, f))) return void res(h, s, 3);
  if (!lqHas(h, 't_match')) {
    if (!Array.isArray(v) || v.length !== 3) return;
    if (!v.every((x, i) => x === LQ_MATCH.ans[i])) return void wrong(h, s);
    setAll(h, 't_match'); call(E, g, h, '세 흔적이 지도와 겹친다', 1.8);
    return void res(h, s, 1);
  }
  if (lqHas(h, 't_open')) return void res(h, s, 6);
  if (v !== 'clear') return void res(h, s, 4);
  setAll(h, 't_open'); call(E, g, h, '돌문 틈이 드러났다', 1.8, 'eqClank');
  res(h, s, 1);
}
/* 04 수위 퍼즐 — v 0~3 레버(1 · 2 · 3 · 6번) · 'reset' 초기화 밸브 */
function sluice(E, g, h, s, v) {
  if (lqHas(h, 's_done')) return void res(h, s, 6);
  const P = pz(h);
  if (v === 'open') return void res(h, s, 4);
  if (v === 'reset') { P.sl = { ...SL.start }; return void res(h, s, 1, 'reset'); }
  if (!Number.isInteger(v)) return;
  const out = sluicePull(P.sl, v);
  if (out !== 'ok') return void res(h, s, 9, v);
  if (sluiceOpen(P.sl)) {
    setAll(h, ['s_done', 'fin_seen']); scene(h, 'drain');
    call(E, g, h, '중앙 통로의 물이 빠진다', 2, 'eqClank');
  }
  res(h, s, 1, v);
}
/* 06 사건 재구성 — v = 카드 여섯 장 차례. 틀리면 처음 어긋난 자리(1부터)를 알려 준다 */
function cards(E, g, h, s, v) {
  if (lqHas(h, 'o_done')) return void res(h, s, 6);
  if (!LQ_CARDS.every((c) => lqHas(h, c.need))) return void res(h, s, 3);
  if (!Array.isArray(v) || v.length !== LQ_CARDS.length || new Set(v).size !== LQ_CARDS.length) return;
  const bad = v.findIndex((c, i) => c !== i);
  if (bad >= 0) return void wrong(h, s, bad + 1);
  setAll(h, 'o_done'); call(E, g, h, '기록실 색인이 켜졌다', 2, 'lvup');
  res(h, s, 1);
}
/* 08-A 순환 펌프 — v 칸 차례(돌린다) */
function pipe(E, g, h, s, v) {
  if (!lqHas(h, 'c_sight')) return void res(h, s, 3);
  if (lqHas(h, 'r_pump')) return void res(h, s, 6);
  const P = pz(h);
  if (v === 'open') return void res(h, s, 4);
  if (!Number.isInteger(v) || v < 0 || v > 8 || LQ_PIPE.tiles[v] === 'p') return;
  P.pipe[v] = (P.pipe[v] + 1) % 4;
  if (pipeSolved(P.pipe)) { setAll(h, 'r_pump'); call(E, g, h, '비상 순환 모드', 1.8, 'eqClank'); }
  res(h, s, 1, v);
}
/* 08-B 압력 조절기 — v 0~2 누출 밸브 · 3 최종 차단 · 4 보조 배출 손잡이(틀린 손잡이) · 5 안전 충전 패널(처음으로) */
function press(E, g, h, s, v) {
  if (!lqHas(h, 'r_pump')) return void res(h, s, 3);
  if (lqHas(h, 'r_press')) return void res(h, s, 6);
  const P = pz(h).pr;
  if (v === 'open') return void res(h, s, 4);
  if (v === 5) { P.res = LQ_PRESS.res; P.v = [0, 0, 0]; P.cut = 0; return void res(h, s, 1, 5); }
  const cost = v >= 0 && v <= 2 ? (P.v[v] ? 0 : LQ_PRESS.valves[v]) : v === 3 ? LQ_PRESS.cut : v === 4 ? LQ_PRESS.wrong : -1;
  if (cost < 0) return;
  if (v <= 2 && P.v[v]) return void res(h, s, 6, v);
  if (v === 3 && !P.v.every(Boolean)) return void res(h, s, 9, 3);   // 세 밸브를 먼저 닫아야 차단된다
  if (P.res < cost) return void res(h, s, 9, 10 + v);               // 자원이 모자라다 — 안전 충전 패널에서 처음으로
  P.res -= cost;
  if (v <= 2) P.v[v] = 1;
  if (v === 4) return void wrong(h, s, 4);
  if (v === 3) { P.cut = 1; setAll(h, 'r_press'); call(E, g, h, '추출 차단', 1.8, 'eqClank'); }
  res(h, s, 1, v);
}
/* 08-C 중앙 고정 장치 — v 0 · 1 보호핀 · 2 레버를 잡는다 · 3 놓는다. 1.5초 버티면 tick 이 해제한다 */
function lock(E, g, h, s, v) {
  if (!lqHas(h, 'r_pump') || !lqHas(h, 'r_press')) return void res(h, s, 3);
  if (lqHas(h, 'r_release')) return void res(h, s, 6);
  const L = pz(h).lk;
  if (v === 'open') return void res(h, s, 4);
  if (v === 0 || v === 1) { L.p[v] = 1; return void res(h, s, 1, v); }
  if (v === 2) { if (!L.p[0] || !L.p[1]) return void res(h, s, 9, 2); L.hold = 0; return; }
  if (v === 3) { if (L.hold >= 0 && L.hold < LQ_LOCK.hold) L.hold = -1; }
}
function tickLock(E, g, h, dt) {
  const L = h.lqRun && h.lqRun.pz && h.lqRun.pz.lk;
  if (!L || L.hold < 0) return;
  const s = lqSpotById('ct-lock');
  if (h.map !== s.map || dist(h, s.at) > s.r * 1.6) { L.hold = -1; return; }
  if ((L.hold += dt) < LQ_LOCK.hold) return;
  L.hold = -1;
  setAll(h, 'r_release');                                         // 결과를 먼저 저장하고 장면 · 탈출로를 연다(기획서 2.8-C)
  scene(h, 'release');
  res(h, s, 1, 2);
  tell(E, g, h, '구속 링이 풀렸다. 남쪽 비상등이 켜진다.', GOLD);
}

/* ── 붕괴 탈출(기획서 2.9) — 시험 체력과 자리만 본다(레벨 · 장비 · 직업 무관). 표적 · 위험은 몹 목록에 넣지 않는다 ── */
export const inEscape = (h) => !!(h && h.lqRun && h.lqRun.tr);
function endTrial(h) { if (h.lqRun) h.lqRun.tr = null; }
const inRect = (x, y, r) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
function startEscape(E, g, h) {
  const cp = lqCp(h);
  run(h).tr = { id: 'esc', t: 0, hp: ES.hp, inv: 0, cp, deb: [], dt: 0.6, sk: { ph: 0, t: 0, lane: 0 }, pr: ES.press, rt: -1, back: 0 };
  if (cp > 0) E.place(g, h, ES.cps[cp][0], ES.cps[cp][1]);
  tell(E, g, h, cp > 0 ? '마지막 체크포인트에서 다시 시작한다.' : '경보가 울린다. 시험 체력 3칸 — 레벨 · 장비 · 직업은 영향을 주지 않는다.', WARN);
  if (cp === 3) gateNote(E, g, h);
}
// 마지막 수문 — 조사 문구(기획서 3.3)와 임시 R 표시. 의미를 해설하지 않는다(3.6)
function gateNote(E, g, h) { mine(E, g, h, ES.gate[0], ES.gate[1] - 200, '휘어진 수문이 바닥에 끼어 있다. 아래쪽에 빈틈이 보인다.', GOLD); call(E, g, h, 'R · 고래의 도약', 2.5, 'eqBeep'); }
function hurt(E, g, h, tr, why) {
  if (tr.inv > 0) return;
  tr.hp -= 1; tr.inv = ES.inv;
  mine(E, g, h, h.x, h.y - 90, `${why} 시험 체력 ${Math.max(0, tr.hp)}/${ES.hp}`, RED);
  if (tr.hp > 0) return;
  tr.hp = ES.hp; tr.deb = []; tr.sk = { ph: 0, t: 0, lane: 0 };
  E.place(g, h, ES.cps[tr.cp][0], ES.cps[tr.cp][1]);
  tell(E, g, h, '체크포인트로 돌아왔다. 시험 체력을 다시 채웠다. 잃은 것은 없다.', RED);
}
export const raftUp = (t, i) => ((t - i * ES.gap) % ES.cycle + ES.cycle) % ES.cycle < ES.up;
function tickEscape(E, g, h, dt) {
  const tr = h.lqRun.tr;
  if (h.map !== 'levi_escape' || h.down > 0) return void endTrial(h);
  tr.t += dt; tr.inv = Math.max(0, tr.inv - dt);
  // 체크포인트 — 다음 구간 네모에 닿으면 넘어가고 저장한다(접속이 끊겨도 남는다)
  const nx = ES.reach[tr.cp + 1];
  if (nx && inRect(h.x, h.y, nx)) { tr.cp += 1; setCp(h, tr.cp); tr.deb = []; tr.sk = { ph: 0, t: 0, lane: 0 }; call(E, g, h, '체크포인트', 1.2); if (tr.cp === 1) tell(E, g, h, '물살이 향하는 방향을 확인.', WARN); if (tr.cp === 3) gateNote(E, g, h); }
  // 물 구간 — 고래 수역(구간 2)과 출구(구간 3) 모두. 출구에서 왼쪽으로 되돌아가도 발판이 가라앉은 물 위를 걸을 수 없다(12월 5일 사용자 영상)
  if (tr.cp >= 2 && inRect(h.x, h.y, ES.water) && !ES.rafts.some((p, i) => raftUp(tr.t, i) && dist(h, p) <= ES.raftR)) {
    E.place(g, h, ES.cps[tr.cp][0], ES.cps[tr.cp][1]); mine(E, g, h, h.x, h.y - 90, '물에 빠졌다 — 안전지대로 돌아왔다', WARN);
  }
  if (tr.cp === 0) {
    for (const c of ES.currents) if (inRect(h.x, h.y, c.r)) { h.x = Math.max(c.r[0] - 30, h.x + c.v[0] * dt); }
    if ((tr.dt -= dt) <= 0) {
      tr.dt = ES.debris.every;
      const a = ES.debris.ahead, x = h.x + a[0] + Math.random() * (a[1] - a[0]), y = 300 + Math.random() * 180;
      tr.deb.push({ x: Math.round(Math.min(2280, x)), y: Math.round(y), t: 0 }, { x: Math.round(h.x + (Math.random() - 0.5) * 60), y: Math.round(h.y), t: -0.35 });
    }
    for (const d of tr.deb) {
      const t0 = d.t; d.t += dt;
      if (t0 < ES.debris.warn && d.t >= ES.debris.warn) {
        E.fx(g, h.map, { kind: 'sk_eq_wave', x: d.x, y: d.y, r: ES.debris.r, t: 0.35, life: 0.35, snd: 'eqClank', only: h.pi });
        if (dist(h, [d.x, d.y]) <= ES.debris.r) hurt(E, g, h, tr, '낙석에 맞았다.');
      }
    }
    tr.deb = tr.deb.filter((d) => d.t < ES.debris.warn + 0.3);
  } else if (tr.cp === 1) {
    const S = ES.shark, k = tr.sk;
    k.t += dt;
    if (k.ph === 0 && k.t >= S.rest) { k.ph = 1; k.t = 0; k.lane = Math.round(Math.max(S.y[0] + 20, Math.min(S.y[1] - 20, h.y))); }
    else if (k.ph === 1 && k.t >= S.warn) {
      const cover = ES.pillars.some(([px, py]) => px > h.x && Math.abs(py - h.y) < S.cover);
      if (Math.abs(h.y - k.lane) <= S.lane && !cover) hurt(E, g, h, tr, '상어가 스쳐 갔다.');
      k.ph = 0; k.t = 0;
    }
  } else if (tr.cp === 3) {
    if (tr.rt >= 0) {
      const t0 = tr.rt; tr.rt += dt;
      if (tr.hit && t0 < ES.hit && tr.rt >= ES.hit) {               // 0.65초 — 고래가 솟아 수문을 든다
        setAll(h, 'e_gate'); run(h).lift = 0;
        E.fx(g, h.map, { kind: 'call', x: ES.gate[0], y: ES.gate[1] - 220, text: '수문이 들린다', color: GOLD, t: 2, life: 2, snd: 'lvup', who: h.pi, only: h.pi });
        endTrial(h);
        return;
      }
      if (!tr.hit && tr.rt >= ES.back) { tr.rt = -1; tr.pr = ES.press; }   // 빗나감 — 2초 뒤 임시 수압 회복 · 다시 쓸 수 있다
    }
  }
}
// 임시 R(고래의 도약) — 출구 구간에서만. 다른 사람 · 몹에게 피해를 주지 않는다
function escapeSkill(E, g, h, req) {
  const tr = h.lqRun && h.lqRun.tr;
  if (!tr || req.s !== 'R' || tr.cp !== 3 || tr.rt >= 0 || tr.pr < ES.cost) return;
  const x = Number(req.x), y = Number(req.y);
  const aim = Number.isFinite(x) && Number.isFinite(y) ? [x, y] : [h.x, h.y];   // 포인터가 없으면(터치) 선 자리
  tr.pr -= ES.cost; tr.rt = 0;
  tr.hit = Math.hypot(aim[0] - ES.mark[0], (aim[1] - ES.mark[1]) / SQ) <= ES.markR ? 1 : 0;
  tr.aim = [Math.round(aim[0]), Math.round(aim[1])];
  E.fx(g, h.map, { kind: 'call', x: aim[0], y: aim[1] - 60, text: tr.hit ? '' : '빗나갔다', color: WARN, t: 0.8, life: 0.8, snd: 'eqBeep', who: h.pi, only: h.pi });
}

/* ── 승낙 — 방파제 바다의 레비아탄(12월 5일 사용자, 네크로맨서 계승 틀). v 'yes' 면 유일 규칙(hiddenUnique.js)을 거쳐 직업을 켜고 한 번만 저장한다(a_unlock)
   결과 1 = 계승(화면이 컷신을 튼다) · 4 = 이미 다른 사람이 가짐 · 5 = 서버 계정 없음 · 7 = 장부 오류(12월 6일 사용자 「실제 게임에 적용하자」) ── */
function contract(E, g, h, s, v) {
  if (!lqHas(h, 'e_gate')) return void res(h, s, 3);
  if (lqHas(h, 'a_unlock')) return void res(h, s, 6);
  if (v === 'no') return void res(h, s, 1, 'no');
  if (v !== 'yes') return void res(h, s, 1);                         // 대답 고르기 — 기록 없음
  if (run(h).ask) return;
  if (!hiddenEnforced(g, h)) return void inherit(h, s);
  if (hiddenTaken(g, h, LEVIATHAN_ID)) return void res(h, s, 4);
  run(h).ask = { t: 0, s: s.id };
  hiddenAsk(g, h, LEVIATHAN_ID);
}
function tickAsk(h, dt) {
  const r = h.lqRun, a = r && r.ask;
  if (!a) return;
  const s = LQ_SPOTS[SPOT_I[a.s]], rep = hiddenReply(h, LEVIATHAN_ID);
  if (rep) { r.ask = null; return void (rep.ok ? inherit(h, s) : res(h, s, rep.err === 'taken' ? 4 : rep.err === 'account' ? 5 : 7)); }
  if ((a.t += dt) > 10) { r.ask = null; res(h, s, 7); }
}
function inherit(h, s) {
  setAll(h, 'a_unlock');
  unlockLeviathan(h);
  // 「LEVIATHAN 007」 알림 · 소리는 화면의 계승 컷신(cutsceneData lv-contract)이 보여 준다
  res(h, s, 1, 'yes');
}

/* ── 사람마다 밟는 문 · 물 찬 통로 ── */
function tickWalkGates(E, g, h) {
  // 물이 빠지기 전 중앙 통로 — 들어가면 물살에 밀려 나온다(그 사람 진행에 맞춘 막힘)
  if (h.map === 'levi_sluice' && !lqHas(h, 's_done') && inRect(h.x, h.y, [LQ_PASSAGE[0], LQ_PASSAGE[1], LQ_PASSAGE[2], LQ_PASSAGE[3] - 10])) {
    E.place(g, h, 1210, 920); mine(E, g, h, h.x, h.y - 90, '물이 가득 차 들어갈 수 없다', WARN);
  }
  if ((h.gateCd || 0) > 0) return;
  for (const q of LQ_WALK_GATES) {
    if (q.map !== h.map || dist(h, q.at) > q.r || !lqCond(h, q.need)) continue;
    if (q.lift && h.lqRun && h.lqRun.lift != null && h.lqRun.lift < LQ_SCENE.lift) return;   // 수문이 다 들리기 전
    return void go(E, g, h, q.to, q.back);
  }
}

/* ── 시간 — 영웅마다(rpg.js 영웅 반복) ── */
export function tickLq(E, g, h, dt) {
  if (!h || !h.bag) return;
  h.lvt = g.test ? 1 : 0;
  if (!lqOn(h)) { h.lqRun = null; return; }
  if (!h.lqRun) { if (lqMap(h.map)) run(h); else return; }
  const r = h.lqRun;
  if (h.map === 'levi_escape' && lqHas(h, 'r_release') && !lqHas(h, 'e_gate') && !r.tr) startEscape(E, g, h);
  if (r.tr) tickEscape(E, g, h, dt);
  tickAsk(h, dt);
  if (r.lift != null) r.lift += dt;
  tickLock(E, g, h, dt);
  tickWalkGates(E, g, h);
  if (r.sc) { r.sc.t += dt; const L = r.sc.k === 'sight' ? LQ_SCENE.sight : r.sc.k === 'release' ? LQ_SCENE.release : r.sc.k === 'drain' ? 2.4 : 1e9; if (r.sc.t >= L) r.sc = null; }
  if (!lqMap(h.map) && !r.tr && !((r.keep = (r.keep || 0) - dt) > 0)) h.lqRun = null;   // 일반 맵으로 나가면 임시 수압 · 퍼즐 중간 값을 거둔다
}

/* ── 단계 건너뛰기 — 테스트 서버 「도구」 ── */
export function lqStage(h, n) {
  const k = Math.max(0, Math.min(LQ_STAGES.length - 1, Math.floor(Number(n) || 0)));
  h.bag.lu = { f: [0, 0], c: 0 };
  for (let i = 0; i <= k; i++) for (const f of LQ_STAGES[i].set) setFlag(h, f);
  if (LQ_STAGES[k].cp) h.bag.lu.c = LQ_STAGES[k].cp;
  h.lqRun = null;
  save(h);
  const S = LQ_STAGES[k];
  h.map = S.map; h.x = S.at[0]; h.y = S.at[1];
  h.hold = []; h.dest = null; h.dash = 0; h.gateCd = 1.5;
  return S.name;
}

/* ── 스냅샷 영웅 줄 68 ── 0 이면 아무것도 없다 */
const r1 = (v) => Math.round(v * 10) / 10;
function packTr(t) {
  if (!t) return 0;
  return [t.hp, r1(t.inv), t.cp, r1(t.t), t.deb.map((d) => [d.x, d.y, r1(d.t)]), [t.sk.ph, r1(t.sk.t), t.sk.lane], t.pr, r1(t.rt), t.hit ? 1 : 0, t.aim || 0];
}
function unpackTr(a) {
  if (!Array.isArray(a)) return null;
  return { id: 'esc', hp: a[0], inv: a[1], cp: a[2], t: a[3], deb: (a[4] || []).map(([x, y, t]) => ({ x, y, t })), sk: { ph: a[5][0], t: a[5][1], lane: a[5][2] }, pr: a[6], rt: a[7], hit: a[8], aim: a[9] || null };
}
function packPz(p) {
  if (!p) return 0;
  return [[p.sl.A, p.sl.B, p.sl.C], p.pipe, [p.pr.res, ...p.pr.v, p.pr.cut], [...p.lk.p, r1(p.lk.hold)]];
}
function unpackPz(a) {
  if (!Array.isArray(a)) return null;
  return { sl: { A: a[0][0], B: a[0][1], C: a[0][2] }, pipe: a[1], pr: { res: a[2][0], v: a[2].slice(1, 4), cut: a[2][4] }, lk: { p: a[3].slice(0, 2), hold: a[3][2] } };
}
export function packLq(h) {
  const r = h.lqRun;
  if (!r && !h.lvt) return 0;
  return [h.lvt ? 1 : 0, r ? r.R : 0, packTr(r && r.tr), r ? Object.entries(r.w) : 0, r && r.sc ? [r.sc.k, r1(r.sc.t)] : 0, packPz(r && r.pz), r && r.lift != null ? r1(r.lift) : -1];
}
export function applyLq(h, a) {
  if (!a) { h.lqv = null; h.lvt = 0; return; }
  const [lvt, R, tr, w, sc, p, lift] = a;
  h.lvt = lvt;
  h.lqv = { R: R || [-1, 0, 0, 0], tr: unpackTr(tr), w: w ? Object.fromEntries(w) : {}, sc: sc ? { k: sc[0], t: sc[1] } : null, pz: unpackPz(p), lift: lift >= 0 ? lift : null };
}
// 화면 값 — 판정 세계는 h.lqRun, 손님 화면은 스냅샷 값
export function lqView(h) {
  if (!h) return null;
  if (h.lqRun || (h.lvt && !h.lqv)) { const o = {}; applyLq(o, packLq(h)); return o.lqv; }
  return h.lqv || null;
}
export const lqWrong = (h, id) => { const v = lqView(h); return (v && v.w[id]) || 0; };
export const lqTopOf = (map) => (MAP_OF[map] ? MAP_OF[map].top : 0);
export { LQ_PORT_NEED };
