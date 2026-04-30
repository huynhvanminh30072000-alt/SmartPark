const Notification = require("../models/Notification");
const User = require("../models/User");

/**
 * Gửi thông báo cho một người dùng cụ thể
 */
async function notifyUser(userId, title, message, type = 'info') {
  try {
    if (!userId) return;
    const notification = new Notification({ userId, title, message, type });
    await notification.save();
  } catch (error) {
    console.error("Lỗi khi gửi thông báo cho user:", error);
  }
}

/**
 * Gửi thông báo cho tất cả người dùng có role chỉ định
 */
async function notifyRoles(roles, title, message, type = 'info') {
  try {
    const users = await User.find({ role: { $in: roles } });
    const notifications = users.map(u => ({
      userId: u._id,
      title,
      message,
      type
    }));
    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }
  } catch (error) {
    console.error("Lỗi khi gửi thông báo theo role:", error);
  }
}

module.exports = { notifyUser, notifyRoles };
