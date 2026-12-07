import { test } from "node:test";
import assert from "node:assert/strict";
import { EMOJI, emojiParts, EMOJI_PER_LINE } from "../src/game/emojiData.js";
import { existsSync } from "node:fs";

test("목록의 그림 파일이 모두 있고 id 가 겹치지 않는다", () => {
  assert.equal(new Set(EMOJI.map((e) => e.id)).size, EMOJI.length);
  for (const e of EMOJI) assert.ok(existsSync(`public${e.src}`), e.src);
});
test("허용 목록 토큰만 그림으로 바꾼다", () => {
  const p = emojiParts("안녕 :orc_cry: :evil_x: 끝");
  assert.deepEqual(p.map((x) => (typeof x === "string" ? x : x.id)), ["안녕 ", "orc_cry", " :evil_x: 끝"]);
});
test("한 줄에 최대 개수까지만 그림", () => {
  const p = emojiParts(":fly::fly::fly::fly::fly:");
  assert.equal(p.filter((x) => typeof x !== "string").length, EMOJI_PER_LINE);
});
