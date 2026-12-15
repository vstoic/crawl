import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useHistory, useParams } from "react-router-dom";
import { deleteCrawl, saveCrawl } from "../store/store";
import { errorsFrom } from "../util/api";
import { count, useTitle } from "../util/helpers";
import Comments from "./Comments";
import DeleteButton from "./DeleteButton";
import Photo from "./Photo";
import RouteMap from "./RouteMap";
import { NotFound } from "./App";

const VoteButton = ({ crawl }) => {
  const user = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const voted = !!user && crawl.users.some((u) => u.user_id === user.id);

  if (!user) return <Link className="button" to={{ pathname: "/login", state: { from: `/crawl/${crawl._id}` } }}>Log in to vote</Link>;

  const vote = async () => {
    setBusy(true);
    setError("");
    const others = crawl.users.filter((u) => u.user_id !== user.id);
    try {
      await dispatch(saveCrawl({ ...crawl, users: voted ? others : [...others, { user_id: user.id }] }));
    } catch (err) {
      setError(errorsFrom(err).form || "Your vote was not saved. Try again.");
    }
    setBusy(false);
  };
  return (
    <>
      <button className={`button ${voted ? "button-quiet" : ""}`} aria-pressed={voted} disabled={busy} onClick={vote}>
        {voted ? "Voted. Take it back" : "Vote for this crawl"}
      </button>
      {error && <p className="error" role="alert">{error}</p>}
    </>
  );
};

const CrawlPage = () => {
  const { id } = useParams();
  const history = useHistory();
  const dispatch = useDispatch();
  const crawl = useSelector((state) => state.crawls[id]);
  const allVenues = useSelector((state) => state.venues);
  const creator = useSelector((state) => state.users[crawl?.creator_id]);
  const user = useSelector((state) => state.user);
  useTitle(crawl?.title);

  if (!crawl) return <NotFound what="crawl" />;
  const venues = crawl.venues.map((venueId) => allVenues[venueId]).filter(Boolean);
  const isMine = user?.id === crawl.creator_id;

  return (
    <div className="page">
      <header className="detail-head">
        <p className="card-kind">{crawl.category}</p>
        <h1>{crawl.title}</h1>
        <p className="lead">{crawl.description}</p>
        {creator && <p className="muted">Planned by <Link to={`/users/${creator._id}`}>{creator.username}</Link></p>}
        <dl className="fact-row">
          <div><dt>Votes</dt><dd>{crawl.votecount}</dd></div>
          <div><dt>Cost</dt><dd>{crawl.cost}</dd></div>
          <div><dt>Time</dt><dd>{crawl.time}</dd></div>
          <div><dt>Distance</dt><dd>{crawl.distance}</dd></div>
        </dl>
        <div className="actions">
          <VoteButton crawl={crawl} />
          {isMine && <Link className="button button-quiet" to={`/crawlEdit/${crawl._id}`}>Edit</Link>}
          {isMine && <DeleteButton what="crawl" onDelete={async () => { await dispatch(deleteCrawl(crawl._id)); history.push("/"); }} />}
        </div>
      </header>

      <div className="detail">
        <section>
          <h2>{count(venues.length, "stop")}</h2>
          <ol className="trail">
            {venues.map((venue) => (
              <li key={venue._id}>
                <article className="stop">
                  <Photo src={venue.image} />
                  <div>
                    <h3><Link className="card-link" to={`/venueShow/${venue._id}`}>{venue.name}</Link></h3>
                    <p>{venue.description}</p>
                    <p className="muted">{venue.cost} · {venue.address}</p>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </section>
        <div className="detail-map"><RouteMap venues={venues} label={`Map of ${crawl.title}`} /></div>
      </div>
      <Comments crawlId={crawl._id} />
    </div>
  );
};

export default CrawlPage;
