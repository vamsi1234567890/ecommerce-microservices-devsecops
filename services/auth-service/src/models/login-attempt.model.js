const mongoose = require('mongoose');

const loginAttemptSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, index: true },
    success: { type: Boolean, required: true },
    ip: String,
  },
  { timestamps: true },
);

module.exports = mongoose.models.LoginAttempt || mongoose.model('LoginAttempt', loginAttemptSchema);
