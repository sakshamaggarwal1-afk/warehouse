

import { Router } from "express";
import { warehouseController } from "../controllers/warehouse.controller";
import { asyncHandler } from "../middleware/asyncHandler";
import { validateBody } from "../middleware/validationMiddleware";
import { warehouseSchema } from "../validators/schemas";

const router = Router();

router.post(
  "/",
  validateBody(warehouseSchema),
  asyncHandler((req, res) => warehouseController.create(req, res))
);

router.get(
  "/",
  asyncHandler((req, res) => warehouseController.list(req, res))
);

router.get(
  "/:id",
  asyncHandler((req, res) => warehouseController.byId(req, res))
);

router.put(
  "/:id",
  validateBody(warehouseSchema),
  asyncHandler((req, res) => warehouseController.update(req, res))
);

router.delete(
  "/:id",
  asyncHandler((req, res) => warehouseController.remove(req, res))
);

export default router;