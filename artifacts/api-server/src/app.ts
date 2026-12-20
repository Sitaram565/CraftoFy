import "./env";
import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";

const DEFAULT_DEV_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
];

function getAllowedCorsOrigins(): string[] {
  const rawCorsOrigin = process.env["CORS_ORIGIN"];
  if (!rawCorsOrigin || !rawCorsOrigin.trim()) {
    return process.env["NODE_ENV"] === "production" ? [] : DEFAULT_DEV_ORIGINS;
  }

  const origins = rawCorsOrigin
    .split(",")
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  if (origins.includes("*")) {
    throw new Error(
      'Wildcard "*" is not permitted in CORS_ORIGIN when credentials support is enabled.',
    );
  }

  return origins;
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
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

export default app;
