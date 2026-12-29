import { io, type Socket } from "socket.io-client";

// VITE_API_URL = http://localhost:8000/api/v1, hume sirf server ka address chahiye
const serverUrl = () => new URL(import.meta.env.VITE_API_URL).origin;

// Admin aur kitchen ke liye
export function connectPanelSocket(token: string): Socket {
  return io(serverUrl(), { auth: { token } });
}

// Customer ke liye (apne table ki khabar sunne ke liye)
export function connectCustomerSocket(
  token: string,
  tableNumber: number,
  qrToken: string
): Socket {
  return io(serverUrl(), {
    auth: { kind: "customer", token, tableNumber, qrToken },
  });
}