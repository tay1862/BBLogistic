require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

const seedUsers = async () => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        console.log('Deleting existing users...');
        await client.query('DELETE FROM users');

        console.log('Creating default admin user...');
        const adminPassword = 'admin123';
        const adminHash = await bcrypt.hash(adminPassword, 10);
        await client.query(
            'INSERT INTO users (username, password_hash, role) VALUES ($1, $2, $3)',
            ['admin', adminHash, 'admin']
        );
        console.log('  > User 'admin' created with password 'admin123'');

        console.log('Creating default staff user...');
        const staffPassword = 'staff123';
        const staffHash = await bcrypt.hash(staffPassword, 10);
        await client.query(
            'INSERT INTO users (username, password_hash, role) VALUES ($1, $2, $3)',
            ['lao_staff', staffHash, 'lao_staff']
        );
        console.log('  > User 'lao_staff' created with password 'staff123'');

        await client.query('COMMIT');
        console.log('Seeding complete!');

    } catch (e) {
        await client.query('ROLLBACK');
        console.error('Failed to seed users:', e);
        throw e;
    } finally {
        client.release();
    }
};

seedUsers().catch(err => {
    console.error(err);
    process.exit(1);
}).finally(() => {
    pool.end();
});
