import SOS from "../models/sos.model";

const createSOS = async (
  payload: any
) => {
  const result =
    await SOS.create(payload);

  return result;
};

const getAllSOS = async (
  query: any
) => {
  const result = await SOS.find(query)
    .populate("warehouseId")
    .sort({ createdAt: -1 });

  return result;
};

const resolveSOS = async (
  id: string
) => {
  const result =
    await SOS.findByIdAndUpdate(
      id,
      {
        status: "RESOLVED",
        resolvedAt: new Date(),
      },
      {
        new: true,
      }
    );

  return result;
};

export const SOSService = {
  createSOS,
  getAllSOS,
  resolveSOS,
};