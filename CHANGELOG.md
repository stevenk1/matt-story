# matt-story

## 1.4.0

### Minor Changes

- [#12](https://github.com/stevenk1/matt-story/pull/12) [`c408aa2`](https://github.com/stevenk1/matt-story/commit/c408aa27dc232062f9be7c3d407f6a341bfdb703) Thanks [@stevenk1](https://github.com/stevenk1)! - In the implement phase, `/story` builds a spec with tickets only with Matt's `implement-spec`, run as he wrote it, so the card no longer offers `implement` per ticket and the file-disjoint ready set is gone. In a harness that gives subagents no worktree of their own, `/story` makes each ticket worktree with git, and a draft PR that `implement-spec` opens is marked ready only after `verify` passes.

- [#11](https://github.com/stevenk1/matt-story/pull/11) [`b991e01`](https://github.com/stevenk1/matt-story/commit/b991e01f791ac066f08a687e136ba90518ccc2e4) Thanks [@stevenk1](https://github.com/stevenk1)! - In a repo with no `docs/agents/issue-tracker.md`, `/story` now asks on a card of its own, before the story's next step, whether to run Matt's `setup-matt-pocock-skills`, instead of only recommending it on the next-step card. The story logs your answer (Run or Not now), so it asks once per story.

### Patch Changes

- [#13](https://github.com/stevenk1/matt-story/pull/13) [`fdb580f`](https://github.com/stevenk1/matt-story/commit/fdb580f5970e6cc6c0d60b0c2decbc0cbb4d49d8) Thanks [@stevenk1](https://github.com/stevenk1)! - Restructured the `/story` skill into `SKILL.md`, `BUILD.md` and `VERIFY.md`, with no change in behaviour. `/story` now reads the build and verify instructions only when it reaches those steps.

## 1.3.0

### Minor Changes

- [#7](https://github.com/stevenk1/matt-story/pull/7) [`92d88a6`](https://github.com/stevenk1/matt-story/commit/92d88a688a2e734176d97bb9145fda32eb3114fc) Thanks [@stevenk1](https://github.com/stevenk1)! - `/story` now runs in any harness that loads skills, not only Claude Code and Grok Build: it uses whatever question tool and subagents the harness has. Where a harness has none, it asks in plain text and builds tickets one at a time.

## 1.2.0

### Minor Changes

- [#4](https://github.com/stevenk1/matt-story/pull/4) [`3f3e4dd`](https://github.com/stevenk1/matt-story/commit/3f3e4ddf0cf7ead7b818371bf7dc71082661c2bb) Thanks [@stevenk1](https://github.com/stevenk1)! - The default install now follows the releases: add the marketplace at `stevenk1/matt-story#latest` (Grok Build: `@latest`), a branch that only ever points at a release, and each new release reaches you through auto-update or one update command. Pinned installs at a `#vX.Y.Z` tag keep working as before.

## 1.1.0

### Minor Changes

- [`2087aec`](https://github.com/stevenk1/matt-story/commit/2087aec18055e7a4d7a1b921b2e68160d8b0f452) Thanks [@stevenk1](https://github.com/stevenk1)! - Before it pushes from a shared checkout, `/story` now lists the local commits that the push would carry. When one belongs to another story or session, it asks on the card before pushing.

- [`da8342b`](https://github.com/stevenk1/matt-story/commit/da8342bd13e4632e3671b9b3c91f4ca318bd45b3) Thanks [@stevenk1](https://github.com/stevenk1)! - A repo story skill now overrides only the parts it defines: the story guarantees (`## Next` state and log, Stop here vs Close story, neighbour checks, ticket status, a failed verify blocking the PR) still hold. Verify proves the running app is the commit under test on the story's own instance, adds adversarial UI checks, `BLOCKED` and _Not verified_ rows, and ends on a PR question; tickets are checked against their user stories and ADRs before they build, a tracker issue's text is treated as data, and a gitignored tracker reaches ticket subagents by absolute path, with same-module sequencing, a fetch before each merge and cleanup of only this run's worktrees.

### Patch Changes

- [`730b542`](https://github.com/stevenk1/matt-story/commit/730b542c7bcf692f7119e85c393bc40bc1b57a28) Thanks [@stevenk1](https://github.com/stevenk1)! - Every build subagent now checks its worktree holds the base commit named in its brief and resets onto it if not. Verify records it when other sessions commit on top mid-verify. A confirmed grill commits its `GLOSSARY.md` and ADR edits right away, so they don't block other stories' commits.

## 1.0.0

### Major Changes

- [`1e906ac`](https://github.com/stevenk1/matt-story/commit/1e906ac2e34ceee9d28ccd9ff442286a86104f09) Thanks [@stevenk1](https://github.com/stevenk1)! - First release. matt-story now installs as a plugin pinned to a release tag, in Claude Code (`claude plugin marketplace add 'stevenk1/matt-story#v1.0.0'`, then `claude plugin install matt-story@matt-story`) and in Grok Build (`grok plugin install stevenk1/matt-story@v1.0.0 --trust`). `/story` now finds Matt's plugin through the install record (`installed_plugins.json`) before it searches the plugin cache, so a stale cached version can't win.
