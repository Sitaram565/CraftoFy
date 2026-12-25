import { createHash, randomBytes } from "node:crypto";
import type { CookieOptions } from "express";

export const SESSION_COOKIE_NAME = "craftofy_session";
const DEFAULT_SESSION_DAYS = 14;

export function createSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export function getSessionLifetimeMs(): number {
  const configuredDays = Number(process.env["SESSION_MAX_AGE_DAYS"]);
  const days = Number.isInteger(configuredDays) && configuredDays >= 1 && configuredDays <= 90
    ? configuredDays
    : DEFAULT_SESSION_DAYS;
  return days * 24 * 60 * 60 * 1000;
}

export function getSessionCookieOptions(): CookieOptions {
  const production = process.env["NODE_ENV"] === "production";
  const configured = process.env["SESSION_COOKIE_SAME_SITE"]?.toLowerCase();
  const sameSite = configured === "none" || configured === "strict" || configured === "lax"
    ? configured
    : production ? "none" : "lax";

  return {
    httpOnly: true,
    secure: production || sameSite === "none",
    sameSite,
    path: "/",
    maxAge: getSessionLifetimeMs(),
  };
}
