const express = require("express");

const { requireAuth } = require("../middleware/auth");
const { Notification } = require("../models/Notification");

const notificationsRouter = express.Router();

notificationsRouter.get("/", requireAuth, async (req, res, next) => {
  try {
    const items = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ items });
  } catch (e) {
    next(e);
  }
});

notificationsRouter.post("/:id/read", requireAuth, async (req, res, next) => {
  try {
    const n = await Notification.findOne({ _id: req.params.id, userId: req.user._id });
    if (!n) return res.status(404).json({ error: "Not found" });
    n.readAt = new Date();
    await n.save();
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

module.exports = { notificationsRouter };

