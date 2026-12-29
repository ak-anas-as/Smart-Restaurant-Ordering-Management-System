import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../../api/errors";
import { getKitchenOrders, updateOrderStatus } from "../../api/kitchenApi";
import { RESTAURANT_NAME } from "../../config";
import { connectPanelSocket } from "../../socket";
import type { OrderStatus, TableOrder } from "../../types";
import { logoutAccount } from "../../utils/accountSession";

const NEXT_STATUS: Record<OrderStatus, OrderStatus> = {
  Placed: "Preparing",
  Preparing: "Ready",
  Ready: "Served",
  Served: "Served",
};

const COLUMNS: {
  status: OrderStatus;
  title: string;
  hint: string;
  button: string;
}[] = [
  { status: "Placed", title: "New", hint: "New order", button: "Start Preparing" },
  { status: "Preparing", title: "Preparing", hint: "In progress", button: "Mark Ready" },
  { status: "Ready", title: "Ready", hint: "Ready to serve", button: "Mark Served" },
];

const LATE_AFTER_SECONDS = 10 * 60;

const elapsedSeconds = (iso: string, now: number) =>
  Math.max(0, Math.floor((now - new Date(iso).getTime()) / 1000));

const formatTimer = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
};

export default function KitchenPage() {
  const [orders, setOrders] = useState<TableOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const loadOrders = useCallback(async () => {
    try {
      setOrders(await getKitchenOrders());
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  // Pehli baar orders laao
  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // Live connection: naya order ya status badalte hi turant khabar
  useEffect(() => {
    const token = localStorage.getItem("accountToken");
    if (!token) return;

    const socket = connectPanelSocket(token);

    socket.on("connect", () => {
      setConnected(true);
      loadOrders(); // connection toota tha to chhoote hue orders bhi aa jayein
    });
    socket.on("disconnect", () => setConnected(false));
    socket.on("connect_error", () => setConnected(false));

    socket.on("order:new", (order: TableOrder) => {
      setOrders((prev) =>
        prev.some((o) => o._id === order._id) ? prev : [...prev, order]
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
  }, [loadOrders]);

  // Har second clock aur timers chalte rahein
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const advance = async (order: TableOrder) => {
    setBusyId(order._id);

    try {
      const updated = await updateOrderStatus(
        order._id,
        NEXT_STATUS[order.status]
      );
      setOrders((prev) =>
        prev.map((o) => (o._id === updated._id ? updated : o))
      );
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-h-screen bg-blue-50">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 bg-blue-600 px-4 py-4 text-white shadow sm:px-8">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-xl font-bold">👨‍🍳 Kitchen</h1>
            <p className="text-sm text-blue-100">{RESTAURANT_NAME}</p>
          </div>

          <span className="flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
            <span
              className={`h-2 w-2 rounded-full ${
                connected ? "animate-pulse bg-white" : "bg-white/40"
              }`}
            />
            {connected ? "Live" : "Reconnecting..."}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden font-mono text-base font-semibold sm:block">
            {new Date(now).toLocaleTimeString("en-IN", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            })}
          </span>
          <Link
            to="/admin-login"
            onClick={logoutAccount}
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-blue-600"
          >
            Logout
          </Link>
        </div>
      </header>

      {error && (
        <p className="mx-4 mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600 sm:mx-8">
          {error}
        </p>
      )}

      {loading ? (
        <p className="py-20 text-center text-slate-500">Loading orders...</p>
      ) : (
        <main className="grid items-start gap-6 p-4 sm:p-8 lg:grid-cols-3">
          {COLUMNS.map((col) => {
            const colOrders = orders.filter((o) => o.status === col.status);

            return (
              <section key={col.status}>
                <div className="mb-4 flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm ring-1 ring-blue-100">
                  <h2 className="text-lg font-bold text-blue-700">{col.title}</h2>
                  <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-blue-600 px-2 text-sm font-bold text-white">
                    {colOrders.length}
                  </span>
                </div>

                <div className="space-y-4">
                  {colOrders.length === 0 && (
                    <p className="rounded-2xl border border-dashed border-blue-200 py-12 text-center text-sm text-slate-400">
                      No orders
                    </p>
                  )}

                  {colOrders.map((order) => {
                    const secs = elapsedSeconds(order.createdAt, now);
                    const late = secs >= LATE_AFTER_SECONDS;
                    const totalItems = order.items.reduce(
                      (n, i) => n + i.quantity,
                      0
                    );

                    return (
                      <article
                        key={order._id}
                        className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm"
                      >
                        <div className="flex items-center justify-between bg-blue-600 px-4 py-3 text-white">
                          <div>
                            <p className="text-lg font-bold leading-tight">
                              Table {order.tableNumber}
                            </p>
                            <p className="text-xs text-blue-100">
                              #{order._id.slice(-4).toUpperCase()} · {totalItems}{" "}
                              {totalItems === 1 ? "item" : "items"}
                            </p>
                          </div>

                          <div className="text-right">
                            <p
                              className={`rounded-md px-2 py-0.5 font-mono text-lg font-bold ${
                                late ? "bg-white text-blue-600" : "text-white"
                              }`}
                            >
                              {formatTimer(secs)}
                            </p>
                            <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-blue-100">
                              {late ? "Running late" : col.hint}
                            </p>
                          </div>
                        </div>

                        <ul className="divide-y divide-blue-50 px-4">
                          {order.items.map((item) => (
                            <li
                              key={item.foodId}
                              className="flex items-center gap-3 py-3"
                            >
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 font-bold text-blue-700">
                                {item.quantity}
                              </span>
                              <span className="font-medium text-slate-800">
                                {item.name}
                              </span>
                            </li>
                          ))}
                        </ul>

                        <div className="px-4 pb-4 pt-1">
                          <button
                            onClick={() => advance(order)}
                            disabled={busyId === order._id}
                            className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                          >
                            {busyId === order._id ? "Updating..." : col.button}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </main>
      )}
    </div>
  );
}