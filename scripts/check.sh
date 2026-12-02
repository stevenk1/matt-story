#!/usr/bin/env bash
# Repo checks, run by CI and the pre-commit hook:
# every relative Markdown link resolves, and every commit author uses a noreply address.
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

exit "$fail"
