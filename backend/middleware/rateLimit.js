const crypto = require("crypto");
const RateLimit = require("../models/RateLimit");

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

const inWords = (ms) => {
  const [count, unit] = ms > HOUR ? [Math.ceil(ms / HOUR), "hour"] : [Math.ceil(ms / MINUTE), "minute"];
  return `${count} ${unit}${count === 1 ? "" : "s"}`;
};

// An IPv6 connection usually owns a whole /64 block, so count the block.
const byIp = (req) => {
  const ip = (req.ip || "").replace(/^::ffff:/i, "");
  if (!ip.includes(":")) return ip;
  const [head, tail] = ip.split("::");
  const start = head ? head.split(":") : [];
  const end = tail ? tail.split(":") : [];
  const zeros = ip.includes("::") ? Array(Math.max(0, 8 - start.length - end.length)).fill("0") : [];
  return [...start, ...zeros, ...end].slice(0, 4).join(":");
};
const byEmail = (req) => String(req.body?.email ?? "").trim().toLowerCase();
const byIpAndEmail = (req) => `${byIp(req)} ${byEmail(req)}`;
const byUser = (req) => req.user.userId;

// Counts live in MongoDB because Vercel keeps no memory between requests.
const rateLimit = ({ name, limit, windowMs, by }) => async (req, res, next) => {
  try {
    const now = Date.now();
    const window = Math.floor(now / windowMs);
    const windowEnd = (window + 1) * windowMs;
    // Hashed, so no IP address or email is stored.
    const who = crypto.createHmac("sha256", process.env.JWT_SECRET).update(by(req)).digest("hex");

    const { count } = await RateLimit.findOneAndUpdate(
      { _id: `${name}:${window}:${who}` },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(windowEnd) } },
      { upsert: true, returnDocument: "after" }
    );

    if (count > limit) {
      const wait = windowEnd - now;
      res.set("Retry-After", String(Math.ceil(wait / 1000)));
      return res.status(429).json({ message: `Too many tries. Please wait ${inWords(wait)} and try again.` });
    }
  } catch (err) {
    // A problem with counting must not lock everyone out.
    console.error("Rate limit check failed:", err.message);
  }

  next();
};

// Students on campus Wi-Fi can share one IP address, so the limits by IP are loose.
module.exports = {
  loginLimits: [
    rateLimit({ name: "login-ip", limit: 100, windowMs: 15 * MINUTE, by: byIp }),
    rateLimit({ name: "login", limit: 10, windowMs: 15 * MINUTE, by: byIpAndEmail }),
  ],
  signupLimits: [rateLimit({ name: "signup-ip", limit: 30, windowMs: HOUR, by: byIp })],
  forgotPasswordLimits: [
    rateLimit({ name: "forgot-ip", limit: 20, windowMs: HOUR, by: byIp }),
    rateLimit({ name: "forgot-email", limit: 5, windowMs: 24 * HOUR, by: byEmail }),
  ],
  resetPasswordLimits: [rateLimit({ name: "reset-ip", limit: 30, windowMs: HOUR, by: byIp })],
  saveItemLimits: [rateLimit({ name: "save-item", limit: 30, windowMs: HOUR, by: byUser })],
};
