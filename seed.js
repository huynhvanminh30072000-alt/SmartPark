require("dotenv").config();
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const ParkingLot = require("./models/ParkingLot");
const Service = require("./models/Service");
const Report = require("./models/Report");
const Booking = require("./models/Booking");
const Vehicle = require("./models/Vehicle");
const connectDB = require("./config/db");

const seed = async () => {
  try {
    // 1. Kết nối tới Database
    await connectDB();

    // 2. Xóa toàn bộ dữ liệu cũ
    await User.deleteMany();
    await ParkingLot.deleteMany();
    await Service.deleteMany();
    await Report.deleteMany();
    await Booking.deleteMany();
    await Vehicle.deleteMany();
    console.log("Đã xóa dữ liệu cũ...");

    // 3. Mã hóa mật khẩu chung là "123456"
    const password = await bcrypt.hash("123456", 10);

    // 4. Tạo dữ liệu mẫu Users
    const users = await User.insertMany([
      { 
        username: "admin", 
        phone: "0999999999", 
        password, 
        role: "admin",
        isLocked: false 
      },
      { 
        username: "chubai", 
        phone: "0888888888", 
        password, 
        role: "owner",
        isLocked: false 
      },
      { 
        username: "khachhang", 
        phone: "0777777777", 
        password, 
        role: "customer",
        isLocked: false 
      }
    ]);

    // 5. Tạo dữ liệu mẫu Parking Lots
    await ParkingLot.insertMany([
      {
        name: "Bãi đỗ Red Carpet",
        address: "123 Đường ABC, Quận 1, TP.HCM",
        totalSpots: 100,
        availableSpots: 85,
        pricePerHour: 20000,
        ownerId: users[1]._id
      },
      {
        name: "Khu vực Fairmount",
        address: "456 Đường XYZ, Quận 2, TP.HCM",
        totalSpots: 50,
        availableSpots: 45,
        pricePerHour: 15000,
        ownerId: users[1]._id
      },
      {
        name: "Bãi xe Brick Lane",
        address: "789 Đường DEF, Quận 3, TP.HCM",
        totalSpots: 75,
        availableSpots: 60,
        pricePerHour: 25000,
        ownerId: users[1]._id
      },
      {
        name: "Bãi đỗ Premium Center",
        address: "321 Đường Nguyễn Huệ, Quận 1, TP.HCM",
        totalSpots: 120,
        availableSpots: 95,
        pricePerHour: 30000,
        ownerId: users[1]._id
      },
      {
        name: "Bãi xe Vạn Phúc",
        address: "654 Đường Lê Lợi, Quận 5, TP.HCM",
        totalSpots: 80,
        availableSpots: 72,
        pricePerHour: 18000,
        ownerId: users[1]._id
      },
      {
        name: "Bãi đỗ Sky Tower",
        address: "987 Đường Suối Tiên, Quận 9, TP.HCM",
        totalSpots: 150,
        availableSpots: 120,
        pricePerHour: 25000,
        ownerId: users[1]._id
      }
    ]);

    // 6. Tạo dữ liệu mẫu Services
    await Service.insertMany([
      {
        name: "Rửa xe cơ bản",
        description: "Dịch vụ rửa xe ngoài và trong khoang máy",
        price: 50000,
        type: "Chăm sóc xe"
      },
      {
        name: "Sửa chữa lốp xe",
        description: "Thay lốp, vá lốp khẩn cấp",
        price: 100000,
        type: "Chăm sóc xe"
      },
      {
        name: "Kiểm tra động cơ",
        description: "Kiểm tra và bảo dưỡng động cơ định kỳ",
        price: 200000,
        type: "Chăm sóc xe"
      }
    ]);

    // 7. Tạo dữ liệu mẫu Reports (4 loại: hư hại xe, mất xe, vấn đề bãi, đền bù)
    await Report.insertMany([
      {
        reportType: 'vehicle_damage',
        title: 'Xe bị trầy xước khi đỗ',
        description: 'Xe của tôi bị trầy xước phần bên cạnh khi đỗ tại bãi Red Carpet',
        location: 'Bãi Red Carpet, Tầng 1',
        vehiclePlate: '29A-12345',
        damageType: 'scratch',
        damageDescription: 'Trầy xước ngang cánh lái khoảng 15cm, cần sơn lại',
        status: 'pending'
      },
      {
        reportType: 'lost_vehicle',
        title: 'Báo cáo mất xe máy',
        description: 'Xe máy Honda Air Blade của tôi bị mất trong khu vực bãi đỗ Fairmount',
        location: 'Bãi Fairmount, Tầng 2',
        vehiclePlate: '59-H3-45678',
        estimatedLoss: 25000000,
        status: 'pending'
      },
      {
        reportType: 'parking_issue',
        title: 'Vấn đề mặt đất slot A1-05',
        description: 'Slot đỗ xe A1-05 có mặt đất lún sâu, gây khó khăn cho xe vào ra',
        location: 'Bãi Brick Lane, Tầng 1',
        slotNumber: 'A1-05',
        damageDescription: 'Mặt đất lún khoảng 5cm, cần sửa chữa',
        status: 'in_progress'
      },
      {
        reportType: 'compensation',
        title: 'Yêu cầu bồi thường thiệt hại',
        description: 'Xe bị va chạm trong bãi đỗ, gây hư hại nặng, yêu cầu bồi thường',
        location: 'Bãi Premium Center, Tầng 3',
        vehiclePlate: '51B-98765',
        estimatedLoss: 8500000,
        status: 'pending'
      }
    ]);

    // 8. Tạo dữ liệu mẫu Vehicles
    await Vehicle.insertMany([
      {
        licensePlate: "51A-12345",
        vehicleType: "Ô tô",
        entryTime: new Date()
      },
      {
        licensePlate: "29-H1-45678",
        vehicleType: "Xe máy",
        entryTime: new Date()
      }
    ]);

    console.log("✅ Seed done! Bạn đã có thể đăng nhập và sử dụng hệ thống.");
    console.log("Tài khoản Admin: admin | Mật khẩu: 123456");
  } catch (error) {
    console.error("❌ Lỗi khi seed dữ liệu:", error.message);
  } finally {
    // Tắt tiến trình sau khi chạy xong
    process.exit();
  }
};

seed();