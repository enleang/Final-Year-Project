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

const formatDistance = (meters) => {
  if (!Number.isFinite(meters)) return "";
  const km = meters / 1000;
  return `${km.toFixed(1)} km`;
};

const formatDuration = (seconds) => {
  if (!Number.isFinite(seconds)) return "";

  const minutes = Math.round(seconds / 60);

  if (minutes < 60) {
    return `${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return `${hours} hr`;
  }

  return `${hours} hr ${remainingMinutes} min`;
};

function ResizeMap() {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 300);

    return () => clearTimeout(timer);
  }, [map]);

  return null;
}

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

function DayRouting({ routeGroups, onRouteSummariesChange }) {
  const map = useMap();

  useEffect(() => {
    if (!map || !routeGroups || routeGroups.length === 0) {
      onRouteSummariesChange?.({});
      return;
    }

    const controls = [];
    const summaries = {};

    routeGroups.forEach((group) => {
      const validPlaces = (group.places || []).filter(isValidCoordinate);

      if (validPlaces.length < 2) return;

      const waypoints = validPlaces.map((place) =>
        L.latLng(Number(place.coordinates.lat), Number(place.coordinates.lng))
      );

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
              {
                color: "#ffffff",
                opacity: 0.92,
                weight: 11,
              },
              {
                color: group.color || "#2563eb",
                opacity: 1,
                weight: 6,
                ...(group.dashPattern
                  ? { dashArray: group.dashPattern }
                  : {}),
              },
            ],
          },
        });

        control.on("routesfound", (e) => {
          const route = e.routes?.[0];

          if (!route?.summary) return;

          summaries[group.id] = {
            distanceMeters: route.summary.totalDistance,
            durationSeconds: route.summary.totalTime,
            distanceText: formatDistance(route.summary.totalDistance),
            durationText: formatDuration(route.summary.totalTime),
          };

          onRouteSummariesChange?.({ ...summaries });
        });

        control.addTo(map);
        controls.push(control);
      } catch (error) {
        console.error("Failed to create day route:", error);
      }
    });

    return () => {
      controls.forEach((control) => {
        try {
          control.getPlan()?.setWaypoints([]);
        } catch {
          // ignore cleanup issue
        }

        try {
          map.removeControl(control);
        } catch {
          // ignore cleanup issue
        }
      });
    };
  }, [map, routeGroups, onRouteSummariesChange]);

  return null;
}

const createNumberedIcon = (number, color = "#0f766e") =>
  L.divIcon({
    html: `
      <div style="
        background:${color};
        color:white;
        width:34px;
        height:34px;
        border-radius:9999px;
        display:flex;
        align-items:center;
        justify-content:center;
        font-weight:800;
        border:3px solid white;
        box-shadow:0 3px 8px rgba(0,0,0,0.28);
        font-size:14px;
      ">
        ${number}
      </div>
    `,
    className: "",
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });

function ItineraryMap({
  places = [],
  routeGroups = [],
  onRouteSummariesChange,
}) {
  const validPlaces = useMemo(
    () => places.filter(isValidCoordinate),
    [places]
  );

  const invalidPlaces = useMemo(
    () => places.filter((place) => !isValidCoordinate(place)),
    [places]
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
            {invalidPlaces.length} stop(s) cannot be shown on the map because
            they have invalid or missing coordinates.
          </p>
        </div>
      )}

      <MapContainer
        center={defaultCenter}
        zoom={6}
        scrollWheelZoom={true}
        className="z-0 h-[min(88vh,calc(100vh-64px))] min-h-[480px] w-full rounded-2xl"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <ResizeMap />
        <FitBounds places={validPlaces} />

        {validPlaces.map((place, index) => (
          <Marker
            key={place._id || `${place.name}-${index}`}
            position={[
              Number(place.coordinates.lat),
              Number(place.coordinates.lng),
            ]}
            icon={createNumberedIcon(
              place.stopNumber || index + 1,
              place.dayColor || "#0f766e"
            )}
          >
            <Popup>
              <div className="min-w-[190px]">
                <p className="text-xs font-semibold text-slate-500">
                  {place.dayLabel
                    ? `${place.dayLabel} • Stop ${
                        place.stopNumber || index + 1
                      }`
                    : `Stop ${index + 1}`}
                </p>

                <h3 className="font-bold text-slate-900">{place.name}</h3>

                {place.locationName && (
                  <p className="mt-1 text-sm text-slate-600">
                    {place.locationName}
                  </p>
                )}

                {place.description &&
                  place.description !== "User added custom place" &&
                  place.description !== "Custom place" && (
                    <p className="mt-2 text-sm text-slate-500">
                      {place.description}
                    </p>
                  )}
              </div>
            </Popup>
          </Marker>
        ))}

        <DayRouting
          routeGroups={routeGroups}
          onRouteSummariesChange={onRouteSummariesChange}
        />
      </MapContainer>
    </div>
  );
}

export default ItineraryMap;