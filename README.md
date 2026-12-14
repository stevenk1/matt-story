# matt-story

Agent skills for any agent harness that loads skills (tested in two, see [Requirements](#requirements)).

An unofficial companion to [Matt Pocock's skills](https://github.com/mattpocock/skills), not affiliated with or endorsed by Matt Pocock.

## Skills

### `/story`

A single command that runs [Matt Pocock's skills](https://github.com/mattpocock/skills) (the `mattpocock-skills` plugin) as a loop, so you never type `/grill-with-docs`, `/to-spec`, `/implement` and the rest yourself.

- **It picks the next step for you.** It uses Matt's `ask-matt` router to decide what comes next, offers that step on a question card with one or two alternatives, runs the one you pick, and asks again.
- **It keeps a story file.** Each piece of work is logged in `.scratch/stories/<slug>.md` (goal, artifacts, log, next step), so a story survives a context reset or a new session: `/story <slug>` resumes it.
- **A spec with tickets builds with `implement-spec`.** In the implement phase, `/story` runs Matt's `implement-spec` as he wrote it, and offers no other way to build. Each ticket runs in its own worktree with a fresh context, tickets that don't depend on each other run in parallel, and everything lands on the story branch.
- **It proves each merged build in the running app.** After a merge, its `verify` step starts the app, checks each acceptance criterion the way a user would (browser, `curl`, CLI), and saves screenshots and a report under `.scratch/stories/<slug>/verify/`.
- **It tells you when to clear or compact.** At a phase boundary it follows `ask-matt`'s guidance and suggests `/clear` or `/compact` when that beats continuing, with the exact commands to type.
- **You stay in control.** On any card you can pick *Stop here* to pause, or *Close story* to finish, with or without a retro.

## Requirements

- A harness that loads skills: tested in Claude Code and Grok Build, untested in others
- The `mattpocock-skills` plugin, tested with `v1.3.2`
- Optional, for the verify step on web apps: [`playwright-cli`](https://github.com/microsoft/playwright-cli) and a Chromium-based browser
- **Windows: WSL only.** Run your harness, and the story, inside WSL — native Windows is not supported. The verify step (`python3`, `PLAYWRIGHT_MCP_EXECUTABLE_PATH`, serving local files over `http://127.0.0.1`) assumes a POSIX shell and filesystem.

## Install

matt-story installs as a plugin that follows the [releases](https://github.com/stevenk1/matt-story/releases): it tracks the `latest` branch, which moves only when a release is cut, so you never get unreleased work. Every release reaches you, majors included; [CHANGELOG.md](CHANGELOG.md) says what changed. Install Matt's plugin first: `/story` drives it.

### Claude Code

```bash
claude plugin marketplace add 'mattpocock/skills#v1.3.2'
claude plugin install mattpocock-skills@mattpocock
claude plugin marketplace add 'stevenk1/matt-story#latest'
claude plugin install matt-story@matt-story
```

Then turn on auto-update: `/plugin` → **Marketplaces** → **matt-story** → enable auto-update. Claude Code leaves it off for marketplaces outside Anthropic's own. With it on, a new release installs itself during a session, and `/reload-plugins` applies it. Without it, update with:

```bash
claude plugin marketplace update matt-story && claude plugin update matt-story@matt-story
```

### Grok Build

```bash
grok plugin install mattpocock/skills@v1.3.2 --trust
grok plugin install stevenk1/matt-story@latest --trust
```

Grok Build updates plugins at session start, unless `plugin_auto_update = false` is set. To update right away, run `grok plugin update matt-story`.

Also add to `~/.grok/config.toml`:

```toml
[toolset.ask_user_question]
timeout_enabled = false   # story cards can wait longer than the 30-minute default
```

Type `/story` to start. If another skill already uses that name, type `/matt-story:story`.

### Browser for the verify step

- **macOS:** `brew install playwright-cli`, plus Chrome or Chromium.
- **Linux (and Windows under WSL):** install `playwright-cli` and your distro's Chromium (for example `apt install chromium`). The verify step points `playwright-cli` at the system browser through `PLAYWRIGHT_MCP_EXECUTABLE_PATH`.
- **No browser at all:** the verify step asks before installing one with `playwright-cli install-browser chromium`.

## Usage

In a repo, start a new session and type:

```
/story add CSV export to the reports page
```

or just `/story` to pick from open stories or start a new one. Then answer the cards.

Stories and verify evidence are written under `.scratch/` in your repo. Add it to your `.gitignore`:

```bash
echo '.scratch/' >> .gitignore
```

To share story files with your team and keep verify evidence local, use these `.gitignore` lines instead:

```gitignore
.scratch/*
!.scratch/stories/
.scratch/stories/*/
```

On first use in a repo, before the story's first step, `/story` asks on a card whether to run Matt's `setup-matt-pocock-skills`, which sets up the issue tracker and docs the other skills expect. Pick **Not now** to carry on without it: that story won't ask again, and the next new story will, as long as `docs/agents/issue-tracker.md` is still missing.

### Repo overrides

If a repo has its own `.agents/skills/story/SKILL.md`, `/story` reads it first and lets it own the parts it defines, for example: arguments it claims (such as an issue id), its own start-of-run checks, how steps run, the question format, branches and worktrees, verify, and PRs. Everything else, including the [story guarantees](docs/adr/0002-repo-story-skill-overrides-only-what-it-defines.md), still runs the `/story` way. `/story` reads that file inline, so its frontmatter isn't applied: put the permissions it needs in your harness settings.

### Tips

- **Point your agent back to `/story`.** Add a line like this to the repo's `AGENTS.md` (or `CLAUDE.md`), so a session that drifts mid-step picks the loop up again:

  ```markdown
  Stories run through `/story`. When a step finishes, and before a step's first question, re-read the story skill (<path>): it asks what's next and says when a `/clear` or `/compact` is due.
  ```

  The agent can't invoke `/story` itself (it is user-invoked), so `<path>` is the skill's `SKILL.md`: `~/.claude/plugins/cache/matt-story/matt-story/<version>/skills/story/SKILL.md` for the Claude Code plugin, `~/.grok/installed-plugins/matt-story-<hash>/skills/story/SKILL.md` for Grok Build, or `~/.claude/skills/story/SKILL.md` for a linked clone.

- **Add git guardrails.** `/story` commits, merges and offers to push. To have Claude Code ask before every push, and refuse `git push --force` and a bare `git stash` (worktrees share one stash stack), add to `.claude/settings.json`:

  ```json
  {
    "permissions": {
      "ask": ["Bash(git push:*)"],
      "deny": ["Bash(git stash)", "Bash(git stash pop:*)", "Bash(git push --force:*)"]
    }
  }
  ```

  Matt's `git-guardrails-claude-code` skill blocks more with a hook, but it also blocks `git branch -D`, which `/story` needs to delete its merged ticket branches. With that hook, allow `git branch -D` or delete those branches yourself.

## Updating

A following install (`#latest`, `@latest`) updates as described under [Install](#install). Each release is listed on the [releases page](https://github.com/stevenk1/matt-story/releases), with its changes in [CHANGELOG.md](CHANGELOG.md).

### Pin a release

To stay on one release instead, add the marketplace at its tag, for example the current one:

```bash
claude plugin marketplace add 'stevenk1/matt-story#v1.4.0'
claude plugin install matt-story@matt-story
```

In Grok Build: `grok plugin install stevenk1/matt-story@v1.4.0 --trust`.

A pinned install stays on that release. To move it to another tag, re-add the marketplace at that tag:

```bash
claude plugin marketplace remove matt-story
claude plugin marketplace add 'stevenk1/matt-story#vX.Y.Z'
claude plugin install matt-story@matt-story
```

In Grok Build, run `grok plugin install stevenk1/matt-story@vX.Y.Z --trust` with the new tag.

New sessions pick up the change.

## Developing matt-story

To work on the skill itself, link a clone instead of installing the plugin. Don't keep both: with a linked copy and the plugin installed, a bare `/story` runs the linked copy.

```bash
git clone https://github.com/stevenk1/matt-story.git ~/matt-story
mkdir -p ~/.claude/skills
ln -s ~/matt-story/skills/story ~/.claude/skills/story
```

In Grok Build, add `paths = ["~/matt-story/skills"]` under `[skills]` in `~/.grok/config.toml` instead. How changes get released is in [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
