const Property = require("../models/Property");
const SavedProperty = require("../models/savedProperty.model");

const saveProperty = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { propertyId } = req.params;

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

    const existingSavedProperty = await SavedProperty.findOne({
      user: userId,
      property: propertyId,
    });

    if (existingSavedProperty) {
      return res.status(409).json({
        success: false,
        message: "Property already saved",
      });
    }

    const savedProperty = await SavedProperty.create({
      user: userId,
      property: propertyId,
    });

    return res.status(201).json({
      success: true,
      message: "Property saved successfully",
      data: savedProperty,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const unsaveProperty = async (req, res) => {
  try {
    const userId = req.user.userId;

    const { propertyId } = req.params;

    const savedProperty = await SavedProperty.findOne({
      user: userId,
      property: propertyId,
    });

    if (!savedProperty) {
      return res.status(404).json({
        success: false,
        message: "Property is not saved",
      });
    }

    await SavedProperty.findByIdAndDelete(savedProperty._id);

    return res.status(200).json({
      success: true,
      message: "Property removed from saved properties",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getSavedProperties = async (req, res) => {
    try {

        const userId = req.user.userId;


        const savedProperties =
            await SavedProperty.find({
                user: userId
            })
            .populate("property")
            .sort({
                createdAt: -1
            });


        return res.status(200).json({
            success: true,
            message: "Saved properties fetched successfully",
            count: savedProperties.length,
            data: savedProperties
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
  saveProperty,
  unsaveProperty,
  getSavedProperties
};
