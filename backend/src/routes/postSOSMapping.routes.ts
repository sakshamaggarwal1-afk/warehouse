import express from "express";

import {
  createMapping,
  getMappings,
} from "../controllers/postSOSMapping.controller";

const router =
  express.Router();

router.post(
  "/",
  createMapping
);

router.get(
  "/",
  getMappings
);

export default router;