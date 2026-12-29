import { api } from "./client";

export async function verifyTable(table: string, token: string) {
  const { data } = await api.get<{ success: boolean; tableNumber: number }>(
    "/tables/verify",
    { params: { table, token } }
  );
  return data;
}