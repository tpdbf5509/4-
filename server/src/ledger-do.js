/* 장부 Durable Object — 하나(이름 "main")만 둔다. 같은 캐릭터를 동시에 고치지 못하게 요청 차례를 세운다
   (Postgres 의 행 잠금이 하던 일). 길은 POST /<함수 이름> — 이 객체는 바인딩으로만 닿는다. 밖에 열 함수는 index.js 가 고른다.
   12월 1일: 모든 요청을 한 줄로 세웠더니 접속이 늘자 D1 왕복이 밀려 한 요청이 15~30초씩 걸렸다(RPG 입장 실패).
   그래서 캐릭터 하나만 만지는 잦은 요청(저장 · 접속 표시 · 불러오기)과 읽기만 하는 순위는 캐릭터마다 따로 줄을 세워 함께 돌리고,
   거래 · 길드 · 장터처럼 여러 캐릭터를 만지는 나머지는 앞선 요청이 모두 끝난 뒤 혼자 돈다 — makeQueue */
import { LedgerCore, rpgKey } from "./ledger.js";

const json = (v, status = 200) => new Response(JSON.stringify(v), { status, headers: { "Content-Type": "application/json" } });

// 캐릭터 하나(p_name)만 만지는 함수 — 같은 이름끼리만 차례를 지킨다
const BY_NAME = new Set(["rpg_srv_save", "rpg_save", "rpg_live", "rpg_unlive", "rpg_load", "rpg_srv_load", "rpg_name_free"]);
// 읽기만 하는 순위 — 누구와도 함께 돈다(앞선 혼자 도는 요청만 기다린다)
const READ_ONLY = new Set(["rpg_honor_top", "rpg_honor_week", "rpg_abyss_top"]);

export const laneOf = (fn, args) => {
  if (BY_NAME.has(fn)) return `n:${rpgKey(args && args.p_name)}`;
  // 히든 직업 자리 — 방마다 30초에 한 번 부르는 맞추기 · 목록은 함께 돌리고, 자리를 새로 받는 claim 만 혼자(한 명만 먼저 적히게)
  if (fn === "rpg_hidden" && args && args.p_op === "sync") return `n:${rpgKey(args.p_name)}`;
  if (fn === "rpg_hidden" && args && args.p_op === "list") return "";
  // 마을 게시판 — 읽기는 함께, 쓰기 · 지우기는 게시판끼리만 한 줄(캐릭터 기록을 만지지 않는다)
  if (fn === "rpg_board") return !args || !args.p_op || args.p_op === "get" ? "" : "board";
  if (READ_ONLY.has(fn)) return "";               // 빈 줄 — 같은 줄끼리도 기다리지 않는다
  return null;                                    // null = 혼자 돈다
};

/* 차례 세우기 — lane null 은 앞선 모든 요청 뒤에 혼자, 문자열은 앞선 혼자 요청과 같은 줄의 앞 요청 뒤에 */
export function makeQueue() {
  let solo = Promise.resolve();                   // 마지막 혼자 요청
  let shared = [];                                // 마지막 혼자 요청 뒤에 시작한 줄 요청들
  const lanes = new Map();                        // 줄 → 그 줄의 마지막 요청
  const settle = (p) => p.then(() => {}, () => {});
  return (lane, job) => {
    let run;
    if (lane === null) {
      run = Promise.all([solo, ...shared]).then(job);
      solo = settle(run);
      shared = [];
      lanes.clear();                              // 혼자 요청이 앞의 모든 줄을 기다리므로 뒤 요청은 이것만 기다리면 된다
    } else {
      const prev = lane ? lanes.get(lane) : null;
      run = Promise.all([solo, prev]).then(job);
      const done = settle(run);
      shared.push(done);
      if (lane) lanes.set(lane, done);
      done.then(() => { if (lane && lanes.get(lane) === done) lanes.delete(lane); });
      if (shared.length > 256) shared = [Promise.all(shared).then(() => {})];   // 오래 혼자 요청이 없을 때 목록이 길어지지 않게 묶는다
    }
    return run;
  };
}

export class Ledger {
  constructor(ctx, env) {
    this.core = new LedgerCore(env.DB);
    this.queue = makeQueue();
  }
  async fetch(req) {
    const m = new URL(req.url).pathname.match(/^\/([a-z_]+)$/);
    if (!m || req.method !== "POST") return json({ ok: false, err: "op" }, 404);
    let args;
    try { args = await req.json(); } catch { return json({ ok: false, err: "bad" }, 400); }
    try {
      return json(await this.queue(laneOf(m[1], args), () => this.core.call(m[1], args)));
    } catch (e) {
      console.warn(`장부 오류 ${m[1]}: ${e && e.message}`);
      return json({ ok: false, err: "net" }, 500);
    }
  }
}
