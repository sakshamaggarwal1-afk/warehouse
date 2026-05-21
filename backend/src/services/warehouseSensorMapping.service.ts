// services/warehouseSensorMapping.service.ts

import WarehouseSensorMapping from '../models/warehouseSensorMapping.model'

import Sensor from '../models/sensor.model'

export const createWarehouseSensorMappingService =
  async (payload: any) => {
    const existingMapping =
      await WarehouseSensorMapping.findOne({
        sensorId: payload.sensorId,
        isActive: true,
      })

    if (existingMapping) {
      throw new Error(
        'Sensor already linked to warehouse'
      )
    }

    const mapping =
      new WarehouseSensorMapping(payload)

    const savedMapping = await mapping.save()

    await Sensor.findByIdAndUpdate(
      payload.sensorId,
      {
        warehouseId: payload.warehouseId,
        isLinked: true,
      }
    )

    return savedMapping
  }

export const getAllWarehouseSensorMappingsService =
  async () => {
    return await WarehouseSensorMapping.find({
      isActive: true,
    })
      .populate('warehouseId')
      .populate('sensorId')
      .sort({
        createdAt: -1,
      })
  }

export const deleteWarehouseSensorMappingService =
  async (id: string) => {
    const mapping =
      await WarehouseSensorMapping.findById(id)

    if (!mapping) {
      throw new Error('Mapping not found')
    }

    await Sensor.findByIdAndUpdate(
      mapping.sensorId,
      {
        warehouseId: null,
        isLinked: false,
      }
    )

    return await WarehouseSensorMapping.findByIdAndUpdate(
      id,
      {
        status: 'UNLINKED',
        isActive: false,
      },
      {
        new: true,
      }
    )
  }