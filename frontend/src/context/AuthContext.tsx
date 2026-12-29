import { createContext, useContext, useState, type ReactNode } from "react";
import type { Customer } from "../types";

interface AuthState {
  customer: Customer | null;
  token: string | null;
  login: (token: string, customer: Customer) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("customerToken")
  );

  const [customer, setCustomer] = useState<Customer | null>(() => {
    const saved = localStorage.getItem("customerData");
    return saved ? JSON.parse(saved) : null;
  });

  const login = (newToken: string, newCustomer: Customer) => {
    localStorage.setItem("customerToken", newToken);
    localStorage.setItem("customerData", JSON.stringify(newCustomer));
    setToken(newToken);
    setCustomer(newCustomer);
  };

  const logout = () => {
    localStorage.removeItem("customerToken");
    localStorage.removeItem("customerData");
    setToken(null);
    setCustomer(null);
  };

  return (
    <AuthContext.Provider value={{ customer, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}