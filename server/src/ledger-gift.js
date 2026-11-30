/* ── 모두에게 선물(11월 30일 사용자 — 관리자 명령어 /전체지급) ─────────────────────
   표 global_gifts(선물 한 건) · global_gift_claims(받은 캐릭터). 접속하지 않은 계정과 다른 서버 사람도 다음에 불러올 때(rpg_srv_load) 한 번씩 받는다.
   - rpg_gift_add: 관리자 계정만. 물약(p) · 재료(m) 하나를 n 개. 이 시각 이후에 만든 캐릭터는 받지 않는다(새 캐릭터는 선물 id 를 미리 받은 채 시작하는 것과 같다).
   - 불러올 때 아직 안 받은 선물을 가방에 넣고 받은 것으로 적는다. 기록을 고치므로 거래처럼 trade_seq · ts 를 올려 앞선 저장이 덮지 못하게 한다. */
import { POTIONS, POTION } from "../../src/game/shopData.js";
import { MAT_BY_ID, matMax } from "../../src/game/itemData.js";
import { isObj, txt } from "./ledger-util.js";

export const GIFT_SQL = [
  "CREATE TABLE IF NOT EXISTS global_gifts (id TEXT PRIMARY KEY, kind TEXT NOT NULL, item TEXT NOT NULL, n INTEGER NOT NULL, at INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS global_gift_claims (gift_id TEXT NOT NULL, char_key TEXT NOT NULL, PRIMARY KEY (gift_id, char_key))",
];
const N_MAX = 99;   // 한 건에 줄 수 있는 개수 — 물약 한 종류 한도(POTION.stackMax)와 같다
const POTION_IDS = new Set(POTIONS.map((p) => p.id));

// 기록 data 의 가방에 선물 한 건을 넣는다 — 넣은 개수를 돌려준다(가방이 없거나 가득이면 0)
export function applyGift(data, gift) {
  const bag = isObj(data.bag) ? data.bag : null;
  if (!bag) return 0;
  const key = gift.kind === "p" ? "p" : "m";
  const have = Math.max(0, Math.floor(Number(bag[key] && bag[key][gift.item]) || 0));
  const cap = gift.kind === "p" ? POTION.stackMax : matMax(gift.item);
  const put = Math.max(0, Math.min(gift.n, cap - have));
  if (put > 0) { bag[key] = { ...(isObj(bag[key]) ? bag[key] : {}), [gift.item]: have + put }; bag.v = (Number(bag.v) || 0) + 1; }
  return put;
}

export const giftMethods = {
  async giftReady() {
    if (this.giftMade) return;
    await this.batch(GIFT_SQL.map((s) => this.q(s)));
    this.giftMade = true;
  },
  async fn_rpg_gift_add(a) {
    const c = await this.authChar(a.p_name, a.p_token);
    if (!c) return { ok: false, err: "token" };
    if (!c.admin) return { ok: false, err: "admin" };
    const kind = a.p_kind === "p" || a.p_kind === "m" ? a.p_kind : "";
    const item = txt(a.p_item) || "";
    const n = Math.floor(Number(a.p_n));
    if (!kind || !(kind === "p" ? POTION_IDS.has(item) : !!MAT_BY_ID[item]) || !(n >= 1 && n <= N_MAX)) return { ok: false, err: "item" };
    await this.giftReady();
    const id = `g${this.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
    await this.run("INSERT INTO global_gifts (id, kind, item, n, at) VALUES (?, ?, ?, ?, ?)", id, kind, item, n, this.now());
    return { ok: true, id };
  },
  // 불러올 때 아직 안 받은 선물을 넣는다 — 바뀐 기록을 돌려준다(없으면 그대로)
  async giftApply(c) {
    await this.giftReady();
    const list = await this.rows("SELECT g.* FROM global_gifts g WHERE g.at > ? AND NOT EXISTS (SELECT 1 FROM global_gift_claims x WHERE x.gift_id = g.id AND x.char_key = ?) ORDER BY g.at", c.created_at, c.name_key);
    if (!list.length) return c.data;
    const data = JSON.parse(JSON.stringify(c.data));
    list.forEach((g) => applyGift(data, g));
    data.ts = (c.trade_seq || 0) + 1;
    await this.batch([
      this.q("UPDATE chars SET data = ?, trade_seq = trade_seq + 1, updated_at = ? WHERE name_key = ?", JSON.stringify(data), this.now(), c.name_key),
      ...list.map((g) => this.q("INSERT OR IGNORE INTO global_gift_claims (gift_id, char_key) VALUES (?, ?)", g.id, c.name_key)),
    ]);
    return data;
  },
};
