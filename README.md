# matt-story

Agent skills that work in Claude Code and Grok Build.

An unofficial companion to [Matt Pocock's skills](https://github.com/mattpocock/skills), not affiliated with or endorsed by Matt Pocock.

## Skills

### `/story`

A single command that runs [Matt Pocock's skills](https://github.com/mattpocock/skills) (the `mattpocock-skills` plugin) as a loop, so you never type `/grill-with-docs`, `/to-spec`, `/implement` and the rest yourself.

- **It picks the next step for you.** It uses Matt's `ask-matt` router to decide what comes next, offers that step on a question card with one or two alternatives, runs the one you pick, and asks again.
- **It keeps a story file.** Each piece of work is logged in `.scratch/stories/<slug>.md` (goal, artifacts, log, next step), so a story survives a context reset or a new session: `/story <slug>` resumes it.
- **Tickets build in subagents.** Each `implement` ticket runs in its own worktree with a fresh context. Tickets that don't depend on each other run in parallel.
- **It proves each merged build in the running app.** After a merge, its `verify` step starts the app, checks each acceptance criterion the way a user would (browser, `curl`, CLI), and saves screenshots and a report under `.scratch/stories/<slug>/verify/`.
- **It tells you when to clear or compact.** At a phase boundary it follows `ask-matt`'s guidance and suggests `/clear` or `/compact` when that beats continuing, with the exact commands to type.
- **You stay in control.** On any card you can pick *Stop here* to pause, or *Close story* to finish, with or without a retro.

## Requirements

- Claude Code or Grok Build
- The `mattpocock-skills` plugin, tested with `v1.3.2`
- Optional, for the verify step on web apps: [`playwright-cli`](https://github.com/microsoft/playwright-cli) and a Chromium-based browser
- **Windows: WSL only.** Run Claude Code or Grok Build, and the story, inside WSL — native Windows is not supported. The routing commands (`find ~/.claude/plugins/cache …`) and the verify step (`python3`, `PLAYWRIGHT_MCP_EXECUTABLE_PATH`, serving local files over `http://127.0.0.1`) assume a POSIX shell and filesystem.

## Install

Clone the repo somewhere stable. Updating is then a `git pull`:

```bash
git clone https://github.com/stevenk1/matt-story.git ~/matt-story
```

### Claude Code

```bash
mkdir -p ~/.claude/skills
ln -s ~/matt-story/skills/story ~/.claude/skills/story
claude plugin marketplace add 'mattpocock/skills#v1.3.2'
claude plugin install mattpocock-skills@mattpocock
```

### Grok Build

```bash
grok plugin install mattpocock/skills@v1.3.2 --trust
```

Then add to `~/.grok/config.toml`:

```toml
[skills]
paths = ["~/matt-story/skills"]

[toolset.ask_user_question]
timeout_enabled = false   # story cards can wait longer than the 30-minute default
```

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

If a repo has its own `.agents/skills/story/SKILL.md`, `/story` reads it first and lets it own the parts it defines, for example: arguments it claims (such as an issue id), its own start-of-run checks, how steps run, the question format, branches and worktrees, verify, and PRs.

## Updating

```bash
git -C ~/matt-story pull
```

New sessions pick up the change.

## License

[MIT](LICENSE)
