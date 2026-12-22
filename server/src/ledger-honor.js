/* ── 결투장 주간 명예 순위 · 주간 보상(11월 30일 사용자 — src/game/honorData.js) ─────────────
   - 순위는 저장된 기록의 가방 bag.hw 에서 바로 셈한다. 주간 명예 1 이상만, 동점이면 먼저 닿은 쪽(at)이 위. 관리자 · 초기화 전 기록은 뺀다.
   - 끝난 주는 월요일 0시 + HONOR_WEEK.freezeMin 분 뒤 처음 부를 때 한 번 셈해 honor_boards 표에 굳힌다(심연의 탑과 같은 방식).
   - 보상은 순위판의 「보상 받기」(rpg_honor_claim)로만 넣는다(12월 22일 사용자 — 예전에는 불러올 때 · 순위판을 열 때 저절로). 지난주 몫만 이번 주 안에 받는다.
     받은 것은 honor_claims 표(캐릭터 · 주 고유 키)에 남겨 두 번 받지 않는다. 기록을 고치므로 trade_seq · ts 를 올린다 */
import { HONOR_WEEK, honorWeek, prevWeek, weekReset, weekHonor, honorWeekReward, payHonorWeek } from "../../src/game/honorData.js";
import { RESET } from "../../src/game/itemData.js";
import { rpgKey, iso, txt } from "./ledger-util.js";

export const HONOR_SQL = [
  "CREATE TABLE IF NOT EXISTS honor_boards (week TEXT PRIMARY KEY, list TEXT NOT NULL, at INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS honor_claims (char_key TEXT NOT NULL, week TEXT NOT NULL, rank INTEGER NOT NULL, ox INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (char_key, week))",
];
const CACHE_MS = 30 * 1000;   // 이번 주 순위를 다시 읽기까지 — 창을 여러 번 열어도 모든 캐릭터를 매번 읽지 않게
const KEEP = 50;              // 굳힌 지난주 순위에 남기는 수
const lvOf = (d) => Math.max(1, Math.min(9999, Math.floor(Number(d && d.lv)) || 1));

export const honorMethods = {
  async honorReady() {
    if (this.honorMade) return;
    await this.batch(HONOR_SQL.map((q) => this.q(q)));
    this.honorMade = true;
  },
  async honorLive(week) {
    const now = this.now(), memo = (this.honorMemo ||= new Map()), hit = memo.get(week);
    if (hit && now - hit.at < CACHE_MS) return hit.list;
    const list = [];
    for (const r of await this.rows("SELECT name, name_key, data, admin FROM chars")) {
      if (r.admin) continue;
      const d = JSON.parse(r.data);
      if (txt(d.rs) !== RESET.id) continue;
      const w = weekHonor(d.bag && d.bag.hw, week);
      if (w) list.push({ name: r.name, key: r.name_key, n: w.n, at: w.at, lv: lvOf(d) });
    }
    list.sort((x, y) => y.n - x.n || x.at - y.at || (x.name < y.name ? -1 : 1));
    list.forEach((x, i) => { x.rank = i + 1; });
    memo.set(week, { at: now, list });
    if (memo.size > 4) memo.delete(memo.keys().next().value);
    return list;
  },
  // 끝난 주의 굳힌 순위 — 아직 굳힐 때가 아니면 null
  async honorFinal(week) {
    const fin = (this.honorFin ||= new Map());
    if (fin.has(week)) return fin.get(week);
    await this.honorReady();
    let row = await this.first("SELECT list FROM honor_boards WHERE week = ?", week);
    if (!row) {
      if (this.now() < weekReset(week) + HONOR_WEEK.freezeMin * 60000) return null;
      this.honorMemo?.delete(week);                    // 굳힐 때는 기억한 값을 쓰지 않고 새로 읽는다
      const list = (await this.honorLive(week)).slice(0, KEEP).map(({ name, key, n, at, lv, rank }) => ({ name, key, n, at, lv, rank }));
      await this.run("INSERT OR IGNORE INTO honor_boards (week, list, at) VALUES (?, ?, ?)", week, JSON.stringify(list), this.now());
      row = await this.first("SELECT list FROM honor_boards WHERE week = ?", week);   // 먼저 굳힌 것이 있으면 그것
    }
    const list = row ? JSON.parse(row.list) : [];
    fin.set(week, list);
    if (fin.size > 4) fin.delete(fin.keys().next().value);
    return list;
  },
  // 지난주 보상을 아직 안 받았으면 넣는다 — 바뀐 기록을 돌려준다(없으면 c.data 그대로)
  async honorPay(c) {
    if (!c || c.admin) return c && c.data;
    const prev = prevWeek(honorWeek(this.now()));
    const board = await this.honorFinal(prev);
    const mine = board && board.find((x) => x.key === c.name_key);
    const n = mine ? honorWeekReward(mine.rank) : 0;
    if (!n) return c.data;
    if (await this.first("SELECT 1 AS y FROM honor_claims WHERE char_key = ? AND week = ?", c.name_key, prev)) return c.data;
    const data = JSON.parse(JSON.stringify(c.data));
    const put = payHonorWeek(data, mine.rank);
    if (!put) return c.data;                         // 오닉스가 가득 — 받은 것으로 적지 않는다
    const now = this.now();
    data.ts = (c.trade_seq || 0) + 1;
    try {
      await this.batch([
        this.q("INSERT INTO honor_claims (char_key, week, rank, ox, at) VALUES (?, ?, ?, ?, ?)", c.name_key, prev, mine.rank, put, now),
        this.q("UPDATE chars SET data = ?, trade_seq = trade_seq + 1, updated_at = ? WHERE name_key = ?", JSON.stringify(data), now, c.name_key),
      ]);
    } catch (e) {
      if (/UNIQUE|constraint/i.test(String(e && e.message))) return c.data;
      throw e;
    }
    return data;
  },
  // 순위판 — 이번 주 · 지난주(굳힌 것) 순위, 이름을 주면 내 순위 · 받은 보상
  async fn_rpg_honor_week(a) {
    const week = honorWeek(this.now()), prev = prevWeek(week);
    const cur = await this.honorLive(week);
    const final = await this.honorFinal(prev), last = final || (await this.honorLive(prev));
    const key = a.p_name ? rpgKey(a.p_name) : "";
    const strip = (x) => ({ rank: x.rank, name: x.name, n: x.n, lv: x.lv });
    const got = key && final ? await this.first("SELECT rank, ox FROM honor_claims WHERE char_key = ? AND week = ?", key, prev) : null;
    const mineNow = key ? cur.find((x) => x.key === key) : null, mineLast = key ? last.find((x) => x.key === key) : null;
    return {
      ok: true, week, prev, reset: iso(weekReset(week)), fixed: !!final,
      top: cur.slice(0, HONOR_WEEK.show).map(strip), last: last.slice(0, HONOR_WEEK.reward.length).map(strip),
      me: key ? { now: mineNow ? mineNow.rank : 0, n: mineNow ? mineNow.n : 0, prev: mineLast ? mineLast.rank : 0, got: got ? got.ox : 0 } : null,
    };
  },
  // 접속 중 받기 — 전용 서버(room.js honor_claim)만 부른다. 순위판의 「보상 받기」
  async fn_rpg_honor_claim(a) {
    const c = await this.authChar(a.p_name, a.p_token);
    if (!c) return { ok: false, err: "token" };
    const data = await this.honorPay(c);
    return { ok: true, changed: data !== c.data };
  },
};
