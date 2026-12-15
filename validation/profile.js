const Validator = require('validator');
const validText = require('./valid-text');

// Picks out the fields a user may change on their own profile and checks them.
module.exports = function validateProfileInput(data) {
  const errors = {};
  const changes = {};

  if (data.username !== undefined) {
    if (!validText(data.username) || !Validator.isLength(data.username, { min: 2, max: 30 })) {
      errors.username = 'Username must be between 2 and 30 characters';
    } else {
      changes.username = data.username;
    }
  }

  if (data.profileImage !== undefined) {
    if (!validText(data.profileImage) || !Validator.isURL(data.profileImage, { protocols: ['http', 'https'], require_protocol: true })) {
      errors.profileImage = 'Photo must be a web address';
    } else {
      changes.profileImage = data.profileImage;
    }
  }

  return { errors, changes, isValid: Object.keys(errors).length === 0 };
};
