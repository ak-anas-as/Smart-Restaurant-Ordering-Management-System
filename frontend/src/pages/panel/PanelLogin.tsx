import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { loginAccount, type AccountRole } from "../../api/accountApi";
import { getErrorMessage } from "../../api/errors";
import { RESTAURANT_NAME } from "../../config";

export default function PanelLogin() {
  const navigate = useNavigate();
  const [role, setRole] = useState<AccountRole>("admin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      setError("Enter your email and password");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await loginAccount(email.trim(), password, role);

      localStorage.setItem("accountToken", data.token);
      localStorage.setItem("accountData", JSON.stringify(data.account));

      navigate(data.account.role === "admin" ? "/admin" : "/kitchen", {
        replace: true,
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-white lg:flex-row">
      {/* Left panel */}
      <div className="flex flex-col justify-center bg-gradient-to-br from-blue-600 via-blue-500 to-sky-400 px-8 py-12 text-white lg:w-1/2 lg:px-16">
        <span className="w-fit rounded-full bg-white/20 px-3 py-1 text-xs font-medium">
          Admin & Kitchen
        </span>
        <h1 className="mt-4 text-3xl font-bold lg:text-5xl">{RESTAURANT_NAME}</h1>
        <p className="mt-3 max-w-md text-blue-50">
          Manage orders, menu and tables from one place.
        </p>
      </div>

      {/* Form */}
      <div className="flex flex-1 items-center justify-center px-6 py-10">
        <form onSubmit={handleSubmit} className="w-full max-w-sm">
          <h2 className="text-2xl font-bold text-slate-900">Welcome back</h2>
          <p className="mt-1 text-sm text-slate-500">
            Choose your role and login to continue.
          </p>

          {/* Role tabs */}
          <div className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            {(["admin", "kitchen"] as AccountRole[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setRole(r);
                  setError("");
                }}
                className={`rounded-lg py-2 text-sm font-semibold capitalize transition ${
                  role === r
                    ? "bg-white text-blue-600 shadow"
                    : "text-slate-500"
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <label className="mt-5 block text-sm font-medium text-slate-700">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@restaurant.com"
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />

          <label className="mt-4 block text-sm font-medium text-slate-700">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />

          {error && (
            <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            {loading
              ? "Logging in..."
              : `Login as ${role === "admin" ? "Admin" : "Kitchen"}`}
          </button>
        </form>
      </div>
    </div>
  );
}