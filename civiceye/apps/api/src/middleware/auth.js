const jwt = require("jsonwebtoken");
const { User } = require("../models/User");

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    const err = new Error("Server misconfigured");
    err.status = 500;
    throw err;
  }
  return secret;
}

async function requireAuth(req, _res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) {
      const err = new Error("Unauthorized");
      err.status = 401;
      err.expose = true;
      throw err;
    }
    const payload = jwt.verify(token, getJwtSecret());
    const user = await User.findById(payload.sub).select("-passwordHash");
    if (!user) {
      const err = new Error("Unauthorized");
      err.status = 401;
      err.expose = true;
      throw err;
    }
    req.user = user;
    next();
  } catch (e) {
    e.status = e.status || 401;
    e.expose = true;
    next(e);
  }
}

module.exports = { requireAuth };

