const AgentApplication = require("../models/AgentApplication");
const User = require("../models/User");

const applyForAgent = async (req, res) => {
    try {
        console.log("userId",req.user.userId);
        const userId = req.user.userId;
        

        const {
            agencyName,
            experience,
            description
        } = req.body;

        if (!experience || !description) {
            return res.status(400).json({
                success: false,
                message: "Experience and description are required"
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.role === "agent") {
            return res.status(400).json({
                success: false,
                message: "You are already an agent"
            });
        }

        const existingApplication =
            await AgentApplication.findOne({
                user: userId,
                status: "pending"
            });

        if (existingApplication) {
            return res.status(409).json({
                success: false,
                message: "Agent application already submitted"
            });
        }

        const application = await AgentApplication.create({
            user: userId,
            agencyName,
            experience,
            description
        });

        return res.status(201).json({
            success: true,
            message: "Agent application submitted successfully",
            data: application
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

module.exports = {
    applyForAgent
};