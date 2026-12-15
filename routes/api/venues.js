const express = require("express");
const router = express.Router();
const validateVenueInput = require('../../validation/venues');
const Venue = require('../../models/Venue');
const { requireUser, requireOwner } = require("../../middleware/auth");

router.get("/test", (req, res) => res.json({ msg: "This is the venues route" }));

// Index route; grabs all venues
router.get('/', (req, res) => {
  Venue.find().then(venues => res.json(venues))
});


// All Crawls for a Specific User
router.get('/users/:user_id', (req, res) => {
  const filter = { creator_id: req.params.user_id }
  Venue.find(filter)
    .then(venue => res.json(venue))
    .catch(() => res.status(404).json({ error: "No venues found" }))
});

// Route to retrieve individual venues
router.get('/:id', (req, res) => {
  // filters by question id
  const filter = { _id: req.params.id };

  Venue.findOne(filter)
    .then(venue => {
      if (venue) {
        return res.json(venue)
      } else {
        return res.status(404).json({ error: "Venue not found" })
      }
    })
    .catch(() => res.status(404).json({ error: "Venue not found" }))
});

//Create a venue
router.post('/', 
  requireUser,
(req, res) => {
  // validates venue information
  const { errors, isValid } = validateVenueInput(req.body);

  if (!isValid) {
    return res.status(400).json(errors);
  }

  // The creator is whoever is signed in, not whoever the request says.
  const creator_id = req.user.id;
  const name = req.body.name;
  const description = req.body.description;
  const cost = req.body.cost;
  const address = req.body.address;
  const longitude = req.body.longitude;
  const latitude = req.body.latitude;
  const image = req.body.image;
  const website = req.body.website;


  const newVenue = new Venue({
    creator_id,
    name,
    description,
    cost,
    address,
    longitude,
    latitude,
    image,
    website
  });

  newVenue.save()
    .then(venue => res.json(venue))
    .catch(() => res.status(400).json({ error: "Could not save the venue" }))
});

// Updates Venue -- 
router.patch('/:id',
  requireUser,
  requireOwner(Venue, "creator_id"),
(req, res) => {

  // validates updates
  const { errors, isValid } = validateVenueInput(req.body);

  if (!isValid) {
    return res.status(400).json(errors);
  }

  const name = req.body.name;
  const description = req.body.description;
  const cost = req.body.cost;
  const address = req.body.address;
  const longitude = req.body.longitude;
  const latitude = req.body.latitude;
  const image = req.body.image;
  const website = req.body.website;


  const update = {
    name,
    description,
    cost,
    address,
    longitude,
    latitude,
    image,
    website
  };

  Venue.findByIdAndUpdate(req.params.id, update, { new: true })
    .then(venue => res.json(venue))
    .catch(() => res.status(400).json({ error: "Could not save the venue" }))
});

// Delete route for venue
router.delete('/:id',
  requireUser,
  requireOwner(Venue, "creator_id"),
(req, res) => {

  req.doc.remove()
    .then(venue => res.json(venue))
    .catch(() => res.status(500).json({ error: "Could not delete the venue" }));
});

module.exports = router;