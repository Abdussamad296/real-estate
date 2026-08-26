const User = require("../models/User");

const createUser = async (req, res) => {
    try {
        const { name, email, phone } = req.body;

        const createUser = await User.create({
            name: name,
            email: email,
            phone: phone
        })

        res.status(201).json({
            data: createUser,
            success: true,
            message: "User created successfully",
        })

    } catch (error) {
        console.error(error)
    }

}

module.exports = {
    createUser
}