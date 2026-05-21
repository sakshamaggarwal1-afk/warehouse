import { getIo } from "./index";

export const emitSOSAlert = (
  data: any
) => {
  const io = getIo();

  io.emit("newSOSAlert", data);
};

export const emitSOSResolved = (
  data: any
) => {
  const io = getIo();

  io.emit("sosResolved", data);
};