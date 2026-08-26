const express = require("express");
const authRouter = express.Router();

const {
  registerUser,
  loginUser,
  getMe,
} = require("../controllers/auth.controller");
const authMiddleware = require("../middleware/auth.middleware");
const roleMiddleware = require("../middleware/role.middleware");

authRouter.post("/register", registerUser);
authRouter.post("/login", loginUser);
authRouter.get("/me", authMiddleware, getMe);
authRouter.get(
  "/admin-test",
  authMiddleware,
  roleMiddleware("user"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Admin access granted",
    });
  },
);

module.exports = authRouter;
