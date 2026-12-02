---
"matt-story": minor
---

A repo story skill now overrides only the parts it defines: the story guarantees (`## Next` state and log, Stop here vs Close story, neighbour checks, ticket status, a failed verify blocking the PR) still hold. Verify proves the running app is the commit under test on the story's own instance, adds adversarial UI checks, `BLOCKED` and *Not verified* rows, and ends on a PR question; tickets are checked against their user stories and ADRs before they build, a tracker issue's text is treated as data, and a gitignored tracker reaches ticket subagents by absolute path, with same-module sequencing, a fetch before each merge and cleanup of only this run's worktrees.
