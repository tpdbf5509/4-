import { useEffect, useRef, useState } from "react";
import { reelBeat } from "./game/iceFishing.js";
import { FISH, FISHING, FISHING_LOOT, FISH_TIERS } from "./game/iceFishingData.js";
import { Coin } from "./ui/icons.jsx";
import { OnyxIcon, Tabs } from "./ShopPanel.jsx";
import { SockLine, OrnShop, TitleShop, WeaponShop, SkinShop, ShopList } from "./XmasShop.jsx";
import "./ui/ice-fishing.css";

const ART = "/assets/game/rpg/ice-fishing/";

function FishingArt({ id, ...props }) {
  return <img src={`${ART}${id}.webp`} alt=""
    onError={(event) => { event.currentTarget.hidden = true; }} {...props} />;
}

function CatchIcon({ item }) {
  if (item.icon === "coin") return <Coin />;
  if (item.icon === "armor") return <img src="/assets/game/rpg/armor/body-0.webp" alt="" />;
  if (item.icon === "ornament") return <span className="winter-reward-art winter-reward-ornament" />;
  return <FishingArt id={item.id} />;
}

export function IceFishingHud({ state, dispatch, getTime, onLeave, touch, shopOpen }) {
  const { cast, result } = state;
  const gauge = useRef(null);
  const [readyAt, setReadyAt] = useState(null);
  const ready = !!cast && readyAt === cast.beatAt;
  const beat = cast && reelBeat(cast, cast.beatAt);

  useEffect(() => {
    if (!cast) return;
    let announced = false;
    let frame;
    function advance() {
      const { progress } = reelBeat(cast, getTime());
      gauge.current?.style.setProperty("--reel-progress", `${Math.max(0, Math.min(1, progress)) * 100}%`);
      if (progress >= 0 && !announced) {
        announced = true;
        setReadyAt(cast.beatAt);
      }
      if (progress < 1) frame = requestAnimationFrame(advance);
    }
    const space = (event) => {
      if (event.code !== "Space" || event.target?.closest?.("button, input, textarea, [contenteditable]")) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!event.repeat) dispatch({ type: "reel", now: getTime() });
    };
    frame = requestAnimationFrame(advance);
    window.addEventListener("keydown", space, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", space, true);
    };
  }, [cast, dispatch, getTime]);

  return (
    <section className="ice-fishing-hud" aria-label="얼음 낚시 조작" hidden={shopOpen}>
      <div className="ice-fishing-hud-head">
        <strong>얼음 낚시터</strong>
        <span><FishingArt id="bait" />미끼 {state.bait}개</span>
        <button type="button" className="btn-ghost" onClick={onLeave}>광장으로</button>
      </div>
      <div className="ice-fishing-status" role="status">
        {result?.item && <CatchIcon item={result.item} />}
        {ready ? `입질! 금빛 구간에서 ${touch ? "터치" : "Space"} · ${cast.hits}/${cast.catch.tier.hits}회`
          : cast ? (cast.hits ? "다음 입질을 준비하세요." : "찌가 움직일 때까지 기다리세요.")
            : result?.missed ? "입질을 놓쳤습니다."
              : result?.moved ? "이동해서 낚싯대를 거뒀습니다."
                : result?.item ? `${result.item.name} 획득!`
                  : state.bait ? `원형 물웅덩이를 ${touch ? "터치" : "클릭"}해 찌를 던지세요.` : "오른쪽 낚시 상점에서 미끼를 먼저 사세요."}
      </div>
      {cast && <div className="ice-fishing-controls">
        <div className="ice-fishing-bar" ref={gauge} aria-hidden="true">
          {ready && <span className="ice-fishing-target" style={{ left: `${beat.start * 100}%`, width: `${(beat.end - beat.start) * 100}%` }} />}
          {ready && <span className="ice-fishing-marker" />}
        </div>
        <div className="ice-fishing-actions">
          <button type="button" className="btn-ghost" disabled={!ready}
            onClick={() => dispatch({ type: "reel", now: getTime() })}>낚아채기</button>
          <button type="button" className="btn-ghost" onClick={() => dispatch({ type: "cancel" })}>낚싯대 거두기</button>
        </div>
      </div>}
    </section>
  );
}

/* 낚시 상점 — 얼음 낚시터 안 상점 NPC(rpg.js fishShop)에게 말을 걸면 열린다. 미끼 · 바구니와 양말 상점 두 탭 */
export default function IceFishingPanel({ state, dispatch, onClose, wallet, bag, titles, hero, onXmas }) {
  const [tab, setTab] = useState("bait");
  const can = (cur) => wallet.admin || wallet[cur] >= FISHING.baitPrices[cur];
  const shown = (n) => (wallet.admin ? "무제한" : Number(n || 0).toLocaleString("ko-KR"));
  const nextMark = FISHING.donationMarks.find((mark) => mark > state.donated);
  return (
    <section className="shop ice-fishing" role="dialog" aria-label="낚시 상점">
      <header className="shop-top">
        <div className="shop-title"><b>낚시 상점</b><span>미끼와 바구니는 캐릭터에 저장됩니다</span></div>
        <button type="button" className="shop-x" aria-label="낚시 상점 닫기" onClick={onClose}>×</button>
      </header>
      {bag && onXmas && <Tabs tabs={[["bait", "미끼 · 바구니"], ["sock", "양말 상점"]]} on={tab} set={setTab} />}
      {tab === "sock" && bag && onXmas ? <div className="shop-body ice-fishing-body">
        <SockLine bag={bag} admin={wallet.admin} />
        <ShopList>
          <OrnShop bag={bag} admin={wallet.admin} onXmas={onXmas} />
          <TitleShop bag={bag} titles={titles} admin={wallet.admin} onXmas={onXmas} />
          <WeaponShop bag={bag} admin={wallet.admin} onXmas={onXmas} />
          <SkinShop hero={hero} admin={wallet.admin} onXmas={onXmas} />
        </ShopList>
      </div> : <div className="shop-body ice-fishing-body">
        <div className="ice-fishing-wallet" aria-label="테스트 재화">
          <span><Coin />{shown(wallet.coins)}</span>
          <span><OnyxIcon />{shown(wallet.onyx)}</span>
          <span><FishingArt id="bait" />{state.bait}</span>
          <span title="양말"><FishingArt id="sock" />{shown(wallet.socks)}</span>
        </div>
        <div className="ice-fishing-shop">
          <FishingArt id="bait-box" />
          <h3 className="shop-h">미끼 {FISHING.baitPack}개 구매</h3>
          <div className="ice-fishing-actions">
            <button type="button" className="shop-btn" disabled={!can("coins")}
              onClick={() => dispatch({ type: "buy", currency: "coins" })}>{FISHING.baitPrices.coins} 코인</button>
            <button type="button" className="shop-btn" disabled={!can("onyx")}
              onClick={() => dispatch({ type: "buy", currency: "onyx" })}>{FISHING.baitPrices.onyx} 오닉스</button>
          </div>
        </div>
        <h3 className="shop-h">물고기 바구니</h3>
        <p>어부에게 {state.donated}마리 기부{nextMark && ` · ${nextMark}마리에 오닉스 ${FISHING.donationOnyx}개`}
          {state.star && " · 크리스마스 트리 별 획득"}</p>
        {FISH.filter((fish) => state.basket[fish.id]).map((fish) => (
          <div className="ice-fishing-fish" key={fish.id}>
            <FishingArt id={fish.id} />
            <div><b>{fish.name} ×{state.basket[fish.id]}</b><small>{fish.tier.name} · 양말 {fish.tier.socks}개</small></div>
            <div className="ice-fishing-actions">
              <button type="button" className="shop-btn" onClick={() => dispatch({ type: "donate", id: fish.id })}>1마리 기부</button>
              <button type="button" className="shop-btn" onClick={() => dispatch({ type: "exchange", id: fish.id })}>양말 교환</button>
            </div>
          </div>
        ))}
        {FISHING_LOOT.filter((item) => state.extras[item.id]).map((item) => (
          <div className="ice-fishing-extra" key={item.id}><CatchIcon item={item} /><span>{item.name} ×{state.extras[item.id]}</span></div>
        ))}
      </div>}
    </section>
  );
}

// 물고기 획득 연출 — 낚은 것을 판 가운데에 크게 띄웠다가 저절로 걷는다(누르면 바로 닫힘).
// 등급이 높을수록 빛이 강해지고, 전설 · 초월만 빛줄기가 돈다.
export const CATCH_SHOW_MS = 2800;   // 크게 보여 주는 시간
export function IceFishingCatch({ item, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, CATCH_SHOW_MS);
    return () => clearTimeout(t);
  }, [item, onDone]);
  const tier = item.kind === "fish" ? item.tier : null;
  const rank = tier ? Math.max(0, FISH_TIERS.findIndex((t) => t.name === tier.name)) : 0;
  return (
    <div className={`ice-catch rank-${rank}`} role="status" aria-live="polite" onClick={onDone}>
      <div className="ice-catch-card">
        <span className="ice-catch-glow" aria-hidden="true" />
        <span className="ice-catch-art"><CatchIcon item={item} /></span>
        {tier && <em className="ice-catch-tier">{tier.name}</em>}
        <b>{item.name}</b>
        <small>{tier ? "획득했습니다" : "건져 올렸습니다"}</small>
      </div>
    </div>
  );
}
