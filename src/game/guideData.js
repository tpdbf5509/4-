/* ── 첫 모험 동행 안내 — 숲지기 유안이 새 캐릭터 곁을 따라다니며 대화로 알려 준다(12월 30일 사용자) ─────────
   인사 → 걷기 → 퀘스트 마스터에게 퀘스트 받기 → 토끼 사냥 → 퀘스트 완료 → 첫 레벨업 · 스탯 → 끝.
   토끼 20마리로 1레벨 경험치가 거의 차서 보통 퀘스트를 끝내는 순간 레벨이 오른다. 사냥 중에 먼저 오르면 그때 스탯을 알려 주고 사냥으로 돌아온다.
   단계 · 대사는 이 파일, 진행은 src/useGuide.js, 창은 src/GuidePanel.jsx, 화살표와 유안 그림은 guideArt.js.
   규칙 · 저장 · 스냅샷은 건드리지 않는다. 화면에 보이는 값만 읽고 내 화면에만 보인다. */
import { MAPS, RPG, STATS, STAT_PER_LV, requestXp } from "./rpg.js";
import { QUEST_MASTER, REQ_BY_NPC, REQUESTS } from "./requestData.js";

export const GUIDE = {
  untilLv: 3,                      // 이 레벨을 넘었거나 의뢰를 끝내 본 캐릭터에게는 시작하지 않는다
  store: "flg:rpgGuide:",          // + 캐릭터 이름 — 지금 단계 id. "done" 이면 끝낸 것
  arrowLift: 78,                   // 화살표를 목표보다 이만큼 위에 띄운다(px)
  walk: 120,                       // 걷기 단계 — 이만큼(px) 움직이면 넘어간다
  talkWait: 900,                   // 단계가 바뀌고 대화가 열리기까지(ms) — 레벨업 연출을 먼저 보게
  sayMs: 5000,                     // 말풍선 하나가 떠 있는 시간
  hintEvery: 16000,                // 할 일을 말풍선으로 다시 알려 주는 간격
  lowHp: 0.35,                     // 체력이 이 몫보다 낮아지면 한마디 한다
  quest: 0,                        // 함께할 퀘스트 — 퀘스트 마스터 목록의 차례(토끼 20마리)
};
export const MATE = { name: "유안", role: "숲지기", face: "/assets/game/rpg/village/portrait-scout.webp", body: "/assets/game/rpg/village/scout.webp", size: 86, gap: 54 };

export const GUIDE_ORDER = ["hello", "move", "master", "gate", "hunt", "report", "stat", "end"];
const at = (id) => GUIDE_ORDER.indexOf(id);
const Q = REQUESTS.questmaster[GUIDE.quest];

/* v — 화면에서 읽은 값 { lv, left 남은 스탯, map, req 퀘스트 마스터 의뢰 { i, n } | null, fin 의뢰를 끝내 봤는지, heard 인사를 들었는지, walked, leveled 레벨업 안내를 마쳤는지, job } */
const right = (v) => !!v.req && v.req.i === GUIDE.quest;                 // 함께할 퀘스트를 맡았다
export const guideReady = (v) => right(v) && v.req.n >= Q.n;             // 다 잡았다
const DONE = {
  hello: (v) => v.heard,
  move: (v) => v.walked || v.map !== "plaza" || !!v.req,
  master: (v) => right(v) || v.fin,
  gate: (v) => v.map === Q.area || guideReady(v) || v.fin,
  hunt: (v) => guideReady(v) || v.fin,
  report: (v) => v.fin,
  stat: (v) => v.leveled || (v.lv >= 2 && v.left <= 0),
  end: () => false,
};
/* 다음 단계 — 이미 한 일은 건너뛴다. 퀘스트를 포기했으면 퀘스트 마스터 단계로 돌아간다 */
export function guideNext(id, v) {
  let i = Math.max(0, at(id));
  if (i > at("master") && i < at("end") && !right(v) && !v.fin) i = at("master");
  if (GUIDE_ORDER[i] === "stat" && !v.fin && DONE.stat(v)) i = at("hunt");   // 사냥 중에 레벨이 올라 다녀왔다
  while (DONE[GUIDE_ORDER[i]](v)) i++;
  if (GUIDE_ORDER[i] === "hunt" && v.lv >= 2 && !DONE.stat(v)) return "stat";
  return GUIDE_ORDER[i];
}

const gateTo = (map, to) => { const g = (MAPS[map].gates || []).find((o) => o.to === to); return { map, x: g.x, y: g.y }; };
const mainStat = (job) => STATS.find((s) => s.id === (job === "mage" ? "int" : "str"));
export const guideStat = (job) => mainStat(job).id;                      // 먼저 찍을 스탯 — 창에서 + 를 짚어 준다

/* 옆 칸에 보일 지금 할 일 { n, title, line, say 말풍선, target 화살표 | null, btn "stat" | "quest" | null }
   k(id) 는 키 이름(휴대폰이면 "") */
export function guideView(id, v, k) {
  const n = at(id === "stat" && !v.fin ? "hunt" : id) + 1, step = (title, line, say, target = null, btn = null) => ({ n, title, line, say, target, btn });
  const key = (a) => (k(a) ? `${k(a)} 키로 ` : "");
  const toField = () => (v.map === "plaza" ? gateTo("plaza", "field") : v.map === "train" ? gateTo("train", "plaza") : null);
  const master = REQ_BY_NPC.questmaster;
  if (id === "hello") return step("인사하기", `${MATE.name}과 이야기해 보세요.`, "");
  if (id === "move") return step("걸어 보기", `${v.moveHow} 걸어 보세요.`, "이쪽저쪽 걸어 봐");
  if (id === "master") {
    if (v.req) return step("의뢰 바꾸기", `보스 의뢰는 아직 어렵습니다. 포기하고 「${Q.n}마리」 의뢰를 받으세요.`, "보스는 아직 일러!", null, "quest");
    if (v.map === "plaza") return step("퀘스트 마스터 만나기", `화살표를 따라가서 ${key("talk")}말을 거세요.`, "화살표를 따라가자", { map: "plaza", x: master.x, y: master.y });
    return step("광장으로", "퀘스트 마스터는 광장에 있습니다. 문을 지나 광장으로 가세요.", "광장으로 가자", v.map === "field" ? gateTo("field", "plaza") : toField());
  }
  const prog = v.req ? `${Math.min(v.req.n, Q.n)}/${Q.n}` : "";
  const away = v.map !== Q.area && (id === "gate" || id === "hunt" || (id === "stat" && v.lv < 2));
  if (away) return step("토끼 사냥터로", toField() ? "광장 오른쪽 사냥문으로 가세요. 화살표를 따라가면 됩니다." : "토끼 사냥터는 광장 오른쪽 사냥문으로 갑니다. 먼저 광장으로 돌아가세요.", "사냥문은 이쪽이야", v.map === "train" ? gateTo("train", "plaza") : toField());
  if (id === "hunt") return step(`토끼 사냥 ${prog}`, `토끼 가까이 가면 저절로 공격합니다. ${key("skill")}큰 기술을 쓰면 여럿을 한꺼번에 맞힙니다.`, "토끼 옆으로 붙어 봐");
  if (id === "stat" && v.lv < 2) return step("첫 레벨업", `토끼를 조금 더 잡으세요. 경험치 ${v.xp}/${v.need}.`, "조금만 더 잡자");
  if (id === "stat") return step("스탯 찍기", `남은 스탯 포인트 ${v.left}. ${mainStat(v.job).name}부터 올리고 「적용하기」를 누르세요.`, "스탯을 찍으면 세져", null, "stat");
  if (id === "report") return step("퀘스트 완료하기", "의뢰 창에서 「완료」를 누르면 보상을 받습니다.", "보상 받으러 가자!", null, "quest");
  return step("첫 모험 끝", `${v.lv}레벨이 되었습니다. 궁금한 것은 ${MATE.name}에게 물어보세요.`, "");
}

/* ── 대화 ── 줄 { t } 유안 말 · { me: 1, t } 내 말 · { pick: [{ t, then: [줄], go }] } 대답 고르기
   go: "quit" 안내를 끝낸다 · "stat" · "quest" 창을 연다 · "later" 스탯은 나중에 · "ask" 물어보기로 · "done" 안내를 마친다 */
export function guideTalk(id, v) {
  const y = (t) => ({ t });
  const bye = [y(`막히면 가방의 「책」 탭에서 가이드를 펼쳐 봐. 조심해서 다녀와!`)];
  if (id === "hello") return [
    y(`어, 처음 보는 얼굴이네. 반가워, ${v.name}!`),
    y(`나는 ${MATE.role} ${MATE.name}. 처음 온 사람 옆에서 같이 걸으며 길을 알려 주고 있어.`),
    { pick: [
      { t: "뭐부터 하면 돼?", then: [y("퀘스트를 받고, 토끼를 잡고, 레벨을 올리는 거야. 나랑 같이 한 바퀴 돌아 보자.")] },
      { t: "너무 어려워 보여", then: [y("창이 많아 보이지? 지금은 몰라도 돼. 걷기랑 말 걸기, 두 가지면 충분해.")] },
      { t: "혼자 해 볼게", then: bye, go: "quit" },
    ] },
    y(`먼저 ${v.moveHow} 걸어 봐. 나는 네 옆을 따라갈게.`),
  ];
  if (id === "gate") return [
    y(`잘했어! 이제 토끼 ${Q.n}마리가 네 목표야.`),
    y("몹을 잡으면 경험치가 올라. 퀘스트까지 끝내면 경험치를 한 번 더 받아서 레벨이 훨씬 빨리 올라."),
    { pick: [
      { t: "어디로 가면 돼?", then: [y("광장 오른쪽 사냥문이야. 화살표를 따라가자.")] },
      { t: "위험하지 않아?", then: [y(`토끼는 맞으면 달아나기 바빠. 쓰러져도 ${RPG.down}초 뒤 광장에서 일어나고 코인과 경험치는 그대로야. 가자, 광장 오른쪽 사냥문으로!`)] },
    ] },
  ];
  if (id === "hunt") return [
    y("여기가 토끼 사냥터야. 토끼 가까이 가면 저절로 공격해."),
    y(`${Q.n}마리를 다 잡고 퀘스트까지 끝내면 첫 레벨업이야. 해 보자!`),
  ];
  if (id === "stat") {
    if (v.lv < 2) return [y(`퀘스트 보상으로 경험치가 많이 올랐어. ${v.need - v.xp}만 더 모으면 첫 레벨업이야!`)];
    const s = mainStat(v.job).name;
    return [
      y(`축하해, ${v.lv}레벨이야! 방금 그 빛이 레벨업이야.`),
      y(`경험치 막대가 다 차면 레벨이 오르고 체력도 가득 차. 그리고 스탯 포인트를 ${STAT_PER_LV}개씩 받아.`),
      { pick: [
        { t: "스탯은 어떻게 찍어?", then: [y(`지금 창을 열어 줄게. ${s} 옆 + 를 누르고 「적용하기」를 눌러. ${s}을 올리면 더 아프게 때려.`)], go: "stat" },
        { t: "나중에 찍을래", then: [y("그래. 포인트는 사라지지 않으니까 언제든 스탯 창에서 찍어.")], go: "later" },
      ] },
    ];
  }
  if (id === "report") return [
    y(`${Q.n}마리 다 잡았어! 그런데 퀘스트는 「완료」를 눌러야 보상이 들어와.`),
    y("광장까지 돌아가지 않아도 돼. 한 번 만난 의뢰인의 퀘스트는 어디서든 끝낼 수 있어."),
    ...(v.lv === 1 && v.xp + requestXp(Q, 1) >= v.need ? [y("게다가 보상 경험치를 받으면 딱 레벨이 오를 거야!")] : []),
    { pick: [{ t: "완료하러 가자", go: "quest" }] },
  ];
  if (id === "end") return [
    y("잘했어, 이게 전부야. 퀘스트 받고, 잡고, 완료하기. 이걸 되풀이하면 레벨이 쭉쭉 올라."),
    y("10레벨이 되면 토끼 사냥터 오른쪽 끝 문으로 늑대 사냥터에 가. 퀘스트 마스터에게 늑대 퀘스트도 받고."),
    { pick: [
      { t: "이제 혼자 해 볼게", then: [y("좋아, 잘할 거야. 나는 에르덴 마을 풍차 곁에 있을게. 놀러 와!")], go: "done" },
      { t: "더 물어볼 게 있어", go: "ask" },
    ] },
  ];
  if (id === "quit") return [
    y("혼자 가 볼래? 안내를 끝내면 나는 돌아가."),
    { pick: [{ t: "조금 더 같이 가자" }, { t: "혼자 해 볼게", then: bye, go: "quit" }] },
  ];
  if (id === "ask") return [
    y("뭐가 궁금해?"),
    { pick: [
      { t: "레벨은 어떻게 올려?", go: "ask", then: [y("몹을 잡거나 퀘스트를 끝내면 경험치가 올라. 내 레벨에 맞는 사냥터에서 퀘스트와 함께 잡는 게 가장 빨라."), y(`내 레벨보다 낮은 사냥터의 퀘스트는 경험치를 ${QUEST_MASTER.lowAreaXp * 100}%만 줘. 레벨이 오르면 다음 사냥터로 옮겨.`)] },
      { t: "퀘스트는 어디서 받아?", go: "ask", then: [y("광장의 퀘스트 마스터야. 처음 한 번만 말을 걸면 그다음부터는 화면의 의뢰 칸에서 어디서든 받을 수 있어.")] },
      { t: "쓰러지면 어떻게 돼?", go: "ask", then: [y(`${RPG.down}초 뒤 광장에서 일어나. 코인과 경험치는 잃지 않아. ${RPG.calm}초 동안 맞지 않으면 체력도 저절로 차.`)] },
      { t: "이제 됐어" },
    ] },
  ];
  return null;                     // 말풍선만 하는 단계
}

/* 사냥 중 한마디 — 바로 앞 값(p)과 견주어 새로 생긴 일에만. 없으면 "" */
export function guideBark(p, v) {
  const n = v.req ? v.req.n : 0, was = p.req ? p.req.n : 0, hit = (k) => was < k && n >= k;
  if (v.down && !p.down) return "괜찮아, 잃는 건 없어";
  if (!v.down && v.hp < GUIDE.lowHp && p.hp >= GUIDE.lowHp) return "체력이 낮아! 물러나서 쉬자";
  if (v.lv > p.lv && v.leveled) return `레벨 ${v.lv}! 또 올랐어`;
  if (!right(v)) return "";
  return hit(1) ? "좋아, 그렇게!" : hit(Q.n / 2) ? "벌써 반이야!" : hit(Q.n - 3) ? "세 마리만 더!" : "";
}
