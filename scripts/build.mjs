import { spawnSync } from "node:child_process";

const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const shell = process.platform === "win32";

function run(args) {
  const result = spawnSync(npm, args, { stdio: "inherit", shell });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

// Run financial arithmetic tests before any build-time database changes.
const tests = spawnSync(process.execPath, ["--test", "tests/financial-integrity.test.mjs"], { stdio: "inherit" });
if (tests.error) throw tests.error;
if (tests.status !== 0) process.exit(tests.status ?? 1);

// Neon creates an isolated branch for each Vercel Preview deployment.
// Apply schema changes only there; never mutate Production during a build.
if (process.env.VERCEL_ENV === "preview") {
  run(["run", "db:migrate"]);
}

const nextBin = "node_modules/next/dist/bin/next";
const result = spawnSync(process.execPath, [nextBin, "build"], { stdio: "inherit" });
if (result.error) throw result.error;
process.exit(result.status ?? 1);
