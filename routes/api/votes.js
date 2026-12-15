const express = require("express");
const router = express.Router();
const { requireUser, requireOwner } = require("../../middleware/auth");
const Vote = require("../../models/Vote");
const validateVoteInput = require("../../validation/votes")

router.get("/test", (req, res) => res.json({ msg: "This is the votes route" }));

router.get('/', (req, res) => {
  Vote.find()
    .sort({ date: -1 })
    .then(votes => res.json(votes))
    .catch(err => res.status(404).json({ error: 'No votes found' }));
});


//All votes for a crawl showing up by latest createdAt
router.get('/:crawl_id', (req, res) => {
  Vote.find({ crawl_id: req.params.crawl_id })
    .sort({ createdAt: -1 })
    .then(votes => res.json(votes))
    .catch(err =>
      res.status(404).json({ error: 'No votes found from that Crawl' }
      )
    );
});



//Specific Vote with id 
router.get('/:id', (req, res) => {
  const filter = { _id: req.params.id };

  Vote.findOne(filter)
    .then(vote => {
      if (vote) {
        return res.json(vote)
      } else {
        return res.status(404).json({ error: "The Vote was not found" })
      }
    })
    .catch(() => res.status(404).json({ error: "The Vote was not found" }))
})

router.post("/",
  requireUser,
  (req, res) => {
    req.body.user_id = req.user.id;
    const { isValid, errors } = validateVoteInput(req.body);

    if (!isValid) {
      return res.status(400).json(errors);
    }

    const newVote = new Vote({
      user_id: req.body.user_id,
      voted: req.body.voted,
      crawl_id: req.body.crawl_id,
    });

    newVote
      .save()
      .then(vote => res.json(vote))
      .catch(() => res.status(400).json({ error: "Could not save the vote" }));
  }
);


router.patch("/:id",
  requireUser,
  requireOwner(Vote, "user_id"),
  (req, res) => {
    req.body.user_id = req.user.id;
    const { isValid, errors } = validateVoteInput(req.body);

    if (!isValid) {
      return res.status(400).json(errors);
    }


    req.doc.voted = req.body.voted;
    req.doc.crawl_id = req.body.crawl_id;
    req.doc.save()
      .then(vote => res.json(vote))
      .catch(() => res.status(400).json({ error: "Could not save the vote" }));
  });

// Delete route for vote
router.delete('/:id',
  requireUser,
  requireOwner(Vote, "user_id"),
  (req, res) => {
    req.doc.remove()
      .then(vote => res.json(vote))
      .catch(() => res.status(500).json({ error: "Could not delete the vote" }));
  });

module.exports = router;