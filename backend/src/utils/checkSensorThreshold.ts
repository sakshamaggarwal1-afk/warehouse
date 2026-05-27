import Warehouse from '../models/warehouse.model'

import Alert, {
  AlertType,
} from '../models/alert.model'

import { emitSensorAlert } from '../socket/sensor.socket'
import WarehouseSensorMapping
from '../models/warehouseSensorMapping.model'
export const checkSensorThreshold =
  async (sensor: any) => {

   const mapping =
  await WarehouseSensorMapping.findOne({
    sensorId: sensor._id,
    isActive: true,
  })

  console.log(
  'MAPPING:',
  mapping
)

console.log(
  'SENSOR ID:',
  sensor._id
)

const warehouse =
  mapping?.warehouseId
    ? await Warehouse.findById(
        mapping.warehouseId
      )
    : null

    console.log(
      'CHECK SENSOR RUNNING'
    )

    console.log(
      'TEMP:',
      sensor.currentTemperature
    )

    console.log(
      'HIGH:',
      sensor.temperatureHighThreshold
    )

    // TEMP HIGH
    if (
      sensor.currentTemperature >
      sensor.temperatureHighThreshold
    ) {

      console.log(
        'TEMP HIGH ALERT TRIGGERED'
      )

      const alert =
        await Alert.create({
          sensorId: sensor._id,

          warehouseId:
            sensor.warehouseId,

          type: AlertType.TEMPERATURE_HIGH,

          message: `Temperature exceeded limit for ${sensor.sensorName}`,

          currentValue:
            sensor.currentTemperature,

          thresholdValue:
            sensor.temperatureHighThreshold,

          warehouseName:
            warehouse?.warehouseName,

          deviceId:
  (warehouse as any)?.warehouseNumber,

          sensorNumber:
            sensor.sensorNumber,
        })

      console.log(
        'EMITTING ALERT'
      )

emitSensorAlert({
  ...alert.toObject(),

  warehouseName:
    warehouse?.warehouseName,

  deviceId:
    (warehouse as any)
      ?.warehouseNumber,

  sensorNumber:
    sensor.sensorNumber,
})    }

    // TEMP LOW
    if (
      sensor.currentTemperature <
      sensor.temperatureLowThreshold
    ) {

      console.log(
        'TEMP LOW ALERT TRIGGERED'
      )

      const alert =
        await Alert.create({
          sensorId: sensor._id,

          warehouseId:
            sensor.warehouseId,

          type: AlertType.TEMPERATURE_LOW,

          message: `Temperature below limit for ${sensor.sensorName}`,

          currentValue:
            sensor.currentTemperature,

          thresholdValue:
            sensor.temperatureLowThreshold,

          warehouseName:
            warehouse?.warehouseName,

          deviceId:
  (warehouse as any)?.warehouseNumber,
          sensorNumber:
            sensor.sensorNumber,
        })

emitSensorAlert({
  ...alert.toObject(),

  warehouseName:
    warehouse?.warehouseName,

  deviceId:
    (warehouse as any)
      ?.warehouseNumber,

  sensorNumber:
    sensor.sensorNumber,
})    }

    // HUMIDITY HIGH
    if (
      sensor.currentHumidity >
      sensor.humidityHighThreshold
    ) {

      console.log(
        'HUMIDITY HIGH ALERT TRIGGERED'
      )

      const alert =
        await Alert.create({
          sensorId: sensor._id,

          warehouseId:
            sensor.warehouseId,

          type: AlertType.HUMIDITY_HIGH,

          message: `Humidity exceeded limit for ${sensor.sensorName}`,

          currentValue:
            sensor.currentHumidity,

          thresholdValue:
            sensor.humidityHighThreshold,

          warehouseName:
            warehouse?.warehouseName,

          deviceId:
  (warehouse as any)?.warehouseNumber,

          sensorNumber:
            sensor.sensorNumber,
        })

emitSensorAlert({
  ...alert.toObject(),

  warehouseName:
    warehouse?.warehouseName,

  deviceId:
    (warehouse as any)
      ?.warehouseNumber,

  sensorNumber:
    sensor.sensorNumber,
})    }

    // HUMIDITY LOW
    if (
      sensor.currentHumidity <
      sensor.humidityLowThreshold
    ) {

      console.log(
        'HUMIDITY LOW ALERT TRIGGERED'
      )

      const alert =
        await Alert.create({
          sensorId: sensor._id,

          warehouseId:
            sensor.warehouseId,

          type: AlertType.HUMIDITY_LOW,

          message: `Humidity below limit for ${sensor.sensorName}`,

          currentValue:
            sensor.currentHumidity,

          thresholdValue:
            sensor.humidityLowThreshold,

          warehouseName:
            warehouse?.warehouseName,

         deviceId:
  (warehouse as any)?.warehouseNumber,

          sensorNumber:
            sensor.sensorNumber,
        })

     emitSensorAlert({
  ...alert.toObject(),

  warehouseName:
    warehouse?.warehouseName,

  deviceId:
    (warehouse as any)
      ?.warehouseNumber,

  sensorNumber:
    sensor.sensorNumber,
})
    }
  }