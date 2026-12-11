/* ── 에르덴 마을 게시판 — 플레이어가 남기는 글(12월 11일) ──
   함수 하나 rpg_board(p_op: get · post · del). 수치 · 글 검사는 src/game/boardData.js 한 곳.
   - 캐릭터 기록(chars.data)은 건드리지 않는다 — 접속 중 10초 저장과 겹칠 일이 없다
   - 지우기는 쓴 사람 본인과 관리자만. 기간이 지난 글은 쓰기가 있을 때 함께 지운다(읽기는 기간 안 글만 본다)
   - 도배 막기: 같은 사람 글 간격 BOARD.gapMs · 걸어 둔 글 BOARD.mineMax · 바로 앞 내 글과 같은 글 막기 */
import { isObj } from "./ledger-util.js";
import { BOARD, boardCheck } from "../../src/game/boardData.js";

const DAY_MS = 24 * 60 * 60 * 1000;
// 표는 schema.sql 에도 있다. 이미 돌던 D1 에 표가 없을 수 있어 장부가 처음 부를 때 한 번 만든다(IF NOT EXISTS)
export const BOARD_SQL = [
  `CREATE TABLE IF NOT EXISTS board (
    id TEXT PRIMARY KEY, author TEXT NOT NULL, author_name TEXT NOT NULL, cat TEXT NOT NULL,
    title TEXT NOT NULL, body TEXT NOT NULL, at INTEGER NOT NULL)`,
  "CREATE INDEX IF NOT EXISTS board_at ON board(at)",
  "CREATE INDEX IF NOT EXISTS board_author ON board(author)",
];
const view = (r, k, admin) => ({ id: r.id, name: r.author_name, cat: r.cat, title: r.title, body: r.body, at: r.at, mine: r.author === k, del: r.author === k || admin });

export const boardMethods = {
  async boardReady() {
    if (this.boardMade) return;
    await this.batch(BOARD_SQL.map((s) => this.q(s)));
    this.boardMade = true;
  },
  async boardList(k, admin, now) {
    const rows = await this.rows("SELECT * FROM board WHERE at > ? ORDER BY at DESC LIMIT ?", now - BOARD.keepDays * DAY_MS, BOARD.pageMax);
    return rows.map((r) => view(r, k, admin));
  },

  async fn_rpg_board(a) {
    const c = await this.authChar(a.p_name, a.p_token);
    if (!c) return { ok: false, err: "token" };
    const k = c.name_key, now = this.now();
    const lv = this.liveOf(k);
    if (!lv || lv.sid !== a.p_sid || !/^RPG[1-4]$/.test(lv.srv)) return { ok: false, err: "live" };
    await this.boardReady();
    const op = a.p_op || "get", args = isObj(a.p_args) ? a.p_args : {};
    const done = async (extra = {}) => ({ ok: true, ...extra, list: await this.boardList(k, c.admin, now), gapMs: BOARD.gapMs });
    if (op === "get") return done();
    if (!this.brate) this.brate = new Map();
    if ((this.brate.get(k) || 0) > now - BOARD.rateMs) return { ok: false, err: "rate" };
    this.brate.set(k, now);

    if (op === "post") {
      const p = boardCheck(args);
      if (!p.ok) return p;
      const old = now - BOARD.keepDays * DAY_MS;
      const last = await this.first("SELECT title, body, at FROM board WHERE author = ? ORDER BY at DESC LIMIT 1", k);
      if (last && last.at > now - BOARD.gapMs && !c.admin) return { ok: false, err: "gap", wait: Math.ceil((last.at + BOARD.gapMs - now) / 1000) };
      if (last && last.at > old && last.title === p.title && last.body === p.body) return { ok: false, err: "same" };
      const { x: cnt } = await this.first("SELECT COUNT(*) AS x FROM board WHERE author = ? AND at > ?", k, old);
      if (cnt >= BOARD.mineMax && !c.admin) return { ok: false, err: "mine" };
      await this.batch([
        this.q("DELETE FROM board WHERE at <= ?", old),
        this.q("INSERT INTO board (id, author, author_name, cat, title, body, at) VALUES (?, ?, ?, ?, ?, ?, ?)", crypto.randomUUID(), k, c.name, p.cat, p.title, p.body, now),
      ]);
      return done({ posted: true });
    }
    if (op === "del") {
      const r = typeof args.id === "string" ? await this.first("SELECT author FROM board WHERE id = ?", args.id) : null;
      if (!r) return { ok: false, err: "gone" };
      if (r.author !== k && !c.admin) return { ok: false, err: "own" };
      await this.run("DELETE FROM board WHERE id = ?", args.id);
      return done({ removed: true });
    }
    return { ok: false, err: "op" };
  },
};
