const express = require('express');
const { applyForAgent, getAgentApplications, updateApplicationStatus } = require('../controllers/agent.controller');
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');
const agentRouter = express.Router();

agentRouter.post('/apply', authMiddleware, applyForAgent);
agentRouter.get('/applications',
    authMiddleware,
    roleMiddleware('admin'),
    getAgentApplications
);
agentRouter.patch('/applications/:applicationId/status',authMiddleware,roleMiddleware('admin'),updateApplicationStatus)

module.exports = agentRouter;
