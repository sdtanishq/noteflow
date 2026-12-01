const userModel = require("../models/user.model");
const bcrypt = require('bcrypt');

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d\s]).{8,64}$/;

const register = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        const sanitizedEmail = email.trim().toLowerCase();

        if (!emailRegex.test(sanitizedEmail)) {
            return res.status(400).json({
                message: 'Invalid email format'
            });
        }

        if (!passwordRegex.test(password)) {
            return res.status(400).json({
                message: 'Password must be 8-64 characters with uppercase, lowercase, number and special character'
            });
        }

        const userExists = await userModel.findOne({ email: sanitizedEmail });
        
        if (userExists) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await userModel.create({
            name: username.trim(),
            email: sanitizedEmail,
            password: hashedPassword
        });

        res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: user._id, name: user.name, email: user.email
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: "Server error"
        });
    }
};

module.exports = { register };