// nova/backend/routes/auth.js
const express = require('express');
const router = express.Router(); 
const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// NEW IMPORTS for Google Login
const { OAuth2Client } = require('google-auth-library');
// Loads the variable from process.env, which is set by your .env file
const CLIENT_ID = process.env.GOOGLE_CLIENT_ID; 
const client = new OAuth2Client(CLIENT_ID);


// Function to generate internal JWT token
const generateAuthToken = (userId) => {
    return jwt.sign(
        { id: userId }, 
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
    );
};


// 1. --- REGISTER ROUTE (/api/user/register) ---
router.post('/register', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({ error: 'Please enter both email and password.' });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ error: 'User already exists.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
            email,
            password: hashedPassword
        });
        await newUser.save();

        res.status(201).json({ message: 'User registered successfully! You can now log in.' });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// 2. --- LOGIN ROUTE (/api/user/login) ---
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials.' });
        }

        const token = generateAuthToken(user._id);

        res.status(200).json({ 
            message: 'Login successful!',
            token 
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// 3. --- GOOGLE LOGIN ROUTE (/api/user/google-login) ---
router.post('/google-login', async (req, res) => {
    const { idToken } = req.body;

    if (!idToken) {
        return res.status(400).json({ error: 'Missing Google ID Token' });
    }

    try {
        // 1. Verify the Google ID token
        const ticket = await client.verifyIdToken({
            idToken: idToken,
            audience: CLIENT_ID, // Specify the CLIENT_ID of the app that accesses the backend
        });
        const payload = ticket.getPayload();
        const email = payload['email'];

        // 2. Check if the user exists in your MongoDB
        let user = await User.findOne({ email });

        if (!user) {
            // 3. If user doesn't exist, create a new user entry (Auto-registration)
            const tempPassword = email + 'google_secret'; 
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(tempPassword, salt);
            
            user = new User({
                email,
                password: hashedPassword,
            });
            await user.save();
        }

        // 4. Generate and return your internal JWT token
        const token = generateAuthToken(user._id);
        
        res.status(200).json({ 
            message: 'Google login successful!',
            token 
        });

    } catch (error) {
        console.error("Google Token Verification Failed:", error.message);
        res.status(401).json({ error: 'Google token is invalid or expired.' });
    }
});


module.exports = router;