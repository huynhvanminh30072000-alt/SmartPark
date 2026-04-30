const express = require("express");
const router = express.Router();
const Report = require("../models/Report");
const auth = require("../middleware/auth");
const role = require("../middleware/role");
const { notifyRoles, notifyUser } = require("../utils/notify");

// 1. Tạo báo cáo mới (3 loại: hư hại xe, mất xe, vấn đề slot/bãi, đền bù)
router.post("/", async (req, res) => {
  try {
    const { reportType, title, description, location, vehiclePlate, damageType, damageDescription, slotNumber, estimatedLoss, images } = req.body;
    
    // Validation chủ yếu
    if (!reportType || !title || !description || !location) {
      return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin báo cáo" });
    }

    // Validation theo loại báo cáo
    if (reportType === 'vehicle_damage' && (!vehiclePlate || !damageType || !damageDescription)) {
      return res.status(400).json({ message: "Báo cáo hư hại xe: cần biển số, loại hư hại và mô tả" });
    }
    if (reportType === 'lost_vehicle' && !vehiclePlate) {
      return res.status(400).json({ message: "Báo cáo mất xe: cần nhập biển số xe" });
    }
    if (reportType === 'parking_issue' && !slotNumber) {
      return res.status(400).json({ message: "Báo cáo vấn đề bãi đỗ: cần nhập số slot/vị trí" });
    }
    if (reportType === 'compensation' && !estimatedLoss) {
      return res.status(400).json({ message: "Báo cáo đền bù: cần nhập giá trị thiệt hại" });
    }

    const newReport = new Report({
      reportType,
      title,
      description,
      location,
      vehiclePlate: vehiclePlate || null,
      damageType: damageType || 'none',
      damageDescription: damageDescription || null,
      slotNumber: slotNumber || null,
      estimatedLoss: estimatedLoss || 0,
      images: images || [],
      status: 'pending'
    });

    await newReport.save();

    // Sinh thông báo cho Admin & Owner
    await notifyRoles(["admin", "owner"], "Báo cáo sự cố mới", `Có báo cáo mới: ${title}`, "warning");

    res.status(201).json({ message: "Báo cáo sự cố đã được gửi thành công!", report: newReport });
  } catch (err) {
    console.error('REPORT SAVE ERROR', err);
    res.status(500).json({ message: "Lỗi khi lưu báo cáo" });
  }
});

// 2. Lấy danh sách báo cáo (Dành cho Dashboard quản lý)
router.get("/", auth, async (req, res) => {
  try {
    const reports = await Report.find().sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: "Lỗi lấy dữ liệu" });
  }
});

// 3. Cập nhật trạng thái giải quyết (Đền bù xong)
router.put("/:id", auth, role("admin"), async (req, res) => {
  try {
    const { status } = req.body;
    const report = await Report.findByIdAndUpdate(req.params.id, { status }, { new: true });
    
    // Sinh thông báo cho người gửi (nếu có)
    if (report && report.createdBy) {
      await notifyUser(report.createdBy, "Cập nhật báo cáo", `Báo cáo "${report.title}" của bạn đã được cập nhật thành: ${status}.`, "info");
    }

    res.json({ message: "Đã cập nhật trạng thái sự cố", report });
  } catch (err) {
    res.status(500).json({ message: "Lỗi cập nhật" });
  }
});

module.exports = router;