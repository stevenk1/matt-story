# matt-story

Agent skills that drive Matt Pocock's skills as a loop. This glossary covers how matt-story itself is versioned and shipped.

## Releasing

**Release**:
A numbered version of matt-story (`vX.Y.Z`), with a git tag, a GitHub release and a `CHANGELOG.md` entry. Users install a release, not a branch.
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
