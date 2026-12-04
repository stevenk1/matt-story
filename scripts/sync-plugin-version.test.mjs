// Tests for sync-plugin-version.mjs, run with `npm test`.
// Each test builds a throwaway repo root and runs the script against it with --root.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const script = join(dirname(fileURLToPath(import.meta.url)), "sync-plugin-version.mjs");

function fixture({ pkg, plugin, readme, lock = pkg }) {
  const root = mkdtempSync(join(tmpdir(), "sync-version-"));
  mkdirSync(join(root, ".claude-plugin"));
  writeFileSync(join(root, "package.json"), JSON.stringify({ name: "matt-story", version: pkg }, null, 2) + "\n");
  writeFileSync(
    join(root, ".claude-plugin", "plugin.json"),
    `{\n  "name": "matt-story",\n  "version": "${plugin}",\n  "license": "MIT"\n}\n`,
  );
  writeFileSync(
    join(root, "package-lock.json"),
    JSON.stringify(
      { name: "matt-story", version: lock, lockfileVersion: 3, packages: { "": { name: "matt-story", version: lock } } },
      null,
      2,
    ) + "\n",
  );
  writeFileSync(
    join(root, "README.md"),
    [
      "Tested with mattpocock-skills `v1.3.2`.",
      "```bash",
      `claude plugin marketplace add 'stevenk1/matt-story#v${readme}'`,
      `grok plugin install stevenk1/matt-story@v${readme} --trust`,
      `Pinned at stevenk1/matt-story@v${readme}. See (stevenk1/matt-story#v${readme}).`,
      "claude plugin marketplace add 'mattpocock/skills#v1.3.2'",
      "```",
      "",
    ].join("\n"),
  );
  return root;
}

const run = (root, ...args) =>
  spawnSync(process.execPath, [script, "--root", root, ...args], { encoding: "utf8" });

test("copies package.json's version into plugin.json and the README's pinned tags", () => {
  const root = fixture({ pkg: "1.0.0", plugin: "0.0.0", readme: "0.0.0" });
  const r = run(root);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(JSON.parse(readFileSync(join(root, ".claude-plugin", "plugin.json"), "utf8")).version, "1.0.0");
  const readme = readFileSync(join(root, "README.md"), "utf8");
  assert.match(readme, /stevenk1\/matt-story#v1\.0\.0'/);
  assert.match(readme, /stevenk1\/matt-story@v1\.0\.0 /);
  assert.match(readme, /mattpocock\/skills#v1\.3\.2/, "other repos' tags stay as they are");
  assert.match(readme, /`v1\.3\.2`/);
});

test("keeps plugin.json's key order and formatting", () => {
  const root = fixture({ pkg: "2.1.0", plugin: "2.0.0", readme: "2.1.0" });
  const r = run(root);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(
    readFileSync(join(root, ".claude-plugin", "plugin.json"), "utf8"),
    '{\n  "name": "matt-story",\n  "version": "2.1.0",\n  "license": "MIT"\n}\n',
  );
});

test("--check passes and changes nothing when everything matches", () => {
  const root = fixture({ pkg: "1.2.3", plugin: "1.2.3", readme: "1.2.3" });
  const before = readFileSync(join(root, "README.md"), "utf8");
  const r = run(root, "--check");
  assert.equal(r.status, 0, r.stderr);
  assert.equal(readFileSync(join(root, "README.md"), "utf8"), before);
});

test("--check fails on a plugin.json that drifted, and changes nothing", () => {
  const root = fixture({ pkg: "1.2.3", plugin: "1.2.2", readme: "1.2.3" });
  const r = run(root, "--check");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /plugin\.json/);
  assert.equal(JSON.parse(readFileSync(join(root, ".claude-plugin", "plugin.json"), "utf8")).version, "1.2.2");
});

test("--check fails on a README tag that drifted", () => {
  const root = fixture({ pkg: "1.2.3", plugin: "1.2.3", readme: "1.2.2" });
  const r = run(root, "--check");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /README\.md/);
});

test("--check fails when the README pins no matt-story tag at all", () => {
  const root = fixture({ pkg: "1.2.3", plugin: "1.2.3", readme: "1.2.3" });
  writeFileSync(join(root, "README.md"), "No install block here.\n");
  const r = run(root, "--check");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /README\.md/);
});

test("keeps punctuation right after a pinned tag", () => {
  const root = fixture({ pkg: "1.0.0", plugin: "1.0.0", readme: "0.0.0" });
  const r = run(root);
  assert.equal(r.status, 0, r.stderr);
  assert.match(readFileSync(join(root, "README.md"), "utf8"), /Pinned at stevenk1\/matt-story@v1\.0\.0\. See \(stevenk1\/matt-story#v1\.0\.0\)\./);
  assert.equal(run(root, "--check").status, 0);
});

test("updates package-lock.json's root version, and --check catches it drifting", () => {
  const root = fixture({ pkg: "1.0.0", plugin: "1.0.0", readme: "1.0.0", lock: "0.0.0" });
  const r = run(root, "--check");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /package-lock\.json/);
  assert.equal(run(root).status, 0);
  const lock = JSON.parse(readFileSync(join(root, "package-lock.json"), "utf8"));
  assert.equal(lock.version, "1.0.0");
  assert.equal(lock.packages[""].version, "1.0.0");
});

test("leaves the following install's #latest and @latest alone", () => {
  const root = fixture({ pkg: "1.0.0", plugin: "0.0.0", readme: "0.0.0" });
  const path = join(root, "README.md");
  writeFileSync(
    path,
    readFileSync(path, "utf8") +
      "claude plugin marketplace add 'stevenk1/matt-story#latest'\ngrok plugin install stevenk1/matt-story@latest --trust\n",
  );
  const r = run(root);
  assert.equal(r.status, 0, r.stderr);
  const readme = readFileSync(path, "utf8");
  assert.match(readme, /stevenk1\/matt-story#latest'/);
  assert.match(readme, /stevenk1\/matt-story@latest /);
  assert.match(readme, /stevenk1\/matt-story#v1\.0\.0'/);
});

test("rewrites the tag in OpenCode's pinned clone command", () => {
  const root = fixture({ pkg: "1.3.0", plugin: "1.3.0", readme: "1.3.0" });
  const path = join(root, "README.md");
  writeFileSync(
    path,
    readFileSync(path, "utf8") + "git clone --branch v1.2.0 https://github.com/stevenk1/matt-story.git ~/matt-story\n",
  );
  const r = run(root, "--check");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /README\.md/);
  assert.equal(run(root).status, 0);
  assert.match(
    readFileSync(path, "utf8"),
    /git clone --branch v1\.3\.0 https:\/\/github\.com\/stevenk1\/matt-story\.git ~\/matt-story/,
  );
  assert.equal(run(root, "--check").status, 0);
});

test("leaves another repo's clone tag alone", () => {
  const root = fixture({ pkg: "1.3.0", plugin: "1.3.0", readme: "1.3.0" });
  const path = join(root, "README.md");
  writeFileSync(path, readFileSync(path, "utf8") + "git clone --branch v1.2.0 https://github.com/mattpocock/skills.git\n");
  assert.equal(run(root, "--check").status, 0);
  assert.match(readFileSync(path, "utf8"), /--branch v1\.2\.0 https:\/\/github\.com\/mattpocock\/skills\.git/);
});
