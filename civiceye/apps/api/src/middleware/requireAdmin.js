function requireAdmin(req, _res, next) {
  const user = req.user;
  if (!user || user.role !== "admin") {
    const err = new Error("Forbidden");
    err.status = 403;
    err.expose = true;
    next(err);
    return;
  }
  next();
}

module.exports = { requireAdmin };

