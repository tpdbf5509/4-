// 모든 직업 · 무기 스킬이 심연의 탑 카드 판정에 이어져 있는가 — 기본 직업 · 1차 전직 · 섬멸자 · 전설 무기 · 히든 14종(각성 무기 포함). 실행: node --test tools/abyss-cards-jobs.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { HIDDEN, probe, skillsOf } from './abyss-lab.mjs';

// 대기가 1초보다 짧아 「스킬 사용」으로 세지 않는 것(룬과 같은 기준)
const SHORT = new Set(['blood · shot', 'blood · convert']);
// 조건(개방 · 변신)이 안 맞아 쓰이지 않는 것 — 실패한 스킬은 세지 않는다
const UNMET = new Set(['blackdragon · awake', 'wukong · atk']);
// 피해가 정해진 숫자인 것 — 도파민 잭팟(배율 · 치명타 없음)
const FLAT = new Set(['gambler · dopa']);
// 세 번 이어 쓴 뒤에야 대기가 걸린다 — 환급은 그때
const LATE = { 'illusionist · slash': 7.5 };
for (const id of ['base', 'adv', 'sx', 'weapon', ...Object.keys(HIDDEN)]) {
  test(`${id} — 스킬마다 사용 1회 · 스킬 피해 카드 · 저주 · 다중 타격 환급`, () => {
    for (const a of skillsOf(id)) {
      const name = a[0], o = { t: LATE[name] || 5 }, b = probe(a, {}, o);
      assert.equal(b.use, SHORT.has(name) || UNMET.has(name) ? 0 : 1, `${name} 사용 횟수`);
      if (!b.sum || FLAT.has(name)) continue;     // 버프 · 이동 · 소환만 하는 스킬
      const up = probe(a, { 9: 3, 118: 3 }, o), down = probe(a, { 184: 3 }, o);
      assert.ok(Math.abs(up.sum / b.sum - 1.1) < 0.003, `${name} 기술의 정석 ×${up.sum / b.sum}`);
      assert.ok(Math.abs(down.sum / b.sum - 0.85) < 0.003, `${name} 약해진 주문 ×${down.sum / b.sum}`);
      if (b.rec?.all.size >= 4) assert.equal(up.rec.back, 1, `${name} 다중 타격 환급`);
    }
  });
}
