const User = require("../models/User");

const getProfile = async (req, res) => {

    try {

        const userId = req.user.userId;

        const user = await User.findById(userId)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            data: user
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const updateProfile = async (req, res) => {

    try {

        const userId = req.user.userId;

        const { name, phone } = req.body;

        if (!name && !phone) {
            return res.status(400).json({
                success: false,
                message: "Nothing to update"
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (name) {
            user.name = name;
        }

        if (phone) {
            user.phone = phone;
        }

        await user.save();

        const userData = user.toObject();

        delete userData.password;

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: userData
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};



module.exports = {
    getProfile,
    updateProfile
}