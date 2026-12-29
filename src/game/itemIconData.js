// 물품 그림 칸 — 거래 창과 가방이 같이 쓴다. 내장 이미지 생성 도구로 만든 6×6 한 장(칸 차례는 생성 기록과 함께 보존한다)
const ITEM_ATLAS = "/assets/game/rpg/items/trade-icons.webp";
const ITEM_ART = {
  "wp:": 0, "gd:": 1,
  "p:heal_s": 2, "p:heal_m": 3, "p:heal_l": 4, "p:buff_str": 5,
  "p:buff_int": 6, "p:buff_crit": 7, "p:reset": 8, "p:speed1": 9, "p:speed2": 10, "p:hide1": 11, "p:hide2": 12,
  "m:fur": 13, "m:fang": 14, "m:tusk": 15, "m:hide": 16, "m:blue": 17,
  "m:eye": 18, "m:heart": 19, "m:bone": 20, "m:rot": 21, "m:soul": 22, "m:core": 23, "m:mane": 24, "m:silk": 25,
  "m:water": 11, "m:pure_water": 12,   // 연금술 물은 물약 병 그림을 빌린다
};
const WEAPON_ART = { sword: 26, axe: 27, staff: 28, tome: 29, dagger: 30, great: 31, bow: 32 };

// 위 한 장에 없는 물품(12월 29일) — design/items/make-item-icons.py 가 찍은 8×6 도트 한 장. 차례가 곧 칸 번호라 새 물품은 뒤에만 더한다. 무기는 w:<종류>
const ITEM_ICONS = [
  "m:dungeon_ticket", "m:ember", "m:magma", "m:dscale", "m:ifflame", "m:wplate",
  "m:pearl", "m:voidc", "m:dfeather", "m:ancient_core", "m:synthetic_seed", "m:city_seal",
  "m:clock_fragment", "m:rift_crystal", "m:omega_cell", "m:observer_record", "m:origin_core", "m:xf_ribbon",
  "m:xf_antler", "m:xf_key", "m:xf_icing", "m:xf_snowcore", "m:xf_topstar", "m:xf_sugar",
  "m:xf_chain", "m:ast_shard", "m:ast_mortar", "m:ast_pearl", "m:ast_mane", "m:ast_whistle",
  "m:ast_plume", "m:ast_prism", "m:ast_petal", "m:ast_ingot", "m:ast_corona", "m:ast_scale",
  "m:ast_origin", "nt:", "p:adv_reset", "p:elem_swap", "p:xp2", "w:gun",
  "w:grim",
];

/** 물품 키(p:… · m:… · wp: · w:<무기 종류>)의 그림 장과 <img> 자리. 없으면 null */
export function itemCell(key) {
  const own = ITEM_ICONS.indexOf(key);
  const i = own >= 0 ? own : key.startsWith("w:") ? WEAPON_ART[key.slice(2)] : ITEM_ART[key];
  if (i === undefined) return null;
  const [src, cols, rows] = own >= 0 ? ["/assets/game/rpg/items/item-icons-2.webp", 8, 6] : [ITEM_ATLAS, 6, 6];
  return { src, style: { width: `${cols * 100}%`, height: `${rows * 100}%`, left: `${-(i % cols) * 100}%`, top: `${-Math.floor(i / cols) * 100}%` } };
}
