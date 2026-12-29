import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import type { AccountRole } from "../api/accountApi";
import { getAccount } from "../utils/accountSession";

export function RequireRole({
  role,
  children,
}: {
  role: AccountRole;
  children: ReactNode;
}) {
  const account = getAccount();

  // Login nahi hai
  if (!account) return <Navigate to="/admin-login" replace />;

  // Galat role (jaise kitchen wala /admin kholne ki koshish kare)
  if (account.role !== role) {
    return (
      <Navigate to={account.role === "admin" ? "/admin" : "/kitchen"} replace />
    );
  }

  return <>{children}</>;
}