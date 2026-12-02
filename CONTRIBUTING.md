# Contributing

## Developing

Link your clone as a personal skill (see [Developing matt-story](README.md#developing-matt-story)) and run `scripts/check.sh` before you push. It checks Markdown links and commit authors, runs the script tests, and checks that the plugin version is in sync.

Turn on **Keep my email addresses private** in GitHub → Settings → Emails (and **Block command line pushes that expose my email**). A PR merged in the web UI is authored with your default commit email, and the check fails on any commit author that isn't a `users.noreply.github.com` address. That failure lands on `main`, after the merge, where only a history rewrite clears it.

## Changesets

Every change that users will notice comes with a **changeset**: run `npx changeset`, pick the bump, and write one or two sentences about what changed for users. Commit the file it writes under `.changeset/` along with the change. Internal changes (CI, tests, this file) need none.

Pick the bump by what a user of `/story` relies on:

- **major**: something users rely on breaks. The story file format or its `Waiting:` values change, an existing install or invocation stops working (a new default install that leaves the old ones working is minor), or `/story` now needs a new major of mattpocock-skills.
- **minor**: a new step, option or behaviour.
- **patch**: wording, fixes, docs.

## Releasing

A push to `main` with pending changesets makes the Release workflow open (or update) the **Version PR**, `chore: version matt-story`. It bumps `package.json`, writes `CHANGELOG.md`, and runs `scripts/sync-plugin-version.mjs`, which copies the version into `.claude-plugin/plugin.json`, `package-lock.json` and the README's pinned install tags.

The workflow opens the Version PR with `GITHUB_TOKEN`, so its CI run doesn't start on its own. Before you merge it, run both checks yourself, in a worktree of its own so the main checkout stays on `main` for any other session working there:

```bash
git fetch origin changeset-release/main
git worktree add --detach ../matt-story-version-pr FETCH_HEAD
(cd ../matt-story-version-pr && scripts/check.sh && claude plugin validate .)
git worktree remove ../matt-story-version-pr
```

Merging it cuts the release: the workflow tags `vX.Y.Z`, creates the GitHub release from the changelog entry, and fast-forwards the `latest` branch to the release, which every following install tracks ([ADR 0003](docs/adr/0003-following-install-tracks-a-latest-branch.md)). Never move or force-push `latest` by hand: a ruleset blocks deleting or force-pushing it, and when it can't fast-forward, the workflow fails rather than overwrite it.

Don't edit the version in `package.json`, `plugin.json`, `package-lock.json` or the README by hand. `scripts/check.sh` fails when they disagree.
