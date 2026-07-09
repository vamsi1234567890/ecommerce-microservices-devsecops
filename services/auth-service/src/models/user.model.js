const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    roles: { type: [String], default: ['customer'] },
    failedLoginAttempts: { type: Number, default: 0 },
    lockedUntil: Date,
    emailVerified: { type: Boolean, default: false },
  },
  { timestamps: true },
);

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
