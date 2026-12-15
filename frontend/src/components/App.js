import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Redirect, Route, Switch, useLocation } from "react-router-dom";
import { loadEverything } from "../store/store";
import { useTitle } from "../util/helpers";
import Nav from "./Nav";
import Footer from "./Footer";
import Home from "./Home";
import CrawlPage from "./CrawlPage";
import CrawlForm from "./CrawlForm";
import Venues from "./Venues";
import VenuePage from "./VenuePage";
import VenueForm from "./VenueForm";
import Profile from "./Profile";
import { Login, Signup } from "./Session";

export const NotFound = ({ what = "page" }) => {
  useTitle("Not found");
  return (
    <div className="page message">
      <h1>We can't find that {what}</h1>
      <p>It may have been deleted, or the link may be wrong.</p>
      <Link className="button" to="/">See all crawls</Link>
    </div>
  );
};

// Pages that need a signed-in user. After logging in, people come back to where they were going.
const SignedIn = ({ children, ...route }) => {
  const user = useSelector((state) => state.user);
  return (
    <Route {...route} render={({ location }) =>
      user ? children : <Redirect to={{ pathname: "/login", state: { from: location.pathname } }} />} />
  );
};

const SignedOut = ({ children, ...route }) => {
  const user = useSelector((state) => state.user);
  return <Route {...route} render={({ location }) => (user ? <Redirect to={location.state?.from || "/"} /> : children)} />;
};

const Pages = () => (
  <Switch>
    <Route exact path="/"><Home /></Route>
    <Redirect exact from="/crawls" to="/" />
    <SignedIn path="/crawlCreate"><CrawlForm /></SignedIn>
    <SignedIn path="/crawlEdit/:id"><CrawlForm /></SignedIn>
    <Route path="/crawl/:id"><CrawlPage /></Route>
    <Route exact path="/venues"><Venues /></Route>
    <SignedIn path="/venueCreate"><VenueForm /></SignedIn>
    <SignedIn path="/venueEdit/:id"><VenueForm /></SignedIn>
    <Route path="/venueShow/:id"><VenuePage /></Route>
    <Route path="/users/:id"><Profile /></Route>
    <SignedOut path="/login"><Login /></SignedOut>
    <SignedOut path="/signup"><Signup /></SignedOut>
    <Route><NotFound /></Route>
  </Switch>
);

const App = () => {
  const dispatch = useDispatch();
  const status = useSelector((state) => state.status);
  const { pathname } = useLocation();

  useEffect(() => { dispatch(loadEverything()); }, [dispatch]);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <>
      <Nav />
      <main>
        {status === "ready" && <Pages />}
        {status === "loading" && (
          <div className="page message" role="status">
            <img className="loading-snail" src="snail_logo.png" alt="" />
            <p>Loading crawls. The first visit of the day can take up to a minute.</p>
          </div>
        )}
        {status === "failed" && (
          <div className="page message" role="alert">
            <h1>Crawl didn't load</h1>
            <p>Check your connection, then try again.</p>
            <button className="button" onClick={() => dispatch(loadEverything())}>Try again</button>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
};

export default App;
