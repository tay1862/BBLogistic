const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const { authenticateToken, authorizeAdmin, authorizeStaff } = require('../middleware/authMiddleware');

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

// Helper function to validate ID
const validateId = (id) => {
    const parsedId = parseInt(id, 10);
    if (isNaN(parsedId) || parsedId <= 0) {
        return null;
    }
    return parsedId;
}

// Create a new parcel (Admin or Lao staff only)
router.post('/', authenticateToken, authorizeStaff, async (req, res) => {
    const { tracking_number, sender_name, receiver_name, receiver_phone, lao_delivery_address, item_description, weight, size, item_value, shipping_cost_th_lao } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO parcels (tracking_number, sender_name, receiver_name, receiver_phone, lao_delivery_address, item_description, weight, size, item_value, shipping_cost_th_lao) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING * ',
            [tracking_number, sender_name, receiver_name, receiver_phone, lao_delivery_address, item_description, weight, size, item_value, shipping_cost_th_lao]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get all parcels with search, filter, and pagination (Admin or Lao staff only)
router.get('/', authenticateToken, authorizeStaff, async (req, res) => {
    const { search, status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM parcels';
    let countQuery = 'SELECT COUNT(*) FROM parcels';
    const params = [];
    const countParams = [];
    let whereClauses = [];

    if (search) {
        whereClauses.push('(tracking_number ILIKE $1 OR receiver_name ILIKE $1 OR receiver_phone ILIKE $1)');
        params.push(`%${search}%`);
        countParams.push(`%${search}%`);
    }

    if (status) {
        whereClauses.push(`current_status = $${params.length + 1}`);
        params.push(status);
        countParams.push(status);
    }

    if (whereClauses.length > 0) {
        query += ' WHERE ' + whereClauses.join(' AND ');
        countQuery += ' WHERE ' + whereClauses.join(' AND ');
    }

    query += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    try {
        const parcelsResult = await pool.query(query, params);
        const countResult = await pool.query(countQuery, countParams);
        const totalParcels = parseInt(countResult.rows[0].count);

        res.json({
            parcels: parcelsResult.rows,
            totalParcels,
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalParcels / limit),
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get parcel by tracking number (Public access for customer tracking)
router.get('/track/:tracking_number', async (req, res) => {
    const { tracking_number } = req.params;
    try {
        const result = await pool.query('SELECT id, tracking_number, sender_name, receiver_name, receiver_phone, lao_delivery_address, item_description, weight, size, item_value, shipping_cost_th_lao, current_status FROM parcels WHERE tracking_number = $1', [tracking_number]);
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Parcel not found' });
        }
        const parcel = result.rows[0];

        // Get images for the parcel
        const imagesResult = await pool.query('SELECT id, image_path FROM parcel_images WHERE parcel_id = $1', [parcel.id]);
        parcel.images = imagesResult.rows;

        // Get history for the parcel
        const historyResult = await pool.query('SELECT status_update_time, status_description FROM parcel_history WHERE parcel_id = $1 ORDER BY status_update_time ASC', [parcel.id]);
        parcel.history = historyResult.rows;

        res.json(parcel);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get parcel by ID (Admin or Lao staff only)
router.get('/:id', authenticateToken, authorizeStaff, async (req, res) => {
    const id = validateId(req.params.id);
    if (!id) {
        return res.status(400).json({ message: 'Invalid parcel ID' });
    }
    try {
        const result = await pool.query('SELECT id, tracking_number, sender_name, receiver_name, receiver_phone, lao_delivery_address, item_description, weight, size, item_value, shipping_cost_th_lao, current_status FROM parcels WHERE id = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Parcel not found' });
        }
        const parcel = result.rows[0];

        // Get images for the parcel
        const imagesResult = await pool.query('SELECT id, image_path FROM parcel_images WHERE parcel_id = $1', [parcel.id]);
        parcel.images = imagesResult.rows;

        // Get history for the parcel
        const historyResult = await pool.query('SELECT status_update_time, status_description, updated_by_user_id FROM parcel_history WHERE parcel_id = $1 ORDER BY status_update_time ASC', [parcel.id]);
        parcel.history = historyResult.rows;

        res.json(parcel);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update parcel by ID (Admin or Lao staff only)
router.put('/:id', authenticateToken, authorizeStaff, async (req, res) => {
    const id = validateId(req.params.id);
    if (!id) {
        return res.status(400).json({ message: 'Invalid parcel ID' });
    }
    const { tracking_number, sender_name, receiver_name, receiver_phone, lao_delivery_address, item_description, weight, size, item_value, shipping_cost_th_lao, current_status } = req.body;
    try {
        const result = await pool.query(
            'UPDATE parcels SET tracking_number = $1, sender_name = $2, receiver_name = $3, receiver_phone = $4, lao_delivery_address = $5, item_description = $6, weight = $7, size = $8, item_value = $9, shipping_cost_th_lao = $10, current_status = $11, updated_at = CURRENT_TIMESTAMP WHERE id = $12 RETURNING * ',
            [tracking_number, sender_name, receiver_name, receiver_phone, lao_delivery_address, item_description, weight, size, item_value, shipping_cost_th_lao, current_status, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Parcel not found' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete parcel by ID (Admin only)
router.delete('/:id', authenticateToken, authorizeAdmin, async (req, res) => {
    const id = validateId(req.params.id);
    if (!id) {
        return res.status(400).json({ message: 'Invalid parcel ID' });
    }
    try {
        const result = await pool.query('DELETE FROM parcels WHERE id = $1 RETURNING id', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Parcel not found' });
        }
        res.json({ message: 'Parcel deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Add parcel history (Admin or Lao staff only)
router.post('/:id/history', authenticateToken, authorizeStaff, async (req, res) => {
    const id = validateId(req.params.id);
    if (!id) {
        return res.status(400).json({ message: 'Invalid parcel ID' });
    }
    const { status_description } = req.body;
    const updated_by_user_id = req.user.id; // Get user ID from authenticated token
    try {
        const result = await pool.query(
            'INSERT INTO parcel_history (parcel_id, status_description, updated_by_user_id) VALUES ($1, $2, $3) RETURNING * ',
            [id, status_description, updated_by_user_id]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;