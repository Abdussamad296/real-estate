const express = require("express");

const {
  saveProperty,
  unsaveProperty,
  getSavedProperties,
} = require("../controllers/savedProperty.controller");
const authMiddleware = require("../middleware/auth.middleware");

const SavedPropertyRouter = express.Router();

SavedPropertyRouter.post("/:propertyId/save", authMiddleware, saveProperty);

SavedPropertyRouter.delete("/:propertyId/save", authMiddleware, unsaveProperty);

SavedPropertyRouter.get('/saved',authMiddleware,getSavedProperties);

module.exports = SavedPropertyRouter;
