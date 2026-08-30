const express = require("express");

const visitRouter = express.Router();

const {
    createVisitRequest,
    getMyVisits,
    cancelVisit,
    getAgentVisits,
    updateVisitStatus
} = require("../controllers/property.visit.controller");

const authMiddleware =
    require("../middleware/auth.middleware");


visitRouter.post(
    "/:propertyId",
    authMiddleware,
    createVisitRequest
);

visitRouter.get(
    "/my-visits",
    authMiddleware,
    getMyVisits
);

visitRouter.patch(
    "/:visitId/cancel",
    authMiddleware,
    cancelVisit
);

visitRouter.get(
    "/agent",
    authMiddleware,
    getAgentVisits
);

visitRouter.patch(
    "/:visitId/status",
    authMiddleware,
    updateVisitStatus
);

module.exports = visitRouter;