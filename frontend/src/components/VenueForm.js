import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useHistory, useParams } from "react-router-dom";
import { saveVenue } from "../store/store";
import { errorsFrom, findAddress, uploadPhoto } from "../util/api";
import { COSTS, useTitle, webAddress } from "../util/helpers";
import Field from "./Field";
import Photo from "./Photo";
import RouteMap from "./RouteMap";
import { NotFound } from "./App";

const BLANK = { name: "", description: "", cost: "", address: "", website: "", image: "" };

// Adds a venue, or edits one when the address has an id.
const VenueForm = () => {
  const { id } = useParams();
  const history = useHistory();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user);
  const existing = useSelector((state) => state.venues[id]);
  const [venue, setVenue] = useState({ ...BLANK, ...existing });
  const [places, setPlaces] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState("");
  useTitle(id ? "Edit venue" : "Add a venue");

  if (id && existing?.creator_id !== user.id) return <NotFound what="venue" />;

  // Changing a field also clears its error.
  const set = (field) => (e) => {
    setVenue({ ...venue, [field]: e.target.value });
    setErrors({ ...errors, [field]: undefined });
  };
  // A new address needs a new spot on the map.
  const setAddress = (e) => {
    setPlaces(null);
    setErrors({ ...errors, address: undefined });
    setVenue({ ...venue, address: e.target.value, latitude: undefined, longitude: undefined });
  };

  const find = async () => {
    setBusy("address");
    setErrors({});
    try {
      const found = await findAddress(venue.address);
      setPlaces(found);
      if (!found.length) setErrors({ address: "No match. Try the street number, street and city." });
    } catch (err) {
      setErrors({ address: "Address search isn't working right now. Try again in a minute." });
    }
    setBusy("");
  };

  const addPhoto = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setBusy("photo");
    setErrors({});
    try {
      const image = await uploadPhoto(file);
      setVenue((current) => ({ ...current, image }));
    } catch (err) {
      setErrors({ image: "That photo didn't upload. Try a different one." });
    }
    setBusy("");
  };

  const submit = async (e) => {
    e.preventDefault();
    if (venue.website && !webAddress(venue.website)) return setErrors({ website: "Enter a web address, like example.com" });
    if (venue.address && !venue.latitude) return setErrors({ address: "Press Find address and pick the right match." });
    setBusy("save");
    setErrors({});
    try {
      const saved = await dispatch(saveVenue({ ...venue, website: webAddress(venue.website) || "", creator_id: user.id }));
      history.push(`/venueShow/${saved._id}`);
    } catch (err) {
      setErrors(errorsFrom(err));
      setBusy("");
    }
  };

  // Without an address there is no map spot either, so one message is enough.
  const mapError = !errors.address && (errors.latitude || errors.longitude);

  return (
    <div className="page">
      <h1>{id ? "Edit venue" : "Add a venue"}</h1>
      <form className="form-wide" onSubmit={submit} noValidate>
        <div className="form-fields">
          <Field id="name" label="Name" error={errors.name}>
            <input value={venue.name} onChange={set("name")} />
          </Field>
          <Field id="description" label="What's it like?" error={errors.description}>
            <textarea rows="3" value={venue.description} onChange={set("description")} />
          </Field>
          <Field id="cost" label="Cost" error={errors.cost}>
            <select value={venue.cost} onChange={set("cost")}>
              <option value="" disabled>Choose one</option>
              {COSTS.map((cost) => <option key={cost}>{cost}</option>)}
            </select>
          </Field>
          <Field id="address" label="Address" error={errors.address} hint={venue.latitude ? "Found on the map" : "Type it, then press Find address"}>
            <input value={venue.address} onChange={setAddress} placeholder="45 E 18th St, New York"
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (venue.address.trim()) find(); } }} />
          </Field>
          {!venue.latitude && (
            <button type="button" className="button button-quiet" disabled={!venue.address.trim() || busy === "address"} onClick={find}>
              {busy === "address" ? "Searching…" : "Find address"}
            </button>
          )}
          {places?.length > 0 && !venue.latitude && (
            <ul className="places" aria-label="Matching addresses">
              {places.map((place) => (
                <li key={`${place.latitude},${place.longitude}`}>
                  <button type="button" onClick={() => setVenue({ ...venue, ...place })}>{place.address}</button>
                </li>
              ))}
            </ul>
          )}
          <Field id="website" label="Website (optional)" error={errors.website}>
            <input type="url" value={venue.website} onChange={set("website")} placeholder="example.com" />
          </Field>
          <Field id="image" label="Photo (optional)" error={errors.image} hint={busy === "photo" ? "Uploading…" : undefined}>
            <input type="file" accept="image/*" onChange={addPhoto} />
          </Field>
          {venue.image && <Photo src={venue.image} alt="Venue" className="photo-preview" />}
          {(errors.form || mapError) && <p className="error" role="alert">{errors.form || mapError}</p>}
          <div className="actions">
            <button className="button" disabled={!!busy}>{busy === "save" ? "Saving…" : id ? "Save changes" : "Add venue"}</button>
            <button type="button" className="button button-quiet" onClick={() => history.goBack()}>Cancel</button>
          </div>
        </div>
        <div className="detail-map">
          {venue.latitude
            ? <RouteMap venues={[venue]} label="Map of this venue" />
            : <div className="map map-empty">The venue will show up here once you find its address.</div>}
        </div>
      </form>
    </div>
  );
};

export default VenueForm;
