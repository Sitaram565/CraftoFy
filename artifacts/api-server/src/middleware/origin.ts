import type { NextFunction, Request, Response } from "express";

const UNSAFE_METHODS = new Set(["POST", "PATCH", "PUT", "DELETE"]);

function parseOrigin(value: string): string | null {
  try {
    const url = new URL(value);
    if ((url.protocol !== "https:" && url.protocol !== "http:") || url.origin === "null") {
      return null;
    }
    return url.origin;
  } catch {
    return null;
  }
}

export function isAllowedRequestOrigin(
  request: Pick<Request, "method" | "get">,
  allowlist: readonly string[],
): boolean {
  if (!UNSAFE_METHODS.has(request.method.toUpperCase())) {
    return true;
  }

  const originHeader = request.get("origin");
  const refererHeader = request.get("referer");
  const origin = originHeader ? parseOrigin(originHeader) : null;
  const refererOrigin = refererHeader ? parseOrigin(refererHeader) : null;

  if (originHeader && !origin) return false;
  if (refererHeader && !refererOrigin) return false;
  if (!origin && !refererOrigin) return false;
  if (origin && !allowlist.includes(origin)) return false;
  if (refererOrigin && !allowlist.includes(refererOrigin)) return false;
  if (origin && refererOrigin && origin !== refererOrigin) return false;
  return true;
}

export function originGuard(allowlist: readonly string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!isAllowedRequestOrigin(req, allowlist)) {
      res.status(403).json({ error: "Request origin not allowed" });
      return;
    }
    next();
  };
}
