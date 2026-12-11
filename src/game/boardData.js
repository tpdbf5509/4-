/* ── 에르덴 마을 게시판 — 플레이어가 글을 남기는 곳(12월 11일 사용자 요청) ─────────────
   마을 남동쪽 장터 모퉁이의 게시판(villageData.js 소품 'notice')에 말을 걸면 창(BoardPanel.jsx)이 열린다.
   글은 장부(server/src/ledger-board.js)에 저장돼 RPG1~4 모두 같은 글을 본다. 수치는 여기 한 곳만 고친다 — 장부도 이 값을 그대로 쓴다.
   사용자가 정한 것: 분류 넷(일상 · 거래 · 사냥 · 결투)을 쓰는 사람이 고른다 · 가독성. 나머지 수치는 정한 값(notes/에르덴-게시판-정한-값.md) */
import { villageAt } from "./villageData.js";

export const BOARD = {
  cats: [                        // 분류 — 차례 · id 는 저장된 글이 쓰니 뒤에만 더한다
    { id: "daily", name: "일상" },
    { id: "trade", name: "거래" },
    { id: "hunt", name: "사냥" },
    { id: "duel", name: "결투" },
  ],
  titleMin: 2,                   // 제목 글자 수 — 목록 한 줄에 다 보이게 짧게
  titleMax: 30,
  bodyMax: 400,                  // 본문 글자 수 — 한 화면에 읽히는 길이
  bodyLines: 12,                 // 본문 줄 수 — 빈 줄을 길게 늘여 목록을 밀어내지 않게
  gapMs: 60 * 1000,              // 같은 사람이 글을 쓰는 간격(도배 막기)
  mineMax: 5,                    // 한 사람이 게시판에 걸어 둘 수 있는 글 수 — 넘으면 내 글을 지운 뒤 쓴다
  keepDays: 7,                   // 글을 걸어 두는 기간 — 지나면 장부가 지운다
  pageMax: 80,                   // 목록에 보이는 수(새 글 차례)
  rateMs: 1200,                  // 쓰기 · 지우기를 이보다 자주 누르면 잠깐 기다리게 한다
  // 자리 — 마을 소품 'notice'(옛 좌표 1210, 1355)와 같은 곳. 말 걸기는 rpg.js MAPS.dawnwood.npcs 의 bbs
  npc: villageAt({ x: 1210, y: 1355 }),
};
export const BOARD_CAT_IDS = BOARD.cats.map((c) => c.id);
export const boardCatName = (id) => (BOARD.cats.find((c) => c.id === id) || BOARD.cats[0]).name;

const len = (s) => [...s].length;
const cut = (s, n) => [...s].slice(0, n).join("");
// 보이지 않는 글자 · 조종 글자를 뺀다(줄바꿈만 남긴다). 제로폭 글자로 같은 글을 다르게 보이게 하는 것도 막는다
// oxlint-disable-next-line no-control-regex -- 조종 글자를 일부러 지운다
const strip = (s) => String(s == null ? "" : s).replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, "");

export const boardTitle = (s) => strip(s).replace(/\n/g, " ").replace(/\s+/g, " ").trim();
// 본문 — 줄 끝 공백을 지우고, 빈 줄은 하나까지, 줄 수는 BOARD.bodyLines 까지
export const boardBody = (s) => strip(s).split("\n").map((l) => l.replace(/[ \t]+/g, " ").trimEnd())
  .join("\n").replace(/\n{3,}/g, "\n\n").trim().split("\n").slice(0, BOARD.bodyLines).join("\n");

/* 쓰기 검사 — 화면과 장부가 같은 함수를 쓴다. 맞으면 { ok, cat, title, body }, 아니면 { ok:false, err } */
export function boardCheck(p) {
  const cat = p && typeof p.cat === "string" && BOARD_CAT_IDS.includes(p.cat) ? p.cat : null;
  if (!cat) return { ok: false, err: "cat" };
  const title = boardTitle(p.title), body = boardBody(p.body);
  if (len(title) < BOARD.titleMin || len(title) > BOARD.titleMax) return { ok: false, err: "title" };
  if (!body || len(body) > BOARD.bodyMax) return { ok: false, err: "body" };
  return { ok: true, cat, title: cut(title, BOARD.titleMax), body: cut(body, BOARD.bodyMax) };
}
export const boardLen = len;
