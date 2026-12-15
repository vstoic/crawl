import React, { useEffect } from "react";
import L from "leaflet";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import { Link } from "react-router-dom";

const pin = (text) => L.divIcon({ className: "pin", html: `<span>${text}</span>`, iconSize: [32, 32], iconAnchor: [16, 16], popupAnchor: [0, -14] });

const FitToStops = ({ points }) => {
  const map = useMap();
  const key = JSON.stringify(points);
  useEffect(() => {
    if (points.length) map.fitBounds(points, { padding: [44, 44], maxZoom: 15, animate: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key]);
  return null;
};

// Shows venues as numbered stops joined by a dashed trail. One venue gets a plain pin.
const RouteMap = ({ venues, label }) => {
  const stops = venues.filter((v) => v && Number.isFinite(v.latitude) && Number.isFinite(v.longitude));
  const points = stops.map((v) => [v.latitude, v.longitude]);
  if (!points.length) return <div className="map map-empty">No map location yet</div>;
  return (
    <div className="map" role="region" aria-label={label}>
      <MapContainer bounds={L.latLngBounds(points).pad(0.2)} maxZoom={18} scrollWheelZoom={false}>
        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
        <FitToStops points={points} />
        {points.length > 1 && <Polyline positions={points} pathOptions={{ color: "#3a3363", weight: 4, dashArray: "1 10", lineCap: "round" }} />}
        {stops.map((venue, i) => (
          <Marker key={`${venue._id}-${i}`} position={points[i]} icon={pin(stops.length > 1 ? venues.indexOf(venue) + 1 : "")} title={venue.name} alt={venue.name}>
            <Popup><Link to={`/venueShow/${venue._id}`}>{venue.name}</Link><br />{venue.address}</Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default RouteMap;
