# Builds

How a build runs: read before `implement-spec`, a `diagnosing-bugs` fix or a build here (SKILL.md, "Run the step").

## Building here

A build in this session shares the checkout with its neighbours. When it starts, note `HEAD` in Artifacts. Before it commits, compare: when `HEAD` has moved, or `git status` shows changes in files the build didn't touch, a neighbour is working here. Leave the commit for the card: say what moved, and offer moving the rest of the build to a subagent worktree.

A push carries every local commit ahead of the remote, neighbours' commits included. Before any push, list `git log --oneline origin/<branch>..HEAD`. When a commit there isn't this story's (it isn't in this story's Log or Artifacts), leave the push for the card: name each such commit and the story it belongs to, and offer pushing everything, or holding the push until that story pushes its own.

## Subagents and ticket worktrees

Spawning a subagent and messaging it again are harness actions: use your harness's tools. A ticket subagent is one that can write files, in a ticket worktree. To message it again, send to it while it runs, or resume it once it has reported, whichever your harness offers. Where your harness lacks one:

- **No subagent:** the build runs here, in this session ("Building here"). For `implement-spec`, its tickets build one at a time, blockers first.
- **No worktree for a subagent:** make each ticket worktree yourself, so builds still run in parallel. Run `git worktree add -b <story branch>-<NN> <main checkout>-worktrees/<slug>-<NN> <story branch>`, where `<NN>` is the ticket's file number (`fix` for a build without one) and `<main checkout>-worktrees` is the folder beside the main checkout, and give the subagent that absolute path. The subagent works there by absolute path and runs each command as `cd <worktree> && <command>`. Its worktree starts at the story branch's tip, so it skips the base-SHA check below. It makes each fork's worktree the same way from its own branch, named `<story branch>-<NN>-<part>` at `<main checkout>-worktrees/<slug>-<NN>-<part>`, and deletes that fork's branch once it has merged it.
- **No way to message it again:** spawn a fresh subagent in the earlier one's worktree, where its work sits uncommitted, with its report and the picks.

## A spec with tickets builds with implement-spec

The build of a spec with tickets is Matt's `implement-spec`, followed inline as he wrote it, with the spec as its argument. Its integration branch is the story branch. Its implementer subagents are ticket subagents: they work the whole frontier, each ticket in a ticket worktree of its own, and its merger subagents merge them. One `code-review` runs over the integration branch, and every finding it raises is fixed. The tickets resolve the way the tracker closes work. Run it as Matt wrote it: his frontier, his single review, his ticket resolution, also when its tickets build here. Its draft PR may open after the first merge; marking it ready for review is left to `verify` ([VERIFY.md](VERIFY.md)). When `implement-spec` has finished, the next step is `verify`.

## Builds this skill runs itself

A `diagnosing-bugs` fix runs in a ticket subagent, and so does a build here that moves to a worktree (SKILL.md, "Ask what to do next", and "Building here").

**A ticket's status follows its build.** Before such a build starts, set the `Status:` line of its ticket file in the main checkout to `in-progress` or the tracker's equivalent (an `in-progress` label on GitHub), so the developer sees which tickets an agent is on. When the tracker has none, say so on the card and leave the status as it is. At merge it becomes what the tracker says (`done`, or `ready-for-human` when the next step is the developer's). When a build stops unfinished (Stop here mid-build, the ticket dropped, the subagent cancelled), set it back to `ready-for-agent`.

Spawn a fresh ticket subagent, with a brief made of context pointers rather than copied content:

- **Pointers:** the ticket file, the spec sections, `GLOSSARY.md`, the ADRs, the repo's dev-loop doc if `AGENTS.md` points to one, and the base SHA. Add the decisions already made and the scope boundaries.
- **Base:** a worktree holds only committed files: commit every file the brief points to first, then name the resulting SHA as the base. In a ticket worktree your harness made, which it may cut from an older commit, the subagent first checks that its `git log` contains the base SHA, and resets onto it if not.
- **Gitignored tracker:** give the tracker's files (tickets and spec) as absolute main-checkout paths instead, and have the subagent return its ticket updates in its report, for you to write into the tickets.
- **Worktree root:** in a ticket worktree your harness made, tell it to run every command from its worktree root, with paths relative to it: a worktree guard can refuse a `cd` elsewhere and a `git -C`. A command its worktree refuses goes in its report as not run, with the exact command: run it from the story session before the merge, and send the result to the same subagent.
- **Parallel:** independent reads, searches and single test suites go in one message, and parts of its ticket that change different files and don't wait on each other go to forks, each in a worktree of its own, started in one message. It merges each fork's work into its own worktree and removes that fork's worktree before it reports.

The subagent:

1. builds with Matt's `tdd` at the agreed seams (each of Matt's skills loaded by the name your skills list shows);
2. runs Matt's `code-review` and reports the findings, uncommitted;
3. after the developer picks findings (log them first, SKILL.md "Record"), gets them in a message to the same subagent. It applies them, rebases onto the story branch's tip, takes the ticket's screenshots and videos (once, after that last rebase), and commits with explicit paths.

Look into a subagent's worktree from the story session with `git -C <worktree>` and absolute paths: the session stays in the main checkout, where merges happen. Re-run the test suites yourself before you report the fix done. Merge it back:

1. Fetch. When the story's base has landed, or the branch the story will PR into changed files this story touches, ask on the card: rebase now or carry on.
2. Merge, then run every suite.
3. Clean up only the worktrees and branches this run created, by name. A harness can lock a ticket worktree, so once `git status` there is clean, remove it with `git worktree remove -f -f`. `git branch -d` checks against the main tree's HEAD, so check each branch with `git merge-base --is-ancestor <branch> <story branch>`, then delete it with `-D`.

When the repo's dev-loop doc names a merge script, use it for steps 2 and 3: it stops safely when a neighbour moved the story branch.
