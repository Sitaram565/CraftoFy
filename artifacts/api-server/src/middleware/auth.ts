import type { NextFunction, Request, Response } from "express";
import { authRepository, type AuthRepository, type SafeUser } from "../auth/repository";
import { hashSessionToken, SESSION_COOKIE_NAME } from "../auth/session";

declare global {
  namespace Express {
    interface Request {
      authUser?: SafeUser;
    }
  }
}

export function createRequireAuth(repository: Pick<AuthRepository, "resolveSession"> = authRepository) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const token = req.cookies?.[SESSION_COOKIE_NAME];
    if (typeof token !== "string" || token.length < 32 || token.length > 128) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }

    try {
      const user = await repository.resolveSession(hashSessionToken(token), new Date());
      if (!user) {
        res.status(401).json({ error: "Authentication required" });
        return;
      }
      req.authUser = user;
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.authUser) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  if (req.authUser.role !== "admin") {
    res.status(403).json({ error: "Administrator access required" });
    return;
  }
  next();
}

export const requireAuth = createRequireAuth();
