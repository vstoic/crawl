import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink } from "react-router-dom";
import { logout } from "../store/store";

const Nav = () => {
  const user = useSelector((state) => state.user);
  const dispatch = useDispatch();
  return (
    <header className="nav">
      <Link to="/" className="nav-logo" aria-label="Crawl home">
        <img src="crawl-logo.png" alt="" width="100" height="32" />
        <img src="snail_logo.png" alt="" width="40" height="40" />
      </Link>
      <nav aria-label="Main">
        <NavLink exact to="/">Crawls</NavLink>
        <NavLink to="/venues">Venues</NavLink>
        {user ? (
          <>
            <NavLink to={`/users/${user.id}`}>Profile</NavLink>
            <button className="nav-link" onClick={() => dispatch(logout())}>Log out</button>
          </>
        ) : (
          <NavLink to="/login">Log in</NavLink>
        )}
        <Link to="/crawlCreate" className="button">New crawl</Link>
      </nav>
    </header>
  );
};

export default Nav;
