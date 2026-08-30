const mongoose = require("mongoose");

const propertyVisitSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        property: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Property",
            required: true
        },

        agent: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        visitDate: {
            type: Date,
            required: true
        },

        message: {
            type: String,
            trim: true
        },

        status: {
            type: String,
            enum: [
                "pending",
                "approved",
                "rejected",
                "completed",
                "cancelled"
            ],
            default: "pending"
        }
    },
    {
        timestamps: true
    }
);

const PropertyVisit = mongoose.model(
    "PropertyVisit",
    propertyVisitSchema
);

module.exports = PropertyVisit;