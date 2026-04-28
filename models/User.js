const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  phone: { type: String, required: true, unique: true }, // Thay thế email bằng số điện thoại
  password: { type: String, required: true },
  role: { type: String, default: "customer" },
  registeredServices: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Service' }],
  isLocked: { type: Boolean, default: false }, // UC 3.12: Khóa/Mở khóa tài khoản
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("User", UserSchema);