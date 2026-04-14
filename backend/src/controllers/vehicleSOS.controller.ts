import { Request, Response } from "express";
import mongoose from "mongoose";
import VehicleSOS from "../models/VehicleSOS";
import {
  emitVehicleSOSCreated,
  emitVehicleSOSClosed,
} from "../socket/vehicle.socket";

//create
export const createSOS = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { vehicleId } = req.body as { vehicleId: string };

    if (!vehicleId) {
      res.status(400).json({ message: "vehicleId is required" });
      return;
    }

    // check if already OPEN SOS exists
    const existingSOS = await VehicleSOS.findOne({
      vehicleId: new mongoose.Types.ObjectId(vehicleId),
      status: "OPEN",
    });

   if (existingSOS) {
  console.log("⚡ EXISTING SOS - EMITTING AGAIN");

  emitVehicleSOSCreated({
    sosId: existingSOS._id.toString(),
    vehicleId: existingSOS.vehicleId.toString(),
    createdAt: existingSOS.createdAt,
  });

  res.status(200).json(existingSOS);
  return;
}

    // create new SOS
    const sos = await VehicleSOS.create({
      vehicleId: new mongoose.Types.ObjectId(vehicleId),
    });
    console.log("🚨 EMITTING SOS CREATED");

    // emit socket event
    emitVehicleSOSCreated({
      sosId: sos._id.toString(),
      vehicleId: sos.vehicleId.toString(),
      createdAt: sos.createdAt,
    });

    res.status(201).json(sos);
  } catch (error: unknown) {
    console.error("CREATE SOS ERROR:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

//close
export const closeSOS = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    
    const userId = (req as any).user?.id as string;

    if (!id) {
      res.status(400).json({ message: "SOS id is required" });
      return;
    }
    

    const sos = await VehicleSOS.findByIdAndUpdate(
      id,
      {
        status: "CLOSED",
        closedAt: new Date(),
        closedBy: userId
          ? new mongoose.Types.ObjectId(userId)
          : null,
      },
      { new: true }
    );

    if (!sos) {
      res.status(404).json({ message: "SOS not found" });
      return;
    }

    // emit socket event
    emitVehicleSOSClosed({
      sosId: sos._id.toString(),
      vehicleId: sos.vehicleId.toString(),
      closedAt: sos.closedAt as Date,
      closedBy: sos.closedBy?.toString() || "",
    });

    res.status(200).json(sos);
  } catch (error: unknown) {
    console.error("CLOSE SOS ERROR:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};