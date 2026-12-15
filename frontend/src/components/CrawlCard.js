import React from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { count } from "../util/helpers";
import Photo from "./Photo";

const CrawlCard = ({ crawl }) => {
  const allVenues = useSelector((state) => state.venues);
  const venues = crawl.venues.map((id) => allVenues[id]).filter(Boolean);
  const photos = venues.filter((v) => v.image).slice(0, 3);
  return (
    <article className="card crawl-card">
      <div className={`card-photos photos-${photos.length}`}>
        {photos.length ? photos.map((v) => <Photo key={v._id} src={v.image} />) : <Photo />}
      </div>
      <div className="card-body">
        <p className="card-kind">{crawl.category}</p>
        <h3><Link className="card-link" to={`/crawl/${crawl._id}`}>{crawl.title}</Link></h3>
        <p className="card-text">{crawl.description}</p>
        <ol className="trail trail-small">
          {venues.slice(0, 4).map((v) => <li key={v._id}>{v.name}</li>)}
        </ol>
        {venues.length > 4 && <p className="muted">and {count(venues.length - 4, "more stop")}</p>}
        <p className="facts">
          <span>{crawl.cost}</span><span>{crawl.time}</span>
          <span className="votes">{count(crawl.votecount, "vote")}</span>
        </p>
      </div>
    </article>
  );
};

export default CrawlCard;
