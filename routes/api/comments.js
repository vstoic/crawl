const express = require("express");
const router = express.Router();
const { requireUser, requireOwner } = require("../../middleware/auth");
const Comment = require("../../models/Comment");
const validateCommentInput = require("../../validation/comments")

router.get("/test", (req, res) => res.json({ msg: "This is the comments route" }));

router.get('/', (req, res) => {
  Comment.find()
    .sort({ date: -1 })
    .then(comments => res.json(comments))
    .catch(err => res.status(404).json({ error: 'No comments found' }));
});


//All comments for a crawl showing up by latest createdAt
router.get('/:crawl_id', (req, res) => {
  Comment.find({ crawl_id: req.params.crawl_id })
    .sort({ createdAt: -1 })
    .then(comments => res.json(comments))
    .catch(err =>
      res.status(404).json({ error: 'No comments found from that Crawl' }
      )
    );
});


// router.get('/:venue_id', (req, res) => {
//   Comment.find({ venue_id: req.params.venue_id })
//     .then(comments => res.json(comments))
//     .catch(err =>
//       res.status(404).json({ nocommentsfound: 'No comments found from that Venue' }
//       )
//     );
// });


//Specific Comment with id 
router.get('/:id', (req, res) => {
  const filter = { _id: req.params.id };

  Comment.findOne(filter)
    .then(comment => {
      if (comment) {
        return res.json(comment)
      } else {
        return res.status(404).json({ error: "The Comment was not found" })
      }
    })
    .catch(() => res.status(404).json({ error: "The Comment was not found" }))
})

router.post("/",
  requireUser,
  (req, res) => {
    // The author is whoever is signed in, not whoever the request says.
    req.body.user_id = req.user.id;
    const { isValid, errors } = validateCommentInput(req.body);

    if (!isValid) {
      return res.status(400).json(errors);
    }

    const newComment = new Comment({
      user_id: req.body.user_id,
      body: req.body.body,
      crawl_id: req.body.crawl_id,
      venue_id: req.body.venue_id,
    });

    newComment
      .save()
      .then(comment => res.json(comment))
      .catch(() => res.status(400).json({ error: "Could not save the comment" }));
  }
);


router.patch("/:id",
  requireUser,
  requireOwner(Comment, "user_id"),
  (req, res) => {
    req.body.user_id = req.user.id;
    req.body.crawl_id = String(req.doc.crawl_id);
    const { isValid, errors } = validateCommentInput(req.body);

    if (!isValid) {
      return res.status(400).json(errors);
    }


    req.doc.body = req.body.body;
    req.doc.save()
      .then(comment => res.json(comment))
      .catch(() => res.status(400).json({ error: "Could not save the comment" }));
  });

// Delete route for comment
router.delete('/:id',
  requireUser,
  requireOwner(Comment, "user_id"),
  (req, res) => {
    req.doc.remove()
      .then(comment => res.json(comment))
      .catch(() => res.status(500).json({ error: "Could not delete the comment" }));
  });

module.exports = router;