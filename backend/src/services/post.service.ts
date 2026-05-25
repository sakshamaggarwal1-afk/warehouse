import Post from "../models/post.model";

const createPost =
  async (payload: any) => {
    const result =
      await Post.create(
        payload
      );

    return result;
  };

const getAllPosts =
  async () => {
    const result =
      await Post.find().sort({
        createdAt: -1,
      });

    return result;
  };

const updatePost =
  async (
    id: string,
    payload: any
  ) => {
    const result =
      await Post.findByIdAndUpdate(
        id,
        payload,
        {
          new: true,
        }
      );

    return result;
  };

const deletePost =
  async (id: string) => {
    const result =
      await Post.findByIdAndDelete(
        id
      );

    return result;
  };

export const PostService =
  {
    createPost,
    getAllPosts,
    updatePost,
    deletePost,
  };