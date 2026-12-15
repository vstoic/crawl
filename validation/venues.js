const Validator = require('validator');
const validText = require('./valid-text');

module.exports = function validateVenueInput(data) {
  let errors = {};

  data.name = validText(data.name) ? data.name : '';
  if (Validator.isEmpty(data.name)) {
    errors.name = 'Name is required';
  }

  data.cost = validText(data.cost) ? data.cost : '';
  if (Validator.isEmpty(data.cost)) {
    errors.cost = 'Cost is required';
  }

  data.address = validText(data.address) ? data.address : '';
  if (Validator.isEmpty(data.address)) {
    errors.address = 'Address is required';
  }
  
  const latitude = Number(data.latitude);
  if (!latitude || Math.abs(latitude) > 90) {
    errors.latitude = 'A map location is required';
  }

  const longitude = Number(data.longitude);
  if (!longitude || Math.abs(longitude) > 180) {
    errors.longitude = 'A map location is required';
  }

  return {
    errors,
    isValid: Object.keys(errors).length === 0
  };
};