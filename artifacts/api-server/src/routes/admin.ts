import { Router, type IRouter } from "express";
import { z } from "zod";
import { authRepository, orderRepository, type AuthRepository, type OrderRepository } from "../auth/repository";
import { createRequireAuth, requireAdmin } from "../middleware/auth";

const statusSchema = z.object({
  status: z.enum(["accepted", "design", "manufacturing", "carving", "polishing", "quality", "dispatch", "delivery", "delivered", "cancelled"]),
}).strict();

export function createAdminRouter(
  repository: OrderRepository = orderRepository,
  sessionRepository: Pick<AuthRepository, "resolveSession" | "listUsers"> = authRepository,
): IRouter {
  const router: IRouter = Router();
  const adminOnly = [createRequireAuth(sessionRepository), requireAdmin] as const;

  router.get("/admin/overview", ...adminOnly, async (_req, res) => {
    res.json(await repository.getAdminOverview());
  });

  router.get("/admin/orders", ...adminOnly, async (_req, res) => {
    res.json({ orders: await repository.getAdminOrders() });
  });

  router.get("/admin/users", ...adminOnly, async (_req, res) => {
    res.json({ users: await sessionRepository.listUsers() });
  });

  router.patch("/admin/orders/:id/status", ...adminOnly, async (req, res) => {
    const parsed = statusSchema.safeParse(req.body);
    const id = z.string().uuid().safeParse(req.params.id);
    if (!parsed.success || !id.success) {
      res.status(400).json({ error: "Order status request is invalid" });
      return;
    }
    const order = await repository.updateOrderStatus(id.data, parsed.data.status);
    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }
    res.json({ order });
  });

  return router;
}

export default createAdminRouter();
