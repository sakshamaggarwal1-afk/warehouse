import mongoose, { Schema } from "mongoose";

const sosSchema = new Schema(
  {
    warehouseId: {
      type: Schema.Types.ObjectId,
      ref: "Warehouse",
      required: true,
    },

    deviceId: {
      type: String,
      required: true,
      trim: true,
    },

    sosType: {
      type: String,
      enum: [
        "FIRE",
        "MEDICAL",
        "PANIC",
        "TERROR_ATTACK",
        "EMERGENCY",
      ],
      required: true,
    },

    message: {
      type: String,
      default: "",
      trim: true,
    },

    status: {
      type: String,
      enum: ["ACTIVE", "RESOLVED"],
      default: "ACTIVE",
    },

    resolvedAt: {
  type: Date,
  default: null,
},

resolvedBy: {
  type: String,
  default: null,
},
  },
  {
    timestamps: true,
  }
);

const SOS = mongoose.model(
  "SOS",
  sosSchema
);

export default SOS;