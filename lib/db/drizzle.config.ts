import path from "node:path";
import { defineConfig } from "drizzle-kit";
import { loadWorkspaceEnv } from "./src/env";

loadWorkspaceEnv();

const unpooledUrl = process.env["DATABASE_URL_UNPOOLED"]?.trim();
const pooledUrl = process.env["DATABASE_URL"]?.trim();
const databaseUrl = unpooledUrl || pooledUrl;
const command = process.argv.find((arg) =>
  [
    "generate",
    "migrate",
    "push",
    "pull",
    "introspect",
    "check",
    "up",
    "drop",
    "studio",
  ].includes(arg),
);

if (!databaseUrl && command && command !== "generate" && command !== "check") {
  throw new Error(
    "DATABASE_URL_UNPOOLED or DATABASE_URL must be configured in the root .env file before running database push or migration commands.",
  );
}

const schemaPath = path
  .relative(process.cwd(), path.join(__dirname, "./src/schema/index.ts"))
  .replace(/\\/g, "/");
const outPath = path
  .relative(process.cwd(), path.join(__dirname, "./drizzle"))
  .replace(/\\/g, "/");

export default defineConfig({
  schema: schemaPath,
  out: outPath,
  dialect: "postgresql",
  ...(databaseUrl
    ? {
        dbCredentials: {
          url: databaseUrl,
        },
      }
    : {}),
});
