import { applyMiddleware, combineReducers, createStore } from "redux";
import thunk from "redux-thunk";
import jwtDecode from "jwt-decode";
import * as api from "../util/api";

// --- State ---
// Crawls, venues and users are each kept as { [id]: item }.
const collection = (name) => (state = {}, action) => {
  switch (action.type) {
    case `${name}/loaded`:
      return Object.fromEntries(action.items.map((item) => [item._id, item]));
    case `${name}/saved`:
      return { ...state, [action.item._id]: { ...state[action.item._id], ...action.item } };
    case `${name}/removed`: {
      const { [action.id]: removed, ...rest } = state;
      return rest;
    }
    default:
      return state;
  }
};

const user = (state = null, action) => {
  if (action.type === "session/signedIn") return action.user;
  if (action.type === "session/signedOut") return null;
  return state;
};

// "loading", "ready" or "failed"
const status = (state = "loading", action) => (action.type === "status" ? action.status : state);

const reducer = combineReducers({
  user,
  status,
  crawls: collection("crawls"),
  venues: collection("venues"),
  users: collection("users"),
});

// --- Actions ---
export const loadEverything = () => async (dispatch) => {
  dispatch({ type: "status", status: "loading" });
  try {
    const [crawls, venues, users] = await Promise.all([api.getCrawls(), api.getVenues(), api.getUsers()]);
    dispatch({ type: "crawls/loaded", items: crawls });
    dispatch({ type: "venues/loaded", items: venues });
    dispatch({ type: "users/loaded", items: users });
    dispatch({ type: "status", status: "ready" });
  } catch (err) {
    dispatch({ type: "status", status: "failed" });
  }
};

const readToken = (token) => {
  try {
    const person = jwtDecode(token);
    return person.exp > Date.now() / 1000 ? person : null;
  } catch (e) {
    return null;
  }
};

const startSession = (token) => (dispatch) => {
  const person = readToken(token);
  localStorage.setItem("jwtToken", token);
  api.setAuthToken(token);
  dispatch({ type: "session/signedIn", user: person });
  const { id, username, profileImage, createdAt } = person;
  dispatch({ type: "users/saved", item: { _id: id, username, createdAt, ...(profileImage && { profileImage }) } });
};

export const login = (details) => async (dispatch) => dispatch(startSession((await api.login(details)).token));
export const signup = (details) => async (dispatch) => dispatch(startSession((await api.signup(details)).token));

export const logout = () => (dispatch) => {
  localStorage.removeItem("jwtToken");
  api.setAuthToken(null);
  dispatch({ type: "session/signedOut" });
};

const save = (name, request) => (item) => async (dispatch) => {
  const saved = await request(item);
  dispatch({ type: `${name}/saved`, item: saved });
  return saved;
};
const remove = (name, request) => (id) => async (dispatch) => {
  await request(id);
  dispatch({ type: `${name}/removed`, id });
};

export const saveCrawl = save("crawls", api.saveCrawl);
export const deleteCrawl = remove("crawls", api.deleteCrawl);
export const saveVenue = save("venues", api.saveVenue);
export const deleteVenue = remove("venues", api.deleteVenue);
export const updateUser = save("users", async (details) => {
  // Only the public parts go into the shared list of users.
  const { _id, username, profileImage, createdAt } = await api.updateUser(details);
  return { _id, username, profileImage, createdAt };
});

// --- Store ---
const token = localStorage.getItem("jwtToken");
const savedUser = token && readToken(token);
if (savedUser) api.setAuthToken(token);
else localStorage.removeItem("jwtToken");

const store = createStore(reducer, { user: savedUser || null }, applyMiddleware(thunk));
api.onSignedOut(() => store.dispatch(logout()));

export default store;
