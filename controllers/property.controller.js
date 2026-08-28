const Property = require('../models/Property');
const User = require('../models/User');

const createProperty = async (req, res) => {
    try {
        const userId = req.user.userId;

        const { title, description, propertyType, purpose, price, bedrooms, bathrooms, area,
            location } = req.body;

        const { address, city, state, pincode } = location || {};

        if (!title || !description || !propertyType || !purpose || price === undefined
            || area === undefined || !address || !city || !state || !pincode) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (req.user.role !== 'agent') {
            return res.status(404).json({
                success: false,
                message: "You are not agent "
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
                pincode
            }
        });

        return res.status(201).json({
            success: true,
            message: "Property created successfully",
            data: createProperty
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}

const getMyProperty = async (req, res) => {
    try {
        const agentId = req.user.userId;

        const property = await Property.findById({
            agent: agentId
        });

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found"
            })
        }
        res.status(200).json({
            success: true,
            message: "Property Fetch Successfully",
            data: property
        })
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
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
            availability
        } = req.body;

        const property = await Property.findById(propertyId);

        if (!property) {
            return res.status(400).json({
                success: false,
                message: "Propert not found"
            })
        };

        if (agentId.toString() !== property.agent.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to update this property'
            })
        }



    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

module.exports = {
    createProperty,
    getMyProperty
}