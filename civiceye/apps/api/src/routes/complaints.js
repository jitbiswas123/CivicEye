const express = require("express");
const multer = require("multer");
const { z } = require("zod");

const { requireAuth } = require("../middleware/auth");
const { requireAdmin } = require("../middleware/requireAdmin");
const { Complaint } = require("../models/Complaint");
const { uploadImage } = require("../lib/uploader");
const { validateImageWithAi } = require("../lib/aiClient");
const { findNearbyDuplicate } = require("../lib/duplicate");
const { notifyStatusChange } = require("../lib/notify");

const complaintsRouter = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 6 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = /^image\/(jpeg|png|webp|jpg)$/.test(file.mimetype);
    cb(ok ? null : new Error("Only jpeg/png/webp images are allowed"), ok);
  },
});

function serializeComplaint(c) {
  return {
    id: c._id,
    category: c.category,
    description: c.description,
    addressText: c.addressText,
    location: c.location,
    imageUrl: c.imageUrl,
    imageProvider: c.imageProvider,
    ai: c.ai,
    status: c.status,
    upvotes: c.upvotes,
    createdBy: c.createdBy,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
    timeline: c.timeline,
  };
}

complaintsRouter.get("/", requireAuth, async (req, res, next) => {
  try {
    const query = z
      .object({
        status: z.string().optional(),
        q: z.string().optional(),
      })
      .parse(req.query);

    const filter = {};
    if (req.user.role !== "admin") filter.createdBy = req.user._id;
    if (query.status) filter.status = query.status;
    if (query.q) filter.description = { $regex: query.q, $options: "i" };

    const items = await Complaint.find(filter)
      .sort({ createdAt: -1 })
      .limit(200)
      .populate("createdBy", "name email role");

    res.json({ items: items.map(serializeComplaint) });
  } catch (e) {
    next(e);
  }
});

complaintsRouter.get("/map", requireAuth, async (req, res, next) => {
  try {
    const filter = req.user.role === "admin" ? {} : { status: { $ne: "Rejected" } };
    const items = await Complaint.find(filter)
      .select("_id category status upvotes location addressText createdAt")
      .sort({ createdAt: -1 })
      .limit(500);
    res.json({
      items: items.map((c) => ({
        id: c._id,
        category: c.category,
        status: c.status,
        upvotes: c.upvotes,
        location: c.location,
        addressText: c.addressText,
        createdAt: c.createdAt,
      })),
    });
  } catch (e) {
    next(e);
  }
});

complaintsRouter.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const c = await Complaint.findById(req.params.id).populate("createdBy", "name email role");
    if (!c) return res.status(404).json({ error: "Not found" });

    if (req.user.role !== "admin" && String(c.createdBy._id) !== String(req.user._id)) {
      return res.status(403).json({ error: "Forbidden" });
    }

    res.json({ item: serializeComplaint(c) });
  } catch (e) {
    next(e);
  }
});

complaintsRouter.post("/", requireAuth, upload.single("image"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Image is required" });

    const body = z
      .object({
        category: z.enum(["pothole", "garbage", "streetlight", "drainage", "other"]),
        description: z.string().min(10).max(2000),
        lat: z.coerce.number().min(-90).max(90),
        lng: z.coerce.number().min(-180).max(180),
        addressText: z.string().optional(),
      })
      .parse(req.body);

    // 1) AI validation (microservice)
    let ai = { valid: true, label: "unknown", confidence: 0.5 };
    try {
      const aiRes = await validateImageWithAi({
        fileBuffer: req.file.buffer,
        filename: req.file.originalname,
        mimeType: req.file.mimetype,
        categoryHint: body.category,
      });
      ai = aiRes;
    } catch (err) {
      ai = { valid: true, label: "unknown", confidence: 0.5, reason: "AI service unavailable; accepted" };
    }

    if (ai.valid === false) {
      return res.status(400).json({ error: ai.reason || "Invalid image", ai });
    }

    // 2) Duplicate detection (nearby + recent)
    const duplicate = await findNearbyDuplicate({
      lng: body.lng,
      lat: body.lat,
      category: body.category,
      radiusMeters: Number(process.env.DUPLICATE_RADIUS_M || 120),
      windowDays: Number(process.env.DUPLICATE_WINDOW_DAYS || 7),
    });
    if (duplicate) {
      return res.status(409).json({
        error: "A similar complaint was reported nearby recently.",
        duplicate: {
          id: duplicate._id,
          category: duplicate.category,
          status: duplicate.status,
          upvotes: duplicate.upvotes,
          createdAt: duplicate.createdAt,
          location: duplicate.location,
          addressText: duplicate.addressText,
        },
      });
    }

    // 3) Upload image (Cloudinary if configured; otherwise local)
    const uploaded = await uploadImage({
      buffer: req.file.buffer,
      filename: req.file.originalname,
      mimeType: req.file.mimetype,
    });

    const complaint = await Complaint.create({
      category: body.category,
      description: body.description,
      addressText: body.addressText,
      location: { type: "Point", coordinates: [body.lng, body.lat] },
      imageUrl: uploaded.imageUrl,
      imageProvider: uploaded.provider,
      ai,
      status: "Pending",
      createdBy: req.user._id,
      timeline: [{ status: "Pending", note: "Complaint submitted", by: req.user._id }],
    });

    res.status(201).json({ item: serializeComplaint(complaint) });
  } catch (e) {
    next(e);
  }
});

complaintsRouter.post("/:id/upvote", requireAuth, async (req, res, next) => {
  try {
    const c = await Complaint.findById(req.params.id);
    if (!c) return res.status(404).json({ error: "Not found" });

    const already = c.upvotedBy.some((u) => String(u) === String(req.user._id));
    if (already) return res.status(409).json({ error: "Already upvoted" });

    c.upvotedBy.push(req.user._id);
    c.upvotes += 1;
    await c.save();
    res.json({ ok: true, upvotes: c.upvotes });
  } catch (e) {
    next(e);
  }
});

complaintsRouter.patch("/:id/status", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const body = z
      .object({
        status: z.enum(["Pending", "Approved", "Rejected", "In Progress", "Resolved"]),
        note: z.string().max(500).optional(),
      })
      .parse(req.body);

    const c = await Complaint.findById(req.params.id);
    if (!c) return res.status(404).json({ error: "Not found" });

    c.status = body.status;
    c.timeline.push({ status: body.status, note: body.note, by: req.user._id });
    await c.save();

    await notifyStatusChange({ userId: c.createdBy, complaintId: c._id, newStatus: body.status });
    res.json({ item: serializeComplaint(c) });
  } catch (e) {
    next(e);
  }
});

module.exports = { complaintsRouter };

