import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { placeOrder } from "../../api/orderApi";
import { getErrorMessage } from "../../api/errors";
import { GST_PERCENT } from "../../config";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useTable } from "../../context/TableContext";
import type { PaymentMethod } from "../../types";

export default function CartPage() {
  const navigate = useNavigate();
  const { table } = useTable();
  const { token } = useAuth();
  const { items, addItem, removeItem, clearCart, totalPrice } = useCart();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("counter");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!table) return <Navigate to="/" replace />;
  if (!token) return <Navigate to="/login" replace />;

  const gst = Math.round(totalPrice * GST_PERCENT) / 100;
  const total = Math.round((totalPrice + gst) * 100) / 100;

  const handlePlaceOrder = async () => {
    setLoading(true);
    setError("");

    try {
      await placeOrder({
        tableNumber: table.tableNumber,
        token: table.qrToken,
        items: items.map((i) => ({
          foodId: i.food._id,
          quantity: i.quantity,
        })),
        paymentMethod,
      });

      clearCart();
      navigate("/bill", { replace: true, state: { justOrdered: true } });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center">
        <p className="text-5xl">🛒</p>
        <h1 className="mt-4 text-xl font-bold text-slate-900">
          Your cart is empty
        </h1>
        <p className="mt-1 text-slate-500">Add something tasty from the menu.</p>
        <Link
          to="/menu"
          className="mt-6 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white"
        >
          Browse menu
        </Link>
      </div>
    );
  }

  const paymentOptions: {
    value: PaymentMethod;
    title: string;
    sub: string;
    disabled?: boolean;
  }[] = [
      {
        value: "counter",
        title: "Pay at counter",
        sub: "Cash or UPI after your meal",
      },
      {
        value: "online",
        title: "Pay online",
        sub: "Coming soon",
        disabled: true,
      },
    ];

  return (
    <div className="min-h-screen bg-slate-50 pb-32">
      <header className="sticky top-0 z-10 flex items-center gap-3 bg-white px-4 py-4 shadow-sm">
        <Link to="/menu" className="text-xl text-slate-700">
          ←
        </Link>
        <div>
          <h1 className="font-bold text-slate-900">Your Cart</h1>
          <p className="text-xs text-slate-500">Table {table.tableNumber}</p>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-4 px-4 pt-4">
        {/* Items */}
        <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
          {items.map(({ food, quantity }) => (
            <div
              key={food._id}
              className="flex items-center justify-between gap-3 border-b border-slate-100 py-3 last:border-0"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-slate-900">
                  {food.name}
                </p>
                <p className="text-sm text-slate-500">₹{food.price}</p>
              </div>

              <div className="flex items-center rounded-lg border border-blue-600 text-blue-600">
                <button
                  onClick={() => removeItem(food._id)}
                  className="px-3 py-1 text-lg font-bold"
                >
                  −
                </button>
                <span className="w-6 text-center text-sm font-bold">
                  {quantity}
                </span>
                <button
                  onClick={() => addItem(food)}
                  className="px-3 py-1 text-lg font-bold"
                >
                  +
                </button>
              </div>

              <p className="w-16 text-right font-semibold text-slate-900">
                ₹{food.price * quantity}
              </p>
            </div>
          ))}
        </section>

        {/* Bill */}
        <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
          <h2 className="mb-3 font-semibold text-slate-900">Bill details</h2>
          <div className="flex justify-between text-sm text-slate-600">
            <span>Item total</span>
            <span>₹{totalPrice}</span>
          </div>
          <div className="mt-2 flex justify-between text-sm text-slate-600">
            <span>GST ({GST_PERCENT}%)</span>
            <span>₹{gst}</span>
          </div>
          <div className="mt-3 flex justify-between border-t border-dashed border-slate-200 pt-3 font-bold text-slate-900">
            <span>To pay</span>
            <span>₹{total}</span>
          </div>
        </section>

        {/* Payment */}
        <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
          <h2 className="mb-3 font-semibold text-slate-900">Payment</h2>
          <div className="space-y-2">
            {paymentOptions.map((opt) => (
              <label
                key={opt.value}
                className={`flex items-center gap-3 rounded-xl border p-3 transition ${opt.disabled
                    ? "cursor-not-allowed opacity-50"
                    : "cursor-pointer"
                  } ${paymentMethod === opt.value
                    ? "border-blue-600 bg-blue-50"
                    : "border-slate-200"
                  }`}
              >
                <input
                  type="radio"
                  name="payment"
                  disabled={opt.disabled}
                  checked={paymentMethod === opt.value}
                  onChange={() => setPaymentMethod(opt.value)}
                  className="h-4 w-4 accent-blue-600"
                />
                <div>
                  <p className="font-medium text-slate-900">{opt.title}</p>
                  <p className="text-xs text-slate-500">{opt.sub}</p>
                </div>
              </label>
            ))}
          </div>
        </section>

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}
      </main>

      {/* Place order button */}
      <div className="fixed inset-x-0 bottom-0 bg-white p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        <button
          onClick={handlePlaceOrder}
          disabled={loading}
          className="mx-auto block w-full max-w-2xl rounded-xl bg-blue-600 py-3.5 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? "Placing order..." : `Place Order · ₹${total}`}
        </button>
      </div>
    </div>
  );
}