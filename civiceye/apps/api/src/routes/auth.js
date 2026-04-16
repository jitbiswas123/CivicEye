const express = require("express");
const bcrypt = require("bcryptjs");
const { z } = require("zod");

const { User } = require("../models/User");
const { issueOtp, verifyOtp } = require("../lib/otpStore");
const { signJwtForUser } = require("../lib/jwt");
const { requireAuth } = require("../middleware/auth");

const authRouter = express.Router();

function getAdminEmails() {
  const raw = process.env.ADMIN_EMAILS || "";
  return raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

authRouter.post("/signup/request-otp", async (req, res, next) => {
  try {
    const body = z
      .object({
        name: z.string().min(2).max(100),
        email: z.string().email(),
        password: z.string().min(6).max(128),
      })
      .parse(req.body);

    const existing = await User.findOne({ email: body.email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(body.password, 10);
    const otp = issueOtp(body.email.toLowerCase(), "signup", {
      name: body.name,
      email: body.email.toLowerCase(),
      passwordHash,
    });

    const devOtp = process.env.OTP_DEV_EXPOSE === "true" ? otp : undefined;
    res.json({ ok: true, message: "OTP sent (simulated)", devOtp });
  } catch (e) {
    next(e);
  }
});

authRouter.post("/signup/verify-otp", async (req, res, next) => {
  try {
    const body = z
      .object({ email: z.string().email(), otp: z.string().min(4).max(6) })
      .parse(req.body);
    const email = body.email.toLowerCase();

    const result = verifyOtp(email, "signup", body.otp);
    if (!result.ok) return res.status(400).json({ error: result.reason });

    const adminEmails = getAdminEmails();
    const role = adminEmails.includes(email) ? "admin" : "user";
    const user = await User.create({ ...result.payload, role });
    const token = signJwtForUser(user);
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (e) {
    next(e);
  }
});

authRouter.post("/login/request-otp", async (req, res, next) => {
  try {
    const body = z
      .object({ email: z.string().email(), password: z.string().min(6).max(128) })
      .parse(req.body);
    const email = body.email.toLowerCase();

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });
    const ok = await bcrypt.compare(body.password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });

    const otp = issueOtp(email, "login", { userId: String(user._id) });
    const devOtp = process.env.OTP_DEV_EXPOSE === "true" ? otp : undefined;
    res.json({ ok: true, message: "OTP sent (simulated)", devOtp });
  } catch (e) {
    next(e);
  }
});

authRouter.post("/login/verify-otp", async (req, res, next) => {
  try {
    const body = z
      .object({ email: z.string().email(), otp: z.string().min(4).max(6) })
      .parse(req.body);
    const email = body.email.toLowerCase();

    const result = verifyOtp(email, "login", body.otp);
    if (!result.ok) return res.status(400).json({ error: result.reason });

    const user = await User.findById(result.payload.userId);
    if (!user) return res.status(401).json({ error: "Invalid session" });

    const token = signJwtForUser(user);
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (e) {
    next(e);
  }
});

authRouter.get("/me", requireAuth, async (req, res) => {
  res.json({ user: req.user });
});

module.exports = { authRouter };

