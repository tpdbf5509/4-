// 실제 게임 방에 입장하지 않고 같은 RPG1 왕복 경로만 재어 본다.
const TIMEOUT = 3000;
const GAP = 130;
const MARGIN = 15;
export function chooseRoute(direct, relay) {
  return Number.isFinite(relay) && (!Number.isFinite(direct) || relay + MARGIN < direct) ? "seoul" : "direct";
}
function probe(url, direct, secret, WebSocketCtor = WebSocket) {
  return new Promise(resolve => {
    let ws, timer, pending, next, done = false;
    const values = [];
    const finish = (result = Infinity) => {
      if (done) return;
      done = true;
      clearTimeout(timer); clearTimeout(next);
      try { ws?.close(); } catch { /* 이미 닫혔다 */ }
      resolve(result);
    };
    const ping = () => {
      if (done || ws.readyState !== 1) return finish();
      pending = performance.now();
      try { ws.send(JSON.stringify({ k: "ping", d: { t: pending } })); } catch { finish(); }
    };
    try { ws = new WebSocketCtor(url); } catch { return finish(); }
    timer = setTimeout(finish, TIMEOUT);
    ws.onopen = () => {
      if (direct) {
        ws.send(JSON.stringify({ k: "auth", d: { s: secret } }));
        ws.send(JSON.stringify({ k: "hello", d: { name: "probe" } }));
      }
    };
    ws.onmessage = e => {
      if (done) return;
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.k === (direct ? "lobby" : "ready") && pending === undefined && !values.length) ping();
      if (m.k === "pong" && pending !== undefined && m.d?.t === pending) {
        values.push(performance.now() - pending); pending = undefined;
        if (values.length >= 3) finish(values.sort((a,b) => a-b)[1]);
        else next = setTimeout(ping, GAP);
      }
    };
    ws.onclose = ws.onerror = () => finish();
  });
}
let chosen;
export async function automaticRoute(base) {
  if (!chosen) {
    const bytes = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2,"0")).join("");
    const id = "probe-" + bytes(12);
    chosen = Promise.all([
      probe(base + "/rpg/RPG1?id=" + id, true, bytes(32)),
      probe("wss://" + location.host + "/api/network-probe", false, "")
    ]).then(([direct, relay]) => chooseRoute(direct, relay)).catch(() => "direct");
  }
  return chosen;
}
