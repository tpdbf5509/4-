/* ── 크리스마스 이벤트 스위치(12월 13일) ─────────────────────────
   얼음 낚시 · 산타 선물 상자 · 트리 꾸미기 · 크리스마스 펫 · 산타 보스 · 산타 장신구 · 크리스마스 무기 · 겨울 꾸밈(눈 · 음악 · 첫 화면).
   지금은 테스트 서버(?test · 테스트 방 g.test) 전용이다. 실제 게임에 열 때는 사용자가 지시한 뒤 XMAS_LIVE 하나만 true 로 바꾼다.
   남은 걸림돌 · 확인 목록은 docs/크리스마스-실제-적용-준비.md */
import { TEST_MODE } from "../net/testMode.js";

export const XMAS_LIVE = true;    // 12월 15일 사용자 「업데이트 실제 게임에 적용하자」 — 실제 게임에 열었다
export const xmasOn = (g) => !!(g && (g.test || XMAS_LIVE));   // 판정(방장 · 전용 서버) — 이 방에서 이벤트가 열렸나
export const XMAS_SHOW = TEST_MODE || XMAS_LIVE;                // 화면 — 이벤트 마스터 · 창 · 겨울 꾸밈을 보이나
