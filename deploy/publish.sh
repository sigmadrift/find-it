#!/usr/bin/env bash
# 프론트 빌드 결과를 Caddy가 읽는 폴더에 새 판으로 올리고 current 링크를 바꾼다.
#
#   publish.sh <판 이름> <빌드 폴더>   새 판을 올리고 그 판으로 바꾼다
#   publish.sh <판 이름>               이미 올린 판으로 되돌린다
#
# 판은 $FINDIT_WEB_ROOT/releases/<판 이름> 에 있다. current 는 지금 판, previous 는 바로 전 판이다.
# Caddy 는 /assets/* 를 current 에서 못 찾으면 previous 에서 찾는다(deploy/findit-web.caddy).
set -euo pipefail

root="${FINDIT_WEB_ROOT:-/var/www/findit}"
keep="${FINDIT_WEB_KEEP:-5}"
id="${1:?판 이름이 필요합니다}"
src="${2:-}"
releases="$root/releases"

fail() { echo "❌ $*" >&2; exit 1; }

[ -d "$releases" ] && [ -w "$releases" ] || fail "$releases 가 없거나 쓸 수 없습니다. 1회 준비를 먼저 하세요."

# 판 이름은 한 번 쓰면 내용이 바뀌지 않는다. 이미 있으면 다시 복사하지 않고 링크만 맞춘다.
if [ -n "$src" ] && [ ! -d "$releases/$id" ]; then
  [ -f "$src/index.html" ] || fail "$src 에 index.html 이 없습니다."
  rm -rf "$releases/$id.tmp"
  mkdir "$releases/$id.tmp"
  cp -R "$src/." "$releases/$id.tmp/"
  chmod -R a+rX "$releases/$id.tmp"
  mv "$releases/$id.tmp" "$releases/$id"
fi
[ -f "$releases/$id/index.html" ] || fail "판 $id 이 없습니다."

# 임시 링크를 만든 뒤 rename 으로 바꿔 끼운다. 읽는 쪽은 옛 링크나 새 링크 중 하나만 본다.
swap() {
  ln -sfn "$2" "$root/.$1.tmp"
  mv -T "$root/.$1.tmp" "$root/$1"
}

current="$(readlink "$root/current" || true)"
if [ "$current" != "releases/$id" ]; then
  if [ -n "$current" ]; then swap previous "$current"; fi
  swap current "releases/$id"
fi
current="$(readlink "$root/current")"
previous="$(readlink "$root/previous" || true)"
echo "current -> $current, previous -> ${previous:-없음}"

# 최근 판 몇 개만 남긴다. current 와 previous 가 가리키는 판은 지우지 않는다.
ls -1dt "$releases"/*/ | tail -n +"$((keep + 1))" | while read -r dir; do
  name="releases/$(basename "$dir")"
  if [ "$name" != "$current" ] && [ "$name" != "$previous" ]; then
    rm -rf "$dir"
  fi
done
