import { useEffect, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet-routing-machine";
import "leaflet/dist/leaflet.css";

const isValidCoordinate = (place) => {
  const lat = Number(place?.coordinates?.lat);
  const lng = Number(place?.coordinates?.lng);

  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
};

function FitBounds({ places }) {
  const map = useMap();

  useEffect(() => {
    if (!map || !places || places.length === 0) return;

    const bounds = L.latLngBounds(
      places.map((place) => [
        Number(place.coordinates.lat),
        Number(place.coordinates.lng),
      ])
    );

    if (bounds.isValid()) {
      map.fitBounds(bounds, {
        padding: [40, 40],
      });
    }
  }, [places, map]);

  return null;
}

function Routing({ places }) {
  const map = useMap();

  useEffect(() => {
    if (!map || !places || places.length < 2) return;

    const waypoints = places.map((place) =>
      L.latLng(Number(place.coordinates.lat), Number(place.coordinates.lng))
    );

    let routingControl = null;

    try {
      routingControl = L.Routing.control({
        waypoints,
        routeWhileDragging: false,
        addWaypoints: false,
        draggableWaypoints: false,
        fitSelectedRoutes: false,
        show: false,
        createMarker: () => null,
        lineOptions: {
          styles: [
            { color: "#ffffff", opacity: 0.9, weight: 11 },
            { color: "#2563eb", opacity: 1, weight: 6 },
          ],
        },
      });

      routingControl.addTo(map);
    } catch (error) {
      console.error("Failed to create routing control:", error);
    }

    return () => {
      if (!routingControl) return;

      try {
        routingControl.getPlan()?.setWaypoints([]);
      } catch (error) {
        console.warn("Failed to clear routing waypoints:", error);
      }

      try {
        if (map && map.removeControl) {
          map.removeControl(routingControl);
        }
      } catch (error) {
        console.warn("Routing cleanup skipped:", error);
      }
    };
  }, [places, map]);

  return null;
}

const createNumberedIcon = (number, isFirst = false) =>
  L.divIcon({
    html: `
      <div style="
        background:${isFirst ? "#dc2626" : "#0f766e"};
        color:white;
        width:32px;
        height:32px;
        border-radius:9999px;
        display:flex;
        align-items:center;
        justify-content:center;
        font-weight:700;
        border:3px solid white;
        box-shadow:0 3px 8px rgba(0,0,0,0.28);
        font-size:14px;
      ">
        ${number}
      </div>
    `,
    className: "",
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });

function ItineraryMap({ places = [] }) {
  const validPlaces = useMemo(
    () => places.filter(isValidCoordinate),
    [places]
  );

  const invalidPlaces = useMemo(
    () => places.filter((place) => !isValidCoordinate(place)),
    [places]
  );

  const routeKey = useMemo(
    () => validPlaces.map((place) => place._id).join("-"),
    [validPlaces]
  );

  const defaultCenter =
    validPlaces.length > 0
      ? [
          Number(validPlaces[0].coordinates.lat),
          Number(validPlaces[0].coordinates.lng),
        ]
      : [3.139, 101.6869];

  return (
    <div>
      {invalidPlaces.length > 0 && (
        <div className="mb-3 rounded-xl bg-red-100 px-4 py-3 text-sm text-red-700">
          <p className="font-semibold">
            {invalidPlaces.length} place(s) cannot be shown on the map because
            they have invalid or missing coordinates.
          </p>

          <ul className="mt-2 list-disc pl-5">
            {invalidPlaces.map((place, index) => (
              <li key={place._id || `${place.name}-${index}`}>
                {place.name || "Unnamed place"} — lat:{" "}
                {String(place.coordinates?.lat ?? "missing")}, lng:{" "}
                {String(place.coordinates?.lng ?? "missing")}
              </li>
            ))}
          </ul>
        </div>
      )}

      <MapContainer
        center={defaultCenter}
        zoom={6}
        scrollWheelZoom={true}
        className="h-[560px] w-full rounded-2xl z-0"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitBounds places={validPlaces} />

        {validPlaces.map((place, index) => (
          <Marker
            key={place._id || `${place.name}-${index}`}
            position={[
              Number(place.coordinates.lat),
              Number(place.coordinates.lng),
            ]}
            icon={createNumberedIcon(index + 1, index === 0)}
          >
            <Popup>
              <div>
                <h3 className="font-semibold">{place.name}</h3>
                <p>Stop {index + 1}</p>
                <p>{place.state}</p>
                <p>{place.locationName}</p>
              </div>
            </Popup>
          </Marker>
        ))}

        {validPlaces.length >= 2 && (
          <Routing key={routeKey} places={validPlaces} />
        )}
      </MapContainer>
    </div>
  );
}

export default ItineraryMap;