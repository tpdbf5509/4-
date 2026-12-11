/* ── 에르덴 마을 게시판 창 — 상점 창(.shop)의 틀 · 탭 · 버튼을 그대로 쓴다 ─────────────
   전체 · 일상 · 거래 · 사냥 · 결투 · 글쓰기 탭. 글을 누르면 본문을 크게 읽는다. 수치는 boardData.js, 장부는 server/src/ledger-board.js.
   창을 열 때와 "새로 보기"를 누를 때만 읽는다(자동으로 다시 읽지 않는다 — 장부 요청 수를 아낀다) */
import { useCallback, useEffect, useRef, useState } from "react";
import { Frame, Tabs, Head, Empty } from "./ShopPanel.jsx";
import { loadChar } from "./game/rpg.js";
import { blocks } from "./game/block.js";
import { BOARD, boardCatName, boardCheck, boardLen, boardTitle } from "./game/boardData.js";
import { boardAction } from "./net/rpgSave.js";

const ERR = {
  token: "접속 정보를 확인하지 못했습니다. 다시 로그인해 주세요.", live: "현재 서버 접속 상태를 확인해 주세요.", place: "에르덴 마을에서 이용할 수 있습니다.",
  rate: "잠시 뒤 다시 눌러 주세요.", cat: "분류를 골라 주세요.", title: `제목은 ${BOARD.titleMin}~${BOARD.titleMax}자로 적어 주세요.`,
  body: `본문은 1~${BOARD.bodyMax}자로 적어 주세요.`, same: "바로 앞에 올린 글과 같습니다.", mine: `글은 한 사람이 ${BOARD.mineMax}개까지 걸 수 있습니다. 내 글을 지운 뒤 올려 주세요.`,
  gone: "이미 지워진 글입니다.", own: "내 글만 지울 수 있습니다.", test: "테스트 서버에서는 게시판을 쓸 수 없습니다.", net: "연결을 확인하지 못했습니다. 다시 시도해 주세요.",
};
const errOf = (r) => (r?.err === "gap" ? `${r.wait || 1}초 뒤에 다시 올릴 수 있습니다.` : ERR[r?.err] || ERR.net);
const ago = (at) => {
  const m = Math.floor((Date.now() - at) / 60000);
  if (m < 1) return "방금";
  if (m < 60) return `${m}분 전`;
  const hr = Math.floor(m / 60);
  return hr < 24 ? `${hr}시간 전` : `${Math.floor(hr / 24)}일 전`;
};
const Cat = ({ id }) => <span className={`bbs-cat bbs-${id}`}>{boardCatName(id)}</span>;

// 장부와 주고받기 — 전용 서버 방이면 서버가 입장권으로 부른다(room.ledger), 예전 방식은 화면이 직접 부른다
function useBoard(o) {
  const cur = useRef(o);
  useEffect(() => { cur.current = o; });
  const [list, setList] = useState(null), [busy, setBusy] = useState(false), [note, setNote] = useState(null);
  const working = useRef(false);
  const call = useCallback(async (op, args = {}) => {
    const c = loadChar(), x = cur.current;
    if (!(c?.linked && c.tok && c.name === x.selfName)) { setNote({ ok: false, msg: "서버 계정으로 접속한 캐릭터만 게시판을 쓸 수 있습니다.", at: Date.now() }); return null; }
    if (working.current) return null;
    working.current = true; setBusy(true);
    try {
      const r = x.room?.viaServer ? await x.room.ledger("board", { op, args }) : await boardAction(c.name, c.tok, x.seats[x.seat]?.id, op, args);
      if (!r?.ok) { setNote({ ok: false, msg: errOf(r), at: Date.now() }); return null; }
      setList(r.list || []);
      if (op !== "get") setNote({ ok: true, msg: op === "post" ? "게시판에 글을 걸었습니다" : "글을 지웠습니다", at: Date.now() });
      return r;
    } catch { setNote({ ok: false, msg: ERR.net, at: Date.now() }); return null; }
    finally { working.current = false; setBusy(false); }
  }, []);
  return { list, busy, note, call };
}

function Write({ api, onDone }) {
  const [cat, setCat] = useState(null), [title, setTitle] = useState(""), [body, setBody] = useState("");
  const p = boardCheck({ cat, title, body });
  const tn = boardLen(boardTitle(title)), bn = boardLen(body.trim());
  const stop = (e) => e.stopPropagation();          // 입력 칸의 글자가 게임 조작으로 넘어가지 않게
  return (
    <div className="bbs-write" onKeyDown={stop} onKeyUp={stop}>
      <Head sub="글에 맞는 분류를 하나 고르세요">분류</Head>
      <div className="bbs-cats" role="radiogroup" aria-label="분류">
        {BOARD.cats.map((c) => (
          <button key={c.id} type="button" role="radio" aria-checked={cat === c.id} className={`bbs-pick bbs-${c.id} ${cat === c.id ? "on" : ""}`} onClick={() => setCat(c.id)}>{c.name}</button>
        ))}
      </div>
      <label className="bbs-field">
        <span>제목<small>{tn}/{BOARD.titleMax}</small></span>
        <input value={title} maxLength={BOARD.titleMax + 10} placeholder="한 줄로 짧게 적어 주세요" onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label className="bbs-field">
        <span>본문<small className={bn > BOARD.bodyMax ? "over" : ""}>{bn}/{BOARD.bodyMax}</small></span>
        <textarea value={body} rows={7} maxLength={BOARD.bodyMax + 40} placeholder="하고 싶은 말을 적어 주세요" onChange={(e) => setBody(e.target.value)} />
      </label>
      <p className="bbs-rule">글은 {BOARD.keepDays}일 동안 걸립니다. 한 사람이 {BOARD.mineMax}개까지 걸 수 있고 {Math.round(BOARD.gapMs / 1000)}초에 한 번 올립니다. 내 글은 언제든 지울 수 있습니다.</p>
      <div className="shop-btns bbs-send">
        <button type="button" className="shop-btn main" disabled={!p.ok || api.busy}
          onClick={async () => { const r = await api.call("post", { cat: p.cat, title: p.title, body: p.body }); if (r) onDone(p.cat); }}>올리기</button>
      </div>
    </div>
  );
}

export default function BoardPanel({ h, selfName, room, seats, seat, onClose }) {
  const api = useBoard({ selfName, room, seats, seat });
  const [tab, setTab] = useState("all"), [open, setOpen] = useState(null);
  const { call } = api;
  useEffect(() => { call("get"); }, [call]);
  const all = (api.list || []).filter((x) => !blocks(h, x.name));   // 차단한 사람의 글은 띄우지 않는다(block.js)
  const shown = tab === "all" ? all : all.filter((x) => x.cat === tab);
  const post = open && all.find((x) => x.id === open);
  const pickTab = (t) => { setTab(t); setOpen(null); };
  const count = (id) => all.filter((x) => x.cat === id).length || undefined;
  return (
    <Frame title="마을 게시판" sub="에르덴 사람들이 남긴 글 · RPG1~4가 같은 게시판을 봅니다" coins={h.coins} admin={h.admin} note={api.note} onClose={onClose}>
      <Tabs on={tab} set={pickTab} tabs={[["all", "전체", all.length || undefined], ...BOARD.cats.map((c) => [c.id, c.name, count(c.id)]), ["write", "글쓰기"]]} />
      {tab === "write" && <Write api={api} onDone={(c) => pickTab(c)} />}
      {tab !== "write" && !api.list && <Empty>{api.busy ? "게시판을 읽는 중입니다." : "게시판을 읽지 못했습니다."}</Empty>}
      {tab !== "write" && api.list && post && (
        <article className="bbs-read">
          <button type="button" className="shop-btn bbs-back" onClick={() => setOpen(null)}>목록으로</button>
          <div className="bbs-read-meta"><Cat id={post.cat} /><span>{post.name}</span><span>{ago(post.at)}</span></div>
          <h3 className="bbs-read-title">{post.title}</h3>
          <p className="bbs-read-body">{post.body}</p>
          {post.del && (
            <div className="shop-btns bbs-send">
              <button type="button" className="shop-btn" disabled={api.busy}
                onClick={async () => { if (await call("del", { id: post.id })) setOpen(null); }}>{post.mine ? "내 글 지우기" : "관리자 삭제"}</button>
            </div>
          )}
        </article>
      )}
      {tab !== "write" && api.list && !post && (
        <>
          <Head sub={<button type="button" className="shop-btn" disabled={api.busy} onClick={() => call("get")}>새로 보기</button>}>
            {tab === "all" ? "모든 글" : `${boardCatName(tab)} 글`}
          </Head>
          {!shown.length && <Empty>아직 올라온 글이 없습니다. 글쓰기 탭에서 첫 글을 남겨 보세요.</Empty>}
          <ul className="bbs-list">
            {shown.map((x) => (
              <li key={x.id}>
                <button type="button" className={`bbs-row ${x.mine ? "mine" : ""}`} onClick={() => setOpen(x.id)}>
                  <Cat id={x.cat} />
                  <span className="bbs-title">{x.title}</span>
                  <span className="bbs-meta">{x.name} · {ago(x.at)}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Frame>
  );
}
