import "./env";
import express, { type Express } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";
import { originGuard } from "./middleware/origin";

const DEFAULT_DEV_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
];

function getAllowedCorsOrigins(): string[] {
  const rawCorsOrigin = process.env["CORS_ORIGIN"];
  if (!rawCorsOrigin || !rawCorsOrigin.trim()) {
    return process.env["NODE_ENV"] === "production" ? [] : DEFAULT_DEV_ORIGINS;
  }

  const configuredOrigins = rawCorsOrigin
    .split(",")
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  if (configuredOrigins.includes("*")) {
    throw new Error(
      'Wildcard "*" is not permitted in CORS_ORIGIN when credentials support is enabled.',
    );
  }

  return configuredOrigins.map((origin) => {
    let parsed: URL;
    try {
      parsed = new URL(origin);
    } catch {
      throw new Error("CORS_ORIGIN must contain valid HTTP(S) origins.");
    }
    if ((parsed.protocol !== "http:" && parsed.protocol !== "https:") || parsed.origin === "null") {
      throw new Error("CORS_ORIGIN must contain valid HTTP(S) origins.");
    }
    return parsed.origin;
  });
}

const allowedOrigins = getAllowedCorsOrigins();

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        callback(null, false);
        return;
      }
      callback(null, allowedOrigins.includes(origin) ? origin : false);
    },
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json({ limit: "32kb" }));
app.use(express.urlencoded({ extended: true }));
app.use(originGuard(allowedOrigins));

app.use("/api", (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
}, router);

app.use((error: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  logger.error({ err: error }, "API request failed");
  res.status(500).json({ error: "The request could not be completed." });
});

export default app;
