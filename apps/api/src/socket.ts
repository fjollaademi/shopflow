import { Server } from "socket.io";
import type { Server as HttpServer } from "http";
import jwt from "jsonwebtoken";
import type { AuthPayload } from "./middleware/auth.js";

let io: Server | null = null;

export function initSocket(server: HttpServer) {
  io = new Server(server, { cors: { origin: "*" } });

  // Autentikim me JWT gjatë lidhjes
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token as string;
      socket.data.user = jwt.verify(token, process.env.JWT_SECRET!) as AuthPayload;
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    const { id, role } = socket.data.user as AuthPayload;
    socket.join(`user:${id}`);
    if (role === "admin") socket.join("admins");
  });
}

export function emitToUser(userId: string, event: string, data: unknown) {
  io?.to(`user:${userId}`).emit(event, data);
}

export function emitToAdmins(event: string, data: unknown) {
  io?.to("admins").emit(event, data);
}
