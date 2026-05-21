import { Request, Response } from 'express'
import Warehouse from '../models/warehouse.model'

export const createWarehouse = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const warehouse = new Warehouse(req.body)

    const savedWarehouse = await warehouse.save()

    res.status(201).json({
      success: true,
      message: 'Warehouse created successfully',
      data: savedWarehouse,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to create warehouse',
      error: error.message,
    })
  }
}

export const getAllWarehouses = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const warehouses = await Warehouse.find({
      status: { $ne: 'INACTIVE' },
    }).sort({
      createdAt: -1,
    })

    res.status(200).json({
      success: true,
      count: warehouses.length,
      data: warehouses,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch warehouses',
      error: error.message,
    })
  }
}

export const getWarehouseById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params

    const warehouse = await Warehouse.findById(id)

    if (!warehouse) {
      res.status(404).json({
        success: false,
        message: 'Warehouse not found',
      })

      return
    }

    res.status(200).json({
      success: true,
      data: warehouse,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch warehouse',
      error: error.message,
    })
  }
}

export const updateWarehouse = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params

    const updatedWarehouse = await Warehouse.findByIdAndUpdate(
      id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    )

    if (!updatedWarehouse) {
      res.status(404).json({
        success: false,
        message: 'Warehouse not found',
      })

      return
    }

    res.status(200).json({
      success: true,
      message: 'Warehouse updated successfully',
      data: updatedWarehouse,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to update warehouse',
      error: error.message,
    })
  }
}

export const deleteWarehouse = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params

    const deletedWarehouse = await Warehouse.findByIdAndUpdate(
      id,
      {
        isActive: false,
        status: 'INACTIVE',
      },
      {
        new: true,
      }
    )

    if (!deletedWarehouse) {
      res.status(404).json({
        success: false,
        message: 'Warehouse not found',
      })

      return
    }

    res.status(200).json({
      success: true,
      message: 'Warehouse deleted successfully',
      data: deletedWarehouse,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete warehouse',
      error: error.message,
    })
  }
}
export const warehouseController = {
  create: createWarehouse,
  list: getAllWarehouses,
  byId: getWarehouseById,
  update: updateWarehouse,
  remove: deleteWarehouse,
}