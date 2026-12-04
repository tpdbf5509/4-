/* ── 새 버전 알아채기 ─────────────────────────────────────────
   배포마다 빌드 번호(__BUILD__)가 바뀐다. 열려 있는 화면은 version.json 을 1분마다(그리고 다시 볼 때) 읽어
   더 새 빌드가 나왔으면 안내와 「지금 새로 고침」 단추만 띄운다.
   저절로 새로 고치지 않는다(12월 4일 사용자) — 심연의 탑 · 던전 도중에 새로 고쳐지면 오른 층이 사라졌다.
   판정은 전용 서버라 안내가 떠 있는 동안 계속 해도 기록은 서버가 그대로 남긴다. */
export const BUILD = typeof __BUILD__ !== "undefined" ? __BUILD__ : "dev";
const EVERY = 60;               // 확인 간격(초)

let shown = false;
function banner(inGame) {
  if (shown) return;
  shown = true;
  const el = document.createElement("div");
  el.className = "ver-note";
  el.setAttribute("role", "status");
  const msg = document.createElement("span");
  msg.textContent = inGame ? "새 버전이 나왔습니다. 판이 끝나면 새로 고쳐 주세요." : "새 버전이 나왔습니다. 편할 때 새로 고쳐 주세요.";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn-ghost";
  btn.textContent = "지금 새로 고침";
  btn.onclick = () => location.reload();
  const close = document.createElement("button");
  close.type = "button";
  close.className = "ver-x";
  close.setAttribute("aria-label", "닫기");
  close.textContent = "×";
  close.onclick = () => el.remove();
  el.append(msg, btn, close);
  document.body.appendChild(el);
}

// 더 새 빌드가 있다 — 안내만 띄운다. 새로 고침은 단추를 눌렀을 때만
export function newerBuild() {
  if (BUILD === "dev") return;
  banner(document.body.dataset.screen === "game");
}
// 다른 사람(방장)의 빌드 번호와 견준다 — 더 새것이면 안내를 띄운다. 더 옛것이면 true(방장이 옛 버전)
export function compareBuild(other) {
  if (BUILD === "dev") return false;
  if (!other) return true;                      // 빌드 번호가 없던 시절의 방장
  if (Number(other) > Number(BUILD)) { newerBuild(); return false; }
  return Number(other) < Number(BUILD);
}

async function check() {
  if (BUILD === "dev" || shown) return;
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}version.json?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return;
    const v = await res.json();
    if (v && v.build && Number(v.build) > Number(BUILD)) newerBuild(v.build);
  } catch { /* 연결이 끊겼으면 다음에 다시 본다 */ }
}
export function watchVersion() {
  setTimeout(check, 5000);
  setInterval(check, EVERY * 1000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") check(); });
}
