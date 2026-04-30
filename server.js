require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");

// ── Models & Middleware ─────────────────────────────────────────────────────
const User = require("./models/User");
const Vehicle = require("./models/Vehicle");
const auth = require("./middleware/auth");
const role = require("./middleware/role");

const app = express();

const userRoutes = require("./routes/userRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const parkingRoutes = require("./routes/parkingRoutes");
const reportRoutes = require("./routes/reportRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

app.use("/api/users-manage", userRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/parking", parkingRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/notifications", notificationRoutes);

// Phục vụ các file giao diện tĩnh (HTML, CSS, JS) trong thư mục public
app.use(express.static(path.join(__dirname, "public")));

// ── Database ────────────────────────────────────────────────────────────────
connectDB();

// ── 1. CÁC API XÁC THỰC (Đăng nhập, Đăng ký, OTP) ───────────────────────────
const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);

// API Lấy thông tin user đang đăng nhập (để hiển thị tên trên Dashboard)
app.get("/api/user", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "Không tìm thấy user" });
    
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
});


// ── 2. CHỨC NĂNG QUẢN LÝ BÃI XE  ───────────────────────────

// [UC02 & UC06] Xem danh sách & Tìm kiếm xe
app.get("/api/vehicles", auth, async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};
    if (search) {
      query = { licensePlate: { $regex: search, $options: "i" } };
    }
    const vehicles = await Vehicle.find(query).sort({ entryTime: -1 });
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});

// [UC03] Cho xe vào bãi (Thêm xe)
app.post("/api/vehicles", auth, async (req, res) => {
  try {
    const newVehicle = new Vehicle(req.body);
    await newVehicle.save();
    res.status(201).json(newVehicle);
  } catch (err) {
    res.status(400).json({ message: "Xe đã tồn tại hoặc dữ liệu lỗi" });
  }
});

// [UC04] Sửa thông tin xe
app.put("/api/vehicles/:id", auth, async (req, res) => {
  try {
    const updated = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: "Không thể cập nhật" });
  }
});

// [UC05] Cho xe ra bãi (Xóa xe)
app.delete("/api/vehicles/:id", auth, async (req, res) => {
  try {
    await Vehicle.findByIdAndDelete(req.params.id);
    res.json({ message: "Xe đã ra bãi thành công" });
  } catch (err) {
    res.status(500).json({ message: "Lỗi khi xử lý" });
  }
});


// ── 404 Handler ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: "Đường dẫn không tồn tại" });
});

// ── Start Server ────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server đang chạy tại Port ${PORT}`);
});