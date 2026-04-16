const mongoose = require("mongoose");

const ComplaintSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      required: true,
      enum: ["pothole", "garbage", "streetlight", "drainage", "other"],
    },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    addressText: { type: String, trim: true },
    location: {
      type: { type: String, enum: ["Point"], default: "Point", required: true },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
    imageUrl: { type: String, required: true },
    imageProvider: { type: String, enum: ["cloudinary", "local"], default: "local" },
    ai: {
      label: { type: String },
      confidence: { type: Number },
      valid: { type: Boolean, default: true },
      reason: { type: String },
    },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected", "In Progress", "Resolved"],
      default: "Pending",
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    upvotes: { type: Number, default: 0 },
    upvotedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    timeline: [
      {
        status: { type: String, required: true },
        note: { type: String },
        at: { type: Date, default: Date.now },
        by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      },
    ],
  },
  { timestamps: true }
);

ComplaintSchema.index({ location: "2dsphere" });
ComplaintSchema.index({ createdAt: -1 });

const Complaint = mongoose.model("Complaint", ComplaintSchema);

module.exports = { Complaint };

