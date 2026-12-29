import { api } from "./client";
import type { Bill, PaymentMethod, TableOrder } from "../types";

interface PlaceOrderPayload {
  tableNumber: number;
  token: string;
  items: { foodId: string; quantity: number }[];
  paymentMethod: PaymentMethod;
}

export async function placeOrder(payload: PlaceOrderPayload) {
  const { data } = await api.post<{
    success: boolean;
    message: string;
    order: TableOrder;
  }>("/table-orders/place", payload);
  return data;
};

export async function getBill(tableNumber: number, token: string) {
  const { data } = await api.get<Bill & { success: boolean }>(
    "/table-orders/bill",
    { params: { tableNumber, token } }
  );
  return data;
};

export async function getTableOrders(tableNumber: number, token: string) {
  const { data } = await api.get<{
    success: boolean;
    count: number;
    orders: TableOrder[];
  }>("/table-orders/orders", { params: { tableNumber, token } });
  return data.orders;
}