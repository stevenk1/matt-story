---
"matt-story": minor
---

`/story` runs more tickets in parallel. Only shared files keep ready tickets apart, so tickets in the same module run together. The ready set is the largest group of tickets that share no files, and a ticket left out joins once its overlap has merged. In a harness that gives subagents no worktree of their own, `/story` makes each ticket worktree with git instead of building tickets one at a time.
