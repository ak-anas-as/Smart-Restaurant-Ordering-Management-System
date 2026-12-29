import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { Account } from "./models/account.model.js";
import { Customer } from "./models/customer.model.js";
import { Table } from "./models/table.model.js";

let io;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: { origin: "*" }
  });

  io.use(async (socket, next) => {
    try {
      const { token, kind, tableNumber, qrToken } = socket.handshake.auth ?? {};

      if (!token) {
        return next(new Error("Please login first"));
      }

      // Customer: apne table ke kamre me judta hai
      if (kind === "customer") {
        const decoded = jwt.verify(token, process.env.CUSTOMER_JWT_SECRET);

        const customer = await Customer.findById(decoded.id);
        if (!customer) {
          return next(new Error("Customer not found"));
        }

        const table = await Table.findOne({
          tableNumber,
          qrToken,
          isActive: true
        });
        if (!table) {
          return next(new Error("Invalid QR code"));
        }

        socket.roomName = `table:${table.tableNumber}`;
        return next();
      }

      // Admin ya kitchen: "panel" kamre me judta hai
      const decoded = jwt.verify(token, process.env.ACCOUNT_JWT_SECRET);

      const account = await Account.findById(decoded.id).select("-password");
      if (!account) {
        return next(new Error("Account not found"));
      }

      socket.roomName = "panel";
      next();
    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    socket.join(socket.roomName);
  });

  return io;
};

// Admin aur kitchen ko khabar
export const emitToPanel = (event, payload) => {
  if (io) {
    io.to("panel").emit(event, payload);
  }
};

// Ek table ke customers ko khabar
export const emitToTable = (tableNumber, event, payload) => {
  if (io) {
    io.to(`table:${tableNumber}`).emit(event, payload);
  }
};