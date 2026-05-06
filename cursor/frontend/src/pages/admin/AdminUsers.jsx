import { useEffect, useMemo, useState } from "react";
import {
  Loader2,
  RefreshCcw,
  Search,
  Shield,
  Trash2,
  User,
} from "lucide-react";

import api from "../../services/api";

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingUserId, setUpdatingUserId] = useState("");

  const token = localStorage.getItem("token");
  const currentUser = JSON.parse(localStorage.getItem("user") || "null");

  const filteredUsers = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        !keyword ||
        user.name?.toLowerCase().includes(keyword) ||
        user.email?.toLowerCase().includes(keyword);

      const matchesRole = role === "all" || user.role === role;

      return matchesSearch && matchesRole;
    });
  }, [users, search, role]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setMessage("");

      const res = await api.get("/admin/users", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setUsers(res.data || []);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    try {
      setUpdatingUserId(userId);
      setMessage("");

      const res = await api.put(
        `/admin/users/${userId}/role`,
        { role: newRole },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUsers((prev) =>
        prev.map((user) =>
          user._id === userId ? { ...user, role: res.data.user.role } : user
        )
      );

      setMessage(res.data.message || "User role updated.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to update role.");
    } finally {
      setUpdatingUserId("");
    }
  };

  const handleDeleteUser = async (userId) => {
    const confirmed = window.confirm(
      "Delete this user? This is a serious admin action."
    );

    if (!confirmed) return;

    try {
      setUpdatingUserId(userId);
      setMessage("");

      const res = await api.delete(`/admin/users/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setUsers((prev) => prev.filter((user) => user._id !== userId));
      setMessage(res.data.message || "User deleted.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to delete user.");
    } finally {
      setUpdatingUserId("");
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-slate-50 p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-emerald-800">
              Access & identity
            </p>

            <h1 className="mt-1 text-3xl font-black text-slate-900">
              Users and role assignments
            </h1>

            <p className="mt-2 text-sm text-slate-600">
              Inspect activity signals and promote trusted accounts to admin
              when needed.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchUsers}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-800 px-5 py-3 text-sm font-black text-white hover:bg-emerald-900"
          >
            <RefreshCcw size={17} />
            Refresh
          </button>
        </div>

        <div className="mt-6 grid gap-3 lg:grid-cols-[1fr_180px]">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user name or email..."
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 pl-11 text-sm font-semibold outline-none focus:border-teal-500"
            />
          </div>

          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
          >
            <option value="all">All roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </section>

      {message && (
        <div className="rounded-2xl bg-amber-100 px-4 py-3 text-sm font-bold text-amber-800">
          {message}
        </div>
      )}

      <section className="overflow-hidden rounded-[2rem] bg-white shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-10 text-sm font-semibold text-slate-500">
            <Loader2 size={18} className="animate-spin" />
            Loading users...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-10 text-center text-sm font-semibold text-slate-500">
            No users found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-4">User</th>
                  <th className="px-5 py-4">Role</th>
                  <th className="px-5 py-4">Trips</th>
                  <th className="px-5 py-4">Bookings</th>
                  <th className="px-5 py-4">Paid</th>
                  <th className="px-5 py-4">Total Paid</th>
                  <th className="px-5 py-4">Created</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((user) => {
                  const isSelf = currentUser?._id === user._id;
                  const isUpdating = updatingUserId === user._id;

                  return (
                    <tr key={user._id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-11 w-11 items-center justify-center rounded-full ${
                              user.role === "admin"
                                ? "bg-teal-700 text-white"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {user.role === "admin" ? (
                              <Shield size={18} />
                            ) : (
                              <User size={18} />
                            )}
                          </div>

                          <div>
                            <p className="font-black text-slate-900">
                              {user.name}
                              {isSelf && (
                                <span className="ml-2 rounded-full bg-teal-50 px-2 py-1 text-[10px] font-black text-teal-700">
                                  YOU
                                </span>
                              )}
                            </p>
                            <p className="text-xs font-semibold text-slate-400">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <select
                          value={user.role}
                          disabled={isUpdating}
                          onChange={(e) =>
                            handleRoleChange(user._id, e.target.value)
                          }
                          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-black outline-none focus:border-teal-500 disabled:opacity-60"
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>

                      <td className="px-5 py-4 font-bold text-slate-700">
                        {user.tripCount || 0}
                      </td>

                      <td className="px-5 py-4 font-bold text-slate-700">
                        {user.bookingCount || 0}
                      </td>

                      <td className="px-5 py-4 font-bold text-slate-700">
                        {user.paidBookingCount || 0}
                      </td>

                      <td className="px-5 py-4 font-bold text-slate-700">
                        RM {Number(user.totalPaidSimulated || 0).toFixed(2)}
                      </td>

                      <td className="px-5 py-4 text-xs font-semibold text-slate-400">
                        {new Date(user.createdAt).toLocaleDateString("en-MY")}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          disabled={isSelf || isUpdating}
                          onClick={() => handleDeleteUser(user._id)}
                          className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs font-black text-rose-600 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {isUpdating ? (
                            <Loader2 size={15} className="animate-spin" />
                          ) : (
                            <Trash2 size={15} />
                          )}
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminUsers;