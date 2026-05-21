import { Router } from "express";

import { sensorController } from "../controllers/sensor.controller";

import { asyncHandler } from "../middleware/asyncHandler";

import { validateBody } from "../middleware/validationMiddleware";

import { sensorSchema } from "../validators/schemas";

const router = Router();

router.post(
  "/",
  validateBody(sensorSchema),
  asyncHandler((req, res) =>
    sensorController.create(req, res)
  )
);

router.get(
  "/",
  asyncHandler((req, res) =>
    sensorController.list(req, res)
  )
);

router.get(
  "/:id",
  asyncHandler((req, res) =>
    sensorController.byId(req, res)
  )
);

router.put(
  "/:id",
  validateBody(sensorSchema),
  asyncHandler((req, res) =>
    sensorController.update(req, res)
  )
);

router.delete(
  "/:id",
  asyncHandler((req, res) =>
    sensorController.remove(req, res)
  )
);

export default router;