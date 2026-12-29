import { Link, NavLink, Outlet } from "react-router-dom";
import { RESTAURANT_NAME } from "../../config";
import { logoutAccount } from "../../utils/accountSession";

const NAV = [
  { to: "/admin", label: "Dashboard", icon: "📊", end: true },
  { to: "/admin/tables", label: "Tables & QR", icon: "🪑", end: false },
  { to: "/admin/menu", label: "Menu", icon: "🍽️", end: false },
  { to: "/admin/bills", label: "Bills", icon: "🧾", end: false },
];

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${isActive
    ? "bg-blue-600 text-white shadow"
    : "text-slate-600 hover:bg-blue-50"
  }`;

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-blue-50 lg:flex">
      {/* Sidebar (laptop) */}
      <aside className="hidden w-64 shrink-0 border-r border-blue-100 bg-white p-4 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="mb-6 flex items-center gap-3 px-2 pt-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-xl text-white">
            🍴
          </div>
          <div>
            <p className="font-bold leading-tight text-slate-900">
              {RESTAURANT_NAME}
            </p>
            <p className="text-xs text-slate-500">Admin panel</p>
          </div>
        </div>

        <nav className="space-y-1">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={linkClass}
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <Link
          to="/admin-login"
          onClick={logoutAccount}
          className="mt-auto flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-blue-50"
        >
          <span className="text-lg">🚪</span>
          Logout
        </Link>
      </aside>

      <div className="min-w-0 flex-1">
        {/* Top bar (phone) */}
        <header className="bg-white shadow-sm lg:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
                🍴
              </div>
              <p className="font-bold text-slate-900">{RESTAURANT_NAME}</p>
            </div>
            <Link
              to="/admin-login"
              onClick={logoutAccount}
              className="rounded-lg border border-blue-100 px-3 py-1.5 text-sm font-semibold text-blue-600"
            >
              Logout
            </Link>
          </div>

          <nav className="flex gap-2 overflow-x-auto px-4 pb-3">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${isActive
                    ? "bg-blue-600 text-white"
                    : "bg-blue-50 text-slate-600"
                  }`
                }
              >
                <span>{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>

        {/* Page ka content yahan aayega */}
        <main className="p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}