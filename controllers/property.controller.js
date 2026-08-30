const Notification = require("../models/notification.model");
const Property = require("../models/Property");
const User = require("../models/User");

const createProperty = async (req, res) => {
  try {
    const userId = req.user.userId;

    const {
      title,
      description,
      propertyType,
      purpose,
      price,
      bedrooms,
      bathrooms,
      area,
      location,
    } = req.body;

    const { address, city, state, pincode } = location || {};

    if (
      !title ||
      !description ||
      !propertyType ||
      !purpose ||
      price === undefined ||
      area === undefined ||
      !address ||
      !city ||
      !state ||
      !pincode
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (req.user.role !== "agent") {
      return res.status(404).json({
        success: false,
        message: "You are not agent ",
      });
    }
    const createProperty = await Property.create({
      agent: userId,
      title,
      description,
      propertyType,
      purpose,
      price,
      bedrooms,
      bathrooms,
      area,
      location: {
        address,
        city,
        state,
        pincode,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Property created successfully",
      data: createProperty,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getMyProperty = async (req, res) => {
  try {
    const agentId = req.user.userId;

    const property = await Property.findById({
      agent: agentId,
    });

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }
    res.status(200).json({
      success: true,
      message: "Property Fetch Successfully",
      data: property,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const updateProperty = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const agentId = req.user.userId;
    const {
      title,
      description,
      propertyType,
      purpose,
      price,
      bedrooms,
      bathrooms,
      area,
      location,
      images,
      availability,
    } = req.body;

    const property = await Property.findById(propertyId);

    if (!property) {
      return res.status(400).json({
        success: false,
        message: "Propert not found",
      });
    }

    if (agentId.toString() !== property.agent.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this property",
      });
    }

    let requiresReapproval = false;

    if (
      propertyType !== undefined ||
      purpose !== undefined ||
      price !== undefined ||
      bedrooms !== undefined ||
      bathrooms !== undefined ||
      area !== undefined ||
      location !== undefined
    ) {
      requiresReapproval = true;
    }

    if (title !== undefined) {
      property.title = title;
    }
    if (description !== undefined) {
      property.description = description;
    }
    if (propertyType !== undefined) {
      property.propertyType = propertyType;
    }
    if (purpose !== undefined) {
      property.purpose = purpose;
    }
    if (price !== undefined) {
      property.price = price;
    }

    if (bedrooms !== undefined) {
      property.bedrooms = bedrooms;
    }
    if (bathrooms !== undefined) {
      property.bathrooms = bathrooms;
    }

    if (area !== undefined) {
      property.area = area;
    }

    if (location !== undefined) {
      property.location = location;
    }
    if (images !== undefined) {
      property.images = images;
    }

    if (availability !== undefined) {
      property.availability = availability;
    }

    if (property.status === "rejected") {
      property.status = "pemding";
    }

    if (property.status === "approved" && requiresReapproval) {
      property.state = "pending";
    }

    await property.save();

    return res.status(200).json({
      success: true,
      message: "Property updated successfully",
      data: property,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const deleteProperty = async (req, res) => {
  try {
    const propertyId = req.params.propertyId;
    const agentId = req.user.userId;

    const property = await Property.findById(propertyId);

    if (!property) {
      return res.status(400).json({
        success: false,
        message: "Propert not found",
      });
    }

    if (property.isDeleted) {
      return res.status(400).json({
        success: false,
        message: "Property is already deleted",
      });
    }

    if (agentId.toString() !== property.agent.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this property",
      });
    }

    if (
      property.availability === "sold" ||
      property.availability === "rented"
    ) {
      return res.status(400).json({
        success: false,
        message: "Sold or rented property cannot be deleted",
      });
    }

    property.isDeleted = true;
    await property.save();

    return res.status(200).json({
      success: true,
      message: "Property deleted successfully",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getPendingProperties = async (req, res) => {
  try {
    const properties = await Property.find({
      status: "pending",
      isDeleted: false,
    }).populate("agent", "name email phone");

    return res.status(200).json({
      success: true,
      message: "Pending properties fetched successfully",
      data: properties,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const approveProperty = async (req, res) => {
  try {
    const { propertyId } = req.params;

    const property = await Property.findById(propertyId);

    if (!property) {
      return res.status(400).json({
        success: false,
        message: "Propert not found",
      });
    }

    if (property.isDeleted) {
      return res.status(400).json({
        success: false,
        message: "Deleted property cannot be approved",
      });
    }

    if (property.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending properties can be approved",
      });
    }

    property.status = "approved";
    property.rejectionReason = null;

    await property.save();

    await Notification.create({
      recipient: property.agent,
      type: "property",
      message: "Your property has been approved",
    });

    return res.status(200).json({
      success: true,
      message: "Property approved successfully",
      data: property,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const rejectProperty = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const { reason } = req.body;

    if (!reason || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: "Rejection reason is required",
      });
    }

    const property = await Property.findById(propertyId);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    if (property.isDeleted) {
      return res.status(400).json({
        success: false,
        message: "Deleted property cannot be rejected",
      });
    }
    if (property.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending properties can be rejected",
      });
    }

    property.status = "rejected";
    property.rejectionReason = reason.trim();
    await property.save();

    await Notification.create({
      recipient: property.agent,
      type: "property",
      message: "Your property has been rejected",
    });

    return res.status(200).json({
      success: true,
      message: "Property rejected successfully",
      data: property,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getPublicProperties = async (req, res) => {
  try {
    const {
      search,
      purpose,
      propertyType,
      city,
      minPrice,
      maxPrice,
      bedrooms,
    } = req.query;

    // 2. Normalize values
    const normalizedPurpose = purpose?.toLowerCase().trim();
    const normalizedPropertyType = propertyType?.toLowerCase().trim();

    const allowedPropertyTypes = [
      "apartment",
      "house",
      "villa",
      "plot",
      "office",
      "shop",
    ];

    if (normalizedPurpose && !["buy", "rent"].includes(normalizedPurpose)) {
      return res.status(400).json({
        success: false,
        message: "Invalid purpose. Allowed values are buy or rent",
      });
    }

    if (
      normalizedPropertyType &&
      !allowedPropertyTypes.includes(normalizedPropertyType)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid property type",
      });
    }

    if (city !== undefined) {
      const trimmedCity = city.trim();

      if (!trimmedCity) {
        return res.status(400).json({
          success: false,
          message: "City cannot be empty",
        });
      }

      if (trimmedCity.length < 2) {
        return res.status(400).json({
          success: false,
          message: "City must contain at least 2 characters",
        });
      }
    }

    if (minPrice && isNaN(Number(minPrice))) {
      return res.status(400).json({
        success: false,
        message: "minPrice must be a valid number",
      });
    }

    if (maxPrice && isNaN(Number(maxPrice))) {
      return res.status(400).json({
        success: false,
        message: "maxPrice must be a valid number",
      });
    }

    if (bedrooms && isNaN(Number(bedrooms))) {
      return res.status(400).json({
        success: false,
        message: "bedrooms must be a valid number",
      });
    }

    const page = parseInt(req.query.page) || 1;

    const limit = parseInt(req.query.limit) || 10;

    if (page < 1) {
      return res.status(400).json({
        success: false,
        message: "Page must be greater than 0",
      });
    }

    if (limit < 1 || limit > 50) {
      return res.status(400).json({
        success: false,
        message: "Limit must be between 1 and 50",
      });
    }

    const skip = (page - 1) * limit;

    const filter = {
      status: "approved",
      isDeleted: false,
    };

    if (search && search.trim()) {
      const searchValue = search.trim();

      filter.$or = [
        {
          title: {
            $regex: searchValue,
            $options: "i",
          },
        },
        {
          description: {
            $regex: searchValue,
            $options: "i",
          },
        },
        {
          "location.city": {
            $regex: searchValue,
            $options: "i",
          },
        },
      ];
    }

    if (normalizedPurpose) {
      filter.purpose = normalizedPurpose;
    }

    if (normalizedPropertyType) {
      filter.propertyType = normalizedPropertyType;
    }

    if (city) {
      filter["location.city"] = {
        $regex: `^${city.trim()}$`,
        $options: "i",
      };
    }

    if (minPrice || maxPrice) {
      filter.price = {};

      if (minPrice) {
        filter.price.$gte = Number(minPrice);
      }

      if (maxPrice) {
        filter.price.$lte = Number(maxPrice);
      }
    }

    if (bedrooms) {
      filter.bedrooms = Number(bedrooms);
    }

    const totalProperties = await Property.countDocuments(filter);

    const properties = await Property.find(filter)
      .populate("agent", "name email phone")
      .skip(skip)
      .limit(limit)
      .sort({
        createdAt: -1,
      });

    const totalPages = Math.ceil(totalProperties / limit);

    return res.status(200).json({
      success: true,

      message: "Properties fetched successfully",

      pagination: {
        currentPage: page,
        limit: limit,
        totalProperties: totalProperties,
        totalPages: totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },

      data: properties,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getPropertyById = async (req, res) => {
  try {
    const { propertyId } = req.params;

    const property = await Property.findOne({
      _id: propertyId,
      status: "approved",
      isDeleted: false,
    }).populate("agent", "name email phone");

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Property fetched successfully",
      data: property,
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
  createProperty,
  getMyProperty,
  updateProperty,
  deleteProperty,
  getPendingProperties,
  approveProperty,
  rejectProperty,
  getPublicProperties,
  getPropertyById,
};
