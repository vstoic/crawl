import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import { updateUser } from "../store/store";
import { uploadPhoto } from "../util/api";
import { byVotes, count, useTitle } from "../util/helpers";
import CrawlCard from "./CrawlCard";
import Photo from "./Photo";
import { VenueCard } from "./Venues";
import { NotFound } from "./App";

const Profile = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const person = useSelector((state) => state.users[id]);
  const user = useSelector((state) => state.user);
  const crawls = Object.values(useSelector((state) => state.crawls)).filter((c) => c.creator_id === id).sort(byVotes);
  const venues = Object.values(useSelector((state) => state.venues)).filter((v) => v.creator_id === id);
  const [note, setNote] = useState("");
  useTitle(person?.username);

  if (!person) return <NotFound what="person" />;
  const isMe = user?.id === id;

  const changePhoto = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setNote("Uploading…");
    try {
      await dispatch(updateUser({ id, profileImage: await uploadPhoto(file) }));
      setNote("Photo saved");
    } catch (err) {
      setNote("That photo didn't upload. Try a different one.");
    }
  };

  return (
    <div className="page">
      <header className="profile">
        <Photo src={person.profileImage} className="avatar" />
        <div>
          <h1>{person.username}</h1>
          <p className="muted">
            Joined {new Date(person.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long" })} · {count(crawls.length, "crawl")} · {count(venues.length, "venue")}
          </p>
          {isMe && (
            <p className="actions">
              <label className="button button-quiet file-button">Change photo<input type="file" accept="image/*" onChange={changePhoto} /></label>
              <span role="status">{note}</span>
            </p>
          )}
        </div>
      </header>
      <section>
        <h2>Crawls</h2>
        {crawls.length
          ? <div className="grid">{crawls.map((crawl) => <CrawlCard key={crawl._id} crawl={crawl} />)}</div>
          : <div className="empty"><p>{isMe ? "You haven't made a crawl yet." : "No crawls yet."}</p>{isMe && <Link className="button" to="/crawlCreate">New crawl</Link>}</div>}
      </section>
      {venues.length > 0 && (
        <section>
          <h2>Venues</h2>
          <div className="grid">{venues.map((venue) => <VenueCard key={venue._id} venue={venue} />)}</div>
        </section>
      )}
    </div>
  );
};

export default Profile;
