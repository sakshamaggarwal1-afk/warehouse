import PostSOSMapping from "../models/postSOSMapping.model";

const saveMapping = async (
  payload: any
) => {

  const existing =
    await PostSOSMapping.findOne({
      postId: payload.postId,
    });

if (existing) {

  if (
    payload.sosConfigurations
  ) {

    existing.sosConfigurations =
      payload.sosConfigurations;
  }

  await existing.save();

  return existing.populate(
    "postId"
  );
}

  const result =
    await PostSOSMapping.create(
      payload
    );

  return result.populate("postId");
};

const getMappings =
  async () => {

    return PostSOSMapping.find()
      .populate("postId");
  };

export const PostSOSMappingService =
  {
    saveMapping,
    getMappings,
  };