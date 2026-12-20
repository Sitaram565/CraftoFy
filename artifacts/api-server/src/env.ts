import fs from "node:fs";
import path from "node:path";

let envLoaded = false;

function findRepoRoot(startDir: string): string | null {
  let current = path.resolve(startDir);
  for (let depth = 0; depth < 6; depth += 1) {
    if (fs.existsSync(path.join(current, "pnpm-workspace.yaml"))) {
      return current;
    }
    const parent = path.dirname(current);
    if (parent === current) {
      break;
    }
    current = parent;
  }
  return null;
}

/**
 * Loads the root Git-ignored `.env` file (if present) once without overwriting
 * variables already provided by the process environment.
 */
export function loadWorkspaceEnv(): void {
  if (envLoaded) {
    return;
  }
  envLoaded = true;

  const repoRoot = findRepoRoot(process.cwd());
  if (!repoRoot) {
    return;
  }

  const rootEnvPath = path.join(repoRoot, ".env");
  if (!fs.existsSync(rootEnvPath)) {
    return;
  }

  try {
    if (typeof process.loadEnvFile === "function") {
      process.loadEnvFile(rootEnvPath);
    }
  } catch {
    // Preserve resilient startup when `.env` cannot be parsed or read.
  }
}

loadWorkspaceEnv();
