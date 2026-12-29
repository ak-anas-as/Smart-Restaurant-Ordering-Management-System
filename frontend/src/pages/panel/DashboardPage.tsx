import { useCallback, useEffect, useState } from "react";
import { getDashboard, type DashboardData } from "../../api/dashboardApi";
import { getErrorMessage } from "../../api/errors";
import { connectPanelSocket } from "../../socket";

const STATUS_STYLE: Record<string, string> = {
  Placed: "bg-blue-600 text-white",
  Preparing: "bg-blue-100 text-blue-700",
  Ready: "bg-white text-blue-600 ring-1 ring-blue-600",
  Served: "bg-slate-100 text-slate-500",
};

const money = (n: number) => `₹${n.toLocaleString("en-IN")}`;

const timeAgo = (iso: string, now: number) => {
  const mins = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60_000));
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  return `${Math.floor(hrs / 24)} d ago`;
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(async () => {
    try {
      setData(await getDashboard());
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Naya order, status badlav ya payment: numbers turant badlein
  useEffect(() => {
    const token = localStorage.getItem("accountToken");
    if (!token) return;

    const socket = connectPanelSocket(token);
    socket.on("order:new", load);
    socket.on("order:updated", load);
    socket.on("bill:paid", load);

    return () => {
      socket.disconnect();
    };
  }, [load]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const header = (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
      <p className="text-sm text-slate-500">{today}</p>
    </div>
  );

  if (error) {
    return (
      <div className="space-y-6">
        {header}
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          {error}
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        {header}
        <p className="py-16 text-center text-slate-500">Loading dashboard...</p>
      </div>
    );
  }

  const { stats, week, topItems, recentOrders } = data;
  const maxAmount = Math.max(1, ...week.map((d) => d.amount));
  const maxSold = Math.max(1, ...topItems.map((i) => i.sold));

  const cards = [
    { label: "Today's orders", value: String(stats.todayOrders), note: "Since midnight", icon: "🧾" },
    { label: "Today's revenue", value: money(stats.todayRevenue), note: "Including GST", icon: "💰" },
    { label: "Busy tables", value: `${stats.busyTables} / ${stats.totalTables}`, note: "Tables with unpaid bills", icon: "🪑" },
    { label: "Avg order value", value: money(stats.avgOrderValue), note: "Per order today", icon: "📈" },
  ];

  return (
    <div className="space-y-6">
      {header}

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-blue-100"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">{s.label}</p>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-lg">
                {s.icon}
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">{s.value}</p>
            <p className="mt-1 text-xs font-medium text-blue-600">{s.note}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Weekly sales chart */}
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-blue-100 lg:col-span-2">
          <h2 className="font-bold text-slate-900">Sales this week</h2>
          <p className="text-xs text-slate-500">Revenue per day (with GST)</p>

          <div className="mt-6 flex h-52 items-end gap-2 sm:gap-4">
            {week.map((d, i) => {
              const isToday = i === week.length - 1;
              const label = isToday
                ? "Today"
                : new Date(d.date).toLocaleDateString("en-IN", { weekday: "short" });

              return (
                <div
                  key={d.date}
                  className="flex h-full flex-1 flex-col items-center justify-end"
                >
                  <span className="mb-1 text-[11px] font-semibold text-slate-500">
                    {d.amount >= 1000
                      ? `₹${(d.amount / 1000).toFixed(1)}k`
                      : `₹${Math.round(d.amount)}`}
                  </span>
                  <div
                    className={`w-full rounded-t-lg ${
                      isToday ? "bg-blue-600" : "bg-blue-200"
                    }`}
                    style={{
                      height: `${Math.max(2, (d.amount / maxAmount) * 100)}%`,
                    }}
                  />
                  <span
                    className={`mt-2 text-xs font-semibold ${
                      isToday ? "text-blue-600" : "text-slate-500"
                    }`}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Top items */}
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-blue-100">
          <h2 className="font-bold text-slate-900">Top selling items</h2>
          <p className="text-xs text-slate-500">Last 7 days</p>

          {topItems.length === 0 ? (
            <p className="mt-6 text-center text-sm text-slate-400">
              No sales yet
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {topItems.map((item, i) => (
                <li key={item.name}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 font-medium text-slate-800">
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-50 text-xs font-bold text-blue-700">
                        {i + 1}
                      </span>
                      {item.name}
                    </span>
                    <span className="font-semibold text-slate-500">
                      {item.sold}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-blue-50">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{ width: `${(item.sold / maxSold) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Recent orders */}
      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-blue-100">
        <h2 className="font-bold text-slate-900">Recent orders</h2>

        {recentOrders.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-400">
            No orders yet
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-blue-100 text-xs uppercase tracking-wide text-slate-500">
                  <th className="pb-3 font-semibold">Order</th>
                  <th className="pb-3 font-semibold">Table</th>
                  <th className="pb-3 font-semibold">Items</th>
                  <th className="pb-3 font-semibold">Amount</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 text-right font-semibold">Time</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id} className="border-b border-blue-50 last:border-0">
                    <td className="py-3 font-semibold text-blue-700">
                      #{o.id.slice(-4).toUpperCase()}
                    </td>
                    <td className="py-3 font-medium text-slate-800">
                      Table {o.tableNumber}
                    </td>
                    <td className="max-w-[260px] truncate py-3 text-slate-600">
                      {o.items}
                    </td>
                    <td className="py-3 font-semibold text-slate-900">
                      {money(o.amount)}
                    </td>
                    <td className="py-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLE[o.status]}`}
                      >
                        {o.status}
                      </span>
                    </td>
                    <td className="py-3 text-right text-slate-500">
                      {timeAgo(o.createdAt, now)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}