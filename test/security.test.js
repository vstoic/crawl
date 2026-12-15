// Attacks the API the way a stranger or another user would, against a throwaway database.
// Run with: npm test
const { after, before, test } = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const path = require("node:path");
const { MongoMemoryServer } = require("mongodb-memory-server-core");

const PORT = 5055;
const API = `http://localhost:${PORT}/api`;
let database;
let server;

async function call(method, url, { body, as } = {}) {
  const res = await fetch(API + url, {
    method,
    headers: { "Content-Type": "application/json", ...(as && { Authorization: as.token }) },
    body: body && JSON.stringify(body),
  });
  const text = await res.text();
  let data = text;
  try { data = JSON.parse(text); } catch (e) { /* plain text, such as "Unauthorized" */ }
  return { status: res.status, data, text };
}

async function signUp(username) {
  const account = { username, email: `${username}@example.com`, password: "secret-123", password2: "secret-123" };
  const res = await call("POST", "/users/register", { body: account });
  const token = res.data.token;
  const { id } = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString());
  return { ...account, id, token };
}

const crawlBy = (user, extra = {}) => ({
  creator_id: user.id, category: "Food and Drinks", title: "Taco night", description: "Five taco spots",
  cost: "$$", time: "3 hours", distance: "1 mile", venues: ["v1"], users: [], votecount: 0, ...extra,
});
const venueBy = (user, extra = {}) => ({
  creator_id: user.id, name: "Taco Place", cost: "$", address: "1 Main St", latitude: 40.72228, longitude: -73.98742, ...extra,
});
const read = async (url) => (await call("GET", url)).data;

let alice;
let mallory;

before(async () => {
  database = await MongoMemoryServer.create();
  server = spawn(process.execPath, ["app.js"], {
    cwd: path.join(__dirname, ".."),
    env: { ...process.env, NODE_ENV: "production", PORT, MONGO_URI: database.getUri(), SECRET_OR_KEY: "only-for-tests" },
    stdio: "inherit",
  });
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(`${API}/users/test`)).ok) break; } catch (e) { /* still starting */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  alice = await signUp("alice");
  mallory = await signUp("mallory");
}, { timeout: 300000 });

after(async () => {
  server?.kill();
  await database?.stop();
});

test("nobody can read emails or passwords", async () => {
  for (const url of ["/users", `/users/${alice.id}`]) {
    const { status, text } = await call("GET", url);
    assert.equal(status, 200);
    assert.ok(!text.includes("@example.com"), `${url} shows an email`);
    assert.ok(!text.includes("$2"), `${url} shows a password hash`);
    assert.ok(text.includes("alice"), `${url} still shows the username the site needs`);
  }
});

test("the profile can only be changed by its owner", async () => {
  const stolen = { username: "hacked", email: "hacked@example.com", password: "x" };
  assert.equal((await call("PATCH", `/users/${alice.id}`, { body: stolen })).status, 401);
  assert.equal((await call("PATCH", `/users/${alice.id}`, { body: stolen, as: mallory })).status, 403);
  assert.equal((await read(`/users/${alice.id}`)).username, "alice");

  const photo = "https://res.cloudinary.com/demo/photo.png";
  const own = await call("PATCH", `/users/${alice.id}`, { body: { id: alice.id, profileImage: photo }, as: alice });
  assert.equal(own.status, 200);
  assert.equal(own.data.profileImage, photo);
  assert.equal(own.data.email, alice.email);
  assert.equal(own.data.password, undefined);
});

test("an update can never overwrite a password, and login still works", async () => {
  await call("PATCH", `/users/${alice.id}`, { body: { password: "plain-text" }, as: alice });
  const login = await call("POST", "/users/login", { body: { email: alice.email, password: alice.password } });
  assert.equal(login.status, 200);
  assert.equal(login.data.success, true);
});

test("a profile photo must be a web address", async () => {
  const res = await call("PATCH", `/users/${alice.id}`, { body: { profileImage: "javascript:alert(1)" }, as: alice });
  assert.equal(res.status, 400);
});

test("crawls belong to the signed-in user, and only they can edit or delete them", async () => {
  const made = await call("POST", "/crawls", { body: crawlBy(alice), as: mallory });
  assert.equal(made.data.creator_id, mallory.id, "cannot post as someone else");

  const { data: crawl } = await call("POST", "/crawls", { body: crawlBy(alice), as: alice });
  const edit = crawlBy(mallory, { title: "Hacked" });
  assert.equal((await call("PATCH", `/crawls/${crawl._id}`, { body: edit })).status, 401);
  assert.equal((await call("PATCH", `/crawls/${crawl._id}`, { body: edit, as: mallory })).status, 403);
  assert.equal((await call("DELETE", `/crawls/${crawl._id}`, { as: mallory })).status, 403);
  assert.equal((await read(`/crawls/${crawl._id}`)).title, "Taco night");

  const own = await call("PATCH", `/crawls/${crawl._id}`, { body: crawlBy(alice, { title: "Pizza night" }), as: alice });
  assert.equal(own.data.title, "Pizza night");
  assert.equal((await call("DELETE", `/crawls/${crawl._id}`, { as: alice })).status, 200);
});

test("anyone signed in can vote once, take it back, and change nothing else", async () => {
  const { data: crawl } = await call("POST", "/crawls", { body: crawlBy(alice, { votecount: 500 }), as: alice });
  assert.equal(crawl.votecount, 0, "votes cannot be made up");
  const url = `/crawls/${crawl._id}`;
  // The same request the Vote button sends: the whole crawl, with the voter added to users.
  const vote = { ...crawl, users: [{ user_id: mallory.id }], votecount: 999, title: "Hacked" };
  const voted = await call("PATCH", url, { body: vote, as: mallory });
  assert.equal(voted.status, 200);
  assert.equal(voted.data.votecount, 1);
  assert.equal(voted.data.title, "Taco night");
  await call("PATCH", url, { body: vote, as: mallory });
  assert.equal((await read(url)).votecount, 1, "voting twice counts once");

  // The owner edits with an out-of-date copy of the votes. Nobody's vote is lost.
  await call("PATCH", url, { body: { ...crawl, title: "Ramen night", users: [], votecount: 0 }, as: alice });
  const edited = await read(url);
  assert.deepEqual([edited.title, edited.votecount, edited.users.length], ["Ramen night", 1, 1]);

  await call("PATCH", url, { body: { ...edited, users: [] }, as: mallory });
  const after = await read(url);
  assert.deepEqual([after.votecount, after.users.length], [0, 0]);
});

test("comments can only be changed or deleted by their author", async () => {
  const { data: crawl } = await call("POST", "/crawls", { body: crawlBy(alice), as: alice });
  const note = (body, user) => ({ body, crawl_id: crawl._id, user_id: user.id });
  const fake = await call("POST", "/comments", { body: note("Pretending", alice), as: mallory });
  assert.equal(fake.data.user_id, mallory.id, "cannot comment as someone else");

  const { data: comment } = await call("POST", "/comments", { body: note("Great tacos", alice), as: alice });
  const url = `/comments/${comment._id}`;
  assert.equal((await call("PATCH", url, { body: note("Hacked!", mallory), as: mallory })).status, 403);
  assert.equal((await call("DELETE", url)).status, 401);
  assert.equal((await call("DELETE", url, { as: mallory })).status, 403);
  const bodies = (await read(`/comments/${crawl._id}`)).map((c) => c.body);
  assert.ok(bodies.includes("Great tacos"));

  assert.equal((await call("PATCH", url, { body: note("Amazing tacos", alice), as: alice })).data.body, "Amazing tacos");
  assert.equal((await call("DELETE", url, { as: alice })).status, 200);
});

test("venues can only be changed or deleted by their creator", async () => {
  const { data: venue } = await call("POST", "/venues", { body: venueBy(mallory), as: alice });
  assert.equal(venue.creator_id, alice.id, "cannot add a venue as someone else");
  const url = `/venues/${venue._id}`;
  assert.equal((await call("PATCH", url, { body: venueBy(mallory, { name: "Hacked" }), as: mallory })).status, 403);
  assert.equal((await call("DELETE", url, { as: mallory })).status, 403);
  assert.equal((await call("PATCH", url, { body: venueBy(alice, { name: "Better Place" }), as: alice })).data.name, "Better Place");
  assert.equal((await call("DELETE", url, { as: alice })).status, 200);
});

test("votes need a signed-in owner", async () => {
  const { data: crawl } = await call("POST", "/crawls", { body: crawlBy(alice), as: alice });
  const { data: vote } = await call("POST", "/votes", { body: { user_id: mallory.id, crawl_id: crawl._id, voted: true }, as: alice });
  assert.equal(vote.user_id, alice.id);
  assert.equal((await call("DELETE", `/votes/${vote._id}`)).status, 401);
  assert.equal((await call("DELETE", `/votes/${vote._id}`, { as: mallory })).status, 403);
  assert.equal((await call("DELETE", `/votes/${vote._id}`, { as: alice })).status, 200);
});

test("unknown ids and broken requests get a clear answer", async () => {
  const nobody = "64b000000000000000000000";
  assert.equal((await call("GET", `/users/${nobody}`)).status, 404);
  assert.equal((await call("GET", "/users/not-an-id")).status, 404);
  assert.equal((await call("DELETE", `/venues/${nobody}`, { as: alice })).status, 404);
  assert.equal((await call("PATCH", "/crawls/not-an-id", { body: crawlBy(alice), as: alice })).status, 404);
  assert.equal((await call("POST", "/crawls", { body: { title: "No venues" }, as: alice })).status, 400);
});
