import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { CATEGORIES, byVotes, matches, useTitle } from "../util/helpers";
import CrawlCard from "./CrawlCard";
import RouteMap from "./RouteMap";

const Home = () => {
  useTitle("");
  const venues = useSelector((state) => state.venues);
  const crawls = Object.values(useSelector((state) => state.crawls)).sort(byVotes);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  const top = crawls[0];
  const used = CATEGORIES.filter((name) => crawls.some((c) => c.category === name));
  const shown = crawls.filter((c) =>
    (!category || c.category === category) &&
    matches(search, c.title, c.description, c.category, ...c.venues.map((id) => `${venues[id]?.name} ${venues[id]?.address}`)));

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <h1>Plan your next outing, stop by stop</h1>
          <p>Pick a crawl someone has already mapped out, or string together your own favorite places.</p>
          <div className="actions">
            <a className="button" href="#crawls" onClick={(e) => { e.preventDefault(); document.getElementById("crawls").scrollIntoView({ behavior: "smooth" }); }}>Find a crawl</a>
            <Link className="button button-light" to="/crawlCreate">Make your own</Link>
          </div>
        </div>
        {top && (
          <figure className="hero-map">
            <RouteMap venues={top.venues.map((id) => venues[id])} label={`Map of ${top.title}`} />
            <figcaption>
              <span>Top voted</span>
              <Link to={`/crawl/${top._id}`}>{top.title}</Link>
            </figcaption>
          </figure>
        )}
      </section>

      <section className="page" id="crawls">
        <div className="page-head">
          <h2>Crawls</h2>
          <input type="search" aria-label="Search crawls" placeholder="Search by name, place or area" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="filters" role="group" aria-label="Filter by category">
          {["", ...used].map((name) => (
            <button key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>{name || "All"}</button>
          ))}
        </div>
        {shown.length ? (
          <div className="grid">{shown.map((crawl) => <CrawlCard key={crawl._id} crawl={crawl} />)}</div>
        ) : (
          <div className="empty">
            <p>{crawls.length ? "No crawls match that." : "There are no crawls yet."}</p>
            {crawls.length > 0
              ? <button className="button button-quiet" onClick={() => { setSearch(""); setCategory(""); }}>Show all crawls</button>
              : <Link className="button" to="/crawlCreate">Make the first one</Link>}
          </div>
        )}
      </section>
    </>
  );
};

export default Home;
