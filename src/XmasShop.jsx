/* 크리스마스 양말로 사는 물건(테스트 서버) — 이벤트 창 배너의 「상점」 탭과 얼음 낚시터 낚시 상점이 함께 쓴다.
   값은 xmasGearData.js · christmasData.js 한 곳, 판정은 christmas.js xmasInput */
import { XMAS_WEAPONS, XMAS_SKILLS, XMAS_WEAPON_PRICE, XMAS_ORN_PRICE, XMAS_TITLE_PRICE, XMAS_SKIN_PRICE } from "./game/xmasGearData.js";
import { SKINS, skinOwned, skinSeen, skinFits, skinArtPath } from "./game/skinData.js";
import { hiddenOf } from "./game/rpg.js";
import { XMAS_PETS, XMAS_PET } from "./game/christmasData.js";
import { TITLES, titleUp, titleUpText } from "./game/socialData.js";
import "./ui/winter-event.css";
import MoreInfo from "./ui/MoreInfo.jsx";

const won = (n) => (n || 0).toLocaleString("ko-KR");
const WEAPON_TYPE_NAME = { staff: "지팡이", great: "대검", sword: "검", bow: "활", tome: "마도서" };

// 지갑 한 줄 — 크리스마스 양말 보유
export function SockLine({ bag, admin, extra }) {
  return <p className="winter-santa-pouch">크리스마스 양말 {admin ? "무제한" : won(bag.xs)}{extra ? ` · ${extra}` : ""}</p>;
}

// 트리 장식 — 양말 50개(1개 · 5개씩)
export function OrnShop({ bag, admin, onXmas }) {
  const socks = bag.xs || 0, can = (n) => admin || socks >= n;
  return (
    <li>
      <div>
        <strong>트리 장식</strong>
        <small>하나에 양말 {XMAS_ORN_PRICE}개 · 보유 {won((bag.xm || {}).orn)} · 트리 꾸미기에 씁니다</small>
        <div className="winter-pet-btns">
          <button type="button" disabled={!can(XMAS_ORN_PRICE)} onClick={() => onXmas({ act: "ornBuy", n: 1 })}>1개 사기</button>
          <button type="button" disabled={!can(XMAS_ORN_PRICE * 5)} onClick={() => onXmas({ act: "ornBuy", n: 5 })}>5개 사기</button>
        </div>
      </div>
    </li>
  );
}

// 크리스마스 칭호 셋 — 양말 100개(socialData.js 의 xs 칭호)
export function TitleShop({ bag, titles, admin, onXmas }) {
  const socks = bag.xs || 0, own = new Set(titles || []);
  return TITLES.filter((t) => t.xs).map((t) => {
    const has = own.has(t.id);
    return (
      <li key={t.id}>
        <div>
          <strong>칭호 「{t.name}」</strong>
          <small>{titleUpText(titleUp(t))}</small>
          <div className="winter-pet-btns">
            <button type="button" disabled={has || (!admin && socks < XMAS_TITLE_PRICE)} onClick={() => onXmas({ act: "titleBuy", id: t.id })}>{has ? "가지고 있음" : `양말 ${XMAS_TITLE_PRICE}개로 사기`}</button>
          </div>
        </div>
      </li>
    );
  });
}

// 크리스마스 무기 6종 — 양말 500개
export function WeaponShop({ bag, admin, onXmas }) {
  const socks = bag.xs || 0, own = new Set((bag.w || []).map((w) => w.sp));
  return XMAS_WEAPONS.map((w) => {
    const S = XMAS_SKILLS[w.id], has = own.has(w.id);
    return (
      <li key={w.id}>
        <img className="winter-weapon-art" src={`/assets/game/rpg/weapons/${w.art}.webp`} alt="" />
        <div>
          <strong>{w.name}</strong>
          <small>{WEAPON_TYPE_NAME[w.t]} · {w.stat === "int" ? "마법력" : "물리력"} +{w.amt}</small>
          <small>{S.name} · 재사용 {S.skill.cd}초</small>
          <div className="winter-pet-btns">
            <MoreInfo title={w.name}>
              <p>{WEAPON_TYPE_NAME[w.t]} · {w.lv || 100}레벨 · {w.stat === "int" ? "마법력" : "물리력"} +{w.amt}</p>
              <p className="on"><b>{S.name}</b> <small>재사용 {S.skill.cd}초</small></p>
              <p>{S.skill.note}</p>
              <p><small>거래할 수 있습니다</small></p>
            </MoreInfo>
            <button type="button" disabled={has || (!admin && socks < XMAS_WEAPON_PRICE)} onClick={() => onXmas({ act: "wpnBuy", id: w.id })}>{has ? "가지고 있음" : `양말 ${XMAS_WEAPON_PRICE}개로 사기`}</button>
          </div>
        </div>
      </li>
    );
  });
}

// 히든 직업 크리스마스 스킨 — 양말 400개(skinData.js 의 xs 스킨). 켜진 히든 직업의 옷만 보인다(관리자는 모두). 입기 · 벗기는 황금 진열장 옷장
export function SkinShop({ hero, admin, onXmas }) {
  if (!hero || !hero.bag) return null;
  const socks = hero.bag.xs || 0, hid = hiddenOf(hero);
  return SKINS.filter((s) => s.xs && skinSeen(hero, s, hid)).map((s) => {
    const has = skinOwned(hero, s.id), fit = skinFits(hero, s);
    return (
      <li key={s.id}>
        <img className="winter-weapon-art" src={skinArtPath(s, hero, "front")} alt="" />
        <div>
          <strong>스킨 「{s.name}」</strong>
          <small>{s.note}</small>
          <small>여성 캐릭터만 입습니다 · 옷장에서 갈아입습니다</small>
          <div className="winter-pet-btns">
            <button type="button" disabled={has || !fit || (!admin && socks < XMAS_SKIN_PRICE)} onClick={() => onXmas({ act: "skinBuy", id: s.id })}>{has ? "가지고 있음" : !fit ? "여성 전용" : `양말 ${XMAS_SKIN_PRICE}개로 사기`}</button>
          </div>
        </div>
      </li>
    );
  });
}

// 크리스마스 펫 데려오기 — 양말 300개
export function PetShop({ bag, admin, onXmas }) {
  const pt = bag.pt || { o: 0 }, socks = bag.xs || 0, a = XMAS_PET.art;
  return XMAS_PETS.map((p, k) => {
    const has = !!(pt.o & (1 << k));
    return (
      <li key={p.id}>
        <span className="winter-pet-art" aria-hidden="true"
          style={{ backgroundImage: `url(${a.src})`, backgroundSize: `${XMAS_PETS.length * 100}% 100%`, backgroundPosition: `${(k / (XMAS_PETS.length - 1)) * 100}% 0`, opacity: has ? 1 : 0.45 }} />
        <div>
          <strong>{p.name}</strong>
          <small>{p.stat}</small>
          <div className="winter-pet-btns">
            <button type="button" disabled={has || (!admin && socks < XMAS_PET.price)} onClick={() => onXmas({ act: "petBuy", id: p.id })}>{has ? "함께하는 중" : `양말 ${XMAS_PET.price}개로 데려오기`}</button>
          </div>
        </div>
      </li>
    );
  });
}

// 상점 목록 틀 — 무기 칸처럼 진한 바탕(배경 그림 위에서도 읽힌다)
export function ShopList({ children }) {
  return <div className="winter-pets winter-weapons"><ul>{children}</ul></div>;
}
