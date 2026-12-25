import "./env";
import { eq } from "drizzle-orm";
import { requireDb } from "@workspace/db";
import { users } from "@workspace/db/schema";
import { hashPassword } from "./auth/password";

async function bootstrapAdmin(): Promise<void> {
  const email = process.env["ADMIN_EMAIL"]?.trim().toLowerCase();
  const password = process.env["ADMIN_PASSWORD"];
  const name = process.env["ADMIN_NAME"]?.trim();

  if (!email || !password || !name) {
    throw new Error("ADMIN_EMAIL, ADMIN_PASSWORD, and ADMIN_NAME are required for administrator bootstrap.");
  }
  if (password.length < 12 || password.length > 1024) {
    throw new Error("ADMIN_PASSWORD must be at least 12 characters and no more than 1024 characters.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || name.length < 2 || name.length > 120) {
    throw new Error("Administrator bootstrap details are invalid.");
  }

  const db = requireDb();
  const existing = await db.select({ id: users.id, role: users.role }).from(users).where(eq(users.email, email)).limit(1);
  if (existing[0]?.role === "admin") {
    console.info("Bootstrap administrator already exists; no changes made.");
    return;
  }
  if (existing.length > 0) {
    throw new Error("An account already uses the configured administrator address; no changes made.");
  }

  const passwordHash = await hashPassword(password);
  try {
    await db.insert(users).values({ name, email, passwordHash, role: "admin" });
  } catch {
    const raced = await db.select({ role: users.role }).from(users).where(eq(users.email, email)).limit(1);
    if (raced[0]?.role === "admin") {
      console.info("Bootstrap administrator already exists; no changes made.");
      return;
    }
    throw new Error("Administrator bootstrap could not create the account.");
  }
  console.info("Bootstrap administrator created.");
}

bootstrapAdmin().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Administrator bootstrap failed.");
  process.exitCode = 1;
});
