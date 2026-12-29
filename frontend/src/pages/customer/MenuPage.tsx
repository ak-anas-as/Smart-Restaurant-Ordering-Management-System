import { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { getFoods } from "../../api/foodApi";
import { getErrorMessage } from "../../api/errors";
import { FoodCard } from "../../components/FoodCard";
import { RESTAURANT_NAME, RESTAURANT_TAGLINE } from "../../config";
import { useAuth } from "../../context/AuthContext";
import { useTable } from "../../context/TableContext";
import type { Food } from "../../types";
import { CartBar } from "../../components/CartBar";

const CATEGORY_ICONS: Record<string, string> = {
  All: "🍽️",
  Burger: "🍔",
  Pizza: "🍕",
  Pasta: "🍝",
  Noodles: "🍜",
  Tacos: "🌮",
  Fries: "🍟",
  Drinks: "🥤",
  Drink: "🥤",
};

const iconFor = (category: string) => CATEGORY_ICONS[category] ?? "🍴";

export default function MenuPage() {
  const { table } = useTable();
  const { token } = useAuth();

  const [foods, setFoods] = useState<Food[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  useEffect(() => {
    getFoods()
      .then(setFoods)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(foods.map((f) => f.category)))],
    [foods]
  );

  const visibleFoods = useMemo(() => {
    const q = search.trim().toLowerCase();

    return foods.filter(
      (f) =>
        (category === "All" || f.category === category) &&
        (q === "" ||
          f.name.toLowerCase().includes(q) ||
          f.description.toLowerCase().includes(q))
    );
  }, [foods, category, search]);

  if (!table) return <Navigate to="/" replace />;
  if (!token) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Banner */}
      <header className="bg-gradient-to-br from-blue-600 via-blue-500 to-sky-400 px-5 pb-14 pt-6 text-white">
        <div className="mx-auto flex max-w-4xl items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-medium">
              🪑 Table {table.tableNumber}
            </span>
            <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
              {RESTAURANT_NAME}
            </h1>
            <p className="mt-1 text-sm text-blue-50">{RESTAURANT_TAGLINE}</p>
          </div>

          <div className="flex gap-2">
            <Link
              to="/orders"
              className="rounded-full bg-white/20 px-4 py-2 text-sm font-semibold text-white"
            >
              Orders
            </Link>
            <Link
              to="/bill"
              className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-blue-600 shadow"
            >
              Bill
            </Link>
          </div>
        </div>
      </header>

      {/* Search (banner ke upar tairta hua) */}
      <div className="mx-auto -mt-6 max-w-4xl px-4">
        <div className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-lg shadow-blue-900/10 ring-1 ring-blue-50">
          <span className="text-slate-400">🔍</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search for food..."
            className="w-full bg-transparent text-slate-900 outline-none placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Categories (scroll par upar chipke rehte hain) */}
      <div className="sticky top-0 z-10 mt-3 bg-slate-50/90 backdrop-blur">
        <div className="mx-auto flex max-w-4xl gap-2 overflow-x-auto px-4 py-3">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition ${category === c
                ? "border-blue-600 bg-blue-600 text-white shadow"
                : "border-slate-200 bg-white text-slate-700 hover:border-blue-300"
                }`}
            >
              <span>{iconFor(c)}</span>
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Khane ki list */}
      <main className="mx-auto max-w-4xl px-4 pb-28 pt-2">
        {!loading && !error && (
          <h2 className="mb-3 text-sm font-semibold text-slate-500">
            {category === "All" ? "All items" : category} ·{" "}
            {visibleFoods.length}
          </h2>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          {loading &&
            Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-36 animate-pulse rounded-2xl bg-white ring-1 ring-slate-100"
              />
            ))}

          {error && (
            <p className="col-span-full rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}

          {!loading && !error && visibleFoods.length === 0 && (
            <div className="col-span-full py-12 text-center">
              <p className="text-4xl">🍽️</p>
              <p className="mt-2 text-slate-500">No food found</p>
            </div>
          )}

          {visibleFoods.map((food) => (
            <FoodCard key={food._id} food={food} />
          ))}
        </div>
      </main>

      <CartBar />
    </div>
  );
}