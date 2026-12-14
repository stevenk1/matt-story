# `/story` names harness actions, never a harness

`skills/story/SKILL.md` describes each **harness action** by what it does: put up a card, load a skill, spawn a subagent, message it. It never names a harness or one harness's tool. The model already sees its own harness's tools, with their schemas, so it works out which tool does the action. Where its harness has none, a fallback applies: a card becomes a plain-text question with the same options, recommended first, and the turn ends on it; with no subagent, a ticket runs in this session; with no worktree for a subagent, `/story` makes each ticket worktree with git, so the ready set still runs in parallel. This makes `/story` run in any harness that loads skills, including harnesses nobody has listed. The README, not the skill, names harnesses: their install steps, and which ones are tested. `scripts/check.sh` fails when the skill names one.

**Amended, 2026-12-14:** by [ADR 0005](0005-a-spec-with-tickets-builds-only-with-implement-spec.md) there is no ready set any more. The subagent fallbacks now serve `implement-spec`'s implementers: with no worktree for a subagent, `/story` makes each ticket worktree with git, so `implement-spec`'s frontier still runs in parallel.

**Amended, 2026-12-14:** the skill is now three files, `SKILL.md`, `BUILD.md` and `VERIFY.md`. The rule covers all of them, and `scripts/check.sh` checks `skills/story/*.md`.

## Considered Options

- **A per-harness table** (closed PR #6: a column for each harness, one row per action, with the harness identified by its tools): exact, but every new harness needs a column and a test, and a harness without a column has no guidance at all.
- **Generic wording plus a list of known differences** (the typed commands, the skill-name prefix, tested traps such as a question tool that answers "No user is available" in a subagent): rejected so that no harness name creeps back into the skill. The generic fallbacks cover those traps without naming the harness they come from.

## Consequences

- A model that writes a card as text when a question tool exists breaks the card. The skill tells it to call the tool when there is one, rather than relying on a tool name.
- The commands the user types are given in their common form (`/story <slug>`, `/clear`), worded so that a harness may differ.
