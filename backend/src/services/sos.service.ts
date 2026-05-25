// import SOS from "../models/sos.model";

// const createSOS = async (
//   payload: any
// ) => {

//   const createdSOS =
//     await SOS.create(payload);

//   const result =
//     await SOS.findById(
//       createdSOS._id 
//     ).populate("postId");

//   return result;
// };

// const getAllSOS = async (
//   query: any
// ) => {
//   const result = await SOS.find(query)
//     .populate("postId")
//     .sort({ createdAt: -1 });

//   return result;
// };

// const resolveSOS = async (
//   id: string,
//   resolvedBy: string
// ) => {
//   const result =
//     await SOS.findByIdAndUpdate(
//       id,
//       {
//         status: "RESOLVED",

//         resolvedAt: new Date(),

//         resolvedBy,
//       },
//       {
//         new: true,
//       }
//     );

//   return result;
// };

// export const SOSService = {
//   createSOS,
//   getAllSOS,
//   resolveSOS,
// };

import SOS from "../models/sos.model";

const createSOS = async (
  payload: any
) => {

  const createdSOS =
    await SOS.create(payload);

  const result =
    await SOS.findById(
      createdSOS._id
    ).populate("postId");

  return result;
};

const getAllSOS = async (
  query: any
) => {
  const result = await SOS.find(query)
    .populate("postId")
    .sort({ createdAt: -1 });

  return result;
};

const resolveSOS = async (
  id: string,
  resolvedBy: string
) => {

  await SOS.findByIdAndUpdate(
    id,
    {
      status: "RESOLVED",

      resolvedAt: new Date(),

      resolvedBy,
    }
  );

  const result =
    await SOS.findById(id)
      .populate("postId");

  return result;
};

export const SOSService = {
  createSOS,
  getAllSOS,
  resolveSOS, 
};