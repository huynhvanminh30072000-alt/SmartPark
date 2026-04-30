const express = require("express");
const router = express.Router();
const ParkingLot = require("../models/ParkingLot");
const auth = require("../middleware/auth");

// [UC 3.4] TÌM KIẾM BÃI ĐỖ (Theo tên, địa chỉ, giá tiền) - Ai cũng xem được
router.get("/search", async (req, res) => {
  try {
    const { name, address, maxPrice } = req.query;
    let query = {};

    if (name)     query.name = { $regex: name, $options: "i" };
    if (address)  query.address = { $regex: address, $options: "i" };
    if (maxPrice) query.pricePerHour = { $lte: Number(maxPrice) };

    const lots = await ParkingLot.find(query).sort({ name: 1 });
    res.json(lots);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// [UC 3.11] THÊM BÃI XE (Chỉ Admin/Chủ bãi)
router.post("/", auth, async (req, res) => {
  try {
    if (req.user.role !== "owner") {
      return res.status(403).json({ message: "Chỉ chủ bãi mới có quyền thêm bãi xe" });
    }
    const newLot = new ParkingLot({ ...req.body, ownerId: req.user.id });
    await newLot.save();
    res.status(201).json({ message: "Thêm bãi xe thành công", newLot });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// [UC 3.11] SỬA BÃI XE
router.put("/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "owner") {
      return res.status(403).json({ message: "Chỉ chủ bãi mới có quyền sửa bãi xe" });
    }

    const lot = await ParkingLot.findById(req.params.id);
    if (!lot) return res.status(404).json({ message: "Bãi xe không tồn tại" });

    const { name, address, totalSpots, pricePerHour } = req.body;

    // Giữ nguyên số chỗ đang được đặt khi sửa totalSpots
    if (totalSpots !== undefined) {
      const newTotal = Number(totalSpots);
      const bookedSpots = lot.totalSpots - lot.availableSpots; // chỗ đang có người đặt
      lot.totalSpots = newTotal;
      // availableSpots = tổng mới - chỗ đang đặt, không âm và không vượt quá tổng mới
      lot.availableSpots = Math.min(newTotal, Math.max(0, newTotal - bookedSpots));
    }
    if (name !== undefined)         lot.name = name;
    if (address !== undefined)      lot.address = address;
    if (pricePerHour !== undefined) lot.pricePerHour = Number(pricePerHour);

    const updated = await lot.save();
    res.json({ message: "Sửa bãi xe thành công", updated });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// [UC 3.11] CẬP NHẬT SLOTS (PATCH)
router.patch("/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "owner") {
      return res.status(403).json({ message: "Chỉ chủ bãi mới có quyền thay đổi số slot" });
    }
    
    const { addSpots, removeSpots } = req.body;
    const lot = await ParkingLot.findById(req.params.id);
    
    if (!lot) {
      return res.status(404).json({ message: "Bãi xe không tồn tại" });
    }
    
    if (addSpots && addSpots > 0) {
      lot.totalSpots += addSpots;
      lot.availableSpots += addSpots;
    } else if (removeSpots && removeSpots > 0) {
      if (lot.totalSpots - removeSpots < 1) {
        return res.status(400).json({ message: "Bãi xe phải có ít nhất 1 slot!" });
      }
      lot.totalSpots -= removeSpots;
      lot.availableSpots = Math.max(0, lot.availableSpots - removeSpots);
    }
    
    await lot.save();
    res.json({ message: "Cập nhật slots thành công", lot });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// [UC 3.11] XÓA BÃI XE
router.delete("/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "owner") {
      return res.status(403).json({ message: "Chỉ chủ bãi mới có quyền xóa bãi xe" });
    }
    await ParkingLot.findByIdAndDelete(req.params.id);
    res.json({ message: "Đã xóa bãi xe" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;