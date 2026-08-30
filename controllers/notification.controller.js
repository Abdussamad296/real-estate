const Notification = require("../models/notification.model");

const getMyNotifications = async (req, res) => {
  try {

    const userId = req.user.userId;

    const notifications = await Notification.find({
      recipient: userId
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: notifications
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

const markNotificationRead = async (req, res) => {
  try {

    const userId = req.user.userId;
    const { notificationId } = req.params;

    const notification = await Notification.findOne({
      _id: notificationId,
      recipient: userId
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found"
      });
    }

    notification.isRead = true;

    await notification.save();

    res.status(200).json({
      success: true,
      message: "Notification marked as read"
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

module.exports = {
  getMyNotifications,
  markNotificationRead
};