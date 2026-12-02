// Tests for the Release workflow's "Move latest to the release" step (docs/adr/0003), run with `npm test`.
// Each test checks out a throwaway origin the way the workflow's checkout step does
// (its fetch-depth), then runs the step's own `run` line from release.yml.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const workflow = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "..", ".github", "workflows", "release.yml"),
  "utf8",
);

// actions/checkout defaults to a depth-1 clone; 0 means full history.
const checkoutStep = workflow.match(/- name: Checkout\n([\s\S]*?)\n\n/)[1];
const fetchDepth = Number(checkoutStep.match(/fetch-depth:\s*(\d+)/)?.[1] ?? 1);
const moveLatestRun = workflow.match(/- name: Move latest to the release\n[\s\S]*?\n\s*run: (.+)/)[1];

// Git exports GIT_DIR, GIT_INDEX_FILE and friends to hooks, so under the pre-commit hook an inherited
// GIT_* variable would point these throwaway repos at the real one. Every command runs without them.
const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")));

function git(cwd, ...args) {
  const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...args], { cwd, env, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`git ${args.join(" ")}: ${r.stderr}`);
  return r.stdout.trim();
}

// An origin with three commits on main and `latest` at the previous release (main~1).
// The runner checks it out like the workflow does and tags main's tip as the new release.
function release({ divergedLatest = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "release-latest-"));
  git(dir, "init", "-q", "-b", "main", "src");
  const src = join(dir, "src");
  for (const m of ["A", "B", "C"]) git(src, "commit", "-q", "--allow-empty", "-m", m);
  git(src, "branch", "latest", "HEAD~1");
  if (divergedLatest) {
    git(src, "checkout", "-q", "latest");
    git(src, "commit", "-q", "--allow-empty", "-m", "pushed to latest by hand");
    git(src, "checkout", "-q", "main");
  }
  git(dir, "clone", "-q", "--bare", "src", "origin.git");
  const origin = join(dir, "origin.git");
  const depth = fetchDepth === 0 ? [] : ["--depth", String(fetchDepth)];
  git(dir, "clone", "-q", ...depth, `file://${origin}`, "runner");
  const runner = join(dir, "runner");
  git(runner, "tag", "v1.2.0");
  const step = spawnSync("bash", ["-c", moveLatestRun], {
    cwd: runner,
    encoding: "utf8",
    env: { ...env, VERSION: "1.2.0" },
  });
  return { step, latest: git(origin, "rev-parse", "latest"), release: git(runner, "rev-parse", "v1.2.0^{commit}") };
}

test("fast-forwards latest to the new release from the workflow's checkout", () => {
  const { step, latest, release: tagged } = release();
  assert.equal(step.status, 0, `the step failed (checkout fetch-depth ${fetchDepth}):\n${step.stderr}`);
  assert.equal(latest, tagged);
});

test("fails, and leaves latest alone, when latest can't fast-forward", () => {
  const before = release({ divergedLatest: true });
  assert.notEqual(before.step.status, 0, "the step must not overwrite a diverged latest");
  assert.notEqual(before.latest, before.release);
});
