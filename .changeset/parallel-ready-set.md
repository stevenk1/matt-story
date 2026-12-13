---
"matt-story": minor
---

`/story` builds the largest group of ready tickets that share no files in parallel, so tickets that only share a module no longer wait for each other. In a harness that gives subagents no worktree of their own, `/story` makes each ticket worktree with git instead of building tickets one at a time.
