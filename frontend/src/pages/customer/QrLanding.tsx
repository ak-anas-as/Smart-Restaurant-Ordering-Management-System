import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { verifyTable } from "../../api/tableApi";
import { useAuth } from "../../context/AuthContext";
import { useTable } from "../../context/TableContext";

export default function QrLanding() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { setTable } = useTable();
  const { token } = useAuth();
  const [problem, setProblem] = useState<"invalid" | "server" | null>(null);

  const table = params.get("table");
  const qrToken = params.get("token");
  const missing = !table || !qrToken;

  useEffect(() => {
    if (!table || !qrToken) return;

    verifyTable(table, qrToken)
      .then((data) => {
        setTable({ tableNumber: data.tableNumber, qrToken });
        navigate(token ? "/menu" : "/login", { replace: true });
      })
      .catch((err) => {
        console.error("Table check failed:", err);

        const isWrongQr =
          axios.isAxiosError(err) && err.response?.status === 401;

        setProblem(isWrongQr ? "invalid" : "server");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table, qrToken]);

  const hasError = missing || problem !== null;

  const message = missing
    ? "Please scan the QR code placed on your table."
    : problem === "invalid"
    ? "This QR code is not valid. Please ask our staff for help."
    : "We could not reach the server. Please try again in a moment.";

  return (
    <div className="flex min-h-screen items-center justify-center bg-white p-6">
      <div className="w-full max-w-sm text-center">
        {hasError ? (
          <>
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-3xl">
              ⚠️
            </div>
            <h1 className="text-xl font-semibold text-slate-900">
              {problem === "server" ? "Connection problem" : "QR code problem"}
            </h1>
            <p className="mt-2 text-slate-500">{message}</p>

            {problem === "server" && (
              <button
                onClick={() => window.location.reload()}
                className="mt-5 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white"
              >
                Try again
              </button>
            )}
          </>
        ) : (
          <>
            <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
            <p className="text-slate-600">Checking your table...</p>
          </>
        )}
      </div>
    </div>
  );
}