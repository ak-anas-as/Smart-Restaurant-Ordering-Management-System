import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

export function CartBar() {
  const { totalItems, totalPrice } = useCart();

  if (totalItems === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-20 p-3">
      <Link
        to="/cart"
        className="mx-auto flex max-w-4xl items-center justify-between rounded-2xl bg-blue-600 px-5 py-4 text-white shadow-xl shadow-blue-900/30"
      >
        <div>
          <p className="text-xs text-blue-100">
            {totalItems} {totalItems === 1 ? "item" : "items"}
          </p>
          <p className="text-lg font-bold">₹{totalPrice}</p>
        </div>
        <span className="font-semibold">View Cart →</span>
      </Link>
    </div>
  );
}