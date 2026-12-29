import type { AccountInfo } from "../api/accountApi";

export function getAccount(): AccountInfo | null {
  const token = localStorage.getItem("accountToken");
  const saved = localStorage.getItem("accountData");

  if (!token || !saved) return null;

  try {
    return JSON.parse(saved) as AccountInfo;
  } catch {
    return null;
  }
}

export function logoutAccount() {
  localStorage.removeItem("accountToken");
  localStorage.removeItem("accountData");
}