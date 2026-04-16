const OTP_TTL_MS = 5 * 60 * 1000;

/** @type {Map<string, { code: string; purpose: "signup"|"login"; expiresAt: number; payload?: any }>} */
const store = new Map();

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function issueOtp(email, purpose, payload) {
  const code = generateOtp();
  store.set(email, { code, purpose, expiresAt: Date.now() + OTP_TTL_MS, payload });
  return code;
}

function verifyOtp(email, purpose, code) {
  const rec = store.get(email);
  if (!rec) return { ok: false, reason: "No OTP requested" };
  if (rec.expiresAt < Date.now()) {
    store.delete(email);
    return { ok: false, reason: "OTP expired" };
  }
  if (rec.purpose !== purpose) return { ok: false, reason: "OTP purpose mismatch" };
  if (rec.code !== code) return { ok: false, reason: "Invalid OTP" };
  store.delete(email);
  return { ok: true, payload: rec.payload };
}

module.exports = { issueOtp, verifyOtp };

