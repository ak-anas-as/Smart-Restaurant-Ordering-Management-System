import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { sendOtp, verifyOtp } from "../../api/authApi";
import { getErrorMessage } from "../../api/errors";
import { useAuth } from "../../context/AuthContext";
import { useTable } from "../../context/TableContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const { table } = useTable();
  const { token, login } = useAuth();

  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [demoOtp, setDemoOtp] = useState("");

  // QR scan kiye bina yahan aaye to wapas bhej do
  if (!table) return <Navigate to="/" replace />;
  // Pehle se login hai to menu par bhej do
  if (token) return <Navigate to="/menu" replace />;

  const handleSendOtp = async (e: FormEvent) => {
    e.preventDefault();

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Enter a valid 10 digit mobile number");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await sendOtp(phone);
      setDemoOtp(result.demoOtp ?? "");
      setOtp("");
      setStep("otp");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();

    if (otp.length !== 6) {
      setError("Enter the 6 digit OTP");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await verifyOtp(phone, otp);
      login(data.token, data.customer);
      navigate("/menu", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-blue-600">
      <div className="px-6 pb-14 pt-12 text-white">
        <span className="rounded-full bg-white/20 px-3 py-1 text-sm font-medium">
          Table {table.tableNumber}
        </span>
        <h1 className="mt-4 text-3xl font-bold">Welcome 👋</h1>
        <p className="mt-2 text-blue-100">
          Login with your mobile number to order from your table.
        </p>
      </div>

      <div className="flex-1 rounded-t-3xl bg-white px-6 pt-8">
        <div className="mx-auto w-full max-w-sm">
          {step === "phone" ? (
            <form onSubmit={handleSendOtp}>
              <label className="text-sm font-medium text-slate-700">
                Mobile number
              </label>
              <div className="mt-2 flex items-center rounded-xl border border-slate-300 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100">
                <span className="border-r border-slate-300 px-3 text-slate-500">
                  +91
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  placeholder="10 digit number"
                  className="w-full rounded-r-xl px-3 py-3 outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-5 w-full rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                {loading ? "Sending..." : "Send OTP"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp}>
              <p className="text-sm text-slate-600">OTP sent to +91 {phone}</p>

              {demoOtp && (
                <div className="mt-3 rounded-xl bg-blue-50 px-4 py-3 text-center">
                  <p className="text-xs font-medium text-blue-700">
                    Demo mode: your OTP is
                  </p>
                  <p className="mt-1 text-2xl font-bold tracking-[0.3em] text-bl
                  ue-700">
                    {demoOtp}
                  </p>
                </div>
              )}

              <label className="mt-4 block text-sm font-medium text-slate-700">
                Enter OTP
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="------"
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3 text-center text-xl tracking-[0.5em] outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />

              <button
                type="submit"
                disabled={loading}
                className="mt-5 w-full rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                {loading ? "Verifying..." : "Verify & Continue"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep("phone");
                  setError("");
                }}
                className="mt-3 w-full text-sm font-medium text-blue-600"
              >
                Change number
              </button>
            </form>
          )}

          {error && (
            <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}