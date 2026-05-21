import mongoose, { Schema, Document } from 'mongoose'

export enum WarehouseStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  MAINTENANCE = 'MAINTENANCE',
  EMERGENCY = 'EMERGENCY',
}

export interface IWarehouse extends Document {
  warehouseNumber: string

  warehouseName: string

  warehouseType?: string

  length: number
  width: number
  height: number

  totalArea?: number
  totalVolume?: number

  address?: string
  city?: string
  state?: string
  country?: string
  pincode?: string

  status: WarehouseStatus

  isActive: boolean

  remarks?: string

  linkedSensorIds?: mongoose.Types.ObjectId[]

  linkedSOSDeviceIds?: mongoose.Types.ObjectId[]

  linkedWarehouseIds?: mongoose.Types.ObjectId[]

  createdBy: string
  modifiedBy?: string

  createdLocalDateTime: Date
  modifiedLocalDateTime?: Date

  createdUtcDateTime: Date
  modifiedUtcDateTime?: Date

  createdTimezone: string
  modifiedTimezone?: string

  createdOffset: string
  modifiedOffset?: string
}

const warehouseSchema = new Schema<IWarehouse>(
  {
    warehouseNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },

    warehouseName: {
      type: String,
      required: true,
      trim: true,
    },

    warehouseType: {
      type: String,
      trim: true,
    },

    length: {
      type: Number,
      required: true,
    },

    width: {
      type: Number,
      required: true,
    },

    height: {
      type: Number,
      required: true,
    },

    totalArea: {
      type: Number,
    },

    totalVolume: {
      type: Number,
    },

    address: {
      type: String,
      trim: true,
    },

    city: {
      type: String,
      trim: true,
    },

    state: {
      type: String,
      trim: true,
    },

    country: {
      type: String,
      trim: true,
      default: 'India',
    },

    pincode: {
      type: String,
      trim: true,
    },

    status: {
      type: String,
      enum: Object.values(WarehouseStatus),
      default: WarehouseStatus.ACTIVE,
      index: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    remarks: {
      type: String,
      trim: true,
    },

    linkedSensorIds: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Sensor',
      },
    ],

    linkedSOSDeviceIds: [
      {
        type: Schema.Types.ObjectId,
        ref: 'SOSDevice',
      },
    ],

    linkedWarehouseIds: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Warehouse',
      },
    ],

    createdBy: {
      type: String,
      required: true,
      trim: true,
    },

    modifiedBy: {
      type: String,
      trim: true,
    },

    createdLocalDateTime: {
      type: Date,
      required: true,
    },

    modifiedLocalDateTime: {
      type: Date,
    },

    createdUtcDateTime: {
      type: Date,
      required: true,
    },

    modifiedUtcDateTime: {
      type: Date,
    },

    createdTimezone: {
      type: String,
      required: true,
    },

    modifiedTimezone: {
      type: String,
    },

    createdOffset: {
      type: String,
      required: true,
    },

    modifiedOffset: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
)

warehouseSchema.pre('save', function (next) {
  if (this.length && this.width) {
    this.totalArea = this.length * this.width
  }

  if (this.length && this.width && this.height) {
    this.totalVolume = this.length * this.width * this.height
  }

  next()
})


const Warehouse = mongoose.model<IWarehouse>(
  'Warehouse',
  warehouseSchema
)

export default Warehouse