---
"matt-story": minor
---

OpenCode is a third harness beside Claude Code and Grok Build. In OpenCode, `/story` installs as a clone of the `latest` branch whose `skills` folder goes into the `skills` array of `opencode.jsonc`, a story starts with `@story`, and the README's OpenCode section says what has and has not been run there. `/story` now also finds Matt's skills where OpenCode keeps them (its skill folders and the `skills` array), names each harness's tools in one table, and builds tickets there one at a time, since an OpenCode subagent has no worktree of its own.
