import { useEffect } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";

const defaultCenter = [3.139, 101.6869];

const hotelIcon = L.divIcon({
  className: "",
  html: `
    <div style="
      background:#0f766e;
      color:white;
      padding:6px 10px;
      border-radius:999px;
      font-size:12px;
      font-weight:800;
      box-shadow:0 8px 20px rgba(15,118,110,.25);
      white-space:nowrap;
    ">
      Hotel
    </div>
  `,
});

function FitMap({ hotels }) {
  const map = useMap();

  useEffect(() => {
    const validPoints = hotels
      .map((hotel) => {
        const lat = Number(hotel.coordinates?.lat);
        const lng = Number(hotel.coordinates?.lng);

        if (
          Number.isFinite(lat) &&
          Number.isFinite(lng) &&
          lat !== 0 &&
          lng !== 0
        ) {
          return [lat, lng];
        }

        return null;
      })
      .filter(Boolean);

    if (validPoints.length > 0) {
      map.fitBounds(validPoints, { padding: [40, 40] });
    }
  }, [hotels, map]);

  return null;
}

function getFallbackCoordinate(index) {
  const fallbackPoints = [
    [3.1478, 101.6953],
    [3.1569, 101.7123],
    [3.1219, 101.6765],
    [3.0738, 101.607],
    [3.159, 101.708],
  ];

  return fallbackPoints[index % fallbackPoints.length];
}

function HotelMapPanel({ hotels, onSelectHotel }) {
  return (
    <div className="sticky top-24 hidden h-[calc(100vh-7rem)] overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm xl:block">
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
          const lat = Number(hotel.coordinates?.lat);
          const lng = Number(hotel.coordinates?.lng);

          const position =
            Number.isFinite(lat) &&
            Number.isFinite(lng) &&
            lat !== 0 &&
            lng !== 0
              ? [lat, lng]
              : getFallbackCoordinate(index);

          return (
            <Marker key={hotel.id} position={position} icon={hotelIcon}>
              <Popup>
                <div className="w-52">
                  <p className="font-bold text-slate-900">{hotel.name}</p>

                  <p className="mt-1 text-xs text-slate-500">
                    {hotel.address?.full || hotel.location}
                  </p>

                  <p className="mt-2 font-bold text-teal-700">
                    From RM{" "}
                    {hotel.lowestPrice || hotel.rooms?.[0]?.pricePerNight || 0}
                  </p>

                  <button
                    type="button"
                    onClick={() => onSelectHotel(hotel)}
                    className="mt-2 rounded-lg bg-orange-500 px-3 py-2 text-xs font-bold text-white"
                  >
                    View rooms
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}

export default HotelMapPanel;