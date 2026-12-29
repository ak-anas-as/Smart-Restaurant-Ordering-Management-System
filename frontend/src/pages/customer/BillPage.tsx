import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { getBill } from "../../api/orderApi";
import { getErrorMessage } from "../../api/errors";
import { GST_PERCENT, RESTAURANT_NAME } from "../../config";
import { useAuth } from "../../context/AuthContext";
import { useTable } from "../../context/TableContext";
import type { Bill } from "../../types";

export default function BillPage() {
  const { table } = useTable();
  const { token } = useAuth();
  const location = useLocation();
  const justOrdered = (location.state as { justOrdered?: boolean } | null)
    ?.justOrdered;

  const [bill, setBill] = useState<Bill | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const tableNumber = table?.tableNumber;
  const qrToken = table?.qrToken;

  useEffect(() => {
    if (!tableNumber || !qrToken) return;

    getBill(tableNumber, qrToken)
      .then(setBill)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [tableNumber, qrToken]);

  if (!table) return <Navigate to="/" replace />;
  if (!token) return <Navigate to="/login" replace />;

  const now = new Date().toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <div className="min-h-screen bg-slate-50 pb-10">
      <header className="sticky top-0 z-10 flex items-center gap-3 bg-white px-4 py-4 shadow-sm">
        <Link to="/menu" className="text-xl text-slate-700">
          ←
        </Link>
        <div>
          <h1 className="font-bold text-slate-900">My Bill</h1>
          <p className="text-xs text-slate-500">Table {table.tableNumber}</p>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-4 px-4 pt-4">
        {justOrdered && (
          <div className="rounded-2xl bg-blue-600 p-4 text-white shadow">
            <p className="text-lg font-bold">Order placed ✅</p>
            <p className="text-sm text-blue-100">
              Your order has been sent to the kitchen.
            </p>
          </div>
        )}

        {loading && (
          <div className="py-16 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
            <p className="mt-3 text-slate-500">Loading your bill...</p>
          </div>
        )}

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        {bill && bill.orderCount === 0 && (
          <div className="py-16 text-center">
            <p className="text-5xl">🧾</p>
            <p className="mt-3 font-semibold text-slate-900">No orders yet</p>
            <p className="text-sm text-slate-500">
              Your bill will show up here after you order.
            </p>
            <Link
              to="/menu"
              className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white"
            >
              Browse menu
            </Link>
          </div>
        )}

        {bill && bill.orderCount > 0 && (
          <>
            <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
              <div className="text-center">
                <h2 className="text-lg font-bold text-slate-900">
                  {RESTAURANT_NAME}
                </h2>
                <p className="text-xs text-slate-500">
                  Table {bill.tableNumber} · {now}
                </p>
              </div>

              <div className="mt-4 border-t border-dashed border-slate-200 pt-3">
                {bill.items.map((item) => (
                  <div
                    key={item.name}
                    className="flex justify-between gap-3 py-1.5 text-sm"
                  >
                    <span className="text-slate-700">
                      {item.name}{" "}
                      <span className="text-slate-400">
                        × {item.quantity}
                      </span>
                    </span>
                    <span className="font-medium text-slate-900">
                      ₹{item.amount}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-3 space-y-1.5 border-t border-dashed border-slate-200 pt-3 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Item total</span>
                  <span>₹{bill.subtotal}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>GST ({GST_PERCENT}%)</span>
                  <span>₹{bill.gst}</span>
                </div>
              </div>

              <div className="mt-3 flex justify-between border-t border-slate-200 pt-3 text-lg font-bold text-slate-900">
                <span>Total</span>
                <span>₹{bill.total}</span>
              </div>

              <p className="mt-4 rounded-lg bg-blue-50 px-3 py-2 text-center text-xs font-medium text-blue-700">
                Payment pending · {bill.orderCount}{" "}
                {bill.orderCount === 1 ? "order" : "orders"} on this table
              </p>
            </section>

            <Link
              to="/menu"
              className="block rounded-xl border border-blue-600 bg-white py-3 text-center font-semibold text-blue-600"
            >
              + Order more
            </Link>
          </>
        )}
      </main>
    </div>
  );
}