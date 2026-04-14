import { getIo } from "./index";


export const emitVehicleLocationUpdate = (payload: {
  vehicleId: string;
  latitude: number;
  longitude: number;
  speed: number;
  ignition: boolean;
  time: Date;
}): void => {
  const io = getIo();
  io.emit("vehicleLocationUpdate", payload);
};

// SOS Cretaed
export const emitVehicleSOSCreated = (payload: {
  sosId: string;
  vehicleId: string;
  createdAt: Date;
}): void => {
  const io = getIo();
  console.log("🔥 EMIT vehicle:sos:created", payload);
  io.emit("vehicle:sos:created", payload);
};

// SOS CLOSED
 
export const emitVehicleSOSClosed = (payload: {
  sosId: string;
  vehicleId: string;
  closedAt: Date;
  closedBy: string;
}): void => {
  const io = getIo();
  io.emit("vehicle:sos:closed", payload);
};
