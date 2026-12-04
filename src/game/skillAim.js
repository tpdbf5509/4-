/* 마우스 조준은 스킬 입력에만 싣는다. 이동·평타·대쉬의 방향은 바꾸지 않는다. */
export function cleanSkillAim(aim) {
  if (!Array.isArray(aim) || aim.length !== 2 || !aim.every(Number.isFinite)) return null;
  const length = Math.hypot(...aim);
  return length > .001 && length < 1e6 ? aim.map(v => v / length) : null;
}
// 포인터는 CSS 크기에서 캔버스 좌표로 바꿔 보관한다. 시전할 때 현재 카메라와 총구 높이를 반영한다.
export function pointerSkillAim(h, cam, pointer, squash) {
  if (!h || !cam || !pointer || pointer.map !== h.map) return null;
  const z = cam.z || 1;   // 카메라를 뒤로 당긴 맵(bodyScale.js)
  return cleanSkillAim([pointer.x / z + cam.x - h.x, (pointer.y / z + cam.y - (h.y - 34)) / squash]);
}
// 포인터가 가리킨 땅 자리(월드 좌표) — 그림자 일섬처럼 "포인터 가까운 적"을 고르는 스킬이 쓴다
export function cleanSkillPt(pt) {
  if (!Array.isArray(pt) || pt.length !== 2 || !pt.every(Number.isFinite) || pt.some(v => Math.abs(v) > 1e6)) return null;
  return [pt[0], pt[1]];
}
export function pointerSkillPt(h, cam, pointer) {
  if (!h || !cam || !pointer || pointer.map !== h.map) return null;
  const z = cam.z || 1;
  return [Math.round(pointer.x / z + cam.x), Math.round(pointer.y / z + cam.y)];
}
export const aimedSkillInput = (kind, dir) => ['skill', 'use', 'wskill', 'waim'].includes(kind)
  || (kind === 'wcharge' && dir !== 'cancel') || (kind === 'adv' && dir?.op === 'use') || (kind === 'blood' && ['press', 'release', 'aim', 'sword'].includes(dir?.op))
  || (kind === 'hidden' && (dir?.op === 'use' || dir?.op === 'aim'))   // aim — 하이퍼 레일 캐논이 쏘는 동안 포인터를 다시 받는다
  || (kind === 'fire' && (dir === true || dir === 'aim'));   // 엔지니어 평타 — 포인터 쪽으로 쏜다(rpgInput 이 엔지니어만 받는다)   // 히든 직업 Gambler 002 — 지점 스킬이 포인터 자리로 간다

/* 엔지니어 평타 몸 조준(12월 4일 사용자 "포인터를 정확히 따라가게 · 눈으로 봐도 안 맞는다") — 몹 몸 높이는 그림마다 달라 판정 쪽 어림값으로는
   머리를 짚으면 빗나갔다. 화면이 실제로 그린 몸 높이(MOB_TOPS, rpgArt drawMobMarks 가 적는다)로 포인터가 짚은 몹을 찾아 그 몹의 손 높이 자리를 보낸다.
   ① 포인터가 몸 위에 있는 몹(여럿이면 가까운 쪽) ② 없으면 손 높이에서 포인터로 그은 화면 선이 몸을 지나는 가장 앞의 몹 ③ 없으면 포인터 그대로.
   판정은 서버가 그대로 한다(보낸 자리 쪽으로 쏠 뿐) */
export const MOB_TOPS = new Map();
export function engineerAimPt(g, h, pt, lift, range, squash) {
  if (!pt || !h || !g || !Array.isArray(g.mobs)) return pt;
  const my = h.y - lift, sx = pt[0] - h.x, sy = pt[1] - my, n = Math.hypot(sx, sy);
  if (n < 1) return pt;
  const ux = sx / n, uy = sy / n;
  let on = null, onD = Infinity, line = null, lineA = Infinity;
  for (const m of g.mobs) {
    if (!m || m.dead || !(m.hp > 0) || m.map !== h.map) continue;
    const rr = (m.rad || 16) * 0.5, d = Math.hypot(m.x - h.x, (m.y - h.y) / squash);
    if (d - rr > range) continue;
    const top = MOB_TOPS.get(m.id) || Math.max(26, (m.rad || 16) * 2), hw = Math.max(14, rr + 8);
    if (Math.abs(pt[0] - m.x) <= hw && pt[1] <= m.y + 8 && pt[1] >= m.y - top) { if (d < onD) { onD = d; on = m; } continue; }
    const dx = m.x - h.x, ty = m.y - top - my, fy = m.y + 4 - my;
    const c1 = dx * uy - ty * ux, c2 = dx * uy - fy * ux;
    const off = c1 * c2 <= 0 ? 0 : Math.min(Math.abs(c1), Math.abs(c2)), along = dx * ux + ((ty + fy) / 2) * uy;
    if (along > 0 && off <= hw && along < lineA) { lineA = along; line = m; }
  }
  const o = on || line;
  return o ? [Math.round(o.x), Math.round(o.y - lift)] : pt;
}
