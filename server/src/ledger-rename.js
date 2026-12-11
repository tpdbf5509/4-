/* ── 캐릭터 이름 바꾸기 — 관리자(rpg_admin_rename)와 이름 변경권(rpg_srv_rename, 12월 11일)이 같이 쓴다 ─────────────
   이름 열쇠(name_key)를 쓰는 표를 한 batch 로 모두 옮긴다 — 길드 · 히든 직업 자리 · 장터 · 선물 · 주간 보상 수령 · 거래 기록.
   굳힌 지난주 순위(abyss_boards · honor_boards)의 열쇠도 바꿔야 바꾼 뒤에도 지난주 보상을 받는다.
   이름 변경권은 전용 서버(room.js rename)만 부른다 — 밖에서 들어오는 길(/rpc)에는 열지 않는다(index.js PUBLIC_RPC) */
import { RENAME } from "../../src/game/shopData.js";
import { rpgKey, len } from "./ledger-util.js";

const cleanName = (name) => String(name == null ? "" : name).trim().replace(/\s+/g, " ");
// 캐릭터 만들기와 같은 길이(1~8자) · 관리자 이름 바꾸기와 같은 제어 문자 막기
export const nameBad = (name) => len(name) < 1 || len(name) > 8 || /[\u0000-\u001f\u007f-\u009f]/.test(name);
const BOARDS = ["abyss_boards", "honor_boards"];

export const renameMethods = {
  // 옮길 문장들 — data 는 새로 쓸 기록. keepTok 이면 입장권을 그대로 둔다(게임 안에서 바꿀 때). ts 를 주면 거래 차례도 그 값으로
  async renameRows(c, key, name, data, { keepTok = false, ts } = {}) {
    const old = c.name_key;
    await this.hiddenReady();
    await this.marketReady();
    await this.giftReady();
    await this.honorReady();
    await this.abyssReady();
    await this.boardReady();
    const list = [
      this.q(`UPDATE chars SET name_key = ?, name = ?, data = ?${keepTok ? "" : ", token_hash = NULL"}${ts !== undefined ? ", trade_seq = ?" : ""} WHERE name_key = ?`,
        key, name, JSON.stringify({ ...data, name }), ...(ts !== undefined ? [ts] : []), old),
      this.q("UPDATE hidden_jobs SET char_key = ? WHERE char_key = ?", key, old),
      this.q("DELETE FROM fails WHERE name_key IN (?, ?)", old, key),
      this.q("UPDATE guild_members SET char_key = ? WHERE char_key = ?", key, old),
      this.q("UPDATE guild_wallets SET char_key = ? WHERE char_key = ?", key, old),
      this.q("UPDATE guild_requests SET char_key = ? WHERE char_key = ?", key, old),
      this.q("UPDATE guild_credits SET char_key = ? WHERE char_key = ?", key, old),
      this.q("UPDATE guild_claims SET char_key = ? WHERE char_key = ?", key, old),
      this.q("UPDATE guilds SET leader = ? WHERE leader = ?", key, old),
      this.q("UPDATE market SET seller = ?, seller_name = ? WHERE seller = ?", key, name, old),
      this.q("UPDATE market_box SET owner = ? WHERE owner = ?", key, old),
      this.q("UPDATE board SET author = ?, author_name = ? WHERE author = ?", key, name, old),   // 마을 게시판 글(ledger-board.js)
      this.q("UPDATE global_gift_claims SET char_key = ? WHERE char_key = ?", key, old),
      this.q("UPDATE abyss_claims SET char_key = ? WHERE char_key = ?", key, old),
      this.q("UPDATE honor_claims SET char_key = ? WHERE char_key = ?", key, old),
      this.q("UPDATE trade_moves SET owner = ? WHERE owner = ?", key, old),
      this.q("UPDATE trade_moves SET receiver = ? WHERE receiver = ?", key, old),
      this.q("UPDATE trades SET a = ? WHERE a = ?", key, old),
      this.q("UPDATE trades SET b = ? WHERE b = ?", key, old),
    ];
    for (const t of BOARDS) {
      for (const r of await this.rows(`SELECT week, list FROM ${t}`)) {
        const rows = JSON.parse(r.list);
        if (!rows.some((x) => x && x.key === old)) continue;
        list.push(this.q(`UPDATE ${t} SET list = ? WHERE week = ?`, JSON.stringify(rows.map((x) => (x && x.key === old ? { ...x, key, name } : x))), r.week));
      }
    }
    return list;
  },
  // 이름을 바꾼 뒤 — 접속 표시 · 순위 기억을 비운다(다음에 새 이름으로 다시 읽는다)
  renameDone(old, key) {
    this.live.delete(old);
    this.live.delete(key);
    this.abyssMemo?.clear();
    this.honorMemo?.clear();
    this.honorFin?.clear();
  },
  // 이름 변경권 — 저장된 가방(bag.nt)에서 한 장을 쓴다. 기록을 고치므로 거래처럼 차례(ts)를 올린다
  async fn_rpg_srv_rename(a) {
    const c = await this.authChar(a.p_name, a.p_token);
    if (!c) return { ok: false, err: "token" };
    const name = cleanName(a.p_new_name), key = rpgKey(name);
    if (nameBad(name)) return { ok: false, err: "name" };
    if (c.name === name) return { ok: false, err: "same" };
    const bag = c.data && c.data.bag ? c.data.bag : {};
    const have = Math.floor(Number(bag.nt) || 0);
    if (!c.admin && have < 1) return { ok: false, err: "ticket" };
    if (c.trade_id) {
      const t = await this.first("SELECT state, until FROM trades WHERE id = ?", c.trade_id);
      if (t && t.state === "open" && t.until > this.now()) return { ok: false, err: "trade" };
    }
    if (key !== c.name_key && (await this.first("SELECT 1 AS x FROM chars WHERE name_key = ?", key))) return { ok: false, err: "taken" };
    const ts = (c.trade_seq || 0) + 1;
    const data = { ...c.data, ts, bag: { ...bag, nt: c.admin ? have : Math.min(RENAME.max, have - 1) } };
    await this.batch(await this.renameRows(c, key, name, data, { keepTok: true, ts }));
    this.renameDone(c.name_key, key);
    return { ok: true, name, ts };
  },
};
