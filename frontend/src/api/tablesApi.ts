import { api } from "./client";

export interface TableItem {
  _id: string;
  tableNumber: number;
  qrToken: string;
  isActive: boolean;
}

export async function getTables() {
  const { data } = await api.get<{
    success: boolean;
    count: number;
    tables: TableItem[];
  }>("/tables");
  return data.tables;
}

export async function addTable(tableNumber: number) {
  const { data } = await api.post<{
    success: boolean;
    message: string;
    table: TableItem;
  }>("/tables/add", { tableNumber });
  return data.table;
}

export async function toggleTable(tableNumber: number) {
  const { data } = await api.patch<{ success: boolean; table: TableItem }>(
    `/tables/${tableNumber}/toggle`
  );
  return data.table;
}