# A spec with tickets builds only with `implement-spec`, as Matt wrote it

Once a story has a spec with tickets, its build step is Matt's `implement-spec`, and the story offers no other. ask-matt allows two ways to work the tickets, `/implement` per ticket or `/implement-spec` for the whole spec, but `/story` keeps only the second. It runs `implement-spec` as written. It works the whole frontier and lets merges handle the overlaps, with no cap to tickets that share no files. One `code-review` runs over the integration branch, and every finding it raises is fixed, with no picks card. Tickets resolve the way the issue tracker closes work, with no `in-progress` bookkeeping around it. Its draft PR may open. The exception is marking that PR ready for review: that waits for `verify`'s PR question, because a failed verify still blocks the PR. A story whose route skips `to-spec` still builds "here" with `/implement`, and a `diagnosing-bugs` fix still builds in a ticket subagent with the story's own brief and merge.

## Considered Options

- **`implement` per ticket, ready set by ready set** (the build `/story` had up to this ADR, PR #9): each ticket ran in its own subagent with a per-ticket `code-review` and a picks card, and only file-disjoint ready tickets built at once. Rejected: it duplicated what `implement-spec` already does, and it kept the developer driving every ticket.
- **`implement-spec` wrapped in the story's mechanics**: the ready-set cap, review picks and ticket status. Rejected: the developer wants Matt's skill to work the way he wrote it.

## Consequences

- [ADR 0004](0004-story-names-harness-actions-never-a-harness.md)'s fallbacks now apply to `implement-spec`. With no subagent, its tickets build in this session one at a time, blockers first. With no worktree for a subagent, `/story` makes each implementer's worktree with git, so the frontier still runs in parallel.
- A story file shows `Waiting: in-step:implement-spec` while it builds. The shared-checkout check looks for that value.
