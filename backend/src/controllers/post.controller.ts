import {
  Request,
  Response,
} from "express";

import { PostService } from "../services/post.service";

export const createPost =
  async (
    req: Request,
    res: Response
  ) => {
    try {
      const result =
        await PostService.createPost(
          req.body
        );

      res.status(201).json({
        success: true,
        message:
          "Post Created Successfully",
        data: result,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message:
          error.message,
      });
    }
  };

export const getAllPosts =
  async (
    req: Request,
    res: Response
  ) => {
    try {
      const result =
        await PostService.getAllPosts();

      res.status(200).json({
        success: true,
        count:
          result.length,
        data: result,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message:
          error.message,
      });
    }
  };

export const updatePost =
  async (
    req: Request,
    res: Response
  ) => {
    try {
      const { id } =
        req.params;

      const result =
        await PostService.updatePost(
          id,
          req.body
        );

      res.status(200).json({
        success: true,
        message:
          "Post Updated Successfully",
        data: result,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message:
          error.message,
      });
    }
  };

export const deletePost =
  async (
    req: Request,
    res: Response
  ) => {
    try {
      const { id } =
        req.params;

      await PostService.deletePost(
        id
      );

      res.status(200).json({
        success: true,
        message:
          "Post Deleted Successfully",
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message:
          error.message,
      });
    }
  };