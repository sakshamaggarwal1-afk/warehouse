import mongoose, { Schema } from "mongoose";

const postSOSMappingSchema =
  new Schema(
    {
      postId: {
        type: Schema.Types.ObjectId,
        ref: "Post",
        required: true,
      },

      sosConfigurations: [
  {
    sosType: {
      type: String,

      enum: [
        "FIRE",
        "MEDICAL",
        "PANIC",
        "TERROR_ATTACK",
        "EMERGENCY",
      ],
    },

    deviceId: {
      type: String,
      required: false,
    },
  },
],
    },
    {
      timestamps: true,
    }
  );

const PostSOSMapping =
  mongoose.model(
    "PostSOSMapping",
    postSOSMappingSchema
  );

export default PostSOSMapping;