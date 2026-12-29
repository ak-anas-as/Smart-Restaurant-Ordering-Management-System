import { api } from "./client";
import type { OrderStatus } from "../types";

export interface DashboardData {
  stats: {
    todayOrders: number;
    todayRevenue: number;
    avgOrderValue: number;
    busyTables: number;
    totalTables: number;
  };
  week: { date: string; amount: number }[];
  topItems: { name: string; sold: number }[];
  recentOrders: {
    id: string;
    tableNumber: number;
    items: string;
    amount: number;
    status: OrderStatus;
    createdAt: string;
  }[];
}

export async function getDashboard() {
  const { data } = await api.get<DashboardData & { success: boolean }>(
    "/dashboard"
  );
  return data;
}