import { Router, type IRouter } from "express";
import { z } from "zod";
import { addressRepository, authRepository, type AddressRepository, type AuthRepository } from "../auth/repository";
import { createRequireAuth } from "../middleware/auth";

const addressSchema = z.object({
  label: z.string().trim().min(1).max(40),
  name: z.string().trim().min(1).max(160),
  phone: z.string().trim().min(1).max(20),
  line1: z.string().trim().min(1).max(500),
  city: z.string().trim().min(1).max(120),
  state: z.string().trim().min(1).max(120),
  pincode: z.string().trim().min(1).max(20),
}).strict();

export function createAddressesRouter(
  repository: AddressRepository = addressRepository,
  sessionRepository: Pick<AuthRepository, "resolveSession"> = authRepository,
): IRouter {
  const router: IRouter = Router();
  const requireUser = createRequireAuth(sessionRepository);

  router.get("/auth/me/addresses", requireUser, async (req, res) => {
    if (!req.authUser) return void res.status(401).json({ error: "Authentication required" });
    res.json({ addresses: await repository.listAddresses(req.authUser.id) });
  });

  router.post("/auth/me/addresses", requireUser, async (req, res) => {
    if (!req.authUser) return void res.status(401).json({ error: "Authentication required" });
    const parsed = addressSchema.safeParse(req.body);
    if (!parsed.success) return void res.status(400).json({ error: "Address details are invalid" });
    const address = await repository.createAddress(req.authUser.id, parsed.data);
    res.status(201).json({ address });
  });

  router.patch("/auth/me/addresses/:id", requireUser, async (req, res) => {
    if (!req.authUser) return void res.status(401).json({ error: "Authentication required" });
    const id = z.string().uuid().safeParse(req.params.id);
    const parsed = addressSchema.partial().strict().safeParse(req.body);
    if (!id.success || !parsed.success || Object.keys(parsed.data).length === 0) {
      return void res.status(400).json({ error: "Address details are invalid" });
    }
    const address = await repository.updateAddress(req.authUser.id, id.data, parsed.data);
    if (!address) return void res.status(404).json({ error: "Address not found" });
    res.json({ address });
  });

  router.delete("/auth/me/addresses/:id", requireUser, async (req, res) => {
    if (!req.authUser) return void res.status(401).json({ error: "Authentication required" });
    const id = z.string().uuid().safeParse(req.params.id);
    if (!id.success) return void res.status(400).json({ error: "Address id is invalid" });
    const deleted = await repository.deleteAddress(req.authUser.id, id.data);
    if (!deleted) return void res.status(404).json({ error: "Address not found" });
    res.status(204).end();
  });

  return router;
}

export default createAddressesRouter();
