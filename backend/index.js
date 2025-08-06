require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const path = require('path');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const parcelRoutes = require('./routes/parcels');
const imageRoutes = require('./routes/images');
const reportRoutes = require('./routes/reports');
const dataManagementRoutes = require('./routes/data_management');

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Serve static image files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

pool.connect((err) => {
    if (err) {
        console.error('Error connecting to the database:', err.stack);
        return;
    }
    console.log('Connected to the PostgreSQL database.');
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/parcels', parcelRoutes);
app.use('/api/images', imageRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/data-management', dataManagementRoutes);

// Basic route for testing
app.get('/', (req, res) => {
    res.send('BBLogistic Tracker Backend is running!');
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});