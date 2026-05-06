import { useEffect, useMemo, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import {
  Building2,
  ChevronLeft,
  Eye,
  EyeOff,
  Map as MapIcon,
  MapPinned,
  Route,
  X,
} from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine";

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

const createItineraryIcon = (stopIndex) =>
  L.divIcon({
    className: "",
    html: `
      <div style="
        background:#0f766e;
        color:white;
        min-width:26px;
        height:26px;
        padding:0 6px;
        border-radius:999px;
        display:flex;
        align-items:center;
        justify-content:center;
        font-size:11px;
        font-weight:900;
        border:2px solid white;
        box-shadow:0 4px 12px rgba(0,0,0,.2);
      ">${stopIndex}</div>
    `,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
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

function FitMapBounds({ points }) {
  const map = useMap();

  useEffect(() => {
    if (!points || points.length === 0) {
      return;
    }

    if (points.length === 1) {
      map.setView(points[0], 12);
      return;
    }

    map.fitBounds(points, { padding: [48, 48], maxZoom: 14 });
  }, [points, map]);

  return null;
}

function groupItineraryByDay(stops) {
  const order = [];
  const groupedStops = new globalThis.Map();

  for (const s of stops || []) {
    const key = s.dayLabel || "Itinerary";
    if (!groupedStops.has(key)) {
      groupedStops.set(key, []);
      order.push(key);
    }
    groupedStops.get(key).push(s);
  }

  return order.map((key) => ({ id: key, stops: groupedStops.get(key) }));
}

function ItineraryDayRoutes({ groups, visible }) {
  const map = useMap();

  useEffect(() => {
    if (!map || !visible || !groups?.length) {
      return;
    }

    const colors = [
      "#f97316",
      "#14b8a6",
      "#6366f1",
      "#ec4899",
      "#22c55e",
      "#8b5cf6",
    ];
    const dashes = ["", "12 8", "4 6", "16 8 2 8", "10 5 2 5"];
    const controls = [];

    groups.forEach((group, idx) => {
      const waypoints = (group.stops || []).map((s) =>
        L.latLng(Number(s.lat), Number(s.lng))
      );

      if (waypoints.length < 2) return;

      try {
        const control = L.Routing.control({
          waypoints,
          routeWhileDragging: false,
          addWaypoints: false,
          draggableWaypoints: false,
          fitSelectedRoutes: false,
          show: false,
          createMarker: () => null,
          lineOptions: {
            styles: [
              { color: "#ffffff", opacity: 0.88, weight: 10 },
              {
                color: colors[idx % colors.length],
                opacity: 1,
                weight: 5,
                ...(dashes[idx % dashes.length]
                  ? { dashArray: dashes[idx % dashes.length] }
                  : {}),
              },
            ],
          },
        });

        control.addTo(map);
        controls.push(control);
      } catch (e) {
        console.error("Hotel map route error", e);
      }
    });

    return () => {
      controls.forEach((c) => {
        try {
          c.getPlan()?.setWaypoints([]);
        } catch {
          // ignore
        }
        try {
          map.removeControl(c);
        } catch {
          // ignore
        }
      });
    };
  }, [map, groups, visible]);

  return null;
}

function HotelMapPanel({ hotels = [], itineraryStops = [], onSelectHotel }) {
  const [isOpen, setIsOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showHotels, setShowHotels] = useState(true);
  const [showItinerary, setShowItinerary] = useState(true);

  const hotelPoints = useMemo(() => {
    if (!showHotels) {
      return [];
    }

    return hotels.map((hotel, index) => getHotelPosition(hotel, index));
  }, [hotels, showHotels]);

  const itineraryPoints = useMemo(() => {
    if (!showItinerary) {
      return [];
    }

    return (itineraryStops || [])
      .map((stop) => {
        const lat = Number(stop.lat);
        const lng = Number(stop.lng);

        if (!isValidCoordinate(lat, lng)) {
          return null;
        }

        return [lat, lng];
      })
      .filter(Boolean);
  }, [itineraryStops, showItinerary]);

  const fitPoints = useMemo(() => {
    return [...hotelPoints, ...itineraryPoints];
  }, [hotelPoints, itineraryPoints]);

  const itineraryRouteGroups = useMemo(() => {
    return groupItineraryByDay(itineraryStops).filter(
      (g) => (g.stops || []).length >= 2
    );
  }, [itineraryStops]);

  const drawerWidthClass = expanded
    ? "w-[min(680px,96vw)]"
    : "w-[min(520px,94vw)]";

  const toggleShiftClass = expanded
    ? "translate-x-[min(680px,calc(96vw-12px))]"
    : "translate-x-[min(520px,calc(94vw-12px))]";

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`fixed left-4 top-1/2 z-[1200] flex -translate-y-1/2 items-center gap-2 rounded-2xl border border-teal-200 bg-white px-3 py-2.5 text-sm font-black text-teal-900 shadow-lg transition-transform duration-300 hover:bg-teal-50 sm:px-4 ${
          isOpen ? toggleShiftClass : "translate-x-0"
        }`}
        title={isOpen ? "Close hotel map" : "Open hotel map"}
      >
        {isOpen ? (
          <ChevronLeft size={20} strokeWidth={2.5} />
        ) : (
          <>
            <MapPinned size={20} strokeWidth={2.25} />
            <span className="hidden sm:inline">Hotels map</span>
            <MapIcon size={18} className="sm:hidden text-teal-700" />
          </>
        )}
      </button>

      {isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-[1090] bg-slate-900/30 xl:hidden"
          aria-label="Close hotel map overlay"
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-[1100] h-screen ${drawerWidthClass} transform border-r border-slate-200 bg-white shadow-2xl transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full min-h-0 flex-col">
          <div className="border-b border-slate-200 bg-white px-5 py-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-lg font-black text-slate-900">Booking map</p>
                <p className="mt-1 text-sm text-slate-500">
                  {hotels.length} hotel marker(s)
                  {itineraryStops?.length
                    ? ` · ${itineraryStops.length} trip stop(s) · ${itineraryRouteGroups.length} day route(s)`
                    : ""}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-black text-slate-700 hover:bg-slate-200"
                >
                  {expanded ? "Narrow" : "Wider"}
                </button>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-xl bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
                  title="Close"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setShowHotels((p) => !p)}
                className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-black transition ${
                  showHotels
                    ? "bg-orange-100 text-orange-900 ring-2 ring-orange-200"
                    : "bg-slate-100 text-slate-500"
                }`}
                title="Toggle hotel price markers"
              >
                {showHotels ? <Eye size={16} /> : <EyeOff size={16} />}
                <Building2 size={15} />
                Hotels
              </button>

              <button
                type="button"
                onClick={() => setShowItinerary((p) => !p)}
                disabled={!itineraryStops?.length}
                className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-black transition disabled:cursor-not-allowed disabled:opacity-40 ${
                  showItinerary
                    ? "bg-teal-100 text-teal-900 ring-2 ring-teal-200"
                    : "bg-slate-100 text-slate-500"
                }`}
                title="Toggle trip stops and day routes"
              >
                {showItinerary ? <Eye size={16} /> : <EyeOff size={16} />}
                <Route size={15} />
                Trip places
              </button>
            </div>

            <div className="mt-3 rounded-2xl bg-teal-50 px-4 py-3 text-xs font-bold text-teal-800">
              Toggle <span className="font-black">Hotels</span> vs{" "}
              <span className="font-black">Trip places</span> to compare
              accommodation with your planned driving route. Tap a price bubble
              to open that hotel.
            </div>
          </div>

          <div className="relative min-h-0 flex-1">
            <MapContainer
              center={defaultCenter}
              zoom={12}
              className="h-full w-full min-h-[min(72vh,560px)]"
              scrollWheelZoom
            >
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <FitMapBounds points={fitPoints} />

              <ItineraryDayRoutes
                groups={itineraryRouteGroups}
                visible={showItinerary}
              />

              {showHotels &&
                hotels.map((hotel, index) => {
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

              {showItinerary &&
                (itineraryStops || []).map((stop, index) => {
                  const lat = Number(stop.lat);
                  const lng = Number(stop.lng);

                  if (!isValidCoordinate(lat, lng)) {
                    return null;
                  }

                  const label = stop.stopIndex || index + 1;

                  return (
                    <Marker
                      key={`it-${stop._id || index}`}
                      position={[lat, lng]}
                      icon={createItineraryIcon(label)}
                    >
                      <Popup minWidth={220}>
                        <div>
                          <p className="text-[10px] font-black uppercase text-teal-700">
                            {stop.dayLabel || "Itinerary"}
                          </p>
                          <p className="font-black text-slate-900">
                            {stop.name || "Stop"}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            Saved trip place (not a hotel booking).
                          </p>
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
