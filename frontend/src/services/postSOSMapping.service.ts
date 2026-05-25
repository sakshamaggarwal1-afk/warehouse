import api1 from "./apis/api1";

export const postSOSMappingService = {

  getMappings: () =>
    api1.get("/post-sos-mapping"),

  createMapping: (
    payload: Record<string, unknown>
  ) =>
    api1.post(
      "/post-sos-mapping",
      payload
    ),

  deleteMapping: (id: string) =>
    api1.del(
      `/post-sos-mapping/${id}`
    ),
};