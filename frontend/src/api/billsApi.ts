import { api } from "./client";

export interface BillLine {
  name: string;
  price: number;
  quantity: number;
}

export interface TableBill {
  id: string;
  tableNumber: number;
  lines: BillLine[];
  method: "counter" | "online";
  status: "Pending" | "Paid";
  orderCount: number;
  time: string;
}

export async function getBills() {
  const { data } = await api.get<{
    success: boolean;
    pending: TableBill[];
    paid: TableBill[];
  }>("/bills");
  return data;
}

export async function markTablePaid(tableNumber: number) {
  await api.patch(`/bills/table/${tableNumber}/pay`);
}