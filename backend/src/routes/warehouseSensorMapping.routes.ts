// routes/warehouseSensorMapping.routes.ts

import { Router } from 'express'

import { asyncHandler } from '../middleware/asyncHandler'

import { warehouseSensorMappingController } from '../controllers/warehouseSensorMapping.controller'

const router = Router()

router.post(
  '/',
  asyncHandler((req, res) =>
    warehouseSensorMappingController.create(
      req,
      res
    )
  )
)

router.get(
  '/',
  asyncHandler((req, res) =>
    warehouseSensorMappingController.list(
      req,
      res
    )
  )
)

router.delete(
  '/:id',
  asyncHandler((req, res) =>
    warehouseSensorMappingController.remove(
      req,
      res
    )
  )
)

export default router