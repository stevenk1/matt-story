# matt-story

Agent skills that drive Matt Pocock's skills as a loop. This glossary covers what a story runs in, how a story runs, and how matt-story itself is versioned and shipped.

## Harnesses

**Harness**:
The agent app a skill runs in, such as Claude Code, Grok Build or OpenCode. Each one names its own tools for the same actions.
_Avoid_: Host, platform, client

**Harness action**:
Something `/story` does through whatever tool the harness has for it: putting up a card, loading a skill, spawning a subagent, messaging a subagent.
_Avoid_: Capability, tool (when you mean the action)

**Card**:
A question `/story` puts to the user, with options to pick, the recommended one first.
_Avoid_: Prompt, dialog, question tool (that is one way to show a card)

## Releasing

**Release**:
A numbered version of matt-story (`vX.Y.Z`), with a git tag, a GitHub release and a `CHANGELOG.md` entry. Users always get a release, never unreleased work on main.
_Avoid_: Build, drop, version (when you mean the shipped thing)

**Changeset**:
A short note, committed with a change, that says what changed for users and whether it is a major, minor or patch bump.
_Avoid_: Release note, changelog entry (that is what a changeset becomes)

**Version PR**:
The pull request that collects every pending changeset into a version bump and its `CHANGELOG.md` entry. Merging it cuts the release.
_Avoid_: Release PR, bump PR

**Plugin**:
matt-story packaged so a harness installs it by name and version, instead of from a cloned folder.
_Avoid_: Package, extension

**Following install**:
An install of matt-story that tracks the latest release, majors included. The default install.
_Avoid_: Latest install, release channel, auto-update install

**Pinned install**:
An install of matt-story held at one release tag, until the user re-adds it at another.
_Avoid_: Fixed install, locked install

## Stories

**Repo story skill**:
A repo's own `.agents/skills/story/SKILL.md`, which `/story` reads first and which overrides the parts of the flow it defines.
_Avoid_: Local story, project story, override skill

**Story guarantee**:
A behaviour `/story` keeps in every repo, unless a repo story skill explicitly replaces that one guarantee.
_Avoid_: Default, invariant, core behaviour

**Ready set**:
The ready tickets of a story that build at the same time: the largest group of them that share no files. A ready ticket left out joins once the ticket it shares files with has merged.
_Avoid_: Batch, wave, frontier (that is every ready ticket, shared files or not)

**Ticket worktree**:
The worktree one ticket builds in, on its own branch, cut from the story branch. The harness makes it where it can; otherwise `/story` makes it.
_Avoid_: Agent worktree, sandbox
