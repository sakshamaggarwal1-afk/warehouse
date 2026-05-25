import mongoose, {
  Schema,
} from "mongoose";

const postSchema =
  new Schema(
    {
      postNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true,
      },

      postName: {
        type: String,
        required: true,
        trim: true,
      },

      latitude: {
        type: Number,
        required: true,
      },

      longitude: {
        type: Number,
        required: true,
      },
    },
    {
      timestamps: true,
    }
  );

const Post =
  mongoose.model(
    "Post",
    postSchema
  );

export default Post;