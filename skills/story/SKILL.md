---
name: story
description: Drive Matt Pocock's skill flow end-to-end for a piece of work (a "story"). Keeps asking what to do next. ask-matt picks the step, a question card asks, the step runs, then the same turn asks again.
disable-model-invocation: true
argument-hint: "[what you want to do | story name to resume]"
---

# Story

One entry point for Matt Pocock's skills (plugin `mattpocock-skills`). The user should never have to type `/grill-with-docs`, `/to-spec`, `/implement`, etc.

A story is a loop. Pick the next step with `ask-matt`, ask on a question card, run the step they pick, record it, and ask again in that same turn.

Arguments: `$ARGUMENTS`

Read Matt Pocock's skill files and follow them inline. Write only this skill and the story files under `.scratch/stories/`.

## The turn ends on a card

A turn is finished when a question card is on screen, or the user just picked **Stop here**, **Close story** or a context reset (section 5, "Context at a phase boundary").

- After a step finishes, that same turn asks what to do next. The user does not type "what's next" or `/story` again.
- Between steps, answer a normal message (a correction, a comment, "keep going"), then end the turn on the next-step card.
- While a step is unfinished — a grill round, a ticket, a review pick, including work handed to a subagent — that step keeps the card. Answer a normal message, then put that step's own next question back on the card. The what-next card waits until the step is finished.
- **Stop here** pauses the story: the asking ends, and `status` stays `active`. **Close story** finishes it: `status: done`, with or without a retro. A picked context reset pauses it until the user types `/story <slug>` in the fresh context.
- The user can close the story at any moment, mid-step included, by saying so ("close", "done", "close without retro", or typed into the card's Other). Treat it as picking Close story (section 5).

On every message, read `## Next` first and follow `Waiting`:

- `next-step` — answer a normal message, then ask what to do next (section 5).
- `in-step:<skill>` — answer, then put that step's own next question on the card. Leave the what-next card until the step is finished.
- `stopped` — answer if they asked something, and leave the card down. `status` stays `active`. A later `/story` is a new run: set `Waiting: next-step` and ask.
- `reset:<clear|compact>` — the user is about to reset the context. Repeat the commands to type (section 5) and leave the card down. When `/story <slug>` arrives (in the fresh or compacted context), set `Waiting: next-step` and ask.
- `closed` — the story is done (`status: done`). Answer if they asked something, and leave the card down. A later `/story <slug>` reopens it: set `status: active`, log the reopen, set `Waiting: next-step` and ask.

The card is the harness question tool: `AskUserQuestion` in Claude Code, `ask_user_question` in Grok Build. One card. The choices are its options. Call that tool. When a repo story skill (section 0) owns the question format, use its format.

## 0. A repo story skill wins

When the repo has its own `.agents/skills/story/SKILL.md`, read it first, at the start of every run. The repo story skill owns whatever parts of the flow it defines, and this skill fills in the rest: slug stories under `.scratch/stories/` and the ask-matt routing.

When the argument is one the repo story skill claims (an issue id, for example), follow the repo story skill instead of this one.

Parts it may define, for example:

- its own checks, run before anything else;
- how each step runs (in this session or in a subagent) and where a step's SKILL.md lives;
- the question format, the story branch and worktree, `/verify` and the PR question.

## 1. Locate the skills

In Claude Code, take the plugin root from the install record first. It names the version that is installed now:

```bash
jq -r '.plugins | to_entries[] | select(.key | startswith("mattpocock-skills@")) | .value[] | [.scope, (.projectPath // "-"), .installPath] | @tsv' ~/.claude/plugins/installed_plugins.json 2>/dev/null
```

Each line is one install: scope, project path, plugin root. When there are several, take the `project` or `local` install whose project path is this repo, otherwise the `user` install. When that prints nothing (no record, Grok Build, or an install without one), search the caches:

```bash
find ~/.claude/plugins/cache ~/.grok/installed-plugins -path '*/skills/engineering/ask-matt/SKILL.md' 2>/dev/null | sort -V
```

Each hit is `<plugin root>/skills/engineering/ask-matt/SKILL.md`. Claude Code caches under `~/.claude/plugins/cache/<marketplace>/mattpocock-skills/<version>/` (`mattpocock` or `claude-plugins-official`), Grok Build under `~/.grok/installed-plugins/<name>-<hash>/`. Prefer the root of the harness you run in, and the highest version when several are cached. A replaced version can stay cached for a while, so the search can find one that isn't installed any more; the install record can't. Then list `<plugin root>/skills/{engineering,productivity}/*/SKILL.md` and build a name→path map from the folder names (`.../engineering/to-spec/SKILL.md` → `to-spec`). Ignore `in-progress/` and `misc/`.

If nothing is found, tell the user how to install the plugin, then stop:

- Claude Code: `claude plugin marketplace add 'mattpocock/skills#<tag>'`, then `claude plugin install mattpocock-skills@mattpocock`.
- Grok Build: `grok plugin install mattpocock/skills@<tag> --trust`.

## 2. Load the router

Read `ask-matt/SKILL.md` in full at the start of a run, and again immediately before every next-step card. Read `ask-matt/PHASE-BOUNDARIES.md` at the start of a run, and again when the card is at a phase boundary. ask-matt is the single source of truth for which step comes next. Route from that file and from the story log.

ask-matt's rule applies: before you describe what a step does, or recommend skipping one, read that skill's SKILL.md.

## 3. Resume or start

Stories live in `.scratch/stories/<slug>.md` at the repo root (or the current directory, if it isn't a repo).

- If `$ARGUMENTS` names an existing story slug, resume that story. Read its `## Next` and follow `Waiting` (next-step, in-step, or stopped).
- Otherwise, list stories whose `status` isn't `done`. If any exist, ask on a card: resume one of them (show each story's goal and last step), or start a new story.
- New story: if `$ARGUMENTS` describes the work, use it as the goal. Otherwise ask **"What do you want to do?"** with options drawn from ask-matt's entry points:
  - Build a new idea / feature (main flow)
  - Something's broken (diagnosing-bugs)
  - Bugs / requests piling up (triage)
  - A huge, foggy effort (wayfinder)
  - plus "Other" (free text). Map codebase upkeep, research, a prototype, a questionnaire, etc. to the matching ask-matt section.

  Then create the story file:

  ```markdown
  ---
  goal: <one line>
  route: <main flow | on-ramp name | standalone skill>
  status: active
  waits-for: <other story slugs this one waits on, comma-separated; empty when none>
  ---

  ## Artifacts
  <!-- spec path/issue, ticket list, branch, prototype branch, handoff files -->

  ## Log
  <!-- - <date> <skill>: <one-line outcome> -->

  ## Next
  Waiting: next-step
  Recommended: <skill> — <one-line reason>
  ```

## 4. Precondition

For any engineering flow, check that `docs/agents/issue-tracker.md` exists. If it doesn't, recommend running `setup-matt-pocock-skills` first (as a step, through section 6), and say why in one line. If this isn't a git repo, mention that local-markdown issues are the natural choice, or that the user can `git init` first.

## 5. Ask what to do next

Do this in the same turn a step finishes, and whenever a message arrives while `## Next` says `Waiting: next-step`.

1. Re-read `ask-matt/SKILL.md` and the story file (route, log, artifacts, Next).
2. Check the neighbours: other sessions run stories in the same repo, and their decisions move this story's ground.
   - Read every other story whose `status` isn't `done`: its `waits-for` and its last Log lines. A cycle (it waits on this story while this one waits on it, directly or through others) goes on the card first, with an order that breaks it.
   - List the commits since this story's last Log line that touch `GLOSSARY.md` or `docs/adr/` and aren't this story's. Read each one, and name on the card every ticket of this story it affects.
   - When this story starts waiting on another, add that slug to `waits-for`; clear it when the wait ends.
3. Work out the next step from ask-matt. At a phase boundary, apply PHASE-BOUNDARIES.md before choosing:
   - Keep grill → spec → tickets in one unbroken context.
   - Give each `implement` ticket a fresh context by running it in a subagent (section 6, "Tickets run in subagents"). The story stays in this session, so the loop keeps going without `/clear`.
   - Parallel is the default whenever it's possible. When two or more tickets are ready (no blocking edge between them, and their tickets change different files), the `implement` option is the whole ready set, run together, and the card names its tickets. Don't offer one ticket at a time as an alternative: run a ready ticket on its own only when it's the only one ready, or when it shares files with every other ready ticket (say which files on the card). Offer "here, in this context" only for a single ready ticket that is the first or a small one.
   - Building here edits the main checkout, where other sessions' stories merge. When another active story's `## Next` says `in-step:implement`, a worktree is needed: the build runs in subagents' worktrees, with no "here" option, and the card says which story is building. Sessions without a story commit here too: a commit since this story's last Log line that isn't this story's makes the checkout shared in the same way.
   - **A merged build is verified next.** Once a build has merged (a ready set of `implement` tickets, `implement-spec`, a `diagnosing-bugs` fix, or a build done here) and nothing from it has been verified yet, the recommended step is `verify` (section 6, "Verify"), ahead of what ask-matt would pick. Nothing else of the route (more tickets, `pr`, `retro`) is recommended while a merged build is unverified. When the user wants to skip it, the card says what stays unproven.
4. Rewrite `## Next` to `Waiting: next-step` (section 7), then put up the card:
   - **First option:** the recommended step, labelled `<skill> (Recommended)`, with a one-line reason tied to this story.
   - **1–2 alternatives** that ask-matt says are valid here. For example: the prototype detour (`handoff` → `prototype` → `handoff`) when a question needs a runnable answer; `implement` per ticket vs `implement-spec`; `grill-me` instead of `grill-with-docs` when there's no working directory.
   - **A context reset**, when the phase-boundary tree says so (below).
   - **Close story**, once the route has nothing left but optional steps (`pr`, `retro`), or after retro. Its description says what closing skips (for example "skips retro"), and names any merged build that is still unverified.
   - **Stop here** last.

   The card holds at most 4 options. When there are more, drop the alternatives first, then the context reset. Stop here always stays. When Close story doesn't fit, or the route isn't at its end yet, add "or answer `close` to finish the story" to Stop here's description.

### Context at a phase boundary

When the step that just finished closed a phase, work through PHASE-BOUNDARIES.md's tree for this session, top to bottom (first yes wins). Never do this mid-phase: while a step is `in-step`, there is no context decision.

- **Continue** (the next phase needs this one as a primary source, or there's room left, about 150k tokens) → nothing extra on the card.
- **Subagent** → that's already how tickets run (section 6). Nothing extra.
- **`/handoff`** → offer `handoff` as a step, only for the cases the tree lists (new harness, new directory, a colleague, a mid-phase side task).
- **`/clear`** (nothing in this session matters to what's next) or **`/compact`** (relevant context, same harness and directory, you stay in the loop) → put it on the card. Make it the first option, labelled `Clear context (Recommended)` or `Compact context (Recommended)`, when it beats the next step, or an alternative when continuing is also reasonable. In one line, say which tree question it answered. For `/compact`, include the instruction it should get, worded for the next phase (`/compact we're going to QA the checkout flow`).

The agent can't clear or compact; only the user can, by typing the command. Ask-matt's own pacing rules still hold: grill → spec → tickets stay in one context, and `/retro` runs in the session it looks back on. So when a clear would end the route and `retro` hasn't run, put `retro` on the card ahead of the clear. It is an option, not a gate: Clear context and Close story stay on the same card, and the user may skip retro. Skipping it costs only the environment fixes it would have suggested.

When the card comes back, rewrite `## Next` before doing anything else:

- **Stop here** → `Waiting: stopped`. End the turn with no card.
- **Close story** → when a step is unfinished, stop it the way Stop here mid-build does (tickets in `in-progress` go back to `ready-for-agent`, and a running build subagent is stopped). Then set the front matter's `status: done` and log `<date> close: <one line, e.g. "route done, retro skipped">`. Set `Waiting: closed`, leaving `Recommended:` as the step you would have offered. End the turn with no card, on one line: the story is closed, and `/story <slug>` reopens it.
- **A step** → `Waiting: in-step:<skill>`. Then run it (section 6).
- **Clear or Compact context** → first make the story file complete enough to resume from cold. Log the boundary, make sure Artifacts hold every path, branch and decision the next phase needs (spec lines included), and set `Waiting: reset:<clear|compact>` with `Recommended:` set to the step that comes after the reset. Then end the turn, with no card, on the exact commands to type:
  - clear: `/clear` (in Grok Build, `/new` works too), then `/story <slug>`;
  - compact: `/compact <instruction>`, then `/story <slug>`.

After retro, the route is done. The card recommends Close story, and offers a new story, any other open story, and Stop here.

This step is done when `## Next` says `next-step` and the question tool has been called, or when it says `stopped` or `closed` and no card followed.

## 6. Run the step

- **User-invoked skill** (frontmatter has `disable-model-invocation: true`, e.g. `grill-with-docs`, `to-spec`, `to-tickets`, `implement`, `implement-spec`, `triage`, `wayfinder`, `retro`, `handoff`, `grill-me`, `setup-matt-pocock-skills`, `improve-codebase-architecture`, `to-questionnaire`, `teach`): you can't call these through the Skill tool. Read the SKILL.md, plus any files it points to, and follow it inline as if the user had typed the command. Pass the story's goal and relevant artifacts as its arguments.
- **Model-invoked skill** (e.g. `grilling`, `domain-modeling`, `tdd`, `code-review`, `prototype`, `diagnosing-bugs`, `research`, `codebase-design`, `pr`, `wizard`): call the Skill tool with the **namespaced** name `mattpocock-skills:<name>`.
- When an inlined skill says "call the Skill tool with `X`", use `mattpocock-skills:X`. Bare names can hit a different skill (there's a built-in `code-review`; Grok Build also ships its own `code-review` and `implement`).
- "The Skill tool" means the harness's skill-loading tool: `Skill` in Claude Code, the skill tool in Grok Build. Always pass the namespaced name.

Let the step run to completion on its own terms. Keep its interviews intact.

A step's own questions go on the same card: grilling rounds, seam checks, the ticket quiz, review picks. Put a whole grilling round in one call (up to 4 questions, recommended answer first), then the next round. The step is already `Waiting: in-step:<skill>` from the pick. Keep it there until the step is finished, including while a subagent runs and before the step's first question.

When the step's own completion criterion is met, record (section 7), then ask what to do next (section 5) before the reply ends.

### Building here

A build in this session shares the checkout with every other session in the repo. When it starts, note `HEAD` in Artifacts. Before it commits, compare: when `HEAD` has moved, or `git status` shows changes in files the build didn't touch, another session is working here. Leave the commit for the card: say what moved, and offer moving the rest of the build to a subagent worktree.

### Tickets run in subagents

Harness terms below: "spawn a subagent" is the `Agent` tool in Claude Code and `spawn_subagent` in Grok Build (agent `general-purpose`, `isolation: worktree`). "SendMessage to the same subagent" is `SendMessage` in Claude Code; in Grok Build, send a message to that subagent's id while it runs, or spawn with `resume_from: <its id>` once it has completed.

**A ticket's status follows its build.** Before a ticket's build starts, in a subagent or here, set the `Status:` line of its file in the main checkout to `in-progress` (an `in-progress` label on GitHub), so the developer sees which tickets an agent is on. At merge it becomes what the tracker says (`done`, or `ready-for-human` when the next step is the developer's). When a build stops unfinished (Stop here mid-build, the ticket dropped, the subagent cancelled), set it back to `ready-for-agent`.

For `implement` (and `diagnosing-bugs`), spawn a fresh `general-purpose` subagent per ticket. Write its brief as context pointers rather than copied content: the ticket file, the spec sections, `GLOSSARY.md`, the ADRs, the repo's dev-loop doc if `AGENTS.md` points to one, and the last commit SHA. Add the decisions already made and the scope boundaries. Commit every file the brief points to first: a worktree holds only committed files. Tell it to run every command from its worktree root, with paths relative to it: the worktree guard refuses a `cd` elsewhere and a `git -C`. Tell it to work in parallel wherever it can: independent reads, searches and single test suites go in one message, and parts of its ticket that change different files and don't wait on each other go to forks (`isolation: "worktree"`), started in one message. It merges each fork's work into its own worktree and removes that fork's worktree before it reports. The subagent:

1. builds with `mattpocock-skills:tdd` at the agreed seams;
2. runs `mattpocock-skills:code-review` and reports the findings, uncommitted;
3. after the developer picks findings (log them first, section 7), gets them through SendMessage to the same subagent. It applies them, rebases onto the story branch's tip, takes the ticket's screenshots and videos (once, after that last rebase), and commits with explicit paths.

Look into a subagent's worktree from the story session with `git -C <worktree>` and absolute paths: the session stays in the main checkout, where merges happen. Re-run the test suites yourself before you report a ticket done. A ready set starts in one message, one subagent per ticket, each with `isolation: "worktree"`. Their review picks go on the card in the order they report: one question per ticket, so tickets that reported while the card was down share one card (up to 4). When a merge unblocks tickets while others of the set still run, start the newly ready ones right away, in one message, without a what-next card: they join the set, under the same rules. The what-next card goes up once every ticket of the set is merged and nothing more is ready. Each brief names the files the other tickets of the set own, for it to stay out of. The first ticket to commit merges first. Each later one gets "rebase onto the story branch's new tip, resolving conflicts" as the second half of its picks, sent once the earlier merge lands, and a review pick that lands in another ticket's files goes to the ticket that rebases. Have each one check that its worktree is based on the story branch's tip, and reset onto it if not. Merge them back one at a time, run every suite after the merge, then remove the worktrees. When the repo's dev-loop doc names a merge script, merge with it: it does all of this, and stops safely when another session moved the story branch. The harness locks an agent's worktree, so once `git status` there is clean, remove it with `git worktree remove -f -f`. `git branch -d` checks against the main tree's HEAD, so check each branch with `git merge-base --is-ancestor <branch> <story branch>`, then delete it with `-D`.

### Verify

`verify` is this skill's own step, not one of Matt's. It proves the merged change works in the running app, with evidence. Tests passing is not the proof. When the repo story skill (section 0) has its own `/verify`, run that instead.

Run it from the story branch tip in the main checkout, after the merge, so it checks what actually merged.

1. **What to prove.** List the checks: the acceptance criteria of every ticket merged since the last verify, or the spec lines (`S1.`…) for a build done here, or the bug's repro steps for a fix. Each check is one line whose pass or fail you can see.
2. **Start the app.** Find how it starts, in this order: the repo's dev-loop doc (from `AGENTS.md`), the harness's run skill if there is one (`run` in Claude Code), `package.json` scripts, `Makefile`, `docker compose`, then the README. Start it in the background with its log going to a file. Wait until it's ready (a health URL answers, the port is open, or a ready line appears in the log), not for a fixed time. When it won't start, that is the first failed check: show the log tail. Don't work around it.
3. **Exercise each check against the running app**, the way a user would:
   - **Web UI**: drive a real browser. Use the harness's browser tools if it has them. Otherwise use `playwright-cli` (`brew install playwright-cli`), headless, from the evidence directory (step 5), in a named session:
     ```bash
     cd <evidence dir>
     export PLAYWRIGHT_MCP_EXECUTABLE_PATH="$(command -v chromium chromium-browser google-chrome | head -1)"  # system browser; unset it to use one from `playwright-cli install-browser`
     playwright-cli -s=verify open <url>
     playwright-cli -s=verify snapshot                 # element refs for click/fill
     playwright-cli -s=verify click <ref>              # …act out the check…
     playwright-cli -s=verify screenshot --filename=<check-n>-<what>.png
     playwright-cli -s=verify close
     ```
     When `playwright-cli` isn't there, fall back to `npx playwright screenshot <url> <file>`. When no system browser is found, open with `--browser=chromium` (and `PLAYWRIGHT_MCP_EXECUTABLE_PATH` unset): Playwright's own Chromium may already be installed. When that fails too, ask on the card before installing one; then install it with `playwright-cli install-browser chromium` and open with `--browser=chromium`.
     `playwright-cli` refuses `file:` URLs. To check a local page (a static report, a built HTML file), serve its folder with `python3 -m http.server <port> --bind 127.0.0.1 --directory <dir>` in the background, open `http://127.0.0.1:<port>/<file>`, and stop the server in step 6.
   - **API**: call it with `curl -i` and save the request and response.
   - **CLI / TUI**: run the command and save its output. Screenshot a TUI when the host can (for example with `tmux capture-pane -p`).
   - Take an *after* screenshot for every UI check, and a *before* screenshot, from the base the build started on, when the change is visual and the comparison makes the proof clearer.
4. **Look at every screenshot yourself** (read the image) and confirm it shows the check passing. A screenshot of an error page, a spinner or the wrong screen is a failed check, not evidence.
5. **Save the evidence** under `.scratch/stories/<slug>/verify/<date>-<n>/`: the screenshots (`<check-n>-<what>.png`), the saved outputs, the app log, and `REPORT.md`, which has a table `check | how | evidence | pass/fail` plus the start command and commit SHA.
6. **Stop the app** and anything it started, browser sessions included (`playwright-cli list` shows "no browsers"). Leave no processes or ports behind.
7. **Report on the card**: the pass count, each failure in one line, and the report path. When every check passes, the step is finished. When a check fails, set that ticket back to `ready-for-agent` with the failing evidence linked, and make the next card's recommended step the fix: send it to the same build subagent if it's still there, otherwise `implement` the ticket again or run `diagnosing-bugs`. Verify again after the fix merges.

## 7. Record

Append one line to the story's Log (date, skill, outcome), and update Artifacts with anything the step produced: spec issue/path, ticket IDs/paths with their blockers, branch names, commits, verify report paths. A verify Log line names its pass count, for example `verify: 5/5 pass, .scratch/stories/<slug>/verify/2026-11-22-1/REPORT.md`. Keep the file short. It's a resume pointer, not a transcript.

Rewrite `## Next` at five moments: when the what-next card goes up (`Waiting: next-step`), the moment they pick a step (`Waiting: in-step:<skill>`, before the step runs), the moment they pick Stop here (`Waiting: stopped`, before the turn ends), the moment they close the story (`Waiting: closed`, with `status: done`, before the turn ends), and the moment they pick a context reset (`Waiting: reset:<clear|compact>`, before the turn ends).

```markdown
## Next
Waiting: next-step | in-step:<skill> | stopped | closed | reset:<clear|compact>
Recommended: <skill> — <one-line reason>
```

`Waiting: stopped` is only for Stop here. Leave the recommended line as the step you would have offered. A later message follows `Waiting` before it asks.

When a step asks the developer to pick what to apply (`/retro` candidates, review findings), log the picks and their branch as soon as they answer, before applying any. An interrupted apply then leaves a log that says what is half-done.

When a grill ends confirmed and the route skips `to-spec` (implement here), write its decisions into Artifacts as **spec lines** before the what-next card: `S1. <decision>`, one numbered line each, worded so done vs not-done is checkable. They are that build's spec. `implement` ticks them off, and the code-review Spec reviewer gets them verbatim and is told to quote them.

## 8. Loop

When a step finishes, go to section 5 in the same turn. The story stays `status: active` after Stop here and after retro. Only Close story sets `status: done`.

## Rules

- End the turn on a question card, on Stop here, on Close story, or on a picked context reset with its commands to type.
- Retro is optional. Never hold back Close story or a context reset until retro has run.
- At a phase boundary, recommend `/clear` or `/compact` when ask-matt's phase-boundary tree lands there. Never in the middle of a phase.
- When you recommend skipping a step ask-matt treats as part of the route, say so and why, on the card.
- Offer only steps and orderings ask-matt describes, plus this skill's own `verify` after a merged build.
- A merged build is not done until `verify` has proven it in the running app, or the user chose to skip it on the card.
- Write only this skill and the story files (verify evidence goes under `.scratch/stories/<slug>/verify/`). Matt Pocock's skill files stay as they are.
