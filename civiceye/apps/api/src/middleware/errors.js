function notFound(_req, res) {
  res.status(404).json({ error: "Not found" });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  const status = Number(err.status || 500);
  const message = err.expose ? err.message : "Internal server error";
  // eslint-disable-next-line no-console
  console.error("[api] error", err);
  res.status(status).json({ error: message });
}

module.exports = { notFound, errorHandler };

