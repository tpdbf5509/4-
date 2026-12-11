import { useEffect, useRef, useState } from "react";
import { OnyxIcon } from "./ShopPanel.jsx";
import { Coin } from "./ui/icons.jsx";
import { TEST_MODE } from "./net/testMode.js";
import "./ui/winter-event.css";
import { SANTA, XMAS_ITEMS } from "./game/santaBossData.js";
import { SANTA_GIFT } from "./game/santaGiftData.js";

const EVENTS = [
  {
    id: "gifts", icon: "🎁", name: "산타 선물 상자",
    intro: "마을과 사냥터에 숨겨진 산타의 선물을 찾아보세요.",
    details: "광장과 에르덴 마을, 사냥터 곳곳에 상자 100개가 놓입니다. 상자를 누르거나 곁에서 말 걸기 키를 누르면 열립니다. 먼저 여는 사람이 가져가고 그 상자는 사라집니다. 상자는 매시 정각에 새로 놓입니다. 하루에 최대 50개를 열 수 있습니다. 누적 25·50·100·200·400개를 열 때마다 오닉스 100개를 한 번씩 받습니다.",
    rewards: [["coin", "코인"], ["onyx", "오닉스"], ["bait", "미끼"], ["ornament", "트리 장식"], ["🧪", "물약"], ["🔔", "산타 장신구"]],
  },
  {
    id: "fishing", icon: "🎣", name: "얼음 낚시",
    intro: "얼음 위에서 낚싯대를 드리우고, 입질에 맞춰 물고기를 낚아 보세요.",
    details: "미끼를 사용하고 입질 타이밍에 맞춰 입력하세요. 잡은 물고기는 어부에게 기부하거나 상점에서 크리스마스 양말로 교환할 수 있습니다. 100마리를 기부하면 트리 별을 받습니다.",
    rewards: [["🐟", "물고기"], ["onyx", "오닉스"], ["🧦", "양말"], ["⭐", "트리 별"]],
  },
  {
    id: "tree", icon: "🎄", name: "크리스마스 트리 꾸미기",
    intro: "트리에 장식을 달고, 꼭대기에 별을 올려 완성해 보세요.",
    details: "장식을 5·10·15·20개 달면 투구, 신발, 바지, 갑옷을 차례로 받습니다. 마지막으로 별을 달면 한정 칭호를 받습니다.",
    rewards: [["🛡️", "한정 방어구"], ["🏅", "한정 칭호"]],
  },
  {
    id: "boss", icon: "🎅", name: "산타 보스 처치",
    intro: "동료들과 함께 산타 보스에 도전하세요.",
    details: "산타 보스는 2시간마다 등장합니다. 보상 미끼는 얼음 낚시터에 들어가면 낚시 미끼로 옮겨집니다. 오닉스 20개 또는 크리스마스 양말 50개로 바로 소환할 수도 있습니다. 선물 폭탄과 눈덩이를 피하며 싸우세요. 체력이 절반 아래로 내려가면 썰매 돌진과 눈보라가 더해집니다. 등장 중에는 아래 버튼으로 바로 갈 수 있습니다. 한정 룬은 룰렛으로 장난꾸러기의 룬과 별 배달부의 룬 가운데 하나가 나옵니다.",
    rewards: [["💠", "한정 룬"], ["🔔", "산타 장신구"], ["onyx", "오닉스"], ["bait", "미끼"], ["ornament", "트리 장식"], ["🍪", "진저쿠키"]],
  },
];

function RewardIcon({ icon }) {
  if (icon === "onyx") return <OnyxIcon />;
  if (icon === "coin") return <Coin />;
  if (icon === "bait" || icon === "ornament") {
    return <span className={`winter-reward-art winter-reward-${icon}`} />;
  }
  return <span>{icon}</span>;
}

// 산타 보스 상태 한 줄 — santa = { on, left(밀리초), next(밀리초), phase }
function santaLine(santa) {
  const min = (ms) => Math.max(1, Math.ceil(ms / 60000));
  if (santa.on) return `산타 보스 출현 중 · 남은 시간 ${min(santa.left)}분`;
  if (santa.other) return `다른 월드보스가 성역에 있습니다 · 산타 보스 등장까지 ${min(santa.next)}분`;
  if (santa.busy) return "산타 보스 토벌이 끝나는 중입니다";
  return `산타 보스 등장까지 ${min(santa.next)}분`;
}

export default function WinterEventPanel({ onClose, onFishing, santa, onSanta, wallet, onSummon, gifts }) {
  const dialog = useRef(null);
  const [selected, setSelected] = useState(EVENTS[0]);

  useEffect(() => {
    const panel = dialog.current;
    panel.showModal();
    return () => panel.close();
  }, []);

  return (
    <dialog className="winter-album" ref={dialog} aria-labelledby="winter-album-title"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="winter-album-shell">
        <header className="winter-album-header">
          <h2 id="winter-album-title">겨울 이벤트 일람</h2>
          <button type="button" aria-label="이벤트 일람 닫기" onClick={onClose}>×</button>
        </header>
        <div className="winter-album-layout">
          <nav className="winter-album-nav" aria-label="겨울 이벤트 선택">
            {EVENTS.map((event) => (
              <button key={event.id} type="button" aria-pressed={selected.id === event.id} onClick={() => setSelected(event)}>
                <span aria-hidden="true">{event.icon}</span> {event.name}
              </button>
            ))}
          </nav>
          <section className={`winter-album-feature winter-album-${selected.id}`} aria-labelledby="winter-event-title" key={selected.id}>
            <div className="winter-album-content">
              {selected.id === "gifts" && TEST_MODE && gifts
                ? <span className={`winter-album-status winter-santa-status${gifts.left ? " on" : ""}`} aria-live="polite">{gifts.left == null ? "상자 정보를 불러오는 중" : `남은 상자 ${gifts.left}개 · ${Math.max(1, Math.ceil(gifts.next / 60000))}분 뒤 새로 놓입니다`}</span>
                : selected.id === "boss" && santa
                ? <span className={`winter-album-status winter-santa-status${santa.on ? " on" : ""}`} aria-live="polite">{santaLine(santa)}</span>
                : <span className="winter-album-status">이벤트 미리보기</span>}
              <h3 id="winter-event-title">{selected.name}</h3>
              <p>{selected.intro}</p>
              <h4>획득 가능 보상</h4>
              <ul className="winter-album-rewards">
                {selected.rewards.map(([icon, label]) => (
                  <li key={label}><span className="winter-reward-icon" aria-hidden="true"><RewardIcon icon={icon} /></span>{label}</li>
                ))}
              </ul>
              {selected.id === "boss" && wallet?.xm && Object.keys(XMAS_ITEMS).some((k) => wallet.xm[k] > 0) &&
                <p className="winter-santa-pouch">이벤트 보관함 · {Object.entries(XMAS_ITEMS).filter(([k]) => wallet.xm[k] > 0).map(([k, it]) => `${it.name} ${wallet.xm[k]}`).join(" · ")}</p>}
              {selected.id === "gifts" && TEST_MODE && gifts && (
                <div className="winter-gift-progress">
                  <p>오늘 연 상자 <b>{gifts.n}</b> / {SANTA_GIFT.dayMax} · 누적 <b>{gifts.t}</b>개</p>
                  <ol>{SANTA_GIFT.marks.map((need, i) => (
                    <li key={need} className={gifts.m & (1 << i) ? "got" : gifts.t >= need ? "on" : ""}>{need}개<small>{gifts.m & (1 << i) ? "받음" : `오닉스 ${SANTA_GIFT.markOnyx}`}</small></li>
                  ))}</ol>
                </div>
              )}
              <details className="winter-album-help">
                <summary>참여 방법</summary>
                <p>{selected.details}</p>
              </details>
              {TEST_MODE && onFishing && selected.id === "fishing" &&
                <button type="button" className="winter-fishing-entry" onClick={onFishing}>얼음 낚시터로 이동</button>}
              {TEST_MODE && onSanta && santa?.on && selected.id === "boss" &&
                <button type="button" className="winter-fishing-entry" onClick={onSanta}>산타보스 잡으러 가기</button>}
              {TEST_MODE && onSummon && santa && !santa.on && !santa.busy && selected.id === "boss" && wallet && (
                <div className="winter-santa-summon">
                  {[["onyx", "오닉스"], ["socks", "크리스마스 양말"]].map(([pay, label]) => (
                    <button key={pay} type="button" className="winter-fishing-entry" disabled={!wallet.admin && wallet[pay] < SANTA.summon[pay]}
                      onClick={() => onSummon(pay)}>{label} {SANTA.summon[pay]}개로 소환 <small>(보유 {wallet.admin ? "무제한" : wallet[pay].toLocaleString("ko-KR")})</small></button>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </dialog>
  );
}
