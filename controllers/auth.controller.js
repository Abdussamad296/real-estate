const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const registerUser = async (req, res) => {
    try {

        const { name, email, phone, password } = req.body;

        if (!name || !email || !phone || !password) {
            return res.status(400).json({
                success: false,
                message: "All Fields are Required"
            })
        }

        const exitUser = await User.findOne({ email });

        if (exitUser) {
            return res.status(409).json({
                success: false,
                message: "User Already Exits",
            })
        }

        const hashpasword = await bcrypt.hash(password, 10);

        const createUser = await User.create({
            name: name,
            email: email,
            phone: phone,
            password: hashpasword
        });

        const userResponse = createUser.toObject();
        delete userResponse.password;

        res.status(201).json({
            success: true,
            message: "User registered Succesfully",
            data: userResponse,
        })

    } catch (error) {
        console.error(error);
        res.status(501).json({
            success: false,
            message: 'Internal servar error'
        })
    }
}

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'All field are required'
            })
        }

        const exitingEmail = await User.findOne({ email });

        if (!exitingEmail) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            })
        }

        if (exitingEmail.status !== 'active') {
            return res.status(403).json({
                success: false,
                message: "Your account is block"
            })
        }

        const comparePassword = await bcrypt.compare(password, exitingEmail.password);

        if (!comparePassword) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                userId: exitingEmail._id,
                role: exitingEmail.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1d'
            }
        );

        const userData = {
            _id: exitingEmail._id,
            name: exitingEmail.name,
            email: exitingEmail.email,
            phone: exitingEmail.phone,
            role: exitingEmail.role,
            status: exitingEmail.status
        }

        res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                users: userData,
                token
            }
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}

const getMe = async (req, res) => {
    try {
        const userId = req.user.userId;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const userData = {
            id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            status: user.status
        };

        return res.status(200).json({
            success: true,
            data: userData
        });
    } catch (error) {
        console.error(error);
        return res.status(501).json({
            success: false,
            message: "Internal Servar Error"
        });
    }
}


module.exports = {
    registerUser,
    loginUser,
    getMe
}