/* 「아이템 획득」 창(11월 27일 사용자 참고 사진) — 월드보스 · 던전 보스 보상을 아이콘 칸으로 한 줄에 보여 준다.
   판정이 보낸 loot 소식(rpg.js lootShow)을 그대로 그리기만 한다. 색은 hud2 와 같은 어두운 월넛 · 크림 · 바랜 금색 */
import { useEffect, useState } from "react";
import { Coin } from "./ui/icons.jsx";
import { OnyxIcon } from "./ShopPanel.jsx";
import EquipmentArt from "./EquipmentArt.jsx";
import { ONYX } from "./game/onyxData.js";
import { MAT_BY_ID } from "./game/itemData.js";
import { armorName, armorArt } from "./game/armorData.js";
import { WORLD_BOSS_WEAPONS } from "./game/worldBossData.js";
import { specialArt, POTION_BY_ID } from "./game/shop.js";
import { RuneIcon, RuneDefs } from "./RunePanel.jsx";
import { RUNES } from "./game/runeData.js";
import { XMAS_ITEMS } from "./game/santaBossData.js";
import { XMAS_ACCS, xmasAccArt } from "./game/christmasData.js";
import { XMAS_WEAPONS } from "./game/xmasGearData.js";
import { POTION_ICON_SHEET, POTION_ICONS, potionIconOf, iconStyle } from "./game/skillIconData.js";

const won = (n) => Number(n || 0).toLocaleString("ko-KR");
// 칸 하나 — 이름과 그림
function cell(x) {
  if (x.k === "coin") return { name: "코인", ico: <Coin /> };
  if (x.k === "onyx") return { name: ONYX.name, ico: <OnyxIcon />, hot: true };
  if (x.k === "material") {
    const m = MAT_BY_ID[x.id];
    return { name: m ? m.name : x.id, ico: m && m.img ? <img src={m.img} alt="" /> : <i className="loot-dot" style={{ background: m ? m.color : "#888" }} /> };
  }
  if (x.k === "potion") {
    const p = POTION_BY_ID[x.id];
    return { name: p ? p.name : x.id, ico: <b className="rpg-ico" style={iconStyle(POTION_ICON_SHEET, POTION_ICONS[potionIconOf(x.id)])} /> };
  }
  if (x.k === "weapon") {
    const w = WORLD_BOSS_WEAPONS.find((q) => q.id === x.id) || XMAS_WEAPONS.find((q) => q.id === x.id);
    const art = w ? specialArt(w) : null;
    return { name: w ? w.name : x.id, ico: art ? <EquipmentArt src={art} /> : <b className="rpg-ico" style={iconStyle(POTION_ICON_SHEET, POTION_ICONS.weapon)} /> };
  }
  if (x.k === "rune") {   // 룬 던전(12월 11일)
    const R = RUNES[x.id];
    return { name: R ? `${R.name} +${x.l || 0}` : "룬", ico: <RuneIcon k={R ? x.id : null} size={40} glow />, hot: true };
  }
  if (x.k === "xmas") {   // 산타 보스 보상 — 크리스마스 이벤트 보관함 물품
    const it = XMAS_ITEMS[x.id], ic = it?.icon || "";
    return { name: it ? it.name : x.id, ico: ic === "bait" || ic === "ornament" ? <span className={`winter-reward-art winter-reward-${ic}`} /> : <span className="loot-emoji">{ic}</span>, hot: x.id === "rune" || x.id === "acc" };
  }
  if (x.k === "xacc") {   // 산타 장신구 — 다섯 가운데 뽑힌 하나(christmas.js grantXmasAcc)
    const a = XMAS_ACCS.find((q) => q.id === x.id);
    return { name: a ? a.name : "산타 장신구", ico: <img className="loot-xacc" src={xmasAccArt(x.id)} alt="" />, hot: true };
  }
  if (x.k === "armor") {
    const gr = x.g ?? 3;
    return { name: armorName(x.id, gr, x.set), ico: <EquipmentArt src={armorArt(x.id, gr, x.set)} /> };
  }
  return { name: x.id || "", ico: <i className="loot-dot" /> };
}

/* 크리스마스 한정 룬 룰렛(12월 11일 사용자) — 후보 룬이 번갈아 돌다 점점 느려져 뽑힌 룬에서 멈춘다.
   결과는 판정이 이미 정했다(x.id). 돌기만 화면에서 한다 */
const ROLL_STEPS = [60, 60, 60, 70, 70, 80, 90, 110, 130, 160, 200, 250, 320];
function RuneRoll({ x }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (step >= ROLL_STEPS.length) return undefined;
    const id = setTimeout(() => setStep(step + 1), ROLL_STEPS[step]);
    return () => clearTimeout(id);
  }, [step]);
  const done = step >= ROLL_STEPS.length;
  const left = ROLL_STEPS.length - step;           // 마지막 칸이 뽑힌 룬이 되게 거꾸로 센다
  const pos = x.roll.indexOf(x.id);
  const k = done ? x.id : x.roll[(pos + left) % x.roll.length];
  return (
    <li className={`hot loot-roll ${done ? "done" : ""}`}>
      <span className="loot-ico"><RuneIcon k={k} size={40} glow={done} /></span>
      <small>{done ? RUNES[x.id].name : "룰렛"}</small>
    </li>
  );
}

export default function LootPanel({ loot, onClose }) {
  if (!loot) return null;
  return (
    <>
      <div className="rpg-menu-back" onClick={onClose} />
      <div className="loot-win" role="dialog" aria-label={loot.title}>
        <div className="loot-head">
          <b>{loot.title}</b>
          {loot.sub && <span>{loot.sub}</span>}
        </div>
        {loot.items.some((x) => x.k === "rune") && <RuneDefs />}
        <ul className="loot-list">
          {loot.items.map((x, i) => {
            if (x.k === "rune" && Array.isArray(x.roll) && x.roll.includes(x.id)) return <RuneRoll key={i} x={x} />;
            const c = cell(x);
            return (
              <li key={i} className={c.hot ? "hot" : ""}>
                <span className="loot-ico">{c.ico}{x.n > 1 || x.k === "coin" ? <em>{won(x.n)}</em> : null}</span>
                <small>{c.name}</small>
              </li>
            );
          })}
        </ul>
        <button type="button" className="loot-ok" autoFocus onClick={onClose}>확인</button>
      </div>
    </>
  );
}
