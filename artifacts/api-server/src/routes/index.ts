import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "../auth/router";
import addressesRouter from "./addresses";
import ordersRouter from "./orders";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(addressesRouter);
router.use(ordersRouter);
router.use(adminRouter);

export default router;
