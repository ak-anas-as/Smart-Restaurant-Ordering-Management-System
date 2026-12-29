import { useCallback, useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { getErrorMessage } from "../../api/errors";
import { getTableOrders } from "../../api/orderApi";
import { useAuth } from "../../context/AuthContext";
import { useTable } from "../../context/TableContext";
import { connectCustomerSocket } from "../../socket";
import type { OrderStatus, TableOrder } from "../../types";

const STEPS: OrderStatus[] = ["Placed", "Preparing", "Ready", "Served"];

const MESSAGES: Record<OrderStatus, string> = {
  Placed: "We have received your order.",
  Preparing: "Our chef is preparing your food.",
  Ready: "Your food is ready and on its way to your table.",
  Served: "Enjoy your meal!",
};

const timeLabel = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

export default function OrdersPage() {
  const { table } = useTable();
  const { token } = useAuth();

  const [orders, setOrders] = useState<TableOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [connected, setConnected] = useState(false);

  const tableNumber = table?.tableNumber;
  const qrToken = table?.qrToken;

  const loadOrders = useCallback(async () => {
    if (!tableNumber || !qrToken) return;

    try {
      setOrders(await getTableOrders(tableNumber, qrToken));
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [tableNumber, qrToken]);

  // Pehli baar orders laao
  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // Live connection: status badalte hi turant khabar
  useEffect(() => {
    if (!token || !tableNumber || !qrToken) return;

    const socket = connectCustomerSocket(token, tableNumber, qrToken);

    socket.on("connect", () => {
      setConnected(true);
      loadOrders(); // connection toota tha to chhoote hue badlav bhi aa jayein
    });
    socket.on("disconnect", () => setConnected(false));
    socket.on("connect_error", () => setConnected(false));

    socket.on("order:new", (order: TableOrder) => {
      setOrders((prev) =>
        prev.some((o) => o._id === order._id) ? prev : [order, ...prev]
      );
    });

    socket.on("order:updated", (order: TableOrder) => {
      setOrders((prev) =>
        prev.map((o) => (o._id === order._id ? order : o))
      );
    });

    return () => {
      socket.disconnect();
    };
  }, [token, tableNumber, qrToken, loadOrders]);

  if (!table) return <Navigate to="/" replace />;
  if (!token) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen bg-slate-50 pb-28">
      <header className="sticky top-0 z-10 flex items-center justify-between bg-white px-4 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <Link to="/menu" className="text-xl text-slate-700">
            ←
          </Link>
          <div>
            <h1 className="font-bold text-slate-900">My Orders</h1>
            <p className="text-xs text-slate-500">Table {table.tableNumber}</p>
          </div>
        </div>

        <span className="flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          <span
            className={`h-2 w-2 rounded-full ${
              connected ? "animate-pulse bg-blue-600" : "bg-blue-200"
            }`}
          />
          {connected ? "Live" : "Connecting..."}
        </span>
      </header>

      <main className="mx-auto max-w-2xl space-y-4 px-4 pt-4">
        {loading && (
          <div className="py-16 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
            <p className="mt-3 text-slate-500">Loading your orders...</p>
          </div>
        )}

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-5xl">🍽️</p>
            <p className="mt-3 font-semibold text-slate-900">No orders yet</p>
            <p className="text-sm text-slate-500">
              Your orders will show up here.
            </p>
            <Link
              to="/menu"
              className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white"
            >
              Browse menu
            </Link>
          </div>
        )}

        {orders.map((order) => {
          const current = STEPS.indexOf(order.status);

          return (
            <article
              key={order._id}
              className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100"
            >
              <div className="flex items-center justify-between">
                <p className="font-bold text-slate-900">
                  Order #{order._id.slice(-4).toUpperCase()}
                </p>
                <p className="text-xs text-slate-500">
                  {timeLabel(order.createdAt)}
                </p>
              </div>

              {/* Status tracker */}
              <div className="mt-5 flex items-start">
                {STEPS.map((step, i) => {
                  const done = i <= current;

                  return (
                    <div key={step} className="flex flex-1 flex-col items-center">
                      <div className="flex w-full items-center">
                        <div
                          className={`h-0.5 flex-1 ${
                            i === 0
                              ? "bg-transparent"
                              : i <= current
                              ? "bg-blue-600"
                              : "bg-blue-100"
                          }`}
                        />
                        <div
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            done
                              ? "bg-blue-600 text-white"
                              : "bg-white text-slate-400 ring-2 ring-blue-100"
                          } ${i === current ? "ring-4 ring-blue-200" : ""}`}
                        >
                          {i < current ? "✓" : i + 1}
                        </div>
                        <div
                          className={`h-0.5 flex-1 ${
                            i === STEPS.length - 1
                              ? "bg-transparent"
                              : i < current
                              ? "bg-blue-600"
                              : "bg-blue-100"
                          }`}
                        />
                      </div>
                      <span
                        className={`mt-2 text-[11px] font-semibold ${
                          done ? "text-blue-700" : "text-slate-400"
                        }`}
                      >
                        {step}
                      </span>
                    </div>
                  );
                })}
              </div>

              <p className="mt-4 rounded-lg bg-blue-50 px-3 py-2 text-center text-sm font-medium text-blue-700">
                {MESSAGES[order.status]}
              </p>

              <ul className="mt-4 divide-y divide-slate-100 text-sm">
                {order.items.map((item) => (
                  <li
                    key={item.foodId}
                    className="flex justify-between gap-3 py-2"
                  >
                    <span className="text-slate-700">
                      {item.name}{" "}
                      <span className="text-slate-400">× {item.quantity}</span>
                    </span>
                    <span className="font-medium text-slate-900">
                      ₹{item.price * item.quantity}
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </main>

      <div className="fixed inset-x-0 bottom-0 bg-white p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        <Link
          to="/bill"
          className="mx-auto block w-full max-w-2xl rounded-xl bg-blue-600 py-3.5 text-center font-semibold text-white transition hover:bg-blue-700"
        >
          View bill
        </Link>
      </div>
    </div>
  );
}