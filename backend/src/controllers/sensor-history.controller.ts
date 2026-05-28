import { Request, Response } from 'express'

import {
  getSensorAnalyticsService,
} from '../services/sensor-history.service'

export const getSensorAnalytics =
  async (
    req: Request,
    res: Response
  ) => {
    try {
      const { sensorId, from, to } =
        req.query

      const data =
        await getSensorAnalyticsService(
          sensorId as string,
          from as string,
          to as string
        )

      return res.status(200).json({
        success: true,
        data,
      })
    } catch (error) {
      console.log(error)

      return res.status(500).json({
        success: false,
        message:
          'Failed to fetch sensor analytics',
      })
    }
  }