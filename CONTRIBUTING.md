# Contributing

## Developing

Link your clone as a personal skill (see [Developing matt-story](README.md#developing-matt-story)) and run `scripts/check.sh` before you push. It checks Markdown links and commit authors, runs the script tests, and checks that the plugin version is in sync.

## Changesets

Every change that users will notice comes with a **changeset**: run `npx changeset`, pick the bump, and write one or two sentences about what changed for users. Commit the file it writes under `.changeset/` along with the change. Internal changes (CI, tests, this file) need none.

Pick the bump by what a user of `/story` relies on:

- **major**: something users rely on breaks. The story file format or its `Waiting:` values change, the install or invocation path changes, or `/story` now needs a new major of mattpocock-skills.
- **minor**: a new step, option or behaviour.
- **patch**: wording, fixes, docs.

## Releasing

A push to `main` with pending changesets makes the Release workflow open (or update) the **Version PR**, `chore: version matt-story`. It bumps `package.json`, writes `CHANGELOG.md`, and runs `scripts/sync-plugin-version.mjs`, which copies the version into `.claude-plugin/plugin.json`, `package-lock.json` and the README's pinned install tags.

The workflow opens the Version PR with `GITHUB_TOKEN`, and GitHub starts no workflows for that, so CI never checks it. Before you merge it, check it out and run both checks yourself:

```bash
gh pr checkout <number>
scripts/check.sh
claude plugin validate .
```

Merging it cuts the release: the workflow tags `vX.Y.Z` and creates the GitHub release from the changelog entry.

Don't edit the version in `package.json`, `plugin.json`, `package-lock.json` or the README by hand. `scripts/check.sh` fails when they disagree.
