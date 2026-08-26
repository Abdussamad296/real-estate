const mongoose = require("mongoose");

const agentApplicationSchema = mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    agencyName: {
        type: String,
        trim: true
    },

    experience: {
        type: Number,
        required: true,
        min: 0
    },

    description: {
        type: String,
        required: true,
        trim: true
    },

    status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending"
    }

}, {
    timestamps: true
});

const AgentApplication = mongoose.model(
    "AgentApplication",
    agentApplicationSchema
);

module.exports = AgentApplication;