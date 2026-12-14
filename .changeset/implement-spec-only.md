---
"matt-story": minor
---

In the implement phase, `/story` builds a spec with tickets only with Matt's `implement-spec`, run as he wrote it, so the card no longer offers `implement` per ticket and the file-disjoint ready set is gone. In a harness that gives subagents no worktree of their own, `/story` makes each ticket worktree with git, and a draft PR that `implement-spec` opens is marked ready only after `verify` passes.
