import { Router, type IRouter } from "express";
import { HealthCheckResponse } from "@workspace/api-zod";
import { checkDatabaseHealth } from "@workspace/db";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.get("/healthz", async (_req, res) => {
  const database = await checkDatabaseHealth();
  const status = database === "error" ? "degraded" : "ok";

  if (database === "error") {
    logger.warn("Database readiness probe failed during /api/healthz check");
  }

  const data = HealthCheckResponse.parse({
    status,
    database,
    timestamp: new Date().toISOString(),
  });

  res.status(database === "error" ? 503 : 200).json(data);
});

export default router;
