import axios from "axios";

const data = (request) => request.then((res) => res.data);

export const setAuthToken = (token) => {
  if (token) axios.defaults.headers.common.Authorization = token;
  else delete axios.defaults.headers.common.Authorization;
};

// Runs when a saved sign-in has run out (they last one hour).
export const onSignedOut = (callback) =>
  axios.interceptors.response.use(undefined, (err) => {
    if (err.response?.status === 401) callback();
    return Promise.reject(err);
  });

// Turns a failed request into messages a form can show next to its fields.
export const errorsFrom = (err) => {
  const body = err.response?.data;
  if (err.response?.status === 401) return { form: "Your sign-in ran out. Log in again to continue." };
  if (body?.error) return { form: body.error };
  if (body && typeof body === "object") return body;
  return { form: "Could not reach Crawl. Check your connection and try again." };
};

export const signup = (user) => data(axios.post("/api/users/register", user));
export const login = (user) => data(axios.post("/api/users/login", user));

export const getUsers = () => data(axios.get("/api/users"));
export const updateUser = (user) => data(axios.patch(`/api/users/${user.id}`, user));

export const getCrawls = () => data(axios.get("/api/crawls"));
export const saveCrawl = (crawl) =>
  data(crawl._id ? axios.patch(`/api/crawls/${crawl._id}`, crawl) : axios.post("/api/crawls", crawl));
export const deleteCrawl = (id) => data(axios.delete(`/api/crawls/${id}`));

export const getVenues = () => data(axios.get("/api/venues"));
export const saveVenue = (venue) =>
  data(venue._id ? axios.patch(`/api/venues/${venue._id}`, venue) : axios.post("/api/venues", venue));
export const deleteVenue = (id) => data(axios.delete(`/api/venues/${id}`));

export const getComments = (crawlId) => data(axios.get(`/api/comments/${crawlId}`));
export const addComment = (comment) => data(axios.post("/api/comments", comment));
export const updateComment = (comment) => data(axios.patch(`/api/comments/${comment._id}`, comment));
export const deleteComment = (id) => data(axios.delete(`/api/comments/${id}`));

// These two go to other services, so they use fetch: our sign-in token must never be sent there.
export const uploadPhoto = async (file) => {
  const form = new FormData();
  form.append("file", file);
  form.append("upload_preset", "uqb0krjs");
  const res = await fetch("https://api.cloudinary.com/v1_1/dhudcmiwm/image/upload", { method: "POST", body: form });
  if (!res.ok) throw new Error("The photo could not be uploaded");
  return (await res.json()).secure_url;
};

// "89 East 42nd Street, New York, 10178" instead of the full eight-part version.
const shortAddress = ({ display_name, address: a = {} }) => {
  const street = [a.house_number, a.road].filter(Boolean).join(" ");
  const city = a.city || a.town || a.village;
  return street && city ? [street, city, a.postcode].filter(Boolean).join(", ") : display_name;
};

export const findAddress = async (text) => {
  const query = new URLSearchParams({ q: text, format: "jsonv2", addressdetails: 1, limit: 5 });
  const res = await fetch(`https://nominatim.openstreetmap.org/search?${query}`);
  if (!res.ok) throw new Error("Address search is not available");
  return (await res.json()).map((place) => ({
    address: shortAddress(place),
    latitude: Number(Number(place.lat).toFixed(5)),
    longitude: Number(Number(place.lon).toFixed(5)),
  }));
};
