import mongoose, { Types } from "mongoose";
import { VehicleLocationHistory } from "./src/models/VehicleLocationCoordinateHistory";

const MONGO_URI =
  "mongodb://172.16.34.109:27017/vehicle_monitoring_system";

// 👇 vehicleId
const VEHICLE_ID = new Types.ObjectId(
  "69eb9e61f230ee60c0d1bdc7"
);

const TOTAL_POINTS = 1000000;
const BATCH_SIZE = 10000;

// Route coordinates
const ROUTE = [
  [28.4797616, 77.1021683],
  [28.4815000, 77.1045000],
  [28.4840000, 77.1080000],
  [28.4870000, 77.1120000],
  [28.4910000, 77.1170000],
  [28.4960000, 77.1230000],
  [28.5020000, 77.1300000],
  [28.5090000, 77.1380000],
  [28.5170000, 77.1470000],
  [28.5260000, 77.1570000],
];

function interpolate(
  start: number,
  end: number,
  factor: number
) {
  return start + (end - start) * factor;
}

async function populateData() {
  try {
    await mongoose.connect(MONGO_URI);

    console.log("✅ MongoDB Connected");

    const startDate = new Date(
      "2026-05-11T00:00:00.000Z"
    );

    const endDate = new Date(
      "2026-05-12T23:59:59.000Z"
    );

    const totalTime =
      endDate.getTime() - startDate.getTime();

    let docs: any[] = [];

    for (let i = 0; i < TOTAL_POINTS; i++) {
      const routeIndex =
        i % (ROUTE.length - 1);

      const start = ROUTE[routeIndex];
      const end = ROUTE[routeIndex + 1];

      const factor = (i % 1000) / 1000;

      let latitude = interpolate(
        start[0],
        end[0],
        factor
      );

      let longitude = interpolate(
        start[1],
        end[1],
        factor
      );

      // realistic GPS drift
      latitude +=
        (Math.random() - 0.5) * 0.00002;

      longitude +=
        (Math.random() - 0.5) * 0.00002;

      const currentTime = new Date(
        startDate.getTime() +
          (i / TOTAL_POINTS) * totalTime
      );

      docs.push({
        vehicleId: VEHICLE_ID,

        deviceId: "863738072436505",

        time: currentTime,

        latitude: Number(
          latitude.toFixed(7)
        ),

        longitude: Number(
          longitude.toFixed(7)
        ),

        speed: Math.floor(
          20 + Math.random() * 80
        ),

        angle: Math.floor(
          Math.random() * 360
        ),

        ignition: true,

        source: "simulation",

        createdBy: "SYSTEM",

        createdLocalDateTime: currentTime,

        createdOffset: "+05:30",

        createdTimezone: "Asia/Calcutta",

        createdUtcDateTime: currentTime,

        createdAt: currentTime,
        updatedAt: currentTime,
      });

      if (docs.length >= BATCH_SIZE) {
        await VehicleLocationHistory.insertMany(
          docs,
          {
            ordered: false,
          }
        );

        console.log(
          `✅ Inserted ${i + 1} / ${TOTAL_POINTS}`
        );

        docs = [];
      }
    }

    if (docs.length > 0) {
      await VehicleLocationHistory.insertMany(
        docs,
        {
          ordered: false,
        }
      );
    }

    console.log(
      "🔥 10 LAKH DATA POINTS INSERTED"
    );

    process.exit(0);
  } catch (error) {
    console.error("❌ ERROR:", error);
    process.exit(1);
  }
}

populateData();