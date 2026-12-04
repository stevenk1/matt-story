# Ship matt-story as its own plugin, with no plugin dependency on mattpocock-skills

matt-story ships as a Claude Code plugin with its own marketplace in this repo (`.claude-plugin/`, source `./`), so users install a pinned release (`#vX.Y.Z`) instead of symlinking a clone of main. Grok Build installs the same repo by tag. (The default install now follows releases through a `latest` branch, in both harnesses: see [ADR 0003](0003-following-install-tracks-a-latest-branch.md).) The manifest declares no `dependencies` entry on `mattpocock-skills`: a cross-marketplace dependency would tie users to the `mattpocock` marketplace, so anyone who installed Matt's plugin from `claude-plugins-official` would end up with a second copy, and Grok Build ignores plugin dependencies anyway. Users install mattpocock-skills themselves, as the README says, and `/story` tells them how when it can't find it.

**Amended, 2026-12-04:** OpenCode cannot install this repo as a plugin (a plugin there is an npm package with a server or TUI entrypoint), so in OpenCode the user install is a clone of the `latest` branch, which only ever points at a release ([ADR 0003](0003-following-install-tracks-a-latest-branch.md)). The reason for this decision still holds there: users get a release, never unreleased work. In Claude Code and Grok Build the clone stays the developing setup only.

## Considered Options

- **Declare the dependency** (`dependencies` plus `allowCrossMarketplaceDependenciesOn: ["mattpocock"]`): a one-command install on Claude Code, rejected for the duplicate-install risk above.
- **Keep clone + symlink as the user install**: no version to pin, so a release would mean nothing to users. It stays only as the setup for developing matt-story.
