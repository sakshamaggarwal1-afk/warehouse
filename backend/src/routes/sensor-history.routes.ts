import express from 'express'

import {
  getSensorAnalytics,
} from '../controllers/sensor-history.controller'

const router = express.Router()

router.get(
  '/analytics',
  getSensorAnalytics
)

export default router