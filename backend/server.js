const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const axios = require('axios');
const path = require('path'); // NEW: Import path module
require('dotenv').config();

// --- ROUTE & MODEL IMPORTS ---
const userRoutes = require('./routes/auth');

const transactionSchema = new mongoose.Schema({
    title: { type: String, required: true },
    category: { type: String, required: true },
    amount: { type: Number, required: true },
    type: { type: String, enum: ['income', 'expense'], required: true },
    date: { type: Date, default: Date.now },
});
const Transaction = mongoose.model('Transaction', transactionSchema);

// Initialize Express App
const app = express();

// --- CRITICAL CONFIGURATION MIDDLEWARE ---

// 1. CORS Configuration: Relax CORS for deployment simplicity on Render
// In a unified deployment, we relax this rule.
app.use(cors({
    origin: '*', // Allow all origins for the API when testing or in unified deployment
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
}));

// 2. Body Parser
app.use(express.json());

// --- DATABASE CONNECTION ---
const DB_URI = process.env.MONGO_URI;

mongoose.connect(DB_URI)
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error('MongoDB connection error:', err));


// --- API ROUTES ---

// 0. User Authentication Routes 
app.use('/api/user', userRoutes); 

// 1. Transaction Routes (CRUD)
app.get('/api/transactions', async (req, res) => {
    try {
        // NOTE: In the future, you will filter this by user ID
        const transactions = await Transaction.find().sort({ date: -1 });
        res.json(transactions);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post('/api/transactions', async (req, res) => {
    const transaction = new Transaction({
        title: req.body.title,
        category: req.body.category,
        amount: req.body.amount,
        type: req.body.type,
    });
    try {
        const newTransaction = await transaction.save();
        res.status(201).json(newTransaction);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 2. AI Proxy Route
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:5000/insights";

app.post("/api/ai/insights", async (req, res) => {
    const summaryData = req.body;
    try {
        // NOTE: When deploying, the AI service URL must be set in Render environment variables
        const aiResponse = await axios.post(AI_SERVICE_URL, { summary: summaryData });
        res.json(aiResponse.data);
    } catch (error) {
        console.error("Error communicating with AI service:", error.message);
        res.status(503).json({ 
            error: "AI service is currently unavailable.", 
            insights: [{"type": "Error", "message": "Cannot connect to Nova AI. Check AI service deployment."}] 
        });
    }
});

// --- RENDER DEPLOYMENT CONFIGURATION ---

// Check if we are in production (or running the deployed build)
if (process.env.NODE_ENV === 'production') {
    // 1. Serve static files from the frontend build folder
    // This assumes you run 'npm run build' in the frontend folder first.
    app.use(express.static(path.join(__dirname, '..', 'frontend', 'dist')));

    // 2. Handle all other requests by serving the frontend's index.html
    // This ensures React Router can handle client-side routing.
    app.get('*', (req, res) => {
        res.sendFile(path.resolve(__dirname, '..', 'frontend', 'dist', 'index.html'));
    });
}


// --- SERVER STARTUP ---
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`Backend running on port ${PORT}`);
});