const mongoose = require("mongoose");

const ReportSchema = new mongoose.Schema({
  reportType: {
    type: String,
    enum: ['vehicle_damage', 'lost_vehicle', 'parking_issue', 'compensation'],
    required: true
  },
  title: { type: String, required: true },
  description: { type: String, required: true },
  location: { type: String, required: true },
  vehiclePlate: { type: String },
  damageType: {
    type: String,
    enum: ['scratch', 'dent', 'broken_glass', 'tire_damage', 'engine_issue', 'other', 'none'],
    default: 'none'
  },
  damageDescription: { type: String },
  slotNumber: { type: String },
  estimatedLoss: { type: Number },
  images: [{ type: String }],
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'resolved'],
    default: 'pending'
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Report", ReportSchema);