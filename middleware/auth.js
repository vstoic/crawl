const passport = require('passport');

// Only signed-in users get past this. The user is then on req.user.
const requireUser = passport.authenticate('jwt', { session: false });

// Finds a document and lets only its owner continue. The document is then on req.doc.
// ownerField is the field that holds the owner's id, for example 'creator_id'.
const requireOwner = (Model, ownerField) => (req, res, next) => {
  Model.findById(req.params.id)
    .then(doc => {
      if (!doc) return res.status(404).json({ error: `${Model.modelName} not found` });
      if (String(doc[ownerField]) !== req.user.id) {
        return res.status(403).json({ error: 'You can only change your own things' });
      }
      req.doc = doc;
      next();
    })
    .catch(() => res.status(404).json({ error: `${Model.modelName} not found` }));
};

module.exports = { requireUser, requireOwner };
