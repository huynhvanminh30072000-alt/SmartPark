const mongoose = require("mongoose");

const ServiceRegistrationSchema = new mongoose.Schema({
  userId:        { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  serviceId:     { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
  paymentStatus: { type: String, enum: ["pending", "paid"], default: "pending" },
  paymentMethod: { type: String, default: null },
  amount:        { type: Number, required: true },
  paidAt:        { type: Date, default: null },
  createdAt:     { type: Date, default: Date.now }
});

module.exports = mongoose.model("ServiceRegistration", ServiceRegistrationSchema);
