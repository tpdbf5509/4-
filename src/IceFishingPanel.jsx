import { useEffect, useRef, useState } from "react";
import { biteWait, reelBeat, rollCatch } from "./game/iceFishing.js";
import { FISH, FISHING, FISHING_LOOT } from "./game/iceFishingData.js";
import { Coin } from "./ui/icons.jsx";
import { OnyxIcon } from "./ShopPanel.jsx";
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

export default function IceFishingPanel({ state, dispatch, onBack }) {
  const { cast, result } = state;
  const clock = useRef(0);
  const gauge = useRef(null);
  const back = useRef(null);
  const [readyAt, setReadyAt] = useState(null);
  const ready = !!cast && readyAt === cast.beatAt;
  const beat = cast && reelBeat(cast, cast.beatAt);
  const nextMark = FISHING.donationMarks.find((mark) => mark > state.donated);

  useEffect(() => () => dispatch({ type: "cancel" }), [dispatch]);
  useEffect(() => { back.current.focus(); }, []);

  useEffect(() => {
    if (!cast) return;
    let lastTime = null;
    let announced = false;
    let frame;
    function advance(time) {
      if (lastTime !== null) clock.current += time - lastTime;
      lastTime = time;
      const { progress } = reelBeat(cast, clock.current);
      gauge.current?.style.setProperty("--reel-progress", `${Math.max(0, Math.min(1, progress)) * 100}%`);
      if (progress >= 1) {
        dispatch({ type: "tick", now: clock.current });
        return;
      }
      if (progress >= 0 && !announced) {
        announced = true;
        setReadyAt(cast.beatAt);
      }
      frame = requestAnimationFrame(advance);
    }
    const visibility = () => { lastTime = null; };
    const space = (event) => {
      if (event.code !== "Space") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!event.repeat) dispatch({ type: "reel", now: clock.current });
    };
    frame = requestAnimationFrame(advance);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("keydown", space, true);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("keydown", space, true);
    };
  }, [cast, dispatch]);

  function startCast() {
    dispatch({ type: "cast", now: clock.current, wait: biteWait(Math.random()), catch: rollCatch() });
  }

  return (
    <section className="shop ice-fishing" aria-label="얼음 낚시터">
      <header className="shop-top">
        <div className="shop-title"><b>얼음 낚시터</b><span>이번 접속의 테스트 보상</span></div>
        <button ref={back} type="button" className="shop-btn" onClick={onBack}>일람으로</button>
      </header>
      <div className="shop-body ice-fishing-body">
        <div className={`ice-fishing-lake${ready ? " is-biting" : ""}`}>
          <div className="ice-fishing-hole" aria-hidden="true" />
          <FishingArt className="ice-fishing-rod" id="rod" />
          {result?.item && <div className="ice-fishing-catch"><CatchIcon item={result.item} /></div>}
        </div>
        <div className="ice-fishing-timing">
          <p role="status">
            {ready ? `입질! 금빛 구간에서 누르세요 · ${cast.hits}/${cast.catch.tier.hits}회`
              : cast ? (cast.hits ? "다음 입질을 준비하세요." : "찌가 움직일 때까지 기다리세요.")
                : result?.missed ? "입질을 놓쳤습니다."
                  : result?.item ? `${result.item.name} 획득!`
                    : "미끼를 장착해 얼음 구멍에 낚싯대를 드리우세요."}
          </p>
          {cast && <div className="ice-fishing-bar" ref={gauge} aria-hidden="true">
            {ready && <span className="ice-fishing-target" style={{ left: `${beat.start * 100}%`, width: `${(beat.end - beat.start) * 100}%` }} />}
            {ready && <span className="ice-fishing-marker" />}
          </div>}
          <div className="ice-fishing-actions">
            {cast ? <>
              <button type="button" className="shop-btn main" disabled={!ready}
                onClick={() => dispatch({ type: "reel", now: clock.current })}>낚아채기 <kbd>Space</kbd></button>
              <button type="button" className="shop-btn" onClick={() => dispatch({ type: "cancel" })}>낚싯대 거두기</button>
            </> : <button type="button" className="shop-btn main" disabled={!state.bait} onClick={startCast}>미끼 1개로 낚시 시작</button>}
          </div>
        </div>
        <div className="ice-fishing-wallet" aria-label="테스트 재화">
          <span><Coin />코인 {state.coins}</span>
          <span><OnyxIcon />오닉스 {state.onyx}</span>
          <span><FishingArt id="bait" />미끼 {state.bait}</span>
          <span><FishingArt id="sock" />양말 {state.socks}</span>
        </div>
        <div className="ice-fishing-shop">
          <FishingArt id="bait-box" />
          <h3 className="shop-h">미끼 {FISHING.baitPack}개 구매</h3>
          <div className="ice-fishing-actions">
            <button type="button" className="shop-btn" disabled={state.coins < FISHING.baitPrices.coins}
              onClick={() => dispatch({ type: "buy", currency: "coins" })}>{FISHING.baitPrices.coins} 코인</button>
            <button type="button" className="shop-btn" disabled={state.onyx < FISHING.baitPrices.onyx}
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
      </div>
    </section>
  );
}
