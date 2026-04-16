const jwt = require("jsonwebtoken");

function signJwtForUser(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    const err = new Error("Server misconfigured");
    err.status = 500;
    throw err;
  }
  const expiresIn = process.env.JWT_EXPIRES_IN || "7d";
  return jwt.sign(
    { sub: String(user._id), role: user.role },
    secret,
    { expiresIn }
  );
}

module.exports = { signJwtForUser };

