/* 세팅 탭 — 스탯 창 안(12월 22일 사용자). 찍은 스탯을 칸에 저장하고 불러온다. 판정은 rpg.js rpgStatSet, 수치는 statSet.js */
import { useState } from "react";
import { OnyxIcon } from "./ShopPanel.jsx";
import { STATS, STAT_IDS, statSpent } from "./game/rpg.js";
import { STAT_SET, statSets } from "./game/statSet.js";
import { oxOf } from "./game/onyxData.js";

const SHORT = { str: "물리", int: "마법", hp: "체력", crit: "치확", cdmg: "치피" };
const list = (l, hidden) => STATS.filter((t) => l[STAT_IDS.indexOf(t.id)] > 0)
  .map((t) => `${hidden && (t.id === "int" || t.id === "str") ? "공격력" : SHORT[t.id]} ${l[STAT_IDS.indexOf(t.id)]}`).join(" · ") || "찍은 스탯 없음";

export default function StatSetPanel({ hero, hidden, act }) {
  const [ask, setAsk] = useState(null);            // 한 번 더 묻는 중 — { op, i }
  const { n, l } = statSets(hero.bag);
  const now = STAT_IDS.map((k) => hero.st[k] || 0);
  const poor = !hero.admin && oxOf(hero.bag) < STAT_SET.price;
  const go = (op, i) => { act("sset", { op, i }); setAsk(null); };
  const asking = (op, i) => ask && ask.op === op && ask.i === i;
  return (
    <div className="stat-sets">
      <p className="rpg-stat-rule">지금 찍은 스탯을 칸에 저장하고 언제든 불러옵니다. 불러오면 저장한 대로 다시 찍힙니다. 결투 중에는 불러올 수 없습니다.</p>
      <p className="stat-set-now"><b>지금 스탯</b><span>{list(now, hidden)}</span></p>
      <div className="rpg-stat-list">
        {Array.from({ length: STAT_SET.max }, (_, i) => {
          const q = l[i], same = !!q && q.every((v, k) => v === now[k]);
          return (
            <div key={i} className={`stat-set-row ${i >= n ? "locked" : ""}`}>
              <span className="rpg-stat-name">
                <b>세팅 {i + 1}{same && <small> 지금과 같음</small>}</b>
                <em>{asking("save", i) ? "저장해 둔 세팅을 지금 스탯으로 바꿉니다" : asking("buy", i) ? `오닉스 ${STAT_SET.price}개를 씁니다`
                  : i >= n ? "잠긴 칸" : q ? list(q, hidden) : "빈 칸"}</em>
              </span>
              <span className="stat-set-acts">
                {ask && ask.i === i ? <>
                  <button type="button" className="shop-btn" onClick={() => setAsk(null)}>취소</button>
                  <button type="button" className="shop-btn main" onClick={() => go(ask.op, i)}>{ask.op === "buy" ? "열기" : "덮어쓰기"}</button>
                </> : i === n ? (
                  <button type="button" className="shop-btn" disabled={poor} title={poor ? "오닉스가 모자랍니다" : undefined} onClick={() => setAsk({ op: "buy", i })}>
                    <OnyxIcon />{STAT_SET.price} 칸 열기
                  </button>
                ) : i < n && <>
                  <button type="button" className="shop-btn" disabled={same || !statSpent(hero.st)} onClick={() => (q ? setAsk({ op: "save", i }) : go("save", i))}>저장</button>
                  <button type="button" className="shop-btn main" disabled={!q || same} onClick={() => go("load", i)}>불러오기</button>
                </>}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
