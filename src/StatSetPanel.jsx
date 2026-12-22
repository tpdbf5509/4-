/* 세팅 탭 — 스탯 창 안(12월 22일 사용자). 낀 룬과 입은 방어구를 칸에 저장하고 불러온다. 판정은 rpg.js rpgStatSet, 수치는 statSet.js */
import { useState } from "react";
import { OnyxIcon } from "./ShopPanel.jsx";
import { RuneDefs, RuneIcon } from "./RunePanel.jsx";
import EquipmentArt from "./EquipmentArt.jsx";
import { RUNES, RUNE_SLOTS } from "./game/runeData.js";
import { ARMOR_SLOTS, armorArt, armorName } from "./game/armorData.js";
import { STAT_SET, statSets, gearNow, gearFind } from "./game/statSet.js";
import { oxOf } from "./game/onyxData.js";

// 룬 넷 · 방어구 넷 — 빈 자리는 점선, 가방에 없는 것은 흐린 물음표
function Gear({ bag, q }) {
  const f = gearFind(bag, q);
  const cell = (key, has, own, name, ico) => (
    <span key={key} className={`stat-set-cell ${has ? "" : "empty"}`} title={!has ? `${name} 비어 있음` : own ? name : `${name} 가방에 없음`}>{own ? ico : has ? "?" : null}</span>
  );
  return (
    <span className="stat-set-gear">
      {q.r.map((u, i) => { const x = f.r[i]; return cell(`r${i}`, u, x, x ? `${RUNES[x.k].name} +${x.l}` : `룬 ${RUNE_SLOTS[i]} 칸`, x && <RuneIcon k={x.k} size={24} lv={x.l} />); })}
      <i aria-hidden="true" />
      {q.a.map((k, i) => { const x = f.a[i]; return cell(`a${i}`, k, x, x ? armorName(x.s, x.g, x.set) : ARMOR_SLOTS[i].name, x && <EquipmentArt src={armorArt(x.s, x.g, x.set)} />); })}
    </span>
  );
}

export default function StatSetPanel({ hero, act }) {
  const [ask, setAsk] = useState(null);            // 한 번 더 묻는 중 — { op, i }
  const { bag } = hero;
  const { n, l } = statSets(bag);
  const now = gearNow(bag), bare = !now.r.some(Boolean) && !now.a.some(Boolean);
  const poor = !hero.admin && oxOf(bag) < STAT_SET.price;
  const go = (op, i) => { act("sset", { op, i }); setAsk(null); };
  return (
    <div className="stat-sets">
      <RuneDefs />
      <p className="rpg-stat-rule">지금 낀 룬과 방어구를 칸에 저장하고 한 번에 바꿔 낍니다. 가방에 없는 것은 빈 자리로 둡니다. 결투 중에는 불러올 수 없습니다.</p>
      <div className="stat-set-now"><b>지금 장착</b><Gear bag={bag} q={now} /></div>
      <div className="rpg-stat-list">
        {Array.from({ length: STAT_SET.max }, (_, i) => {
          const q = l[i], same = !!q && JSON.stringify(q) === JSON.stringify(now), asking = ask && ask.i === i;
          const text = asking ? (ask.op === "buy" ? `오닉스 ${STAT_SET.price}개를 씁니다` : "저장한 것을 지금 장착으로 바꿉니다") : i >= n ? "잠긴 칸" : q ? "" : "빈 칸";
          return (
            <div key={i} className={`stat-set-row ${i >= n ? "locked" : ""}`}>
              <span className="rpg-stat-name">
                <b>세팅 {i + 1}{same && <small> 지금과 같음</small>}</b>
                {text ? <em>{text}</em> : <Gear bag={bag} q={q} />}
              </span>
              <span className="stat-set-acts">
                {asking ? <>
                  <button type="button" className="shop-btn" onClick={() => setAsk(null)}>취소</button>
                  <button type="button" className="shop-btn main" onClick={() => go(ask.op, i)}>{ask.op === "buy" ? "열기" : "덮어쓰기"}</button>
                </> : i === n ? (
                  <button type="button" className="shop-btn" disabled={poor} title={poor ? "오닉스가 모자랍니다" : undefined} onClick={() => setAsk({ op: "buy", i })}>
                    <OnyxIcon />{STAT_SET.price} 칸 열기
                  </button>
                ) : i < n && <>
                  <button type="button" className="shop-btn" disabled={same || bare} onClick={() => (q ? setAsk({ op: "save", i }) : go("save", i))}>저장</button>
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
