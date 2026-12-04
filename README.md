# matt-story

Agent skills that work in three harnesses: Claude Code, Grok Build and OpenCode.

An unofficial companion to [Matt Pocock's skills](https://github.com/mattpocock/skills), not affiliated with or endorsed by Matt Pocock.

## Skills

### `/story`

A single command that runs [Matt Pocock's skills](https://github.com/mattpocock/skills) (the `mattpocock-skills` plugin) as a loop, so you never type `/grill-with-docs`, `/to-spec`, `/implement` and the rest yourself.

- **It picks the next step for you.** It uses Matt's `ask-matt` router to decide what comes next, offers that step on a question card with one or two alternatives, runs the one you pick, and asks again.
- **It keeps a story file.** Each piece of work is logged in `.scratch/stories/<slug>.md` (goal, artifacts, log, next step), so a story survives a context reset or a new session: `/story <slug>` resumes it.
- **Tickets build in subagents.** Each `implement` ticket runs in its own worktree with a fresh context, in Claude Code and Grok Build. Tickets that don't depend on each other run in parallel. OpenCode can't give a subagent a worktree, so there each ticket builds in a subagent in the story's checkout, one at a time.
- **It proves each merged build in the running app.** After a merge, its `verify` step starts the app, checks each acceptance criterion the way a user would (browser, `curl`, CLI), and saves screenshots and a report under `.scratch/stories/<slug>/verify/`.
- **It tells you when to clear or compact.** At a phase boundary it follows `ask-matt`'s guidance and suggests `/clear` or `/compact` when that beats continuing, with the exact commands to type.
- **You stay in control.** On any card you can pick *Stop here* to pause, or *Close story* to finish, with or without a retro.

## Requirements

- Claude Code, Grok Build or OpenCode 2
- The `mattpocock-skills` plugin, tested with `v1.3.2`; OpenCode was tested with 2.4.4
- Optional, for the verify step on web apps: [`playwright-cli`](https://github.com/microsoft/playwright-cli) and a Chromium-based browser
- **Windows: WSL only.** Run Claude Code or Grok Build, and the story, inside WSL — native Windows is not supported. The routing commands (`find ~/.claude/plugins/cache …`) and the verify step (`python3`, `PLAYWRIGHT_MCP_EXECUTABLE_PATH`, serving local files over `http://127.0.0.1`) assume a POSIX shell and filesystem. OpenCode on Windows is untested.

## Install

matt-story installs as a plugin that follows the [releases](https://github.com/stevenk1/matt-story/releases): it tracks the `latest` branch, which moves only when a release is cut, so you never get unreleased work. Every release reaches you, majors included; [CHANGELOG.md](CHANGELOG.md) says what changed. Install Matt's plugin first: `/story` drives it. OpenCode has no plugin marketplace, so there `/story` is a clone of the same `latest` branch.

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

### OpenCode

OpenCode has no plugin marketplace, so `/story` is a clone that follows the same releases. Clone the `latest` branch:

```bash
git clone --branch latest https://github.com/stevenk1/matt-story.git ~/matt-story
```

Then tell OpenCode where the skill is. Add the clone's `skills` folder to the `skills` array in `~/.config/opencode/opencode.jsonc` (create the file if it doesn't exist):

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "skills": ["~/matt-story/skills"]
}
```

To update, run `git -C ~/matt-story pull`.

Matt's skills go in the same array or come from his own installer. Pick one route per project:

- **OpenCode only:** run `npx skills@latest add mattpocock/skills -a opencode` in your project (add `-g` for every project). It copies Matt's skills into `.agents/skills/` as plain files, which you update by hand with `npx skills@latest update`. When the installer asks which skills to take, take them all, `setup-matt-pocock-skills` included.
- **You also have Claude Code with Matt's plugin:** point the same array at its plugin cache, so there is one copy of Matt's skills and it stays at the version `/story` was tested with:

  ```jsonc
  "skills": [
    "~/matt-story/skills",
    "~/.claude/plugins/cache/mattpocock/mattpocock-skills/1.3.2/skills/engineering",
    "~/.claude/plugins/cache/mattpocock/mattpocock-skills/1.3.2/skills/productivity"
  ]
  ```

  Bump the version in those paths when the plugin updates. The cache sits under `mattpocock` or `claude-plugins-official`, depending on which marketplace you added Matt's plugin from.

Start a story by typing `@story` in the prompt and picking it from the `@` list (`@story add CSV export to the reports page`). In OpenCode, `/` lists commands and `@` lists skills, so `/story` only works if you have also defined a command with that name.

OpenCode support was tested in OpenCode 2.4.4 on macOS: the skill loads, the cards, the story loop and the `verify` step work, and `/story` finds Matt's skills from both routes above. Not run in OpenCode yet: a ticket build in a subagent, and Windows.

Type `/story` to start (`@story` in OpenCode, see above). If another skill already uses that name, type `/matt-story:story`. Then answer the cards.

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

On first use in a repo, `/story` suggests running Matt's `setup-matt-pocock-skills` step, which sets up the issue tracker and docs the other skills expect.

### Repo overrides

If a repo has its own `.agents/skills/story/SKILL.md`, `/story` reads it first and lets it own the parts it defines, for example: arguments it claims (such as an issue id), its own start-of-run checks, how steps run, the question format, branches and worktrees, verify, and PRs. Everything else, including the [story guarantees](docs/adr/0002-repo-story-skill-overrides-only-what-it-defines.md), still runs the `/story` way. `/story` reads that file inline, so its frontmatter isn't applied: put the permissions it needs in your harness settings.

### Tips

- **Point your agent back to `/story`.** Add a line like this to the repo's `AGENTS.md` (or `CLAUDE.md`), so a session that drifts mid-step picks the loop up again:

  ```markdown
  Stories run through `/story`. When a step finishes, and before a step's first question, re-read the story skill (<path>): it asks what's next and says when a `/clear` or `/compact` is due.
  ```

  The agent can't invoke `/story` itself (it is user-invoked), so `<path>` is the skill's `SKILL.md`: `~/.claude/plugins/cache/matt-story/matt-story/<version>/skills/story/SKILL.md` for the Claude Code plugin, `~/.grok/installed-plugins/matt-story-<hash>/skills/story/SKILL.md` for Grok Build, `~/matt-story/skills/story/SKILL.md` for a clone in OpenCode, or `~/.claude/skills/story/SKILL.md` for a linked clone.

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

A following install (`#latest`, `@latest`, or a clone on `latest` in OpenCode) updates as described under [Install](#install). Each release is listed on the [releases page](https://github.com/stevenk1/matt-story/releases), with its changes in [CHANGELOG.md](CHANGELOG.md).

### Pin a release

To stay on one release instead, add the marketplace at its tag, for example the current one:

```bash
claude plugin marketplace add 'stevenk1/matt-story#v1.2.0'
claude plugin install matt-story@matt-story
```

In Grok Build: `grok plugin install stevenk1/matt-story@v1.2.0 --trust`. In OpenCode: `git clone --branch v1.2.0 https://github.com/stevenk1/matt-story.git ~/matt-story`.

A pinned install stays on that release. To move it to another tag, re-add the marketplace at that tag:

```bash
claude plugin marketplace remove matt-story
claude plugin marketplace add 'stevenk1/matt-story#vX.Y.Z'
claude plugin install matt-story@matt-story
```

In Grok Build, run `grok plugin install stevenk1/matt-story@vX.Y.Z --trust` with the new tag. In OpenCode, check out the new tag in the clone: `git -C ~/matt-story checkout vX.Y.Z`.

New sessions pick up the change.

## Developing matt-story

To work on the skill itself, link a clone instead of installing the plugin. Don't keep both: with a linked copy and the plugin installed, a bare `/story` runs the linked copy.

```bash
git clone https://github.com/stevenk1/matt-story.git ~/matt-story
mkdir -p ~/.claude/skills
ln -s ~/matt-story/skills/story ~/.claude/skills/story
```

In Grok Build, add `paths = ["~/matt-story/skills"]` under `[skills]` in `~/.grok/config.toml` instead. In OpenCode, add `~/matt-story/skills` to the `skills` array as under [Install](#opencode). How changes get released is in [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
