const express = require("express");

const enquiryRouter = express.Router();

const {
    createEnquiry,
    getAgentEnquiries,
    updateEnquiryStatus
} = require("../controllers/enquiry.controller");

const authMiddleware =
    require("../middleware/auth.middleware");


enquiryRouter.post(
    "/:propertyId",
    authMiddleware,
    createEnquiry
);

enquiryRouter.get(
    "/agent",
    authMiddleware,
    getAgentEnquiries
);

enquiryRouter.patch('/:enquiryId/status',
    authMiddleware,
    updateEnquiryStatus
)


module.exports = enquiryRouter;