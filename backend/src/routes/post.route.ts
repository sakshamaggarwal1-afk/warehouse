import express from "express";

import {
  createPost,
  deletePost,
  getAllPosts,
  updatePost,
} from "../controllers/post.controller";

const router =
  express.Router();

router.post(
  "/",
  createPost
);

router.get(
  "/",
  getAllPosts
);

router.patch(
  "/:id",
  updatePost
);

router.delete(
  "/:id",
  deletePost
);

export default router;