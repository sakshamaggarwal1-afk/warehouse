import mongoose, {
  Schema,
  Document,
} from 'mongoose'

export enum AlertType {
  TEMPERATURE_HIGH = 'TEMPERATURE_HIGH',
  TEMPERATURE_LOW = 'TEMPERATURE_LOW',
  HUMIDITY_HIGH = 'HUMIDITY_HIGH',
  HUMIDITY_LOW = 'HUMIDITY_LOW',
}

export interface IAlert
  extends Document {
   sensorId: mongoose.Types.ObjectId

  warehouseId?: mongoose.Types.ObjectId

  warehouseName?: string

  deviceId?: string

  sensorNumber?: string

  type: AlertType

  message: string

  currentValue: number

  thresholdValue: number

  isResolved: boolean
}

const alertSchema =
  new Schema<IAlert>(
    {
      sensorId: {
        type: Schema.Types.ObjectId,
        ref: 'Sensor',
        required: true,
      },

      warehouseId: {
        type: Schema.Types.ObjectId,
        ref: 'Warehouse',
      },

      type: {
        type: String,
        enum: Object.values(AlertType),
        required: true,
      },

      message: {
        type: String,
        required: true,
      },
      warehouseName: {
        type: String,
        },

        deviceId: {
        type: String,
        },

        sensorNumber: {
        type: String,
        },

      currentValue: {
        type: Number,
        required: true,
      },

      thresholdValue: {
        type: Number,
        required: true,
      },

      isResolved: {
        type: Boolean,
        default: false,
      },
    },
    {
      timestamps: true,
    }
  )

export default mongoose.model<IAlert>(
  'Alert',
  alertSchema
)