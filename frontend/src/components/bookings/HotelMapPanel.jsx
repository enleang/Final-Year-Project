import { useEffect, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";

const defaultCenter = [3.139, 101.6869];

const createHotelPriceIcon = (price) =>
  L.divIcon({
    className: "",
    html: `
      <div style="
        background:white;
        color:#111827;
        border:1px solid #cbd5e1;
        padding:8px 14px;
        border-radius:999px;
        font-size:13px;
        font-weight:900;
        box-shadow:0 8px 20px rgba(0,0,0,.15);
        white-space:nowrap;
      ">
        RM ${price}
      </div>
    `,
    iconSize: [90, 36],
    iconAnchor: [45, 18],
  });

function getLowestPrice(hotel) {
  if (hotel.lowestPrice) return hotel.lowestPrice;

  if (!hotel.rooms || hotel.rooms.length === 0) return 0;

  return Math.min(...hotel.rooms.map((room) => Number(room.pricePerNight || 0)));
}

function isValidCoordinate(lat, lng) {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat !== 0 &&
    lng !== 0 &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

function getHotelPosition(hotel, index) {
  const lat = Number(hotel.coordinates?.lat ?? hotel.latitude);
  const lng = Number(hotel.coordinates?.lng ?? hotel.longitude);

  if (isValidCoordinate(lat, lng)) {
    return [lat, lng];
  }

  const fallbackPoints = [
    [3.1478, 101.6953],
    [3.1569, 101.7123],
    [3.1219, 101.6765],
    [3.0738, 101.607],
    [3.159, 101.708],
  ];

  return fallbackPoints[index % fallbackPoints.length];
}

function FitMap({ hotels }) {
  const map = useMap();

  useEffect(() => {
    const points = hotels.map((hotel, index) => getHotelPosition(hotel, index));

    if (points.length > 0) {
      map.fitBounds(points, { padding: [40, 40] });
    }
  }, [hotels, map]);

  return null;
}

function HotelMapPanel({ hotels, onSelectHotel }) {
  const [isOpen, setIsOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      {/* Floating open/close tab */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`fixed left-3 top-1/2 z-[1200] flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full bg-white text-2xl font-black text-slate-700 shadow-xl ring-1 ring-slate-200 transition hover:bg-slate-50 ${
          isOpen ? "translate-x-[390px]" : "translate-x-0"
        }`}
        title={isOpen ? "Close hotel map" : "Open hotel map"}
      >
        {isOpen ? "←" : "🗺️"}
      </button>

      {/* Dark overlay on mobile/tablet */}
      {isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-[1090] bg-slate-900/30 xl:hidden"
          aria-label="Close hotel map overlay"
        />
      )}

      {/* Floating map drawer */}
      
      <aside
        className={`fixed left-0 top-0 z-[1100] h-screen ${
          expanded ? "w-[680px] max-w-[96vw]" : "w-[520px] max-w-[94vw]"
        } transform bg-white shadow-2xl transition-all duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
  type="button"
  onClick={() => setExpanded((prev) => !prev)}
  className="rounded-full bg-slate-100 px-3 py-2 text-sm font-black text-slate-600 hover:bg-slate-200"
>
  {expanded ? "Shrink" : "Expand"}
</button>
        <div className="flex h-full flex-col">
          <div className="border-b border-slate-200 bg-white px-5 py-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-lg font-black text-slate-900">Hotel Map</p>
                <p className="mt-1 text-sm text-slate-500">
                  {hotels.length} stay(s) available
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-full bg-slate-100 px-3 py-2 text-sm font-black text-slate-600 hover:bg-slate-200"
              >
                ✕
              </button>
            </div>

            <div className="mt-3 rounded-2xl bg-teal-50 px-4 py-3 text-xs font-bold text-teal-700">
              Click a hotel price marker to view rooms.
            </div>
          </div>

          <div className="relative flex-1">
            <MapContainer
              center={defaultCenter}
              zoom={12}
              className="h-full w-full"
              scrollWheelZoom
            >
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <FitMap hotels={hotels} />

              {hotels.map((hotel, index) => {
                const position = getHotelPosition(hotel, index);
                const price = getLowestPrice(hotel);

                return (
                  <Marker
                    key={`hotel-${hotel.id || hotel.code || hotel._id || index}`}
                    position={position}
                    icon={createHotelPriceIcon(price)}
                  >
                    <Popup minWidth={240}>
                      <div>
                        <p className="font-black text-slate-900">
                          {hotel.name}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {hotel.address?.full || hotel.location}
                        </p>

                        <p className="mt-2 text-sm font-black text-teal-700">
                          From RM {price}
                        </p>

                        <button
                          type="button"
                          onClick={() => {
                            onSelectHotel(hotel);
                            setIsOpen(false);
                          }}
                          className="mt-3 rounded-xl bg-orange-500 px-4 py-2 text-xs font-black text-white hover:bg-orange-600"
                        >
                          View Rooms
                        </button>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </div>
        </div>
      </aside>
    </>
  );
}

export default HotelMapPanel;