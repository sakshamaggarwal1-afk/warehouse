import express from "express";

import {
  triggerSOS,
  getSOS,
  resolveSOS,
} from "../controllers/sos.controller";

const router = express.Router();

router.post(
  "/trigger",
  triggerSOS
);

router.get(
  "/",
  getSOS
);

router.patch(
  "/:id/resolve",
  resolveSOS
);

export default router;