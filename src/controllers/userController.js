const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/appError');
const { findUserById } = require('../services/userService');

const getProfile = asyncHandler(async (req, res) => {
  const user = await findUserById(req.user.id);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.status(200).json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      createdAt: user.created_at
    }
  });
});

module.exports = {
  getProfile
};
