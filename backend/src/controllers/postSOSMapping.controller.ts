import { Request, Response } from "express";

import { PostSOSMappingService }
from "../services/postSOSMapping.service";

export const createMapping =
  async (
    req: Request,
    res: Response
  ) => {

    try {

      const result =
        await PostSOSMappingService.saveMapping(
          req.body
        );

      res.status(200).json({
        success: true,
        data: result,
      });

    } catch (error: any) {

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

export const getMappings =
  async (
    req: Request,
    res: Response
  ) => {

    try {

      const result =
        await PostSOSMappingService.getMappings();

      res.status(200).json({
        success: true,
        data: result,
      });

    } catch (error: any) {

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };