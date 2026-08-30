const mongoose = require("mongoose");

const propertySchema = mongoose.Schema(
  {
    agent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    propertyType: {
      type: String,
      enum: ["apartment", "house", "villa", "plot", "office", "shop"],
      required: true,
    },
    purpose: {
      type: String,
      enum: ["buy", "rent"],
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    bedrooms: {
      type: Number,
      min: 0,
    },
    bathrooms: {
      type: Number,
      min: 0,
    },
    area: {
      type: Number,
      required: true,
      min: 0,
    },

    location: {
      address: {
        type: String,
        required: true,
        trim: true,
      },

      city: {
        type: String,
        required: true,
        trim: true,
      },

      state: {
        type: String,
        required: true,
        trim: true,
      },

      pincode: {
        type: String,
        required: true,
        trim: true,
      },
    },
    images: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    availability: {
      type: String,
      enum: ["available", "sold", "rented"],
      default: "available",
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    rejectionReason: {
        type: String,
        trim: true,
        default : null
    },
  },
  {
    timestamps: true,
  },
);

const Property = mongoose.model("Property", propertySchema);
module.exports = Property;
