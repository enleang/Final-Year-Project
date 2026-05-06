import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CreditCard,
  Loader2,
  RefreshCcw,
  Search,
} from "lucide-react";

import api from "../../services/api";

const formatDate = (value) => {
  if (!value) return "-";

  return new Date(value).toLocaleDateString("en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [status, setStatus] = useState("all");
  const [type, setType] = useState("all");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  const filteredBookings = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return bookings.filter((booking) => {
      const matchesSearch =
        !keyword ||
        booking.itemName?.toLowerCase().includes(keyword) ||
        booking.location?.toLowerCase().includes(keyword) ||
        booking.referenceNo?.toLowerCase().includes(keyword) ||
        booking.user?.name?.toLowerCase().includes(keyword) ||
        booking.user?.email?.toLowerCase().includes(keyword) ||
        booking.trip?.title?.toLowerCase().includes(keyword) ||
        booking.guestInfo?.email?.toLowerCase().includes(keyword) ||
        booking.guestInfo?.phone?.toLowerCase().includes(keyword);

      const matchesPayment =
        paymentStatus === "all" || booking.paymentStatus === paymentStatus;

      const matchesStatus = status === "all" || booking.status === status;

      const matchesType = type === "all" || booking.type === type;

      return matchesSearch && matchesPayment && matchesStatus && matchesType;
    });
  }, [bookings, search, paymentStatus, status, type]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setMessage("");

      const res = await api.get("/admin/bookings", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setBookings(res.data || []);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to load bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getPaymentBadge = (value) => {
    if (value === "paid_simulated") {
      return "bg-emerald-50 text-emerald-700";
    }

    if (value === "simulation_only") {
      return "bg-amber-50 text-amber-700";
    }

    if (value === "failed") {
      return "bg-rose-50 text-rose-700";
    }

    return "bg-slate-100 text-slate-600";
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-violet-100 bg-gradient-to-br from-violet-50 via-white to-amber-50/40 p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-violet-800">
              Commerce audit trail
            </p>

            <h1 className="mt-1 text-3xl font-black text-slate-900">
              Bookings, carts, and receipts
            </h1>

            <p className="mt-2 text-sm text-slate-600">
              Drill into sandbox hotel reservations with guest payloads, payment
              provider, and Billplz metadata when present.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchBookings}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-violet-900 px-5 py-3 text-sm font-black text-white hover:bg-violet-950"
          >
            <RefreshCcw size={17} />
            Refresh
          </button>
        </div>

        <div className="mt-6 grid gap-3 xl:grid-cols-[1fr_180px_180px_180px]">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search booking, user, reference, hotel..."
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 pl-11 text-sm font-semibold outline-none focus:border-teal-500"
            />
          </div>

          <select
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value)}
            className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
          >
            <option value="all">All payments</option>
            <option value="simulation_only">Added to Cart</option>
            <option value="paid_simulated">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
          >
            <option value="all">All status</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
          >
            <option value="all">All types</option>
            <option value="hotel">Hotel</option>
            <option value="themePark">Theme Park</option>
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
            Loading bookings...
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="p-10 text-center text-sm font-semibold text-slate-500">
            No booking records found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-4">Booking</th>
                  <th className="px-5 py-4">User</th>
                  <th className="px-5 py-4">Trip</th>
                  <th className="px-5 py-4">Dates</th>
                  <th className="px-5 py-4">Payment</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Total</th>
                  <th className="px-5 py-4 text-right">Details</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredBookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="font-black text-slate-900">
                        {booking.itemName}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-slate-400">
                        {booking.referenceNo}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-slate-400">
                        {booking.location}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-800">
                        {booking.user?.name || "-"}
                      </p>
                      <p className="text-xs font-semibold text-slate-400">
                        {booking.user?.email || "-"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-800">
                        {booking.trip?.title || "-"}
                      </p>
                      <p className="text-xs font-semibold text-slate-400">
                        {booking.trip?.destination || "-"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                        <CalendarDays size={15} />
                        {formatDate(booking.startDate)} -{" "}
                        {formatDate(booking.endDate)}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-black ${getPaymentBadge(
                          booking.paymentStatus
                        )}`}
                      >
                        {booking.paymentStatus}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-black ${
                          booking.status === "cancelled"
                            ? "bg-rose-50 text-rose-700"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {booking.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 font-black text-slate-900">
                      RM {Number(booking.totalPrice || 0).toFixed(2)}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedBooking(booking)}
                        className="inline-flex items-center gap-2 rounded-xl bg-teal-50 px-3 py-2 text-xs font-black text-teal-700 hover:bg-teal-100"
                      >
                        <CreditCard size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedBooking && (
        <BookingDetailsModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
        />
      )}
    </div>
  );
}

function formatProviderLabel(value) {
  if (value === "internal_sandbox") return "Internal sandbox";
  if (value === "billplz_sandbox") return "Billplz sandbox";
  return value || "-";
}

function BookingDetailsModal({ booking, onClose }) {
  const parts = String(booking.itemName || "").split(" - ");
  const hotelName = parts[0] || booking.itemName;
  const roomName = parts.length > 1 ? parts.slice(1).join(" - ") : "-";

  return (
    <div className="fixed inset-0 z-[20000] flex items-center justify-center bg-slate-950/60 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] border border-slate-100 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-violet-700">
              Full booking receipt
            </p>

            <h2 className="mt-1 text-2xl font-black text-slate-900">
              {hotelName}
            </h2>

            <p className="mt-1 text-sm font-semibold text-slate-500">
              Room / package: {roomName}
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-400">
              Reference: {booking.referenceNo}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-slate-100 px-4 py-2 text-sm font-black text-slate-600 hover:bg-slate-200"
          >
            Close
          </button>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <DetailBox label="Guest account name" value={booking.user?.name || "-"} />
          <DetailBox label="Guest account email" value={booking.user?.email || "-"} />
          <DetailBox label="Trip title" value={booking.trip?.title || "-"} />
          <DetailBox
            label="Trip destination"
            value={booking.trip?.destination || "-"}
          />
          <DetailBox label="Hotel / area" value={booking.location || "-"} />
          <DetailBox label="Check-in" value={formatDate(booking.startDate)} />
          <DetailBox label="Check-out" value={formatDate(booking.endDate)} />
          <DetailBox label="Guests" value={booking.guests || 1} />
          <DetailBox label="Rooms" value={booking.rooms || 1} />
          <DetailBox label="Price per night (unit)" value={`RM ${booking.pricePerUnit}`} />
          <DetailBox label="Total price" value={`RM ${Number(booking.totalPrice || 0).toFixed(2)}`} />
          <DetailBox label="Payment status" value={booking.paymentStatus} />
          <DetailBox
            label="Payment provider"
            value={formatProviderLabel(booking.paymentProvider)}
          />
          <DetailBox label="Booking status" value={booking.status} />
          <DetailBox
            label="Created"
            value={new Date(booking.createdAt).toLocaleString("en-MY")}
          />
        </div>

        {(booking.billplzBillId || booking.billplzUrl) && (
          <div className="mt-6 rounded-[1.5rem] border border-indigo-100 bg-indigo-50/60 p-5">
            <h3 className="text-lg font-black text-indigo-950">Billplz</h3>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <DetailBox label="Bill ID" value={booking.billplzBillId || "-"} />
              <DetailBox
                label="Bill URL"
                value={booking.billplzUrl || "-"}
              />
            </div>
          </div>
        )}

        <div className="mt-6 rounded-[1.5rem] bg-slate-50 p-5">
          <h3 className="text-lg font-black text-slate-900">Guest contact</h3>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <DetailBox
              label="Given name"
              value={booking.guestInfo?.givenName || "-"}
            />
            <DetailBox
              label="Surname"
              value={booking.guestInfo?.surname || "-"}
            />
            <DetailBox
              label="Guest email"
              value={booking.guestInfo?.email || "-"}
            />
            <DetailBox
              label="Guest phone"
              value={booking.guestInfo?.phone || "-"}
            />
            <DetailBox
              label="Nationality"
              value={booking.guestInfo?.nationality || "-"}
            />
          </div>
        </div>

        <div className="mt-6 rounded-[1.5rem] border border-slate-100 bg-white p-5 shadow-sm">
          <h3 className="text-lg font-black text-slate-900">Room preferences</h3>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <DetailBox
              label="Lift preference"
              value={booking.specialRequest?.liftPreference || "—"}
            />
            <DetailBox
              label="Special note"
              value={booking.specialRequest?.note || "—"}
            />
          </div>
        </div>

        <div className="mt-6 rounded-[1.5rem] bg-emerald-50 p-5">
          <h3 className="text-lg font-black text-emerald-900">
            Receipt notes
          </h3>

          <p className="mt-2 text-sm leading-6 text-emerald-900/90">
            FYP sandbox only. Successful payments are stored as{" "}
            <span className="font-black">paid_simulated</span> with a clear{" "}
            <span className="font-black">paymentProvider</span> discriminator
            (internal_sandbox vs billplz_sandbox).
          </p>
        </div>
      </div>
    </div>
  );
}

function DetailBox({ label, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
      <p className="text-xs font-black uppercase text-slate-400">{label}</p>
      <p className="mt-1 break-words text-sm font-bold text-slate-800">
        {value}
      </p>
    </div>
  );
}

export default AdminBookings;