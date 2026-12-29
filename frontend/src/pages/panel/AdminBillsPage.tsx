import { useCallback, useEffect, useState } from "react";
import { getBills, markTablePaid, type BillLine, type TableBill } from "../../api/billsApi";
import { getErrorMessage } from "../../api/errors";
import { GST_PERCENT, RESTAURANT_NAME } from "../../config";
import { connectPanelSocket } from "../../socket";

const calc = (lines: BillLine[]) => {
  const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
  const gst = Math.round(subtotal * GST_PERCENT) / 100;
  const total = Math.round((subtotal + gst) * 100) / 100;
  return { subtotal, gst, total };
};

const money = (n: number) => `₹${n.toLocaleString("en-IN")}`;

const timeAgo = (iso: string, now: number) => {
  const mins = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60_000));
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  return `${hrs} hr ago`;
};

export default function AdminBillsPage() {
  const [pending, setPending] = useState<TableBill[]>([]);
  const [paid, setPaid] = useState<TableBill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"Pending" | "Paid">("Pending");
  const [busyTable, setBusyTable] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const loadBills = useCallback(async () => {
    try {
      const data = await getBills();
      setPending(data.pending);
      setPaid(data.paid);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBills();
  }, [loadBills]);

  // Naya order ya payment hote hi bills turant badal jayein
  useEffect(() => {
    const token = localStorage.getItem("accountToken");
    if (!token) return;

    const socket = connectPanelSocket(token);
    socket.on("order:new", loadBills);
    socket.on("bill:paid", loadBills);

    return () => {
      socket.disconnect();
    };
  }, [loadBills]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const markPaid = async (tableNumber: number) => {
    setBusyTable(tableNumber);

    try {
      await markTablePaid(tableNumber);
      await loadBills();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyTable(null);
    }
  };

  const printBill = (b: TableBill) => {
    const { subtotal, gst, total } = calc(b.lines);

    const rows = b.lines
      .map(
        (l) =>
          `<tr><td>${l.name} × ${l.quantity}</td><td style="text-align:right">₹${
            l.price * l.quantity
          }</td></tr>`
      )
      .join("");

    const w = window.open("", "_blank", "width=420,height=640");
    if (!w) return;

    w.document.write(`<!DOCTYPE html>
<html>
<head>
<title>Bill - Table ${b.tableNumber}</title>
<style>
  body { font-family: system-ui, sans-serif; padding: 32px; max-width: 360px; margin: auto; }
  h1 { text-align: center; margin: 0; color: #2563eb; }
  p.sub { text-align: center; color: #64748b; margin: 4px 0 20px; }
  table { width: 100%; border-collapse: collapse; }
  td { padding: 6px 0; }
  .line { border-top: 1px dashed #94a3b8; margin: 12px 0; }
  .total td { font-weight: bold; font-size: 18px; }
</style>
</head>
<body>
  <h1>${RESTAURANT_NAME}</h1>
  <p class="sub">Table ${b.tableNumber}</p>
  <table>${rows}</table>
  <div class="line"></div>
  <table>
    <tr><td>Item total</td><td style="text-align:right">₹${subtotal}</td></tr>
    <tr><td>GST (${GST_PERCENT}%)</td><td style="text-align:right">₹${gst}</td></tr>
    <tr class="total"><td>Total</td><td style="text-align:right">₹${total}</td></tr>
  </table>
  <p class="sub" style="margin-top:24px">Thank you for dining with us!</p>
</body>
</html>`);
    w.document.close();
    w.focus();
    w.print();
  };

  const pendingAmount = pending.reduce((s, b) => s + calc(b.lines).total, 0);
  const paidAmount = paid.reduce((s, b) => s + calc(b.lines).total, 0);
  const shown = tab === "Pending" ? pending : paid;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Bills</h1>
        <p className="text-sm text-slate-500">
          Table-wise bills with {GST_PERCENT}% GST
        </p>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          {error}
        </p>
      )}

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-blue-600 p-5 text-white shadow-sm">
          <p className="text-sm text-blue-100">Pending amount</p>
          <p className="mt-1 text-3xl font-bold">{money(pendingAmount)}</p>
          <p className="mt-1 text-xs text-blue-100">
            {pending.length} {pending.length === 1 ? "bill" : "bills"} waiting
          </p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-blue-100">
          <p className="text-sm text-slate-500">Paid today</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">
            {money(paidAmount)}
          </p>
          <p className="mt-1 text-xs font-medium text-blue-600">
            {paid.length} {paid.length === 1 ? "bill" : "bills"} settled
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-grid grid-cols-2 rounded-xl bg-white p-1 shadow-sm ring-1 ring-blue-100">
        {(["Pending", "Paid"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-lg px-6 py-2 text-sm font-semibold transition ${
              tab === t ? "bg-blue-600 text-white" : "text-slate-500"
            }`}
          >
            {t} ({t === "Pending" ? pending.length : paid.length})
          </button>
        ))}
      </div>

      {/* Bill cards */}
      {loading ? (
        <p className="py-16 text-center text-slate-500">Loading bills...</p>
      ) : shown.length === 0 ? (
        <div className="rounded-2xl bg-white py-16 text-center shadow-sm ring-1 ring-blue-100">
          <p className="text-4xl">🧾</p>
          <p className="mt-2 text-slate-500">No {tab.toLowerCase()} bills</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {shown.map((b) => {
            const { subtotal, gst, total } = calc(b.lines);

            return (
              <article
                key={b.id}
                className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm"
              >
                <div className="flex items-center justify-between bg-blue-600 px-4 py-3 text-white">
                  <p className="text-lg font-bold">Table {b.tableNumber}</p>
                  <p className="text-xs text-blue-100">
                    {timeAgo(b.time, now)} · {b.orderCount}{" "}
                    {b.orderCount === 1 ? "order" : "orders"}
                  </p>
                </div>

                <div className="px-4 pt-3">
                  <ul className="divide-y divide-blue-50">
                    {b.lines.map((l) => (
                      <li
                        key={l.name}
                        className="flex justify-between gap-3 py-2 text-sm"
                      >
                        <span className="text-slate-700">
                          {l.name}{" "}
                          <span className="text-slate-400">× {l.quantity}</span>
                        </span>
                        <span className="font-medium text-slate-900">
                          ₹{l.price * l.quantity}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-2 space-y-1 border-t border-dashed border-blue-200 pt-3 text-sm">
                    <div className="flex justify-between text-slate-600">
                      <span>Item total</span>
                      <span>₹{subtotal}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>GST ({GST_PERCENT}%)</span>
                      <span>₹{gst}</span>
                    </div>
                    <div className="flex justify-between pt-1 text-lg font-bold text-slate-900">
                      <span>Total</span>
                      <span>₹{total}</span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                      {b.method === "counter" ? "Pay at counter" : "Online payment"}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        b.status === "Paid"
                          ? "bg-blue-600 text-white"
                          : "bg-white text-blue-600 ring-1 ring-blue-600"
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 px-4 pb-4">
                  <button
                    onClick={() => printBill(b)}
                    className="rounded-xl border border-blue-200 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50"
                  >
                    Print bill
                  </button>

                  {b.status === "Pending" ? (
                    <button
                      onClick={() => markPaid(b.tableNumber)}
                      disabled={busyTable === b.tableNumber}
                      className="rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                      {busyTable === b.tableNumber ? "Updating..." : "Mark as Paid"}
                    </button>
                  ) : (
                    <span className="flex items-center justify-center rounded-xl bg-blue-50 text-sm font-semibold text-blue-700">
                      Paid ✓
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}