const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const { Parser } = require('json2csv');
const { authenticateToken, authorizeAdmin } = require('../middleware/authMiddleware');

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

// Get dashboard statistics (total parcels, delivered, pending, total users)
router.get('/dashboard-stats', authenticateToken, authorizeAdmin, async (req, res) => {
    try {
        const statsQuery = `
            SELECT
                (SELECT COUNT(*) FROM parcels) AS total_parcels,
                (SELECT COUNT(*) FROM parcels WHERE current_status = 'delivered') AS delivered_parcels,
                (SELECT COUNT(*) FROM parcels WHERE current_status != 'delivered') AS pending_parcels,
                (SELECT COUNT(*) FROM users) AS total_users
        `;
        const { rows } = await pool.query(statsQuery);
        // rows[0] will have the aggregated counts
        const {
            total_parcels: totalParcels,
            delivered_parcels: deliveredParcels,
            pending_parcels: pendingParcels,
            total_users: totalUsers,
        } = rows[0] || {};
        return res.json({ totalParcels: Number(totalParcels||0), deliveredParcels: Number(deliveredParcels||0), pendingParcels: Number(pendingParcels||0), totalUsers: Number(totalUsers||0) });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
});

// Get parcel counts by status
router.get('/status-counts', authenticateToken, authorizeAdmin, async (req, res) => {
    try {
        const result = await pool.query('SELECT current_status, COUNT(*) FROM parcels GROUP BY current_status');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get parcels by status (for detailed report)
router.get('/by-status', authenticateToken, authorizeAdmin, async (req, res) => {
    const { status } = req.query;
    try {
        let query = 'SELECT * FROM parcels';
        const params = [];
        if (status) {
            query += ' WHERE current_status = $1';
            params.push(status);
        }
        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Export parcels to CSV
router.get('/export-csv', authenticateToken, authorizeAdmin, async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM parcels ORDER BY created_at DESC');
        const fields = Object.keys(result.rows[0] || {});
        const json2csvParser = new Parser({ fields });
        const csv = json2csvParser.parse(result.rows);

        res.header('Content-Type', 'text/csv');
        res.attachment('parcels.csv');
        res.send(csv);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Simple summary endpoint – returns counts per current_status
router.get('/summary', authenticateToken, authorizeAdmin, async (req, res) => {
    try {
        const { rows } = await pool.query('SELECT current_status, COUNT(*) AS count FROM parcels GROUP BY current_status');
        return res.json(rows);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;