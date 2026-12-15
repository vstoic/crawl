import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useHistory, useParams } from "react-router-dom";
import { saveCrawl } from "../store/store";
import { errorsFrom } from "../util/api";
import { CATEGORIES, COSTS, matches, useTitle } from "../util/helpers";
import Field from "./Field";
import Photo from "./Photo";
import RouteMap from "./RouteMap";
import { NotFound } from "./App";

const BLANK = { title: "", description: "", category: "", cost: "", time: "", distance: "", venues: [] };

// Makes a new crawl, or edits one when the address has an id.
const CrawlForm = () => {
  const { id } = useParams();
  const history = useHistory();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user);
  const existing = useSelector((state) => state.crawls[id]);
  const allVenues = useSelector((state) => state.venues);
  const [crawl, setCrawl] = useState(existing || BLANK);
  const [errors, setErrors] = useState({});
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  useTitle(id ? "Edit crawl" : "New crawl");

  if (id && existing?.creator_id !== user.id) return <NotFound what="crawl" />;

  // Changing a field also clears its error.
  const change = (field, value) => {
    setCrawl({ ...crawl, [field]: value });
    setErrors({ ...errors, [field]: undefined });
  };
  const set = (field) => (e) => change(field, e.target.value);
  const setStops = (venues) => change("venues", venues);
  const move = (from, to) => {
    const venues = [...crawl.venues];
    venues.splice(to, 0, ...venues.splice(from, 1));
    setStops(venues);
  };
  const choices = Object.values(allVenues)
    .filter((v) => !crawl.venues.includes(v._id) && matches(search, v.name, v.address, v.description))
    .sort((a, b) => a.name.localeCompare(b.name));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const saved = await dispatch(saveCrawl({ ...crawl, creator_id: user.id }));
      history.push(`/crawl/${saved._id}`);
    } catch (err) {
      setErrors(errorsFrom(err));
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <h1>{id ? "Edit crawl" : "New crawl"}</h1>
      <form className="form-wide" onSubmit={submit} noValidate>
        <div className="form-fields">
          <Field id="title" label="Title" error={errors.title}>
            <input value={crawl.title} onChange={set("title")} placeholder="Sunday in Queens" />
          </Field>
          <Field id="description" label="What's it about?" hint="Between 5 and 140 characters" error={errors.description}>
            <textarea rows="3" maxLength="140" value={crawl.description} onChange={set("description")} />
          </Field>
          <div className="field-row">
            <Field id="category" label="Category" error={errors.category}>
              <select value={crawl.category} onChange={set("category")}>
                <option value="" disabled>Choose one</option>
                {CATEGORIES.map((name) => <option key={name}>{name}</option>)}
              </select>
            </Field>
            <Field id="cost" label="Cost" error={errors.cost}>
              <select value={crawl.cost} onChange={set("cost")}>
                <option value="" disabled>Choose one</option>
                {COSTS.map((cost) => <option key={cost}>{cost}</option>)}
              </select>
            </Field>
          </div>
          <div className="field-row">
            <Field id="time" label="How long does it take?" error={errors.time}>
              <input value={crawl.time} onChange={set("time")} placeholder="3-4 hours" />
            </Field>
            <Field id="distance" label="How far is it?" error={errors.distance}>
              <input value={crawl.distance} onChange={set("distance")} placeholder="About 1 mile" />
            </Field>
          </div>

          <fieldset className="stops-editor">
            <legend>Stops</legend>
            {crawl.venues.length > 0 && (
              <ol className="trail">
                {crawl.venues.map((venueId, i) => {
                  const name = allVenues[venueId]?.name || "Deleted venue";
                  return (
                    <li key={venueId}>
                      <span className="stop-name">{name}</span>
                      <button type="button" className="icon-button" disabled={i === 0} aria-label={`Move ${name} up`} onClick={() => move(i, i - 1)}>↑</button>
                      <button type="button" className="icon-button" disabled={i === crawl.venues.length - 1} aria-label={`Move ${name} down`} onClick={() => move(i, i + 1)}>↓</button>
                      <button type="button" className="text-button" aria-label={`Remove ${name}`} onClick={() => setStops(crawl.venues.filter((v) => v !== venueId))}>Remove</button>
                    </li>
                  );
                })}
              </ol>
            )}
            {errors.venues && <p className="error" role="alert">Add at least one stop.</p>}
            <input type="search" aria-label="Search venues to add" placeholder="Search venues to add" value={search} onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} />
            <ul className="venue-picker">
              {choices.map((venue) => (
                <li key={venue._id}>
                  <button type="button" onClick={() => setStops([...crawl.venues, venue._id])}>
                    <Photo src={venue.image} />
                    <span><strong>{venue.name}</strong><span className="muted">{venue.address}</span></span>
                    <span className="picker-add">Add</span>
                  </button>
                </li>
              ))}
              {!choices.length && <li className="muted">No other venues match.</li>}
            </ul>
            <p className="muted">Can't find a place? <Link to="/venueCreate">Add a venue</Link> first.</p>
          </fieldset>

          {errors.form && <p className="error" role="alert">{errors.form}</p>}
          <div className="actions">
            <button className="button" disabled={busy}>{busy ? "Saving…" : id ? "Save changes" : "Create crawl"}</button>
            <button type="button" className="button button-quiet" onClick={() => history.goBack()}>Cancel</button>
          </div>
        </div>
        <div className="detail-map">
          {crawl.venues.length
            ? <RouteMap venues={crawl.venues.map((v) => allVenues[v])} label="Map of your stops" />
            : <div className="map map-empty">Your route will show up here as you add stops.</div>}
        </div>
      </form>
    </div>
  );
};

export default CrawlForm;
