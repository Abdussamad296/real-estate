const express = require("express");

const conversationRouter = express.Router();

const {
  createOrGetConversation,
  getConversationMessages,
} = require("../controllers/conversation.controller");

const authMiddleware = require("../middleware/auth.middleware");

conversationRouter.post("/", authMiddleware, createOrGetConversation);

conversationRouter.get(
  "/:conversationId/messages",
  authMiddleware,
  getConversationMessages,
);

module.exports = conversationRouter;
