#!/usr/bin/env bash
# Repo checks, run by CI and the pre-commit hook:
# every relative Markdown link resolves, every commit author uses a noreply address,
# the scripts' tests pass, and every copy of the version matches package.json.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
fail=0

while IFS= read -r md; do
  dir=$(dirname "$md")
  while IFS= read -r target; do
    case "$target" in http://*|https://*|mailto:*|\#*) continue ;; esac
    path=${target%%#*}
    if [ ! -e "$dir/$path" ]; then
      echo "dead link: $md -> $target"
      fail=1
    fi
  done < <(grep -oE '\]\([^) ]+\)' "$md" | sed -E 's/^\]\((.*)\)$/\1/')
done < <(git ls-files '*.md')

while IFS= read -r email; do
  case "$email" in *@users.noreply.github.com) ;; *)
    echo "commit author is not a noreply address: $email"
    fail=1 ;;
  esac
done < <(git log --format='%ae' | sort -u)

node --test scripts/*.test.mjs >/dev/null 2>&1 || { echo "scripts tests fail: run node --test scripts/*.test.mjs"; fail=1; }
node scripts/sync-plugin-version.mjs --check >/dev/null || fail=1

exit "$fail"
