const express = require('express');

const { createProperty, getMyProperty } = require('../controllers/property.controller');
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

const propertyRouter = express.Router();

propertyRouter.post('/', authMiddleware,
    roleMiddleware('agent'),
    createProperty
);

propertyRouter.get('/me', authMiddleware,
    roleMiddleware('agent'),
    getMyProperty
)

module.exports = propertyRouter;