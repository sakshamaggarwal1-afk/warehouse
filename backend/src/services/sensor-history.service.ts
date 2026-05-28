import SensorHistory from '../models/sensor-history.model'

export const getSensorAnalyticsService =
  async (
    sensorId: string,
    from: string,
    to: string
  ) => {
    const data = await SensorHistory.find({
      sensorId,

      createdAt: {
        $gte: new Date(from),
        $lte: new Date(to),
      },
    }).sort({
      createdAt: 1,
    })

    const temperatures: number[] = data.map(
      (x) => Number(x.temperature || 0)
    )

    const humidity: number[] = data.map(
      (x) => Number(x.humidity || 0)
    )

    return {
      totalRecords: data.length,

      minTemperature:
        temperatures.length > 0
          ? Math.min(...temperatures)
          : 0,

      maxTemperature:
        temperatures.length > 0
          ? Math.max(...temperatures)
          : 0,

      avgTemperature:
        temperatures.length > 0
          ? temperatures.reduce(
              (a: number, b: number) =>
                a + b,
              0
            ) / temperatures.length
          : 0,

      minHumidity:
        humidity.length > 0
          ? Math.min(...humidity)
          : 0,

      maxHumidity:
        humidity.length > 0
          ? Math.max(...humidity)
          : 0,

      avgHumidity:
        humidity.length > 0
          ? humidity.reduce(
              (a: number, b: number) =>
                a + b,
              0
            ) / humidity.length
          : 0,

      timeline: data,
    }
  }