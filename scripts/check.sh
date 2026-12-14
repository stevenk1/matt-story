#!/usr/bin/env bash
# Repo checks, run by CI and the pre-commit hook:
# every relative Markdown link resolves, every commit author on a branch, tag or remote uses a noreply address,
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

# Every ref that gets published, not just HEAD; local-only refs (refs/t3/*) stay out.
while read -r email sha; do
  case "$email" in *@users.noreply.github.com) ;; *)
    echo "commit author is not a noreply address: $sha $email (fix: CONTRIBUTING.md#a-commit-author-that-isnt-noreply)"
    fail=1 ;;
  esac
done < <(git log --branches --tags --remotes --format='%ae %h' | awk '!seen[$1]++')

# The story skill names harness actions, never a harness or one harness's tool (ADR 0004).
for skill_file in skills/story/*.md; do
  if grep -nE 'Claude Code|Grok|OpenCode|Copilot|Codex|AskUserQuestion|ask_user|spawn_subagent|SendMessage|resume_from|isolation:|Skill tool|plugins/cache|installed-plugins' "$skill_file"; then
    echo "$skill_file names a harness or its tool: name the action instead (docs/adr/0004-story-names-harness-actions-never-a-harness.md)"
    fail=1
  fi
done

node --test scripts/*.test.mjs >/dev/null 2>&1 || { echo "scripts tests fail: run node --test scripts/*.test.mjs"; fail=1; }
node scripts/sync-plugin-version.mjs --check >/dev/null || fail=1

exit "$fail"
