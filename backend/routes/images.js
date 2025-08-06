const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs'); // Import fs module
const { Pool } = require('pg');
const { authenticateToken, authorizeStaff } = require('../middleware/authMiddleware');

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

// Set up multer for file storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // Images will be stored in the 'uploads' directory
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname)); // Unique filename
    },
});

const upload = multer({ storage: storage });

// Upload image for a parcel
router.post('/:parcelId', authenticateToken, authorizeStaff, upload.array('images', 4), async (req, res) => {
    const { parcelId } = req.params;
    const imagePaths = req.files.map(file => file.path);

    try {
        for (const imagePath of imagePaths) {
            await pool.query(
                'INSERT INTO parcel_images (parcel_id, image_path) VALUES ($1, $2)',
                [parcelId, imagePath]
            );
        }
        res.status(201).json({ message: 'Images uploaded successfully', imagePaths });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete image by ID
router.delete('/:imageId', authenticateToken, authorizeStaff, async (req, res) => {
    const { imageId } = req.params;
    try {
        // Get image path from DB
        const result = await pool.query('SELECT image_path FROM parcel_images WHERE id = $1', [imageId]);
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Image not found' });
        }
        const imagePath = result.rows[0].image_path;

        // Delete from DB
        await pool.query('DELETE FROM parcel_images WHERE id = $1', [imageId]);

        // Delete from filesystem
        const fullPath = path.join(__dirname, '../', imagePath); // Adjust path as needed
        if (fs.existsSync(fullPath)) {
            fs.unlinkSync(fullPath);
            console.log(`Deleted image file: ${fullPath}`);
        }

        res.json({ message: 'Image deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
