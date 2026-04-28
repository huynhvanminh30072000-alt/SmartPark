const mongoose = require("mongoose");

const ServiceSchema = new mongoose.Schema({
  name: { type: String, required: true }, // Tên dịch vụ/gói
  description: { type: String },
  price: { type: Number, required: true },
  type: { type: String, enum: ['Chăm sóc xe', 'Gói gửi xe'], required: true },
  duration: { type: String, default: "Lần" },
  ratings: [
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      score: { type: Number, min: 1, max: 5 },
      comment: { type: String },
      createdAt: { type: Date, default: Date.now }
    }
  ]
});

module.exports = mongoose.model("Service", ServiceSchema);