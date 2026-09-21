import mongoose from "mongoose";

const sensorHistorySchema = new mongoose.Schema(
  {
    sensorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Sensor",
      required: true,
      index: true,
    },

    warehouseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Warehouse",
      required: true,
      index: true,
    },

    temperature: {
      type: Number,
      required: true,
    },

    humidity: {
      type: Number,
      required: true,
    },

    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

sensorHistorySchema.index({
  warehouseId: 1,
  sensorId: 1,
  createdAt: 1,
});

/*
 * Useful for sensor-specific history
 */
sensorHistorySchema.index({
  sensorId: 1,
  createdAt: 1,
});

export default mongoose.model("SensorHistory", sensorHistorySchema);
