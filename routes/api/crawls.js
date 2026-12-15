const express = require("express");
const Crawl = require("../../models/Crawl");
const router = express.Router();
const validateCrawlInput = require('../../validation/crawls');
const { requireUser, requireOwner } = require("../../middleware/auth");

router.get("/test", (req, res) => res.json({ msg: "This is the crawls route" }));

// All Crawls
router.get('/', (req, res) => {
  Crawl.find()
    .then(crawl => res.json(crawl))
    .catch(() => res.status(500).json({ error: "Could not load crawls" }))
})

// All Crawls for a Specific User
router.get('/users/:user_id', (req, res) => {
  const filter = { creator_id: req.params.user_id }
  Crawl.find(filter)
    .then(crawl => res.json(crawl))
    .catch(err => res.status(404).json({ noSetFound: "No set found " }))
})

//Specific Crawl with id 
router.get('/:id', (req, res) => {
  const filter = { _id: req.params.id };

  Crawl.findOne(filter)
    .then(crawl => {
      if (crawl) {
        return res.json(crawl)
      } else {
        return res.status(404).json({ error: "The Crawl was not found" })
      }
    })
    .catch(() => res.status(404).json({ error: "The Crawl was not found" }))
})

//Create a crawl
router.post('/',
  requireUser,
(req, res) => {
  // The creator is whoever is signed in, not whoever the request says.
  req.body.creator_id = req.user.id;
  // validates crawl information
  const { errors, isValid } = validateCrawlInput(req.body);

  if (!isValid) {
    return res.status(400).json(errors);
  }

  const creator_id = req.body.creator_id;
  const category = req.body.category;
  const title = req.body.title;
  const description = req.body.description;
  const cost = req.body.cost;
  const time = req.body.time;
  const distance = req.body.distance;
  const venues = req.body.venues;

  const newCrawl = new Crawl({
    creator_id,
    category,
    title,
    description,
    cost,
    time,
    distance,
    venues
  });

  newCrawl.save()
    .then(crawl => res.json(crawl))
    .catch(() => res.status(400).json({ error: "Could not save the crawl" }))
});

// The Vote button sends the whole crawl with the voter added to, or taken out of, "users".
// Only the signed-in user's own vote is read from that list, and the database does the counting,
// so nobody can vote twice, vote for others or make up a number.
const saveVote = (crawl, req) => {
  if (!Array.isArray(req.body.users)) return null;
  const me = req.user.id;
  const hasVoted = crawl.users.some(u => u.user_id === me);
  const wantsVote = req.body.users.some(u => u && u.user_id === me);
  if (hasVoted === wantsVote) return null;
  return wantsVote
    ? Crawl.updateOne({ _id: crawl._id, 'users.user_id': { $ne: me } }, { $push: { users: { user_id: me } }, $inc: { votecount: 1 } })
    : Crawl.updateOne({ _id: crawl._id, 'users.user_id': me }, { $pull: { users: { user_id: me } }, $inc: { votecount: -1 } });
};

// Updates Crawl -- anyone signed in can vote, but only the creator can edit
router.patch('/:id', requireUser, async (req, res) => {
  const crawl = await Crawl.findById(req.params.id).catch(() => null);
  if (!crawl) return res.status(404).json({ error: "Social Crawl not found" });

  try {
    const vote = saveVote(crawl, req);
    if (vote) await vote;

    if (String(crawl.creator_id) !== req.user.id) {
      if (!vote) return res.status(403).json({ error: 'You can only change your own things' });
      return res.json(await Crawl.findById(crawl._id));
    }

    req.body.creator_id = req.user.id;
    const { errors, isValid } = validateCrawlInput(req.body);
    if (!isValid) return res.status(400).json(errors);

    const { category, title, description, cost, time, distance, venues } = req.body;
    const update = { category, title, description, cost, time, distance, venues };
    res.json(await Crawl.findByIdAndUpdate(crawl._id, update, { new: true }));
  } catch (err) {
    res.status(400).json({ error: "Could not save the crawl" });
  }
});

// Delete route for crawl
router.delete('/:id',
  requireUser,
  requireOwner(Crawl, "creator_id"),
(req, res) => {
  req.doc.remove()
    .then(crawl => res.json(crawl))
    .catch(() => res.status(500).json({ error: "Could not delete the crawl" }));
});

module.exports = router;