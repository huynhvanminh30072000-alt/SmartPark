const express = require("express");
const router = express.Router();
const Booking = require("../models/Booking");
const ParkingLot = require("../models/ParkingLot");
const auth = require("../middleware/auth");

async function createBooking(req, res) {
  try {
    const { parkingLotId, entryTime, exitTime, spotCount } = req.body;

    if (!parkingLotId || !entryTime || !exitTime || !spotCount) {
      return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin đặt chỗ" });
    }

    const lot = await ParkingLot.findById(parkingLotId);
    if (!lot) return res.status(404).json({ message: "Bãi xe không tồn tại" });
    if (lot.availableSpots < spotCount) {
      return res.status(400).json({ message: "Bãi đã hết chỗ" });
    }

    lot.availableSpots -= spotCount;
    await lot.save();

    const hours = Math.abs(new Date(exitTime) - new Date(entryTime)) / 36e5;
    const totalAmount = hours * lot.pricePerHour * spotCount;

    const newBooking = new Booking({
      userId: req.user.id,
      parkingLotId,
      entryTime,
      exitTime,
      spotCount,
      totalAmount,
      paymentStatus: 'Chưa thanh toán'
    });

    await newBooking.save();
    res.status(201).json({ message: "Đặt chỗ thành công", booking: newBooking });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

// [UC 3.3] ĐẶT CHỖ
router.post("/create", auth, createBooking);

// [UC 3.9] LỰA CHỌN THANH TOÁN (Mô phỏng thanh toán thành công)
router.post("/pay/:id", auth, async (req, res) => {
  try {
    const { paymentMethod } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Không tìm thấy hóa đơn" });

    // Kiểm tra quyền: chỉ customer mới có thể thanh toán booking của mình
    if (req.user.role !== 'customer' || booking.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Không có quyền thanh toán booking này" });
    }

    if (booking.paymentStatus === 'Đã thanh toán') {
      return res.status(400).json({ message: "Booking đã được thanh toán" });
    }

    booking.paymentStatus = 'Đã thanh toán';
    booking.paymentMethod = paymentMethod || 'Tiền mặt';
    booking.status = 'Đã hoàn thành';
    await booking.save();

    res.json({ message: "Thanh toán thành công", booking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// [UC 3.9] Tra cứu lịch sử đặt chỗ / thanh toán
router.get("/history", auth, async (req, res) => {
  try {
    let query = {};
    // Admin/owner xem được toàn bộ; customer chỉ xem của mình
    if (req.user.role === 'customer') {
      query.userId = req.user.id;
    }
    const history = await Booking.find(query)
                                 .populate('parkingLotId', 'name address pricePerHour')
                                 .sort({ createdAt: -1 });
    res.json(history);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// [UC 3.9] Lấy danh sách booking chưa thanh toán (cho customer thanh toán)
router.get("/pending", auth, async (req, res) => {
  if (req.user.role !== 'customer') {
    return res.status(403).json({ message: "Chỉ customer mới có thể xem booking chưa thanh toán" });
  }

  const pendingBookings = await Booking.find({
    userId: req.user.id,
    paymentStatus: 'Chưa thanh toán',
    status: { $ne: 'Đã hủy' }
  }).populate('parkingLotId', 'name address pricePerHour');

  res.json(pendingBookings);
});

// [UC 3.10] Thống kê doanh thu (Cho Admin/Chủ bãi)
router.get("/stats", auth, async (req, res) => {
  if (!["admin", "owner"].includes(req.user.role)) {
    return res.status(403).json({ message: "Không có quyền truy cập thống kê" });
  }
  const stats = await Booking.aggregate([
    { $match: { paymentStatus: 'Đã thanh toán' } },
    { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" }, count: { $sum: 1 } } }
  ]);
  res.json(stats[0] || { totalRevenue: 0, count: 0 });
});

// Alias cho POST /api/bookings
router.post("/", auth, createBooking);

module.exports = router;