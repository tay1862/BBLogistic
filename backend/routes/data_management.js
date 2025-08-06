const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const { authenticateToken, authorizeAdmin } = require('../middleware/authMiddleware');

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

// Database Backup
router.get('/backup', authenticateToken, authorizeAdmin, (req, res) => {
    const timestamp = new Date().toISOString().replace(/[:.-]/g, '');
    const backupFileName = `bblogistic_tracker_backup_${timestamp}.sql`;
    const backupFilePath = path.join(__dirname, '../backups', backupFileName);

    // Ensure backup directory exists
    const backupDir = path.join(__dirname, '../backups');
    if (!fs.existsSync(backupDir)) {
        fs.mkdirSync(backupDir);
    }

    const dbUser = process.env.DB_USER;
    const dbHost = process.env.DB_HOST;
    const dbDatabase = process.env.DB_DATABASE;
    const dbPort = process.env.DB_PORT;

    // Using pg_dump command
    const command = `PGPASSWORD=${process.env.DB_PASSWORD} pg_dump -U ${dbUser} -h ${dbHost} -p ${dbPort} -d ${dbDatabase} > ${backupFilePath}`;

    exec(command, (error, stdout, stderr) => {
        if (error) {
            console.error(`exec error: ${error}`);
            return res.status(500).json({ message: 'Database backup failed', error: stderr });
        }
        console.log(`Database backup successful: ${backupFileName}`);
        res.download(backupFilePath, backupFileName, (err) => {
            if (err) {
                console.error('Error sending file:', err);
            } else {
                // Optionally delete the file after sending
                fs.unlink(backupFilePath, (unlinkErr) => {
                    if (unlinkErr) console.error('Error deleting backup file:', unlinkErr);
                });
            }
        });
    });
});

// Data Purge (delete parcels older than a specified date)
router.delete('/purge', authenticateToken, authorizeAdmin, async (req, res) => {
    const { olderThanDate } = req.body; // Expecting a date string like 'YYYY-MM-DD'

    if (!olderThanDate) {
        return res.status(400).json({ message: 'olderThanDate is required' });
    }

    try {
        // First, delete associated images from the filesystem
        const imagesToDelete = await pool.query(
            'SELECT pi.image_path FROM parcel_images pi JOIN parcels p ON pi.parcel_id = p.id WHERE p.created_at < $1',
            [olderThanDate]
        );

        for (const row of imagesToDelete.rows) {
            const imagePath = path.join(__dirname, '../', row.image_path); // Adjust path as needed
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
                console.log(`Deleted image file: ${imagePath}`);
            }
        }

        // Then, delete parcel history and images from DB (CASCADE will handle this if foreign keys are set up correctly)
        // Finally, delete parcels
        const result = await pool.query(
            'DELETE FROM parcels WHERE created_at < $1 RETURNING id',
            [olderThanDate]
        );

        res.json({ message: `Deleted ${result.rows.length} parcels older than ${olderThanDate}` });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Data purge failed' });
    }
});

module.exports = router;