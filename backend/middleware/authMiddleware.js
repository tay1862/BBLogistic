const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token == null) {
        return res.sendStatus(401); // No token
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            console.log('JWT Verification Error:', err.message);
            return res.sendStatus(403); // Invalid token
        }
        req.user = user;
        next();
    });
};

const authorizeAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied: Admins only.' });
    }
    next();
};

const authorizeStaff = (req, res, next) => {
    if (req.user.role !== 'admin' && req.user.role !== 'lao_staff') {
        return res.status(403).json({ message: 'Access denied: Admin or Lao staff only.' });
    }
    next();
};

module.exports = { authenticateToken, authorizeAdmin, authorizeStaff };