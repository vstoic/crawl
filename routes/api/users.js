const jwt = require('jsonwebtoken');
const keys = require('../../config/keys');
const express = require("express");
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../../models/User');
const { requireUser } = require('../../middleware/auth');
const validateRegisterInput = require('../../validation/register');
const validateLoginInput = require('../../validation/login');
const validateProfileInput = require('../../validation/profile');

// What anyone may see about a user. Emails and passwords stay private.
const PUBLIC_FIELDS = 'username profileImage createdAt';

router.get("/test", (req, res) => res.json({ msg: "This is the users route" }));


router.get('/', (req, res) => {
  User.find().select(PUBLIC_FIELDS)
    .then(users => res.json(users))
    .catch(() => res.status(500).json({ error: 'Could not load users' }))
});


router.get('/current', requireUser, (req, res) => {
    res.json({
      id: req.user.id,
      username: req.user.username,
      email: req.user.email,
      createdAt: req.user.createdAt,
      profileImage: req.user.profileImage
    });
  });

router.get('/:id', (req, res) => {
  User.findById(req.params.id).select(PUBLIC_FIELDS)
    .then(user => {
      if (user) {
        return res.json(user)
      } else {
        return res.status(404).json({ error: "User not found" })
      }
    })
    .catch(() => res.status(404).json({ error: "User not found" }))
});

router.post("/register", (req, res) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "X-Requested-With");
  // console.log("SignUp========>",req)
    const { errors, isValid } = validateRegisterInput(req.body);
  
    if (!isValid) {
      return res.status(400).json(errors);
    }
  
    User.findOne({ email: req.body.email }).then(user => {
      if (user) {
        errors.email = "User already exists with this email";
        return res.status(400).json(errors);
      } else {
        const newUser = new User({
          username: req.body.username,
          email: req.body.email,
          password: req.body.password,
          profileImage: req.body.profileImage,
        });
  
        bcrypt.genSalt(10, (err, salt) => {
          bcrypt.hash(newUser.password, salt, (err, hash) => {
            if (err) throw err;
            newUser.password = hash;
            newUser
              .save()
              .then(user => {
                const payload = { id: user.id, username: user.username, email: user.email, createdAt: user.createdAt, profileImage: user.profileImage };
  
                jwt.sign(payload, keys.secretOrKey, { expiresIn: 3600 }, (err, token) => {
                  res.json({
                    success: true,
                    token: "Bearer " + token
                  });
                });
              })
              .catch(err => console.log(err));
          });
        });
      }
    });
  });

// Users can change their own username and photo. Nobody can change anyone else's.
router.patch('/:id', requireUser, (req, res) => {
  if (req.params.id !== req.user.id) {
    return res.status(403).json({ error: 'You can only change your own profile' });
  }

  const { errors, isValid, changes } = validateProfileInput(req.body);

  if (!isValid) {
    return res.status(400).json(errors);
  }

  User.findByIdAndUpdate(req.user.id, changes, { new: true })
    .then(user => res.json(user))
    .catch(() => res.status(500).json({ error: 'Could not save your profile' }));
});

  router.post("/login", (req, res) => {
    const { errors, isValid } = validateLoginInput(req.body);
  
    if (!isValid) {
      return res.status(400).json(errors);
    }
  
    const email = req.body.email;
    const password = req.body.password;
  
    User.findOne({ email }).select('+password').then(user => {
      if (!user) {
        errors.email = "This email does not have an account assoicated with it";
        return res.status(400).json(errors);
      }
  
      bcrypt.compare(password, user.password).then(isMatch => {
        if (isMatch) {
          const payload = { id: user.id, username: user.username, email: user.email, createdAt: user.createdAt };
  
          jwt.sign(payload, keys.secretOrKey, { expiresIn: 3600 }, (err, token) => {
            res.json({
              success: true,
              token: "Bearer " + token
            });
          });
        } else {
          errors.password = "Incorrect password";
          return res.status(400).json(errors);
        }
      });
    });
  });

module.exports = router;