import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDir =
  import.meta.dirname ?? path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(currentDir, "..");

for (const lockfile of ["package-lock.json", "yarn.lock"]) {
  const lockfilePath = path.join(repoRoot, lockfile);
  if (fs.existsSync(lockfilePath)) {
    fs.rmSync(lockfilePath, { force: true });
  }
}

const userAgent = process.env.npm_config_user_agent ?? "";
if (!userAgent.startsWith("pnpm/")) {
  console.error("Use pnpm instead");
  process.exit(1);
}
