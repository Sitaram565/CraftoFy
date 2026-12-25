import { Router, type IRouter } from "express";
import { createRequireAuth } from "../middleware/auth";
import { authRepository, orderRepository, type AuthRepository, type OrderRepository } from "../auth/repository";

export function createOrdersRouter(
  repository: OrderRepository = orderRepository,
  sessionRepository: Pick<AuthRepository, "resolveSession"> = authRepository,
): IRouter {
  const router: IRouter = Router();
  router.get("/orders/mine", createRequireAuth(sessionRepository), async (req, res) => {
    if (!req.authUser) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    const orders = await repository.getMyOrders(req.authUser.id);
    res.json({ orders });
  });
  return router;
}

export default createOrdersRouter();
