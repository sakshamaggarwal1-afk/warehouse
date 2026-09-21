import mongoose from "mongoose";

import SensorHistory from "../models/sensor-history.model";
import Sensor from "../models/sensor.model";
import WarehouseSensorMapping from "../models/warehouseSensorMapping.model";

interface SensorAnalyticsParams {
  warehouseId?: string;
  sensorId?: string;
  from: string;
  to: string;
  page?: number;
  limit?: number;
}

export const getSensorAnalyticsService = async ({
  warehouseId,
  sensorId,
  from,
  to,
  page = 1,
  limit = 50,
}: SensorAnalyticsParams) => {
  /* --------------------------------------------------
     DATE VALIDATION
  -------------------------------------------------- */

  const fromDate = new Date(from);
  const toDate = new Date(to);

  if (Number.isNaN(fromDate.getTime()) || Number.isNaN(toDate.getTime())) {
    throw new Error("Invalid date range");
  }

  if (fromDate >= toDate) {
    throw new Error("From date must be earlier than to date");
  }

  /* --------------------------------------------------
     PAGINATION
  -------------------------------------------------- */

  const safePage = Math.max(Number(page) || 1, 1);

  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 200);

  const skip = (safePage - 1) * safeLimit;

  /* --------------------------------------------------
     SENSOR FILTER
  -------------------------------------------------- */

  let sensorIds: mongoose.Types.ObjectId[] = [];

  /*
   * If a warehouse is selected:
   *
   * Warehouse
   *    ↓
   * WarehouseSensorMapping
   *    ↓
   * Sensors
   */

  if (warehouseId) {
    if (!mongoose.Types.ObjectId.isValid(warehouseId)) {
      throw new Error("Invalid warehouseId");
    }

    const mappings = await WarehouseSensorMapping.find({
      warehouseId,
      isActive: true,
      status: "LINKED",
    }).select("sensorId");

    sensorIds = mappings.map((mapping) => mapping.sensorId);
  }

  /*
   * If a particular sensor is selected,
   * apply it on top of the warehouse filter.
   */

  if (sensorId) {
    if (!mongoose.Types.ObjectId.isValid(sensorId)) {
      throw new Error("Invalid sensorId");
    }

    const sensorObjectId = new mongoose.Types.ObjectId(sensorId);

    if (warehouseId) {
      const belongsToWarehouse = sensorIds.some((id) =>
        id.equals(sensorObjectId),
      );

      if (!belongsToWarehouse) {
        throw new Error("Sensor is not mapped to selected warehouse");
      }
    } else {
      sensorIds = [sensorObjectId];
    }
  }

  /* --------------------------------------------------
     BASE FILTER
  -------------------------------------------------- */

  const filter: any = {
    createdAt: {
      $gte: fromDate,
      $lte: toDate,
    },
  };

  /*
   * If warehouse is selected but has no mapped sensors,
   * return empty result instead of accidentally querying
   * all history.
   */

  if (warehouseId && sensorIds.length === 0) {
    return {
      summary: {
        totalRecords: 0,

        minTemperature: 0,
        maxTemperature: 0,
        avgTemperature: 0,

        minHumidity: 0,
        maxHumidity: 0,
        avgHumidity: 0,

        temperatureAboveLimit: 0,
        temperatureBelowLimit: 0,

        humidityAboveLimit: 0,
        humidityBelowLimit: 0,
      },

      timeline: [],

      comparison: [],

      records: [],

      pagination: {
        page: safePage,
        limit: safeLimit,
        totalRecords: 0,
        totalPages: 0,
      },
    };
  }

  if (sensorIds.length > 0) {
    filter.sensorId = {
      $in: sensorIds,
    };
  }

  /* --------------------------------------------------
     FETCH SENSOR CONFIGURATION
  -------------------------------------------------- */

  const sensorQuery: any = {};

  if (sensorIds.length > 0) {
    sensorQuery._id = {
      $in: sensorIds,
    };
  }

  const sensors = await Sensor.find(sensorQuery)
    .select(
      `
      sensorName
      sensorNumber
      temperatureHighThreshold
      temperatureLowThreshold
      humidityHighThreshold
      humidityLowThreshold
      warehouseId
      `,
    )
    .lean();

  const sensorMap = new Map(
    sensors.map((sensor: any) => [String(sensor._id), sensor]),
  );

  /* --------------------------------------------------
     TOTAL RECORDS
  -------------------------------------------------- */

  const totalRecords = await SensorHistory.countDocuments(filter);

  /* --------------------------------------------------
     SUMMARY AGGREGATION
  -------------------------------------------------- */

  const summaryResult = await SensorHistory.aggregate([
    {
      $match: filter,
    },

    {
      $group: {
        _id: null,

        totalRecords: {
          $sum: 1,
        },

        minTemperature: {
          $min: "$temperature",
        },

        maxTemperature: {
          $max: "$temperature",
        },

        avgTemperature: {
          $avg: "$temperature",
        },

        minHumidity: {
          $min: "$humidity",
        },

        maxHumidity: {
          $max: "$humidity",
        },

        avgHumidity: {
          $avg: "$humidity",
        },
      },
    },
  ]);

  const summaryBase = summaryResult[0] || {
    totalRecords: 0,

    minTemperature: 0,
    maxTemperature: 0,
    avgTemperature: 0,

    minHumidity: 0,
    maxHumidity: 0,
    avgHumidity: 0,
  };

  /* --------------------------------------------------
     THRESHOLD VIOLATIONS
  -------------------------------------------------- */

  const violationRecords = await SensorHistory.find(filter)
    .select("sensorId temperature humidity createdAt")
    .lean();

  let temperatureAboveLimit = 0;
  let temperatureBelowLimit = 0;

  let humidityAboveLimit = 0;
  let humidityBelowLimit = 0;

  for (const record of violationRecords) {
    const sensor = sensorMap.get(String(record.sensorId));

    if (!sensor) continue;

    if (record.temperature > sensor.temperatureHighThreshold) {
      temperatureAboveLimit++;
    }

    if (record.temperature < sensor.temperatureLowThreshold) {
      temperatureBelowLimit++;
    }

    if (record.humidity > sensor.humidityHighThreshold) {
      humidityAboveLimit++;
    }

    if (record.humidity < sensor.humidityLowThreshold) {
      humidityBelowLimit++;
    }
  }

  /* --------------------------------------------------
     HISTORICAL RECORDS
  -------------------------------------------------- */

  const records = await SensorHistory.find(filter)
    .sort({
      createdAt: 1,
    })
    .skip(skip)
    .limit(safeLimit)
    .lean();

  /* --------------------------------------------------
     FORMAT RECORDS
  -------------------------------------------------- */

  const formattedRecords = records.map((record: any) => {
    const sensor = sensorMap.get(String(record.sensorId));

    const temperatureAlert =
      sensor &&
      (record.temperature > sensor.temperatureHighThreshold ||
        record.temperature < sensor.temperatureLowThreshold);

    const humidityAlert =
      sensor &&
      (record.humidity > sensor.humidityHighThreshold ||
        record.humidity < sensor.humidityLowThreshold);

    return {
      id: record._id,

      dateTime: record.createdAt,

      sensorId: record.sensorId,

      sensorName: sensor?.sensorName || "Unknown Sensor",

      sensorNumber: sensor?.sensorNumber || "",

      temperature: record.temperature,

      humidity: record.humidity,

      status: temperatureAlert || humidityAlert ? "Alert" : "Normal",
    };
  });

  /* --------------------------------------------------
     TIMELINE
  -------------------------------------------------- */

  const timeline = await SensorHistory.find(filter)
    .sort({
      createdAt: 1,
    })
    .select("sensorId temperature humidity createdAt")
    .lean();

  /* --------------------------------------------------
     SENSOR COMPARISON
  -------------------------------------------------- */

  const comparisonResult = await SensorHistory.aggregate([
    {
      $match: filter,
    },

    {
      $group: {
        _id: "$sensorId",

        avgTemperature: {
          $avg: "$temperature",
        },

        maxTemperature: {
          $max: "$temperature",
        },

        minTemperature: {
          $min: "$temperature",
        },

        avgHumidity: {
          $avg: "$humidity",
        },

        maxHumidity: {
          $max: "$humidity",
        },

        minHumidity: {
          $min: "$humidity",
        },

        totalRecords: {
          $sum: 1,
        },
      },
    },
  ]);

  const comparison = comparisonResult.map((item: any) => {
    const sensor = sensorMap.get(String(item._id));

    return {
      sensorId: item._id,

      sensorName: sensor?.sensorName || "Unknown Sensor",

      sensorNumber: sensor?.sensorNumber || "",

      avgTemperature: Number(item.avgTemperature || 0),

      maxTemperature: Number(item.maxTemperature || 0),

      minTemperature: Number(item.minTemperature || 0),

      avgHumidity: Number(item.avgHumidity || 0),

      maxHumidity: Number(item.maxHumidity || 0),

      minHumidity: Number(item.minHumidity || 0),

      totalRecords: item.totalRecords || 0,
    };
  });

  /* --------------------------------------------------
     RETURN
  -------------------------------------------------- */

  return {
    summary: {
      totalRecords: summaryBase.totalRecords || 0,

      minTemperature: Number(summaryBase.minTemperature || 0),

      maxTemperature: Number(summaryBase.maxTemperature || 0),

      avgTemperature: Number(summaryBase.avgTemperature || 0),

      minHumidity: Number(summaryBase.minHumidity || 0),

      maxHumidity: Number(summaryBase.maxHumidity || 0),

      avgHumidity: Number(summaryBase.avgHumidity || 0),

      temperatureAboveLimit,

      temperatureBelowLimit,

      humidityAboveLimit,

      humidityBelowLimit,
    },

    timeline,

    comparison,

    records: formattedRecords,

    pagination: {
      page: safePage,

      limit: safeLimit,

      totalRecords,

      totalPages: Math.ceil(totalRecords / safeLimit),
    },
  };
};
