import { IVehicleLocation, VehicleLocation } from "../models/VehicleLocation";
import { emitVehicleLocationUpdate } from "../socket/vehicle.socket";

export class VehicleLocationService {
  async create(payload: Partial<IVehicleLocation>, actor: string): Promise<any> {
    const doc = new VehicleLocation(payload);
    doc.$locals.currentUser = actor;
    const saved = await doc.save();
    emitVehicleLocationUpdate({ vehicleId: String(saved.vehicleId), latitude: saved.latitude, longitude: saved.longitude, speed: saved.speed, ignition: saved.ignition, time: saved.time });
    return saved;
  }

  async list(filter: Record<string, unknown>, options: { skip: number; limit: number; sort: Record<string, 1 | -1> }) {
    const [items, total] = await Promise.all([
      VehicleLocation.find(filter).skip(options.skip).limit(options.limit).sort(options.sort),
      VehicleLocation.countDocuments(filter)
    ]);
    return { items, total };
  }
  

  latest(vehicleId: string) { return VehicleLocation.findOne({ vehicleId }).sort({ time: -1 }); }
}

export const vehicleLocationService = new VehicleLocationService();


// we have a new task where we need to creata socket connection basically  that check if the vehicle for sos and and also we need to get the latest data from vehicle location and this is a continuous connection so its real time and also on front we will show toast on the screen that will show on every route so we can use app.tsx  and additionaly one for thing we need to do is we need to make vehicle sos also that will have vehicleid ,created at , closedat , closedby