const mongoose = require("mongoose");

const BookingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  parkingLotId: { type: mongoose.Schema.Types.ObjectId, ref: 'ParkingLot', required: true },
  spotCount: { type: Number, default: 1 }, // Số lượng chỗ (UC 3.3)
  entryTime: { type: Date, required: true },
  exitTime: { type: Date },
  status: { type: String, enum: ['Đã đặt', 'Đang chờ', 'Đang sử dụng', 'Đã hoàn thành', 'Đã hủy'], default: 'Đã đặt' },
  totalAmount: { type: Number, default: 0 },
  paymentStatus: { type: String, enum: ['Chưa thanh toán', 'Đã thanh toán'], default: 'Chưa thanh toán' }, // UC 3.9
  paymentMethod: { type: String, enum: ['Tiền mặt', 'Thẻ tín dụng', 'Ví điện tử', 'Chuyển khoản'], default: 'Tiền mặt' }, // Hình thức thanh toán
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model("Booking", BookingSchema);