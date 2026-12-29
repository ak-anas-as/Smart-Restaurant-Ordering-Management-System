import { useEffect, useMemo, useState, type FormEvent } from "react";
import { getErrorMessage } from "../../api/errors";
import {
  createFood,
  deleteFood,
  getFoods,
  toggleFoodAvailability,
  updateFood,
} from "../../api/foodApi";
import type { Food } from "../../types";

const PLACEHOLDER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="112" height="112"><rect width="100%" height="100%" fill="#eff6ff"/><text x="50%" y="60%" font-size="36" text-anchor="middle">🍽️</text></svg>'
  );

interface FormState {
  name: string;
  description: string;
  price: string;
  category: string;
  image: string;
  isAvailable: boolean;
}

const EMPTY_FORM: FormState = {
  name: "",
  description: "",
  price: "",
  category: "",
  image: "",
  isAvailable: true,
};

function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Toggle"
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${
        on ? "bg-blue-600" : "bg-slate-300"
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
          on ? "left-[22px]" : "left-0.5"
        }`}
      />
    </button>
  );
}

export default function AdminMenuPage() {
  const [foods, setFoods] = useState<Food[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  // null = band, "new" = naya khana, warna us khane ki id
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    getFoods()
      .then(setFoods)
      .catch((err) => setPageError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(foods.map((f) => f.category)))],
    [foods]
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return foods.filter(
      (f) =>
        (category === "All" || f.category === category) &&
        (q === "" ||
          f.name.toLowerCase().includes(q) ||
          f.description.toLowerCase().includes(q))
    );
  }, [foods, category, search]);

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setFormError("");
    setEditingId("new");
  };

  const openEdit = (f: Food) => {
    setForm({
      name: f.name,
      description: f.description,
      price: String(f.price),
      category: f.category,
      image: f.image ?? "",
      isAvailable: f.isAvailable,
    });
    setFormError("");
    setEditingId(f._id);
  };

  const closeForm = () => setEditingId(null);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();

    const price = Number(form.price);

    if (!form.name.trim() || !form.category.trim()) {
      setFormError("Name and category are required");
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setFormError("Enter a valid price");
      return;
    }

    const input = {
      name: form.name.trim(),
      description: form.description.trim(),
      price,
      category: form.category.trim(),
      image: form.image.trim(),
      isAvailable: form.isAvailable,
    };

    setSaving(true);
    setFormError("");

    try {
      if (editingId === "new") {
        const created = await createFood(input);
        setFoods((prev) => [...prev, created]);
      } else if (editingId) {
        const updated = await updateFood(editingId, input);
        setFoods((prev) =>
          prev.map((f) => (f._id === updated._id ? updated : f))
        );
      }
      closeForm();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const toggleAvailable = async (id: string) => {
    try {
      const updated = await toggleFoodAvailability(id);
      setFoods((prev) => prev.map((f) => (f._id === id ? updated : f)));
    } catch (err) {
      setPageError(getErrorMessage(err));
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;

    try {
      await deleteFood(deleteId);
      setFoods((prev) => prev.filter((f) => f._id !== deleteId));
    } catch (err) {
      setPageError(getErrorMessage(err));
    } finally {
      setDeleteId(null);
    }
  };

  const foodToDelete = foods.find((f) => f._id === deleteId);
  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Menu</h1>
          <p className="text-sm text-slate-500">
            {foods.length} items · {foods.filter((f) => f.isAvailable).length}{" "}
            available
          </p>
        </div>

        <button
          onClick={openAdd}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          + Add food
        </button>
      </div>

      {pageError && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          {pageError}
        </p>
      )}

      {/* Search + categories */}
      <div className="space-y-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍  Search food..."
          className="w-full rounded-xl border border-blue-100 bg-white px-4 py-3 shadow-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
        />

        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
                category === c
                  ? "bg-blue-600 text-white"
                  : "bg-white text-slate-600 ring-1 ring-blue-100 hover:bg-blue-50"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Food list */}
      <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-blue-100">
        {loading ? (
          <p className="py-16 text-center text-slate-500">Loading menu...</p>
        ) : visible.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-4xl">🍽️</p>
            <p className="mt-2 text-slate-500">No food found</p>
          </div>
        ) : (
          <ul className="divide-y divide-blue-50">
            {visible.map((f) => (
              <li
                key={f._id}
                className="flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap"
              >
                <img
                  src={f.image || PLACEHOLDER}
                  alt={f.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = PLACEHOLDER;
                  }}
                  className={`h-16 w-16 shrink-0 rounded-xl bg-blue-50 object-cover ${
                    f.isAvailable ? "" : "opacity-50"
                  }`}
                />

                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-900">{f.name}</p>
                  <p className="truncate text-xs text-slate-500">{f.description}</p>
                  <span className="mt-1 inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                    {f.category}
                  </span>
                </div>

                <p className="w-20 shrink-0 text-right text-lg font-bold text-slate-900">
                  ₹{f.price}
                </p>

                <div className="flex w-28 shrink-0 items-center gap-2">
                  <Toggle on={f.isAvailable} onClick={() => toggleAvailable(f._id)} />
                  <span
                    className={`text-xs font-semibold ${
                      f.isAvailable ? "text-blue-600" : "text-slate-400"
                    }`}
                  >
                    {f.isAvailable ? "Available" : "Sold out"}
                  </span>
                </div>

                <div className="flex shrink-0 gap-2">
                  <button
                    onClick={() => openEdit(f)}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteId(f._id)}
                    className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Add / Edit modal */}
      {editingId && (
        <div className="fixed inset-0 z-30 flex items-end justify-center bg-slate-900/40 sm:items-center sm:p-4">
          <form
            onSubmit={handleSave}
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 shadow-xl sm:rounded-2xl"
          >
            <h2 className="text-xl font-bold text-slate-900">
              {editingId === "new" ? "Add food" : "Edit food"}
            </h2>

            <label className="mt-5 block text-sm font-medium text-slate-700">
              Name
            </label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Paneer Burger"
              className={inputClass}
            />

            <label className="mt-4 block text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={2}
              placeholder="Short description"
              className={inputClass}
            />

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Price (₹)
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="149"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Category
                </label>
                <input
                  list="category-list"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="Burger"
                  className={inputClass}
                />
                <datalist id="category-list">
                  {categories
                    .filter((c) => c !== "All")
                    .map((c) => (
                      <option key={c} value={c} />
                    ))}
                </datalist>
              </div>
            </div>

            <label className="mt-4 block text-sm font-medium text-slate-700">
              Photo path or link
            </label>
            <div className="mt-2 flex items-center gap-3">
              <img
                src={form.image || PLACEHOLDER}
                alt="preview"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = PLACEHOLDER;
                }}
                className="h-14 w-14 shrink-0 rounded-xl bg-blue-50 object-cover"
              />
              <input
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="/images/burger.png"
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="mt-5 flex items-center gap-3">
              <Toggle
                on={form.isAvailable}
                onClick={() => setForm({ ...form, isAvailable: !form.isAvailable })}
              />
              <span className="text-sm font-medium text-slate-700">
                {form.isAvailable ? "Available on menu" : "Sold out"}
              </span>
            </div>

            {formError && (
              <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                {formError}
              </p>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={closeForm}
                className="rounded-xl border border-blue-200 py-3 font-semibold text-blue-600 hover:bg-blue-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete confirm */}
      {deleteId && foodToDelete && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl">
            <p className="text-4xl">🗑️</p>
            <h2 className="mt-3 text-lg font-bold text-slate-900">
              Delete "{foodToDelete.name}"?
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              It will be removed from the menu.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="rounded-xl border border-blue-200 py-3 font-semibold text-blue-600 hover:bg-blue-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}