import { Request, Response } from "express";

import { getSensorAnalyticsService } from "../services/sensor-history.service";

export const getSensorAnalytics = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { warehouseId, sensorId, from, to, page, limit } = req.query;

    if (!from || !to) {
      res.status(400).json({
        success: false,
        message: "from and to dates are required",
      });

      return;
    }

    const data = await getSensorAnalyticsService({
      warehouseId: warehouseId as string | undefined,

      sensorId: sensorId as string | undefined,

      from: from as string,

      to: to as string,

      page: Number(page) || 1,

      limit: Number(limit) || 50,
    });

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error: any) {
    console.error("Sensor analytics error:", error);

    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch sensor analytics",
    });
  }
};
