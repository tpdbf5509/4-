// 총사 2차 스페셜리스트 연출 시트 뽑기(12월 21일, 게임이 쓰지 않는 기록용 스크립트)
// 쓰는 법: scratchpad/ext 에 pixelfx 를 받고(.claude/skills/pixelfx), lock-on.js · execute-burst.js 를 pixelfx/src/fx 의 scifi · impacts 에 넣고,
//         이 파일을 scratchpad/gen 에 두고 node make.mjs out → out/*.png 를 무손실 WebP 로 public/assets/game/rpg/effects/specialist/ 에 넣는다.
// 색은 specialistArt.js 의 갈래와 맞춘다 — 화약은 톤다운 금빛, 저격 · 섬광은 잿빛 하늘색, 레드라인은 낮춘 진홍. 흰색은 가장 뜨거운 가운데에만.
import { loadEffect, renderFrames, canvas, save } from "../ext/pixelfx/tools/lib/fxlib.mjs";
import { writeFileSync, mkdirSync } from "node:fs";
const OUT = process.argv[2], ONLY = process.argv[3] || "";
mkdirSync(OUT, { recursive: true });
const GOLD = ["#24120e", "#4e2416", "#8a4020", "#c27032", "#e0a052", "#f2cc8a", "#fbeccc", "#ffffff"];
const BLUE = ["#0b1626", "#16304e", "#2a5a86", "#4a8ab8", "#7cbede", "#bfe6f2", "#ffffff"];
const RED = ["#1a0610", "#4a0d1e", "#8c1a2e", "#c8344a", "#e8707a", "#f6b8b8", "#ffffff"];
const SMOKE = ["#1c1e26", "#2c303c", "#3e4452", "#545b6a", "#6e7584", "#8a909e", "#a8adb8"];
const LIST = [
  // 권총 · 연사 · 저격의 총구 화염(총구 높이 26 → 기준점은 총구)
  { name: "sp_muzzle", id: "projectiles/muzzle-pistol", from: 0, to: 0.2, n: 6, lift: 26, opts: { palette: GOLD, smoke: SMOKE, height: 26, seed: 3 } },
  { name: "sp_muzzle_b", id: "projectiles/muzzle-shotgun", from: 0, to: 0.36, n: 8, lift: 26, opts: { palette: BLUE, smoke: SMOKE, height: 26, seed: 5 } },
  // 맞은 자리 — 탄환 불꽃(금빛) · 저격 치명 불꽃(하늘빛) · 레드라인 처형 X 폭발(새 이펙트)
  { name: "sp_hit", id: "impacts/bullet-impact", from: 0, to: 0.42, n: 8, lift: 24, opts: { palette: GOLD.slice(1), height: 24, seed: 6 } },
  { name: "sp_hit_b", id: "impacts/crit-hit", from: 0, to: 0.5, n: 9, lift: 26, opts: { palette: BLUE, height: 26, aim: 0, seed: 3 } },
  { name: "sp_exec", id: "impacts/execute-burst", from: 0.04, to: 0.62, n: 10, opts: { palette: RED, seed: 4 } },
  // 폭발 — 화약(금빛 불기둥) · 에너지탄(하늘빛 플라스마) · 섬광탄(하늘빛 EMP 돔) · 킬 존 마지막(큰 폭발)
  { name: "sp_boom", id: "explosions/small-explosion", from: 0.03, to: 1.15, n: 12, opts: { palette: GOLD, seed: 7 } },
  { name: "sp_plasma", id: "explosions/plasma-explosion", from: 0, to: 0.95, n: 10, opts: { palette: BLUE, accent: ["#101a30", "#1f3a66", "#3a6aa0", "#86b6dc", "#d6ecf6"], seed: 7 } },
  { name: "sp_flash", id: "scifi/emp-blast", from: 0.4, to: 1.5, n: 12, opts: { palette: BLUE, fringe: "#a8d8ec", radius: 56, seed: 33 } },
  { name: "sp_big", id: "explosions/big-explosion", from: 0.02, to: 1.6, n: 14, opts: { palette: GOLD, seed: 11 } },
  // 리버스 킬 구르기 — 출발 자리의 흙먼지(잿빛)
  { name: "sp_poof", id: "spawn/poof", from: 0, to: 0.9, n: 8, opts: { palette: ["#1c1e26", "#3e4452", "#6e7584", "#a8adb8", "#d4d7de", "#ffffff"], stars: ["#c27032", "#e0a052", "#f2cc8a"], seed: 21 } },
  // 조준 잠금(새 이펙트) — 잠기는 순간까지
  { name: "sp_lock", id: "scifi/lock-on", from: 0, to: 0.78, n: 12, opts: { palette: BLUE, lock: 0.7, seed: 1 } },
  // 12월 21일 두 번째 — 상시 기운(새 이펙트, 몸 뒤 · 몸 앞 반을 따로) · 밀도용 불꽃 · 바닥 충격 고리
  { name: "sp_aura_back", id: "scifi/tactical-aura", from: 0, to: 2.4, n: 24, loop: 1, opts: { palette: BLUE, accent: ["#4e2416", "#c27032", "#f2cc8a"], layer: "back", seed: 2 } },
  { name: "sp_aura_front", id: "scifi/tactical-aura", from: 0, to: 2.4, n: 24, loop: 1, opts: { palette: BLUE, accent: ["#4e2416", "#c27032", "#f2cc8a"], layer: "front", seed: 2 } },
  { name: "sp_spark", id: "impacts/hit-spark", from: 0, to: 0.4, n: 8, lift: 20, opts: { palette: GOLD.slice(1), height: 20, aim: 0, seed: 4 } },
  { name: "sp_spark_b", id: "impacts/hit-spark", from: 0, to: 0.4, n: 8, lift: 20, opts: { palette: BLUE, height: 20, aim: 0, seed: 9 } },
  { name: "sp_ring", id: "impacts/ground-slam", from: 0, to: 0.75, n: 10, opts: { palette: GOLD, seed: 5 } },
];
const man = {};
for (const s of LIST.filter((s) => s.name.startsWith(ONLY))) {
  const fx = await loadEffect(s.id);
  const r = renderFrames(fx, { fps: 30, actor: false, options: s.opts });
  const pick = [];
  for (let i = 0; i < s.n; i++) pick.push(r.frames[Math.min(r.n - 1, Math.round((s.from + (i / (s.loop ? s.n : s.n - 1)) * (s.to - s.from)) * 30))]);
  const { w, h } = r;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  pick.forEach((f) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (f.clear[(y * w + x) * 4 + 3] > 6) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } });
  x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(w - 1, x1 + 1); y1 = Math.min(h - 1, y1 + 1);
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1, n = pick.length;
  const cols = Math.min(n, Math.max(1, Math.ceil(Math.sqrt((n * ch) / cw)))), rows = Math.ceil(n / cols);
  const img = canvas(cols * cw, rows * ch, [0, 0, 0, 0]);
  pick.forEach((f, i) => {
    const buf = new Uint8ClampedArray(cw * ch * 4);
    for (let y = 0; y < ch; y++) buf.set(f.clear.subarray(((y + y0) * w + x0) * 4, ((y + y0) * w + x1 + 1) * 4), y * cw * 4);
    img.paste(buf, cw, ch, (i % cols) * cw, Math.floor(i / cols) * ch);
  });
  save(`${OUT}/${s.name}.png`, img.png());
  man[s.name] = { src: s.id, w: cw, h: ch, cols, n, cx: fx.meta.origin[0] - x0, cy: fx.meta.origin[1] - y0 - (s.lift || 0) };
  console.log(s.name, JSON.stringify(man[s.name]));
}
writeFileSync(`${OUT}/manifest.json`, JSON.stringify(man));
