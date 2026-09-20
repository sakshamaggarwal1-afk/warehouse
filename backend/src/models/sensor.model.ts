import mongoose, { Schema, Document } from "mongoose";

export enum SensorStatus {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  MAINTENANCE = "MAINTENANCE",
  FAULTY = "FAULTY",
}

export interface ISensor extends Document {
  sensorName: string;

  sensorNumber: string;

  imeiNumber: string;

  warehouseId: mongoose.Types.ObjectId;

  temperatureHighThreshold: number;
  temperatureLowThreshold: number;

  humidityHighThreshold: number;
  humidityLowThreshold: number;

  currentTemperature?: number;

  currentHumidity?: number;

  status: SensorStatus;

  isOnline: boolean;

  remarks?: string;
  isLinked: boolean;

  createdBy: string;
  modifiedBy?: string;
  lastDataReceivedAt?: Date;
  createdLocalDateTime: Date;
  modifiedLocalDateTime?: Date;

  createdUtcDateTime: Date;
  modifiedUtcDateTime?: Date;

  createdTimezone: string;
  modifiedTimezone?: string;
  reportingIntervalMinutes: number;
  communicationGraceMinutes: number;
  // lastDataReceivedAt?: Date;
  createdOffset: string;
  modifiedOffset?: string;
}

const sensorSchema = new Schema<ISensor>(
  {
    sensorName: {
      type: String,
      required: true,
      trim: true,
    },

    sensorNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },

    imeiNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    warehouseId: {
      type: Schema.Types.ObjectId,
      ref: "Warehouse",
      default: null,
    },
    isLinked: {
      type: Boolean,
      default: false,
    },

    temperatureHighThreshold: {
      type: Number,
      required: true,
    },
    lastDataReceivedAt: {
      type: Date,
    },
    temperatureLowThreshold: {
      type: Number,
      required: true,
    },
    reportingIntervalMinutes: {
      type: Number,
      required: true,
      default: 15,
      min: 1,
    },

    communicationGraceMinutes: {
      type: Number,
      required: true,
      default: 5,
      min: 0,
    },

    humidityHighThreshold: {
      type: Number,
      required: true,
    },

    humidityLowThreshold: {
      type: Number,
      required: true,
    },

    currentTemperature: {
      type: Number,
      default: 0,
    },

    currentHumidity: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: Object.values(SensorStatus),
      default: SensorStatus.ACTIVE,
      index: true,
    },

    isOnline: {
      type: Boolean,
      default: true,
    },

    remarks: {
      type: String,
      trim: true,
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
  },
);

const Sensor = mongoose.model<ISensor>("Sensor", sensorSchema);

export default Sensor;
