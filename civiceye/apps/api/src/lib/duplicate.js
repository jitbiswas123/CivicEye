const { Complaint } = require("../models/Complaint");

async function findNearbyDuplicate({ lng, lat, category, radiusMeters = 120, windowDays = 7 }) {
  const since = new Date(Date.now() - windowDays * 24 * 60 * 60 * 1000);
  const q = {
    createdAt: { $gte: since },
    status: { $ne: "Resolved" },
    location: {
      $near: {
        $geometry: { type: "Point", coordinates: [lng, lat] },
        $maxDistance: radiusMeters,
      },
    },
  };
  if (category) q.category = category;

  return await Complaint.findOne(q).sort({ createdAt: -1 }).select("_id category status upvotes createdAt location addressText");
}

module.exports = { findNearbyDuplicate };

