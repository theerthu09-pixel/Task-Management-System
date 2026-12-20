const ApiError = require('../utils/ApiError');

// A MongoDB ObjectId is exactly 24 hexadecimal characters
const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

/**
 * Used with router.param('id', validateObjectId).
 * Rejects malformed IDs with 400 before touching the database.
 */
const validateObjectId = (req, res, next, id) => {
  if (!OBJECT_ID_REGEX.test(id)) {
    return next(new ApiError(400, `Invalid task ID: "${id}". A valid ID has 24 hexadecimal characters.`));
  }
  next();
};

module.exports = validateObjectId;
