const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

// ── LƯU TRỮ OTP TẠM THỜI ────────────────────────────────────────────────────
// Trong hệ thống thực tế lớn, nên dùng Redis. 
// Với quy mô dự án hiện tại, lưu trên bộ nhớ tạm (memory) là hoàn toàn hợp lý.
const otpStore = {};

// ── API: YÊU CẦU GỬI OTP ────────────────────────────────────────────────────
router.post("/send-otp", async (req, res) => {
  try {
    const { phone } = req.body;
    
    if (!phone) {
      return res.status(400).json({ message: "Vui lòng cung cấp số điện thoại" });
    }

    // Tạo mã OTP cố định cho test: 123456
    const otp = "123456";

    // Lưu OTP vào bộ nhớ tạm, thời hạn sống là 5 phút (300000 ms)
    otpStore[phone] = { 
        otp: otp, 
        expires: Date.now() + 5 * 60000 
    };

    // MÔ PHỎNG GỬI SMS: In mã OTP ra màn hình Terminal của Node.js
    console.log(`\n[HỆ THỐNG SMS] Mã xác nhận OTP của số ${phone} là: ${otp}\n`);

    res.json({
      message: "Mã OTP đã được gửi. Vui lòng kiểm tra điện thoại hoặc nhập mã dưới đây.",
      otp,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── API: ĐĂNG KÝ (CÓ XÁC THỰC OTP) ──────────────────────────────────────────
router.post("/register", async (req, res) => {
  try {
    const { username, phone, password, otp } = req.body;

    if (!username || !phone || !password || !otp) {
        return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin và mã OTP" });
    }

    // 1. Kiểm tra tính hợp lệ của mã OTP
    const record = otpStore[phone];
    if (!record) {
      return res.status(400).json({ message: "Chưa yêu cầu mã OTP hoặc OTP không hợp lệ" });
    }
    if (Date.now() > record.expires) {
      delete otpStore[phone]; // Xóa mã đã hết hạn
      return res.status(400).json({ message: "Mã OTP đã hết thời gian hiệu lực (5 phút)" });
    }
    if (record.otp !== otp) {
      return res.status(400).json({ message: "Mã OTP không chính xác" });
    }

    // 2. Kiểm tra tài khoản đã tồn tại hay chưa
    const existUser = await User.findOne({ $or: [{ username }, { phone }] });
    if (existUser) {
      return res.status(400).json({ message: "Tên đăng nhập hoặc Số điện thoại đã được sử dụng" });
    }

    // 3. Mã hóa mật khẩu và tạo tài khoản
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      username,
      phone,
      password: hash,
      role: 'customer'
    });

    // 4. Dọn dẹp OTP sau khi đăng ký thành công để tránh tái sử dụng
    delete otpStore[phone];

    res.json({ message: "Đăng ký tài khoản thành công", user: { username: user.username, phone: user.phone } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── API: ĐĂNG NHẬP (CHỈ DÙNG USERNAME) ──────────────────────────────────────
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body; // Đã đổi email thành username

    if (!username || !password) {
        return res.status(400).json({ message: "Vui lòng nhập tên đăng nhập và mật khẩu" });
    }

    // Tìm kiếm user bằng username
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(400).json({ message: "Tên đăng nhập không tồn tại" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Sai mật khẩu" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      "SECRET_KEY",
      { expiresIn: "1d" }
    );

    res.json({
      message: "Đăng nhập thành công",
      token,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/test", (req, res) => {
  res.send("AUTH OK");
});

module.exports = router;