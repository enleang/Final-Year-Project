function clampPrice(value, min, max) {
  const numberValue = Number(value);

  if (Number.isNaN(numberValue)) return min;

  return Math.min(max, Math.max(min, numberValue));
}

function HotelFilterPanel({
  sortBy,
  setSortBy,
  minPrice,
  setMinPrice,
  maxPrice,
  setMaxPrice,
  useHotelbedsData,
  searchingHotelbeds,
}) {
  const handleMinPriceChange = (value) => {
    const nextValue = clampPrice(value, 0, 10000);
    setMinPrice(Math.min(nextValue, maxPrice));
  };

  const handleMaxPriceChange = (value) => {
    const nextValue = clampPrice(value, 0, 10000);
    setMaxPrice(Math.max(nextValue, minPrice));
  };

  return (
    <aside className="h-fit rounded-[1.7rem] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-slate-900">Filter stays</h2>
          <p className="mt-1 text-xs font-semibold text-slate-400">
            Search by state/city using the search bar.
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-[11px] font-black uppercase ${
            useHotelbedsData
              ? "bg-blue-50 text-blue-700"
              : "bg-amber-50 text-amber-700"
          }`}
        >
          {useHotelbedsData ? "Hotelbeds" : "Sandbox"}
        </span>
      </div>

      <div className="mt-5">
        <label className="text-xs font-black uppercase text-slate-400">
          Sort by
        </label>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-teal-500"
        >
          <option value="recommended">Recommended</option>
          <option value="rating">Highest rating</option>
          <option value="priceLow">Lowest price</option>
          <option value="priceHigh">Highest price</option>
          <option value="nameAZ">Name A-Z</option>
        </select>
      </div>

      <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-black text-slate-900">Price range</p>
            <p className="mt-1 text-xs font-semibold text-slate-400">
              RM 0 to RM 10,000
            </p>
          </div>

          <p className="text-right text-xs font-black text-teal-700">
            RM {minPrice}
            <br />
            to RM {maxPrice}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-black uppercase text-slate-400">
              Min
            </label>

            <input
              type="number"
              min="0"
              max="10000"
              value={minPrice}
              onChange={(e) => handleMinPriceChange(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-3 py-3 text-sm font-bold outline-none focus:border-teal-500"
            />
          </div>

          <div>
            <label className="text-xs font-black uppercase text-slate-400">
              Max
            </label>

            <input
              type="number"
              min="0"
              max="10000"
              value={maxPrice}
              onChange={(e) => handleMaxPriceChange(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-3 py-3 text-sm font-bold outline-none focus:border-teal-500"
            />
          </div>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-500">
              Minimum price
            </label>

            <input
              type="range"
              min="0"
              max="10000"
              step="50"
              value={minPrice}
              onChange={(e) => handleMinPriceChange(e.target.value)}
              className="mt-2 w-full accent-teal-700"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500">
              Maximum price
            </label>

            <input
              type="range"
              min="0"
              max="10000"
              step="50"
              value={maxPrice}
              onChange={(e) => handleMaxPriceChange(e.target.value)}
              className="mt-2 w-full accent-orange-500"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setMinPrice(0);
            setMaxPrice(10000);
          }}
          className="mt-5 w-full rounded-2xl bg-white px-4 py-3 text-sm font-black text-slate-600 shadow-sm hover:bg-slate-100"
        >
          Reset price
        </button>
      </div>

      <div className="mt-5 rounded-2xl bg-amber-50 p-4">
        <p className="text-sm font-bold text-amber-800">Sandbox payment</p>
        <p className="mt-1 text-xs leading-5 text-amber-700">
          Hotelbeds is used for hotel search by default. Reservation and payment
          are still simulated for your FYP.
        </p>
      </div>

      {searchingHotelbeds && (
        <div className="mt-5 rounded-2xl bg-blue-50 p-4">
          <p className="text-sm font-bold text-blue-800">Searching...</p>
          <p className="mt-1 text-xs leading-5 text-blue-700">
            Loading Hotelbeds test availability.
          </p>
        </div>
      )}
    </aside>
  );
}

export default HotelFilterPanel;