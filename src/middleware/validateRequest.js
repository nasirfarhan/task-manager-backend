const { validationResult } = require('express-validator');

const validateRequest = (req, _res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return next({
      statusCode: 400,
      message: 'Validation error',
      details: errors.array()
    });
  }

  return next();
};

module.exports = validateRequest;
