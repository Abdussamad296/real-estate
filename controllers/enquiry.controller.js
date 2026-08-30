const Enquiry = require("../models/enquiry.model");
const Property = require("../models/Property");

const createEnquiry = async (req, res) => {
  try {
    // Logged-in user
    const userId = req.user.userId;

    // Property ID from URL
    const { propertyId } = req.params;

    // Message from body
    const { message } = req.body;

    // Validate message
    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    // Find approved property
    const property = await Property.findOne({
      _id: propertyId,
      status: "approved",
      isDeleted: false,
    });

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    // User cannot enquire about own property
    if (property.agent.toString() === userId.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot send enquiry for your own property",
      });
    }

    // Create enquiry
    const enquiry = await Enquiry.create({
      user: userId,
      property: property._id,
      agent: property.agent,
      message: message.trim(),
    });

    await Notification.create({
      recipient: enquiry.agent,
      type: "enquiry",
      message: "You have received a new property enquiry",
    });

    return res.status(201).json({
      success: true,
      message: "Enquiry sent successfully",
      data: enquiry,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getAgentEnquiries = async (req, res) => {
  try {
    // Logged-in agent ki ID
    const agentId = req.user.userId;

    // Check karo ki logged-in user actually agent hai
    if (req.user.role !== "agent") {
      return res.status(403).json({
        success: false,
        message: "Only agents can view enquiries",
      });
    }

    // Agent ki enquiries find karo
    const enquiries = await Enquiry.find({
      agent: agentId,
    })
      .populate("user", "name email phone")
      .populate("property", "title price propertyType purpose location")
      .sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      message: "Agent enquiries fetched successfully",
      count: enquiries.length,
      data: enquiries,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const updateEnquiryStatus = async (req, res) => {
  try {
    // Logged-in agent ki ID
    const agentId = req.user.userId;

    // URL se enquiry ID
    const { enquiryId } = req.params;

    // Request body se status
    const { status } = req.body;

    // Agent check
    if (req.user.role !== "agent") {
      return res.status(403).json({
        success: false,
        message: "Only agents can update enquiry status",
      });
    }

    // Status validate
    const allowedStatuses = ["new", "contacted", "closed"];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry status",
      });
    }

    // Enquiry find karo
    const enquiry = await Enquiry.findOne({
      _id: enquiryId,
      agent: agentId,
    });

    // Enquiry exist nahi karti ya agent ki nahi hai
    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found",
      });
    }

    // Status update
    enquiry.status = status;

    await enquiry.save();

    return res.status(200).json({
      success: true,
      message: "Enquiry status updated successfully",
      data: enquiry,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  createEnquiry,
  getAgentEnquiries,
  updateEnquiryStatus,
};
