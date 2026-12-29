import { api } from "./client";
import type { OrderStatus, TableOrder } from "../types";

export async function getKitchenOrders() {
  const { data } = await api.get<{
    success: boolean;
    count: number;
    orders: TableOrder[];
  }>("/kitchen/orders");
  return data.orders;
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  const { data } = await api.patch<{
    success: boolean;
    message: string;
    order: TableOrder;
  }>(`/kitchen/orders/${id}/status`, { status });
  return data.order;
}