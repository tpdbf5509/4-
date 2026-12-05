#!/usr/bin/env bash
# 서버 묶음(wrangler 가 만드는 index.js)이 기준 커밋(마지막으로 성공한 배포)과 같은지 본다. 다르면(또는 알 수 없으면) changed=true.
# 쓰임: bash diff-bundle.sh <앞 커밋 sha> — server 폴더에서. 시험: bash diff-bundle.sh HEAD~1
set -u
out() { echo "changed=$1" >> "${GITHUB_OUTPUT:-/dev/stdout}"; echo "서버 코드 바뀜: $1 ($2)"; }
BEFORE="${1:-}"
case "$BEFORE" in ""|0000000000000000000000000000000000000000) out true "앞 커밋 없음"; exit 0;; esac
TMP="$(mktemp -d)"
# 주석 줄(파일 경로)은 빼고 견준다 — 폴더 위치만 달라도 바뀐다
hash() { (cd "$1" && npx wrangler deploy --dry-run --outdir "$2" >/dev/null 2>&1) && grep -v '^ *//' "$2/index.js" | sha256sum | cut -c1-64; }
git fetch -q --depth=1 origin "$BEFORE" 2>/dev/null || true
if ! git worktree add -q --detach "$TMP/prev" "$BEFORE" 2>/dev/null; then out true "앞 커밋을 못 받음"; exit 0; fi
# 묶음 밖 설정(wrangler · 의존성)이 바뀌어도 배포한다
if git diff --name-only "$BEFORE" HEAD -- wrangler.toml wrangler.test.toml package.json package-lock.json | grep -q .; then
  git worktree remove --force "$TMP/prev" 2>/dev/null || true; out true "설정 바뀜"; exit 0
fi
cp -r node_modules "$TMP/prev/server/node_modules"
NOW="$(hash . "$TMP/now")"; OLD="$(hash "$TMP/prev/server" "$TMP/old")"
git worktree remove --force "$TMP/prev" 2>/dev/null || true
if [ -z "$NOW" ] || [ -z "$OLD" ]; then out true "묶기 실패"; exit 0; fi
if [ "$NOW" = "$OLD" ]; then out false "같음"; else out true "다름"; fi
