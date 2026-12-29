import { api } from "./client";
import type { Customer } from "../types";

export async function sendOtp(phone: string) {
  const { data } = await api.post<{
    success: boolean;
    message: string;
    demoOtp?: string;
  }>(
    "/customer-auth/send-otp",
    { phone }
  );
  return data;
}

export async function verifyOtp(phone: string, otp: string) {
  const { data } = await api.post<{
    success: boolean;
    message: string;
    token: string;
    customer: Customer;
  }>("/customer-auth/verify-otp", { phone, otp });
  return data;
}