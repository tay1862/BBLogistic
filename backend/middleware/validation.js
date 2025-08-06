const { validationResult } = require('express-validator');

/**
 * Middleware to check validation result of express-validator chains.
 * If there are any validation errors, responds with 400 and error details.
 */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}

module.exports = validate;
