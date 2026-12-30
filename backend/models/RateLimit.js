const mongoose = require("mongoose");

// One counter per limit, person and time window. MongoDB deletes old ones itself.
const rateLimitSchema = new mongoose.Schema(
  {
    _id: String,
    count: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { versionKey: false }
);

module.exports = mongoose.model("RateLimit", rateLimitSchema);
