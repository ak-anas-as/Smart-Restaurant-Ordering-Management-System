import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Admin aur kitchen ke pages /admin ya /kitchen se shuru hote hain
const isPanelPage = () =>
  window.location.pathname.startsWith("/admin") ||
  window.location.pathname.startsWith("/kitchen");

// Har request ke saath sahi token bhejo
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(
    isPanelPage() ? "accountToken" : "customerToken"
  );

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Token expire ho gaya to logout karke login page par bhejo
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message;
    const url: string = error.config?.url ?? "";

    // Login ki apni galti (galat password) par logout nahi karna
    if (url.includes("/account-auth/login")) {
      return Promise.reject(error);
    }

    if (status === 401 && isPanelPage()) {
      if (localStorage.getItem("accountToken")) {
        localStorage.removeItem("accountToken");
        localStorage.removeItem("accountData");
        window.location.href = "/admin-login";
      }
    } else if (
      status === 401 &&
      localStorage.getItem("customerToken") &&
      message !== "Invalid QR code"
    ) {
      localStorage.removeItem("customerToken");
      localStorage.removeItem("customerData");
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);