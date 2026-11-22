# 🅿️ SmartPark — Hệ Thống Quản Lý Bãi Xe Thông Minh

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.18-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue)

**Đồ án môn học — Nhóm 6**

Hệ thống quản lý bãi đỗ xe trực tuyến với đầy đủ chức năng: đặt chỗ, thanh toán, quản lý xe ra vào, dịch vụ chăm sóc xe, báo cáo hư hại, và thống kê doanh thu.

</div>

---

## 📑 Mục lục

- [Tính năng](#-tính-năng)
- [Công nghệ sử dụng](#-công-nghệ-sử-dụng)
- [Cấu trúc thư mục](#-cấu-trúc-thư-mục)
- [Cài đặt & Chạy](#-cài-đặt--chạy)
- [Tài khoản mẫu](#-tài-khoản-mẫu)
- [API Endpoints](#-api-endpoints)
- [Cơ sở dữ liệu](#-cơ-sở-dữ-liệu)
- [Phân quyền](#-phân-quyền)

---

## ✨ Tính năng

### 👤 Khách hàng (Customer)
| Chức năng | Mô tả |
|---|---|
| Đăng ký / Đăng nhập | Xác thực OTP qua số điện thoại |
| Tìm kiếm bãi đỗ | Tìm theo tên, địa chỉ, giá tiền |
| Đặt chỗ trực tuyến | Chọn bãi, số chỗ, thời gian vào/ra |
| Thanh toán | Tiền mặt, thẻ tín dụng, ví điện tử, chuyển khoản |
| Đăng ký dịch vụ | Rửa xe, sửa lốp, kiểm tra động cơ |
| Đánh giá dịch vụ | Chấm điểm 1-5 sao + bình luận |
| Báo cáo hư hại xe | Báo trầy xước, mất xe, yêu cầu bồi thường |

### 🏢 Chủ bãi xe (Owner)
| Chức năng | Mô tả |
|---|---|
| Quản lý bãi xe | Thêm / sửa / xóa bãi đỗ |
| Quản lý slot | Thêm / giảm số chỗ đỗ |
| Xem đánh giá | Theo dõi đánh giá dịch vụ từ khách hàng |
| Xử lý báo cáo | Xem và xử lý báo cáo hư hại |
| Thống kê doanh thu | Biểu đồ doanh thu theo tháng |

### 🛡️ Quản trị viên (Admin)
| Chức năng | Mô tả |
|---|---|
| Quản lý tài khoản | Thêm / sửa / xóa / khóa tài khoản |
| Thống kê doanh thu | Tổng doanh thu, số lượt đặt, trung bình/lượt |

### 🔔 Hệ thống thông báo
- Thông báo real-time khi đặt chỗ, thanh toán
- Polling tự động mỗi 30 giây
- Đánh dấu đã đọc / đọc tất cả

---

## 🛠 Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB Atlas (Mongoose ODM) |
| **Xác thực** | JWT (JSON Web Token) |
| **Mã hóa** | bcrypt.js |
| **Frontend** | HTML, TailwindCSS, Vanilla JavaScript |
| **Icons** | Font Awesome 6 |
| **Biểu đồ** | Chart.js |

---

## 📁 Cấu trúc thư mục

```
SmartPark/
├── config/
│   └── db.js                  # Kết nối MongoDB
├── middleware/
│   ├── auth.js                # Middleware xác thực JWT
│   └── role.js                # Middleware phân quyền theo role
├── models/
│   ├── User.js                # Schema người dùng
│   ├── Vehicle.js             # Schema xe trong bãi
│   ├── ParkingLot.js          # Schema bãi đỗ xe
│   ├── Booking.js             # Schema đặt chỗ
│   ├── Service.js             # Schema dịch vụ
│   ├── ServiceRegistration.js # Schema đăng ký dịch vụ
│   ├── Report.js              # Schema báo cáo hư hại
│   └── Notification.js        # Schema thông báo
├── routes/
│   ├── authRoutes.js          # API đăng ký, đăng nhập, OTP
│   ├── userRoutes.js          # API quản lý tài khoản (admin)
│   ├── parkingRoutes.js       # API quản lý bãi đỗ xe
│   ├── bookingRoutes.js       # API đặt chỗ
│   ├── serviceRoutes.js       # API dịch vụ & đánh giá
│   ├── reportRoutes.js        # API báo cáo hư hại
│   └── notificationRoutes.js  # API thông báo
├── public/
│   ├── index.html             # Trang chủ
│   ├── login.html             # Trang đăng nhập
│   ├── register.html          # Trang đăng ký
│   ├── dashboard.html         # Dashboard chính (đa vai trò)
│   └── admin.html             # Trang quản trị admin
├── utils/
│   └── notify.js              # Hàm tạo thông báo
├── server.js                  # Entry point — khởi tạo Express server
├── seed.js                    # Script tạo dữ liệu mẫu
├── .env                       # Biến môi trường (không commit)
├── .env.example               # Mẫu file .env
└── package.json               # Dependencies & scripts
```

---

## 🚀 Cài đặt & Chạy

### Yêu cầu
- **Node.js** ≥ 18
- **MongoDB Atlas** (hoặc MongoDB local)

### Bước 1: Clone project

```bash
git clone <repository-url>
cd SmartPark
```

### Bước 2: Cài đặt dependencies

```bash
npm install
```

### Bước 3: Cấu hình môi trường

Tạo file `.env` tại thư mục gốc:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/smartpark?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_key_change_this_in_production
JWT_EXPIRES_IN=1d
```

### Bước 4: Tạo dữ liệu mẫu (Seed)

```bash
node seed.js
```

> ⚠️ Lệnh này sẽ **xóa toàn bộ dữ liệu cũ** và tạo mới dữ liệu mẫu.

### Bước 5: Chạy server

```bash
npm start
```

Truy cập: **http://localhost:5000**

---

## 🔑 Tài khoản mẫu

Sau khi chạy `node seed.js`, hệ thống có sẵn 3 tài khoản:

| Tài khoản | Mật khẩu | Vai trò | Quyền hạn |
|---|---|---|---|
| `admin` | `123456` | Quản trị viên | Quản lý tài khoản, thống kê |
| `chubai` | `123456` | Chủ bãi xe | Quản lý bãi xe, slot, dịch vụ |
| `khachhang` | `123456` | Khách hàng | Đặt chỗ, thanh toán, đánh giá |

---

## 📡 API Endpoints

### 🔐 Xác thực (`/api/auth`)

| Method | Endpoint | Mô tả | Auth |
|---|---|---|---|
| `POST` | `/api/auth/send-otp` | Gửi mã OTP | ❌ |
| `POST` | `/api/auth/register` | Đăng ký tài khoản | ❌ |
| `POST` | `/api/auth/login` | Đăng nhập | ❌ |
| `GET` | `/api/user` | Lấy thông tin user hiện tại | ✅ |

### 🚗 Xe ra vào (`/api/vehicles`)

| Method | Endpoint | Mô tả | Auth |
|---|---|---|---|
| `GET` | `/api/vehicles?search=` | Danh sách xe / Tìm kiếm | ✅ |
| `POST` | `/api/vehicles` | Cho xe vào bãi | ✅ |
| `PUT` | `/api/vehicles/:id` | Sửa thông tin xe | ✅ |
| `DELETE` | `/api/vehicles/:id` | Cho xe ra bãi | ✅ |

### 🅿️ Bãi đỗ xe (`/api/parking`)

| Method | Endpoint | Mô tả | Auth | Role |
|---|---|---|---|---|
| `GET` | `/api/parking/search` | Tìm kiếm bãi đỗ | ❌ | Tất cả |
| `POST` | `/api/parking` | Thêm bãi xe | ✅ | Owner |
| `PUT` | `/api/parking/:id` | Sửa bãi xe | ✅ | Owner |
| `PATCH` | `/api/parking/:id` | Thêm/Giảm slot | ✅ | Owner |
| `DELETE` | `/api/parking/:id` | Xóa bãi xe | ✅ | Owner |

### 📅 Đặt chỗ (`/api/bookings`)

| Method | Endpoint | Mô tả | Auth |
|---|---|---|---|
| `POST` | `/api/bookings` | Tạo đặt chỗ mới | ✅ |
| `GET` | `/api/bookings` | Lịch sử đặt chỗ | ✅ |
| `POST` | `/api/bookings/:id/pay` | Thanh toán booking | ✅ |

### 🔧 Dịch vụ (`/api/services`)

| Method | Endpoint | Mô tả | Auth |
|---|---|---|---|
| `GET` | `/api/services` | Danh sách dịch vụ | ❌ |
| `POST` | `/api/services/register` | Đăng ký dịch vụ | ✅ |
| `GET` | `/api/services/pending` | Dịch vụ chưa thanh toán | ✅ |
| `POST` | `/api/services/pay/:id` | Thanh toán dịch vụ | ✅ |
| `POST` | `/api/services/rate` | Đánh giá dịch vụ | ✅ |
| `GET` | `/api/services/ratings` | Xem tất cả đánh giá | ✅ (Owner/Admin) |
| `GET` | `/api/services/payments` | Lịch sử thanh toán DV | ✅ |

### 📋 Báo cáo (`/api/reports`)

| Method | Endpoint | Mô tả | Auth |
|---|---|---|---|
| `GET` | `/api/reports` | Danh sách báo cáo | ✅ |
| `POST` | `/api/reports` | Tạo báo cáo mới | ✅ |
| `PUT` | `/api/reports/:id` | Cập nhật trạng thái | ✅ |

### 🔔 Thông báo (`/api/notifications`)

| Method | Endpoint | Mô tả | Auth |
|---|---|---|---|
| `GET` | `/api/notifications` | Lấy thông báo của user | ✅ |
| `PUT` | `/api/notifications/:id/read` | Đánh dấu đã đọc | ✅ |
| `PUT` | `/api/notifications/read-all` | Đọc tất cả | ✅ |

---

## 🗃 Cơ sở dữ liệu

### Sơ đồ quan hệ

```
┌──────────┐     ┌─────────────┐     ┌──────────────┐
│   User   │────▸│   Booking   │◂────│  ParkingLot  │
│          │     └─────────────┘     └──────────────┘
│  admin   │
│  owner   │────▸┌──────────────────────┐
│ customer │     │ ServiceRegistration   │
│          │     └──────────┬───────────┘
└────┬─────┘                │
     │              ┌───────▾──────┐
     │              │   Service    │
     │              └──────────────┘
     │
     ├────▸┌──────────────┐
     │     │   Vehicle    │
     │     └──────────────┘
     │
     ├────▸┌──────────────┐
     │     │   Report     │
     │     └──────────────┘
     │
     └────▸┌──────────────┐
           │ Notification │
           └──────────────┘
```

### Collections

| Collection | Mô tả | Số trường chính |
|---|---|---|
| `users` | Tài khoản người dùng | username, phone, password, role, isLocked |
| `parkinglots` | Bãi đỗ xe | name, address, pricePerHour, totalSpots, availableSpots, ownerId |
| `vehicles` | Xe đang trong bãi | licensePlate, vehicleType, entryTime, status |
| `bookings` | Đặt chỗ đỗ xe | userId, parkingLotId, spotCount, entryTime, exitTime, totalAmount, paymentStatus |
| `services` | Dịch vụ chăm sóc xe | name, description, price, type, ratings[] |
| `serviceregistrations` | Đăng ký dịch vụ | userId, serviceId, paymentStatus, paymentMethod, amount |
| `reports` | Báo cáo hư hại | reportType, title, description, location, status |
| `notifications` | Thông báo hệ thống | userId, title, message, type, isRead |

---

## 🔒 Phân quyền

```
                    ┌─────────────────────────────────────────┐
                    │              SmartPark                   │
                    └───────────────┬─────────────────────────┘
                                    │
            ┌───────────────────────┼───────────────────────┐
            │                       │                       │
     ┌──────▾──────┐        ┌───────▾──────┐        ┌──────▾──────┐
     │    Admin    │        │    Owner     │        │  Customer   │
     │  (admin)    │        │  (owner)     │        │ (customer)  │
     └──────┬──────┘        └───────┬──────┘        └──────┬──────┘
            │                       │                       │
  • Quản lý tài khoản     • Quản lý bãi xe       • Tìm kiếm bãi đỗ
  • Khóa/Mở khóa TK      • Thêm/Giảm slot       • Đặt chỗ trực tuyến
  • Thống kê doanh thu    • Xem đánh giá         • Thanh toán
                          • Xử lý báo cáo        • Đăng ký dịch vụ
                          • Thống kê doanh thu    • Đánh giá dịch vụ
                                                  • Báo cáo hư hại
```

---

## 📸 Giao diện

| Trang | URL |
|---|---|
| Trang chủ | `http://localhost:5000` |
| Đăng nhập | `http://localhost:5000/login.html` |
| Đăng ký | `http://localhost:5000/register.html` |
| Dashboard | `http://localhost:5000/dashboard.html` |
| Admin Panel | `http://localhost:5000/admin.html` |

---

## 📄 License

MIT © Nhóm 6
