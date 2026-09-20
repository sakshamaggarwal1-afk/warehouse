import Sensor, { ISensor } from "../models/sensor.model";
import { emitSensorAlert } from "../socket/sensor.socket";
import SensorHistory from "../models/sensor-history.model";

export const createSensorService = async (payload: Partial<ISensor>) => {
  const sensor = new Sensor(payload);

  return await sensor.save();
};

// export const getAllSensorsService = async () => {
//   return await Sensor.find()
//     .populate('warehouseId')
//     .sort({
//       createdAt: -1,
//     })
// }
export const getAllSensorsService = async () => {
  return await Sensor.find({
    status: { $ne: "INACTIVE" },
  })
    .populate("warehouseId")
    .sort({
      createdAt: -1,
    });
};

export const getSensorByIdService = async (id: string) => {
  return await Sensor.findById(id).populate("warehouseId");
};

export const updateSensorService = async (
  id: string,
  payload: Partial<ISensor>,
) => {
  const sensor = await Sensor.findById(id).populate("warehouseId");

  if (!sensor) {
    return null;
  }

  Object.assign(sensor, payload);

  await sensor.save();
  await sensor.populate("warehouseId");
  await SensorHistory.create({
    sensorId: sensor._id,

    warehouseId: (sensor.warehouseId as any)?._id,

    temperature: sensor.currentTemperature,

    humidity: sensor.currentHumidity,
  });

  const alerts: any[] = [];

  const warehouseData = sensor.warehouseId as any;

  const warehouseName = warehouseData?.warehouseName || "Unknown Warehouse";

  const warehouseNumber = warehouseData?.warehouseNumber || "N/A";

  const warehouseDisplay = `${warehouseName} (${warehouseNumber})`;

  /* TEMPERATURE HIGH */
  if (
    sensor.currentTemperature !== undefined &&
    sensor.currentTemperature > sensor.temperatureHighThreshold
  ) {
    alerts.push({
      type: "TEMPERATURE_HIGH",
      title: "HIGH TEMPERATURE ALERT",
      warehouse: warehouseDisplay,
      currentValue: `${sensor.currentTemperature}°C`,
      limit: `Maximum Allowed: ${sensor.temperatureHighThreshold}°C`,
      status: "TEMPERATURE IS TOO HIGH",
    });
  }

  /* TEMPERATURE LOW */
  if (
    sensor.currentTemperature !== undefined &&
    sensor.currentTemperature < sensor.temperatureLowThreshold
  ) {
    alerts.push({
      type: "TEMPERATURE_LOW",
      title: "LOW TEMPERATURE ALERT",
      warehouse: warehouseDisplay,
      currentValue: `${sensor.currentTemperature}°C`,
      limit: `Minimum Allowed: ${sensor.temperatureLowThreshold}°C`,
      status: "TEMPERATURE IS TOO LOW",
    });
  }

  /* HUMIDITY HIGH */
  if (
    sensor.currentHumidity !== undefined &&
    sensor.currentHumidity > sensor.humidityHighThreshold
  ) {
    alerts.push({
      type: "HUMIDITY_HIGH",
      title: "HIGH HUMIDITY ALERT",
      warehouse: warehouseDisplay,
      currentValue: `${sensor.currentHumidity}%`,
      limit: `Maximum Allowed: ${sensor.humidityHighThreshold}%`,
      status: "HUMIDITY IS TOO HIGH",
    });
  }

  /* HUMIDITY LOW */
  if (
    sensor.currentHumidity !== undefined &&
    sensor.currentHumidity < sensor.humidityLowThreshold
  ) {
    alerts.push({
      type: "HUMIDITY_LOW",
      title: "LOW HUMIDITY ALERT",
      warehouse: warehouseDisplay,
      currentValue: `${sensor.currentHumidity}%`,
      limit: `Minimum Allowed: ${sensor.humidityLowThreshold}%`,
      status: "HUMIDITY IS TOO LOW",
    });
  }

  // SOCKET EMIT
  emitSensorAlert({
    sensorId: sensor._id,
    warehouseName: warehouseDisplay,
    alerts,
    currentTemperature: sensor.currentTemperature,
    currentHumidity: sensor.currentHumidity,
  });

  return sensor;
};
export const updateSensorReadingService = async (
  id: string,
  temperature: number,
  humidity: number,
) => {
  const sensor = await Sensor.findById(id).populate("warehouseId");

  if (!sensor) {
    return null;
  }

  sensor.currentTemperature = temperature;
  sensor.currentHumidity = humidity;

  // Actual sensor data received
  // sensor.lastDataReceivedAt = new Date();

  // Actual communication received
  sensor.isOnline = true;

  await sensor.save();

  await SensorHistory.create({
    sensorId: sensor._id,

    warehouseId: (sensor.warehouseId as any)?._id,

    temperature: sensor.currentTemperature,

    humidity: sensor.currentHumidity,
  });

  return sensor;
};
export const deleteSensorService = async (id: string) => {
  return await Sensor.findByIdAndUpdate(
    id,
    {
      status: "INACTIVE",
      isOnline: false,
    },
    {
      new: true,
    },
  );
};
