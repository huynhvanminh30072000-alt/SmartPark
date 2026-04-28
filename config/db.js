const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // Gọi process.env.MONGO_URI để lấy link từ file .env
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB đã kết nối thành công: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ Lỗi kết nối MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;