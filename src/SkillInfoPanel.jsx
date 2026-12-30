/* 스킬 설명 창(11월 17일 사용자 "m키를 누르면 스킬들 상세설명 보여주는 탭 만들어줘") — 격자 연습장 · 실제 게임이 같이 쓴다.
   M(그 키가 다른 행동에 묶여 있지 않을 때) · 도구 줄 「스킬 설명」 단추로 열고, 다시 M · Esc · 닫기로 닫는다.
   내용은 game/gameSkillInfo.js(실제 게임) · game/hiddenSkillInfo.js(연습장) — 데이터 상수에서 만든다.
   카드의 tag · lvText · lock 이 있으면 그대로 쓴다(일반 직업은 직업 레벨이 없다). 아이콘이 없으면 이름 첫 글자.
   12월 18일 사용자 "모든 캐릭터 스킬 설명창 읽기 편하고 이해하기 쉽게 개편" — 왼쪽 목록 + 오른쪽 상세 두 칸으로 바꿨다.
   목록은 키 · 이름 · 쿨타임만, 상세는 설명 → 수치 표 → 연마 차례. 강조는 쿨타임 한 곳. 좁은 화면은 목록이 가로 줄로 바뀐다.
   모양은 그림자 명부 창(.ncw) 틀에 직업마다 색(.skw-<직업 id>) */
import { useEffect, useState } from "react";

const CD = "대기";   // 데이터가 쿨타임을 적는 이름
const RULES = "rules";
const tagOf = (q, basic) => q.tag || (basic ? "기본 공격" : q.ult ? "궁극기" : "스킬");
const isLock = (q, lv) => (q.lock !== undefined ? !!q.lock : lv < q.lv);
const lvTextOf = (q, lock) => (q.lvText !== undefined ? q.lvText : lock ? `직업 레벨 ${q.lv}에 열림` : `직업 레벨 ${q.lv}`);
const cdOf = (q) => { const c = q.stats.find(([a]) => a === CD); return c ? c[1] : ""; };

function Ico({ q, icon, size }) {
  const st = icon ? icon(q.s) : null;   // 아이콘 칸은 40px 로 만든다 — 다른 크기는 줄여서 그린다
  if (!st) return <span className="skw-ico skw-ico-txt" style={{ width: size, height: size }} aria-hidden="true">{q.name.replace(/^평타 · /, "")[0]}</span>;
  return <span className="skw-ico" style={{ width: size, height: size }}><span className="gm-ico" style={{ width: 40, height: 40, ...st, transform: `scale(${size / 40})`, transformOrigin: "0 0" }} /></span>;
}

function Detail({ q, lv, keyOf, icon, basic }) {
  const lock = isLock(q, lv), k = q.act ? keyOf(q.act) : "";
  const cd = cdOf(q), rest = q.stats.filter(([a]) => a !== CD);
  const desc = q.desc.filter(Boolean);
  return (
    <article className={`skw-detail ${lock ? "lock" : ""}`}>
      <header className="skw-top">
        <Ico q={q} icon={icon} size={48} />
        <span className="skw-name">
          <b>{q.name}</b>
          <em>{[tagOf(q, basic), lvTextOf(q, lock)].filter(Boolean).join(" · ")}</em>
        </span>
        {k && <kbd className="skw-key">{k}</kbd>}
      </header>
      {cd && <p className="skw-cd"><span>쿨타임</span><b>{cd}</b></p>}
      {desc.length > 0 && <section className="skw-sec">
        <h4>설명</h4>
        <ul className="skw-list">{desc.map((d, i) => <li key={i}>{d}</li>)}</ul>
      </section>}
      {rest.length > 0 && <section className="skw-sec">
        <h4>수치</h4>
        <dl className="skw-table">{rest.map(([a, b], i) => <div key={`${a}-${i}`}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
      </section>}
      {q.train && q.train.length > 0 && <section className="skw-sec">
        <h4>연마</h4>
        <ul className="skw-list">{q.train.map((t) => <li key={t}>{t}</li>)}</ul>
      </section>}
    </article>
  );
}

export default function SkillInfoPanel({ info, lv, keyOf, icon, onClose }) {
  const cards = [info.basic, ...info.skills];
  const [pick, setPick] = useState(0);   // 카드 차례 또는 RULES
  const sel = pick === RULES && info.rules.length ? RULES : Math.min(Number(pick) || 0, cards.length - 1);
  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } };
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, [onClose]);
  const go = (v) => (e) => {
    setPick(v);
    const d = e.currentTarget.closest(".skw").querySelector(".skw-main");
    if (d) d.scrollTop = 0;
  };
  return (
    <div className={`ncw skw skw-${info.id}`} role="dialog" aria-label="스킬 설명">
      <div className="ncw-head">
        <h2>스킬 설명 <em>{[info.name, info.title, lv ? `직업 레벨 ${lv}` : ""].filter(Boolean).join(" · ")}</em></h2>
        <button type="button" className="ncw-x" onClick={onClose} aria-label="닫기">닫기</button>
      </div>
      <div className="skw-body">
        <nav className="skw-nav" aria-label="스킬 목록">
          {info.rules.length > 0 && <button type="button" className={`skw-item skw-item-rule ${sel === RULES ? "on" : ""}`} aria-pressed={sel === RULES} onClick={go(RULES)}>
            <span className="skw-item-txt"><b>직업 특성</b><em>전투 규칙 {info.rules.length}가지</em></span>
          </button>}
          {cards.map((q, i) => {
            const lock = isLock(q, lv), k = q.act ? keyOf(q.act) : "", cd = cdOf(q);
            return (
              <button key={i} type="button" className={`skw-item ${sel === i ? "on" : ""} ${lock ? "lock" : ""}`} aria-pressed={sel === i} onClick={go(i)}>
                <Ico q={q} icon={icon} size={30} />
                <span className="skw-item-txt"><b>{q.name}</b><em>{lock ? lvTextOf(q, lock) : [tagOf(q, q === info.basic), cd].filter(Boolean).join(" · ")}</em></span>
                {k && <kbd className="skw-key">{k}</kbd>}
              </button>
            );
          })}
        </nav>
        <div className="skw-main">
          {sel === RULES
            ? <article className="skw-detail">
                <header className="skw-top"><span className="skw-name"><b>직업 특성 및 전투 규칙</b><em>{[info.name, info.title].filter(Boolean).join(" · ")}</em></span></header>
                <section className="skw-sec"><ul className="skw-list">{info.rules.map((r) => <li key={r}>{r}</li>)}</ul></section>
              </article>
            : <Detail q={cards[sel]} lv={lv} keyOf={keyOf} icon={icon} basic={cards[sel] === info.basic} />}
          <p className="ncw-note skw-foot">{info.note || `피해는 내 공격력에 곱하는 값입니다.${info.trainNames ? ` 연마는 ${info.trainNames.join(" · ")} 셋입니다.` : ""}`}</p>
        </div>
      </div>
    </div>
  );
}
