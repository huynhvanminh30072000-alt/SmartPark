const express = require("express");
const router = express.Router();
const Service = require("../models/Service");
const User = require("../models/User");
const ServiceRegistration = require("../models/ServiceRegistration");
const auth = require("../middleware/auth");

// Xem danh sách dịch vụ
router.get("/", async (req, res) => {
  const services = await Service.find();
  const enriched = services.map(s => {
    const ratingCount = s.ratings?.length || 0;
    const ratingTotal = s.ratings?.reduce((sum, r) => sum + (r.score || 0), 0) || 0;
    return {
      ...s.toObject(),
      averageRating: ratingCount ? Number((ratingTotal / ratingCount).toFixed(1)) : 0,
      ratingCount
    };
  });
  res.json(enriched);
});

// Đăng ký dịch vụ (khách hàng/owner) - tạo bản ghi ServiceRegistration
router.post("/register", auth, async (req, res) => {
  try {
    const { serviceId } = req.body;
    if (!serviceId) return res.status(400).json({ message: "Chưa chọn dịch vụ" });

    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ message: "Dịch vụ không tồn tại" });

    // Kiểm tra đã có đăng ký pending chưa
    const existing = await ServiceRegistration.findOne({
      userId: req.user.id,
      serviceId,
      paymentStatus: "pending"
    });
    if (existing) {
      return res.status(400).json({ message: "Bạn đã đăng ký dịch vụ này và chưa thanh toán" });
    }

    // Tạo bản ghi đăng ký mới
    const registration = await ServiceRegistration.create({
      userId: req.user.id,
      serviceId,
      amount: service.price,
      paymentStatus: "pending"
    });

    // Cập nhật registeredServices của user (nếu chưa có)
    const user = await User.findById(req.user.id);
    user.registeredServices = user.registeredServices || [];
    if (!user.registeredServices.map(String).includes(String(serviceId))) {
      user.registeredServices.push(serviceId);
      await user.save();
    }

    res.json({ message: "Đăng ký dịch vụ thành công!", registrationId: registration._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Lấy danh sách dịch vụ đã đăng ký chưa thanh toán của user hiện tại
router.get("/pending", auth, async (req, res) => {
  try {
    const registrations = await ServiceRegistration.find({
      userId: req.user.id,
      paymentStatus: "pending"
    }).populate("serviceId");
    res.json(registrations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Thanh toán dịch vụ
router.post("/pay/:id", auth, async (req, res) => {
  try {
    const { paymentMethod } = req.body;
    const registration = await ServiceRegistration.findOne({
      _id: req.params.id,
      userId: req.user.id,
      paymentStatus: "pending"
    });

    if (!registration) {
      return res.status(404).json({ message: "Không tìm thấy đăng ký dịch vụ" });
    }

    registration.paymentStatus = "paid";
    registration.paymentMethod = paymentMethod || "Tiền mặt";
    registration.paidAt = new Date();
    await registration.save();

    res.json({ message: "Thanh toán dịch vụ thành công!" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Đánh giá dịch vụ
router.post("/rate", auth, async (req, res) => {
  try {
    const { serviceId, score, comment } = req.body;
    if (!serviceId || !score) return res.status(400).json({ message: "Vui lòng chọn dịch vụ và đánh giá" });

    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ message: "Dịch vụ không tồn tại" });

    service.ratings = service.ratings || [];
    service.ratings.push({ userId: req.user.id, score: Number(score), comment });
    await service.save();
    res.json({ message: "Cảm ơn bạn đã đánh giá dịch vụ" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Lịch sử thanh toán dịch vụ (đã thanh toán)
router.get("/payments", auth, async (req, res) => {
  try {
    const registrations = await ServiceRegistration.find({
      userId: req.user.id,
      paymentStatus: "paid"
    }).populate("serviceId");
    res.json(registrations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// Lịch sử đánh giá của tất cả dịch vụ (dành cho owner/admin xem)
router.get("/ratings", auth, async (req, res) => {
  try {
    if (!["admin", "owner"].includes(req.user.role)) {
      return res.status(403).json({ message: "Không có quyền" });
    }

    const services = await Service.find().populate({
      path: "ratings.userId",
      select: "username phone"
    });

    // Gộp tất cả ratings thành flat list kèm tên dịch vụ
    const allRatings = [];
    for (const svc of services) {
      for (const r of (svc.ratings || [])) {
        allRatings.push({
          serviceId:   svc._id,
          serviceName: svc.name,
          serviceType: svc.type,
          username:    r.userId?.username || "Ẩn danh",
          phone:       r.userId?.phone   || "",
          score:       r.score,
          comment:     r.comment || "",
          createdAt:   r.createdAt
        });
      }
    }

    // Sắp xếp mới nhất lên đầu
    allRatings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(allRatings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;