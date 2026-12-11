// Leviathan 007 획득 루트 「가라앉은 항구」 — 테스트 서버에서 도서관부터 해금 · 후일담까지 한 번에 지나가는지, 실제 게임에는 닫혀 있는지 본다.
//   node --test tools/levi-quest.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { lqInput, tickLq, lqHas, lqSpotById, lqSpotNear, lqSpotShown, cleanLu, protectLu, packLq, applyLq, lqStage, lqView, pipeSolved, pipeOpen, sluicePull, sluiceOpen, raftUp, lqCp } from '../src/game/leviQuest.js';
import { LQ_ROUTE, LQ_ROWEN_MAP, LQ_ROWEN, LQ_FLAGS, LQ_SPOTS, LQ_MAPS, LQ_EXITS, LQ_STAGES, LQ_SLUICE, LQ_PIPE, LQ_ESCAPE as ES, LQ_CARDS } from '../src/game/leviQuestData.js';
import { LEVIATHAN } from '../src/game/leviathanData.js';
import { MAPS, SNAP_ORDER } from '../src/game/rpg.js';
import { cleanBag } from '../src/game/shop.js';

function world(test) {
  const h = { pi: 0, loaded: true, down: 0, map: 'erden-library', x: 0, y: 0, dir: 1, bag: { v: 0 } };
  const g = { test, heroes: [h] };
  const said = [];
  const E = {
    fx: () => {}, say: (g0, m, x, y, t) => said.push(t), sys: (g0, pi, t) => said.push(t),
    place: (g0, hh, x, y) => { hh.x = x; hh.y = y; },
    goMap: (g0, hh, to, at) => { hh.map = to; [hh.x, hh.y] = at; hh.gateCd = 1.2; },
  };
  return { g, h, E, said };
}
function at(w, id) {
  const s = lqSpotById(id);
  w.h.map = s.map; w.h.x = s.at[0]; w.h.y = s.at[1];
  tickLq(w.E, w.g, w.h, 0.05);
  return s;
}
const R = (w) => (w.h.lqRun ? w.h.lqRun.R : [-1, -1, 0, 0]);
// 화면처럼 — 그 자리에 서서 말 걸기 키로 잡히는 자리여야 누를 수 있다(같은 자리에 겹친 문이 가려지지 않는지)
const act = (w, id, v) => {
  const s = at(w, id);
  if (lqSpotShown(w.h, s)) assert.equal(lqSpotNear(w.h, true)?.id, id, `${id} 자리에 서면 이 자리가 잡혀야 한다`);
  lqInput(w.E, w.g, 0, { op: 'act', id, v }); return R(w)[1];
};
const tick = (w, sec) => { for (let t = 0; t < sec; t += 0.05) { w.h.gateCd = Math.max(0, (w.h.gateCd || 0) - 0.05); tickLq(w.E, w.g, w.h, 0.05); } };
// 배관 — 정답 방향(입구 → 출구)을 찾을 때까지 칸을 돌린다(화면이 보내는 값과 같다)
function solvePipe(w) {
  for (let n = 0; n < 4 ** 4 && !lqHas(w.h, 'r_pump'); n++) {
    const rot = w.h.lqRun.pz.pipe, want = { 3: [3, 1], 4: [3, 2], 7: [0, 1], 8: [3, 1] };
    const i = Object.keys(want).map(Number).find((c) => { const o = pipeOpen(LQ_PIPE.tiles[c], rot[c]); return !want[c].every((d) => o.includes(d)); });
    act(w, 'ct-pump', i);
  }
}

test('되돌리면(LQ_ROUTE.live false) 실제 게임에 열리지 않는다', () => {
  assert.equal(LQ_ROUTE.live, true);                              // 12월 6일 사용자 「이제 실제 게임에 적용하자」
  assert.equal(LEVIATHAN.live, true);
  LQ_ROUTE.live = false;
  try {
  const w = world(false);
  assert.equal(act(w, 'lb-chart', 3), -1);
  assert.equal(lqHas(w.h, 'm_sign'), false);
  w.h.map = 'luen'; w.h.x = lqSpotById('vl-rowen').at[0]; w.h.y = lqSpotById('vl-rowen').at[1];
  assert.equal(lqSpotNear(w.h), null);
  assert.equal(packLq(w.h), 0);                                   // 영웅 줄 68 도 비어 있다
  } finally { LQ_ROUTE.live = true; }
});

test('맵 7곳은 MAP_IDS 끝에 붙고 안전 지역이다 · 출구가 이어진다', () => {
  const ids = LQ_MAPS.map((m) => m.id);
  const i0 = SNAP_ORDER.maps.indexOf(ids[0]);   // 그 뒤에는 룬 던전 맵(12월 11일)만
  assert.deepEqual(SNAP_ORDER.maps.slice(i0, i0 + ids.length), ids);
  assert.ok(SNAP_ORDER.maps.slice(i0 + ids.length).every((id) => id.startsWith('rn_')));
  for (const id of ids) { assert.ok(MAPS[id].safe); assert.ok(MAPS[id].story); assert.ok(MAPS[id].walk); }
  for (const q of LQ_EXITS) assert.ok(MAPS[q.to], q.to);
  for (const s of LQ_SPOTS) { assert.ok(MAPS[s.map], s.id); if (s.act.to) assert.ok(MAPS[s.act.to], s.id); }
  // 깃발은 저장 값 — 24개씩 묶음 두 개 안에 든다
  assert.ok(LQ_FLAGS.length <= 48);
});

test('로웬은 루엔 마을 연못가 — 방파제에서 돌아오면 로웬 앞, 길 · 건물 막힘 밖', () => {
  assert.equal(LQ_ROWEN_MAP, 'luen');
  const s = lqSpotById('vl-rowen'), back = LQ_EXITS.find((q) => q.map === 'levi_breakwater');
  assert.equal(s.map, 'luen');
  assert.equal(back.to, 'luen');
  assert.ok(Math.hypot(back.back[0] - LQ_ROWEN[0], back.back[1] - LQ_ROWEN[1]) < s.r + 40, '돌아온 자리에서 몇 걸음이면 로웬');
  for (const st of LQ_STAGES.filter((q) => q.map === 'luen')) assert.ok(Math.hypot(st.at[0] - LQ_ROWEN[0], st.at[1] - LQ_ROWEN[1]) < s.r + 40, st.name);
  const M = MAPS.luen, open = (x, y) => !M.blocks.some((b) => Math.hypot(x - b.x, (y - b.y) / 0.62) < b.r + 16);
  assert.ok(open(...back.back), '돌아온 자리가 막히지 않는다');
  for (const st of LQ_STAGES.filter((q) => q.map === 'luen')) assert.ok(open(...st.at), st.name);
});

test('퍼즐 규칙 — 수위 · 배관', () => {
  const sl = { ...LQ_SLUICE.start };
  for (const n of [1, 2, 1, 2]) assert.equal(sluicePull(sl, n), 'ok');   // 기획서 정답 예시 2 → 3 → 2 → 3
  assert.deepEqual(sl, { A: 60, B: 20, C: 0 });
  assert.equal(sluiceOpen(sl), true);
  assert.equal(sluicePull({ ...LQ_SLUICE.start }, 3), 'broken');          // 6번 고장
  assert.equal(sluicePull({ A: 60, B: 100, C: 0 }, 0), 'range');          // 넘치는 조작은 막는다
  assert.equal(sluicePull({ A: 60, B: 60, C: 0 }, 2), 'range');           // 빈 하부에서 배수 없음
  // 배관 정답: (2,1) 직선 0 · (2,2) 굽은관 0 · (3,2) 굽은관 2 · (3,3) 직선 0
  assert.equal(pipeSolved([0, 0, 0, 0, 0, 0, 0, 2, 0]), true);
  assert.equal(pipeSolved([0, 0, 0, 1, 0, 0, 0, 2, 0]), false);
});

test('테스트 서버 — 도서관부터 해금 · 후일담까지', () => {
  const w = world(true), h = w.h;
  // 01 MAP — 도면 세 지점 · 서명. 서명 전에는 사서 단추가 없다
  at(w, 'lb-chart');
  assert.equal(lqSpotNear(h, true)?.id, 'lb-chart');
  for (const v of [0, 1, 2]) act(w, 'lb-chart', v);
  assert.equal(lqHas(h, 'm_sign'), false);
  act(w, 'lb-chart', 3);
  assert.equal(lqHas(h, 'm_sign'), true);
  assert.equal(act(w, 'lb-librarian', 2), 1);                     // 「알겠습니다」로 끝내도 된다
  // 02 WITNESS — B 만 골라도 숲 단서
  act(w, 'vl-path');
  assert.equal(h.map, 'dawnwood');                                 // 옛길은 대화 전에는 보이지 않는다
  assert.equal(lqHas(h, 'w_talk'), false);
  act(w, 'vl-rowen', 1);
  assert.equal(lqHas(h, 'w_talk'), true);
  act(w, 'vl-path');
  assert.equal(h.map, 'levi_forest');
  // 03 TRACE — 흔적 셋 전에는 벽이 잠김, 틀린 맞추기, 맞추기 → 덩굴 → 수로
  assert.equal(act(w, 'fr-wall', [0, 1, 2]), 3);
  for (const id of ['fr-anchor', 'fr-pillar', 'fr-sign']) act(w, id);
  assert.equal(act(w, 'fr-wall', [1, 0, 2]), 2);
  assert.equal(act(w, 'fr-wall', [0, 1, 2]), 1);
  assert.equal(lqHas(h, 't_open'), false);                        // 위치를 아는 것만으로는 열리지 않는다
  act(w, 'fr-wall', 'clear');
  act(w, 'fr-door');
  assert.equal(h.map, 'levi_sluice');
  // 04 SLUICE — 물 찬 통로에 들어가면 밀려 나온다 · 6번 고장 · 초기화 · 정답
  h.x = 1210; h.y = 500; tick(w, 0.1);
  assert.ok(h.y > 860);
  assert.equal(act(w, 'sl-ctrl', 3), 9);
  act(w, 'sl-ctrl', 0); act(w, 'sl-ctrl', 'reset');
  assert.deepEqual(h.lqRun.pz.sl, LQ_SLUICE.start);
  for (const v of [1, 2, 1, 2]) act(w, 'sl-ctrl', v);
  assert.equal(lqHas(h, 's_done'), true);
  h.gateCd = 0; h.x = 1210; h.y = 240; tick(w, 0.1);
  assert.equal(h.map, 'levi_port');
  // 05 PORT — 필수 셋 전에는 안내판이 잠김
  assert.equal(act(w, 'pt-board', 0), 3);
  for (const id of ['pt-office', 'pt-guard', 'pt-wall', 'pt-house']) act(w, id);
  assert.equal(act(w, 'pt-board', 0), 1);
  act(w, 'pt-door');
  assert.equal(h.map, 'levi_observatory');
  // 06 ARCHIVE — 카드가 모자라면 잠김 → 틀린 차례(처음 어긋난 자리) → 정답 → 기록실 두 단계 → 격리 구역
  assert.equal(act(w, 'ob-table', [0, 1, 2, 3, 4, 5]), 3);
  for (const id of ['ob-gauge', 'ob-approve', 'ob-term']) act(w, id);
  assert.equal(act(w, 'ob-table', [0, 2, 1, 3, 4, 5]), 2);
  assert.equal(R(w)[3], 2);
  assert.equal(act(w, 'ob-table', LQ_CARDS.map((c, i) => i)), 1);
  act(w, 'ob-archive', 0); act(w, 'ob-archive', 0);
  assert.equal(lqHas(h, 'o_key'), true);
  act(w, 'ob-cdoor', 0);
  assert.equal(h.map, 'levi_observatory');                          // 문패를 먼저 읽는다
  act(w, 'ob-cdoor', 1);
  assert.equal(h.map, 'levi_containment');
  // 07 SIGHT — 관측창 6초 장면(건너뛰어도 같은 상태)
  assert.equal(act(w, 'ct-pump', 0), 3);
  act(w, 'ct-window');
  assert.equal(h.lqRun.sc.k, 'sight');
  lqInput(w.E, w.g, 0, { op: 'skip' }); tick(w, 0.1);
  assert.equal(h.lqRun.sc, null);
  // 08 RELEASE — 펌프 → 압력(잘못된 손잡이 · 모자람 · 충전) → 고정 장치 1.5초
  assert.equal(act(w, 'ct-press', 0), 3);
  act(w, 'ct-pump', 'open'); solvePipe(w);
  assert.equal(lqHas(h, 'r_pump'), true);
  assert.equal(act(w, 'ct-press', 3), 9);                          // 밸브가 먼저
  act(w, 'ct-press', 4); act(w, 'ct-press', 4); act(w, 'ct-press', 0); act(w, 'ct-press', 1); act(w, 'ct-press', 2);   // 100 − 15 − 15 − 60 = 10
  assert.equal(h.lqRun.pz.pr.res, 10);
  assert.equal(act(w, 'ct-press', 3), 9);
  act(w, 'ct-press', 5);
  assert.equal(h.lqRun.pz.pr.res, 100);
  for (const v of [2, 0, 1, 3]) act(w, 'ct-press', v);
  assert.equal(lqHas(h, 'r_press'), true);
  assert.equal(h.lqRun.pz.pr.res, 10);
  act(w, 'ct-lock', 2);
  assert.equal(h.lqRun.pz.lk.hold, -1);                           // 보호핀이 먼저
  act(w, 'ct-lock', 0); act(w, 'ct-lock', 1); act(w, 'ct-lock', 2);
  tick(w, 1.0); act(w, 'ct-lock', 3);                             // 1.5초 전에 놓으면 처음부터
  assert.equal(lqHas(h, 'r_release'), false);
  act(w, 'ct-lock', 2); tick(w, 1.6);
  assert.equal(lqHas(h, 'r_release'), true);                      // 결과가 먼저 저장되고 장면이 돈다
  assert.equal(h.lqRun.sc.k, 'release');
  act(w, 'ct-back');
  assert.notEqual(h.map, 'levi_observatory');                     // 뒤 문은 무너졌다
  act(w, 'ct-south');
  assert.equal(h.map, 'levi_escape');
  // 09 ESCAPE — 체크포인트를 차례로 · 쓰러지면 직전 체크포인트
  tick(w, 0.05);
  assert.ok(h.lqRun.tr);
  h.lqRun.tr.inv = 0; h.lqRun.tr.hp = 1; h.lqRun.tr.deb = [{ x: h.x, y: h.y, t: ES.debris.warn - 0.01 }];
  tick(w, 0.05);
  assert.equal(h.lqRun.tr.hp, ES.hp);
  for (let c = 1; c <= 3; c++) { const r = ES.reach[c]; h.x = (r[0] + r[2]) / 2; h.y = (r[1] + r[3]) / 2; tick(w, 0.05); assert.equal(lqCp(h), c); }
  // 출구 구간에서 물 구간으로 되돌아가도 가라앉은 발판 위 물에서는 직전 체크포인트(출구)로 돌아온다
  { const tr = h.lqRun.tr; tr.t = 0;                                 // 0초: 발판 0 · 2 · 3 이 떠 있고 1 은 가라앉았다
    h.x = ES.rafts[1][0]; h.y = ES.rafts[1][1]; tick(w, 0.05);
    assert.deepEqual([h.x, h.y], ES.cps[3], '출구 구간에서도 물에 빠진다');
    tr.t = 0; h.x = ES.rafts[2][0]; h.y = ES.rafts[2][1]; tick(w, 0.05);
    assert.notDeepEqual([h.x, h.y], ES.cps[3], '떠 있는 발판 위는 안전'); }
  // 10 AWAKEN — 빗나감 → 2초 뒤 회복 → 표식에 맞히면 0.65초에 수문
  lqInput(w.E, w.g, 0, { op: 'skill', s: 'R', x: 400, y: 1300 });
  assert.equal(h.lqRun.tr.pr, ES.press - ES.cost);
  tick(w, 2.1);
  assert.equal(h.lqRun.tr.pr, ES.press);
  lqInput(w.E, w.g, 0, { op: 'skill', s: 'R', x: ES.mark[0], y: ES.mark[1] });
  tick(w, 0.7);
  assert.equal(lqHas(h, 'e_gate'), true);
  h.x = 2100; h.y = 1250; tick(w, 1);
  assert.equal(h.map, 'levi_escape');                              // 수문이 다 들리기 전
  tick(w, 2); h.gateCd = 0; tick(w, 0.1);
  assert.equal(h.map, 'levi_breakwater');
  assert.equal(lqHas(h, 'a_unlock'), false);                      // 바다의 레비아탄과 대화해 승낙해야 한다
  h.x = 1500; h.y = 700; tick(w, 0.05);
  assert.equal(lqHas(h, 'a_unlock'), false);                      // 걸어 들어가기만 해서는 해금되지 않는다
  assert.equal(lqSpotNear(h, true)?.id, 'bw-leviathan');           // 부두 끝(걷는 네모 안)에서 바다의 레비아탄에게 말을 걸 수 있다
  assert.equal(act(w, 'bw-leviathan', 0), 1);                      // 대답 고르기 — 기록 없음
  assert.equal(act(w, 'bw-leviathan', 'no'), 1);
  assert.equal(lqHas(h, 'a_unlock'), false);
  assert.equal(act(w, 'bw-leviathan', 'yes'), 1);
  assert.equal(lqHas(h, 'a_unlock'), true);
  assert.equal(h.bag.hj.active, 'leviathan');                      // 승낙하면 직업이 켜진다(12월 6일 실제 게임)
  const v0 = h.bag.v;
  assert.equal(act(w, 'bw-leviathan', 'yes'), 6);                  // 해금 기록은 한 번만
  assert.equal(h.bag.v, v0);
  // 11 EPILOGUE — 후일담 뒤에만 사진
  h.map = 'luen'; tick(w, 4);
  act(w, 'vl-photo');
  assert.equal(lqHas(h, 'x_photo'), false);
  act(w, 'vl-rowen', 11);
  assert.equal(lqHas(h, 'x_talk'), true);
  act(w, 'vl-photo');
  assert.equal(lqHas(h, 'x_photo'), true);
});

test('저장 · 스냅샷 — 진행은 가방 lu, 화면 저장으로는 만들 수 없다', () => {
  const w = world(true);
  lqStage(w.h, 9);
  assert.equal(w.h.map, 'levi_escape');
  const kept = cleanLu(w.h.bag.lu);
  assert.ok(kept && kept.f.some(Boolean));
  assert.deepEqual(cleanBag({ lu: w.h.bag.lu }).lu, kept);
  // 화면이 만든 진행은 버리고 장부에 있던 진행만 남긴다
  assert.equal(protectLu({ bag: { lu: kept } }, { bag: {} }).bag.lu, undefined);
  assert.deepEqual(protectLu({ bag: { lu: { f: [0, 0], c: 0 } } }, { bag: { lu: kept } }).bag.lu, kept);
  // 영웅 줄 68 — 손님 화면도 탈출 상태를 본다
  tickLq(w.E, w.g, w.h, 0.05);
  const o = {}; applyLq(o, JSON.parse(JSON.stringify(packLq(w.h))));
  assert.equal(o.lvt, 1);
  assert.equal(o.lqv.tr.hp, ES.hp);
  assert.deepEqual(lqView(w.h).tr.cp, o.lqv.tr.cp);
  // 일반 맵으로 나가면 탈출 · 퍼즐 중간 값을 거둔다(체크포인트는 남는다)
  w.h.map = 'plaza'; tick(w, 4);
  assert.equal(w.h.lqRun, null);
  assert.ok(LQ_STAGES.length === 11);
});

test('고래 발판 — 6초마다 3초, 발판마다 2초 어긋난다', () => {
  assert.equal(raftUp(0.5, 0), true);
  assert.equal(raftUp(3.5, 0), false);
  assert.equal(raftUp(2.5, 1), true);
  assert.equal(raftUp(0.5, 1), false);
});

test('문을 거치지 않고 들어온 맵에서는 조사 자리가 작동하지 않는다(서버 순차 검증)', () => {
  const w = world(true), h = w.h;
  for (const [id, v] of [['ct-window'], ['pt-office'], ['sl-ctrl', 1], ['ob-gauge'], ['fr-anchor']]) {
    const s = at(w, id);
    assert.equal(lqSpotShown(h, s), false, id);
    lqInput(w.E, w.g, 0, { op: 'act', id, v });
  }
  assert.ok(!h.bag.lu || h.bag.lu.f.every((x) => !x));
});

test('내 문구 · 낙석은 나에게만(only) · 다시 접속하면 루트 맵 제자리', async () => {
  const w = world(true), h = w.h, out = [];
  w.E.fx = (g0, m, f) => out.push(f);
  h.bag.lu = { f: [0, 0], c: 0 };
  h.map = 'levi_sluice'; h.x = 1210; h.y = 500; tickLq(w.E, w.g, h, 0.05);   // 물 찬 통로
  assert.ok(out.length && out.every((f) => f.only === 0));
  const { MAPS: M } = await import('../src/game/rpg.js');
  assert.ok(LQ_MAPS.every((m) => M[m.id].lq));
});

// 12월 6일 실제 게임 — 승낙은 유일 규칙(hiddenUnique.js)을 거친다
test('승낙 — 전용 서버는 장부 답을 기다리고, 이미 다른 사람이 가졌으면 막는다', () => {
  for (const [rep, code, on] of [[{ id: 'leviathan', ok: true }, 1, true], [{ id: 'leviathan', ok: false, err: 'taken' }, 4, false], [{ id: 'leviathan', ok: false, err: 'account' }, 5, false]]) {
    const w = world(false), h = w.h;
    w.g.server = 1; h.admin = 0;
    lqStage(h, LQ_STAGES.length - 1);
    const i = LQ_FLAGS.indexOf('a_unlock'); h.bag.lu.f[Math.floor(i / 24)] &= ~(1 << (i % 24));   // 승낙 바로 앞
    const s = lqSpotById('bw-leviathan'); h.map = s.map; h.x = s.at[0]; h.y = s.at[1];
    lqInput(w.E, w.g, 0, { op: 'act', id: 'bw-leviathan', v: 'yes' });
    assert.deepEqual(w.g.hjq, [{ pi: 0, id: 'leviathan' }]);          // 방이 장부에 묻는다
    assert.equal(lqHas(h, 'a_unlock'), false);
    h.hjr = rep; tickLq(w.E, w.g, h, 0.05);
    assert.equal(lqView(h).R[1], code);
    assert.equal(lqHas(h, 'a_unlock'), on);
    assert.equal(h.bag.hj?.active === 'leviathan', on);
  }
});
