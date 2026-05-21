import Sensor, { ISensor } from '../models/sensor.model'

export const createSensorService = async (
  payload: Partial<ISensor>
) => {
  const sensor = new Sensor(payload)

  return await sensor.save()
}

// export const getAllSensorsService = async () => {
//   return await Sensor.find()
//     .populate('warehouseId')
//     .sort({
//       createdAt: -1,
//     })
// }
export const getAllSensorsService = async () => {
  return await Sensor.find({
    status: { $ne: 'INACTIVE' },
  })
    .populate('warehouseId')
    .sort({
      createdAt: -1,
    })
}

export const getSensorByIdService = async (id: string) => {
  return await Sensor.findById(id).populate('warehouseId')
}

export const updateSensorService = async (
  id: string,
  payload: Partial<ISensor>
) => {
  return await Sensor.findByIdAndUpdate(
    id,
    payload,
    {
      new: true,
      runValidators: true,
    }
  )
}

export const deleteSensorService = async (id: string) => {
  return await Sensor.findByIdAndUpdate(
    id,
    {
      status: 'INACTIVE',
      isOnline: false,
    },
    {
      new: true,
    }
  )
}