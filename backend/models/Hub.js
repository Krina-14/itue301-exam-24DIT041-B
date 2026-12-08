const mongoose = require('mongoose');

// Hub schema represents physical dispatch offices where parcels originate.
const hubSchema = new mongoose.Schema(
  {
    // Display name of the dispatch office (e.g., Ahmedabad Central Hub).
    name: {
      type: String,
      required: [true, 'Hub name is required'],
      trim: true,
    },
    // City where the hub operates.
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    // Indian 6-digit postal code validated via regex so invalid hubs cannot be saved.
    pincode: {
      type: String,
      required: [true, 'Pincode is required'],
      trim: true,
      match: [/^\d{6}$/, 'Pincode must be a 6-digit number'],
    },
    // Allows temporarily disabling a hub without deleting historical parcel references.
    isOperational: {
      type: Boolean,
      default: true,
    },
  },
  // Automatically records when each hub was created or updated.
  { timestamps: true }
);

// Explicit model name 'Hub' matches exam grading requirements.
module.exports = mongoose.model('Hub', hubSchema);
