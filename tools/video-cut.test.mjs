// 렌더 영상 컷신 — 영상 파일이 있고, 단계 이름 · 자막 칸이 차례대로 겹치지 않는지 본다
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {VIDEO_CUTS} from '../src/game/cutsceneData.js';

test('영상 컷신 칸', () => {
  for (const [id, c] of Object.entries(VIDEO_CUTS)) {
    assert.ok(existsSync(new URL(`../public${c.src}`, import.meta.url)), `${id} 영상 파일`);
    for (const list of [c.label, c.text]) {
      let end = 0;
      for (const [a, b, s] of list) { assert.ok(a >= end && b > a && s, `${id} ${s}`); end = b; }
    }
  }
});
