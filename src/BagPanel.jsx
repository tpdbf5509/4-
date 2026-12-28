/* ── RPG 가방 창 ─────────────────────────────────────────────
   12월 28일 가방 지침서: 탭으로 종류를 고르고 → 거르기로 좁히고 → 줄 세우기로 순서를 바꾼다.
   장비는 한 줄 목록, 소비품과 재료는 칸. 왼쪽 목록에서 누르면 설명만 열리고, 장착 · 사용은 설명 칸의 단추로만 한다.
   PC 는 설명이 목록 옆에, 휴대폰은 아래에서 올라온다. 목록은 늘 그 자리에 있어 스크롤이 남는다. 셈은 game/bagView.js */
import { useEffect, useRef, useState } from "react";
import EquipmentArt from "./EquipmentArt.jsx";
import MoreInfo from "./ui/MoreInfo.jsx";
import { Tabs, Item, Head, Empty, Chips, Frame, HIGH_OPEN, DrinkAsk, drinkAct, useKept, warpHint, wearAct, armorText, weaponSkillLine } from "./ShopPanel.jsx";
import { KINDS, SUBS, NO_FILTER, bagItems, filterItems, sortsFor, sortItems, compareRows, potionText } from "./game/bagView.js";
import { ITEM_ATLAS, ITEM_ART, WEAPON_ART } from "./game/itemIconData.js";
import { POTION_ICON_SHEET, POTION_ICONS, potionIconOf, iconStyle } from "./game/skillIconData.js";
import { drawHerb } from "./game/alchemyArt.js";
import { MAPS, NAME_MAX, cleanName } from "./game/rpg.js";
import { SKILLS, POTION, WARP, RENAME, weaponCap } from "./game/shopData.js";
import { SKILL_BY_ID, FAM_BY_ID, equipped, weaponArt, specOf, whyEquip, whyArmorWear, whyArmorGive, whyWarp } from "./game/shop.js";
import { WEAPON_SKILLS } from "./game/skillData.js";
import { ARMOR_SLOTS, armorArt, armorCap, armorNoTrade } from "./game/armorData.js";
import { weaponNoTrade } from "./game/wmAwakenData.js";
import { wornArmor, worldSetCount } from "./game/armor.js";
import { WORLD_SETS, WORLD_SET_BY_ID } from "./game/worldEquipmentData.js";
import { XMAS_ARMOR, xmasAccArt } from "./game/christmasData.js";
import { OX_ICON, oxIconStyle, oxOf } from "./game/onyxData.js";
import { BOOKS, BOOK_BY_ID, PATCH_BOOKS, GUIDE_BOOKS } from "./game/bookData.js";
import { storyBook } from "./game/storyAfter.js";
import { nameFree, errText } from "./net/rpgSave.js";

// 산타 방어구 세트 효과(xmasGearData.js XMAS_SET, 12월 13일 사용자 — 장신구에서 방어구로 옮김) — 가방 「착용 중」에 보인다
const XMAS_SET_TEXT = [
  [2, "결투: 상대에게 3번 피해를 줄 때마다 발밑에 2.5초 빙판(반경 90), 위의 상대 이동 속도 25% 감소 · 20초마다. 사냥: 스킬이 몬스터에 맞으면 3초 눈밭(반경 130), 위의 몬스터 받는 피해 +8% · 플레이어 초당 최대 체력 2% 회복.", "결투 빙판 · 사냥 눈밭"],
  [4, "결투: 35초마다 첫 피격 피해를 40% 줄이는 눈사람 외투, 깨지면 주변 상대를 밀치고 0.8초 빙결 · 4초 공격 속도 +20%. 결투가 시작되면 바로 두릅니다. 사냥: 20초마다 대상 위로 대형 선물 상자가 떨어져 반경 240에 공격력 350% 피해, 내 스킬 남은 재사용 대기 15% 감소.", "결투 눈사람 외투 · 사냥 대형 선물 상자"],
];

/* ── 책 — 패치노트와 가이드(bookData.js). 책장에서 한 권을 고르면 쪽을 넘기며 읽는다 ──
   12월 11일 사용자 「패치노트와 가이드 분리」 — 책장 위 단추로 패치노트 · 가이드를 나눠 한쪽만 보인다 */
function Books({ tab0, h, book0 }) {
  // 가방을 "책"으로 바로 열면 가장 새 패치노트. 도서관 안내서 책장(libraryData.js books: "guide")에서 열면 첫 가이드
  const [shelf, setShelf] = useState(book0 === "guide" ? "guide" : "patch");
  const [id, setId] = useState(tab0 === "book" ? (book0 === "guide" ? GUIDE_BOOKS[0].id : PATCH_BOOKS[0].id) : "");
  const [pg, setPg] = useState(0);
  // 메인 이야기를 마친 사람만 — 내 선택으로 엮은 기념 기록서(storyAfter.js)
  const mine = h && h.rec && h.rec.story ? storyBook(h.bag && h.bag.sq && h.bag.sq.c, h.bag && h.bag.sq && h.bag.sq.t) : null;
  const book = mine && id === mine.id ? mine : BOOK_BY_ID[id];
  if (!book) {
    const row = (b) => (
      <div key={b.id} className="book-row" style={{ "--bk": b.color }}>
        <i className="book-spine" />
        <div className="book-main"><b>{b.title}</b><span>{b.sub} · {b.pages.length}쪽</span></div>
        <button type="button" className="shop-btn" onClick={() => { setId(b.id); setPg(0); }}>읽기</button>
      </div>
    );
    return (
      <>
        <Chips label="책 종류" opts={[["patch", "패치노트", PATCH_BOOKS.length], ["guide", "가이드", GUIDE_BOOKS.length + (mine ? 1 : 0)]]} on={shelf} set={setShelf} />
        {shelf === "patch" ? (
          <>
            <Head sub="새 소식이 위에 있습니다 · 가방 칸을 차지하지 않습니다">패치노트</Head>
            {PATCH_BOOKS.map(row)}
          </>
        ) : (
          <>
            <Head sub="게임의 모든 안내">가이드</Head>
            {GUIDE_BOOKS.map(row)}
            {mine && <Head sub="메인 이야기를 마친 기록">기념 기록서</Head>}
            {mine && row(mine)}
          </>
        )}
      </>
    );
  }
  const page = book.pages[Math.min(pg, book.pages.length - 1)];
  return (
    <div className="book" style={{ "--bk": book.color }}>
      <div className="book-top">
        <button type="button" className="shop-btn" onClick={() => { setShelf(GUIDE_BOOKS.includes(book) || book === mine ? "guide" : "patch"); setId(""); }}>책장</button>
        <b>{book.title}</b>
      </div>
      <div className="book-page">
        <h4>{page.h}</h4>
        {page.p.map((t, i) => <p key={i}>{t}</p>)}
      </div>
      <div className="book-nav">
        <button type="button" className="shop-btn" disabled={pg <= 0} onClick={() => setPg(pg - 1)}>이전</button>
        <span>{Math.min(pg, book.pages.length - 1) + 1} / {book.pages.length}</span>
        <button type="button" className="shop-btn" disabled={pg >= book.pages.length - 1} onClick={() => setPg(pg + 1)}>다음</button>
      </div>
    </div>
  );
}

/* ── 이름 변경권 쓰기 — 새 이름 → 쓸 수 있는지 확인 → 한 번 더 묻기 → 전용 서버가 바꾼다(room.js rename) ── */
function RenameAsk({ cur, onRename, onClose }) {
  const [v, setV] = useState("");
  const [sure, setSure] = useState("");               // 확인을 마친 새 이름
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const check = async () => {
    const n = cleanName(v);
    if (!n) return setErr("새 이름을 한 글자 이상 적어 주세요.");
    if (n === cur) return setErr("지금 이름과 같습니다.");
    setBusy(true);
    const r = await nameFree(n);
    setBusy(false);
    if (!r.ok) return setErr(errText(r));
    if (!r.free && n.toLowerCase() !== String(cur || "").toLowerCase()) return setErr("이미 쓰는 이름입니다. 다른 이름을 정해 주세요.");
    setErr(""); setSure(n);
  };
  const go = async () => {
    setBusy(true);
    const r = await onRename(sure);
    setBusy(false);
    if (!r.ok) { setErr(r.msg); setSure(""); return; }
    onClose();
  };
  return (
    <div className="shop-confirm" role="alertdialog" aria-modal="true" aria-label={RENAME.name}>
      <div className="shop-confirm-box">
        <b className="shop-confirm-title">{sure ? "이 이름으로 바꿀까요?" : "새 이름 정하기"}</b>
        {sure ? (
          <>
            <p className="shop-rename"><span>{cur}</span><i aria-hidden="true">→</i><b>{sure}</b></p>
            <p>{RENAME.name} 1장을 씁니다. 바꾼 뒤에는 처음 화면으로 나가 새 이름으로 다시 들어옵니다. 다른 기기에서는 새 이름과 지금 코드로 이어 합니다.</p>
          </>
        ) : (
          <>
            <p>1~{NAME_MAX}자. 다른 사람이 쓰는 이름은 쓸 수 없습니다.</p>
            <input className="shop-rename-input" value={v} maxLength={NAME_MAX} placeholder="새 이름" aria-label="새 이름" autoFocus
              onChange={(e) => { setV(e.target.value); setErr(""); }} onKeyDown={(e) => { if (e.key === "Enter" && !busy) check(); }} />
          </>
        )}
        {err && <p className="shop-confirm-err">{err}</p>}
        <div className="shop-confirm-acts">
          <button type="button" className="shop-btn" disabled={busy} onClick={sure ? () => setSure("") : onClose}>{sure ? "다시 쓰기" : "취소"}</button>
          <button type="button" className="shop-btn main" disabled={busy} onClick={sure ? go : check}>{busy ? "확인 중…" : sure ? "바꾸기" : "다음"}</button>
        </div>
      </div>
    </div>
  );
}

/* ── 스킬 탭 — 스킬 칸 다섯과 배운 스킬 ── */
function BagSkills({ h, w, skills, send }) {
  const ks = h.bag.ks || { job: "", g: ["", ""] };
  const ws = w && w.sp && WEAPON_SKILLS[w.sp];
  const slots = [
    { k: "ult", key: "Shift", name: "궁극기", what: "큰 기술 — 직업 · 원소마다 정해져 있습니다" },
    { k: "job", key: "R", name: "직업 스킬", id: ks.job },
    { k: 0, key: "1", name: "일반 스킬 1", id: ks.g[0] },
    { k: 1, key: "2", name: "일반 스킬 2", id: ks.g[1] },
    { k: "wpn", key: "X", name: "무기 스킬", what: ws ? `${ws.name} — 낀 무기를 따릅니다` : "전설 무기를 끼면 생깁니다" },
  ];
  const set = (slot, id) => send({ op: "kset", slot, id });
  return (
    <>
      <Head sub="쓸 수 있는 스킬은 이 다섯 칸뿐입니다 · 패시브는 칸 없이 늘 듣습니다">스킬 칸</Head>
      <div className="shop-kslots">
        {slots.map((q) => {
          const s = q.id && SKILL_BY_ID[q.id];
          return (
            <div key={q.k} className={`shop-kslot ${s || q.what ? "" : "empty"}`}>
              <kbd>{q.key}</kbd>
              <span>{q.name}<small>{s ? `${s.name} Lv ${h.bag.s[s.id]}` : q.what || "비어 있음"}</small></span>
              {s && <button type="button" className="shop-btn" onClick={() => set(q.k, "")}>빼기</button>}
            </div>
          );
        })}
      </div>
      <Head sub="배운 액티브 스킬을 칸에 넣습니다">배운 스킬</Head>
      {!skills.length && <Empty>스킬 상점에서 배울 수 있습니다.</Empty>}
      {skills.map((s) => {
        const on = s.job ? ks.job === s.id : ks.g.indexOf(s.id);
        const acts = !s.use ? [] : s.job
          ? [on ? { label: "칸에 있음", why: ["이미 직업 칸에 있습니다"], quiet: true } : { label: "직업 칸에", main: true, onClick: () => set("job", s.id) }]
          : [0, 1].map((i) => (on === i ? { label: `칸 ${i + 1} 사용 중`, why: ["이미 이 칸에 있습니다"], quiet: true }
            : { label: `칸 ${i + 1}에`, main: on < 0 && !ks.g[i], onClick: () => set(i, s.id) }));
        return (
          <Item key={s.id} name={s.name}
            meta={<span className="shop-meta"><span>{FAM_BY_ID[s.fam].name}</span><span>{s.kind === "active" ? "액티브" : "패시브"}</span><span>Lv {h.bag.s[s.id]}/{SKILL_BY_ID[s.id].gold.length}</span></span>}
            desc={s.note} acts={acts} />
        );
      })}
    </>
  );
}

/* ── 물품 그림 — 전용 그림 → 물품 그림 한 장(6×6) → 물약 그림 → 밭에서 보는 약초 그림 → 색 보석 ── */
const WATER = { water: 11, pure_water: 12 };         // 물 · 정제수는 맑은 병 그림을 빌린다
function HerbIco({ kind }) {
  const ref = useRef(null);
  useEffect(() => {
    const x = ref.current.getContext("2d");
    x.clearRect(0, 0, 96, 96);
    x.save(); x.scale(1.6, 1.6); drawHerb(x, { x: 30, y: 50, i: 0, kind }, true, 0); x.restore();
  }, [kind]);
  return <canvas ref={ref} width="96" height="96" />;
}
function Ico({ it }) {
  const src = it.w ? weaponArt(it.w) : it.a ? armorArt(it.a.s, it.a.g, it.a.set) : it.xm ? xmasAccArt(it.xm.id) : it.m ? it.m.img : null;
  const cell = it.w ? WEAPON_ART[it.sub] : it.m && WATER[it.m.id] !== undefined ? WATER[it.m.id] : ITEM_ART[it.key === "nt:" ? "wp:" : it.key];
  const sheet = it.ox ? oxIconStyle(OX_ICON[it.ox.id]) : it.p && OX_ICON[it.p.id] !== undefined ? oxIconStyle(OX_ICON[it.p.id])
    : it.w ? iconStyle(POTION_ICON_SHEET, POTION_ICONS.weapon) : it.p ? iconStyle(POTION_ICON_SHEET, POTION_ICONS[potionIconOf(it.p.id)] ?? POTION_ICONS.reset) : null;
  return (
    <span className={`bag-ico ${it.cls || ""}`} aria-hidden="true">
      {src ? <EquipmentArt src={src} draggable={false} onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
        : cell !== undefined ? <span className="bag-atlas"><img src={ITEM_ATLAS} alt="" draggable={false} style={{ left: `${-(cell % 6) * 100}%`, top: `${-Math.floor(cell / 6) * 100}%` }} /></span>
        : sheet ? <b style={sheet} />
        : it.kind === "alch" ? <HerbIco kind={it.m.id} />
        : <svg viewBox="0 0 40 40"><path d="M20 4 33 16 20 36 7 16Z" fill={it.m?.color || "#b4a588"} /><path d="M20 4 26 16 20 36 14 16Z" fill="#fff" opacity=".28" /><path d="M7 16H33" stroke="#2a2119" strokeOpacity=".35" /></svg>}
    </span>
  );
}

/* ── 목록 — 장비는 한 줄(이름 · 강화 · 대표 능력치), 소비품과 재료는 칸 ── */
const num = (n) => n.toLocaleString("ko-KR");
function GearRow({ it, on, pick }) {
  return (
    <button type="button" className={`bag-row ${on ? "on" : ""}`} aria-pressed={on} onClick={pick}>
      <Ico it={it} />
      <span className="bag-row-name"><b>{it.name}</b><small>{it.on && <em>{it.kind === "weapon" ? "장착 중" : "착용 중"}</em>}{it.lv ? <span>Lv {it.lv}</span> : <span>{it.subName || it.kindName}</span>}{it.n > 1 && <span>× {it.n}</span>}</small></span>
      <span className="bag-row-up">{it.up > 0 ? `+${it.up}` : ""}</span>
      <span className="bag-row-stat">{it.statText && <><small>{it.statName}</small>{it.statText}</>}</span>
    </button>
  );
}
function Cell({ it, on, pick }) {
  return (
    <button type="button" className={`bag-cell ${on ? "on" : ""}`} aria-pressed={on} title={it.name} aria-label={`${it.name} ${it.tag || ""} ${it.n}개`} onClick={pick}>
      {it.slot > 0 && <i>칸 {it.slot}</i>}
      <Ico it={it} />
      <span className="bag-cell-name">{it.name}</span>
      <span className="bag-cell-foot"><em>{it.tag}</em><b>{num(it.n)}</b></span>
    </button>
  );
}
function List({ items, sel, pick }) {
  const gear = items.filter((it) => it.tab === "gear"), cells = items.filter((it) => it.tab !== "gear");
  return (
    <>
      {gear.length > 0 && <div className="bag-rows">{gear.map((it) => <GearRow key={it.key} it={it} on={sel === it.key} pick={() => pick(it.key)} />)}</div>}
      {cells.length > 0 && <div className="bag-grid">{cells.map((it) => <Cell key={it.key} it={it} on={sel === it.key} pick={() => pick(it.key)} />)}</div>}
    </>
  );
}

/* ── 설명 칸 — 고른 물품 하나. 장착 · 사용 단추는 여기에만 있다 ── */
function Compare({ h, it }) {
  if (it.on) return <p className="bag-cmp-note">지금 {it.kind === "weapon" ? "장착한 무기" : "착용한 방어구"}입니다. {it.statName} {it.statText}</p>;
  return (
    <table className="bag-cmp">
      <thead><tr><th>비교</th><th>현재</th><th>선택</th><th>차이</th></tr></thead>
      <tbody>{compareRows(h, it).map((r) => (
        <tr key={r.label}><th>{r.label}</th><td>{r.cur}</td><td>{r.now}</td><td className={r.up > 0 ? "up" : r.up < 0 ? "down" : ""}>{r.diff}</td></tr>
      ))}</tbody>
    </table>
  );
}
function itemActs({ h, it, run, setAsk, onXmas, rename }) {
  if (it.w) return [it.on ? { label: "해제", why: whyEquip(h, 0), onClick: () => run({ op: "equip", u: 0 }) }
    : { label: "장착", main: true, why: whyEquip(h, it.w.u), onClick: () => run({ op: "equip", u: it.w.u }) }];
  if (it.a) return [{ label: it.on ? "빼기" : "끼기", main: !it.on, why: whyArmorWear(h, it.a.u), onClick: () => run({ op: "awear", u: it.a.u }) }];
  if (it.ox) return [wearAct(h, it.ox, run)];
  if (it.xm) return onXmas ? [{ label: it.on ? "빼기" : "달기", main: !it.on, onClick: () => run({ act: "accWear", id: it.xm.id }, onXmas) }] : [];
  if (it.p) return [drinkAct(h, it.p, run, setAsk, { label: "사용", main: true })];
  if (it.key === "nt:") return [{ label: "사용", main: true, why: rename.why, onClick: rename.open }];
  return [];
}
function Detail({ h, it, run, setAsk, onXmas, rename, onClose }) {
  const acts = itemActs({ h, it, run, setAsk, onXmas, rename });
  const why = acts.flatMap((a) => a.why || []);
  const sp = it.w && specOf(it.w), set = it.a && WORLD_SET_BY_ID[it.a.set];
  const facts = [it.lv && `Lv ${it.lv}`, it.up > 0 && `강화 +${it.up}`, it.tab !== "gear" ? `보유 ${num(it.n)}${it.key === "wp:" ? "회" : "개"}` : it.n > 1 && `보유 ${it.n}개`,
    ((it.w && weaponNoTrade(it.w)) || (it.a && armorNoTrade(it.a)) || it.xm) && "거래 불가"].filter(Boolean);
  return (
    <>
      <div className="bag-d-head">
        <Ico it={it} />
        <div>
          <b>{it.name}</b>
          <span>{it.grade && <em className={`shop-grade ${it.cls}`}>{it.grade}</em>}{it.subName || it.kindName}</span>
        </div>
        <button type="button" className="shop-x" aria-label="설명 닫기" onClick={onClose}>×</button>
      </div>
      <div className="bag-d-body">
        {facts.length > 0 && <p className="bag-d-facts">{facts.join(" · ")}</p>}
        {(it.w || it.a) && <Compare h={h} it={it} />}
        {it.a && <p>{armorText(it.a.s, it.a.g)}</p>}
        {sp && WEAPON_SKILLS[sp.id] && <p>{weaponSkillLine(sp.id)}</p>}
        {set && <p>{set.name} 세트<br />2세트: {set.two}<br />4세트: {set.four}</p>}
        {it.p && <p>{potionText(it.p)}</p>}
        {it.note && <p>{it.note}</p>}
        {it.p && !it.p.noSlot && (
          <div className="bag-d-slots">
            <span>물약 칸 <small>숫자키 5 · 6 · 7</small></span>
            {Array.from({ length: POTION.slots }, (_, i) => (
              <button key={i} type="button" className={`shop-chip ${it.slot === i + 1 ? "on" : ""}`} aria-pressed={it.slot === i + 1}
                onClick={() => run({ op: "qset", i, id: it.slot === i + 1 ? "" : it.p.id })}>칸 {i + 1}</button>
            ))}
          </div>
        )}
        {it.key === "gd:" && <p>무기 강화에 실패해 단계가 떨어질 때 한 장을 써서 막습니다. 강화소에서 켜 두면 씁니다.</p>}
        {it.key === "nt:" && <p>캐릭터 이름을 바꿉니다. 지금 이름은 「{rename.cur || "—"}」입니다. 코드와 기록은 그대로입니다.</p>}
        {it.key === "wp:" && (
          <>
            <p>고른 지역의 입구로 바로 갑니다. 한 번에 1회 씁니다.</p>
            {WARP.maps.filter((id) => !MAPS[id].high || HIGH_OPEN).map((id) => {
              const no = whyWarp(h, id, HIGH_OPEN);
              return (
                <div key={id} className="bag-warp">
                  <span>{MAPS[id].name}<small>{h.map === id ? "지금 여기" : no[0] || warpHint(id)}</small></span>
                  <button type="button" className="shop-btn" disabled={no.length > 0} onClick={() => run({ op: "warp", to: id })}>워프</button>
                </div>
              );
            })}
          </>
        )}
      </div>
      {acts.length > 0 && (
        <div className="bag-d-acts">
          {why.length > 0 && <p className="shop-why">{why.join(" · ")}</p>}
          {acts.map((a) => <button key={a.label} type="button" className={`shop-btn ${a.main ? "main" : ""}`} disabled={!!(a.why && a.why.length)} onClick={a.onClick}>{a.label}</button>)}
        </div>
      )}
    </>
  );
}

/* 착용 중 — 아무것도 고르지 않았을 때 설명 칸에 보인다. 누르면 그 물품의 설명이 열린다 */
function Worn({ h, items, pick, onClose }) {
  const xmaN = worldSetCount(h, XMAS_ARMOR.set);    // 입은 산타 방어구 부위 수 — 세트 효과(xmasGear.js)
  const rows = [["weapon", "무기", items.find((it) => it.w && it.on)], ...ARMOR_SLOTS.map((s) => [s.id, s.name, items.find((it) => it.a && it.on && it.sub === s.id && wornArmor(h.bag, s.id) === it.a)])];
  return (
    <>
      <div className="bag-d-head"><div><b>착용 중</b><span>부위마다 하나씩 낍니다</span></div><button type="button" className="shop-x bag-worn-x" aria-label="착용 중 닫기" onClick={onClose}>×</button></div>
      <div className="bag-d-body">
        {rows.map(([id, name, it]) => (it
          ? <button key={id} type="button" className="bag-worn" onClick={() => pick(it.key)}><Ico it={it} /><span>{it.up > 0 && `+${it.up} `}{it.name}<small>{it.statName} {it.statText}</small></span></button>
          : <div key={id} className="bag-worn empty"><span className="bag-ico" /><span>{name}<small>비어 있음</small></span></div>))}
        {(h.bag.a || []).some((a) => a.set === XMAS_ARMOR.set) && (
          <div className="shop-desc xmas-set">
            <p><b>산타 방어구 세트</b> 입은 부위 {xmaN}/4</p>
            {XMAS_SET_TEXT.map(([n, , short]) => <p key={n} className={xmaN >= n ? "on" : ""}><b>{n}세트</b> {short}</p>)}
            <MoreInfo title="산타 방어구 세트 효과">
              {XMAS_SET_TEXT.map(([n, txt]) => <p key={n} className={xmaN >= n ? "on" : ""}><b>{n}세트</b> {txt}</p>)}
              <p><small>입은 산타 방어구 부위 수로 셉니다. 지금 {xmaN}부위</small></p>
            </MoreInfo>
          </div>
        )}
        {WORLD_SETS.filter((set) => worldSetCount(h, set.id) > 0).map((set) => {
          const count = worldSetCount(h, set.id);
          return (
            <div className="world-set-effects" key={set.id}><b>{set.name} 세트 {count}/4</b>
              <p>{count >= 2 ? "✓" : "○"} 2세트: {set.two}</p><p>{count >= 4 ? "✓" : "○"} 4세트: {set.four}</p></div>
          );
        })}
      </div>
    </>
  );
}

/* ── 가방 — 어디서나 연다. 마지막으로 연 탭과 고른 순서는 이 기기에 남는다 ── */
const TAB_IDS = ["all", "gear", "use", "mat", "skill", "book"];
const TAB_NAME = { all: "전체", gear: "장비", use: "소비품", mat: "재료" };
const OLD_TAB = { weapon: "gear", armor: "gear", acc: "gear", potion: "use", scroll: "use" };   // 12월 28일 전 탭 이름 — 기억해 둔 값과 여는 쪽이 쓴다
const EMPTY_TIP = { all: "", gear: "무기는 무기상점에서 사고 방어구는 던전 보스가 떨굽니다.", use: "물약은 물약 상점에서 만들고 워프권은 주문서 상점에서 삽니다.", mat: "보스를 잡거나 약초를 캐면 재료를 얻습니다." };
const LOCK_MS = 2500;                               // 답이 오지 않으면 이만큼 뒤에 다시 누를 수 있다
export function BagPanel({ h, send, note, onClose, tab0 = "weapon", book0, myName, onRename, onXmas }) {
  const [keptTab, keepTab] = useKept("flg:bagTab", "all");
  const [tab, setTabNow] = useState(() => { const t = tab0 === "stat" || tab0 === "weapon" ? keptTab : tab0, v = OLD_TAB[t] || t; return TAB_IDS.includes(v) ? v : "all"; });
  const [filters, setFilters] = useState({});         // 탭마다 따로 — 장비에서 고른 조건이 소비품 목록을 비우지 않는다
  const [q, setQ] = useState("");                     // 찾는 말 — 탭을 바꾸면 비운다
  const [gsort, setGsort] = useKept("flg:bagSortGear", "new");
  const [isort, setIsort] = useKept("flg:bagSortItem", "kind");
  const [sel, setSel] = useState("");                 // 고른 물품의 key. "worn" 은 착용 중 보기(휴대폰)
  const [ask, setAsk] = useState(null);               // 마시기 전에 묻는 물약(전직 초기화 · 원소 전환)
  const [renaming, setRenaming] = useState(false);
  const setTab = (t) => { setTabNow(t); keepTab(t); setQ(""); setSel(""); };

  /* 한 번 누르면 답(note)이 올 때까지 다시 보내지 않는다 — 연달아 눌러도 한 번만 쓴다.
     물약이 아니면 가방이 바뀐 것(v)도 답으로 본다(산타 장신구는 note 가 없다) */
  const lock = useRef(null);
  const run = (req, by = send) => {
    const k = lock.current, t = Date.now(), at = note?.at;
    if (k && t - k.t < LOCK_MS && k.at === at && (k.drink || k.v === h.bag.v)) return;
    lock.current = { t, at, v: h.bag.v, drink: req.op === "puse" };
    by(req);
  };

  const items = bagItems(h);
  const inTab = tab === "all" ? items : items.filter((it) => it.tab === tab);
  const f = filters[tab] || NO_FILTER;
  const setF = (part) => setFilters({ ...filters, [tab]: { ...f, ...part } });
  const isItems = !!TAB_NAME[tab];
  const sorts = sortsFor(tab, f.kind);
  const kept = tab === "gear" ? gsort : isort;
  const sort = sorts.some(([id]) => id === kept) ? kept : sorts[0][0];
  const shown = isItems ? sortItems(filterItems(inTab, f, q), sort) : [];
  const cur = shown.find((it) => it.key === sel);     // 목록에서 사라진 물품은 설명과 단추도 함께 사라진다
  if (sel && sel !== "worn" && !cur) setSel("");

  const count = (list, k, v) => list.filter((it) => it[k] === v).length;
  const kinds = tab === "all" || !isItems ? [] : KINDS[tab].filter(([id]) => count(inTab, "kind", id) || f.kind === id).map(([id, name]) => [id, name, count(inTab, "kind", id)]);
  if (tab === "use" && kinds.length) kinds.unshift(["slot", "칸에 넣음", inTab.filter((it) => it.slot > 0).length]);
  const inKind = filterItems(inTab, { ...NO_FILTER, kind: f.kind }, "");
  const subs = (SUBS[f.kind] || []).filter(([id]) => count(inKind, "sub", id) || f.sub === id);
  const grades = tab === "gear" ? [...new Map(inKind.filter((it) => it.grade).sort((a, b) => b.rank - a.rank).map((it) => [it.grade, it.grade])).keys()] : [];
  if (f.grade !== "all" && !grades.includes(f.grade)) grades.push(f.grade);
  const applied = [
    f.kind !== "all" && [(kinds.find(([id]) => id === f.kind) || [])[1] || f.kind, () => setF({ kind: "all", sub: "all" })],
    f.sub !== "all" && [(subs.find(([id]) => id === f.sub) || [])[1] || f.sub, () => setF({ sub: "all" })],
    f.grade !== "all" && [f.grade, () => setF({ grade: "all" })],
    q.trim() && [`「${q.trim()}」`, () => setQ("")],
  ].filter(Boolean);
  const reset = () => { setF(NO_FILTER); setQ(""); };

  const w = equipped(h.bag);
  const skills = SKILLS.filter((s) => h.bag.s[s.id] > 0);
  const nA = (h.bag.a || []).length, capW = weaponCap(h), capA = armorCap(h);
  const rename = { cur: myName, open: () => setRenaming(true), why: !(h.bag.nt > 0) && !h.admin ? ["주문서 상점에서 삽니다"] : !onRename ? ["새 서버에서만 쓸 수 있습니다"] : [] };
  const wornView = !cur && (tab === "all" || tab === "gear");
  return (
    <Frame title="가방" cls="bag" sub={`${h.bag.w.length + nA}/${capW + capA}칸 · 무기 ${h.bag.w.length}/${capW} · 방어구 ${nA}/${capA}`} coins={h.coins} ox={oxOf(h.bag)} admin={h.admin} note={note} onClose={onClose}>
      <DrinkAsk h={h} p={ask} send={run} onClose={() => setAsk(null)} />
      {renaming && <RenameAsk cur={myName} onRename={onRename} onClose={() => setRenaming(false)} />}
      <Tabs on={tab} set={setTab} tabs={[...Object.entries(TAB_NAME).map(([id, name]) => [id, name, id === "all" ? items.length : count(items, "tab", id)]), ["skill", "스킬", skills.length], ["book", "책", BOOKS.length]]} />
      {isItems && (
        <div className="bag-cols">
          <div className="bag-list" key={tab}>
            <div className="bag-bar">
              {kinds.length > 0 && <Chips label="분류" opts={[["all", "전체"], ...kinds]} on={f.kind} set={(kind) => setF({ kind, sub: "all" })} />}
              <div className="shop-find">
                <input type="search" value={q} placeholder="이름이나 효과로 찾기" aria-label="이름이나 효과로 찾기" maxLength={20} onChange={(e) => setQ(e.target.value)} />
                {subs.length > 0 && (
                  <select value={f.sub} aria-label={f.kind === "weapon" ? "무기 종류" : "방어구 부위"} onChange={(e) => setF({ sub: e.target.value })}>
                    <option value="all">{f.kind === "weapon" ? "모든 종류" : "모든 부위"}</option>
                    {subs.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                  </select>
                )}
                {grades.length > 0 && (
                  <select value={f.grade} aria-label="등급" onChange={(e) => setF({ grade: e.target.value })}>
                    <option value="all">모든 등급</option>
                    {grades.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                )}
                <select value={sort} aria-label="정렬" onChange={(e) => (tab === "gear" ? setGsort : setIsort)(e.target.value)}>
                  {sorts.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                </select>
              </div>
              {(applied.length > 0 || wornView) && (
                <div className="bag-applied">
                  {applied.map(([name, off]) => <button key={name} type="button" aria-label={`${name} 조건 해제`} onClick={off}>{name} ×</button>)}
                  {applied.length > 0 && <small>{shown.length}개</small>}
                  {wornView && <button type="button" className="bag-worn-open" onClick={() => setSel("worn")}>착용 중 보기</button>}
                </div>
              )}
            </div>
            {!inTab.length && <Empty>보유한 아이템이 없습니다. {EMPTY_TIP[tab]}</Empty>}
            {inTab.length > 0 && !shown.length && (
              <div className="bag-none">
                <p>조건에 맞는 아이템이 없습니다</p>
                {q.trim() && filterItems(inTab, f, "").length > 0 && <button type="button" className="shop-btn" onClick={() => setQ("")}>검색어 지우기</button>}
                <button type="button" className="shop-btn" onClick={reset}>필터 초기화</button>
              </div>
            )}
            {tab === "all"
              ? ["gear", "use", "mat"].map((t) => { const part = shown.filter((it) => it.tab === t); return part.length > 0 && <div key={t}><Head sub={part.length}>{TAB_NAME[t]}</Head><List items={part} sel={sel} pick={setSel} /></div>; })
              : <List items={shown} sel={sel} pick={setSel} />}
            {tab === "gear" && h.admin && (
              <>
                <Head sub="관리자 전용">시험용 장비</Head>
                {WORLD_SETS.map((set) => <Item key={set.id} name={`${set.name} 장비`} desc="전설 무기 3종과 세트 방어구 4종을 받습니다."
                  acts={[{ label: "장비 받기", why: h.bag.w.length + 3 > capW || nA + 4 > capA ? ["무기 3칸과 방어구 4칸이 필요합니다"] : [], onClick: () => run({ op: "wbgive", set: set.id }) }]} />)}
                <Item name="방어구 16개" desc="네 부위와 네 등급을 한 번에 받습니다." acts={[{ label: "받기", why: whyArmorGive(h), onClick: () => run({ op: "agive" }) }]} />
              </>
            )}
          </div>
          {sel && <div className="bag-veil" onClick={() => setSel("")} />}
          <aside className={`bag-side ${sel ? "open" : ""}`} aria-label="상세 정보">
            {cur ? <Detail key={cur.key} h={h} it={cur} run={run} setAsk={setAsk} onXmas={onXmas} rename={rename} onClose={() => setSel("")} />
              : wornView ? <Worn h={h} items={items} pick={setSel} onClose={() => setSel("")} />
              : <p className="shop-empty">아이템을 고르면 여기에 설명이 보입니다.</p>}
          </aside>
        </div>
      )}
      {tab === "book" && <div className="bag-wide"><Books tab0={tab0} h={h} book0={book0} /></div>}
      {tab === "skill" && <div className="bag-wide"><BagSkills h={h} w={w} skills={skills} send={send} /></div>}
    </Frame>
  );
}
