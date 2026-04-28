const mongoose = require("mongoose");

const VehicleSchema = new mongoose.Schema({
  licensePlate: { type: String, required: true, unique: true }, // Biển số xe
  vehicleType: { type: String, required: true },               // Loại xe (Xe máy, Ô tô)
  entryTime: { type: Date, default: Date.now },                // Thời gian vào [UC03]
  status: { type: String, default: "Trong bãi" }
});

module.exports = mongoose.model("Vehicle", VehicleSchema);