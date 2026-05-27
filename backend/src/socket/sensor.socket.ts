import { getIo } from "./index";

export const emitSensorAlert = (
  data: any
) => {
  const io = getIo();

  io.emit("sensor:alert", data);
};