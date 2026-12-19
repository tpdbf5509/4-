/* ── Weapon Master 008 전설 무기 각성 시험 판정(12월 13일, B안 — 조작 퍼즐 판) ─────────────
   수치 · 자리 · 대사는 wmAwakenData.js. 판정은 방장 · 전용 서버만 하고, 화면은 획득 루트 줄(영웅 줄 72) 여섯째 값으로 그린다.
   흐름: 에르덴 대장장이 곁 화로 자리(wmQuest.js 'smith') → 가방의 전설 무기 한 자루 고르기 → 시험장 wm_forge 로 내려감
        → 시험장 안에서는 슬롯 키(아무 칸) = 가져온 무기의 원래 기술 모양 판정 동작, 평타 = 평타 판정 동작. 피해 없음 · 레벨 상관없음(부록 C 1)
        → 장치를 다 풀면 가방의 그 무기가 각성(w.aw = 1)하고 웨폰마스터 무기 목록에 aw_<원본 id> 가 들어온다.
   중간 값 h.wmqRun.aw 는 저장하지 않는다(나가거나 다시 접속하면 처음부터). 실패하면 장치만 처음으로(무기는 그대로).
   shortcut: 연출은 코드 도형(wmAwakenArt.js) — pixelfx 시트는 사용자 확인 뒤 */
import { WA_SP, WA_TRIALS, WA_TRIAL, WA_MAP, WA_COLOR, waSpOk, waId, waName } from './wmAwakenData.js';
import { WEAPONMASTER_ID } from './weaponmasterData.js';
import { SPECIALS } from './shopData.js';

const SPECIAL_BY_ID = Object.fromEntries(SPECIALS.map((sp) => [sp.id, sp]));

const SQ = 0.78;
const d2 = (ax, ay, bx, by) => Math.hypot(bx - ax, (by - ay) / SQ);
const r1 = (v) => Math.round(v * 10) / 10;
const ri = Math.round;

/* ── 누가 · 어떤 무기로 ── */
const wmJob = (h) => h && h.bag && h.bag.hj && h.bag.hj.jobs && h.bag.hj.jobs[WEAPONMASTER_ID];
export const waIsWm = (h) => !!(wmJob(h) && h.bag.hj.active === WEAPONMASTER_ID);
// 각성할 수 있는 가방 무기 — 상점 전설 13종 · 아직 각성 전 · 장착 레벨이 된다
export function waCandidates(h) {
  if (!h || !h.bag || !Array.isArray(h.bag.w)) return [];
  return h.bag.w.filter((w) => w && waSpOk(w.sp) && !w.aw && (h.lv || 1) >= (SPECIAL_BY_ID[w.sp]?.lv || 1));
}
// 각성품이 가방에 있으면 웨폰마스터 무기 목록에도 넣는다(직업을 다시 켜거나 옛 기록이어도 맞춘다)
export function waSyncOwn(h) {
  const J = wmJob(h);
  if (!J || !Array.isArray(J.own) || !Array.isArray(h.bag.w)) return false;
  let any = false;
  for (const w of h.bag.w) if (w && w.aw && waSpOk(w.sp) && !J.own.includes(waId(w.sp))) { J.own.push(waId(w.sp)); any = true; }
  if (any) h.bag.v = (h.bag.v || 0) + 1;
  return any;
}

/* ── 시작 · 끝 ── */
export function waStart(E, g, h, u) {
  const w = waCandidates(h).find((x) => x.u === u);
  if (!w || !waIsWm(h)) return false;
  h.wmqRun.aw = { sp: w.sp, u: w.u, t: 0, ok: 0, cd: 0, fl: [], ...init(w.sp) };
  E.goMap(g, h, WA_MAP.id, WA_MAP.spawn);
  return true;
}
export function waReset(h) {
  const a = h.wmqRun && h.wmqRun.aw;
  if (!a || a.ok) return false;
  Object.assign(a, { t: 0, cd: 0, fl: [] }, init(a.sp));
  return true;
}
export const waRun = (h) => (h && h.wmqRun && h.wmqRun.aw) || null;
// 시험 중 — 평타 · 슬롯 키를 시험 동작으로 돌린다(rpg.js)
export const waBusy = (h) => !!(h && h.map === WA_MAP.id && waRun(h) && !waRun(h).ok);

function finish(E, g, h, a) {
  a.ok = 1;
  const w = h.bag.w.find((x) => x && x.u === a.u && x.sp === a.sp);
  if (!w) return;
  w.aw = 1;
  waSyncOwn(h);
  h.bag.v = (h.bag.v || 0) + 1;
  const old = SPECIAL_BY_ID[a.sp]?.name || a.sp;
  E.fx(g, h.map, { kind: 'call', x: h.x, y: h.y - 120, text: `${old} → ${waName(a.sp)}`, color: '#f3d27f', who: h.pi, t: 3, life: 3 });
  E.fx(g, h.map, { kind: 'ring', x: 1000, y: 330, r: 260, color: '#f3c27a', t: 1.2, life: 1.2 });
  E.sys(g, h.pi, `${old}이(가) 각성했다 — ${waName(a.sp)}. 무기 선택 탭에서 슬롯에 넣을 수 있다.`);
}

/* ── 무기별 처음 상태 ── */
function init(sp) {
  const T = WA_TRIALS[sp];
  switch (sp) {
    case 'frost': return { sl: T.rails.map(() => ({ x: T.x0, v: 1, lock: 0 })), ice: null };
    case 'flame': return { gap: T.gaps.map(() => 0), emb: 0, lit: 0 };
    case 'star': return { n: 0, hit: 0 };
    case 'shadow': return { mode: 0, step: 0, done: T.devs.map(() => 0) };
    case 'holy': return { st: 0, win: 0, clock: 0, doors: [0, 0], raise: 0 };
    case 'lava_bow': return { win: 0, beam: null };
    case 'shadow_bow': return { air: 0, bells: T.bells.map(() => 0) };
    case 'star_bow': return { ch: null, lit: T.sets.map(() => 0) };
    case 'gold_bow': return { stage: 0, win: 0, hitA: 0 };
    case 'flame_staff': return { heat: T.braziers.map(() => 0), litAt: T.braziers.map(() => 0), clock: 0, gusts: 0 };
    case 'thunder_staff': return { ch: T.poles.map(() => 0), lit: T.poles.map(() => 0), cur: 0, fade: 0, ends: [0, 0] };
    case 'galaxy_staff': return { by: T.ball.y0, dir: 1, bind: 0, rift: null };
    case 'holy_staff': return { sh: 0, alt: [0, 0, 0] };
    default: return {};
  }
}

/* ── 겨누기 · 선 판정 ── */
// 포인터 — 기술은 입력에 실린 h.inputPt, 평타는 누를 때 남긴 h.fpt(rpgInput.js)
const ptOf = (h) => h.inputPt || h.fpt || null;
function aim(h) {
  let dx = 1, dy = 0;
  const pt = ptOf(h);
  if (pt) { dx = pt[0] - h.x; dy = (pt[1] - h.y) / SQ; }
  else if (h.look) { dx = h.look[0] || 0; dy = h.look[1] || 0; }
  const d = Math.hypot(dx, dy) || 1;
  return [dx / d, dy / d];
}
// 포인터 자리(멀면 reach 까지 당긴다)
function spot(h, reach) {
  if (!ptOf(h)) { const [ax, ay] = aim(h); return [h.x + ax * reach, h.y + ay * reach * SQ]; }
  const [px, py] = ptOf(h), d = d2(h.x, h.y, px, py);
  if (d <= reach) return [px, py];
  const k = reach / d;
  return [h.x + (px - h.x) * k, h.y + (py - h.y) * k];
}
// 점 p 가 (x, y)에서 (ax, ay)로 len 만큼 뻗은 띠(반폭 hw) 안에 있나 — 앞쪽 거리(along)를 돌려준다(없으면 -1)
function onLine(x, y, ax, ay, len, hw, p) {
  const dx = p[0] - x, dy = (p[1] - y) / SQ, along = dx * ax + dy * ay;
  if (along < -10 || along > len) return -1;
  return Math.abs(dx * ay - dy * ax) <= hw ? Math.max(0, along) : -1;
}
const endOf = (x, y, ax, ay, len) => [x + ax * len, y + ay * len * SQ];
// 그림 — 짧게 남는 선 · 원 · 부채꼴(화면이 그린다). k: 0 선 · 1 원 · 2 부채꼴 · 3 큰 원(마무리)
function flash(a, k, x, y, p, q) { a.fl.push({ k, x, y, p, q, t: WA_TRIAL.flash }); if (a.fl.length > 12) a.fl.shift(); }
const lineFx = (a, x, y, ax, ay, len) => { const e = endOf(x, y, ax, ay, len); flash(a, 0, x, y, e[0], e[1]); };
const say = (E, g, h, text, color = WA_COLOR.warn) => E.say(g, h.map, h.x, h.y - 96, text, color);

/* ── 시간 ── */
export function tickWa(E, g, h, dt) {
  const a = waRun(h);
  if (!a) return;
  if (h.map !== WA_MAP.id) { h.wmqRun.aw = null; return; }
  a.t += dt; a.cd = Math.max(0, a.cd - dt);
  a.fl = a.fl.filter((f) => (f.t -= dt) > 0);
  if (a.ok) return;
  const T = WA_TRIALS[a.sp];
  switch (a.sp) {
    case 'frost': {
      a.sl.forEach((s, i) => {
        if (s.lock) return;
        const R = T.rails[i], inIce = a.ice && d2(a.ice.x, a.ice.y, s.x, R.y) <= T.ice.r;
        if (inIce) {                                    // 빙판 — 가운데까지 미끄러져 선다(12월 19일, 가운데를 지났으면 그 자리에)
          const left = a.ice.x - s.x;
          if (left <= 2) { if (left > 0) s.x = a.ice.x; s.v = 0; }
          else { s.v = Math.max(T.ice.slow, Math.min(1, left / (R.v * T.ice.stop))); s.x += Math.min(left, R.v * s.v * dt); }
        } else {
          s.v = Math.min(1, s.v + dt / T.ice.stop);
          s.x += R.v * s.v * dt;
          if (s.x > T.x1) s.x = T.x0;
          s.miss = 0;
        }
        if (inIce && s.v <= 0) {
          if (Math.abs(s.x - R.mark) <= T.tol) { s.lock = 1; say(E, g, h, '쇠추가 칸 위에 섰다', WA_COLOR.ok); }
          else if (!s.miss) { s.miss = 1; say(E, g, h, '쇠추가 칸을 벗어나 섰다 — 빙판을 칸 위에 깔아 보자'); }
        }
      });
      if (a.ice && (a.ice.t -= dt) <= 0) a.ice = null;
      if (a.sl.every((s) => s.lock)) finish(E, g, h, a);
      break;
    }
    case 'shadow':
      if (a.mode > 0 && (a.mode -= dt) <= 0) { a.mode = 0; if (!a.done.every(Boolean)) { a.done = a.done.map(() => 0); say(E, g, h, '연격이 끊겼다 — 장치가 처음으로 돌아갔다'); } }
      break;
    case 'holy': {
      a.st = Math.max(0, a.st - dt); a.win = Math.max(0, a.win - dt);
      a.clock += dt;
      a.raise = a.clock >= T.every - T.tell ? 1 : 0;
      if (a.clock >= T.every) {
        a.clock = 0; a.raise = 0;
        flash(a, 3, T.statue[0], T.statue[1], T.hitR, 0);
        if (d2(h.x, h.y, T.statue[0], T.statue[1]) <= T.hitR) {
          if (a.st > 0) { a.st = 0; a.win = T.win; say(E, g, h, '받아 냈다! — 기술은 왼쪽 문, 평타는 오른쪽 문', WA_COLOR.ok); }
          else { const dx = h.x - T.statue[0], dy = (h.y - T.statue[1]) / SQ, d = Math.hypot(dx, dy) || 1; E.place(g, h, h.x + dx / d * T.push, h.y + dy / d * T.push * SQ); say(E, g, h, '막지 못하고 밀려났다'); }
        }
      }
      break;
    }
    case 'lava_bow': {
      a.win = Math.max(0, a.win - dt);
      const B = a.beam;
      if (!B) break;
      laneTargets(a, T).forEach((p, i) => { if (onLine(B.x, B.y, B.ax, B.ay, T.len, T.w / 2, p) >= 0) B.hit[i] = 1; });
      if (B.hit.every(Boolean)) { a.beam = null; finish(E, g, h, a); }
      else if ((B.t -= dt) <= 0) { a.beam = null; say(E, g, h, `과녁 ${B.hit.filter(Boolean).length}/3을 꿰뚫었다`); }
      break;
    }
    case 'shadow_bow': a.air = Math.max(0, a.air - dt); break;
    case 'star_bow':
      if (a.ch && d2(a.ch.x, a.ch.y, h.x, h.y) > T.move) { a.ch = null; say(E, g, h, '움직여서 조준이 풀렸다'); }
      break;
    case 'gold_bow':
      if (a.stage && (a.win -= dt) <= 0) { a.stage = 0; a.hitA = 0; }
      if (h.x > T.pit - 40) E.place(g, h, T.pit - 40, h.y);   // 구덩이 너머로는 못 간다
      break;
    case 'flame_staff': {
      const cyc = T.calm + T.wind, was = a.clock % cyc >= T.calm;
      a.clock += dt;
      const now = a.clock % cyc >= T.calm;
      if (now && !was) {                              // 바람이 분다 — 켜진 점화대 하나(먼저 켠 것)가 꺼진다
        let k = -1;
        a.heat.forEach((v, i) => { if (v >= 1 && (k < 0 || a.litAt[i] < a.litAt[k])) k = i; });
        if (k >= 0) { a.heat[k] = 0; say(E, g, h, '바람에 점화대 하나가 꺼졌다'); }
      }
      break;
    }
    case 'thunder_staff':
      a.ch = a.ch.map((v) => Math.max(0, v - dt));
      if (a.cur && (a.fade -= dt) <= 0) a.cur = 0;
      break;
    case 'galaxy_staff': {
      const B = T.ball;
      if (a.bind > 0) a.bind = Math.max(0, a.bind - dt);
      else { a.by += a.dir * B.v * dt; if (a.by > B.y1) { a.by = B.y1; a.dir = -1; } if (a.by < B.y0) { a.by = B.y0; a.dir = 1; } }
      if (a.rift && (a.rift.t -= dt) <= 0) a.rift = null;
      if (h.x > T.wall - 40) E.place(g, h, T.wall - 40, h.y);   // 벽
      break;
    }
    default: break;
  }
}

/* ── 기술(슬롯 키) ── */
export function waSkill(E, g, h) {
  const a = waRun(h);
  if (!a || a.ok || a.cd > 0 || h.down > 0) return;
  a.cd = WA_TRIAL.cd;
  const T = WA_TRIALS[a.sp], [ax, ay] = aim(h);
  switch (a.sp) {
    case 'frost': { const [x, y] = spot(h, T.ice.reach); a.ice = { x, y, t: T.ice.dur }; flash(a, 1, x, y, T.ice.r, 0); break; }
    case 'flame': {
      flash(a, 1, h.x, h.y, T.r, 1);
      a.emb = Math.min(9, a.emb + T.embers);
      T.gaps.forEach((p, i) => { if (!a.gap[i] && d2(h.x, h.y, p[0][0], p[0][1]) <= T.r && d2(h.x, h.y, p[1][0], p[1][1]) <= T.r) { a.gap[i] = 1; say(E, g, h, '끊긴 심지가 이어졌다', WA_COLOR.ok); } });
      break;
    }
    case 'star': {
      if (a.n < T.min) return void say(E, g, h, `별빛이 모자라다(${a.n}/${T.min})`);
      const [x, y] = spot(h, T.reach), r = Math.min(T.rMax, T.r0 + T.per * a.n);
      flash(a, 3, x, y, r, 0);
      const inn = T.marks.filter((p) => d2(x, y, p[0], p[1]) <= r).length;
      if (inn === T.marks.length) finish(E, g, h, a);
      else say(E, g, h, `별 표식 ${inn}/${T.marks.length} — ${a.n < T.full ? `별빛을 ${T.full}까지 모으거나 ` : ''}자리를 고쳐 보자`);   // 12월 19일 — 빗나가도 모은 별빛은 남는다
      break;
    }
    case 'shadow': a.mode = T.dur; a.step = 0; say(E, g, h, '종말의 연격 — 10초', WA_COLOR.sword); break;
    case 'holy': a.st = T.stance; flash(a, 1, h.x, h.y, 70, 1);
      if (a.win > 0) { a.win = 0; openDoor(E, g, h, a, 0); }   // 반격 뒤 같은 키 — 내려치기(왼쪽 문)
      break;
    case 'lava_bow': {
      if (a.win > 0) {                                // 재입력 — 관통 화살(잠깐 남아 지나가는 과녁도 꿰뚫는다 — tickWa)
        a.win = 0; lineFx(a, h.x, h.y, ax, ay, T.len);
        a.beam = { x: h.x, y: h.y, ax, ay, t: T.stay, hit: [0, 0, 0] };
        break;
      }
      lineFx(a, h.x, h.y, ax, ay, T.first);
      if (laneTargets(a, T).some((p) => onLine(h.x, h.y, ax, ay, T.first, T.hitR, p) >= 0)) { a.win = T.win; say(E, g, h, '맞았다 — 다시!', WA_COLOR.ok); }
      break;
    }
    case 'shadow_bow': lineFx(a, h.x, h.y, ax, ay, T.len);
      if (onLine(h.x, h.y, ax, ay, T.len, T.hitR, T.dummy) >= 0) { a.air = T.air; say(E, g, h, '과녁이 떴다 — 평타!', WA_COLOR.ok); }
      break;
    case 'star_bow': {
      if (!a.ch) { a.ch = { x: h.x, y: h.y, t: a.t }; say(E, g, h, '조준 — 움직이지 말고 다시 누른다', WA_COLOR.bow); a.cd = 0.2; break; }
      if (a.t - a.ch.t < T.charge) { a.cd = 0.1; return; }
      a.ch = null; lineFx(a, h.x, h.y, ax, ay, T.len);
      let any = 0;
      T.sets.forEach((set, i) => { if (!a.lit[i] && set.every((p) => onLine(h.x, h.y, ax, ay, T.len, T.w / 2, p) >= 0)) { a.lit[i] = 1; any = 1; } });
      if (a.lit.every(Boolean)) finish(E, g, h, a);
      else say(E, g, h, any ? '별자리가 이어졌다' : '별이 한 줄로 이어지지 않았다', any ? WA_COLOR.ok : WA_COLOR.warn);
      break;
    }
    case 'gold_bow': {
      if (a.stage === 1 && a.win > 0) {               // 2단 — 앞으로 날며 화살
        E.place(g, h, h.x + ax * T.fwd, h.y + ay * T.fwd * SQ);
        lineFx(a, h.x, h.y, ax, ay, T.len);
        const hitB = onLine(h.x, h.y, ax, ay, T.len, T.hitR, T.high) >= 0;
        a.stage = 0; a.win = 0;
        if (!(a.hitA && hitB)) { a.hitA = 0; return void say(E, g, h, hitB ? '첫 화살이 빗나갔었다' : '높은 과녁을 놓쳤다'); }
        a.hitA = 0;
        const half = (T.fan.deg / 2) * Math.PI / 180, base = Math.atan2(ay, ax);
        for (let i = 0; i < T.fan.n; i++) { const an = base - half + (2 * half * i) / (T.fan.n - 1); lineFx(a, h.x, h.y, Math.cos(an), Math.sin(an), T.fan.len); }
        const fx = T.far[0] - h.x, fy = (T.far[1] - h.y) / SQ, fd = Math.hypot(fx, fy) || 1;
        const far = fd <= T.fan.len && Math.acos(Math.max(-1, Math.min(1, (fx * ax + fy * ay) / fd))) <= half;   // 부채꼴 안
        if (far) finish(E, g, h, a); else say(E, g, h, '부채꼴 화살이 구덩이 너머 과녁에 닿지 않았다');
        break;
      }
      E.place(g, h, h.x - ax * T.back, h.y - ay * T.back * SQ);   // 1단 — 뒤로 도약하며 화살
      lineFx(a, h.x, h.y, ax, ay, T.len);
      a.hitA = onLine(h.x, h.y, ax, ay, T.len, T.hitR, T.low) >= 0 ? 1 : 0;
      a.stage = 1; a.win = T.win;
      if (a.hitA) say(E, g, h, '낮은 과녁 — 1.2초 안에 다시!', WA_COLOR.ok);
      break;
    }
    case 'flame_staff': {
      if (a.clock % (T.calm + T.wind) >= T.calm) return void say(E, g, h, '바람에 불꽃이 흩어졌다');
      const half = T.deg * Math.PI / 180;
      flash(a, 2, h.x, h.y, Math.atan2(ay, ax), T.len);
      T.braziers.forEach((p, i) => {
        const dx = p[0] - h.x, dy = (p[1] - h.y) / SQ, d = Math.hypot(dx, dy) || 1;
        if (d > T.len || Math.acos(Math.max(-1, Math.min(1, (dx * ax + dy * ay) / d))) > half || a.heat[i] >= 1) return;
        a.heat[i] = Math.min(1, a.heat[i] + (d <= T.near ? 1 : 0.5));
        if (a.heat[i] >= 1) a.litAt[i] = a.t;
      });
      if (a.heat.every((v) => v >= 1)) finish(E, g, h, a);
      break;
    }
    case 'thunder_staff': {
      lineFx(a, h.x, h.y, ax, ay, T.orb);
      const i = firstOn(h, ax, ay, T.orb, T.hitR, T.poles);
      if (i < 0) break;
      if (i > 0 && !a.lit[i - 1]) { say(E, g, h, '앞 기둥에 흐름이 없다'); break; }
      a.ch[i] = T.hold; say(E, g, h, '전류가 걸렸다 — 평타로 터뜨린다', WA_COLOR.ok);
      break;
    }
    case 'galaxy_staff': {
      if (a.rift) { riftBolt(E, g, h, a, T); break; }
      const ball = onLine(h.x, h.y, ax, ay, T.len, T.ball.r, [T.ball.x, a.by]);
      if (ball >= 0) { lineFx(a, h.x, h.y, ax, ay, ball); a.bind = T.bind; say(E, g, h, '구슬을 묶었다', WA_COLOR.ok); break; }
      let [x, y] = endOf(h.x, h.y, ax, ay, T.len);
      x = Math.min(x, T.wall - 10);
      lineFx(a, h.x, h.y, ax, ay, T.len);
      a.rift = { x, y, t: T.rift }; say(E, g, h, '빗나간 자리에 균열 — 평타나 기술로 친다', WA_COLOR.staff);
      break;
    }
    case 'holy_staff': {
      const r = T.r0 + T.rPer * a.sh;
      flash(a, 3, h.x, h.y, r, 0);
      const inn = T.altars.map((p) => (d2(h.x, h.y, p[0], p[1]) <= r ? 1 : 0));
      a.sh = 0;
      if (inn.every(Boolean)) { a.alt = inn; finish(E, g, h, a); }
      else say(E, g, h, `제단 ${inn.filter(Boolean).length}/3 — 보호막을 더 쌓거나 자리를 고쳐 보자`);
      break;
    }
    default: break;
  }
}
// 은하 지팡이 — 균열에서 평타가 나간다(내 쪽에서 균열 쪽으로 이어서). 기술 · 평타 어느 쪽으로도(12월 19일)
function riftBolt(E, g, h, a, T) {
  const rx = a.rift.x, ry = a.rift.y, dx = rx - h.x, dy = (ry - h.y) / SQ, d = Math.hypot(dx, dy) || 1, bx = dx / d, by = dy / d;
  a.rift = null; lineFx(a, rx, ry, bx, by, T.bolt);
  const sw = onLine(rx, ry, bx, by, T.bolt, T.swR, T.sw), ball = onLine(rx, ry, bx, by, T.bolt, T.ball.r, [T.ball.x, a.by]);
  if (sw >= 0 && (ball < 0 || ball > sw)) finish(E, g, h, a);
  else say(E, g, h, sw >= 0 ? '구슬에 막혔다' : '스위치에 닿지 않았다');
}
const laneTargets = (a, T) => T.targets.map((q) => [q.x, T.y + T.amp * Math.sin((2 * Math.PI * a.t) / q.p)]);
function firstOn(h, ax, ay, len, hw, pts) {
  let best = -1, bd = 1e9;
  pts.forEach((p, i) => { const d = onLine(h.x, h.y, ax, ay, len, hw, p); if (d >= 0 && d < bd) { bd = d; best = i; } });
  return best;
}
function openDoor(E, g, h, a, i) {
  if (a.doors[i]) return;
  a.doors[i] = 1; flash(a, 3, WA_TRIALS.holy.doors[i][0], WA_TRIALS.holy.doors[i][1], 110, 0);
  say(E, g, h, i ? '오른쪽 문이 밀려 열렸다' : '왼쪽 문이 내려쳐 열렸다', WA_COLOR.ok);
  if (a.doors.every(Boolean)) finish(E, g, h, a);
}

/* ── 평타 — 간격을 돌려준다(0 이면 치지 않음) ── */
export function waBasic(E, g, h) {
  const a = waRun(h);
  if (!a || a.ok || h.down > 0) return 0;
  const T = WA_TRIALS[a.sp], [ax, ay] = aim(h);
  const gap = WA_TRIAL.gap;
  switch (a.sp) {
    case 'flame': {
      if (a.emb < T.need) { flash(a, 1, h.x, h.y, 90, 1); return gap; }
      a.emb -= T.need; flash(a, 1, h.x, h.y, T.whirl, 1);
      if (d2(h.x, h.y, T.brazier[0], T.brazier[1]) > T.whirl) { say(E, g, h, '회오리가 화로에 닿지 않았다'); return gap; }
      if (!a.gap.every(Boolean)) { say(E, g, h, '심지가 끊겨 불이 가지 않는다'); return gap; }
      finish(E, g, h, a); return gap;
    }
    case 'star':
      flash(a, 1, h.x, h.y, 120, 1);
      if (d2(h.x, h.y, T.dummy[0], T.dummy[1]) <= T.hitR) a.n = Math.min(999, a.n + 1);
      return gap;
    case 'shadow': {
      flash(a, 1, h.x, h.y, T.reach * 0.6, 1);
      if (!a.mode) return gap;
      const step = (a.step % 3) + 1; a.step++;
      let k = -1, bd = 1e9;
      T.devs.forEach((d, i) => { const dd = d2(h.x, h.y, d.at[0], d.at[1]); if (dd <= T.reach && dd < bd) { bd = dd; k = i; } });
      if (k < 0) return gap;
      if (T.devs[k].need === step && !a.done[k]) { a.done[k] = 1; say(E, g, h, `${step}타가 맞았다`, WA_COLOR.ok); }
      else if (!a.done[k]) say(E, g, h, `${step}타로는 움직이지 않는다`);
      if (a.done.every(Boolean)) finish(E, g, h, a);
      return gap;
    }
    case 'holy':
      flash(a, 1, h.x, h.y, 90, 1);
      if (a.win > 0) { a.win = 0; openDoor(E, g, h, a, 1); }   // 반격 뒤 평타 — 밀어내기(오른쪽 문)
      return gap;
    case 'shadow_bow': {
      lineFx(a, h.x, h.y, ax, ay, 560);
      if (a.air <= 0 || onLine(h.x, h.y, ax, ay, 560, T.hitR, T.dummy) < 0) return gap;
      a.air = 0;                                       // 잔영 — 과녁에서 같은 쪽으로 한 발 더
      const [dx, dy] = T.dummy;
      lineFx(a, dx, dy, ax, ay, T.echo);
      T.bells.forEach((b, i) => { if (!a.bells[i] && onLine(dx, dy, ax, ay, T.echo, T.bellR, b) >= 0) { a.bells[i] = 1; say(E, g, h, '그림자 종이 울렸다', WA_COLOR.ok); } });
      if (a.bells.every(Boolean)) finish(E, g, h, a);
      return gap;
    }
    case 'thunder_staff': {
      lineFx(a, h.x, h.y, ax, ay, T.basic);
      const i = firstOn(h, ax, ay, T.basic, T.hitR, T.poles);
      if (i < 0 || !(a.ch[i] > 0)) return gap;
      a.ch[i] = 0; a.lit[i] = 1; a.cur = Math.min(T.max, a.cur + 1); a.fade = T.fade;
      const r = a.cur >= T.max ? T.big : T.small, [px, py] = T.poles[i];
      flash(a, 3, px, py, r, 0);
      T.ends.forEach((p, j) => { if (d2(px, py, p[0], p[1]) <= r) a.ends[j] = 1; });
      if (a.lit.every(Boolean) && a.ends.every(Boolean)) finish(E, g, h, a);
      else if (a.lit.every(Boolean)) say(E, g, h, '장치에 전류가 닿지 않았다');
      return gap;
    }
    case 'galaxy_staff':
      if (a.rift) { riftBolt(E, g, h, a, T); return gap; }
      flash(a, 1, h.x, h.y, 90, 1);
      return gap;
    case 'holy_staff':
      lineFx(a, h.x, h.y, ax, ay, T.hitR);
      if (onLine(h.x, h.y, ax, ay, T.hitR, 40, T.dummy) >= 0) a.sh = Math.min(T.cap, a.sh + T.per);
      return gap;
    default:
      flash(a, 1, h.x, h.y, 90, 1);
      return gap;
  }
}

/* ── 스냅샷(영웅 줄 72 의 여섯째 값) — [무기 차례, 됨, 시간, 대기, 무기별 값, 그림] ── */
export function packWa(h) {
  const a = waRun(h);
  if (!a) return 0;
  const fl = a.fl.map((f) => [f.k, ri(f.x), ri(f.y), f.k === 2 ? r1(f.p) : ri(f.p), ri(f.q || 0), r1(f.t)]);
  return [WA_SP.indexOf(a.sp), a.ok, r1(a.t), r1(a.cd), packOne(a), fl];
}
function packOne(a) {
  switch (a.sp) {
    case 'frost': return [a.sl.map((s) => [ri(s.x), s.lock]), a.ice ? [ri(a.ice.x), ri(a.ice.y), r1(a.ice.t)] : 0];
    case 'flame': return [a.gap, a.emb];
    case 'star': return [a.n];
    case 'shadow': return [r1(a.mode), a.step % 3, a.done];
    case 'holy': return [a.raise, r1(a.st), r1(a.win), a.doors];
    case 'lava_bow': return [r1(a.win)];
    case 'shadow_bow': return [r1(a.air), a.bells];
    case 'star_bow': return [a.ch ? 1 : 0, a.lit];
    case 'gold_bow': return [a.stage, r1(Math.max(0, a.win)), a.hitA];
    case 'flame_staff': return [a.heat, r1(a.clock)];
    case 'thunder_staff': return [a.ch.map(r1), a.lit, a.cur, a.ends];
    case 'galaxy_staff': return [ri(a.by), r1(a.bind), a.rift ? [ri(a.rift.x), ri(a.rift.y), r1(a.rift.t)] : 0];
    case 'holy_staff': return [a.sh, a.alt];
    default: return 0;
  }
}
// 화면 값 — { sp, ok, t, cd, v, fl }
export function unpackWa(p) {
  if (!Array.isArray(p)) return null;
  return { sp: WA_SP[p[0]] || '', ok: p[1], t: p[2], cd: p[3], v: p[4], fl: p[5] || [] };
}
