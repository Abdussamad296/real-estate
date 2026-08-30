const express = require("express");

const {
  createProperty,
  getMyProperty,
  updateProperty,
  deleteProperty,
  getPendingProperties,
  approveProperty,
  rejectProperty,
  getPublicProperties,
  getPropertyById,
} = require("../controllers/property.controller");

const authMiddleware = require("../middleware/auth.middleware");
const roleMiddleware = require("../middleware/role.middleware");

const propertyRouter = express.Router();

propertyRouter.post(
  "/",
  authMiddleware,
  roleMiddleware("agent"),
  createProperty,
);

propertyRouter.get(
  "/me",
  authMiddleware,
  roleMiddleware("agent"),
  getMyProperty,
);

propertyRouter.put(
  "/:propertyId",
  authMiddleware,
  roleMiddleware("agent"),
  updateProperty,
);

propertyRouter.delete(
  "/:propertyId",
  authMiddleware,
  roleMiddleware("agent"),
  deleteProperty,
);

propertyRouter.get(
  "/admin/pending",
  authMiddleware,
  roleMiddleware("agent"),
  getPendingProperties,
);

propertyRouter.patch(
  "/admin/:propertId/approve",
  authMiddleware,
  roleMiddleware("agent"),
  approveProperty,
);

propertyRouter.patch(
  "/admin/:propertyId/reject",
  authMiddleware,
  roleMiddleware("agent"),
  rejectProperty,
);

propertyRouter.get("/", getPublicProperties);

propertyRouter.get(
    "/:propertyId",
    getPropertyById
);

module.exports = propertyRouter;
