const express = require("express");

const router = express.Router();

const {
  getMyNotifications,
  markNotificationRead
} = require("../controllers/notification.controller");

const authMiddleware = require("../middleware/auth.middleware");

router.get(
  "/",
  authMiddleware,
  getMyNotifications
);

router.patch(
  "/:notificationId/read",
  authMiddleware,
  markNotificationRead
);

module.exports = router;