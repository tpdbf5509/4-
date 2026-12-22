# CLAUDE.md — 「네 갈래 방어선」 작업 지침

새 세션을 시작하면 이 파일부터 읽고 방향을 맞춘다. 꼭 필요한 것만 둔다.
- 기능별 규칙 원문(히든 직업 · 마을 · 이야기 · 상점 등): `docs/기능별-규칙-모음.md`
- 기능마다의 상세 규칙 · 함수 이름 · 스냅샷 줄 번호 · 지난 사고 경위: `docs/작업-상세-기록.md`
- 기능 명세: `docs/기능-명세서.md` · 그림 지도: `ASSETS.md` · `public/assets/game/README.md`

이 파일과 코드가 다르면 **코드가 맞다**. 다른 점을 찾으면 이 파일도 함께 고친다.

---

## 1. 사용자와 대화하는 법

- **항상 한국어 존댓말**로 답한다. 짧고 명확하게. 근거 없이 지어내지 않는다.
- 사용자는 기획자이자 플레이 테스터다. 밸런스 숫자를 자주 바꿔 달라고 한다("60% 줄여보자" → "55%로"). 숫자는 한 곳의 상수만 고치면 되게 유지한다.
- 요청이 애매하면 하나만 짧게 묻는다. 뻔한 것은 정하고 진행한 뒤 무엇을 정했는지 알린다.
- 끝나면 **무엇을 바꿨는지 · 어떻게 확인했는지 · 배포 상태**를 짧게 보고한다. 확인 못 한 것은 못 했다고 말한다.
- 화면 문구 · 업데이트 노트 · 문서는 짧은 문장, 쉼표 적게, 괄호 영어는 꼭 필요할 때만.
- **지연 해결책으로 "손님 화면에서 내 스킬 · 공격 · 이동을 먼저 그리기(클라이언트 예측)"를 추천하지 않는다.** 사용자 결정 — 먼저 보여도 실제 판정은 늦어 어긋나고 렉처럼 보인다. 지연은 서버 위치 · 왕복 시간을 줄이는 쪽으로만 푼다.
- **RPG 새 창은 기존 상점·가방(`.shop`)이나 파티(`.rpg-stat`)의 틀과 공통 버튼을 재사용한다.** 갈색 바탕 · 금빛 강조 · 기존 글꼴, 게임 화면 안에 둔다. 기능마다 다른 색상 체계나 브라우저 전체 고정 창을 만들지 않는다.
- 디자인 취향: 톤다운 · 파스텔 색, 배경 60 : 글자 30 : 포인트 10, 왼쪽 정렬, 1px 얇은 선, 강조는 한 곳. 한글 제목은 자간을 살짝 줄인다.

## 2. 브랜치 · 배포

- 저장소 `tpdbf5509/4-`, 기본 브랜치 **`claude/4-player-coop-defense-1x89l5`**. 세션이 다른 브랜치를 정해 주면 거기서 커밋 · `git push -u origin <브랜치>` 하고 기본 브랜치로 합친다.
- **12월 18일: Vercel 무료 한도(Fast Origin Transfer 10GB) 초과로 중지돼 화면을 Cloudflare Pages(`four-lane.pages.dev`, `.github/workflows/cloudflare-pages.yml`)로 옮겼다.** 기본 브랜치 push 때 자동 배포된다. 아래 Vercel 항목은 옛 방식이며 Vercel 이 풀리기 전까지 쓰지 않는다. `api/` 중계(서울 경로)는 Pages 에서 안 돌아 직접 접속으로 붙는다.
- **Vercel 프로젝트는 `four-lane` 하나만** 쓴다. 주소 https://four-lane.vercel.app. 다른 프로젝트 · 미리보기 주소로 배포하거나 안내하지 않는다.
  - 기본 브랜치에 push 되면 자동 배포된다. 보통 1~3분 안에 READY.
  - Vercel MCP `list_deployments` 는 **projectId 만** 넘긴다. teamId 를 넣으면 403 이 난다.
- 모든 작업은 끝나면 바로 four-lane 에 반영하고 READY 를 확인해 알린다.
- push 가 거절되면 `git fetch origin <브랜치>` 후 merge 한다(리베이스 · 강제 push 금지). 다시 빌드 · 확인 후 push.
- **RPG 전용 서버**(`server/`, Cloudflare Workers + Durable Objects, 이름 `four-lane-rpg`)는 GitHub Actions(`.github/workflows/rpg-server.yml`)가 push 때 배포한다. 저장소 비밀값 `CLOUDFLARE_API_TOKEN` · `CLOUDFLARE_ACCOUNT_ID`. 주소 `wss://four-lane-rpg.four-lane.workers.dev`(`src/net/api.js`, Vercel 환경 변수 `VITE_RPG_SERVER` 로 덮어씀). 내 컴퓨터 시험은 `cd server && npx wrangler dev --port 8787` + 화면 주소 `?srv=local`.
- 사용자가 요청하지 않으면 PR 을 만들지 않는다(세션 지시로 PR 을 거쳐 합치는 경우는 예외).
- 커밋 메시지는 한국어 한 줄, "무엇을 어떻게 한다" 꼴. 예: `궁수탑 4단계 공격력을 55% 낮추고 강화 비용을 260으로 올린다`

## 3. 게임 한눈에

- **네 갈래 방어선**. 북 · 동 · 남 · 서 네 길로 오는 적을 **최대 4명이 협동**해 막는 실시간 웹 디펜스. 설치 없이 브라우저(PC · 휴대폰).
- 모드 ① **방어전**: 대기실 → 웨이브 → 중간중간 **보스 결전**(각자 캐릭터로 보스를 친다) → 능력 카드 → 결과. 방 코드 4글자, `TEST` 는 테스트 서버.
  - 병과(= 탑) 11종 `archer` `sniper` `cannon` `bolt` `flame` `poison` `frost` `gravity` `supply` `corrode` `paladin`, 1~4단계. 난이도 쉬움 · 보통 · 어려움 · 지옥.
  - **방장 전용**: 시작 · 난이도 · 라운드 · 일시정지(결전 중에도) · 속도. 손님 화면에서는 버튼이 비활성.
- 모드 ② **RPG**: 서버 RPG1~RPG4(서버당 10명 `RPG_SERVER_CAP`). 광장 · 에르덴 마을(옛 새벽숲, id `dawnwood`, 광장 북쪽 문 · 메인 이야기 시작지) · 사냥터 21곳(1~400) · 계몽의 문 뒤 400~800 사냥터 8곳 · 타락한 천궁 오른쪽 800~1200 사냥터 8곳(`highData.js`) · 최초의 명령실 오른쪽 1200~1600 크리스마스 사냥터 8곳 · 던전 · 심연의 탑(400레벨 · 끝없는 층 · 주간 순위 · 강화 카드 200종 `abyssCardData.js`) · 월드보스 · 길드 · 결투 · 거래 · 장터 게시판 · 의뢰 · 광장 미니게임 몹 레이스(`raceData.js`). 최고 1600레벨(`LV_MAX`, 11월 8일 800 → 1200 · 12월 15일 → 1600), 200레벨 1차 전직, 스탯 5종(하나에 1600 `STAT_MAX`). 1200~1600 크리스마스 사냥터 8곳은 최초의 명령실 오른쪽(`highData.js XMAS_MAPS`, 1200레벨부터, 몹은 코드 그림 `xmasMobArt.js` — 그림 파일이 오면 look 의 `code` 를 뺀다). 이 구간 맵 · 몹 · 기록 차례는 맨 끝에 붙인다(`HIGH_IDS_1200` · `XMAS_IDS`), 시험 `tools/xmas-field.test.mjs`.

## 4. 기술 구조

| 구분 | 내용 |
|---|---|
| 화면 | React 19 + Vite 8. 판은 `<canvas>` 에 직접 그린다 |
| 실시간 | Cloudflare 워커 `four-lane-rpg`. 방어전 방 · 관리 채널은 `Relay` DO(`/room/<코드>`), RPG 는 서버 방 `RpgRoom`(`/rpg/<서버>`) |
| 판정 | 방어전은 **방장 브라우저**가 판정하고 손님은 입력만 보낸다. RPG 는 기본이 **전용 서버 판정**, `?srv=off` 면 방장 브라우저 방식. 규칙 코드는 `src/game/` 을 서버도 그대로 묶어 쓴다 |
| 장부(계정 · 저장) | D1 `four-lane` + 장부 DO `Ledger`(`server/src/ledger*.js`, 함수 이름 · 인자 `p_*` 는 옛 Supabase rpc 와 같다). 화면은 `ledger(fn, args)`(`src/net/api.js`), 전용 서버 방에서는 방 웹소켓의 `ledger` 말로 서버에 부탁한다. 표는 `server/schema.sql` |
| 저장 | RPG 캐릭터는 이름 + 숫자 5자리 코드로 장부와 localStorage 둘 다. 홈 이름 · 설정은 localStorage |
| 소리 | 효과음은 웹오디오 합성. RPG 배경음악은 `public/assets/audio/bakery-morning.mp3`. ☰ 설정에서 전체 음량과 음소거를 조절한다 |

### 파일 찾는 법

- **수치는 데이터 파일 한 곳**, 규칙은 짝 파일, 그림은 `*Art.js`, 창은 `src/*Panel.jsx`.
  - 방어전: `world.js`(상수 · `TOWERS` · `DIFFS` · `makeGame`) · `logic.js`(규칙, 위쪽에 밸런스 상수, 스냅샷 `packSnapshot`/`applySnapshot`) · `art.js`.
  - RPG: `rpg.js`(규칙 본체) · `rpgArt.js` · `src/RpgView.jsx`(화면 · 입력). 기능별 수치는 `*Data.js`(item · shop · junk · armor · dungeon · abyss · skill · skillPx(스킬 상점 스킬 pixelfx 연출) · worldBossPx(월드보스 pixelfx 연출) · adv · deep · fieldLook · train · request · social · book · guild · worldBoss · worldEquipment · stormWeapon · jobTune · combatRules · duelBalance · rune(룬, 12월 11일 — 규칙 rune.js · 창 RunePanel.jsx · 스냅샷 영웅 줄 70) · board(에르덴 마을 게시판, 12월 11일 — 장부 ledger-board.js · 창 BoardPanel.jsx) · santaBoss(산타 보스, 12월 11일 테스트 서버 전용 — 월드보스 틀을 쓰고 2시간마다 짝수 시 30분, 오닉스 20 · 양말 50 소환(양말 지갑 bag.xs), 규칙 santaBoss.js · 그림 santaBossArt.js · 시험 tools/santa-boss.test.mjs) · santaGift(산타 선물 상자, 12월 12일 테스트 서버 전용 — 매시 100개 g.gifts · 스냅샷 gb · 하루 50개 · 누적 보상, 기록 bag.xg · 테스트 방은 g.giftLog 로 이음, 규칙 santaGift.js · 그림 santaGiftArt.js · 시험 tools/santa-gift.test.mjs) · christmas(트리 꾸미기 · 크리스마스 펫, 12월 12일 테스트 서버 전용 — 가방 bag.xt · bag.pt, 펫 능력치는 룬 합 runeSum 에 더함 · 스냅샷 영웅 줄 54 extra.pe, 트리 보상 방어구는 산타 세트 set "santa"(거래 · 장터 불가 armorNoTrade) · 산타 장신구 다섯은 가방 bag.xa(장신구 탭), 규칙 christmas.js · 그림 christmasArt.js · 시험 tools/christmas.test.mjs · tools/xmas-acc.test.mjs) · xmasGear(산타 장신구 세트 2 · 4 효과와 크리스마스 무기 6종, 12월 13일 테스트 서버 전용 — 단 장신구 bag.xw · 세트 상태 h.xg · 빙판/눈밭 g.xz · 무기 진행 h.ws.xmas 스냅샷 줄 46 끝[24] · 외투 extra.xc, 무기는 양말 500개(hold), 규칙 xmasGear.js · 그림 xmasGearArt.js(연출 kind 는 sk_xg_ 로 시작해야 그려진다) · 시험 tools/xmas-gear.test.mjs) · wmAwaken(웨폰마스터 전설 무기 각성 시험, 12월 13일 테스트 서버 → 12월 15일 실제 게임 — 에르덴 대장간 옛 화로 → 시험장 wm_forge, 13종 퍼즐 · 가방 무기 aw 표시(거래 · 판매 불가 weaponNoTrade) · 영웅 줄 72 여섯째, 규칙 wmAwaken.js · 그림 wmAwakenArt.js · 시험 tools/wm-awaken.test.mjs) · dancerQuest(무희 010 · 011 획득 루트, 12월 19일 테스트 서버 → 같은 날 실제 게임 `DQ_ROUTE.live` · `DANCER.live` true, 관리자 /엔카 · /세카 — 루엔 대장간 옆 화로 · 서리봉 웅덩이 → 전용 맵 12곳(MAP_IDS 끝) · 바닥 · 거울 · 무희 그림은 Codex(story/ground/fd_* fr_* · rpg/dancer-quest) · 6막 계약은 「계약한다」 때만 유일 자리를 묻는다, 저장 bag.dq · 영웅 줄 77 · 몹 줄 23, 규칙 dancerQuest.js · 그림 dancerQuestArt.js(코드 도트) · 창 DancerQuestPanel.jsx · 시험 tools/dancer-quest.test.mjs) …).
- **총사 2차 각성 섬멸자(12월 21일, 일반 직업 — 히든 규칙 아님, 패치노트 씀)**: 조건 Lv.1350 · 1차 총사. 루트 「사라진 부대」 수치 `sxQuestData.js` · 판정 `sxQuest.js` · 직업 성장/기술 `sxJob.js`(연습장 `specialist.js` 를 옵션 `o` 로 재사용, 연출 fx `sk_sp`) · 그림 `sxQuestArt.js` · 창 `SxQuestPanel.jsx`(교관 탭 `SxAdvTab` 은 `AdvPanel.jsx`). 저장 `bag.sx`(장부 `protectSx`), 입력 kind `sx`, 영웅 줄 78(그림 값) · 79(진행), 몹 줄 [24]. 시험 맵 6곳은 MAP_IDS 끝. 시험 `tools/sx-quest.test.mjs`.
- **크리스마스 이벤트 스위치(12월 13일)**: 낚시 · 선물 상자 · 트리 · 펫 · 산타 보스 · 장신구 · 겨울 꾸밈은 `src/game/xmasLive.js` 의 `XMAS_LIVE` 하나로 연다(판정 `xmasOn(g)` · 화면 `XMAS_SHOW`). 12월 15일 사용자 지시로 true(실제 게임에 열림). 크리스마스가 끝나면 false 로 되돌린다. 낚시 판정 · 기부 수는 12월 13일 서버로 옮김(가방 bag.fs, 박자 성공만 화면) — `docs/크리스마스-실제-적용-준비.md`.
- `npm run lint` 은 이름 누락(no-undef)을 오류로 잡지 않는다 → push 전 `npx oxlint -A all -D no-undef src` 를 따로 돌린다(12월 12일 눈보라 SAFE 사고).
- `src/game/towerInfo.js`: 탑 설명 숫자를 손으로 적은 곳 — logic.js 를 고치면 같이 고친다.
- `src/game/updates.js`: 대기실 업데이트 노트 · `RPG_NOTICE`. `bookData.js`: RPG 패치노트 책.
- `src/App.jsx`: 화면 흐름 · 방 연결 · 방장 권한 · 테스트 패널. `src/net/`: 방 연결 · 전용 서버 · 장부 호출 · 버전 확인(`version.js`).
- `server/src/`: `room.js`(RPG 방) · `relay.js` · `ledger*.js` · `save.js` · `index.js`.
- `tools/`: 시험(`*.test.mjs`)과 그림 자르기 스크립트. `design/`: 원본 그림(게임이 직접 쓰지 않음).
- `.claude/skills/`: `codex-image`(Codex 로 그림 생성 — 새 세션은 Codex 로그인이 비어 있다, `bash tools/codex-ready.sh` 로 먼저 점검) · `pixelfx`(외부 MIT 라이브러리로 픽셀 연출 시트 뽑기, 외부 코드는 scratchpad 에 받아 확인 후 실행).
  · `watch`(올린 영상에서 장면을 뽑아 보기).

## 5. 바꿀 때 사용자 확인이 필요한 규칙

### 방어전
- **강화 비용**: 1→2, 2→3 은 `건설비 × UP_MUL[1.8, 3]`. 3→4 는 탑마다 `def.up4`, **300 을 넘지 않는다**. 지금 값: 서리 · 중력 · 화염 · 대포 · 저격 300 / 독 280 / 번개 · 궁수 260 / 보급소 220 / 부식 200 / 성기사 120.
- **궁수 4단계**: 공격 속도 약 17배, 한 발 피해 `ARCHER_LV4_DMG_MUL = 0.14 * 0.45`.
- **4단계 탑 한도**: 한 사람당 1개(지옥 2개, `DIFFS[].cap`). 테스트 서버도 기본 적용, 테스트 패널 스위치(`g.testCapOff`)로만 푼다.
- **서리 4단계**는 3초 "얼림"(효과는 기절, 그림은 얼음). 기절 연출 코드는 지우지 않는다.
- **중력탑**: 가장 뒤의 적을 쏘고 맞은 자리에 중력장. **어시스트 골드**: 서리 · 중력이 건 적을 4초 안에 다른 탑이 잡으면 처치 골드의 30%.
- **성기사**: 성채 피해 감소 단계당 6%(합쳐 최대 45%), 결전 스킬은 아군 체력 60% 보호막.
- **대군주**: 체력 ×0.7, 사람이 주는 피해 ×1.4(`ARENA.titanHp` · `titanDmg`).
- **결전 중 성채 체력**: 맞은 피해를 바로 깎지 않고 **쓰러질 때** 성채에서 깎는다. 결전이 끝나면 줄어든 체력만큼 정산, 0 이면 패배.

### RPG — 깨면 기록 · 저장이 망가지는 것
- **스냅샷 차례 목록은 뒤에만 더한다**: `MAP_IDS` · `MOB_TYPES` · `REC_IDS` · `TITLES` · `BUFF_KEYS` · `REQUESTS` · `ADV_IDS` · `SHOPS` NPC 등. 몹 종류를 더하면 `REC_IDS` 에도 꼭 더한다.
- **손님에게 보여야 하는 새 상태는 스냅샷에 넣는다.** 넣지 않으면 방장 승계 · 서버 재접속 뒤 사라진다. 영웅 줄 끝 번호는 `docs/작업-상세-기록.md` 에서 확인한다.
- **DB(장부)를 직접 고치지 않는다.** 접속 중 10초 저장이 덮어쓴다. 대신 쓰는 것:
  - 모두에게 선물 `GIFT.id` · 한 사람 선물 `PERSONAL_GIFTS` · 한 사람 되돌리기 `PERSONAL_ROLLBACKS` · 서버 초기화 `RESET.id`(모두 `itemData.js`).
- **숨은 칭호(이스터에그)**: 직업과 다른 묶음 무기로 얻는 칭호는 얻기 전 칭호 창에 보이지 않고, **업데이트 노트 · 공지 · 화면 문구 어디에도 미리 적지 않는다.**
- **적룡 지팡이 · 크림슨 레퀴엠 · 영상 무기 등 `hold` 무기의 얻는 곳은 사용자가 정한다.** 그때까지 상점 · 특가 · 상자 · 관리자 자동 지급에서 뺀다.
- **월드보스 신규 무기 스킬은 기존 스킬 연출을 재사용하지 않는다**(전용 `sk_wb_*`).
- **원소는 마법사만**(`ELEM_JOBS`). 전직 초기화 · 원소 전환 물약은 150만 코인(`CLASS_POTION_PRICE`). 전직은 이 물약으로만 비운다.
- 서버별 월드보스 · 서버 정원 10명 · 길드 수치 · 거래 품목 12개 · 3분 · 장터 게시판(5칸 · 48시간 · 수수료 5% · 서버 공용)은 사용자 결정이다. 바꿀 때 묻는다.

### RPG — 업데이트할 때마다
- 패치노트 책: `bookData.js` `PATCH_RAW` **맨 위에 한 권**(같은 날 책은 `PATCH_BOOKS` 가 한 권으로 묶어 보인다). 밸런스 수치를 바꾸면 전후 값을 적는다.
- 패치노트 · 업데이트 노트 문장(11월 22일 사용자, AI 티 점검): 플레이어가 느끼는 변화만 짧게. 만든 도구 이름(픽셀 이펙트 · pixelfx · Codex)과 내부 방식(스냅샷 · 판정 선)은 쓰지 않는다. 「그대로입니다」는 오해가 생길 때만. 가운뎃점은 셋 이상 늘어놓을 때만, 둘이면 「와 · 과」로 잇는다.
- 스킬 설명(`note`)에는 눈으로 보이는 동작(앞으로 · 둘레를 · 화살을 쏜다)을 적지 않는다. 숫자 칸에 없는 조건 · 숨은 효과만 남긴다(11월 22일 사용자).
- 접속 때 안내 창이 필요하면 `RPG_NOTICE`(`updates.js`) id 를 바꾼다.

기능별 상세 규칙(심연의 탑 · 관리자 캐릭터 · 명령어, 보스 재료 · 강화, 방어구, 던전, 스킬 칸, 직업 · 무기 스킬, 전직 · 숙련도, 400~800 사냥터, 사냥터 PvP, 월드보스, 길드, 거래, 의뢰 · 퀘스트 마스터, 장터 게시판, 결투, 경험치, 방장 승계 · 넘기기, 한 캐릭터 한 곳, 마우스 이동, 잡동산이 상점, 직업 능력 조정)은 `docs/작업-상세-기록.md` 5장과 끝의 "10월 30일" 장들에 있다. 그 기능을 고치기 전에 해당 항목을 먼저 읽는다.

### RPG — 결투 밸런스 (11월 4일)
- 결투 전용 수치는 `duelBalance.js`의 `DUEL` 한 곳. 피해 ×0.03 뒤 평타 4% · 스킬 18% · 궁극기 25% 상한을 적용하고 상대 방어·보호막으로 넘긴다.
- 지연 타격·다단히트·투사체·장판·지속 피해·추가타는 원래 시전 객체를 보관하고 대상별로 상한을 나눠 쓴다.
- 회복 50%는 한 번만. 보호막은 생성량만 60%. 자동 회복은 피해 없이 7초 뒤 초당 1%이며 회복 50%를 다시 곱하지 않는다.
- **차단 · 신청 간격(11월 7일)**: 차단 목록은 가방 `bag.bk`(캐릭터 이름, 50명 `BLOCK.max`, `block.js`), 입력 `block {op:add|del,name}`. 결투 신청 · 파티 초대는 판정에서 막고(나를 차단한 사람에게는 이유를 숨긴다) 채팅 · 말풍선은 화면(`RpgView.jsx` chat)에서 거른다. 거래 요청은 아직 막지 않는다. 결투 신청은 `DUEL.askGap` 5초 · 같은 사람 `reaskGap` 20초, 받아들여지면 간격을 지운다(`h.duelAsk`). 시험 `tools/block.test.mjs`.
- **결투 시작 상태(12월 22일 사용자)**: 준비 · 싸움 시작 때 `rpg.js duelFresh` 가 모든 대기를 0, 체력 · 직업 자원을 가득으로 만든다. 결투 전 남은 대기는 끝나면 되돌린다(`duelBack` — 보스전 악용 막기). 새 직업 상태는 `CD_STATES` 에 더한다. 시험 `tools/duel-fresh.test.mjs`.
- **총 명예 · 주간 명예(11월 30일 사용자)**: 총 명예 = 영웅 `h.honor`(초기화 없음), 주간 명예 = 가방 `bag.hw`(한국 시간 월요일 0시에 갈림). 얻는 양은 진 쪽 **주간** 명예의 10% + 100(12월 22일 사용자, 예전 10), 이기면 주간 · 총 둘 다 +, 지면 상대가 얻은 만큼 주간에서만 −(0 아래 없음). 총 명예는 얻은 명예를 모은 기록이라 줄지 않는다(11월 30일 사용자 정정) — `honorData.js` · `duel.js finish`. 남의 주간 명예는 스냅샷 영웅 줄 **67**(`h.whv`). 주간 명예 1 이상만 순위. 지난주 1 · 2 · 3등 오닉스 `HONOR_WEEK.reward` [50, 25, 10](3등 10 은 정한 값). 순위 · 지급 `server/src/ledger-honor.js`(굳힌 표 `honor_boards` · 받은 표 `honor_claims`, 12월 22일부터 순위판 「보상 받기」 → room `honor_claim` 으로만 지급, 지난주 몫만). 시험 `tools/honor-week.test.mjs`.
- 사냥터 PvP는 `rpg.js`의 `FIELD_PVP`(×0.3 · 평타 3% · 스킬 12% 완만한 상한)로 유지한다. 시험: `node --test tools/duel-balance.test.mjs`.

## 6. 작업할 때 지킬 것

- 밸런스 숫자는 **이름 붙은 상수**로 두고, 바로 옆에 한국어 주석으로 이유를 적는다. 매직 넘버를 흩뿌리지 않는다.
- 코드 주석 · 화면 문구는 한국어. 주변 코드의 말투와 밀도를 따른다.
- 탑 수치를 바꾸면 함께 고칠 곳: `world.js`/`logic.js` → `towerInfo.js` → (필요하면) `updates.js` → `docs/기능-명세서.md`.
- **업데이트 노트**(`updates.js`): 새 소식은 맨 위에 더한다. `id` 는 순서용이라 이미 나간 것은 고치지 않는다. 화면에 보이는 `date` 는 **실제 한국 날짜**. 사용자에게 보이는 변경은 노트에 남긴다.
- **그림**: 경로 · 파일 이름은 그대로 두고 그림만 바꾼다. WebP, 투명 배경, 크기 · 기준점은 `public/assets/game/README.md`. 못 불러와도 깨지지 않게 코드 대체 그림을 남긴다. 누끼는 흰 깃털 · 옷이 지워지지 않게 색 조건을 좁힌다.
- 테스트 서버 비밀번호는 해시(`TEST_HASH`, `App.jsx`)로만 둔다. **평문을 저장소에 적지 않는다.** 시험은 `localStorage["flg:test"] = TEST_HASH`.
- 새 영웅 필드를 더할 때는 `grep` 으로 이름이 비었는지 먼저 본다(`h.inv` 겹침 사고).
- 자주 보내는 "마지막 상태" 메시지를 더할 때는 차례 번호 `q` 를 싣는다(같은 사람 메시지도 순서가 바뀌어 온다). 워커 · DO 요청 수와 D1 쓰기 한도(하루 10만)를 먼저 셈한다.
- 새 연출은 알갱이 수에 `nq()` 를 쓰고, 남의 연출은 `CROWD` 규칙으로 줄어드는지 본다. 그리기 시간은 `getImageData` 로 칠하기까지 재야 정확하다.
- 새 요청 종류 · 새 맵은 옛 화면(옛 방장)이 모른다. `version.js` 가 새로 고치지만 이 점을 기억한다.

### 코드 작성 원칙 — ponytail (11월 19일 사용자 지시로 적용)
- 코드 작업은 `.claude/skills/ponytail` 규칙(기본 단계 full)을 따른다. 원본 `DietrichGebert/ponytail`(MIT) 의 프롬프트만 옮겼고 훅 · 스크립트 · 의존성은 넣지 않았다.
- 짜기 전에 사다리를 순서대로 본다: 꼭 필요한가 → 이 저장소에 이미 있나(공통 함수 · `.shop` 틀 · 데이터 파일) → 표준 · 브라우저 기능 → 이미 깐 의존성 → 한 줄 → 그래도 안 되면 최소 코드. 몇 줄 때문에 새 의존성을 더하지 않는다.
- 버그를 고칠 때는 고치는 함수의 호출처를 모두 `grep` 하고 공통 코드에서 한 번 고친다. 가지 · 반복 · 판정 · 돈(코인) · 보안이 든 새 규칙은 작은 시험 하나를 남긴다(`tools/*.test.mjs`).
- 일부러 줄인 곳은 `// shortcut: <한계>, <언제 고칠지>` 주석을 단다. 보고 끝에 건너뛴 것 · 확인 못 한 것 · 위험을 한두 줄 적는다.
- 줄이지 않는 것: 입력 검증 · 저장 손실 방지 · 보안 · 사용자가 기획한 기능과 연출. CLAUDE.md 의 다른 규칙과 부딪치면 CLAUDE.md 가 먼저다.
- 리뷰는 `ponytail-review`(바뀐 코드), 저장소 전체 점검은 `ponytail-audit`. 결과는 한국어로 낸다.

### 영상 보기 — watch (11월 22일 사용자 지시로 적용)
- 사용자가 올린 플레이 영상(`/mnt/project-files/*.mp4`)은 `.claude/skills/watch` 로 장면을 뽑아 직접 본다(원본 `bradautomates/claude-video`, MIT). 기본 local 엔진, 처음 한 번 `pip install -q yt-dlp`. 영상을 구글로 올리는 Gemini 엔진은 사용자가 원할 때만.

## 7. 확인 절차 (push 전에 꼭)

```bash
npm install            # 처음 한 번
npm run build          # 빌드가 통과해야 한다
npm run lint           # oxlint — no-undef 로 import 누락을 잡는다(빌드는 통과해도 화면이 흰색이 된다)
npx vite --port 5199   # 백그라운드로 띄운다. 자주 죽으니 연결 거부가 나면 다시 띄운다
```

- 고친 기능의 시험을 돌린다: `node --test tools/<기능>.test.mjs`. 서버 접속 시험은 wrangler dev 를 먼저 띄운다.
- 화면 확인은 Playwright(크로미움이 `/opt/pw-browsers` 에 있음, `playwright install` 하지 말 것).
- 규칙 변경은 페이지 안에서 `makeGame` 과 logic 함수를 직접 불러 숫자로 검증한다.
- 여러 명 동작(방장 · 손님)은 브라우저 컨텍스트 둘을 띄워 같은 방 코드로 들어가 본다.
- 끝나면 push → Vercel 배포 READY 확인 → 사용자에게 보고.

## 8. 겪었던 함정 (한 줄 교훈, 경위는 상세 기록)

- 남의 기록이 다른 캐릭터에 덮어써졌다 → 기록을 실을 때 자리 주인 id(`who` · `sw`)와 캐릭터 이름이 맞는지 본다. 레벨이 내려간 기록은 저장하지 않는다.
- 방장이 잠깐 둘이 되어 기록이 섞였다 · 세계가 되돌아갔다 → 손님은 지금 방장 스냅샷만 받고, 더 큰 ep 를 들은 방장은 물러난다.
- 전용 서버가 미국 · 홍콩에 생겨 느렸다 → DO 는 처음 생긴 곳에 머문다. 아시아(서울) 위치 힌트 · `GENS` 를 쓰고 점검은 `CHECK` 방으로 한다.
- 스킬을 몰아 쓰면 버벅였다 → 판정이 아니라 그리기가 무거웠다. 연출 수 · 알갱이를 줄인다.
- "알 수 없는 요청입니다" → 옛 화면이 판정하고 있었다.
- "업데이트도 아닌데 광장으로 튕긴다"(12월 4일) → `src/game/**` · `server/**` 를 push 할 때마다 워커가 다시 배포돼 RPG 방(DO)이 새로 뜨고 메모리 세계가 사라졌다(Vercel 이 배포 한도로 건너뛰면 새 버전 안내도 없다). 기록에 마지막 자리 `at`(`rpg.js BACK` · `backAt` · `backTo`, 2분 칸)을 남겨 사냥터 · 마을 · 이야기 · 바깥 · 도서관 · 훈련장은 제자리로 돌린다. 던전 · 탑 · 결투 · 시험 맵은 광장. 시험 `tools/back-at.test.mjs`. 홈 단추로 직접 나가면(12월 5일 사용자) 화면이 `bye {home:1}` 을 보내고 `room.js drop` 이 `h.homeOut` 을 세워 `at` 0 으로 저장 → 다음 입장은 광장(탑 `tw` 는 그대로). 창 닫기 · 새로 고침(pagehide)은 그냥 bye 라 제자리.
- 12월 4일 밤 다시 광장으로 튕김 → 레비아탄 그림(`leviathanArt.js`)만 고친 push 도 `src/game/**` 라 워커가 다시 배포돼 RPG 방이 새로 떴다(한 시간에 다섯 번). 이제 `rpg-server.yml` 이 `server/diff-bundle.sh` 로 묶은 서버 코드를 마지막으로 성공한 배포 커밋과 견주어 같으면 배포하지 않는다(12월 5일 — 앞 커밋과 견주면 실패한 배포 뒤로 계속 건너뛰었다)(wrangler · 의존성 설정이 바뀌면 배포). 이야기 전용 맵(`eng-*` `necro_*` `iq_*` `wq_*`) · 길드 광장은 아직 제자리 복귀 대상이 아니다.
- **심연의 탑 이어 오르기(12월 5일 사용자 「심연의 탑 중에 광장으로 가지는 문제」)**: 기록 `tw`(`rpg.js towerRecord` · `abyssResume`, 깬 층 · 남은 시간 · 카드 `acPack` · 체력 비율 · 탑 칸 id · 시간 칸)를 전용 서버가 저장하고, 막 들어올 때 `BACK.recent` 칸 안이면 깬 층 다음부터 잇는다(같은 칸 id 가 살아 있으면 그 칸으로). 보상은 층을 깰 때 가방에 들어가 같은 기록이라 겹치지 않는다. 쓰러짐 · 도전 끝 · 나가기면 0. 싸우던 층은 몹을 새로, 시간은 남은 만큼(하한 `ABYSS_RESUME.minT` 10초). 화면 저장 · 계정 만들기는 장부가 `tw` 를 옛 값 · 0 으로 지킨다(`ledger.js`). 저장 견줄 값은 `towerKey`(남은 시간 10초 단위). 던전 · 결투장은 아직 광장. 시험 `tools/abyss-resume.test.mjs`.
- **일일 의뢰 마릿수 · 파티(12월 6일 사용자 신고)**: 몹 · 보스 마릿수(`oxCount`)는 친 사람(`rewardKill`)과 같은 맵에서 경험치를 나눠 받는 파티원(`killMob` 파티 몫)도 센다. 월드 · 길드 보스는 세지 않는다(보스 사냥은 사냥터 · 던전 보스). 시험 `tools/ox-daily-kill.test.mjs`.
- 새 버전 안내는 저절로 새로 고치지 않는다(12월 4일 사용자, `version.js`) — 새로 고치면 `pagehide` 의 bye 로 자리가 빠져 탑 진행이 사라졌다. 단추를 눌러야만 새로 고친다.
- 세션 브랜치와 기본 브랜치에 같은 커밋을 동시에 push 하면 Vercel 이 미리보기만 만들고 운영 배포를 건너뛸 수 있다 → 운영 배포가 안 생기면 기본 브랜치에 커밋을 하나 더 올린다(미리보기를 운영으로 올리지 않는다 — 환경 변수가 다르다).

## 9. 기능별 규칙 — 고치기 전에 읽는 곳

기능별 규칙 원문은 `docs/기능별-규칙-모음.md` 에 있다(항목: 새벽숲 마을 · 메인 스토리 · 에르덴 도서관 · 바깥 장소 · 건물 안 크기 · 빈 맵 멈춤 · 월드보스 연출 · `?test` · 1200레벨 사냥터 · 심연의 탑 보상 · 연금술 · 히든 직업 7종과 유일 규칙 · 관리자 스킨 · 광장 리뉴얼 · 오닉스 · 스킨 · 연습장 `?sandbox` · 마지막 진혼곡 · 히든 직업 공격력).
- **히든 직업 관련 변경은 업데이트 노트 · 공지 · 패치노트 책에 적지 않는다.** 히든 직업은 관리자를 빼고 게임 전체에서 한 명만 가진다(`hiddenUnique.js`).
- 사용자가 "테스트 서버에 먼저"라고 한 작업만 `?test` 에 먼저 넣고, 그 말이 없으면 바로 배포한다.
