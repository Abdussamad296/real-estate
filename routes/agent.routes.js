const express = require('express');
const { applyForAgent } = require('../controllers/agent.controller');
const authMiddleware = require('../middleware/auth.middleware');
const agentRouter = express.Router();

agentRouter.post('/apply',authMiddleware, applyForAgent)

module.exports = agentRouter;
