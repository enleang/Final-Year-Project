import { useEffect, useState } from "react";
import {
  CalendarCheck,
  CreditCard,
  MapPinned,
  ShoppingCart,
  Users,
  XCircle,
} from "lucide-react";

import api from "../../services/api";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);

        const res = await api.get("/admin/stats", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setStats(res.data);
      } catch (error) {
        setMessage(error.response?.data?.message || "Failed to load stats.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [token]);

  if (loading) {
    return <p className="py-10 text-center">Loading admin dashboard...</p>;
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-slate-900 via-indigo-900 to-sky-800 p-8 text-white shadow-lg">
        <p className="text-sm font-black uppercase tracking-wide text-indigo-200">
          Operations overview
        </p>

        <h1 className="mt-3 text-3xl font-black md:text-4xl">
          Tourism platform snapshot
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-indigo-100/95">
          High-level counts for users, curated places, trip activity, and
          sandbox hotel receipts. Use the sidebar for detailed management views.
        </p>
      </section>

      {message && (
        <div className="rounded-2xl bg-amber-100 px-4 py-3 text-sm font-bold text-amber-800">
          {message}
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<Users size={24} />}
          label="Total Users"
          value={stats?.totalUsers || 0}
        />

        <StatCard
          icon={<MapPinned size={24} />}
          label="Public Places"
          value={stats?.totalPlaces || 0}
        />

        <StatCard
          icon={<CalendarCheck size={24} />}
          label="Total Trips"
          value={stats?.totalTrips || 0}
        />

        <StatCard
          icon={<ShoppingCart size={24} />}
          label="Total Bookings"
          value={stats?.totalBookings || 0}
        />

        <StatCard
          icon={<CreditCard size={24} />}
          label="Paid Sandbox"
          value={stats?.paidBookings || 0}
        />

        <StatCard
          icon={<ShoppingCart size={24} />}
          label="Added to Cart"
          value={stats?.cartBookings || 0}
        />

        <StatCard
          icon={<XCircle size={24} />}
          label="Cancelled"
          value={stats?.cancelledBookings || 0}
        />

        <StatCard
          icon={<Users size={24} />}
          label="Admins"
          value={stats?.totalAdmins || 0}
        />
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-slate-400">{label}</p>
          <p className="mt-2 text-3xl font-black text-slate-900">{value}</p>
        </div>

        <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
          {icon}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;