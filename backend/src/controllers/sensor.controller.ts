import { Request, Response } from 'express'

import {
  createSensorService,
  getAllSensorsService,
  getSensorByIdService,
  updateSensorService,
  deleteSensorService,
} from '../services/sensor.service'

export const createSensor = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const sensor = await createSensorService(req.body)

    res.status(201).json({
      success: true,
      message: 'Sensor created successfully',
      data: sensor,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to create sensor',
      error: error.message,
    })
  }
}

export const getAllSensors = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const sensors = await getAllSensorsService()

    res.status(200).json({
      success: true,
      count: sensors.length,
      data: sensors,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch sensors',
      error: error.message,
    })
  }
}

export const getSensorById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const sensor = await getSensorByIdService(req.params.id)

    if (!sensor) {
      res.status(404).json({
        success: false,
        message: 'Sensor not found',
      })

      return
    }

    res.status(200).json({
      success: true,
      data: sensor,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch sensor',
      error: error.message,
    })
  }
}

export const updateSensor = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const sensor = await updateSensorService(
      req.params.id,
      req.body
    )

    if (!sensor) {
      res.status(404).json({
        success: false,
        message: 'Sensor not found',
      })

      return
    }

    res.status(200).json({
      success: true,
      message: 'Sensor updated successfully',
      data: sensor,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to update sensor',
      error: error.message,
    })
  }
}

export const deleteSensor = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const sensor = await deleteSensorService(req.params.id)

    if (!sensor) {
      res.status(404).json({
        success: false,
        message: 'Sensor not found',
      })

      return
    }

    res.status(200).json({
      success: true,
      message: 'Sensor deleted successfully',
      data: sensor,
    })
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete sensor',
      error: error.message,
    })
  }
} 

export const sensorController = {
  create: createSensor,
  list: getAllSensors,
  byId: getSensorById,
  update: updateSensor,
  remove: deleteSensor,
}