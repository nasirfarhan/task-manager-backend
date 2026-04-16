const jwt = require('jsonwebtoken');
const AppError = require('../utils/appError');

const protect = (req, _res, next) => {
  const authHeader = req.headers?.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    return next(new AppError('Unauthorized: Missing token', 401));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = {
      id: decoded.id,
      email: decoded.email
    };
    return next();
  } catch (error) {
    return next(new AppError(`Unauthorized: Invalid token (${error.name})`, 401));
  }
};

module.exports = {
  protect
};
