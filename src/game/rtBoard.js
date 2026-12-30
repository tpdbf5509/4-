/* ── 히든 직업 획득 루트의 체스판 퍼즐(12월 31일) — 규칙만. 판정(rtQuest.js)과 화면(RouteQuestPanel.jsx)이 같은 함수를 쓴다 ─────
   판 B = { id, w, h, mode, rows: ['글자 줄'](위가 끝줄), goals: [[x, y]], line, patrol, take, bait, order, place, limit }
   글자: 대문자 = 내 기물(PNBRQK · A 는 옆으로 한 칸씩 비키는 아군), 소문자 = 상대 기물, '#' 막힌 칸 · 구멍, 'x' 과녁, '.' 빈칸.
   상태 S = { c: 칸 글자(w × h), t: 둔 수, g: 닿은 목표 비트 }. 순찰 기물(patrol)은 칸 글자에 넣지 않고 t 로 자리를 셈한다.
   mode — script 적힌 대로 · solo 혼자 움직이기(pawn 끝줄 · goals 모두 밟기 · take 과녁 모두 잡기) · place 빈칸에 놓기 · mate 한 수로 끝내기 */
export const at = (B, x, y) => y * B.w + x;
export const xy = (B, i) => [i % B.w, Math.floor(i / B.w)];
const inside = (B, x, y) => x >= 0 && y >= 0 && x < B.w && y < B.h;
const mine = (ch) => ch >= 'A' && ch <= 'Z';
const foe = (ch) => ch >= 'a' && ch <= 'z' && ch !== 'x';
const DIA = [[1, 1], [1, -1], [-1, 1], [-1, -1]], ROW = [[1, 0], [-1, 0], [0, 1], [0, -1]], ALL = [...ROW, ...DIA];
const NIGHT = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
export const rtBoardStart = (B) => ({ c: B.rows.join(''), t: 0, g: 0 });
const put = (c, i, ch) => c.slice(0, i) + ch + c.slice(i + 1);
export const patrolAt = (B, t) => (B.patrol || []).map((p) => { const [x, y] = p.path[t % p.path.length]; return { k: p.k, i: at(B, x, y) }; });

// 이 기물이 노리는 칸들(막히면 그 칸까지). solid(i) — 그 칸에 무엇이 있나
export function reach(B, k, i, solid) {
  const [x, y] = xy(B, i), out = [], up = k.toUpperCase();
  const slide = (dirs) => { for (const [dx, dy] of dirs) for (let n = 1; n < 8; n++) { const a = x + dx * n, b = y + dy * n; if (!inside(B, a, b)) break; const j = at(B, a, b); out.push(j); if (solid(j)) break; } };
  const hop = (list) => { for (const [dx, dy] of list) if (inside(B, x + dx, y + dy)) out.push(at(B, x + dx, y + dy)); };
  if (up === 'R' || up === 'Q') slide(ROW);
  if (up === 'B' || up === 'Q') slide(DIA);
  if (up === 'N') hop(NIGHT);
  if (up === 'K') hop(ALL);
  if (up === 'P') hop(k === 'P' ? [[1, -1], [-1, -1]] : [[1, 1], [-1, 1]]);
  return out;
}
const solidOf = (B, c, t) => { const P = new Set(patrolAt(B, t).map((p) => p.i)); return (j) => c[j] !== '.' || P.has(j); };
// 상대가 t 번째 수에서 노리는 칸 — 판 화면이 붉게 칠하고, 그 칸에 서면 잡힌다
export function danger(B, c, t) {
  const solid = solidOf(B, c, t), set = new Set();
  for (let i = 0; i < c.length; i++) if (foe(c[i])) reach(B, c[i], i, solid).forEach((j) => set.add(j));
  for (const p of patrolAt(B, t)) { set.add(p.i); reach(B, p.k, p.i, solid).forEach((j) => set.add(j)); }
  return set;
}
// 내 기물 하나가 갈 수 있는 칸
export function rtMoves(B, S, i) {
  const k = S.c[i];
  if (!mine(k)) return [];
  const solid = solidOf(B, S.c, S.t), P = new Set(patrolAt(B, S.t).map((p) => p.i)), [x, y] = xy(B, i);
  const free = (j) => S.c[j] === '.' && !P.has(j), can = (j) => free(j) || (B.take && !P.has(j) && (S.c[j] === 'x' || foe(S.c[j])));
  if (k === 'P') {
    const out = [];
    if (y > 0 && free(at(B, x, y - 1))) { out.push(at(B, x, y - 1)); if (y === B.h - 1 && B.dbl && free(at(B, x, y - 2))) out.push(at(B, x, y - 2)); }
    if (B.take) reach(B, 'P', i, solid).forEach((j) => { if (!free(j) && can(j)) out.push(j); });
    return out;
  }
  if (k === 'A') return ROW.filter(([dx, dy]) => inside(B, x + dx, y + dy)).map(([dx, dy]) => at(B, x + dx, y + dy)).filter(free);
  return reach(B, k, i, solid).filter(can);
}
export function rtBoardWon(B, S) {
  if (B.mode === 'script') return S.t >= B.line.length;
  if (B.mode === 'place') { const solid = solidOf(B, S.c, 0), hit = new Set(); [...S.c].forEach((ch, i) => { if (mine(ch)) reach(B, ch, i, solid).forEach((j) => hit.add(j)); }); return B.goals.every(([x, y]) => hit.has(at(B, x, y))); }
  if (B.mode === 'mate') return S.t > 0;
  if (B.goals) return S.g === (1 << B.goals.length) - 1;
  if (B.take) return !S.c.includes('x');
  for (let x = 0; x < B.w; x++) if (S.c[x] === 'P') return true;      // 끝줄에 닿은 폰
  return false;
}
// 상대 왕이 달아날 칸이 없는가(한 수 퍼즐 — 막거나 잡는 수까지 본다)
function mated(B, c) {
  const k = c.indexOf('k'), hits = (cc) => { const solid = (j) => cc[j] !== '.', set = new Set(); [...cc].forEach((ch, i) => { if (mine(ch)) reach(B, ch, i, solid).forEach((j) => set.add(j)); }); return set; };
  if (!hits(c).has(k)) return false;
  for (let i = 0; i < c.length; i++) {
    if (!foe(c[i])) continue;
    const solid = (j) => c[j] !== '.', [x, y] = xy(B, i);
    const to = c[i] === 'p' ? [...(inside(B, x, y + 1) && c[at(B, x, y + 1)] === '.' ? [at(B, x, y + 1)] : []), ...reach(B, 'p', i, solid).filter((j) => mine(c[j]))] : reach(B, c[i], i, solid).filter((j) => c[j] === '.' || mine(c[j]));
    for (const j of to) { const n = put(put(c, i, '.'), j, c[i]); if (!hits(n).has(n.indexOf('k'))) return false; }
  }
  return true;
}
/* 한 수 둔다 → { ok, S, why }. ok 가 아니면 판은 그대로다(직전 수만 되돌린다). why — order 순서 · rule 움직임 · caught 잡힌다 · open 도주로가 남았다 · limit 수가 다했다 */
export function rtPlay(B, S, from, to) {
  if (B.mode === 'script') {
    const m = B.line[S.t];
    if (!m || m[0] !== from || m[1] !== to) return { ok: 0, S, why: 'order' };
    let c = S.c;
    if (to >= 0) c = put(put(c, from, '.'), to, c[from]); else c = put(c, from, '.');
    if (m[2] != null) c = put(put(c, m[2], '.'), m[3], c[m[2]]);
    return { ok: 1, S: { c, t: S.t + 1, g: 0 } };
  }
  if (B.mode === 'place') {                         // from 은 쓰지 않는다. 놓인 칸을 다시 누르면 거둔다
    if (!(to >= 0 && to < S.c.length)) return { ok: 0, S, why: 'rule' };
    if (S.c[to] === B.place.k) return { ok: 1, S: { c: put(S.c, to, '.'), t: S.t - 1, g: 0 } };
    if (S.c[to] !== '.' || B.goals.some(([x, y]) => at(B, x, y) === to)) return { ok: 0, S, why: 'rule' };
    if (S.t >= B.place.n) return { ok: 0, S, why: 'limit' };
    return { ok: 1, S: { c: put(S.c, to, B.place.k), t: S.t + 1, g: 0 } };
  }
  if (!rtMoves(B, S, from).includes(to)) return { ok: 0, S, why: 'rule' };
  let c = put(put(S.c, from, '.'), to, S.c[from]);
  const t = S.t + 1;
  if (B.mode === 'mate') return mated(B, c) ? { ok: 1, S: { c, t, g: 0 } } : { ok: 0, S, why: 'open' };
  if (B.limit && t > B.limit) return { ok: 0, S, why: 'limit' };
  if (B.bait) {                                     // 상대는 잡을 수 있으면 잡는다 — 퀸을 먼저
    const solid = (j) => c[j] !== '.', eat = [];
    [...c].forEach((ch, i) => { if (foe(ch)) reach(B, ch, i, solid).forEach((j) => { if (mine(c[j])) eat.push([i, j, c[j] === 'Q' ? 0 : 1]); }); });
    if (eat.length) {
      const [i, j, lost] = eat.sort((a, b) => a[2] - b[2] || a[0] - b[0])[0];
      if (lost) return { ok: 0, S, why: 'caught' };
      c = put(put(c, i, '.'), j, c[i]);
    }
    return { ok: 1, S: { c, t, g: S.g } };
  }
  if (B.patrol || [...c].some(foe)) { const D = danger(B, c, t); if ([...c].some((ch, i) => mine(ch) && ch !== 'A' && D.has(i))) return { ok: 0, S, why: 'caught' }; }
  let g = S.g;
  if (B.goals) { const k = B.goals.findIndex(([x, y]) => at(B, x, y) === to); if (k >= 0 && (!B.order || g === (1 << k) - 1)) g |= 1 << k; }
  return { ok: 1, S: { c, t, g } };
}
/* 가장 짧은 풀이 길이(시험용) — 풀 수 없으면 -1 */
export function rtSolve(B, max = 60000) {
  const L = (B.patrol || []).reduce((n, p) => { let a = n, b = p.path.length; while (b) [a, b] = [b, a % b]; return (n * p.path.length) / a; }, 1);
  const s0 = rtBoardStart(B), key = (s) => `${s.c}|${B.limit ? s.t : s.t % L}|${s.g}`, seen = new Set([key(s0)]);
  let q = [[s0, 0]];
  while (q.length && seen.size < max) {
    const next = [];
    for (const [s, n] of q) {
      if (rtBoardWon(B, s)) return n;
      const tries = B.mode === 'script' ? [B.line[s.t]] : B.mode === 'place' ? (s.t < B.place.n ? [...s.c].map((_, i) => [-1, i]).filter(([, i]) => s.c[i] === '.') : [])
        : [...s.c].flatMap((ch, i) => (mine(ch) ? rtMoves(B, s, i).map((j) => [i, j]) : []));
      for (const [a, b] of tries) { const r = rtPlay(B, s, a, b); if (r.ok && !seen.has(key(r.S))) { seen.add(key(r.S)); next.push([r.S, n + 1]); } }
    }
    q = next;
  }
  return -1;
}
