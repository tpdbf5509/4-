import {protectRq} from '../../src/game/requiemData.js';
import { protectOx } from '../../src/game/onyxData.js';
import { protectLu } from '../../src/game/leviQuest.js';
import { protectKq } from '../../src/game/kqQuest.js';
import { protectRt } from '../../src/game/rtQuest.js';   // 012 · 013 · 014 획득 루트 진행(bag.rt) — 화면 저장으로 만들 수 없다(12월 31일)
import { protectDq } from '../../src/game/dancerQuest.js';   // 010 · 011 획득 루트(12월 19일)
import { protectSx } from '../../src/game/sxJob.js';   // 총사 2차 각성 진행 · 직업 성장(bag.sx) — 화면 저장으로 만들 수 없다(12월 21일)
import { protectXmas } from '../../src/game/santaGift.js';   // 크리스마스 재화 · 진행은 화면 기록으로 만들 수 없다(12월 13일)
import { protectWk } from '../../src/game/wmQuest.js';
/* ── RPG 서버 한 곳(RPG1~RPG4) — 예전 "방장" 브라우저가 하던 일을 서버가 한다 ─────────────
   - 접속: 붙은 뒤 첫 말(auth)로 이 창만 아는 비밀값을 보낸다. 같은 접속 id 로 다시 붙으면 비밀값이 맞을 때만 옛 연결을 잇는다.
     남에게는 접속 id 대신 따로 만든 id(pub)만 보인다 — id 를 알아도 남의 자리로 붙을 수 없게
   - 자리: 들어온 사람에게 차례로 자리를 준다(App.jsx seatRpg 와 같은 규칙, 정원 RPG_SERVER_CAP) · 떠나면 GRACE 초 뒤 뺀다(잠깐 끊겼다 다시 붙으면 그대로)
   - 판정: 사람이 있는 동안만 TICK_MS 마다 rpgStep 을 돈다. 아무도 없으면 멈춘다(요금이 붙지 않는다)
   - 스냅샷: 사람마다 제 맵 몹 · 연출만 골라 SNAP_HZ 번 보낸다(받는 메시지는 요금에 셈하지 않는다)
   - 저장: 서버 계정(이름 + 입장권)이 있는 캐릭터는 서버가 불러오고 SAVE_EVERY 초마다 · 떠날 때 저장한다.
     계정이 없는(이 기기에만 있는) 캐릭터는 예전처럼 화면이 보낸 기록을 싣고 저장하지 않는다
   화면과 주고받는 말은 예전 방장과 같다 — lobby · rsnap · chat 을 보내고 hello · pick · rjoin · input · chat 을 받는다(서버만의 말: auth) */
import {
  RPG_CREW_MAX, RPG_SERVER_CAP, RPG_TEST_SERVER, makeWorld, rpgStep, rpgSyncSeats, rpgJoin, rpgPack, cleanLook, heroRecord, towerKey, mapIdx, sys,   // sys — 관리자 /전체지급 결과를 그 관리자 채팅 칸에 알린다
} from "../../src/game/rpg.js";
import { trading } from "../../src/game/tradeData.js";
import { rpgInput } from "../../src/game/rpgInput.js";
import { CHAT } from "../../src/game/socialData.js";
import { loadChar, saveChar, saveOn, ledgerCall } from "./save.js";
import { rpgKey } from "./ledger-util.js";
import { hiddenHeld } from "../../src/game/hiddenUnique.js";   // 히든 직업 유일 규칙(11월 17일) — 장부 표 hidden_jobs 와 방 · 해금 경로를 잇는다

const DIAG_WINDOW_MS = 5000; // 최근 서버 판정 간격을 비교하는 구간
const TICK_MS = 25;          // 판정 간격 — 입력은 받자마자 규칙에 넘기고, 결과는 다음 스냅샷으로 간다
const STEP_MAX = 0.05;
const SNAP_HZ = 20;          // 초당 스냅샷 — 서버는 받는 사람 수로 셈하는 한도가 없다(한 통 0.5KB 안팎). 많을수록 스킬 · 걷기가 덜 늦다
const OUT_PER_SNAP = 120;    // 스냅샷 한 통에 싣는 연출 수(RpgView.jsx 와 같은 값)
const OUT_KEEP = 240;
const GRACE = 6;             // 끊긴 사람의 자리를 남겨 두는 초 — 휴대폰이 잠깐 끊겼다 붙어도 그대로 잇는다
const SAVE_EVERY = 10;       // 서버 저장 간격(초)
const SRV_ID = "srv";        // 대기실의 방장 id — 화면은 이 값으로 "내가 방장이 아니다"를 안다
// 장부가 막은 저장 — busy(확인한 거래가 끝나기 전)는 잠깐이라 다음에 다시 보내고, stale · moved(거래 · 길드가 기록을 앞서 고쳤다)는 장부 기록을 다시 불러온 뒤 이어 한다
const RESYNC = ["stale", "moved"];
const RESYNC_MAX = 3;
// 테스트 모드(?test) 방에서 받는 장부 요청 — 읽기 · 지금 저장(서버가 저장하지 않으니 하는 일이 없다)만. 거래 · 길드 · 장터 · 주간 보상은 막는다
const TEST_LEDGER = new Set(["load", "flush"]);        // 다시 불러와도 계속 막히면 이 접속은 저장을 멈춘다
const HIDDEN_SYNC = 2;       // 히든 직업 유일 규칙 — 영웅 가방이 바뀌었는지 보는 간격(초). 바뀌었을 때만 장부에 쓴다
const HIDDEN_LIST = 30;      // 히든 직업 보유자 목록을 장부에서 다시 받는 간격(초) — 해금 문을 열기 전 안내용(해금 순간은 장부가 다시 정한다)
const HIDDEN_RETRY = 10;     // 장부에 닿지 못한 영웅을 다시 맞추기까지(초)
const LEDGER_QUEUE = 8;      // 한 사람이 장부 요청을 이만큼 쌓아 두면 더 받지 않는다
const RUSH_MS = 15;          // 입력 때 바로 보내는 스냅샷 사이 최소 간격 — 여럿이 한꺼번에 눌러도 이보다 자주 보내지 않는다
const AUTH_MS = 5000;        // 붙은 뒤 이 안에 비밀값(auth)을 보내지 않으면 끊는다
const AUTH_WAIT = 20;        // 비밀값을 확인하는 동안 쌓아 두는 말 수 — 넘으면 버린다
const SECRET = /^[0-9a-f]{32,128}$/;   // 비밀값 모양(rpgServer.js mySecret — 32바이트 16진수)
const ID = /^[A-Za-z0-9_-]{1,40}$/;    // 접속 id 모양(room.js myId — 8글자)
// 끊는 까닭 — 화면은 다시 붙기를 그대로 한다(옛 연결이 떠나면 그 id 가 풀린다)
const CLOSE = { replaced: 4000, noAuth: 4001, badAuth: 4003 };

const sha256 = async (t) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))]
  .map((b) => b.toString(16).padStart(2, "0")).join("");
// 남에게 보이는 id — 접속 id(8글자 base36)와 겹치지 않게 "~" 로 시작한다
const newPub = () => "~" + [...crypto.getRandomValues(new Uint8Array(8))].map((b) => (b % 36).toString(36)).join("");
// 스냅샷 안의 접속 id 를 pub 으로 바꾼다(월드보스 합동 공격 owner 처럼 깊이 들어 있는 것까지)
function mask(v, pubs) {
  if (typeof v === "string") return pubs.get(v) ?? v;
  if (Array.isArray(v)) return v.map((x) => mask(x, pubs));
  if (v && typeof v === "object") {
    const o = {};
    for (const k in v) o[k] = mask(v[k], pubs);
    return o;
  }
  return v;
}

// 접속 열쇠 — 같은 집 · 같은 기기는 하나로 센다. IPv6 은 앞 64비트(한 집이 받는 묶음)만 본다
export const netKey = (ip) => {
  const t = String(ip || "").trim().toLowerCase();
  if (!t) return "";
  return t.includes(":") ? t.split(":").slice(0, 4).join(":") : t;
};

export class RpgRoom {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.conns = new Map();          // 접속 id → { id, ws, name, chatAt, gone } — 비밀값을 확인한 연결만
    this.keys = new Map();           // 접속 id → { hash 처음 붙은 연결의 비밀값 해시, pub 남에게 보이는 id } — 자리를 빼면 지운다
    this.seats = new Array(RPG_CREW_MAX).fill(null);   // { id, name, hero }
    this.accts = new Map();          // 접속 id → { name, tok, base, admin, look, savedKey, dead }
    this.loading = new Set();        // 계정을 불러오는 중인 접속 id
    this.trades = new Map();         // 이름 열쇠 → 진행 중인 거래 id — 거래 창이 묻는 "받은 신청이 있나"를 장부까지 가지 않고 답한다
    this.g = null;
    this.timer = null;
    this.last = 0;
    this.sinceSnap = 0;
    this.sinceSave = 0;
    this.rushAt = 0;
    this.diag = { at: 0, tick: 0, snap: 0, tickMax: 0, snapMax: 0 };
    this.test = false;               // 테스트 모드 방(RPG_TEST_SERVER) — 캐릭터를 장부에서 읽기만 하고 저장하지 않는다
    this.srv = "";                   // 서버 이름(RPG1~RPG4) — 월드보스 보상 열쇠 · 길드 토벌 입장이 서버를 가린다(g.wbServer)
    this.wbClr = [];                 // 이미 잡은 월드보스 출현 칸(worldBoss.js g.wb.clr) — 세계를 버리거나 서버가 새로 떠도 이어진다
    if (ctx.storage) ctx.blockConcurrencyWhile(async () => { this.wbClr = (await ctx.storage.get("wbClr").catch(() => null)) || []; });
  }

  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/where") {               // 이 방이 도는 곳(Cloudflare 데이터센터) — 점검용
      const t = await fetch("https://www.cloudflare.com/cdn-cgi/trace").then((r) => r.text()).catch(() => "");
      return new Response((t.match(/colo=(\w+)/) || [])[1] || "?");
    }
    this.srv = url.pathname.split("/")[2] || "";
    if (url.pathname === `/rpg/${RPG_TEST_SERVER}`) this.test = true;   // 이 방은 테스트 방 이름으로만 열린다(index.js roomOf)
    const id = String(url.searchParams.get("id") || "");
    if (!ID.test(id)) return new Response("id", { status: 400 });
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    server.accept();
    this.attach(id, server, netKey(req.headers.get("CF-Connecting-IP")), req.headers.get("X-Rpg-Edge") || "?");
    return new Response(null, { status: 101, webSocket: client });
  }

  /* ── 접속 ─────────────────────────────────────────── */
  // 붙었다 — 첫 말(auth)의 비밀값을 확인할 때까지는 자리 · 판정에 끼우지 않는다
  attach(id, ws, ip = "", edge = "?") {
    const c = { id, ws, ip, edge, name: "", chatAt: 0, gone: 0, ok: false, checking: false, closed: false, queue: [] };
    ws.addEventListener("message", (e) => this.onRaw(c, e.data));
    const bye = () => {
      c.closed = true;
      if (this.conns.get(id) === c) c.gone = Date.now();
    };
    ws.addEventListener("close", bye);
    ws.addEventListener("error", bye);
    c.timer = setTimeout(() => { if (!c.ok) this.refuse(c, CLOSE.noAuth, "auth"); }, AUTH_MS);
  }
  refuse(c, code, why) {
    c.closed = true;
    clearTimeout(c.timer);
    try { c.ws.close(code, why); } catch { /* 이미 닫혔다 */ }
  }
  onRaw(c, raw) {
    if (c.ok) return this.onMessage(c, raw);
    if (c.closed) return;
    if (c.checking) { if (c.queue.length < AUTH_WAIT) c.queue.push(raw); return; }   // 확인 중에 온 말(hello 등)은 끝나면 처리한다
    c.checking = true;
    this.auth(c, raw);
  }
  // 비밀값 확인 — 이 id 를 처음 본다면 해시를 기억하고, 이미 있으면 같을 때만 옛 연결을 닫고 잇는다. 틀리면 이 연결만 닫는다
  async auth(c, raw) {
    let m = null;
    try { m = typeof raw === "string" && raw.length < 1000 ? JSON.parse(raw) : null; } catch { /* 아래에서 거절 */ }
    const secret = m && m.k === "auth" && m.d && typeof m.d.s === "string" ? m.d.s : "";
    if (!SECRET.test(secret)) return this.refuse(c, CLOSE.badAuth, "auth");
    const hash = await sha256(secret);
    if (c.closed) return;                            // 확인하는 사이에 끊겼다
    const key = this.keys.get(c.id);
    if (key && key.hash !== hash) return this.refuse(c, CLOSE.badAuth, "auth");   // 남의 id — 기존 연결은 그대로 둔다
    if (!key) this.keys.set(c.id, { hash, pub: this.freshPub() });
    this.keys.get(c.id).ip = c.ip;                  // 레이스 우승 오닉스 인원 세기(netOf) — 메모리에만 두고 저장 · 스냅샷에 싣지 않는다
    clearTimeout(c.timer);
    const old = this.conns.get(c.id);
    if (old && old.ws !== c.ws) { try { old.ws.close(CLOSE.replaced, "replaced"); } catch { /* 이미 닫혔다 */ } }
    c.ok = true;
    c.seaTurtle = m.d.seaTurtle === true;
    this.conns.set(c.id, c);
    this.start();
    for (const r of c.queue.splice(0)) this.onMessage(c, r);
  }
  freshPub() {
    const used = new Set([...this.keys.values()].map((k) => k.pub));
    let p = newPub();
    while (used.has(p)) p = newPub();
    return p;
  }
  pubOf(id) { const k = this.keys.get(id); return k ? k.pub : "~"; }
  send(c, k, d, from = SRV_ID) {
    if (!c || c.gone) return;
    try { c.ws.send(JSON.stringify({ k, d, from })); } catch { c.gone = c.gone || Date.now(); }
  }
  // 보는 사람마다 — 제 자리만 접속 id 그대로(화면이 내 자리를 찾는다), 남의 자리는 pub
  lobbyFor(c) {
    const seats = this.seats.map((s) => (s ? { ...s, id: s.id === c.id ? s.id : this.pubOf(s.id) } : null));
    return { hostId: SRV_ID, seats, waves: 0, diff: "normal", mode: "rpg" };
  }
  filled() { return this.seats.filter(Boolean).length; }
  publish() {
    this.conns.forEach((c) => this.send(c, "lobby", this.lobbyFor(c)));
    if (this.g) rpgSyncSeats(this.g, this.seats);
  }

  onMessage(c, raw) {
    if (this.conns.get(c.id) !== c) return;          // 새 연결로 바뀐 옛 연결이 늦게 보낸 말
    if (typeof raw !== "string" || raw.length > 40000) return;
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m.k !== "string") return;
    const d = m.d;
    if (m.k === "hello") { c.name = String((d && d.name) || "").slice(0, 8); this.send(c, "lobby", this.lobbyFor(c)); }
    else if (m.k === "pick") this.pick(c, d);
    else if (m.k === "rjoin") this.rjoin(c, d);
    else if (m.k === "input") {                   // 남의 자리 입력은 받지 않는다
      if (this.seatOf(c.id) !== (d && d.cls)) return;
      rpgInput(this.g, d);
      if (d.kind !== "mv") this.now();              // 받자마자 판정하고 결과를 보낸다 — 다음 스냅샷까지 기다리지 않는다. 마우스 이동(mv)은 끌 때 초당 10번이라 제외한다(손님이 먼저 걷고 있다)
    }
    else if (m.k === "ledger") this.ledger(c, d);
    else if (m.k === "chat") this.chat(c, d);
    else if (m.k === "bye") this.drop(c.id, !!(d && d.home));   // home — 홈 버튼으로 직접 나갔다(다음 입장은 광장)
    else if (m.k === "ping" && Number.isFinite(d?.t)) {
      this.send(c, "pong", { t: d.t, cls: d.cls, edge: c.edge, tickMax: this.diag.tickMax, snapMax: this.diag.snapMax });
    }
  }
  seatOf(id) { return this.seats.findIndex((s) => s && s.id === id); }

  // 자리를 부탁했다 — 서버 계정이 있으면 불러온 뒤 자리를 준다. 정원이 찼으면 불러오지도 않는다
  pick(c, d) {
    if (!d || this.seatOf(c.id) >= 0 || this.filled() >= RPG_SERVER_CAP) return this.send(c, "lobby", this.lobbyFor(c));
    const look = cleanLook(d.hero);
    if (!look) return;
    const acct = d.acct && typeof d.acct.name === "string" && typeof d.acct.tok === "string" ? d.acct : null;
    if (acct && saveOn(this.env)) {
      if (this.accts.has(c.id)) return this.seat(c, this.accts.get(c.id).look || look);
      if (this.loading.has(c.id)) return;
      this.loading.add(c.id);
      loadChar(this.env, acct.name, acct.tok).then((r) => {
        this.loading.delete(c.id);
        if (!this.conns.has(c.id) || this.conns.get(c.id).gone) return;
        if (r && r.ok && r.data) {
          const base = r.data;
          // 직업 · 원소 · 성별은 한 번 정하면 바꿀 수 없다 — 관리자만 고른 모습 그대로
          const kept = base.picked && !r.admin ? cleanLook({ ...base, name: r.name }) : null;
          const use = kept || { ...look, name: r.name };
          this.accts.set(c.id, { name: r.name, tok: acct.tok, base, admin: !!r.admin, look: use, savedKey: "", dead: false });
          this.seat(c, use);
        } else if (r && r.err === "token") this.send(c, "deny", {});   // 다른 기기가 나중에 들어왔다 — 화면은 입장권을 비우고 이 기기 기록으로 다시 부탁한다
        // 저장소에 닿지 못했으면 — 화면이 1.5초마다 다시 부탁한다
      });
      return;
    }
    this.seat(c, look);
  }
  // 자리를 준다 — 정원(RPG_SERVER_CAP)을 여기서 센다. 불러오기가 여럿 겹쳐 끝나도 한 번에 하나씩 앉으니 정원을 넘지 않는다
  seat(c, look) {
    if (this.seatOf(c.id) >= 0) return;
    const free = this.seats.findIndex((s) => !s);
    if (free < 0 || this.filled() >= RPG_SERVER_CAP) return this.send(c, "lobby", this.lobbyFor(c));   // 가득 찼다 — 화면이 다음 서버로 넘어간다
    this.seats[free] = { id: c.id, name: look.name, hero: look };
    this.publish();
  }
  // 들어온 사람의 기록 — 서버 계정이면 불러온 기록을 싣고, 화면이 보낸 것은 자동 평타 · 누르는 방향만 쓴다
  rjoin(c, d) {
    if (!d || this.seatOf(c.id) !== d.cls) return;
    const a = this.accts.get(c.id);
    const data = d.data && typeof d.data === "object" ? d.data : {};
    const use = a ? { ...a.base, admin: a.admin, auto: data.auto, hold: data.hold, mv: data.mv, hideGear: data.hideGear } : { ...protectRt(protectSx(protectDq(protectXmas(protectKq(protectWk(protectLu(protectOx(protectRq(data))))))))), admin: false, at: 0, tw: 0, bf: 0 };   // 계정 없는 캐릭터는 관리자가 될 수 없다 · 화면이 보낸 자리(at)로는 옮기지 않는다
    rpgJoin(this.g, d.cls, use, c.id);
  }
  chat(c, d) {
    if (!d || typeof d.t !== "string" || this.seatOf(c.id) < 0) return;
    const now = Date.now();
    if (now - c.chatAt < CHAT.gap * 1000 * 0.8) return;
    c.chatAt = now;
    const out = { t: d.t.slice(0, CHAT.max), s: d.s === "party" ? "party" : "all", p: Number(d.p) || 0 };
    const from = this.pubOf(c.id);
    this.conns.forEach((o) => { if (o !== c) this.send(o, "chat", out, from); });
  }
  // 떠났다 — 저장하고 자리를 뺀다
  drop(id, home = false) {
    const c = this.conns.get(id);
    const pi0 = this.seatOf(id);
    if (home && pi0 >= 0 && this.g && this.g.heroes[pi0]) this.g.heroes[pi0].homeOut = 1;   // 마지막 자리(at)를 0 으로 남긴다 — 탑 이어 하기(tw)는 그대로
    const gone = this.accts.get(id);
    if (gone && Object.keys(this.g?.heroes[pi0]?.bf || {}).length) gone.savedKey = "";   // 물약이 남았으면 나가는 순간의 초까지 남긴다
    this.saveOne(id);
    if (gone) this.trades.delete(rpgKey(gone.name));
    this.accts.delete(id);
    this.loading.delete(id);
    if (c) { try { c.ws.close(1000, "bye"); } catch { /* 이미 닫혔다 */ } }
    this.conns.delete(id);
    this.keys.delete(id);                          // 자리를 뺐다 — 이 id 는 다음에 처음 붙는 연결의 것이 된다
    const pi = this.seatOf(id);
    if (pi >= 0) { this.seats[pi] = null; this.publish(); }
  }

  /* ── 저장 ─────────────────────────────────────────── */
  // 지금 기록을 장부에 남긴다. 앞선 저장이 가는 중이면 끝난 뒤에 보낸다(차례가 섞이지 않게). 끝나면 다 풀리는 약속을 돌려준다
  saveOne(id) {
    if (this.test) return Promise.resolve();       // 테스트 방은 저장하지 않는다 — 일반 계정 기록이 바뀌지 않는다
    const a = this.accts.get(id);
    const pi = this.seatOf(id);
    if (!a || a.dead || pi < 0 || !this.g) return Promise.resolve();
    const rec = heroRecord(this.g.heroes[pi], a.base, a.look, this.g);
    if (!rec) return Promise.resolve();
    // 물약 남은 시간(bf 의 짝수 칸)은 분 단위로만 본다 — 초마다 바뀌어 10초마다 쓰지 않게. 나갈 때는 drop 이 그대로 쓴다
    const key = JSON.stringify({ ...rec, bf: rec.bf && rec.bf.map((v, i) => (i % 2 ? v : Math.ceil(v / 60))), at: rec.at && [rec.at[0], rec.at[3]], tw: towerKey(rec.tw) });   // 마지막 자리는 맵 · 시간 칸만 본다 — 걷기만 해도 10초마다 쓰지 않게(D1 쓰기 한도)
    if (key === a.savedKey) return a.saving || Promise.resolve();   // 바뀐 것이 없다(가는 중인 저장이 있으면 그것을 기다리게 한다)
    a.savedKey = key;
    a.base = rec;
    const prev = a.saving;
    const run = (async () => {
      if (prev) await prev;
      if (a.dead) return;
      const r = await saveChar(this.env, a.name, a.tok, rec);
      if (r && r.err === "token") {                 // 다른 기기가 나중에 들어왔다 — 이 접속은 더 저장하지 않는다
        a.dead = true;
        this.send(this.conns.get(id), "kick", {});
      } else if (r && r.err === "busy") a.savedKey = "";   // 확인한 거래가 끝나기 전 — 잠깐이다. 다음에 다시
      else if (r && RESYNC.includes(r.err)) {       // 거래 · 길드가 기록을 앞서 고쳤다 — 장부 기록을 다시 불러와 이어 한다
        a.resync = (a.resync || 0) + 1;
        if (a.resync > RESYNC_MAX) { a.dead = true; console.warn(`저장 멈춤 ${a.name}: ${r.err}`); }
        else { a.savedKey = ""; await this.reload(id); }
      } else if (!r || !r.ok) a.savedKey = "";        // 다음에 다시
      else a.resync = 0;
    })().catch(() => { a.savedKey = ""; }).finally(() => { if (a.saving === run) a.saving = null; });
    a.saving = run;
    return run;
  }
  // 장부에 있는 기록으로 이 사람의 영웅을 다시 채운다 — 거래 · 길드가 장부 기록을 고친 뒤(코인 · 가방이 바뀐다).
  // 기록의 거래 차례(ts)가 영웅보다 높을 때만 싣는다(rpgJoin) — 자동 평타는 그대로 둔다
  async reload(id) {
    const a = this.accts.get(id);
    const pi = this.seatOf(id);
    if (!a || a.dead || pi < 0 || !this.g) return false;
    const r = await loadChar(this.env, a.name, a.tok);
    if (!r || !r.ok || !r.data || this.accts.get(id) !== a || this.seatOf(id) !== pi) return false;
    const h = this.g.heroes[pi];
    a.base = r.data;
    a.savedKey = "";
    rpgJoin(this.g, pi, { ...r.data, admin: a.admin, auto: h ? h.auto : undefined, hideGear: h ? h.hideGear : undefined }, id);
    return true;
  }
  // 이름 열쇠로 접속 중인 계정 찾기 — 거래 상대도 같은 서버에 있어야 거래가 열린다
  idOfKey(key) {
    for (const [id, a] of this.accts) if (rpgKey(a.name) === key) return id;
    return null;
  }

  /* ── 거래 · 길드 — 장부는 입장권을 아는 서버가 대신 부른다 ─────────────
     서버가 영웅을 쥐고 10초마다 저장하니, 장부가 기록을 고치기 전에 먼저 저장하고(flush) 고친 뒤에 다시 불러온다(reload).
     화면 → { rid, fn, args } · 서버 → { rid, res }. 같은 사람의 요청은 한 줄로 세운다 */
  ledger(c, d) {
    const rid = d && Number.isSafeInteger(d.rid) ? d.rid : 0;
    const reply = (res) => this.send(c, "ledger", { rid, res });
    const a = this.accts.get(c.id);
    if (!d || typeof d.fn !== "string" || !a || a.dead || this.seatOf(c.id) < 0) return reply({ ok: false, err: "token" });
    if ((a.lq || 0) >= LEDGER_QUEUE) return reply({ ok: false, err: "rate" });
    a.lq = (a.lq || 0) + 1;
    a.lchain = (a.lchain || Promise.resolve()).then(() => this.ledgerRun(c, a, d)).catch((e) => ({ ok: false, err: "net", detail: String(e && e.message) }))
      .then((res) => { a.lq -= 1; reply(res); });
  }
  async ledgerRun(c, a, d) {
    const args = d.args && typeof d.args === "object" ? d.args : {};
    const me = { p_name: a.name, p_token: a.tok };
    const key = rpgKey(a.name);
    if (this.test && !TEST_LEDGER.has(d.fn)) return { ok: false, err: "test" };
    if (d.fn === "load") return ledgerCall(this.env, "rpg_load", me);
    if (d.fn === "flush") { await this.saveOne(c.id); return { ok: true }; }
    if (d.fn === "trade_open") {
      await this.saveOne(c.id);
      const r = await ledgerCall(this.env, "rpg_trade_open", { ...me, p_target: String(args.target || ""), p_sid: c.id });
      if (r && r.ok && r.id) { this.trades.set(key, r.id); this.trades.set(rpgKey(String(args.target || "")), r.id); }
      return r;
    }
    if (d.fn === "trade_action") {
      const id = typeof args.id === "string" && args.id ? args.id : this.trades.get(key) || null;
      if (!id) return { ok: true, trade: null };    // 받은 신청이 없다 — 장부까지 묻지 않는다
      const op = typeof args.op === "string" ? args.op : "get";
      if (op === "offer" || op === "accept" || op === "join") await this.saveOne(c.id);   // 장부가 보는 가방이 지금 가방이어야 한다
      const r = await ledgerCall(this.env, "rpg_trade_action", { ...me, p_sid: c.id, p_id: id, p_op: op, p_offer: args.offer ?? null, p_hash: args.hash ?? null });
      const t = r && r.ok ? r.trade : null;
      if (t && (t.state === "done" || t.state === "cancel" || t.state === "fail")) {
        for (const who of [t.a, t.b]) {
          const k = rpgKey(who);
          if (this.trades.get(k) === t.id) this.trades.delete(k);
          if (t.state === "done") { const pid = this.idOfKey(k); if (pid) await this.reload(pid); }   // 둘 다 새 가방 · 코인으로
        }
      } else if (r && r.ok && !t) this.trades.delete(key);
      return r;
    }
    if (d.fn === "guild_action") {
      const op = typeof args.op === "string" ? args.op : "get";
      if (op !== "get") await this.saveOne(c.id);
      const r = await ledgerCall(this.env, "rpg_guild_action", { ...me, p_sid: c.id, p_op: op, p_args: args.args && typeof args.args === "object" ? args.args : {} });
      if (r && r.ok && r.changed) await this.reload(c.id);   // 생성비 · 주간 보상이 기록을 고쳤다
      return r;
    }
    if (d.fn === "market") {                         // 광장 장터 게시판(ledger-market.js)
      const op = typeof args.op === "string" ? args.op : "get";
      const h = this.g && this.g.heroes[this.seatOf(c.id)];
      if (!h || h.map !== "plaza") return { ok: false, err: "place" };
      if (op !== "get") await this.saveOne(c.id);   // 장부가 보는 가방이 지금 가방이어야 한다
      const r = await ledgerCall(this.env, "rpg_market", { ...me, p_sid: c.id, p_op: op, p_args: args.args && typeof args.args === "object" ? args.args : {} });
      if (r && r.ok && r.changed) await this.reload(c.id);   // 가방 · 코인이 바뀌었다
      return r;
    }
    if (d.fn === "board") {                          // 에르덴 마을 게시판(ledger-board.js) — 캐릭터 기록을 만지지 않아 저장 · 다시 불러오기가 없다
      const h = this.g && this.g.heroes[this.seatOf(c.id)];
      if (!h || h.map !== "dawnwood") return { ok: false, err: "place" };
      return ledgerCall(this.env, "rpg_board", { ...me, p_sid: c.id, p_op: typeof args.op === "string" ? args.op : "get", p_args: args.args && typeof args.args === "object" ? args.args : {} });
    }
    if (d.fn === "abyss_claim") {                    // 심연의 탑 주간 보상(11월 9일) — 장부가 굳힌 지난주 순위 · 수령 기록 표로 판정하고 기록에 바로 넣는다
      const h = this.g && this.g.heroes[this.seatOf(c.id)];
      if (!h || !h.loaded) return { ok: false, err: "token" };
      if (h.map !== "plaza") return { ok: false, err: "place" };
      if (trading(h)) return { ok: false, err: "trade" };
      await this.saveOne(c.id);                      // 장부가 보는 가방이 지금 가방이어야 한다(넣을 자리 확인)
      const r = await ledgerCall(this.env, "rpg_abyss_claim", { ...me, p_sid: c.id });
      if (r && r.ok && r.changed) await this.reload(c.id);   // 장부가 기록을 고쳤다(차례 ts 가 올라 그 전 저장은 stale 로 막힌다)
      return r;
    }
    if (d.fn === "honor_claim") {                    // 결투장 지난주 순위 보상(11월 30일) — 순위판의 「보상 받기」(12월 22일). 받을 것이 없으면 장부가 그대로 둔다
      const h = this.g && this.g.heroes[this.seatOf(c.id)];
      if (!h || !h.loaded) return { ok: false, err: "token" };
      if (trading(h)) return { ok: false, err: "trade" };
      await this.saveOne(c.id);                      // 장부가 고칠 기록이 지금 기록이어야 한다(화면은 받을 것이 있을 때만 부른다)
      const r = await ledgerCall(this.env, "rpg_honor_claim", me);
      if (r && r.ok && r.changed) await this.reload(c.id);
      return r;
    }
    if (d.fn === "rename") {                         // 이름 변경권(12월 11일) — 지금 기록을 먼저 남기고 장부가 이름과 표를 옮긴 뒤 한 장을 지운다
      const h = this.g && this.g.heroes[this.seatOf(c.id)];
      if (!h || !h.loaded) return { ok: false, err: "token" };
      if (trading(h)) return { ok: false, err: "trade" };
      if (!h.admin && !((h.bag && h.bag.nt) > 0)) return { ok: false, err: "ticket" };
      await this.saveOne(c.id);
      const r = await ledgerCall(this.env, "rpg_srv_rename", { ...me, p_new_name: String(args.name || "").slice(0, 32) });
      if (r && r.ok) {
        a.dead = true;                               // 옛 이름으로는 더 저장하지 않는다 — 화면이 처음 화면으로 나가 새 이름으로 다시 들어온다
        this.trades.delete(key);
      }
      return r;
    }
    return { ok: false, err: "op" };
  }

  /* ── 히든 직업 유일 규칙(src/game/hiddenUnique.js · ledger-hidden.js) ─────────────
     해금 시험을 통과한 영웅이 g.hjq 에 자리를 묻는다 → 장부 claim → 영웅 h.hjr 에 답(해금 경로가 읽는다).
     그 밖에는 가방이 바뀔 때마다 sync 로 장부의 보유자 표를 맞춘다(관리자 명령어로 받음 · 전직 초기화 물약으로 비움 · 다른 히든 직업으로 바꿈).
     보유자 목록(g.hjHold)은 장부의 답에서 받아 두고 HIDDEN_LIST 초마다 다시 받는다. 테스트 방 · 장부가 없는 방은 지키지 않는다(g.hjOff) */
  hiddenTick(g, dt) {
    if (g.hjOff === undefined) g.hjOff = this.test || !saveOn(this.env);
    if (g.hjOff) { if (g.hjq && g.hjq.length) g.hjq.splice(0).forEach((r) => this.hiddenReply(g, r.pi, r.id, { ok: true })); return; }
    if (g.hjq && g.hjq.length) for (const r of g.hjq.splice(0)) this.hiddenClaim(g, r);
    this.hjSync = (this.hjSync || 0) + dt;
    this.hjList = (this.hjList || 0) + dt;
    if (this.hjSync < HIDDEN_SYNC) return;
    this.hjSync = 0;
    const now = Date.now();
    let any = null;
    this.seats.forEach((st, pi) => {
      const h = st && g.heroes[pi], a = st && this.accts.get(st.id);
      if (!h || !h.loaded || !h.bag || !a || a.dead) return;
      any = any || a;
      if (h.admin) return;                                  // 관리자는 자리를 쓰지 않는다
      const held = hiddenHeld(h), sig = held.join(",");
      if (a.hjClaim) {                                      // 방금 자리를 받았다 — 영웅이 해금을 마칠 때까지 장부에 "안 가졌다"고 알리지 않는다
        if (held.includes(a.hjClaim.id) || a.hjClaim.until < now) a.hjClaim = null;
        else return;
      }
      if (a.hjSig === sig || (a.hjTry || 0) > now) return;
      a.hjTry = now + HIDDEN_RETRY * 1000;                  // 답을 기다리는 동안 같은 일을 또 하지 않는다
      ledgerCall(this.env, "rpg_hidden", { p_name: a.name, p_token: a.tok, p_op: "sync", p_held: held }).then((r) => {
        if (r && r.ok) { a.hjSig = sig; a.hjTry = 0; if (r.hold && this.g === g) g.hjHold = r.hold; }
      });
    });
    if (this.hjList >= HIDDEN_LIST && any) {
      this.hjList = 0;
      ledgerCall(this.env, "rpg_hidden", { p_name: any.name, p_token: any.tok, p_op: "list" }).then((r) => { if (r && r.ok && r.hold && this.g === g) g.hjHold = r.hold; });
    }
  }
  /* ── 모두에게 선물(관리자 /전체지급, 11월 30일) — 장부에 한 건 올리고(ledger-gift.js), 이 방의 접속자는 저장한 뒤 다시 불러와 바로 받게 한다.
     다른 서버 · 접속하지 않은 계정은 다음에 불러올 때 받는다 */
  async giftRun(g, r) {
    const st = this.seats[r.pi], a = st && this.accts.get(st.id);
    const tell = (msg) => { if (this.g === g) sys(g, r.pi, msg); };
    if (!a || a.dead) return tell("서버 계정이 있는 관리자 캐릭터만 쓸 수 있습니다.");
    const res = await ledgerCall(this.env, "rpg_gift_add", { p_name: a.name, p_token: a.tok, p_kind: r.kind, p_item: r.item, p_n: r.n });
    if (!res || !res.ok) return tell(res && res.err === "admin" ? "관리자 계정이 아닙니다." : "전체 지급을 올리지 못했습니다. 잠시 뒤 다시 해 주세요.");
    tell(`${r.name} ${r.n}개를 모든 캐릭터에게 보냈습니다. 이 서버 접속자는 바로, 나머지는 다음에 접속할 때 받습니다.`);
    for (const [id, o] of this.accts) {            // 이 방의 접속자 — 지금 기록을 장부에 남기고 다시 불러온다(불러올 때 선물이 들어온다)
      if (o.dead || this.seatOf(id) < 0) continue;
      try {
        await this.saveOne(id);
        if (await this.reload(id)) sys(g, this.seatOf(id), `관리자가 ${r.name} ${r.n}개를 모두에게 선물했습니다. 가방을 확인하세요.`);
      } catch { /* 이 사람은 다음에 불러올 때 받는다 */ }
    }
  }
  hiddenReply(g, pi, id, res) {
    const h = this.g === g ? g.heroes[pi] : null;
    if (h) h.hjr = { id, ok: !!res.ok, err: res.err || "" };
  }
  async hiddenClaim(g, r) {
    const st = this.seats[r.pi], a = st && this.accts.get(st.id), h = g.heroes[r.pi];
    if (!h || h.admin) return this.hiddenReply(g, r.pi, r.id, { ok: true });
    if (!a || a.dead) return this.hiddenReply(g, r.pi, r.id, { ok: false, err: "account" });   // 서버 계정이 없는 캐릭터는 보유자로 적을 수 없다
    const res = await ledgerCall(this.env, "rpg_hidden", { p_name: a.name, p_token: a.tok, p_op: "claim", p_job: r.id });
    if (res && res.hold && this.g === g) g.hjHold = res.hold;
    if (res && res.ok) { a.hjSig = null; a.hjClaim = { id: r.id, until: Date.now() + 15000 }; }   // 해금한 뒤 가방이 바뀌면 sync 가 한 번 더 맞춘다
    this.hiddenReply(g, r.pi, r.id, res && typeof res === "object" ? res : { ok: false, err: "net" });
  }

  // 몹 레이스 우승 오닉스(race.js winOnyx) — 서버 계정으로 들어온 캐릭터의 접속 열쇠. 계정이 없으면 빈 글(인원에 넣지 않는다)
  netOf(who) {
    const a = this.accts.get(who), k = this.keys.get(who);
    return a && a.tok && !a.dead && k && k.ip ? k.ip : "";
  }

  /* ── 판정 루프 ────────────────────────────────────── */
  start() {
    if (this.timer) return;
    if (!this.g) { this.g = makeWorld(); this.g.test = this.test; this.g.server = true; this.g.mySeat = -1; this.g.out = []; this.g.netOf = (who) => this.netOf(who); if (this.srv) this.g.wbServer = this.srv; this.g.wb.clr = this.wbClr; rpgSyncSeats(this.g, this.seats); }
    this.last = Date.now();
    this.diag = { at: this.last, tick: 0, snap: 0, tickMax: 0, snapMax: 0 };
    this.timer = setInterval(() => this.tick(), TICK_MS);
  }
  stop() {
    clearInterval(this.timer);
    this.timer = null;
  }
  // 입력을 받았다 — 지금까지 흐른 만큼 판정을 돌리고 곧바로 스냅샷을 보낸다(평타 · 스킬 연출 · 소리가 덜 늦다)
  now() {
    if (!this.timer || !this.g) return;
    const t = Date.now();
    if (t - this.rushAt < RUSH_MS) return;
    this.rushAt = t;
    this.tick(true);
  }
  tick(rush) {
    const now = Date.now();
    const diag = this.diag;
    if (now - diag.at >= DIAG_WINDOW_MS) { diag.at = now; diag.tickMax = 0; diag.snapMax = 0; }
    if (!rush) {
      if (diag.tick) diag.tickMax = Math.max(diag.tickMax, now - diag.tick);
      diag.tick = now;
    }
    const real = Math.min(0.25, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    // 끊긴 사람 — GRACE 초 안에 다시 붙지 않으면 뺀다
    this.conns.forEach((c, id) => { if (c.gone && now - c.gone > GRACE * 1000) this.drop(id); });
    if (!this.conns.size) {                         // 아무도 없다 — 멈추고 세계도 버린다(다음 사람이 오면 새로 연다)
      this.stop();
      this.g = null;
      this.seats = new Array(RPG_CREW_MAX).fill(null);
      return;
    }
    const g = this.g;
    for (let left = real; left > 0; left -= STEP_MAX) rpgStep(g, Math.min(left, STEP_MAX));
    if (g.wb.clr !== this.wbClr) {                  // 월드보스를 잡았다 — 잡은 칸을 남기고, 받은 보상도 10초를 기다리지 않고 저장한다
      this.wbClr = g.wb.clr;
      this.ctx.storage?.put("wbClr", this.wbClr);
      this.accts.forEach((_, id) => this.saveOne(id));
    }
    this.hiddenTick(g, real);
    if (g.ggq && g.ggq.length) for (const r of g.ggq.splice(0)) this.giftRun(g, r);
    // 관리자 /직업 · 원소 전환 물약 — 자리의 겉모습(직업 · 원소)을 고쳐 모두에게 알린다. 저장할 모습(a.look)도 고친다.
    // 바뀐 사람의 기기 기록은 그 화면이 out "relook" 으로 고친다
    if (g.relook && g.relook.length) {
      g.relook.splice(0).forEach((r) => {
        const patch = { ...(r.job ? { job: r.job } : {}), ...(r.elem ? { elem: r.elem } : {}), ...(r.gender ? { gender: r.gender } : {}) };   // 성전환 물약(11월 27일) — 성별도
        const at = this.seats.findIndex((s) => s && s.id === r.who);
        if (at >= 0 && this.seats[at].hero) this.seats[at] = { ...this.seats[at], hero: { ...this.seats[at].hero, ...patch } };
        const a = this.accts.get(r.who);
        if (a && a.look) a.look = { ...a.look, ...patch };
      });
      this.publish();
    }
    this.sinceSnap += real;
    if (rush) { this.sinceSnap = 0; this.snap(); }
    else if (this.sinceSnap >= 1 / SNAP_HZ) {
      this.sinceSnap = Math.min(this.sinceSnap - 1 / SNAP_HZ, 1 / SNAP_HZ);
      this.snap();
    }
    this.sinceSave += real;
    if (this.sinceSave >= SAVE_EVERY) {
      this.sinceSave = 0;
      this.accts.forEach((_, id) => this.saveOne(id));
    }
  }
  // 사람마다 제 맵 몹 · 연출만 — 영웅 · 가방 · 던전은 모두에게 같다
  snap() {
    const g = this.g;
    const base = rpgPack(g);
    base.q = Date.now();
    if (this.diag.snap) this.diag.snapMax = Math.max(this.diag.snapMax, base.q - this.diag.snap);
    this.diag.snap = base.q;
    base.ver = "srv";
    // 자리 주인 id(w) · 월드보스 · 길드 상태 안의 접속 id 는 pub 으로 — 보내기 직전 제 것만 되돌린다(아래 mine)
    const pubs = new Map();
    this.seats.forEach((st) => { if (st) pubs.set(st.id, this.pubOf(st.id)); });
    base.w = base.w.map((x) => (x ? pubs.get(x) || "~" : ""));
    for (const k of ["wb", "gr", "grr", "m"]) if (base[k]) base[k] = mask(base[k], pubs);
    const out = g.out.splice(0, OUT_PER_SNAP);
    if (g.out.length > OUT_KEEP) g.out.splice(0, g.out.length - OUT_KEEP);
    const byMap = new Map();
    this.conns.forEach((c) => {
      if (c.gone) return;
      const pi = this.seatOf(c.id);
      const h = pi >= 0 ? g.heroes[pi] : null;
      const map = h ? h.map : "plaza";
      // 새로 고침을 미룬 화면은 바다거북 id와 공격 범위를 모른다.
      const hideTurtle = base.wb?.active?.id === "turtle" && !c.seaTurtle;
      const mapKey = hideTurtle ? `${map}:pre-turtle` : map;
      let msg = byMap.get(mapKey);
      if (!msg) {
        const mi = mapIdx(map);
        const o = out.filter((it) => it.k !== "fx" || !it.map || it.map === map || it.kind === "raid_notice");   // 보스 알림은 광장 연출로 실리지만 성역 · 토벌전 안에서도 봐야 한다
        const mobs = base.m.filter((r) => r[1] === mi && (!hideTurtle || r[0] !== base.wb.active.mob));
        const wb = hideTurtle ? { ...base.wb, active: null } : base.wb;
        msg = JSON.stringify({ k: "rsnap", d: { ...base, wb, m: mobs, ...(o.length ? { o } : {}) }, from: SRV_ID });
        byMap.set(mapKey, msg);
      }
      // 내 자리 주인 id 는 접속 id 그대로 — 화면이 제 영웅인지 견준다(ownHero)
      const mine = h ? msg.split(JSON.stringify(this.pubOf(c.id))).join(JSON.stringify(c.id)) : msg;
      try { c.ws.send(mine); } catch { c.gone = c.gone || Date.now(); }
    });
  }
}
