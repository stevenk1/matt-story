#!/usr/bin/env node
// Copies package.json's version into every file that repeats it:
// .claude-plugin/plugin.json, package-lock.json's root entry, and the README's
// pinned install tags (stevenk1/matt-story#vX.Y.Z, @vX.Y.Z, and the --branch vX.Y.Z
// of a git clone of this repo, which is the pinned install in OpenCode).
// Runs as part of `npm run version`, right after `changeset version`.
// With --check it changes nothing and exits 1 if anything differs.
// --root <dir> points it at another repo root (used by the tests).

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const check = args.includes("--check");
const rootFlag = args.indexOf("--root");
const repoRoot =
  rootFlag === -1 ? join(dirname(fileURLToPath(import.meta.url)), "..") : args[rootFlag + 1];

const { version } = JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf8"));
const problems = [];

// A pinned install tag of this repo. The suffix is an optional semver
// pre-release, so punctuation after the tag ("@v1.0.0." or "#v1.0.0)") stays out.
const semver = String.raw`\d+\.\d+\.\d+(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?`;
const pinnedTagPattern = new RegExp(String.raw`(stevenk1/matt-story[#@]v)(${semver})`, "g");
// The tag of a git clone of this repo (`git clone --branch vX.Y.Z <this repo's URL>`).
// The look-ahead ties it to this repo, so another repo's clone tag stays as it is.
const cloneTagPattern = new RegExp(
  String.raw`(--branch v)(${semver})(?= https://github\.com/stevenk1/matt-story(?:\.git)?(?:[/\s)]|$))`,
  "g",
);
const readmePatterns = [pinnedTagPattern, cloneTagPattern];

const copies = [
  {
    file: ".claude-plugin/plugin.json",
    versionsIn: (text) => [JSON.parse(text).version].filter(Boolean),
    // Rewrite only the version line, to keep key order and formatting.
    setVersion: (text) => text.replace(/("version"\s*:\s*")[^"]*(")/, `$1${version}$2`),
  },
  {
    file: "package-lock.json",
    versionsIn: (text) => {
      const lock = JSON.parse(text);
      return [lock.version, lock.packages?.[""]?.version].filter(Boolean);
    },
    setVersion: (text) => {
      const lock = JSON.parse(text);
      lock.version = version;
      if (lock.packages?.[""]) lock.packages[""].version = version;
      return JSON.stringify(lock, null, 2) + "\n";
    },
  },
  {
    file: "README.md",
    versionsIn: (text) => readmePatterns.flatMap((pattern) => [...text.matchAll(pattern)].map((m) => m[2])),
    setVersion: (text) => readmePatterns.reduce((result, pattern) => result.replace(pattern, `$1${version}`), text),
  },
];

for (const { file, versionsIn, setVersion } of copies) {
  const path = join(repoRoot, file);
  const text = readFileSync(path, "utf8");
  const found = versionsIn(text);
  if (found.length === 0) {
    problems.push(`${file} has no matt-story version to keep in sync.`);
    continue;
  }
  const stale = [...new Set(found.filter((v) => v !== version))];
  if (stale.length === 0) continue;
  if (check) {
    problems.push(`${file} is at ${stale.join(", ")}, package.json is ${version}.`);
    continue;
  }
  writeFileSync(path, setVersion(text));
  console.log(`${file}: ${stale.join(", ")} -> ${version}`);
}

if (problems.length > 0) {
  for (const problem of problems) console.error(problem);
  if (check) console.error("Run `node scripts/sync-plugin-version.mjs`.");
  process.exit(1);
}
console.log(`Every copy of the version is ${version}.`);
