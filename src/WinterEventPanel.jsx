import { XMAS_WEAPONS, XMAS_SKILLS, XMAS_WEAPON_PRICE, XMAS_ORN_PRICE, XMAS_TITLE_PRICE } from "./game/xmasGearData.js";
import { TITLES, titleUp, titleUpText } from "./game/socialData.js";
import { useEffect, useRef, useState } from "react";
import { OnyxIcon } from "./ShopPanel.jsx";
import { Coin } from "./ui/icons.jsx";
import { TEST_MODE } from "./net/testMode.js";
import "./ui/winter-event.css";
import { SANTA, XMAS_ITEMS } from "./game/santaBossData.js";
import { SANTA_GIFT } from "./game/santaGiftData.js";
import { XMAS_TREE, XMAS_PETS, XMAS_PET, treeStage, petVal, petFeedCost } from "./game/christmasData.js";
import { RUNE_SUBS } from "./game/runeData.js";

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
    details: "선물 상자와 산타 보스에서 얻은 트리 장식을 하나씩 답니다. 장식 5·10·15·20개를 달면 영웅 등급 투구, 신발, 바지, 갑옷을 차례로 받습니다. 별은 장식 개수에 들지 않습니다. 얼음 낚시 어부에게 물고기 100마리를 기부하면 트리 별을 받습니다. 장식 20개를 단 뒤 별을 달면 한정 칭호 「성탄의 별지기」를 받습니다.",
    rewards: [["🛡️", "영웅 방어구"], ["🏅", "한정 칭호"]],
  },
  {
    id: "pets", icon: "🦌", name: "크리스마스 펫",
    intro: "아기 루돌프와 아기 산타, 아기 트리, 아기 눈송이, 아기 눈사람 가운데 함께할 펫을 골라 보세요.",
    details: "펫은 크리스마스 양말로 데려옵니다. 데리고 다니는 펫 하나의 능력치만 적용됩니다. 본 능력치는 진저쿠키를 먹여 올립니다. 부가 능력치 두 줄은 코인으로 한 줄씩 다시 뽑을 수 있습니다. 결투장에서는 펫 능력치가 꺼집니다.",
    rewards: [["🍪", "진저쿠키"], ["🧦", "크리스마스 양말"]],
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

const won = (n) => (n || 0).toLocaleString("ko-KR");
const pct = (v, p) => `${Math.round(v * 100) / 100}${p ? "%p" : "%"}`;

// 트리 꾸미기 — 단계 그림 · 장식 달기 · 별 달기 · 누적 보상
function TreeBox({ bag, onXmas }) {
  const t = bag.xt || {}, o = t.o || 0, xm = bag.xm || {}, a = XMAS_TREE.art, st = treeStage(t);
  const slotName = { head: "투구", feet: "신발", legs: "바지", body: "갑옷" };
  return (
    <div className="winter-tree">
      <div className="winter-tree-art" role="img" aria-label={`트리 ${st}단계`}
        style={{ backgroundImage: `url(${a.src})`, backgroundSize: `${a.n * 100}% 100%`, backgroundPosition: `${(st / (a.n - 1)) * 100}% 0` }} />
      <div className="winter-gift-progress">
        <p>단 장식 <b>{o}</b> / {XMAS_TREE.max} · 보유 장식 {xm.orn || 0} · 트리 별 {xm.star || 0}</p>
        <ol>
          {XMAS_TREE.marks.map((m) => (
            <li key={m.n} className={o >= m.n ? "got" : ""}>{m.n}개<small>{slotName[m.slot]}</small></li>
          ))}
          <li className={t.s ? "got" : ""}>별<small>칭호</small></li>
        </ol>
        <div className="winter-santa-summon">
          <button type="button" className="winter-fishing-entry" disabled={o >= XMAS_TREE.max || !(xm.orn > 0)} onClick={() => onXmas({ act: "hang" })}>장식 달기</button>
          <button type="button" className="winter-fishing-entry" disabled={!!t.s || o < XMAS_TREE.max || !(xm.star > 0)} onClick={() => onXmas({ act: "star" })}>{t.s ? "별을 달았습니다" : "별 달기"}</button>
        </div>
      </div>
    </div>
  );
}

// 크리스마스 펫 — 네 마리 카드
/* 크리스마스 무기 6종 — 크리스마스 양말로 산다(xmasGearData.js, 테스트 서버) */
/* 양말 상점 — 트리 장식 · 크리스마스 칭호 셋(테스트 서버) */
function SockShop({ bag, titles, admin, onXmas }) {
  const socks = bag.xs || 0, orn = (bag.xm || {}).orn || 0, own = new Set(titles || []);
  const can = (n) => admin || socks >= n;
  return (
    <div className="winter-pets winter-weapons">
      <p className="winter-santa-pouch">양말 상점 · 크리스마스 양말 {won(socks)} · 보유 트리 장식 {orn}</p>
      <ul>
        <li>
          <div>
            <strong>트리 장식</strong>
            <small>하나에 양말 {XMAS_ORN_PRICE}개 · 트리 꾸미기에 씁니다</small>
            <div className="winter-pet-btns">
              <button type="button" disabled={!can(XMAS_ORN_PRICE)} onClick={() => onXmas({ act: "ornBuy", n: 1 })}>1개 사기</button>
              <button type="button" disabled={!can(XMAS_ORN_PRICE * 5)} onClick={() => onXmas({ act: "ornBuy", n: 5 })}>5개 사기</button>
            </div>
          </div>
        </li>
        {TITLES.filter((t) => t.xs).map((t) => {
          const has = own.has(t.id);
          return (
            <li key={t.id}>
              <div>
                <strong>칭호 「{t.name}」</strong>
                <small>{titleUpText(titleUp(t))}</small>
                <div className="winter-pet-btns">
                  <button type="button" disabled={has || !can(XMAS_TITLE_PRICE)} onClick={() => onXmas({ act: "titleBuy", id: t.id })}>{has ? "가지고 있음" : `양말 ${XMAS_TITLE_PRICE}개로 사기`}</button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function WeaponBox({ bag, admin, onXmas }) {
  const socks = bag.xs || 0, own = new Set((bag.w || []).map((w) => w.sp));
  return (
    <div className="winter-pets winter-weapons">
      <p className="winter-santa-pouch">크리스마스 양말 {won(socks)} · 한 자루에 {XMAS_WEAPON_PRICE}개 · 거래할 수 있습니다</p>
      <ul>
        {XMAS_WEAPONS.map((w) => {
          const S = XMAS_SKILLS[w.id], has = own.has(w.id);
          return (
            <li key={w.id}>
              <img className="winter-weapon-art" src={`/assets/game/rpg/weapons/${w.art}.webp`} alt="" />
              <div>
                <strong>{w.name}</strong>
                <small>{WEAPON_TYPE_NAME[w.t]} · {w.stat === "int" ? "마법력" : "물리력"} +{w.amt} · {S.name} {S.skill.cd}초</small>
                <small className="winter-pet-sub">{S.skill.note}</small>
                <div className="winter-pet-btns">
                  <button type="button" disabled={has || (!admin && socks < XMAS_WEAPON_PRICE)} onClick={() => onXmas({ act: "wpnBuy", id: w.id })}>{has ? "가지고 있음" : `양말 ${XMAS_WEAPON_PRICE}개로 사기`}</button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
const WEAPON_TYPE_NAME = { staff: "지팡이", great: "대검", sword: "검", bow: "활", tome: "마도서" };

function PetBox({ bag, coins, admin, onXmas }) {
  const pt = bag.pt || { o: 0, e: 0, l: [], s: [] }, xm = bag.xm || {}, socks = bag.xs || 0;
  const a = XMAS_PET.art;
  return (
    <div className="winter-pets">
      <p className="winter-santa-pouch">크리스마스 양말 {won(socks)} · 진저쿠키 {won(xm.ginger)} · 코인 {won(coins)}</p>
      <ul>
        {XMAS_PETS.map((p, k) => {
          const has = !!(pt.o & (1 << k)), lv = pt.l[k] || 0, on = pt.e === k + 1;
          return (
            <li key={p.id} className={on ? "on" : ""}>
              <span className="winter-pet-art" aria-hidden="true"
                style={{ backgroundImage: `url(${a.src})`, backgroundSize: `${XMAS_PETS.length * 100}% 100%`, backgroundPosition: `${(k / (XMAS_PETS.length - 1)) * 100}% 0`, opacity: has ? 1 : 0.45 }} />
              <div>
                <strong>{p.name}{has ? ` +${lv}` : ""}</strong>
                <small>{p.stat} {pct(petVal(k, lv), p.p)}</small>
                {has && (pt.s[k] || []).map(([j, v], line) => (
                  <small key={line} className="winter-pet-sub">{RUNE_SUBS[j].name} {pct(v / 10, RUNE_SUBS[j].p)}
                    <button type="button" disabled={!admin && coins < XMAS_PET.reroll} onClick={() => onXmas({ act: "petReroll", id: p.id, line })}>다시 뽑기</button></small>
                ))}
                <div className="winter-pet-btns">
                  {!has
                    ? <button type="button" disabled={!admin && socks < XMAS_PET.price} onClick={() => onXmas({ act: "petBuy", id: p.id })}>양말 {XMAS_PET.price}개로 데려오기</button>
                    : <>
                      <button type="button" onClick={() => onXmas({ act: "petOn", id: p.id })}>{on ? "쉬게 하기" : "데리고 다니기"}</button>
                      <button type="button" disabled={lv >= XMAS_PET.max || (!admin && (xm.ginger || 0) < petFeedCost(lv))}
                        onClick={() => onXmas({ act: "petFeed", id: p.id })}>{lv >= XMAS_PET.max ? "최대 강화" : `쿠키 ${petFeedCost(lv)}개 먹이기`}</button>
                    </>}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="winter-pet-note">부가 능력치 다시 뽑기 {won(XMAS_PET.reroll)}코인 · 최대 +{XMAS_PET.max}</p>
    </div>
  );
}

export default function WinterEventPanel({ onClose, onFishing, santa, onSanta, wallet, onSummon, gifts, bag, coins, titles, onXmas }) {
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
                <p className="winter-santa-pouch">이벤트 보관함 · {Object.entries(XMAS_ITEMS).filter(([k]) => wallet.xm[k] > 0).map(([k, it]) => `${it.name} ${wallet.xm[k]}`).join(" · ")}<small>트리 장식은 트리 꾸미기에, 진저쿠키는 펫 강화에 씁니다. 산타 장신구는 가방 장신구 탭에 모입니다.</small></p>}
              {selected.id === "gifts" && TEST_MODE && gifts && (
                <div className="winter-gift-progress">
                  <p>오늘 연 상자 <b>{gifts.n}</b> / {SANTA_GIFT.dayMax} · 누적 <b>{gifts.t}</b>개</p>
                  <ol>{SANTA_GIFT.marks.map((need, i) => (
                    <li key={need} className={gifts.m & (1 << i) ? "got" : gifts.t >= need ? "on" : ""}>{need}개<small>{gifts.m & (1 << i) ? "받음" : `오닉스 ${SANTA_GIFT.markOnyx}`}</small></li>
                  ))}</ol>
                </div>
              )}
              {selected.id === "tree" && TEST_MODE && bag && onXmas && <TreeBox bag={bag} onXmas={onXmas} />}
              {selected.id === "fishing" && TEST_MODE && bag && onXmas && <SockShop bag={bag} titles={titles} admin={wallet?.admin} onXmas={onXmas} />}
              {selected.id === "fishing" && TEST_MODE && bag && onXmas && <WeaponBox bag={bag} admin={wallet?.admin} onXmas={onXmas} />}
              {selected.id === "pets" && TEST_MODE && bag && onXmas && <PetBox bag={bag} coins={coins} admin={wallet?.admin} onXmas={onXmas} />}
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
