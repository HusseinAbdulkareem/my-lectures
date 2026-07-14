const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const { SALT_ROUNDS } = require("./user.constants");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Role",
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // Bumped whenever the password changes. Embedded in dashboard access
    // tokens at issuance and re-checked on every request — invalidates
    // every existing dashboard session immediately, without waiting for
    // token expiry. Mobile sessions deliberately do NOT check this (see
    // mobileSessionVersion) — a password change alone must not force a
    // logged-in mobile device to re-authenticate.
    dashboardSessionVersion: {
      type: Number,
      default: 0,
    },
    // Bumped on mobile logout and whenever a new mobile device logs in
    // (which invalidates every previous mobile session in one atomic step —
    // see auth.service.js#login). Embedded in mobile access tokens and
    // re-checked on every request.
    mobileSessionVersion: {
      type: Number,
      default: 0,
    },
    passwordChangedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

userSchema.index({ role: 1 });

userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);

  if (!this.isNew) {
    this.passwordChangedAt = new Date();
    this.dashboardSessionVersion += 1;
  }
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model("User", userSchema);
