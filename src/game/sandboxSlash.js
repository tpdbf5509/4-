// 연습장은 첫 번째 영웅과 자체 시계·소리만 사용한다.
import { SANDBOX } from "./sandboxData.js";
import { wySync, wyvernOn } from "./wyvernJob.js";
import { wyvernEngine as E } from "./rpg.js";
import { beginSlash, advanceSlash } from "./wyvernSlash.js";
export { SLASH } from "./wyvernData.js";

export function slashInput(g, op, pt, source = "key") {
  const h = g?.heroes[0];
  if (!g?.test || h?.map !== SANDBOX.id || !h.wy || !wyvernOn(h) || h.down > 0) return;
  if (!wySync(h.bag.hj.jobs.wyvern)) return E.say(g, h.map, h.x, h.y - 95, "총 연마 150 필요", "#ffe294");
  beginSlash(E, g, h, g, op, pt, source);
}
export function stepSlash(g, dt, pt, sound) {
  const h = g.heroes[0];
  if (!g.test || h?.map !== SANDBOX.id || !h.wy || h.down > 0 || !wyvernOn(h)) {
    if (h?.wy) h.wy.sbSlash = null;
    g.sbTrails = [];
    return;
  }
  advanceSlash(E, g, h, g, dt, pt, sound);
}
