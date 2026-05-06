import { useNavigate } from "react-router-dom";

function BookingEntryCard({ tripId }) {
  const navigate = useNavigate();

  return (
    <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="bg-gradient-to-r from-teal-700 via-emerald-600 to-cyan-600 px-6 py-7 text-white">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex rounded-full bg-white/15 px-4 py-2 text-xs font-bold uppercase tracking-wide text-white">
              Sandbox Booking Module
            </div>

            <h2 className="mt-4 text-3xl font-black tracking-tight">
              Complete your trip plan
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-teal-50">
              Search hotels and theme park tickets for this trip using simulated
              booking data. This feature is for FYP demonstration only.
            </p>
          </div>

          <div className="rounded-2xl bg-white/15 px-5 py-4 backdrop-blur">
            <p className="text-sm font-bold">No real payment</p>
            <p className="mt-1 text-xs text-teal-50">
              Booking and billing are simulation only.
            </p>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="grid gap-4 p-6 md:grid-cols-1">
        <button
          type="button"
          onClick={() => navigate(`/trips/${tripId}/bookings/hotels`)}
          className="group rounded-3xl border border-slate-200 bg-slate-50 p-5 text-left transition hover:-translate-y-0.5 hover:border-teal-300 hover:bg-teal-50 hover:shadow-md"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-600 text-2xl text-white">
                🏨
              </div>

              <div>
                <h3 className="text-lg font-black text-slate-900">
                  Hotel Stay
                </h3>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Search by destination, date, and number of travelers.
                </p>
              </div>
            </div>

            <span className="text-2xl font-bold text-teal-700 transition group-hover:translate-x-1">
              →
            </span>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600">
              Check-in
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600">
              Check-out
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600">
              Guests
            </span>
          </div>
        </button>
{/*
        <button
          type="button"
          onClick={() => navigate(`/trips/${tripId}/bookings/theme-parks`)}
          className="group rounded-3xl border border-slate-200 bg-slate-50 p-5 text-left transition hover:-translate-y-0.5 hover:border-orange-300 hover:bg-orange-50 hover:shadow-md"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500 text-2xl text-white">
                🎢
              </div>

              <div>
                <h3 className="text-lg font-black text-slate-900">
                  Theme Park Ticket
                </h3>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Simulate ticket booking for selected travel dates.
                </p>
              </div>
            </div>

            <span className="text-2xl font-bold text-orange-600 transition group-hover:translate-x-1">
              →
            </span>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600">
              Visit date
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600">
              Tickets
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600">
              Confirmation
            </span>
          </div>
        </button>
        */}
      </div>
    </section>
  );
}

export default BookingEntryCard;