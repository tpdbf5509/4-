import { useEffect, useMemo, useRef, useState } from 'react';
import { lqSpotById, lqSpotIndex, lqHas, lqView, lqStep, lqLock, lqCond, pipeOpen } from './game/leviQuest.js';
import { LQ_LOG, LQ_LINES, LQ_LEVIATHAN as LV, LQ_SLUICE, LQ_MATCH, LQ_CARDS, LQ_PIPE, LQ_PRESS, LQ_LOCK, LQ_TRACES, LQ_WHERE, LQ_PORT_NEED } from './game/leviQuestData.js';
import sfx from './game/sfx.js';
import TalkFace, {talkFace, TALK_BOX} from './TalkFace.jsx';
import VideoCut from './VideoCut.jsx';
import {VIDEO_CUTS} from './game/cutsceneData.js';
import { hiddenTakenMsg } from './game/hiddenUnique.js';

const LV_CUT = 'lv-contract';   // 승낙하면 화면이 어두워지고 계승 컷신 → 끝나면 승낙 대사(12월 6일 사용자)
// 승낙이 막혔다 — 판정 결과 번호(leviQuest.js contract): 4 이미 다른 사람 · 5 서버 계정 없음 · 7 장부 오류(12월 6일 실제 게임)
const LV_FAIL = { 4: [`|${hiddenTakenMsg('leviathan')}`], 5: ['|서버 계정이 없는 캐릭터는 Leviathan 007 을 계승할 수 없다.'], 7: ['|파도가 잠시 멎었다. 잠시 뒤 다시 대답해 보자.'] };

/* Leviathan 007 획득 루트 「가라앉은 항구」 조사 창 — 다른 획득 루트와 같은 마을 대화 틀(.shop.village-panel.eq-panel).
   대사를 보여 주고 자리마다 입력(고르기 · 퍼즐 조작 · 들어가기)을 서버에 보낸다(onAct → 입력 kind "lq").
   결과는 영웅 줄 68(lqView R = [자리 차례, 결과, 번호, 덧붙인 수]). 1 됨 · 2 틀림 · 3 잠김 · 4 한 단계 · 6 이미 함 · 9 조작 막힘.
   「항구 조사 기록」은 본 것만 보여 준다(정답 · 다음 목표는 적지 않는다). 시작부터 007 · 전직 · 보상 · 숨겨진 직업이라는 말을 쓰지 않는다(기획서 2.1) */
const split = (l) => { const i = l.indexOf('|'); return i >= 0 && i < 12 ? [l.slice(0, i), l.slice(i + 1)] : ['', l]; };
const NONE = ['|아직 할 수 있는 일이 없다.'];
// 배관 칸 모양 — 뚫린 쪽(0 위 · 1 오른쪽 · 2 아래 · 3 왼쪽)을 글자로
const GLYPH = { '13': '━', '02': '┃', '23': '┓', '03': '┛', '01': '┗', '12': '┏', '3': '╸', '0': '╹', '1': '╺', '2': '╻' };
const glyph = (k, r) => (k === 'p' ? '▦' : GLYPH[[...pipeOpen(k, r)].sort().join('')] || '·');
const ROWEN = {
  first: ['나|엘란이라는 사람을 아십니까?', '로웬|……어디서 그 이름을 들었나? 한동안 그 이름을 입에 올리는 사람이 없었는데.', '나|도서관 지도에 적혀 있었습니다.', '로웬|……그 지도를 아직도 벽에 걸어 뒀군. 버리지 말아 달라고 부탁하긴 했지만 여태 남아 있을 줄은 몰랐네.'],
  picks: [
    ['항구가 정말 있었습니까?', ['로웬|굳이 옛일을 파헤쳐서 뭘 하려는 건지 모르겠군.', '로웬|믿지 못하겠다면 직접 에르덴 서쪽 숲에 가 보게. 오래된 나무 사이에 배를 묶어 두던 쇠사슬이 아직도 남아 있네.']],
    ['엘란은 지금 어디 있습니까?', ['로웬|내가 마지막으로 본 게 그날 밤 항구였어. 그 뒤로 어떻게 됐는지는 나도 모른다네.', '로웬|돌아오지 못한 사람이 어디 한둘이어야지.', '로웬|가 보려거든 에르덴 서쪽 숲부터 뒤져 보게. 나무 사이에 배 묶던 쇠사슬이 아직 남아 있을 걸세.']],   // B 만 골라도 공통 마무리로 쇠사슬 위치(기획서 3.2)
    ['직접 확인해 보겠습니다.', LQ_LINES.rowenAfter]],
  after: ['나|항구에 다녀왔습니다.', '로웬|……아직도 그 아래에 남아 있었나? 무너진 지가 언젠데 거길 어떻게 들어갔는지 모르겠군.', '나|관측소도 남아 있었습니다.', '로웬|그날 밤에 배를 띄우기만 했어도 됐을 텐데.', '로웬|끝까지 기다리라고만 하니 우리가 할 수 있는 게 아무것도 없었네.'],
  epi: [
    ['리안이라는 사람을 아십니까?', ['로웬|관측소에서 일하던 젊은이였지. 마지막 대피선이 떠날 때까지도 그 사람은 보이지 않았네.', '로웬|결국 끝까지 거기 남았던 모양이군.']],
    ['엘란의 기록도 발견했습니다.', ['로웬|그 사람이 마지막까지 길을 그려 뒀지.', '로웬|그때 그 지도를 도서관에 맡기고 버리지 않길 참 잘했군.']],
    ['그만 가 보겠습니다.', ['|로웬이 천천히 고개를 끄덕인다.']]],
  photo: '|로웬이 낡은 사진을 작업대에 내려놓는다.',
};
const CHART = [['정박소', '|낡은 도면에만 정박소가 그려져 있다.'], ['방파제', '|낡은 도면에만 방파제가 그려져 있다.'], ['관리소', '|낡은 도면에만 관리소가 그려져 있다.'], ['하단 서명', '|도면 아래 서명 — 「측량: 엘란」.']];

export default function LeviQuestPanel({ spotId, getHero, tick, onAct, onClose }) {
  const s = lqSpotById(spotId), a = s.act, k = a.k, si = lqSpotIndex(spotId);
  const box = useRef(null);
  const [lines, setLines] = useState([]);
  const [at, setAt] = useState(0);
  const [mode, setMode] = useState('read');          // read · input · wait
  const [after, setAfter] = useState(null);
  const [note, setNote] = useState('');
  const [cut, setCut] = useState(false);
  const [log, setLog] = useState(false);
  const [match, setMatch] = useState([-1, -1, -1]);
  const [order, setOrder] = useState([]);
  const waitN = useRef(-1), pend = useRef(null);
  const h0 = () => getHero();
  const has = (n) => lqHas(h0(), n);
  const view = () => lqView(h0());
  const read = (ls, next) => { setNote(''); setLines(ls); setAt(0); setMode(ls.length ? 'read' : next ? 'input' : 'read'); setAfter(() => next || null); if (!ls.length && !next) onClose(); };
  const send = (val, then) => { waitN.current = (view()?.R?.[2] ?? -1); setMode('wait'); pend.current = then || null; onAct(spotId, val); };
  const deck = useMemo(() => LQ_CARDS.map((c, i) => i).sort((x, y) => ((x * 7 + 3) % 6) - ((y * 7 + 3) % 6)), []);   // 카드는 섞어 보여 준다(늘 같은 차례)

  function stepNext(pre = []) {
    const st = lqStep(h0(), a);
    if (!st) return read([...pre, ...(a.done || [])]);
    return read([...pre, ...(st.lines || [])], st.k);
  }
  useEffect(() => {
    const h = h0();
    if (a.need && k !== 'gate' && !lqCond(h, a.need)) {
      const miss = k === 'steps' && a.need === LQ_PORT_NEED ? LQ_PORT_NEED.filter((f) => !has(f)) : [];
      return read([...lqLock(a), ...(miss.length ? [`|아직 살피지 않은 곳 — ${miss.map((f) => LQ_WHERE[f]).join(' · ')}`] : [])]);
    }
    if (k === 'talk') { onAct(spotId); return read(a.lines); }
    if (k === 'steps') return stepNext(s.npc ? (lqStep(h, a) ? a.intro || [] : []) : a.intro || []);
    if (k === 'gate') {
      if (!lqCond(h, a.need)) return read(lqLock(a));
      if (a.first) { onAct(spotId, 0); return read(a.first, 'go'); }
      onAct(spotId, 1); return onClose();
    }
    if (k === 'chart') return read(has('m_sign') ? ['|산의 갈라진 봉우리와 하천의 굽이가 일치한다.'] : ['|최근에 만든 마을 지도 옆에 낡은 항만 도면이 걸려 있다.', '|산의 갈라진 봉우리와 하천의 굽이가 일치한다.'], 'chart');
    if (k === 'rowen') {
      if (!has('m_sign') || has('x_talk')) { onAct(spotId); return read(LQ_LINES.rowenNormal); }
      if (!has('w_talk')) return read(ROWEN.first, 'rowenFirst');
      if (has('a_unlock')) return read(ROWEN.after, 'rowenEpi');
      return read(LQ_LINES.rowenNormal, 'rowenMore');
    }
    if (k === 'leviathan') return read(has('a_unlock') ? LV.done : LV.intro, has('a_unlock') ? null : 'levPick');
    if (k === 'photo') { onAct(spotId); return read(['|작업대 위에 낡은 사진이 놓여 있다.', '|사진 뒷면 — 「로웬, 엘란, 리안 — 항구 정비일」.']); }
    if (k === 'match') {
      if (has('t_open')) return read(['|덩굴을 걷어 낸 벽에 돌문 틈이 열려 있다.']);
      if (!LQ_TRACES.every(has)) return read(['|덩굴이 두껍게 덮인 돌벽이다.', '|지도와 견줄 흔적이 아직 모자라다.']);
      if (has('t_match')) return read(['|세 흔적이 맞았다. 삼각형 안쪽, 관리소 자리에 이 벽이 있다.'], 'clear');
      return read(['|낡은 도면을 떠올리며 세 흔적을 시설에 하나씩 맞춰 본다.'], 'match');
    }
    if (k === 'sluice') {
      if (has('s_done')) return read(['|수위 눈금이 낮게 멈춰 있다. 중앙 통로의 물이 빠졌다.']);
      return read([], 'sluice');
    }
    if (k === 'cards') {
      if (has('o_done')) return read(['|여섯 장의 카드가 시간순으로 놓여 있다.']);
      return read(['|탁자에 사건 기록을 시간순으로 놓는 판이 있다.'], 'cards');
    }
    if (k === 'window') {
      if (!has('c_sight')) { onAct(spotId); return onClose(); }       // 처음 — 장면을 본다(대사 없음, 기획서 2.7)
      return read(['|유리 너머의 눈이 움직임을 따라온다.', '|몸통에 구속 링과 연결된 쇠사슬이 보인다.', '|수압 추출 배관이 관측창 뒤에서 펌프실로 이어진다.'].slice(0, has('r_release') ? 0 : 3).concat(has('r_release') ? ['|관측창 너머가 비어 있다.'] : []));
    }
    if (k === 'pipe') {
      if (!has('c_sight')) return read(['|배관이 관측창 뒤에서 펌프실로 이어진다.', '|관측창 쪽을 먼저 살펴봐야 할 것 같다.']);
      if (has('r_pump')) return read(['|순환 펌프가 비상 순환 모드로 돌고 있다.']);
      return read([], 'pipe');
    }
    if (k === 'press') {
      if (!has('r_pump')) return read(['|비상 해제 지시서 — 「1. 순환 펌프를 비상 회로로 연결.」']);
      if (has('r_press')) return read(['|추출이 차단돼 있다.']);
      return read(['|이것은 시설 제어기의 임시 자원이다. 각 장치에 소모량이 적혀 있다.'], 'press');
    }
    if (k === 'lock') {
      if (has('r_release')) return read(['|구속 링이 풀려 있다. 장치는 다시 움직이지 않는다.']);
      if (!has('r_pump') || !has('r_press')) return read(['|비상 해제 지시서 — 「2. 누출 밸브 폐쇄 후 추출 차단.」', '|순환 펌프와 압력 조절기를 먼저 맞춰야 한다.']);
      return read(['|비상 해제 지시서 — 「3. 고정 장치 보호핀을 제거하고 수동 레버 유지.」'], 'lock');
    }
    return read(NONE);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 서버 결과를 기다린다
  useEffect(() => {
    if (mode !== 'wait') return;
    const R = view()?.R;
    if (!R || R[2] === waitN.current || R[0] !== si) return;
    const c = R[1], f = pend.current; pend.current = null;
    if (c === 1) sfx.play('eqBeep');
    if (f) f(c, R[3]); else read([]);
  });
  useEffect(() => { box.current?.focus(); }, [mode, at]);
  // 고정 장치 해제 — 해제되면 창을 닫아 장면을 보여 준다
  useEffect(() => { if (k === 'lock' && after === 'lock' && has('r_release')) onClose(); });

  const next = () => {
    if (mode !== 'read') return;
    if (at + 1 < lines.length) return setAt(at + 1);
    if (after) { setNote(''); setMode('input'); return; }
    onClose();
  };
  const line = lines[at] ? split(lines[at]) : null;
  const input = mode === 'input' ? after : null;
  // 대사 · 고르기 · 기록은 마을 대화처럼 자막형(12월 5일 사용자), 퍼즐 · 계승 창은 상자 그대로
  const talk = !TALK_BOX.has(input), who = mode === 'read' && line ? line[0] : '';
  const h = h0(), v = lqView(h), P = v && v.pz;
  const st = k === 'steps' ? lqStep(h, a) : null;
  const pickStep = (i) => send(i, (c) => {
    if (c === 1) { const o = st.opts[i]; return o && o.say ? read(o.say) : stepNext(st.ok || []); }
    setNote('그건 아닌 것 같다.'); setMode('input'); setAfter(() => 'pick');
  });
  // 고르기 단추 — 함수로 그린다(스냅샷마다 컴포넌트가 다시 붙어 클릭이 사라지지 않게, 와이번 루트와 같다)
  const choice = (items) => <div className="story-picks" role="group" aria-label={s.name}>
    {items.map(([t, fn]) => <button type="button" key={t} className="story-pick" onClick={fn}>{t}</button>)}
  </div>;
  const again = (name, n = '') => { setNote(n); setMode('input'); setAfter(() => name); };
  const sl = (P && P.sl) || LQ_SLUICE.start;
  const pr = (P && P.pr) || { res: LQ_PRESS.res, v: [0, 0, 0], cut: 0 };
  const lk = (P && P.lk) || { p: [0, 0], hold: -1 };
  const rot = (P && P.pipe) || LQ_PIPE.tiles.map(() => 0);
  void tick;
  if (cut) return <VideoCut id={LV_CUT} onDone={() => { setCut(false); read(LV.accept); }}/>;
  return <>
    <div className="rpg-menu-back" onClick={onClose}/>
    <section className={`shop village-panel eq-panel nq-panel lq-panel${talk ? ' talk' : ''}`} role="dialog" aria-modal="true" aria-labelledby="lq-dialog-title" ref={box} tabIndex={-1}
      onKeyDown={(e) => { if (e.key === 'Escape') onClose(); else if ((e.key === 'Enter' || e.key === ' ') && mode === 'read' && !log) { e.preventDefault(); next(); } }}>
      {talk && <TalkFace face={talkFace(who, s.name)}/>}
      <header className="shop-top">
        <div className="shop-title"><b id="lq-dialog-title">{talk && who ? who : s.name}</b><span>{s.map.startsWith('levi_forest') && !has('t_match') ? `흔적 ${LQ_TRACES.filter(has).length}/3` : '조사'}</span></div>
        <button type="button" className="shop-x" aria-label="창 닫기" onClick={onClose}>×</button>
      </header>
      {log && <div className="story-log" role="region" aria-label="항구 조사 기록">
        {LQ_LOG.filter((q) => has(q.f)).map((q) => <p key={q.f}>{q.t}</p>)}
        {!LQ_LOG.some((q) => has(q.f)) && <p>아직 적어 둔 것이 없다.</p>}
      </div>}
      {!log && mode === 'read' && line && (
        <button type="button" className={`village-dialogue-line${line[0] ? '' : ' nar'}`} onClick={next} aria-label="대사 넘기기">
          {line[0] && <b className="eq-who">{line[0]}</b>}{line[1]}<span className="village-dialogue-cue" aria-hidden="true">▾</span>
        </button>
      )}
      {!log && mode === 'wait' && <div className="village-dialogue-line nar" aria-live="polite">…</div>}
      {!log && input === 'pick' && st && <div className="story-picks" role="group" aria-label={st.q || '고르기'}>
        {st.q && <p className="eq-q">{st.q}</p>}
        {st.opts.map((o, i) => <button type="button" key={i} className="story-pick" onClick={() => pickStep(i)}>{typeof o === 'string' ? o : o.t}</button>)}
        {note && <p className="eq-note">{note}</p>}
      </div>}
      {!log && input === 'go' && <div className="eq-row eq-end"><button type="button" className="shop-btn main" onClick={() => { onAct(spotId, 1); onClose(); }}>들어가기</button></div>}

      {/* 01 도면 — 세 지점과 서명(서명을 보면 기록) */}
      {!log && input === 'chart' && <div className="lq-pad">
        <div className="lq-chart" aria-hidden="true"><i/><i/></div>
        {choice([...CHART.map(([t, l], i) => [`${t}${has(['m_dock', 'm_wall', 'm_office', 'm_sign'][i]) ? ' ✓' : ''}`, () => send(i, () => read([l], 'chart'))]), ['닫기', onClose]])}
      </div>}

      {/* 02 로웬 */}
      {!log && input === 'rowenFirst' && choice(ROWEN.picks.map(([t, say], i) => [t, () => send(i, () => read(say))]))}
      {!log && input === 'rowenMore' && choice([['쇠사슬 말고 더 볼 게 있을까요?', () => send(9, () => read(LQ_LINES.rowenHint))], ['그만 가 보겠습니다.', onClose]])}
      {!log && input === 'rowenEpi' && choice(ROWEN.epi.map(([t, say], i) => [t, () => send(10 + i, () => read([...say, ROWEN.photo]))]))}

      {/* 방파제 — 레비아탄 승낙(네크로맨서 계승 창과 같은 틀) */}
      {!log && input === 'levPick' && choice(LV.opts.map((o, i) => [o.t, () => send(i, () => read([...o.lines, ...LV.after], 'levContract'))]))}
      {!log && input === 'levContract' && <div className="eq-contract" role="group" aria-label={LV.title}>
        <b>{LV.title}</b>
        <p>{LV.q}</p>
        <p className="eq-note">{LV.note}</p>
        <div className="eq-row">
          <button type="button" className="shop-btn main" onClick={() => send('yes', (c) => (c === 1 && VIDEO_CUTS[LV_CUT]?.live ? setCut(true) : read(c === 1 ? LV.accept : LV_FAIL[c] || LV.done)))}>{LV.yes}</button>
          <button type="button" className="shop-btn" onClick={() => send('no', () => read(LV.later))}>{LV.no}</button>
        </div>
      </div>}

      {/* 03 숲 흔적 맞추기 */}
      {!log && input === 'match' && <div className="lq-pad" role="group" aria-label="흔적 맞추기">
        {LQ_MATCH.places.map((p, i) => <label key={p} className="eq-row"><span className="eq-label">{p}</span>
          <select value={match[i]} onChange={(e) => setMatch(match.map((x, j) => (j === i ? Number(e.target.value) : x)))}>
            <option value={-1}>고르기</option>{LQ_MATCH.things.map((t, j) => <option key={t} value={j}>{t}</option>)}
          </select></label>)}
        {note && <p className="eq-note">{note}</p>}
        <div className="eq-row"><button type="button" className="shop-btn main" disabled={match.includes(-1)} onClick={() => send(match, (c) => (c === 1 ? read(['|세 흔적이 지도와 겹친다.', '|옛 지도에서 세 흔적이 이룬 삼각형 안쪽에 관리소가 있다. 바로 이 벽이다.'], 'clear') : again('match', '지도에 표시한 위치가 겹치지 않는다.')))}>지도에 맞춰 본다</button>
          <button type="button" className="shop-btn" onClick={onClose}>나중에</button></div>
      </div>}
      {!log && input === 'clear' && choice([['덩굴을 걷어 낸다', () => send('clear', () => read(['|덩굴을 걷어 내자 흙먼지가 인다.', '|작은 돌이 굴러떨어지고 돌문 틈이 드러났다.']))], ['나중에', onClose]])}

      {/* 04 수위 퍼즐 */}
      {!log && input === 'sluice' && <div className="lq-pad" role="group" aria-label="수문 제어대">
        <div className="lq-tanks">{['A', 'B', 'C'].map((n, i) => <div key={n} className="lq-tank"><b>{n}</b><span>{['상부', '중앙', '하부'][i]}</span>
          <div className="lq-gauge" aria-label={`${n} 수위 ${sl[n]}`}><i style={{ height: `${sl[n]}%` }}/></div><em>{sl[n]}</em></div>)}</div>
        <div className="eq-row">{LQ_SLUICE.levers.map((L, i) => <button key={L.n} type="button" className="shop-btn" onClick={() => send(i, (c, x) => {
          if (c === 1) return has('s_done') ? read(['|수위 눈금이 내려간다. 물줄기가 배수로로 빠진다.', '|중앙 통로의 물이 빠지고 계단이 드러났다.']) : again('sluice');
          again('sluice', LQ_SLUICE.levers[x]?.broken ? '6번 — 고장. 손대지 말 것.' : '레버가 걸려 움직이지 않는다. 눈금을 넘칠 것 같다.');
        })}>{L.broken ? `${L.n}번 · 고장` : `${L.n}번 · ${L.from}→${L.to === 'out' ? '배수로' : L.to} ${L.q}`}</button>)}</div>
        <div className="eq-row"><button type="button" className="shop-btn" onClick={() => send('reset', () => again('sluice', '초기화 밸브를 돌렸다. 수위가 처음으로 돌아갔다.'))}>초기화 밸브</button>
          <button type="button" className="shop-btn" onClick={onClose}>나중에</button></div>
        {note && <p className="eq-note">{note}</p>}
      </div>}

      {/* 06 사건 재구성 — 카드를 눌러 차례대로 놓는다 */}
      {!log && input === 'cards' && <div className="lq-pad" role="group" aria-label="사건 재구성">
        <ol className="lq-slots">{LQ_CARDS.map((_, i) => { const c = LQ_CARDS[order[i]]; return <li key={i}>{c ? <button type="button" className="lq-card on" onClick={() => setOrder(order.slice(0, i))}>{c.t}<em>{c.at}</em></button> : <span className="lq-card empty">{i + 1}</span>}</li>; })}</ol>
        <div className="lq-deck">{deck.map((i) => { const c = LQ_CARDS[i], got = has(c.need), used = order.includes(i);
          return <button key={i} type="button" className="lq-card" disabled={!got || used} onClick={() => setOrder([...order, i])}>{got ? <>{c.t}<em>{c.at}</em></> : <>빈 카드<em>{c.where} 기록이 필요하다</em></>}</button>; })}</div>
        {note && <p className="eq-note">{note}</p>}
        <div className="eq-row"><button type="button" className="shop-btn main" disabled={order.length !== LQ_CARDS.length} onClick={() => send(order, (c, x) => (c === 1 ? read(['|카드가 시각 순서대로 정렬된다.', '|기록실 색인 번호가 다시 켜진다.']) : c === 3 ? read(['|아직 모자란 기록이 있다.']) : (setOrder(order.slice(0, Math.max(0, x - 1))), again('cards', `${x}번째 자리 — 앞선 기록과 시각이 맞지 않음`))))}>맞춰 본다</button>
          <button type="button" className="shop-btn" onClick={() => setOrder([])}>다시 놓기</button>
          <button type="button" className="shop-btn" onClick={onClose}>나중에</button></div>
      </div>}

      {/* 08-A 순환 펌프 — 3×3 배관(칸을 누르면 돌아간다) */}
      {!log && input === 'pipe' && <div className="lq-pad" role="group" aria-label="순환 펌프 배관">
        <div className="lq-pipe">
          {LQ_PIPE.tiles.map((t, i) => <button key={i} type="button" className={`lq-tile${t === 'p' ? ' plate' : ''}`} disabled={t === 'p'} aria-label={`${Math.floor(i / 3) + 1}행 ${(i % 3) + 1}열`}
            onClick={() => send(i, () => (has('r_pump') ? read(['|배관이 이어졌다. 비상 순환 모드로 바뀐다.']) : again('pipe', '이음새에서 물이 조금 샌다.')))}>
            {i === LQ_PIPE.inlet && <em className="lq-in">입구</em>}{i === LQ_PIPE.outlet && <em className="lq-out">출구</em>}{glyph(t, rot[i])}<small>{LQ_PIPE.label[Math.floor(i / 3)]}{(i % 3) + 1}</small></button>)}
        </div>
        {note && <p className="eq-note">{note}</p>}
        <div className="eq-row"><button type="button" className="shop-btn" onClick={onClose}>나중에</button></div>
      </div>}

      {/* 08-B 압력 조절기 — 임시 자원 */}
      {!log && input === 'press' && <div className="lq-pad" role="group" aria-label="압력 조절기">
        <div className="eq-row"><span className="eq-label">제어기 자원</span><div className="lq-bar"><i style={{ width: `${pr.res}%` }}/></div><b>{pr.res}</b></div>
        <div className="eq-row">{LQ_PRESS.names.map((n, i) => <button key={n} type="button" className="shop-btn" disabled={!!pr.v[i]} onClick={() => send(i, (c, x) => pressAfter(c, x))}>{n} 누출 밸브 −{LQ_PRESS.valves[i]}{pr.v[i] ? ' ✓' : ''}</button>)}</div>
        <div className="eq-row">
          <button type="button" className="shop-btn main" onClick={() => send(3, (c, x) => pressAfter(c, x))}>최종 차단 −{LQ_PRESS.cut}</button>
          <button type="button" className="shop-btn" onClick={() => send(4, (c, x) => pressAfter(c, x))}>보조 배출 손잡이 −{LQ_PRESS.wrong}</button>
          <button type="button" className="shop-btn" onClick={() => send(5, () => again('press', '안전 충전 패널 — 자원 100, 밸브도 처음으로.'))}>안전 충전 패널</button>
        </div>
        {note && <p className="eq-note">{note}</p>}
      </div>}

      {/* 08-C 중앙 고정 장치 — 보호핀 둘 → 레버를 1.5초 누르고 있기 */}
      {!log && input === 'lock' && <div className="lq-pad" role="group" aria-label="중앙 고정 장치">
        <div className="eq-row">{[0, 1].map((i) => <button key={i} type="button" className="shop-btn" disabled={!!lk.p[i]} onClick={() => onAct(spotId, i)}>보호핀 {i + 1}{lk.p[i] ? ' — 해제됨' : ''}</button>)}</div>
        <div className="eq-row"><button type="button" className="shop-btn main lq-hold" disabled={!lk.p[0] || !lk.p[1]}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); onAct(spotId, 2); }} onPointerUp={() => onAct(spotId, 3)} onPointerCancel={() => onAct(spotId, 3)}
          onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); e.stopPropagation(); onAct(spotId, 2); } }} onKeyUp={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); onAct(spotId, 3); } }}>
          수동 레버 누르고 있기</button>
          <div className="lq-bar"><i style={{ width: `${Math.max(0, Math.min(1, lk.hold / LQ_LOCK.hold)) * 100}%` }}/></div></div>
        <p className="eq-note">{!lk.p[0] || !lk.p[1] ? '보호핀 두 개를 먼저 뺀다.' : `레버를 ${LQ_LOCK.hold}초 동안 놓지 않는다.`}</p>
      </div>}

      <footer className="village-dialogue-actions">
        {LQ_LOG.some((q) => has(q.f)) && <button type="button" className="shop-btn" aria-pressed={log} onClick={() => setLog(!log)}>{log ? '돌아가기' : '항구 조사 기록'}</button>}
        {!log && mode === 'read' && <button type="button" className="shop-btn main" onClick={next}>{at + 1 < lines.length || after ? '다음' : '닫기'}</button>}
        {(log || mode !== 'read') && <button type="button" className="shop-btn" onClick={onClose}>닫기</button>}
      </footer>
    </section>
  </>;
  function pressAfter(c, x) {
    if (c === 1 && has('r_press')) return read(['|추출이 차단됐다. 제어기 자원이 조금 남았다.']);
    if (c === 1 || c === 6) return again('press');
    if (c === 2) return again('press', '보조 배출 손잡이였다. 자원만 줄었다.');
    if (c === 9 && x === 3) return again('press', '세 누출 밸브를 먼저 닫아야 한다.');
    if (c === 9) return again('press', '제어기 자원이 모자라다. 안전 충전 패널에서 처음부터 다시 한다.');
    again('press');
  }
}
