#!/bin/bash
# Runs the chat tests on a yoodle-pro folder. Fails unless every check passes.   bash test.sh <yoodle-pro folder>
set -u; here="$(cd "$(dirname "$0")" && pwd)"; pro="$(cd "$1" && pwd)"; bad=0
for f in $(find "$pro/chat" -name '*.js'); do node --check "$f" || bad=1; done
run() { # file, how many checks must pass
  out="$(timeout 300 python3 "$here/$1" "$pro" 2>&1)"; code=$?; n=$(grep -c '^PASS' <<<"$out")
  echo "$1: $n of $2 passed"
  if [ $code -ne 0 ] || [ "$n" -ne "$2" ] || grep -q '^FAIL' <<<"$out"; then grep -v '^PASS' <<<"$out" | tail -25; bad=1; fi
}
run test_chats.py 64
run test_start.py 5
exit $bad
