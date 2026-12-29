import type { Food } from "../types";
import { useCart } from "../context/CartContext";

const PLACEHOLDER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="112" height="112"><rect width="100%" height="100%" fill="#eff6ff"/><text x="50%" y="60%" font-size="36" text-anchor="middle">🍽️</text></svg>'
  );

export function FoodCard({ food }: { food: Food }) {
  const { items, addItem, removeItem } = useCart();

  const quantity = items.find((i) => i.food._id === food._id)?.quantity ?? 0;
  const dim = food.isAvailable ? "" : "opacity-50";

  return (
    <div className="flex gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-100 transition hover:shadow-md">
      <div className={`flex min-w-0 flex-1 flex-col justify-between ${dim}`}>
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wide text-blue-600">
            {food.category}
          </span>
          <h3 className="mt-0.5 font-semibold text-slate-900">{food.name}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-slate-500">
            {food.description}
          </p>
        </div>
        <p className="mt-2 text-base font-bold text-slate-900">₹{food.price}</p>
      </div>

      <div className="relative mb-3 w-28 shrink-0 self-start">
        <img
          src={food.image || PLACEHOLDER}
          alt={food.name}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = PLACEHOLDER;
          }}
          className={`h-28 w-28 rounded-xl bg-blue-50 object-cover ${dim}`}
        />

        <div className="absolute -bottom-3 left-1/2 -translate-x-1/2">
          {!food.isAvailable ? (
            <span className="block w-24 rounded-lg bg-slate-200 py-1.5 text-center text-xs font-semibold text-slate-600">
              Sold out
            </span>
          ) : quantity === 0 ? (
            <button
              onClick={() => addItem(food)}
              className="w-24 rounded-lg border border-blue-600 bg-white py-1.5 text-sm font-bold text-blue-600 shadow-sm transition hover:bg-blue-50"
            >
              ADD
            </button>
          ) : (
            <div className="flex w-24 items-center justify-between rounded-lg bg-blue-600 text-white shadow-sm">
              <button
                onClick={() => removeItem(food._id)}
                className="px-3 py-1.5 text-lg font-bold"
              >
                −
              </button>
              <span className="text-sm font-bold">{quantity}</span>
              <button
                onClick={() => addItem(food)}
                className="px-3 py-1.5 text-lg font-bold"
              >
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}