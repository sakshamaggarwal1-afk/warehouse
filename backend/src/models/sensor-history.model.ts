import mongoose from 'mongoose'

const sensorHistorySchema =
  new mongoose.Schema(
    {
      sensorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Sensor',
      },

      warehouseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Warehouse',
      },

      temperature: Number,

      humidity: Number,

      createdAt: {
        type: Date,
        default: Date.now,
      },
    },
    {
      timestamps: true,
    }
  )

export default mongoose.model(
  'SensorHistory',
  sensorHistorySchema
)