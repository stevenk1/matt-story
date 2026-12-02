# The following install tracks a `latest` branch that moves only at a release

The README's default install is a **following install**: `claude plugin marketplace add 'stevenk1/matt-story#latest'`, where `latest` is a branch that the Release workflow fast-forwards to each new release tag, in the same job that tags it. Tags don't move, so following needs a branch. And because `latest` only ever points at a release commit, users still never get unreleased work from main. Claude Code updates a plugin only when its `version` changes, and that happens only at the Version PR, so every move of `latest` reaches users: automatically, with auto-update turned on, or otherwise with one update command. The workflow never force-pushes `latest`. Once the repo is public, a ruleset blocks deleting or force-pushing it too; while it's private on a free plan, GitHub doesn't enforce rulesets. Renaming `latest` would break every following install. A **pinned install** (`#vX.Y.Z`) stays documented, as in [ADR 0001](0001-ship-as-plugin-without-dependency.md).

**Exception, 2026-12-02:** `latest` was force-pushed once, while the repo was still private, from `e17c037` to `4e7764b`. That rewrite re-authored the v1.2.0 commits so that no personal email address stays in history. The trees didn't change. The rule above still holds.

## Considered Options

- **Marketplace ref on main**: users add the marketplace with no ref, and main's `marketplace.json` points the plugin at `github` source `ref: vX.Y.Z`, which the sync script bumps. Rejected: a marketplace pointing at its own repo isn't documented, and Grok Build doesn't read that file.
- **Track main**: the simplest option, but users would get unreleased work, which contradicts what a release means.
