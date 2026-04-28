const mongoose = require("mongoose");

const ParkingLotSchema = new mongoose.Schema({
  name: { type: String, required: true },
  address: { type: String, required: true },
  pricePerHour: { type: Number, required: true },
  totalSpots: { type: Number, required: true },
  availableSpots: { type: Number, required: true },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Chủ bãi
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model("ParkingLot", ParkingLotSchema);