'use strict';

const { validationResult } = require('express-validator');

/**
 * Middleware that reads the result of express-validator checks that were run
 * earlier in the chain.  If any errors are present it short-circuits with a
 * 422 response so the controller never sees invalid data.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      status: 'fail',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

module.exports = validate;
