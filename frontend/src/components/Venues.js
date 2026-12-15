import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { matches, useTitle } from "../util/helpers";
import Photo from "./Photo";

export const VenueCard = ({ venue }) => (
  <article className="card venue-card">
    <Photo src={venue.image} />
    <div className="card-body">
      <h3><Link className="card-link" to={`/venueShow/${venue._id}`}>{venue.name}</Link></h3>
      <p className="card-text">{venue.description}</p>
      <p className="muted">{venue.cost} · {venue.address}</p>
    </div>
  </article>
);

const Venues = () => {
  useTitle("Venues");
  const venues = Object.values(useSelector((state) => state.venues)).sort((a, b) => a.name.localeCompare(b.name));
  const [search, setSearch] = useState("");
  const shown = venues.filter((v) => matches(search, v.name, v.description, v.address));
  return (
    <div className="page">
      <div className="page-head">
        <h1>Venues</h1>
        <input type="search" aria-label="Search venues" placeholder="Search by name or area" value={search} onChange={(e) => setSearch(e.target.value)} />
        <Link className="button button-quiet" to="/venueCreate">Add a venue</Link>
      </div>
      {shown.length
        ? <div className="grid">{shown.map((venue) => <VenueCard key={venue._id} venue={venue} />)}</div>
        : <div className="empty"><p>{venues.length ? "No venues match that." : "There are no venues yet."}</p></div>}
    </div>
  );
};

export default Venues;
