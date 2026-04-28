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
    if (!["admin", "owner"].includes(req.user.role)) {
      return res.status(403).json({ message: "Không có quyền" });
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
    if (!["admin", "owner"].includes(req.user.role)) {
      return res.status(403).json({ message: "Không có quyền" });
    }

    const lot = await ParkingLot.findById(req.params.id);
    if (!lot) return res.status(404).json({ message: "Bãi xe không tồn tại" });

    const { name, address, totalSpots, pricePerHour } = req.body;

    // Điều chỉnh availableSpots theo delta totalSpots
    if (totalSpots !== undefined) {
      const delta = Number(totalSpots) - lot.totalSpots;
      lot.availableSpots = Math.max(0, lot.availableSpots + delta);
      lot.totalSpots = Number(totalSpots);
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
    if (!["admin", "owner"].includes(req.user.role)) {
      return res.status(403).json({ message: "Không có quyền" });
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
    if (!["admin", "owner"].includes(req.user.role)) {
      return res.status(403).json({ message: "Không có quyền" });
    }
    await ParkingLot.findByIdAndDelete(req.params.id);
    res.json({ message: "Đã xóa bãi xe" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;