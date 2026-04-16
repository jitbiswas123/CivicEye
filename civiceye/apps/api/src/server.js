require("dotenv").config();

const express = require("express");
const path = require("path");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const { notFound, errorHandler } = require("./middleware/errors");
const { authRouter } = require("./routes/auth");
const { complaintsRouter } = require("./routes/complaints");
const { adminRouter } = require("./routes/admin");
const { notificationsRouter } = require("./routes/notifications");

const app = express();

app.set("trust proxy", 1);

app.use(
  cors({
    origin: (origin, cb) => cb(null, true),
    credentials: true,
  })
);
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json({ limit: "2mb" }));
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.get("/health", (_req, res) => res.json({ ok: true, service: "api" }));

app.use("/api/auth", authRouter);
app.use("/api/complaints", complaintsRouter);
app.use("/api/admin", adminRouter);
app.use("/api/notifications", notificationsRouter);

app.use(notFound);
app.use(errorHandler);

module.exports = app;

