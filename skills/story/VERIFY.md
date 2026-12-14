# Verify

`verify`, read before it runs (SKILL.md, "Run the step"). It is this skill's own step, not one of Matt's. It proves the merged change works in the running app, with evidence. Tests passing is not the proof. When the repo story skill (SKILL.md, "A repo story skill overrides what it defines") has its own `/verify`, run that instead.

Run it from the story branch tip in the main checkout, after the merge, so it checks what actually merged.

1. **What to prove.** List the checks: the acceptance criteria of every ticket merged since the last verify, or the spec lines (`S1.`…) for a build done here, or the bug's repro steps for a fix. Each check is one line whose pass or fail you can see. A criterion the running app can't show goes under *Not verified*, naming the test that covers it. Note the commit under test (the merge commit). Neighbours may commit on top while you verify: when `HEAD` moves, record both SHAs in REPORT.md, and check that the commit under test is still an ancestor of `HEAD` and that the new commits remove none of its lines.
2. **Start the app.** Find how it starts, in this order: the repo's dev-loop doc (from `AGENTS.md`), the harness's run skill if there is one, `package.json` scripts, `Makefile`, `docker compose`, then the README. Start your own instance in the background, from the commit under test, named for the story (container, compose project or process), on free ports, with its log going to a file. Do this even when an app already answers: one already on the default port is a neighbour's, or serves whatever ran last, so leave it running and leave it out of the checks. Wait until it's ready (a health URL answers, the port is open, or a ready line appears in the log), not for a fixed time. Record the commit or version it reports; a mismatch with `HEAD` is a failed check. When it won't start, every check is `BLOCKED`: show the log tail.
3. **Exercise each check against the running app**, the way a user would:
   - **Web UI**: drive a real browser. Use the harness's browser tools if it has them. Otherwise use `playwright-cli` (`brew install playwright-cli`), headless, from the evidence directory (step 5), in a session named for the story:
     ```bash
     cd <evidence dir>
     export PLAYWRIGHT_MCP_EXECUTABLE_PATH="$(command -v chromium chromium-browser google-chrome | head -1)"  # system browser; unset it to use one from `playwright-cli install-browser`
     playwright-cli -s=<slug> open <url>
     playwright-cli -s=<slug> snapshot                 # element refs for click/fill
     playwright-cli -s=<slug> click <ref>              # …act out the check…
     playwright-cli -s=<slug> screenshot --filename=<check-n>-<what>.png
     playwright-cli -s=<slug> close
     ```
     When `playwright-cli` isn't there, fall back to `npx playwright screenshot <url> <file>`. When no system browser is found, open with `--browser=chromium` (and `PLAYWRIGHT_MCP_EXECUTABLE_PATH` unset): Playwright's own Chromium may already be installed. When that fails too, ask on the card before installing one; then install it with `playwright-cli install-browser chromium` and open with `--browser=chromium`.
     `playwright-cli` refuses `file:` URLs. To check a local page (a static report, a built HTML file), serve its folder with `python3 -m http.server <port> --bind 127.0.0.1 --directory <dir>` in the background, open `http://127.0.0.1:<port>/<file>`, and stop the server in step 6.
   - **API**: call it with `curl -i` and save the request and response.
   - **CLI / TUI**: run the command and save its output. Screenshot a TUI when the host can (for example with `tmux capture-pane -p`).
   - **Be adversarial** on a UI: for each instruction the screen gives, do the opposite and record what happens. Repeat each action back to back inside any window the app holds state for (a cache, a countdown). Screenshot open states (menu, dialog, drawer), not just idle ones.
   - Take an *after* screenshot for every UI check, and a *before* screenshot when the change is visual and the comparison makes the proof clearer. Take before shots from a temporary worktree at the base the build started on (`git worktree add --detach <tmp dir> <base SHA>`), with the app started there the same way. A before shot you couldn't take is `NOT CAPTURED`, with the reason.
4. **Look at every screenshot yourself** (read the image) and confirm it shows the check passing. A screenshot of an error page, a spinner or the wrong screen is a failed check, not evidence.
5. **Save the evidence** under `.scratch/stories/<slug>/verify/<date>-<n>/`: the screenshots (`<check-n>-<what>.png`), the saved outputs, the app log, and `REPORT.md`, which has a table `check | how | evidence | pass/fail/BLOCKED`, the *Not verified* list, the start command, the commit SHA and the commit or version the app reported.
6. **Stop the app** and anything it started, its browser session included (`playwright-cli list` no longer shows `<slug>`), and remove the before-shot worktree. Neighbours' browsers stay as they are. Leave no processes or ports behind.
7. **Report on the card**: the pass count, each failed or `BLOCKED` check in one line, and the report path.
   - **A failed check:** make the next card's recommended step the fix, with the failing evidence linked. After an `implement-spec` build, the fix is `diagnosing-bugs` on the failing check, and the tickets keep the status `implement-spec` gave them. After a build this skill ran itself, set that ticket back to `ready-for-agent` and send the fix to the same build subagent if it's still there, otherwise `implement` again or run `diagnosing-bugs`. Verify again after the fix merges.
   - **`BLOCKED`:** leave the tickets' status as it is, and recommend fixing the start-up, then verify again.
   - While any check fails or is `BLOCKED`, don't offer `pr`, don't mark a draft PR ready, and don't push.
   - **Every check passes, and no ticket is left to build:** the step's last question is the PR question: open a PR as draft or ready for review, commit only, or not now. Log the pick (SKILL.md, "Record"), so `pr` isn't offered again. Push only on draft or ready, after the push check in [BUILD.md](BUILD.md) "Building here", then open the PR with its body written by Matt's `pr`, given REPORT.md and the screenshots as its evidence. When `implement-spec` already opened a draft PR, the question is instead: mark it ready for review, or leave it a draft. On ready, push, refresh its body with Matt's `pr` from the same evidence and mark it ready: never open a second PR.

The step is finished once the report is on the card and, when the PR question was asked, its pick is done.
