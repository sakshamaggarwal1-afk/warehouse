// models/warehouseSensorMapping.model.ts

import mongoose, { Schema, Document } from 'mongoose'

export enum WarehouseSensorMappingStatus {
  LINKED = 'LINKED',
  UNLINKED = 'UNLINKED',
}

export interface IWarehouseSensorMapping
  extends Document {
  warehouseId: mongoose.Types.ObjectId

  sensorId: mongoose.Types.ObjectId

  status: WarehouseSensorMappingStatus

  isActive: boolean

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

const warehouseSensorMappingSchema =
  new Schema<IWarehouseSensorMapping>(
    {
      warehouseId: {
        type: Schema.Types.ObjectId,
        ref: 'Warehouse',
        required: true,
      },

      sensorId: {
        type: Schema.Types.ObjectId,
        ref: 'Sensor',
        required: true,
       
      },

      status: {
        type: String,
        enum: Object.values(
          WarehouseSensorMappingStatus
        ),
        default:
          WarehouseSensorMappingStatus.LINKED,
      },

      isActive: {
        type: Boolean,
        default: true,
      },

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

const WarehouseSensorMapping =
  mongoose.model<IWarehouseSensorMapping>(
    'WarehouseSensorMapping',
    warehouseSensorMappingSchema
  )

export default WarehouseSensorMapping