import { Server } from "socket.io";
import { Server as HttpServer } from "http";

let io: Server;

export const initSocket = (server: HttpServer): Server => {
  io = new Server(server, {
    cors: {
      origin: "*",
    },
  });

  io.on("connection", (socket) => {
    console.log("✅ Client connected:", socket.id);
  });

  return io;
};

export const getIo = (): Server => {
  if (!io) {
    throw new Error("Socket not initialized");
  }
  return io;
};