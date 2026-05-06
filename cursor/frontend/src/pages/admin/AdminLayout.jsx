import { Link, NavLink, Outlet } from "react-router-dom";
import {
  BarChart3,
  CalendarCheck,
  LayoutTemplate,
  MapPinned,
  Shield,
  Users,
} from "lucide-react";

const navItems = [
  {
    label: "Overview",
    to: "/admin",
    icon: BarChart3,
  },
  {
    label: "Places catalog",
    to: "/admin/places",
    icon: MapPinned,
  },
  {
    label: "Trip templates",
    to: "/admin/trip-templates",
    icon: LayoutTemplate,
  },
  {
    label: "Users & roles",
    to: "/admin/users",
    icon: Users,
  },
  {
    label: "Bookings & receipts",
    to: "/admin/bookings",
    icon: CalendarCheck,
  },
];

function AdminLayout() {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!user || user.role !== "admin") {
    return (
      <div className="mx-auto max-w-3xl py-16 text-center">
        <div className="rounded-[2rem] bg-white p-8 shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <Shield size={30} />
          </div>

          <h1 className="mt-5 text-2xl font-black text-slate-900">
            Admin access only
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            You do not have permission to view this page.
          </p>

          <Link
            to="/"
            className="mt-6 inline-flex rounded-2xl bg-teal-700 px-5 py-3 text-sm font-black text-white hover:bg-teal-800"
          >
            Back to site
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 py-6 lg:grid-cols-[270px_1fr]">
      <aside className="h-fit rounded-[2rem] border border-slate-200/80 bg-white p-4 shadow-md shadow-slate-200/50">
        <div className="mb-5 rounded-[1.5rem] bg-gradient-to-br from-slate-900 to-teal-800 p-4 text-white shadow-inner">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
              <Shield size={22} />
            </div>

            <div>
              <p className="text-sm font-black">Admin Panel</p>
              <p className="text-xs text-teal-50">{user.email}</p>
            </div>
          </div>
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/admin"}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-black transition ${
                    isActive
                      ? "bg-teal-50 text-teal-800"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`
                }
              >
                <Icon size={18} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <main className="min-w-0">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;