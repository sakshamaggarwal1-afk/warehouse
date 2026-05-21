// controllers/warehouseSensorMapping.controller.ts

import { Request, Response } from 'express'

import {
  createWarehouseSensorMappingService,
  deleteWarehouseSensorMappingService,
  getAllWarehouseSensorMappingsService,
} from '../services/warehouseSensorMapping.service'

export const createWarehouseSensorMapping =
  async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      const mapping =
        await createWarehouseSensorMappingService(
          req.body
        )

      res.status(201).json({
        success: true,
        message:
          'Warehouse Sensor Mapping created successfully',
        data: mapping,
      })
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message,
      })
    }
  }

export const getAllWarehouseSensorMappings =
  async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      const mappings =
        await getAllWarehouseSensorMappingsService()

      res.status(200).json({
        success: true,
        data: mappings,
      })
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message,
      })
    }
  }

export const deleteWarehouseSensorMapping =
  async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      const deleted =
        await deleteWarehouseSensorMappingService(
          req.params.id
        )

      res.status(200).json({
        success: true,
        message: 'Mapping removed successfully',
        data: deleted,
      })
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message,
      })
    }
  }

export const warehouseSensorMappingController =
  {
    create: createWarehouseSensorMapping,

    list: getAllWarehouseSensorMappings,

    remove: deleteWarehouseSensorMapping,
  }