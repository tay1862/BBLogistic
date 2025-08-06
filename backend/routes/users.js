const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const { authenticateToken, authorizeAdmin } = require('../middleware/authMiddleware');
const { body } = require('express-validator');
const bcrypt = require('bcryptjs');
const validate = require('../middleware/validation');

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

// Create new user (Admin only)
router.post(
  '/',
  authenticateToken,
  authorizeAdmin,
  [
    body('username').isString().isLength({ min: 3 }).trim(),
    body('password').isString().isLength({ min: 6 }),
    body('role').isIn(['admin', 'lao_staff', 'user']),
  ],
  validate,
  async (req, res) => {
    const { username, password, role } = req.body;
    try {
      // Check duplicate
      const dup = await pool.query('SELECT id FROM users WHERE username=$1', [username]);
      if (dup.rows.length > 0) {
        return res.status(400).json({ message: 'Username already exists' });
      }
      const hashedPassword = await bcrypt.hash(password, 10);
      const result = await pool.query(
        'INSERT INTO users (username, password_hash, role) VALUES ($1,$2,$3) RETURNING id, username, role',
        [username, hashedPassword, role]
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// Get all users (Admin only)
router.get('/', authenticateToken, authorizeAdmin, async (req, res) => {
    const { page = 1, limit = 20, q = '' } = req.query;
    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    try {
        const baseQuery = 'FROM users WHERE username ILIKE $1';
        const params = [`%${q}%`];
        const totalResult = await pool.query(`SELECT COUNT(*) ${baseQuery}`, params);
        const total = parseInt(totalResult.rows[0].count, 10);
        const dataResult = await pool.query(`SELECT id, username, role ${baseQuery} ORDER BY id DESC LIMIT $2 OFFSET $3`, [...params, limit, offset]);
        res.json({ total, page: parseInt(page,10), data: dataResult.rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});


// Get user by ID (Admin only)
router.get('/:id', authenticateToken, authorizeAdmin, async (req, res) => {
    const id = validateId(req.params.id);
    if (!id) {
        return res.status(400).json({ message: 'Invalid user ID' });
    }
    try {
        const result = await pool.query('SELECT id, username, role FROM users WHERE id = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update user by ID (Admin only)
router.put('/:id', authenticateToken, authorizeAdmin, async (req, res) => {
    const id = validateId(req.params.id);
    if (!id) {
        return res.status(400).json({ message: 'Invalid user ID' });
    }
    const { username, role } = req.body;
    try {
        const result = await pool.query(
            'UPDATE users SET username = $1, role = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING id, username, role',
            [username, role, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete user by ID (Admin only)
router.delete('/:id', authenticateToken, authorizeAdmin, async (req, res) => {
    const id = validateId(req.params.id);
    if (!id) {
        return res.status(400).json({ message: 'Invalid user ID' });
    }
    try {
        const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json({ message: 'User deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
