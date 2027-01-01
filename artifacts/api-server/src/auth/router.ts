import { Router, type IRouter, type Request, type Response } from "express";
import { z } from "zod";
import { DUMMY_PASSWORD_HASH, hashPassword, verifyPassword } from "./password";
import { authRepository, type AuthRepository, type SafeUser, type UserRecord } from "./repository";
import { createSessionToken, getSessionCookieOptions, getSessionLifetimeMs, hashSessionToken, SESSION_COOKIE_NAME } from "./session";
import { createRequireAuth } from "../middleware/auth";
import { loginRateLimit, signupRateLimit } from "../middleware/rate-limit";

const credentialsSchema = z.object({
  email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()),
  password: z.string().min(1).max(1024),
});

const signupSchema = credentialsSchema.extend({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(1).max(20),
  password: z.string().min(12).max(1024),
});

const profileSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()).optional(),
  phone: z.string().trim().max(20).nullable().optional(),
  dob: z.string().trim().max(32).nullable().optional(),
  gender: z.string().trim().max(32).nullable().optional(),
}).strict().refine((value) => Object.keys(value).length > 0, "At least one profile field is required");

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(1024),
  newPassword: z.string().min(12).max(1024),
}).strict();

export function publicUser(user: SafeUser | UserRecord): SafeUser {
  const { passwordHash: _passwordHash, ...safe } = user as UserRecord;
  return safe;
}

function requestSession(req: Request, userId: string, tokenHash: string) {
  return {
    userId,
    tokenHash,
    expiresAt: new Date(Date.now() + getSessionLifetimeMs()),
    userAgent: req.get("user-agent")?.slice(0, 1000) ?? null,
    ipAddress: req.ip?.slice(0, 64) ?? null,
  };
}

function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
}

function accountCreationFailure(res: Response): void {
  res.status(400).json({ error: "Unable to create an account with those details" });
}

export function createAuthRouter(repository: AuthRepository = authRepository): IRouter {
  const router: IRouter = Router();
  const requireUser = createRequireAuth(repository);

  router.post("/auth/signup", signupRateLimit, async (req, res) => {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Please check the account details and try again" });
      return;
    }

    try {
      const passwordHash = await hashPassword(parsed.data.password);
      const token = createSessionToken();
      const tokenHash = hashSessionToken(token);
      const user = await repository.createCustomerWithSession({
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        passwordHash,
        session: requestSession(req, "", tokenHash),
      });
      setSessionCookie(res, token);
      res.status(201).json({ user: publicUser(user) });
    } catch {
      accountCreationFailure(res);
    }
  });

  router.post("/auth/login", loginRateLimit, async (req, res) => {
    const parsed = credentialsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(401).json({ error: "Email or password is incorrect" });
      return;
    }

    try {
      const user = await repository.findUserByEmail(parsed.data.email);
      const valid = await verifyPassword(parsed.data.password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);
      if (!user || !user.isActive || !valid) {
        res.status(401).json({ error: "Email or password is incorrect" });
        return;
      }

      const token = createSessionToken();
      const previousToken = req.cookies?.[SESSION_COOKIE_NAME];
      await repository.createSession(
        requestSession(req, user.id, hashSessionToken(token)),
        typeof previousToken === "string" ? hashSessionToken(previousToken) : undefined,
      );
      setSessionCookie(res, token);
      res.status(200).json({ user: publicUser(user) });
    } catch {
      res.status(503).json({ error: "Authentication is temporarily unavailable" });
    }
  });

  router.post("/auth/logout", async (req, res) => {
    const token = req.cookies?.[SESSION_COOKIE_NAME];
    if (typeof token === "string" && token.length <= 128) {
      try {
        await repository.deleteSession(hashSessionToken(token));
      } catch {
        res.status(503).json({ error: "Logout is temporarily unavailable" });
        return;
      }
    }
    res.clearCookie(SESSION_COOKIE_NAME, { ...getSessionCookieOptions(), maxAge: undefined });
    res.status(204).end();
  });

  router.get("/auth/me", requireUser, (req, res) => {
    res.json({ user: req.authUser });
  });

  router.patch("/auth/me", requireUser, async (req, res) => {
    const parsed = profileSchema.safeParse(req.body);
    if (!parsed.success || !req.authUser) {
      res.status(400).json({ error: "Profile details are invalid" });
      return;
    }
    try {
      const user = await repository.updateProfile(req.authUser.id, parsed.data);
      if (!user) {
        res.status(401).json({ error: "Authentication required" });
        return;
      }
      res.json({ user: publicUser(user) });
    } catch {
      res.status(400).json({ error: "Unable to update profile with those details" });
    }
  });

  router.post("/auth/change-password", requireUser, async (req, res) => {
    const parsed = changePasswordSchema.safeParse(req.body);
    if (!parsed.success || !req.authUser) {
      res.status(400).json({ error: "Password details are invalid" });
      return;
    }
    try {
      const user = await repository.findUserByEmail(req.authUser.email);
      if (!user || !await verifyPassword(parsed.data.currentPassword, user.passwordHash)) {
        res.status(400).json({ error: "Unable to change password with those details" });
        return;
      }
      const token = createSessionToken();
      await repository.changePasswordAndRotateSession({
        userId: user.id,
        passwordHash: await hashPassword(parsed.data.newPassword),
        session: requestSession(req, user.id, hashSessionToken(token)),
      });
      setSessionCookie(res, token);
      res.status(204).end();
    } catch {
      res.status(503).json({ error: "Password change is temporarily unavailable" });
    }
  });

  return router;
}

export default createAuthRouter();
