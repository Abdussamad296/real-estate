const Conversation = require("../models/conversation.model");
const User = require("../models/User");
const Property = require("../models/Property");
const Message = require('../models/message.model');

const createOrGetConversation = async (req, res) => {
    try {

        const userId = req.user.userId;

        const { agentId, propertyId } = req.body;


        // Required fields
        if (!agentId || !propertyId) {
            return res.status(400).json({
                success: false,
                message: "Agent ID and Property ID are required"
            });
        }

        // Check active agent
        const agent = await User.findOne({
            _id: agentId,
            role: "agent",
            status: "active"
        });

        if (!agent) {
            return res.status(404).json({
                success: false,
                message: "Active agent not found"
            });
        }

        const property = await Property.findOne({
            _id: propertyId,
            agent: agentId,
            status: "approved",
            availability: "available"
        });

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Available approved property not found"
            });
        }

        let conversation = await Conversation.findOne({
            user: userId,
            agent: agentId,
            property: propertyId
        });


        if (!conversation) {

            conversation = await Conversation.create({
                user: userId,
                agent: agentId,
                property: propertyId
            });

        }

        return res.status(200).json({
            success: true,
            message: "Conversation opened successfully",
            data: conversation
        });


    } catch (error) {

        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const getConversationMessages = async (req, res) => {

    try {

        const { conversationId } = req.params;
        const userId = req.user.userId;

        const conversation =
            await Conversation.findById(conversationId);

        if (!conversation) {

            return res.status(404).json({
                success: false,
                message: "Conversation not found"
            });

        }

        const isParticipant =
            conversation.user.toString() === userId ||
            conversation.agent.toString() === userId;

        if (!isParticipant) {

            return res.status(403).json({
                success: false,
                message:
                    "You are not a participant of this conversation"
            });

        }

        const messages = await Message.find({
            conversation: conversationId
        })
        .populate("sender", "name role")
        .sort({ createdAt: 1 });


        return res.status(200).json({
            success: true,
            message:
                "Conversation messages fetched successfully",
            data: messages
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
    createOrGetConversation,
    getConversationMessages
};