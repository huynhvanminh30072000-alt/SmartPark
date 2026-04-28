const express = require("express");
const router = express.Router();
const User = require("../models/User");
const auth = require("../middleware/auth");
const role = require("../middleware/role");

// [UC 3.12] Lấy danh sách tài khoản
router.get("/", auth, role("admin"), async (req, res) => {
  const users = await User.find().select("-password");
  res.json(users);
});

// [UC 3.12] Khóa/Mở khóa tài khoản
router.put("/toggle-lock/:id", auth, role("admin"), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    user.isLocked = !user.isLocked;
    await user.save();
    res.json({ message: user.isLocked ? "Đã khóa tài khoản" : "Đã mở khóa tài khoản", user });
  } catch (err) {
    res.status(500).json({ message: "Lỗi thao tác" });
  }
});

module.exports = router;