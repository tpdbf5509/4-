/* ── RPG 전용 서버 연결(server/) — 방장 없이 서버가 판정한다 ─────────────
   room.js 의 joinRoom 과 같은 모양(send · on · setPresence · leave · code)이라 App · RpgView 는 손님 경로를 그대로 쓴다.
   끊기면 RETRY 초 간격으로 다시 붙는다(서버는 GRACE 초 동안 자리를 남겨 둔다).
   붙자마자 첫 말(auth)로 이 창만 아는 비밀값을 보낸다 — 서버는 같은 접속 id 의 다시 붙기를 비밀값이 맞을 때만 받는다(남의 자리 탈취 막기).
   비밀값은 주소에 넣지 않는다(서버 기록 · 방문 기록에 남는다).

   어느 서버로 붙을지 — 기본은 전용 서버(2026-10-28 Supabase 한도로 옮김). 주소 ?srv=off 로 방장 브라우저 방식으로 돌아가고 ?srv=cf 로 다시 켠다(이 기기에 기억한다).
   개발 중 ?srv=local 이면 내 컴퓨터의 서버(wrangler dev, 127.0.0.1:8787)로 붙는다 */
import { SRV_WS } from "./api.js";
import { TEST_MODE } from "./testMode.js";
import { automaticRoute } from "./routeProbe.js";

// 배포된 서버 주소 — Cloudflare 워커 이름(server/wrangler.toml name) + 계정의 workers.dev 주소. 바꿀 때는 Vercel 환경 변수 VITE_RPG_SERVER 로 덮어쓴다
const SRV_URL = SRV_WS;
// 화면 전환으로 주소가 정리돼도 이 문서를 처음 열 때 요청한 시험 경로를 유지한다.
const initialRoute = typeof location !== "undefined" ? new URLSearchParams(location.search).get("netroute") : null;
function requestedRoute() { return new URLSearchParams(location.search).get("netroute") ?? initialRoute; }
export function seoulRouteRequested() { return requestedRoute() === "seoul"; }
const LOCAL_URL = "ws://127.0.0.1:8787";
const PICK_KEY = "flg:srv";
const RETRY = [0.5, 1, 2, 4];   // 다시 붙는 간격(초) — 끝까지 가면 마지막 값으로 계속
const SECRET_KEY = "flg:srvKey";
const LEDGER_WAIT = 15;         // 거래 · 길드 답을 기다리는 시간(초) — 서버가 저장 → 장부 → 다시 불러오기를 하는 동안

// 이 창의 비밀값 — 접속 id(room.js myId)와 따로 만든다. sessionStorage 라 탭마다 다르고 다른 사람에게 보내지 않는다
export function mySecret() {
  let v = "";
  try { v = sessionStorage.getItem(SECRET_KEY) || ""; } catch { /* 저장이 막혀 있으면 이 창 메모리에만 */ }
  if (!/^[0-9a-f]{64}$/.test(v)) {
    v = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join("");
    try { sessionStorage.setItem(SECRET_KEY, v); } catch { /* 위와 같다 */ }
  }
  return v;
}

// 이 기기가 전용 서버를 쓰는가 — 주소의 ?srv= 를 기억해 둔다
export function rpgServerUrl() {
  let pick = "";
  try {
    const q = new URLSearchParams(location.search).get("srv");
    if (q === "cf" || q === "local" || q === "off") localStorage.setItem(PICK_KEY, q);
    pick = localStorage.getItem(PICK_KEY) || "";
  } catch { /* 저장이 막혀 있으면 쓰지 않는다 */ }
  if (pick === "local" && import.meta.env.DEV) return LOCAL_URL;
  if (pick === "off" && !TEST_MODE) return "";     // 테스트 모드는 늘 전용 서버 — 저장하지 않는 테스트 방이 서버에만 있다
  return SRV_URL;
}

export function joinRpgServer(base, code, { id, onPeers, onStatus }) {
  const handlers = new Map();
  let ws = null, gone = false, tries = 0, timer = null, wasOpen = false;
  const secret = mySecret();
  // 운영 환경에서만 두 경로를 비교한다. 직접/서울 강제 옵션은 그대로 유지한다.
  const eligible = !TEST_MODE && base === SRV_URL && /^RPG[1-4]$/.test(code)
    && location.origin === "https://four-lane.vercel.app";
  const requested = requestedRoute();
  const auto = eligible && requested !== "seoul" && requested !== "direct";
  let useRelay = eligible && requested === "seoul";
  let established = false;
  // 거래 · 길드 요청 — 입장권은 서버가 쥐고 있으니 서버에 부탁하고 답(ledger)을 rid 로 맞춘다.
  // 끊겨 있거나 LEDGER_WAIT 초 안에 답이 없으면 net 으로 돌려준다
  const asks = new Map();
  let rid = 0;
  const ledger = (fn, args = {}) => new Promise((done) => {
    if (!ws || ws.readyState !== 1 || (useRelay && !established)) return done({ ok: false, err: "net" });
    const id = ++rid;
    const timer = setTimeout(() => { asks.delete(id); done({ ok: false, err: "net" }); }, LEDGER_WAIT * 1000);
    asks.set(id, (res) => { clearTimeout(timer); done(res); });
    ws.send(JSON.stringify({ k: "ledger", d: { rid: id, fn, args } }));
  });
  handlers.set("ledger", (d) => {
    const fin = d && asks.get(d.rid);
    if (fin) { asks.delete(d.rid); fin(d.res || { ok: false, err: "net" }); }
  });
  const open = () => {
    if (gone) return;
    established = false;
    ws = new WebSocket(useRelay
      ? `wss://${location.host}/api/game-relay?room=${encodeURIComponent(code)}&id=${encodeURIComponent(id)}`
      : `${base}/rpg/${encodeURIComponent(code)}?id=${encodeURIComponent(id)}`);
    const subscribe = () => {
      if (established) return;
      established = true;
      ws.send(JSON.stringify({ k: "auth", d: { s: secret, seaTurtle: true } }));   // 첫 말 — 다른 말보다 먼저
      tries = 0;
      wasOpen = true;
      onPeers?.([]);
      onStatus?.("SUBSCRIBED");
    };
    ws.onopen = () => { if (!useRelay) subscribe(); };
    ws.onmessage = (e) => {
      let m;
      try { m = JSON.parse(e.data); } catch { return; }
      if (useRelay && m?.k === "relay-ready") { subscribe(); return; }
      if (m && typeof m.k === "string") handlers.get(m.k)?.(m.d, m.from, e.data.length);
    };
    ws.onclose = () => {
      // 중계 서버 자체가 열리지 않을 때만 같은 방의 직결 경로로 복구한다.
      if (auto && useRelay && !established && tries >= 1) useRelay = false;
      established = false;
      if (gone) return;
      onStatus?.(wasOpen ? "CHANNEL_ERROR" : "TIMED_OUT");
      const wait = RETRY[Math.min(tries++, RETRY.length - 1)];
      timer = setTimeout(open, wait * 1000);
    };
    ws.onerror = () => { /* onclose 가 뒤따른다 */ };
  };
  if (auto) automaticRoute(base).catch(() => "direct").then(route => { if (!gone) { useRelay = route === "seoul"; open(); } });
  else open();
  return {
    code,
    send(k, d) { if (ws && ws.readyState === 1 && (!useRelay || established)) ws.send(JSON.stringify({ k, d })); },
    on(k, fn) { handlers.set(k, fn); return () => { if (handlers.get(k) === fn) handlers.delete(k); }; },
    ledger,
    setPresence() { /* 서버가 자리를 안다 */ },
    leave(opt) {
      gone = true;
      clearTimeout(timer);
      // home — 홈 버튼(다음 입장은 광장). 창 닫기 · 새로 고침은 그냥 bye
      try { if (ws && ws.readyState === 1 && (!useRelay || established)) ws.send(JSON.stringify(opt && opt.home ? { k: "bye", d: { home: 1 } } : { k: "bye" })); ws && ws.close(1000); } catch { /* 이미 닫혔다 */ }
      handlers.clear();
      asks.forEach((fin) => fin({ ok: false, err: "net" }));
      asks.clear();
    },
    get netRoute() { return useRelay ? "seoul" : "direct"; },
    viaServer: true,
    httpBase: base.replace(/^ws/, "http"),            // 연결 진단 칸이 방 위치(/where)를 물을 때
  };
}
