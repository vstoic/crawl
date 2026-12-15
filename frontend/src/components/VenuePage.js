import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useHistory, useParams } from "react-router-dom";
import { deleteVenue } from "../store/store";
import { byVotes, useTitle, webAddress } from "../util/helpers";
import CrawlCard from "./CrawlCard";
import DeleteButton from "./DeleteButton";
import Photo from "./Photo";
import RouteMap from "./RouteMap";
import { NotFound } from "./App";

const VenuePage = () => {
  const { id } = useParams();
  const history = useHistory();
  const dispatch = useDispatch();
  const venue = useSelector((state) => state.venues[id]);
  const user = useSelector((state) => state.user);
  const crawls = Object.values(useSelector((state) => state.crawls)).filter((c) => c.venues.includes(id)).sort(byVotes);
  useTitle(venue?.name);

  if (!venue) return <NotFound what="venue" />;
  const website = webAddress(venue.website);
  const isMine = user?.id === venue.creator_id;

  return (
    <div className="page">
      <div className="venue-top">
        <Photo src={venue.image} alt={venue.name} />
        <div>
          <h1>{venue.name}</h1>
          <p className="lead">{venue.description}</p>
          <dl className="fact-row">
            <div><dt>Cost</dt><dd>{venue.cost}</dd></div>
            <div><dt>Address</dt><dd>{venue.address}</dd></div>
          </dl>
          <div className="actions">
            {website && <a className="button" href={website} target="_blank" rel="noreferrer">Visit website</a>}
            {isMine && <Link className="button button-quiet" to={`/venueEdit/${id}`}>Edit</Link>}
            {/* A venue that crawls still use can't be deleted from here: it would leave holes in their routes. */}
            {isMine && !crawls.length && <DeleteButton what="venue" onDelete={async () => { await dispatch(deleteVenue(id)); history.push("/venues"); }} />}
          </div>
        </div>
      </div>
      <div className="venue-map"><RouteMap venues={[venue]} label={`Map of ${venue.name}`} /></div>
      {crawls.length > 0 && (
        <section>
          <h2>Crawls that stop here</h2>
          <div className="grid">{crawls.map((crawl) => <CrawlCard key={crawl._id} crawl={crawl} />)}</div>
        </section>
      )}
    </div>
  );
};

export default VenuePage;
