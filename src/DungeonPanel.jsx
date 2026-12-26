/* 던전 창 — 강화석 · 방어구 · 룬 던전(12월 11일 사용자 「가독성과 접근성」).
   종류별 탭 · 던전마다 칸 하나(이름 · 몬스터 · 보스 · 보상 · 입장료 · 빈 자리를 줄마다 나눠 다 보인다) · 막힌 이유를 버튼 옆에 모두 적는다.
   아이콘 단추로 어디서든 열어 볼 수 있고, 입장은 그대로 던전 관리인 곁에서만 한다(rpg.js whyDungeon). 광장이면 관리인에게 걸어가는 단추를 준다 */
import { useState } from "react";
import { DUNGEON, DG_BY_ID, DG_GROUPS } from "./game/dungeonData.js";
import { ARMOR_SLOTS, ARMOR_GRADES } from "./game/armorData.js";
import { MAT_BY_ID } from "./game/itemData.js";
import { RUNES } from "./game/runeData.js";
import { MOB, whyDungeon, dgNear } from "./game/rpg.js";

const won = (n) => (n >= 10000 && n % 10000 === 0 ? `${n / 10000}만` : n.toLocaleString("ko-KR"));
const NEAR_WHY = "던전 관리인 곁에서만 들어갈 수 있습니다";
const TAB_KEY = "flg:dgTab";
const GROUP_NOTE = {   // 탭마다 그 종류에만 해당하는 규칙 한두 줄
  0: () => ["보스를 잡으면 강화석을 받습니다. 높은 던전일수록 좋은 강화석을 줍니다."],
  1: () => [`그 부위 방어구 하나를 받습니다. 등급 확률은 ${ARMOR_GRADES.map((q) => `${q.name} ${q.drop}%`).join(" · ")}입니다.`],
  2: () => ["룬 하나를 받습니다. 던전마다 나오는 룬이 다릅니다.", "안에서는 자동 회복이 없고 물약은 룬 던전용 체력의 물약만 쓸 수 있습니다. 스킬로 직접 하는 회복과 보호막은 됩니다."],
};
const prizeOf = (d) => (d.reward.rune ? `룬 하나 · ${d.reward.rune.map((i) => RUNES[i].name).join(" · ")}`
  : d.reward.armor ? `${ARMOR_SLOTS.find((q) => q.id === d.reward.armor).name} 하나`
    : `${MAT_BY_ID[d.reward.id].name} ${d.reward.n}개`);

export default function DungeonPanel({ me, names, act, onClose }) {
  const h = me.self;
  const [tab, setTab] = useState(() => {
    const saved = Number(localStorage.getItem(TAB_KEY));
    return saved >= 0 && saved < DG_GROUPS.length ? saved : 0;
  });
  const pick = (i) => { setTab(i); try { localStorage.setItem(TAB_KEY, String(i)); } catch { /* 저장 못 해도 탭은 바뀐다 */ } };
  const near = dgNear(h);
  const crew = me.crew || [];
  const ticket = (h.bag?.m?.dungeon_ticket || 0) > 0;
  const goNpc = () => { act("mv", { x: DUNGEON.npc.x, y: DUNGEON.npc.y + 50, m: "plaza" }); onClose(); };
  const grp = DG_GROUPS[tab];

  return (
    <div className="rpg-stat rpg-win dg-win" role="dialog" aria-label="던전">
      <div className="rpg-stat-head">
        <b>던전</b>
        <span>끝낸 던전 <em>{me.rec.dg || 0}</em></span>
      </div>
      {!near && (
        <div className="dg-far" role="status">
          <span>입장은 광장 아래쪽 던전 입구의 <b>던전 관리인</b> 곁에서 합니다.</span>
          {h.map === "plaza" && <button type="button" className="rpg-win-btn" onClick={goNpc}>관리인에게 가기</button>}
        </div>
      )}
      <div className="shop-tabs dg-tabs" role="tablist">
        {DG_GROUPS.map((q, i) => (
          <button key={q.name} type="button" role="tab" aria-selected={tab === i} className={tab === i ? "on" : ""} onClick={() => pick(i)}>{q.name}</button>
        ))}
      </div>
      <ul className="dg-rules">
        {(GROUP_NOTE[tab] || (() => []))().map((t) => <li key={t}>{t}</li>)}
        <li>무리를 모두 잡으면 보스가 나옵니다. {Math.round(DUNGEON.time / 60)}분 안에 보스를 잡으면 안에 있는 사람이 저마다 보상을 받습니다.</li>
      </ul>
      <div className="dg-list">
        {grp.ids.map((id) => {
          const d = DG_BY_ID[id];
          const why = whyDungeon(h, d.id, me.runs).filter((w) => w !== NEAR_WHY);
          const tWhy = whyDungeon(h, d.id, me.runs, true).filter((w) => w !== NEAR_WHY);
          const low = h.lv < d.lv[0];
          return (
            <section key={d.id} className="dg-card" aria-label={d.name}>
              <div className="dg-card-head">
                <b>{d.name}</b>
                <span className={low ? "warn" : ""}>몬스터 {d.lv[0]}~{d.lv[1]}레벨</span>
              </div>
              <dl className="dg-info">
                <dt>보상</dt><dd className="dg-prize">{prizeOf(d)}</dd>
                <dt>몬스터</dt><dd>{MOB[d.mob].name} · 무리 {d.waves.length}번</dd>
                <dt>보스</dt><dd>{MOB[d.boss.type].boss.name}</dd>
                <dt>입장료</dt><dd>{won(d.fee)}코인</dd>
                <dt>빈 자리</dt><dd>{me.free[d.id]} / {DUNGEON.slots}</dd>
              </dl>
              <div className="dg-act">
                <button type="button" className="btn-main" disabled={!near || why.length > 0}
                  onClick={() => { act("dg", { op: "enter", id: d.id }); onClose(); }}>입장</button>
                {ticket && <button type="button" className="btn-ghost" disabled={!near || tWhy.length > 0}
                  onClick={() => { act("dg", { op: "enter", id: d.id, ticket: true }); onClose(); }}>입장권 사용</button>}
                {why.length > 0 && <span className="dg-why">{why.join(" · ")}</span>}
              </div>
            </section>
          );
        })}
      </div>
      <p className="dg-foot">
        들어가는 사람이 입장료를 냅니다. 같은 파티로 광장에 있는 사람이 함께 들어갑니다. 실패하면 입장료는 돌려받지 못합니다.
        300레벨부터 가장 높은 입장자 레벨 ÷ 300배로 몬스터 체력이 늘어납니다.
      </p>
      <p className="dg-foot">함께 들어갈 사람 {crew.length}명 · {crew.map((pi) => names[pi] || "모험가").join(", ")}</p>
    </div>
  );
}
