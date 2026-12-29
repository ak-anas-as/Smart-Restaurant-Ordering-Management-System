import { useCallback, useEffect, useState, type FormEvent } from "react";
import { QRCodeSVG } from "qrcode.react";
import { getErrorMessage } from "../../api/errors";
import {
  addTable,
  getTables,
  toggleTable,
  type TableItem,
} from "../../api/tablesApi";
import { RESTAURANT_NAME } from "../../config";

const qrLink = (t: TableItem) =>
  `${window.location.origin}/?table=${t.tableNumber}&token=${t.qrToken}`;

export default function TablesPage() {
  const [tables, setTables] = useState<TableItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const [adding, setAdding] = useState(false);
  const [numberInput, setNumberInput] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState<number | null>(null);

  const loadTables = useCallback(async () => {
    try {
      setTables(await getTables());
      setPageError("");
    } catch (err) {
      setPageError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTables();
  }, [loadTables]);

  const activeCount = tables.filter((t) => t.isActive).length;

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    const n = Number(numberInput);

    if (!Number.isInteger(n) || n < 1) {
      setFormError("Enter a valid table number");
      return;
    }

    setSaving(true);
    setFormError("");

    try {
      const created = await addTable(n);
      setTables((prev) =>
        [...prev, created].sort((a, b) => a.tableNumber - b.tableNumber)
      );
      setNumberInput("");
      setAdding(false);
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (n: number) => {
    try {
      const updated = await toggleTable(n);
      setTables((prev) =>
        prev.map((t) => (t.tableNumber === n ? updated : t))
      );
    } catch (err) {
      setPageError(getErrorMessage(err));
    }
  };

  const copyLink = async (t: TableItem) => {
    await navigator.clipboard.writeText(qrLink(t));
    setCopied(t.tableNumber);
    setTimeout(() => setCopied(null), 1500);
  };

  const printQr = (t: TableItem) => {
    const svg = document.getElementById(`qr-${t.tableNumber}`)?.outerHTML;
    if (!svg) return;

    const w = window.open("", "_blank", "width=480,height=680");
    if (!w) return;

    w.document.write(`<!DOCTYPE html>
<html>
<head>
<title>Table ${t.tableNumber} QR</title>
<style>
  body { font-family: system-ui, sans-serif; text-align: center; padding: 40px; }
  h1 { margin: 0; color: #2563eb; }
  p { color: #475569; margin: 6px 0 0; }
  svg { width: 300px; height: 300px; margin: 28px 0 12px; }
  h2 { margin: 0; font-size: 32px; color: #0f172a; }
</style>
</head>
<body>
  <h1>${RESTAURANT_NAME}</h1>
  <p>Scan to view the menu and order</p>
  ${svg}
  <h2>Table ${t.tableNumber}</h2>
</body>
</html>`);
    w.document.close();
    w.focus();
    w.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tables & QR</h1>
          <p className="text-sm text-slate-500">
            {tables.length} tables · {activeCount} active
          </p>
        </div>

        <button
          onClick={() => {
            setAdding(true);
            setFormError("");
          }}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          + Add table
        </button>
      </div>

      {pageError && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          {pageError}
        </p>
      )}

      {adding && (
        <form
          onSubmit={handleAdd}
          className="flex flex-wrap items-end gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-blue-100"
        >
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Table number
            </label>
            <input
              type="number"
              min={1}
              value={numberInput}
              onChange={(e) => setNumberInput(e.target.value)}
              placeholder="e.g. 7"
              autoFocus
              className="mt-2 w-40 rounded-xl border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save"}
          </button>
          <button
            type="button"
            onClick={() => setAdding(false)}
            className="rounded-xl border border-blue-200 px-5 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50"
          >
            Cancel
          </button>

          {formError && (
            <p className="w-full text-sm font-medium text-red-600">
              {formError}
            </p>
          )}
        </form>
      )}

      {loading ? (
        <p className="py-16 text-center text-slate-500">Loading tables...</p>
      ) : tables.length === 0 ? (
        <div className="rounded-2xl bg-white py-16 text-center shadow-sm ring-1 ring-blue-100">
          <p className="text-4xl">🪑</p>
          <p className="mt-2 text-slate-500">No tables yet. Add your first one.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {tables.map((t) => (
            <div
              key={t._id}
              className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-blue-100"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">
                  Table {t.tableNumber}
                </h2>

                <button
                  onClick={() => handleToggle(t.tableNumber)}
                  aria-label="Toggle table"
                  className={`relative h-6 w-11 rounded-full transition ${
                    t.isActive ? "bg-blue-600" : "bg-slate-300"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                      t.isActive ? "left-[22px]" : "left-0.5"
                    }`}
                  />
                </button>
              </div>

              <p
                className={`mt-1 text-xs font-semibold ${
                  t.isActive ? "text-blue-600" : "text-slate-400"
                }`}
              >
                {t.isActive ? "Active" : "Disabled"}
              </p>

              <div
                className={`mt-4 flex justify-center rounded-xl bg-blue-50 p-4 ${
                  t.isActive ? "" : "opacity-40"
                }`}
              >
                <div className="rounded-lg bg-white p-3">
                  <QRCodeSVG
                    id={`qr-${t.tableNumber}`}
                    value={qrLink(t)}
                    size={150}
                    level="M"
                    fgColor="#1e3a8a"
                  />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  onClick={() => printQr(t)}
                  className="rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Print QR
                </button>
                <button
                  onClick={() => copyLink(t)}
                  className="rounded-xl border border-blue-200 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50"
                >
                  {copied === t.tableNumber ? "Copied ✓" : "Copy link"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}