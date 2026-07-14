const mongoose = require("mongoose");

const { PLATFORMS } = require("./auth.constants");

const refreshTokenSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // A SHA-256 hex digest of a cryptographically random 40-byte token —
    // collisions are negligible, so this also enforces the lookup query
    // (findOne({ tokenHash })) never does a collection scan.
    tokenHash: {
      type: String,
      required: true,
      unique: true,
    },
    // Which session type this token belongs to. Dashboard and mobile
    // sessions are governed by entirely separate rules (see
    // auth.service.js) and must never be able to invalidate one another.
    platform: {
      type: String,
      enum: Object.values(PLATFORMS),
      required: true,
    },
    // Client-supplied (or server-generated, if omitted) identifier for the
    // device/browser this session belongs to. Used to distinguish mobile
    // devices when a new login must invalidate every *other* mobile
    // session.
    deviceId: {
      type: String,
      default: null,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    revoked: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

refreshTokenSchema.index({ user: 1, platform: 1, revoked: 1 });
// TTL index: MongoDB's background task (runs roughly every 60s) automatically
// deletes a document once its `expiresAt` has passed — no cron job needed.
// This is DB hygiene (the collection never grows unbounded with dead
// tokens); it is not relied on for immediate correctness, since refresh()
// and logout() already reject an expired token synchronously on every call
// regardless of whether the TTL sweep has run yet.
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("RefreshToken", refreshTokenSchema);
