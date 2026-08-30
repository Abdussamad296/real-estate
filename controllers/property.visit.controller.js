const Notification = require("../models/notification.model");
const Property = require("../models/Property");
const PropertyVisit = require("../models/propertyVisit.model");

const createVisitRequest = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { propertyId } = req.params;
    const { visitDate, message } = req.body;

    if (!visitDate) {
      return res.status(400).json({
        success: false,
        message: "Visit date is required",
      });
    }
    const requestedDate = new Date(visitDate);

    if (isNaN(requestedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid visit date",
      });
    }
    if (requestedDate <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Visit date must be in the future",
      });
    }

    const property = await Property.findOne({
      _id: propertyId,
      status: "approved",
      isDeleted: false,
      availability: "available",
    });

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not available for visit",
      });
    }

    if (property.agent.toString() === userId.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot schedule a visit for your own property",
      });
    }

    const existingVisit = await PropertyVisit.findOne({
      user: userId,
      property: propertyId,
      status: "pending",
    });

    if (existingVisit) {
      return res.status(409).json({
        success: false,
        message: "You already have a pending visit request",
      });
    }

    const visit = await PropertyVisit.create({
      user: userId,
      property: property._id,
      agent: property.agent,
      visitDate: requestedDate,
      message: message?.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Property visit request sent successfully",
      data: visit,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getMyVisits = async (req, res) => {
  try {
    const userId = req.user.userId;

    const visits = await PropertyVisit.find({
      user: userId,
    })
      .populate("property", "title price propertyType purpose location images")
      .populate("agent", "name email phone")
      .sort({
        visitDate: 1,
      });

    return res.status(200).json({
      success: true,
      message: "Your visits fetched successfully",
      count: visits.length,
      data: visits,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const cancelVisit = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { visitId } = req.params;

    const visit = await PropertyVisit.findOne({
      _id: visitId,
      user: userId,
    });

    if (!visit) {
      return res.status(404).json({
        success: false,
        message: "Visit not found",
      });
    }

    if (visit.status !== "pending" && visit.status !== "approved") {
      return res.status(400).json({
        success: false,
        message: `Visit cannot be cancelled because its status is ${visit.status}`,
      });
    }

    visit.status = "cancelled";
    await visit.save();

    await Notification.create({
      recipient: visit.user,
      type: "visit",
      message: "Your property visit has been approved",
    });

    return res.status(200).json({
      success: true,
      message: "Property visit cancelled successfully",
      data: visit,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getAgentVisits = async (req, res) => {
  try {
    // Logged-in agent ki ID
    const agentId = req.user.userId;

    // Check user agent hai ya nahi
    if (req.user.role !== "agent") {
      return res.status(403).json({
        success: false,
        message: "Only agents can view visit requests",
      });
    }

    // Agent ki visits find karo
    const visits = await PropertyVisit.find({
      agent: agentId,
    })
      .populate("user", "name email phone")
      .populate("property", "title price propertyType purpose location")
      .sort({
        visitDate: 1,
      });

    return res.status(200).json({
      success: true,
      message: "Visit requests fetched successfully",
      count: visits.length,
      data: visits,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const updateVisitStatus = async (req, res) => {
  try {
    const agentId = req.user.userId;
    const { visitId } = req.params;
    const { status } = req.body;

    // Agent check
    if (req.user.role !== "agent") {
      return res.status(403).json({
        success: false,
        message: "Only agents can update visit status",
      });
    }

    // Allowed statuses
    const allowedStatuses = ["approved", "rejected"];

    // Status validation
    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be approved or rejected",
      });
    }

    const visit = await PropertyVisit.findOne({
      _id: visitId,
      agent: agentId,
    });

    if (!visit) {
      return res.status(404).json({
        success: false,
        message: "Visit request not found",
      });
    }

    if (visit.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: `Visit cannot be updated because its status is ${visit.status}`,
      });
    }

    // Status update
    visit.status = status;

    await visit.save();

    await Notification.create({
      recipient: visit.user,
      type: "visit",
      message: "Your property visit has been rejected",
    });

    return res.status(200).json({
      success: true,
      message: `Visit request ${status} successfully`,
      data: visit,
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
  createVisitRequest,
  getMyVisits,
  cancelVisit,
  getAgentVisits,
  updateVisitStatus,
};
