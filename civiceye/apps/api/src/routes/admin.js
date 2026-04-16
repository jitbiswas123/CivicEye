const express = require("express");
const { z } = require("zod");

const { requireAuth } = require("../middleware/auth");
const { requireAdmin } = require("../middleware/requireAdmin");
const { Complaint } = require("../models/Complaint");

const adminRouter = express.Router();

adminRouter.get("/analytics", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const query = z
      .object({ days: z.coerce.number().min(1).max(90).optional() })
      .parse(req.query);
    const days = query.days || 14;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [statusCounts, dailyCounts] = await Promise.all([
      Complaint.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
        { $project: { _id: 0, status: "$_id", count: 1 } },
      ]),
      Complaint.aggregate([
        { $match: { createdAt: { $gte: since } } },
        {
          $group: {
            _id: {
              y: { $year: "$createdAt" },
              m: { $month: "$createdAt" },
              d: { $dayOfMonth: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.y": 1, "_id.m": 1, "_id.d": 1 } },
      ]),
    ]);

    res.json({ statusCounts, dailyCounts, days });
  } catch (e) {
    next(e);
  }
});

module.exports = { adminRouter };

