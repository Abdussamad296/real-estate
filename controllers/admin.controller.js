const User = require("../models/User");
const Property = require("../models/Property");
const AgentApplication = require("../models/AgentApplication");
const Enquiry = require("../models/enquiry.model");
const Visit = require("../models/propertyVisit.model");

const getAdminDashboard = async (req, res) => {
    try {

        const [
            totalUsers,
            totalAgents,
            totalProperties,
            pendingProperties,
            pendingAgentApplications,
            totalEnquiries,
            totalVisits
        ] = await Promise.all([

            User.countDocuments({ role: "user" }),

            User.countDocuments({ role: "agent" }),

            Property.countDocuments({ isDeleted: false }),

            Property.countDocuments({
                status: "pending",
                isDeleted: false
            }),

            AgentApplication.countDocuments({
                status: "pending"
            }),

            Enquiry.countDocuments(),

            Visit.countDocuments()

        ]);

        res.status(200).json({
            success: true,
            data: {
                totalUsers,
                totalAgents,
                totalProperties,
                pendingProperties,
                pendingAgentApplications,
                totalEnquiries,
                totalVisits
            }
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

module.exports = {
    getAdminDashboard
};