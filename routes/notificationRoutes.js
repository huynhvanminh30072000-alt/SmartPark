const express = require("express");
const router = express.Router();
const Notification = require("../models/Notification");
const auth = require("../middleware/auth");

// Lấy danh sách thông báo của user hiện tại
router.get("/", auth, async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50); // Giới hạn 50 thông báo gần nhất
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: "Lỗi khi lấy thông báo", error: err.message });
  }
});

// Đánh dấu 1 thông báo là đã đọc
router.put("/:id/read", auth, async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { isRead: true },
      { new: true }
    );
    if (!notification) return res.status(404).json({ message: "Không tìm thấy thông báo" });
    res.json(notification);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Đánh dấu tất cả thông báo của user là đã đọc
router.put("/read-all", auth, async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.user.id, isRead: false },
      { isRead: true }
    );
    res.json({ message: "Đã đánh dấu tất cả là đã đọc" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
