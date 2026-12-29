import { api } from "./client";

export type AccountRole = "admin" | "kitchen";

export interface AccountInfo {
  id: string;
  name: string;
  email: string;
  role: AccountRole;
}

export async function loginAccount(
  email: string,
  password: string,
  role: AccountRole
) {
  const { data } = await api.post<{
    success: boolean;
    message: string;
    token: string;
    account: AccountInfo;
  }>("/account-auth/login", { email, password, role });
  return data;
}